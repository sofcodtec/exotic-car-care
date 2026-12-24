import express from "express";
import { timingSafeEqual, randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { derive, token, hosted } from "./db.mjs";
import { validSite, upload, serve, mediaPattern } from "./media.mjs";
import { handleChat, chatUnread } from "./chat.mjs";
import { handleWorkshop, adminWorkshop, checkPlates, pendingItems, cardExists, Stop } from "./workshop.mjs";
import { validSlot } from "../../frontend/shared/schedule.mjs";
import { digest, handleAccess, rateLimit } from "./access.mjs";
export function createApp(db) {
  const app = express(),
    { one, all } = db;
  app.disable("x-powered-by");
  app.use("/api", express.json({ limit: "250kb" }), async (req, res) => {
    res.set("Cache-Control", "no-store");
    const fail = (error, status = 400) => res.status(status).json({ error });
    const admin = req.path.startsWith("/admin/"),
      path = req.path.replace(/^\/admin\//, "/"),
      post = req.method === "POST",
      body = req.body || {};
    const secure = hosted(); // HTTPS on Vercel, plain HTTP on a local computer.
    const origins = new Set(secure ? ["https://" + (req.headers["x-forwarded-host"] || req.headers.host)] : ["http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:4173", "http://localhost:4173"]);
    if (
      !["GET", "POST", "HEAD"].includes(req.method) ||
      (post && (!origins.has(req.headers.origin) ||
        (path !== "/upload" && !req.is("application/json"))))
    ) return fail("Invalid origin", 403);
    const key = admin ? "ecc_admin" : "ecc_client",
      opts = {
        httpOnly: true,
        secure,
        sameSite: "lax",
        path: admin ? "/api/admin" : "/api",
      };
    const sid = digest(
      req.headers.cookie
        ?.split(/; */)
        .find((c) => c.startsWith(key + "="))
        ?.slice(key.length + 1) || "",
    );
    const user = await one(
      "SELECT users.*, COALESCE(users.store_id,sessions.store_id,'main') AS selected_store FROM users JOIN sessions USING(email) WHERE sessions.id=$1 AND expires>$2 AND admin=$3 AND active",
      sid,
      Date.now(),
      admin,
    );
    const scope = user?.selected_store || "main";
    const expectedStore = req.headers["x-store-id"];
    if (admin && user && expectedStore && expectedStore !== scope && !["/session","/switch-store","/logout"].includes(path))
      return fail("The active workshop changed. Reload the admin page before continuing.",409);
    const setting = async (id) =>
      (await one("SELECT theme FROM settings WHERE id=$1", id))?.theme || null;
    const state = async (u) => {
      let site = await setting(2);
      if (site && u?.role !== "super_admin")
        site = {
          ...site,
          work: site.work.filter((w) => w.visible),
          services: site.services.filter((s) => s.enabled),
        };
      return res.json({
        email: u?.email,
        admin: !!u?.admin,
        role: u?.role,
        name: u?.name,
        storeId: u?.selected_store || u?.store_id || "main",
        stores: await all("SELECT id,name,address FROM stores ORDER BY CASE WHEN id='main' THEN 0 ELSE 1 END,name"),
        data: u?.data,
        theme: await setting(3),
        site,
      });
    };
    if (!post && path === "/session") return state(user);
    const accessResult = await handleAccess({db,req,res,fail,path,post,admin,body,user,sid,state,opts,key});
    if (accessResult !== false) return accessResult;
    if (!post && mediaPattern.test("/api" + path)) {
      if (user?.role !== "super_admin") {
        const site = await setting(2), url = "/api" + path;
        const visible = site?.work.some(w => w.visible && w.url === url) ||
          site?.services.some(s => s.enabled && [s.heroImage,s.detailImage].includes(url));
        if (!visible) return fail("Media unavailable", 404);
      }
      return serve(req, res, path, db, fail);
    }
    if (post && path === "/logout") {
      await all("DELETE FROM sessions WHERE id=$1", sid);
      res.clearCookie(key, opts);
      return state();
    }
    if (post && ["/login", "/register", "/contact"].includes(path)) {
      if (admin && path !== "/login") return fail("Access denied", 403);
      const email = String(body.email || "")
          .trim()
          .toLowerCase(),
        { password, name } = body;
      if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254)
        return fail("Enter a valid email.");
      if (!(await rateLimit(db,req,path,email,12)) || !(await rateLimit(db,req,path+"-ip","",60)))
        return fail("Please try again in one minute.",429);
      if (path === "/contact") {
        if (
          !["name", "phone", "service", "message"].every(
            (k) =>
              typeof body[k] === "string" &&
              body[k].trim() &&
              body[k].length <= 2000,
          )
        )
          return fail("Complete all fields.");
        const contactStore = body.storeId || user?.store_id || "main";
        if (!(await one("SELECT id FROM stores WHERE id=$1",contactStore))) return fail("Select a valid workshop.");
        await all(
          "INSERT INTO messages(body,store_id) VALUES($1,$2)",
          JSON.stringify({
            email,
            name,
            phone: body.phone,
            message: body.message,
            service: body.service,
          }),
          contactStore,
        );
        return res.json({ ok: true });
      }
      if (
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 128
      )
        return fail("Use 8–128 characters for your password.");
      let u = await one("SELECT * FROM users WHERE email=$1", email);
      const salt = u?.salt || token(),
        hash = await derive(password, salt, 64);
      if (path === "/register") {
        if (u || typeof name !== "string" || !name.trim() || name.length > 70)
          return fail("Check your name or sign in with your existing email.");
        const storeId = body.storeId || "main";
        if (!(await one("SELECT id FROM stores WHERE id=$1",storeId))) return fail("Choose a valid workshop.");
        u = await one(
          "INSERT INTO users(email,salt,hash,admin,data,role,store_id,name) VALUES($1,$2,$3,false,$4,'client',$5,$6) ON CONFLICT DO NOTHING RETURNING *",
          email,
          salt,
          hash,
          JSON.stringify({
            profile: { name: name.trim(), email, phone: "", address: "" },
            cars: [],
            history: [],
            visits: [],
            version: 0,
          }),
          storeId,
          name.trim(),
        );
        if (!u) return fail("Account exists", 409);
      } else if (!u || !u.active || u.admin !== admin || !timingSafeEqual(u.hash, hash))
        return fail("Incorrect email or password.", 401);
      const id = token();
      await all(
        "DELETE FROM sessions WHERE id=$1 OR expires<$2",
        sid,
        Date.now(),
      );
      await all(
        "INSERT INTO sessions(id,email,expires,store_id) VALUES($1,$2,$3,$4)",
        digest(id),
        email,
        Date.now() + 86400000,
        u.store_id || "main",
      );
      res.cookie(key, id, { ...opts, maxAge: 86400000 });
      return state(u);
    }
    if (!user) return fail("Sign in again to continue.", 401);
    const chatResult = await handleChat({ db, req, res, fail, path, post, admin, body, user, scope });
    if (chatResult !== false) return chatResult;
    const workshopResult = await handleWorkshop({ db, req, res, fail, path, post, admin, body, user, scope });
    if (workshopResult !== false) return workshopResult;
    const conflict = () =>
      fail("Another change was saved. Reload before editing.", 409);
    async function save(email, data) {
      const updated = await one(
        "UPDATE users SET data=$1 WHERE email=$2 AND (data->>'version')::int=$3 RETURNING data",
        JSON.stringify({ ...data, version: data.version + 1 }),
        email,
        data.version,
      );
      return updated ? res.json(updated.data) : conflict();
    }
    if (post && path === "/portal" && !admin) {
      const prev = user.data,
        { profile, cars, visits, version } = body;
      if (version !== prev.version || profile?.email !== user.email)
        return conflict();
      const strings = (o, keys) =>
        o &&
        keys.every((k) => typeof o[k] === "string") &&
        Object.values(o).every((v) => typeof v === "string" && v.length < 3000);
      const unique = (a) =>
        Array.isArray(a) &&
        a.every((v) => v?.id) &&
        new Set(a.map((v) => v.id)).size === a.length;
      if (
        !strings(profile, ["name", "phone", "address", "email"]) ||
        !profile.name.trim() ||
        !unique(cars) ||
        !unique(visits) ||
        !cars.every((c) =>
          strings(c, ["id", "plate", "model", "year", "miles"]),
        ) ||
        !visits.every(
          (v) =>
            strings(v, [
              "id",
              "car",
              "service",
              "time",
              "date",
              "mode",
              "status",
            ]) &&
            cars.some((c) => c.id === v.car) &&
            (["Requested", "Cancelled"].includes(v.status) ||
              prev.visits.some((old) => isDeepStrictEqual(old, v))),
        ) ||
        !prev.visits.every((old) =>
          visits.some(
            (v) =>
              v.id === old.id &&
              (old.status === "Requested" ||
                isDeepStrictEqual(old, v) ||
                (old.status === "Confirmed" &&
                  isDeepStrictEqual({ ...old, status: "Cancelled" }, v))),
          ),
        )
      )
        return fail("Invalid profile, vehicle or booking.");
      // A vehicle moved to a new owner stays only as a record of past work.
      if (!prev.cars.filter((c) => c.transferred).every((c) => cars.some((n) => isDeepStrictEqual(n, c))) ||
        cars.some((c) => c.transferred && !prev.cars.some((o) => isDeepStrictEqual(o, c))) ||
        prev.cars.some((c) => !cars.some((n) => n.id === c.id)))
        return fail("Invalid vehicle.");
      for (const v of visits) {
        const old = prev.visits.find((o) => o.id === v.id);
        if (old && isDeepStrictEqual(old, v)) continue;
        if (v.status === "Requested") {
          if (!v.service.trim() || cars.find((c) => c.id === v.car).transferred) return fail("Choose a service and one of your vehicles.");
          if (!validSlot(v.date, v.time)) return fail("This time has passed or is not available. Choose another time.");
        } else if (old?.status === "Confirmed" && (await cardExists(db, user.email, v.id)))
          return fail("Your vehicle is already at the workshop. Contact us to cancel.", 409);
      }
      try {
        const updated = await db.tx(async (q) => {
          await checkPlates(q, user.email, prev.cars, cars);
          return q.one(
            "UPDATE users SET data=$1 WHERE email=$2 AND (data->>'version')::int=$3 RETURNING data",
            JSON.stringify({ profile, cars, visits, version: version + 1, history: prev.history, notifications: prev.notifications || [] }),
            user.email, version,
          );
        });
        return updated ? res.json(updated.data) : conflict();
      } catch (err) {
        if (err instanceof Stop) return res.status(err.status).json({ error: err.message, code: err.code });
        throw err;
      }
    }
    if (!admin && !user.admin && path === "/client-notifications") {
      const items=user.data.notifications||[];
      if(post){
        if(!Array.isArray(body.ids)||body.ids.length>500||body.ids.some(id=>typeof id!=="string"))return fail("Invalid notification selection.");
        const valid=items.filter(n=>body.ids.includes(n.id)).map(n=>n.id);
        if(valid.length)await all("INSERT INTO notification_reads(email,store_id,notification_id) SELECT $1,$2,unnest($3::text[]) ON CONFLICT DO NOTHING",user.email,scope,valid);
      }
      const seen=new Set((await all("SELECT notification_id FROM notification_reads WHERE email=$1 AND store_id=$2",user.email,scope)).map(r=>r.notification_id));
      return res.json(items.map(n=>({...n,unread:!seen.has(n.id)})));
    }
    if (!user.admin) return fail("Access denied", 403);
    if (admin && ((!post && path === "/inbox") || (post && path === "/notifications/read"))) {
      const [messageRows, customerRows, reads] = await Promise.all([
        all("SELECT * FROM messages WHERE store_id=$1 ORDER BY id DESC",scope),
        all("SELECT data FROM users WHERE NOT admin AND store_id=$1",scope),
        all("SELECT notification_id FROM notification_reads WHERE email=$1 AND store_id=$2",user.email,scope)
      ]);
      const messages = messageRows.map(m=>({...m.body,id:m.id,created:m.created}));
      const customers = customerRows.map(c=>c.data);
      const seen = new Set(reads.map(r=>r.notification_id));
      const { cards, claims } = await adminWorkshop(db, scope);
      const notifications = [
        ...cards.filter(c=>c.body.answered).map(c=>({id:"card:"+digest(JSON.stringify([c.email,c.visit_id,c.body.answered])),title:"Customer answered an estimate",detail:customers.find(x=>x.profile.email===c.email)?.profile.name||c.email,date:c.body.answered,route:"bookings"})),
        ...claims.filter(c=>c.status==="pending").map(c=>({id:"claim:"+c.id,title:"Vehicle claim",detail:c.car.plate+" · "+c.to_name,date:new Date(c.created).toISOString(),route:"vehicles"})),
        ...messages.map(m=>({id:"message:"+m.id,title:"Contact message",detail:m.name+" · "+m.service,date:m.created,route:"inbox"})),
        ...customers.flatMap(c=>c.visits.map(v=>({id:"booking:"+digest(JSON.stringify([c.profile.email,v.id])),title:"Booking · "+v.status,detail:c.profile.name+" · "+v.service,date:v.date+" "+v.time,route:"bookings"})))
      ].map(n=>({...n,unread:!seen.has(n.id)})).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
      if(post) {
        const ids=body.ids;
        if(!Array.isArray(ids)||ids.length>500||ids.some(id=>typeof id!=="string"))return fail("Invalid notification selection.");
        const available=new Set(notifications.map(n=>n.id));
        // Missing IDs may have been removed by another session; never mark IDs from another store.
        const valid=[...new Set(ids.filter(id=>available.has(id)))];
        if(valid.length)await all("INSERT INTO notification_reads(email,store_id,notification_id) SELECT $1,$2,unnest($3::text[]) ON CONFLICT DO NOTHING",user.email,scope,valid);
        return res.json({read:valid});
      }
      const rows=await all("SELECT * FROM records WHERE store_id=$1 ORDER BY updated DESC",scope);
      const records=Object.fromEntries(["inventory","employees","jobs","campaigns","expenses","suppliers","settings"].map(kind=>[kind,rows.filter(r=>r.kind===kind)]));
      return res.json({messages,customers,notifications,records,cards,claims,chatUnread:await chatUnread(db,scope)});
    }
    // The public brand website, theme, and published gallery are shared across stores.
    if (["/upload","/site","/theme"].includes(path) && user.role !== "super_admin")
      return fail("Only the Super Admin can edit the shared website.",403);
    if (post && path === "/upload")
      return upload(req, db, (x) => res.json(x), fail);
    if (post && path === "/site") {
      if (!validSite(body))
        return fail(
          "Check the required fields, package prices and media. Keep at least one service enabled.",
        );
      const serviceImages = [...new Set(body.services.flatMap(s => [s.heroImage,s.detailImage]).filter(Boolean))];
      for (const url of serviceImages) {
        if (!await one("SELECT name FROM media WHERE name=$1 AND ready", url.split("/").at(-1)))
          return fail("A service image is missing. Upload it again before saving.");
      }
      const revision = body.revision || 0;
      if (!Number.isSafeInteger(revision) || revision < 0)
        return fail("Invalid revision");
      const next = JSON.stringify({ ...body, revision: revision + 1 });
      const updated =
        revision === 0
          ? await one(
              "INSERT INTO settings VALUES(2,$1) ON CONFLICT DO NOTHING RETURNING theme",
              next,
            )
          : await one(
              "UPDATE settings SET theme=$1 WHERE id=2 AND (theme->>'revision')::int=$2 RETURNING theme",
              next,
              revision,
            );
      return updated ? res.json(updated.theme) : conflict();
    }
    if (post && path === "/theme") {
      const { brand, ink, surface } = body;
      if (![brand, ink, surface].every((v) => /^#[0-9a-f]{6}$/i.test(v)))
        return fail("Invalid colors.");
      await all(
        "INSERT INTO settings VALUES(3,$1) ON CONFLICT(id) DO UPDATE SET theme=excluded.theme",
        JSON.stringify({ brand, ink, surface }),
      );
      return res.json({ brand, ink, surface });
    }
    if (post && path === "/booking") {
      const { email, id, status, amount, paid } = body;
      const data = (
        await one("SELECT data FROM users WHERE email=$1 AND NOT admin AND store_id=$2", email, scope)
      )?.data;
      const v = data?.visits.find((v) => v.id === id);
      if (!v || body.version !== data.version) return conflict();
      const transitions = {
        Requested: ["Confirmed", "Cancelled"],
        Confirmed: ["Completed", "Cancelled"],
        Completed: ["Completed"],
      };
      if (!transitions[v.status]?.includes(status))
        return fail("Invalid booking status");
      if (status === "Cancelled" && v.status === "Confirmed" && (await pendingItems(db, email, id)))
        return fail("Remove the open estimate lines before you cancel this booking.");
      if (status === "Completed" && (await pendingItems(db, email, id)))
        return fail("The customer has not answered every estimate line yet.");
      if (status === "Completed") {
        const invoice = data.history.find((r) => r.booking === id);
        if (
          ![amount, paid].every((n) => Number.isSafeInteger(n) && n >= 0) ||
          paid > amount ||
          (invoice && (amount !== invoice.amount || paid < invoice.paid))
        )
          return fail("Check invoice amounts.");
        if (invoice) invoice.paid = paid;
        else
          data.history.unshift({
            id: "INV-" + randomUUID().slice(0, 8).toUpperCase(),
            booking: id,
            car: v.car,
            date: v.date,
            service: v.service,
            amount,
            paid,
          });
      }
      const previous=v.status;
      v.status = status;
      const title=status==="Confirmed"?"Appointment approved":status==="Cancelled"?"Appointment cancelled":previous==="Completed"?"Payment updated":"Service completed";
      data.notifications=[{id:"client:"+randomUUID(),title,detail:v.service+" · "+v.date+" at "+v.time,created:new Date().toISOString()},...(data.notifications||[])];
      return save(email, data);
    }
    const kind = path.match(
      /^\/records\/(inventory|employees|jobs|campaigns|expenses|suppliers|settings)$/,
    )?.[1];
    if (kind) {
      if (!post)
        return res.json(
          await all(
            "SELECT * FROM records WHERE kind=$1 AND store_id=$2 ORDER BY updated DESC",
            kind, scope,
          ),
        );
      const { id, revision, record, remove } = body;
      if (remove && id)
        return (await one(
          "DELETE FROM records WHERE kind=$1 AND id=$2 AND revision=$3 AND store_id=$4 RETURNING id",
          kind,
          id,
          revision, scope,
        ))
          ? res.json({ ok: true })
          : conflict();
      if (
        !record ||
        typeof record.name !== "string" ||
        !record.name.trim() ||
        !Object.values(record).every(
          (v) => typeof v === "string" && v.length <= 3000,
        )
      )
        return fail("Check the record fields.");
      const result = id
        ? await one(
            "UPDATE records SET body=$1,revision=revision+1,updated=now() WHERE kind=$2 AND id=$3 AND revision=$4 AND store_id=$5 RETURNING *",
            JSON.stringify(record),
            kind,
            id,
            revision,scope,
          )
        : await one(
            "INSERT INTO records(kind,id,body,store_id) VALUES($1,$2,$3,$4) RETURNING *",
            kind,
            randomUUID(),
            JSON.stringify(record),scope,
          );
      return result ? res.json(result) : conflict();
    }
    return fail("Access denied", 403);
  });
  app.use("/api", (err, req, res, next) => {
    console.error("API request failed", err.code || err.type);
    if (res.headersSent) return next(err);
    const unavailable = /^(08|57P0|ECONN|ETIMEDOUT)/.test(err.code || "") || /connection.*(terminated|timeout|closed)|timeout exceeded/i.test(err.message || "");
    res.status(unavailable ? 503 : err.status || 500).json({ error: unavailable
      ? hosted() ? "The service is temporarily unavailable. Please try again shortly." : "Local PostgreSQL is unavailable. Start PostgreSQL and try again."
      : "Could not process your request. Please try again." });
  });
  return app;
}

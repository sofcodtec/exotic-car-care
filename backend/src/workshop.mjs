import { randomUUID } from "node:crypto";
import { rateLimit, emailValue, canManage } from "./access.mjs";
import { clientInvoices } from "./billing.mjs";
import { readLine, checkFree, publicLine } from "./parts.mjs";
import { stages, plateKey, workshopNow } from "../../frontend/shared/schedule.mjs";

// Stops a transaction and sends a clear message to the user.
export class Stop extends Error {
  constructor(message, status = 400, code) { super(message); this.status = status; this.code = code; }
}
const activeCar = (car, key) => !car.transferred && plateKey(car.plate) === key;
export const holdersSql = `SELECT email,name,store_id FROM users WHERE NOT admin AND EXISTS (
  SELECT 1 FROM jsonb_array_elements(data->'cars') c
  WHERE regexp_replace(upper(c->>'plate'),'[^A-Z0-9]','','g')=$1 AND c->>'transferred' IS NULL)`;
// Every change to who holds a plate takes this lock first.
export const lockPlates = (q) => q.all("SELECT pg_advisory_xact_lock(720242)");

export async function notify(q, email, title, detail) {
  const item = { id: "client:" + randomUUID(), title, detail, created: new Date().toISOString() };
  await q.all(`UPDATE users SET data = data || jsonb_build_object(
      'notifications', $1::jsonb || COALESCE(data->'notifications','[]'::jsonb),
      'version', (data->>'version')::int + 1) WHERE email=$2`, JSON.stringify([item]), email);
}

// Used when a customer saves the portal: a plate can be in one account only.
export async function checkPlates(q, email, before, cars) {
  const active = cars.filter((c) => !c.transferred);
  const changed = active.filter((c) => plateKey(before.find((o) => o.id === c.id)?.plate) !== plateKey(c.plate) || !before.some((o) => o.id === c.id));
  if (!changed.length) return;
  await lockPlates(q);
  for (const car of changed) {
    const key = plateKey(car.plate);
    if (!key) throw new Stop("Enter the registration number in English letters and numbers.");
    if (active.filter((c) => plateKey(c.plate) === key).length > 1) throw new Stop("This vehicle is already in your garage.");
    if ((await q.all(holdersSql, key)).some((u) => u.email !== email))
      throw new Stop("This vehicle is already registered in another account.", 409, "plate_taken");
  }
}

async function transfer(q, { key, from, to, car, claimId, by }) {
  const rows = await q.all("SELECT email,data FROM users WHERE email=ANY($1) AND NOT admin ORDER BY email FOR UPDATE", [from, to]);
  const old = rows.find((r) => r.email === from)?.data, next = rows.find((r) => r.email === to)?.data;
  const oldCar = old?.cars.find((c) => activeCar(c, key));
  if (!oldCar || !next) throw new Stop("This vehicle is no longer in the previous account. Reload the page.", 409);
  const cards = await q.all("SELECT visit_id,body FROM job_cards WHERE email=$1", from);
  const open = old.visits.filter((v) => v.car === oldCar.id && ["Requested", "Confirmed"].includes(v.status));
  if (open.some((v) => cards.some((c) => c.visit_id === v.id)))
    throw new Stop("This vehicle is at the workshop now. Finish the current job first.", 409);
  for (const v of open) v.status = "Cancelled";
  const earlier = await q.one("SELECT history FROM vehicle_claims WHERE to_email=$1 AND car_id=$2 AND status='approved' ORDER BY decided DESC LIMIT 1", from, oldCar.id);
  const bills = await q.all("SELECT id,body FROM invoices WHERE email=$1", from);
  // Service facts only: no name, contact details or prices of the previous owner.
  const history = [
    ...old.history.filter((r) => r.car === oldCar.id).map((r) => {
      const card = cards.find((c) => c.visit_id === r.booking)?.body;
      return { date: r.date, service: r.service, mileage: card?.mileage || "", findings: card?.findings || "",
        work: (bills.find((b) => b.id === r.id)?.body.lines || []).map((l) => l.name) };
    }),
    ...(earlier?.history || []),
  ];
  let newCar = next.cars.find((c) => activeCar(c, key));
  if (!newCar) {
    newCar = { ...car, id: randomUUID() };
    next.cars.unshift(newCar);
  }
  oldCar.transferred = workshopNow().slice(0, 10);
  for (const [email, data] of [[from, old], [to, next]])
    await q.all("UPDATE users SET data=$1 WHERE email=$2", JSON.stringify({ ...data, version: data.version + 1 }), email);
  await q.all(`INSERT INTO vehicle_claims(id,plate_key,car,from_email,to_email,status,car_id,history,decided_by,decided)
    VALUES($1,$2,$3,$4,$5,'approved',$6,$7,$8,now())
    ON CONFLICT(id) DO UPDATE SET status='approved',car_id=excluded.car_id,history=excluded.history,decided_by=excluded.decided_by,decided=now()`,
    claimId || randomUUID(), key, JSON.stringify(newCar), from, to, newCar.id, JSON.stringify(history), by);
  await q.all("UPDATE vehicle_claims SET status='declined',decided_by=$1,decided=now() WHERE plate_key=$2 AND status='pending'", by, key);
  await notify(q, from, "Vehicle transferred", oldCar.plate + " was moved to its new owner's account.");
  await notify(q, to, "Vehicle added to your garage", newCar.plate + " and its service history are now in your account.");
}

// Moves everything of a walk-in customer into the account that the same person opened later.
export async function mergeGuest(q, { guest, email, scope }) {
  const rows = await q.all("SELECT email,data FROM users WHERE email=ANY($1) AND NOT admin AND store_id=$2 ORDER BY email FOR UPDATE", [guest, email], scope);
  const from = rows.find((r) => r.email === guest)?.data, to = rows.find((r) => r.email === email)?.data;
  if (!from?.guest || !to || to.guest) throw new Stop("Choose a walk-in customer and a registered customer of this workshop.");
  const merged = {
    ...to, cars: [...to.cars, ...from.cars], visits: [...to.visits, ...from.visits],
    history: [...to.history, ...from.history].sort((a, b) => b.date.localeCompare(a.date)), version: to.version + 1,
  };
  if (!to.profile.phone) merged.profile = { ...to.profile, phone: from.profile.phone };
  await q.all("UPDATE users SET data=$1 WHERE email=$2", JSON.stringify(merged), email);
  for (const table of ["job_cards", "invoices", "job_photos", "car_photos"]) await q.all("UPDATE " + table + " SET email=$1 WHERE email=$2", email, guest);
  await q.all("DELETE FROM vehicle_claims WHERE from_email=$1 AND to_email=$2", guest, email);
  await q.all("UPDATE vehicle_claims SET to_email=$1 WHERE to_email=$2", email, guest);
  await q.all("UPDATE vehicle_claims SET from_email=$1 WHERE from_email=$2", email, guest);
  await q.all("DELETE FROM users WHERE email=$1", guest);
  await notify(q, email, "Earlier visits added", "Your earlier vehicles, services and invoices are now in your account.");
}
export async function adminWorkshop(db, scope) {
  const [cards, claims, photos] = await Promise.all([
    db.all("SELECT j.email,j.visit_id,j.body,j.updated FROM job_cards j JOIN users u USING(email) WHERE u.store_id=$1", scope),
    db.all(`SELECT c.id,c.plate_key,c.car,c.status,c.created,c.from_email,f.data ? 'guest' AS from_guest,f.name AS from_name,c.to_email,t.name AS to_name
      FROM vehicle_claims c JOIN users f ON f.email=c.from_email JOIN users t ON t.email=c.to_email
      WHERE (f.store_id=$1 OR t.store_id=$1) AND c.status IN ('pending','declined') ORDER BY c.created DESC LIMIT 100`, scope),
    db.all("SELECT p.id,p.email,p.visit_id FROM job_photos p JOIN users u USING(email) WHERE u.store_id=$1 ORDER BY p.created", scope),
  ]);
  return { cards, claims, photos };
}
export async function pendingItems(db, email, visit) {
  const row = await db.one("SELECT body FROM job_cards WHERE email=$1 AND visit_id=$2", email, visit);
  return (row?.body.items || []).some((i) => i.status === "pending");
}
export const cardExists = async (q, email, visit) => !!(await q.one("SELECT 1 FROM job_cards WHERE email=$1 AND visit_id=$2", email, visit));

const text = (v, max) => { if (typeof v !== "string" || v.length > max) throw new Stop("Check the job card fields."); return v.trim(); };

async function saveCard(q, { body, user, scope }) {
  const email = emailValue(body.email);
  const data = (await q.one("SELECT data FROM users WHERE email=$1 AND NOT admin AND store_id=$2 FOR UPDATE", email, scope))?.data;
  const visit = data?.visits.find((v) => v.id === body.visitId);
  if (!visit) throw new Stop("Booking not found in this workshop.", 404);
  if (visit.status !== "Confirmed") throw new Stop("Confirm the booking before you update its job card.");
  const old = (await q.one("SELECT body FROM job_cards WHERE email=$1 AND visit_id=$2", email, visit.id))?.body;
  if ((old?.staffRevision || 0) !== body.staffRevision) throw new Stop("Another staff member changed this job card. Reload before editing.", 409);
  if (!stages.includes(body.stage)) throw new Stop("Choose a valid job status.");
  if (!Array.isArray(body.items) || body.items.length > 60) throw new Stop("Check the estimate.");
  const decided = (old?.items || []).filter((i) => i.status !== "pending");
  const pending = [];
  for (const i of body.items) {
    // A line the customer has just answered is kept as answered, not asked again.
    if (i?.id && decided.some((d) => d.id === i.id)) continue;
    const before = i?.id && (old?.items || []).find((o) => o.id === i.id && o.status === "pending");
    pending.push({ id: before?.id || randomUUID(), ...(await readLine(q, i, scope)), status: "pending" });
  }
  for (const stockId of [...new Set(pending.map((i) => i.stockId).filter(Boolean))].sort()) {
    const need = [...decided.filter((i) => i.status === "approved"), ...pending].filter((i) => i.stockId === stockId).reduce((n, i) => n + (i.qty || 1), 0);
    if (!(await checkFree(q, { stockId, need, scope, email, visitId: visit.id }))) throw new Stop("A selected part is no longer in the inventory.");
  }
  const ready = text(body.ready, 16);
  if (ready && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(ready)) throw new Stop("Check the expected ready time.");
  const mileage = text(body.mileage, 7);
  if (mileage && !/^\d+$/.test(mileage)) throw new Stop("Enter the mileage in numbers.");
  const shown = (i) => [i.id, i.name, i.price, i.qty || 1, i.from === "client"];
  const same = (a, b) => JSON.stringify(a.map(shown)) === JSON.stringify(b.map(shown));
  const asked = pending.length > 0 && !same(pending, (old?.items || []).filter((i) => i.status === "pending"));
  const card = {
    technician: text(body.technician ?? old?.technician ?? "", 100),
    stage: asked ? "Waiting approval" : body.stage,
    mileage, ready,
    fuel: text(body.fuel, 30), condition: text(body.condition, 1500), belongings: text(body.belongings, 500), findings: text(body.findings, 3000),
    items: [...decided, ...pending],
    staffRevision: body.staffRevision + 1, staffName: user.name, answered: old?.answered || "",
  };
  await q.all("INSERT INTO job_cards(email,visit_id,body) VALUES($1,$2,$3) ON CONFLICT(email,visit_id) DO UPDATE SET body=excluded.body,updated=now()",
    email, visit.id, JSON.stringify(card));
  if (asked) await notify(q, email, "Estimate ready for approval", "Please approve or decline the work for " + visit.service + ".");
  else if (!old) await notify(q, email, "Vehicle received", "Your vehicle is checked in for " + visit.service + ".");
  else if (old.stage !== card.stage) await notify(q, email, "Job status: " + card.stage, visit.service);
  return card;
}

async function decideItem(q, { email, scope, admin, body }) {
  const data = (await q.one("SELECT data FROM users WHERE email=$1 AND NOT admin AND ($2::text IS NULL OR store_id=$2) FOR UPDATE", email, admin ? scope : null))?.data;
  const visit = data?.visits.find((v) => v.id === body.visitId);
  const card = visit && (await q.one("SELECT body FROM job_cards WHERE email=$1 AND visit_id=$2 FOR UPDATE", email, visit.id))?.body;
  if (!card || visit.status !== "Confirmed") throw new Stop("This estimate is closed.", 409);
  if (!Array.isArray(body.items) || !body.items.length || typeof body.approve !== "boolean") throw new Stop("Choose the work to approve or decline.");
  for (const asked of body.items) {
    const item = card.items.find((i) => i.id === asked?.id);
    // The customer must answer the price that is on the screen.
    if (!item || item.status !== "pending" || item.price !== asked.price || (item.qty || 1) !== (asked.qty ?? 1)) throw new Stop("The estimate has changed. Check it again before you answer.", 409);
    if (body.own === true) {
      if (!body.approve || item.type !== "part") throw new Stop("Only a part can be marked as the customer's own.");
      // The part stays on the bill, but its price is taken off and our stock is free again.
      item.from = "client";
      for (const k of ["stockId", "cost", "shop"]) delete item[k];
    }
    item.status = body.approve ? "approved" : "declined";
    item.by = admin ? "staff" : "customer";
    item.at = new Date().toISOString();
  }
  if (!card.items.some((i) => i.status === "pending") && card.stage === "Waiting approval")
    card.stage = card.items.some((i) => i.status === "approved") ? "Approved" : "Inspection";
  if (!admin) card.answered = new Date().toISOString();
  await q.all("UPDATE job_cards SET body=$1,updated=now() WHERE email=$2 AND visit_id=$3", JSON.stringify(card), email, visit.id);
  if (admin) await notify(q, email, "Estimate updated by the workshop", (body.own ? "Your own part" : body.approve ? "Approved" : "Declined") + " on your behalf: " + visit.service);
  return card;
}

export async function handleWorkshop({ db, req, res, fail, path, post, admin, body, user, scope }) {
  const routes = admin ? ["/card/save", "/card/decide", "/claims/decide", "/claims/resolve"] : ["/workshop", "/vehicles/remove", "/card/decide", "/claims/create", "/claims/decide", "/claims/cancel"];
  if (!routes.includes(path) || post === (path === "/workshop")) return false;
  const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : null;
  try {
    if (path === "/workshop") {
      const [cards, claims, photos, invoices] = await Promise.all([
        db.all("SELECT visit_id,body FROM job_cards WHERE email=$1", user.email),
        db.all(`SELECT c.id,c.car,c.status,c.car_id,c.history,c.to_email=$1 AS mine,f.data ? 'guest' AS guest,CASE WHEN c.from_email=$1 THEN t.name END AS name
          FROM vehicle_claims c JOIN users t ON t.email=c.to_email JOIN users f ON f.email=c.from_email
          WHERE c.to_email=$1 OR (c.from_email=$1 AND c.status='pending') ORDER BY c.created DESC LIMIT 100`, user.email),
        db.all("SELECT id,visit_id FROM job_photos WHERE email=$1 ORDER BY created", user.email),
        clientInvoices(db, user.email),
      ]);
      // The previous owner sees only the plate and model, not the claimant's entries.
      return res.json({
        cards: cards.map(({ visit_id, body: { staffRevision, staffName, ...card } }) => ({ visit_id, ...card, items: card.items.map(publicLine), photos: photos.filter((p) => p.visit_id === visit_id).map((p) => p.id) })),
        invoices,
        claims: claims.map((c) => ({ id: c.id, plate: c.car.plate, model: c.car.model, status: c.status, mine: c.mine, guest: c.guest, name: c.name || undefined, carId: c.car_id, history: c.mine ? c.history : [] })),
      });
    }
    if (path === "/vehicles/remove") {
      const saved = await db.tx(async (q) => {
        await lockPlates(q);
        const { data } = await q.one("SELECT data FROM users WHERE email=$1 FOR UPDATE", user.email);
        const car = data.cars.find((c) => c.id === body.id && !c.transferred);
        if (!car) throw new Stop("Vehicle not found. Reload the page.", 404);
        if (data.visits.some((v) => v.car === car.id && (v.status === "Confirmed" || (v.status === "Requested" && v.date >= workshopNow().slice(0, 10)))))
          throw new Stop("This vehicle has an open booking. Cancel or finish the booking first.", 409);
        if (await q.one("SELECT 1 FROM vehicle_claims WHERE from_email=$1 AND plate_key=$2 AND status='pending'", user.email, plateKey(car.plate)))
          throw new Stop("Someone asked for this vehicle. Answer that request first.", 409);
        // Old bookings and invoices still need the vehicle's name, so a used vehicle is hidden, not erased.
        if (data.visits.some((v) => v.car === car.id) || data.history.some((r) => r.car === car.id)) car.transferred = workshopNow().slice(0, 10);
        else data.cars = data.cars.filter((c) => c !== car);
        return (await q.one("UPDATE users SET data=$1 WHERE email=$2 RETURNING data", JSON.stringify({ ...data, version: data.version + 1 }), user.email)).data;
      });
      return res.json(saved);
    }
    if (path === "/card/save") return res.json(await db.tx((q) => saveCard(q, { body, user, scope })));
    if (path === "/card/decide")
      return res.json(await db.tx((q) => decideItem(q, { email: admin ? emailValue(body.email) : user.email, scope, admin, body })));
    if (path === "/claims/create") {
      if (!(await rateLimit(db, req, "claim", user.email, 6))) return fail("Please try again in one minute.", 429);
      const car = {};
      for (const [k, max] of [["plate", 20], ["model", 55], ["year", 4], ["miles", 7]]) car[k] = text(body[k], max);
      const key = plateKey(car.plate);
      if (!key || !car.model) throw new Stop("Complete the vehicle details first.");
      car.plate = car.plate.toUpperCase();
      await db.tx(async (q) => {
        await lockPlates(q);
        const holders = await q.all(holdersSql, key);
        if (holders.some((h) => h.email === user.email)) throw new Stop("This vehicle is already in your garage.");
        if (!holders.length) throw new Stop("This vehicle is free now. Save it to your garage.", 409);
        const from = holders[0].email;
        const row = await q.one("INSERT INTO vehicle_claims(id,plate_key,car,from_email,to_email) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id",
          randomUUID(), key, JSON.stringify(car), from, user.email);
        if (!row) throw new Stop("You have already sent a request for this vehicle.", 409);
        await notify(q, from, "Someone claims your vehicle", user.name + " says that " + car.plate + " is now theirs. Approve only if you sold it.");
      });
      return res.json({ ok: true });
    }
    if (path === "/claims/cancel") {
      await db.all("UPDATE vehicle_claims SET status='cancelled',decided=now() WHERE id=$1 AND to_email=$2 AND status='pending'", id, user.email);
      return res.json({ ok: true });
    }
    if (admin && !canManage(user)) return fail("Only a workshop admin can decide who owns a vehicle.", 403);
    if (path === "/claims/decide") {
      if (typeof body.approve !== "boolean") throw new Stop("Choose approve or decline.");
      await db.tx(async (q) => {
        await lockPlates(q);
        const claim = await q.one("SELECT * FROM vehicle_claims WHERE id=$1 FOR UPDATE", id);
        const allowed = claim && (admin
          ? await q.one("SELECT 1 FROM users WHERE email=ANY($1) AND store_id=$2", [claim.from_email, claim.to_email], scope)
          : claim.from_email === user.email);
        if (!allowed) throw new Stop("Request not found.", 404);
        // After the owner declines, a workshop admin may still approve with the registration book.
        if (claim.status !== "pending" && !(admin && body.approve && claim.status === "declined")) throw new Stop("This request is already closed.", 409);
        if (body.approve && body.link === true) {
          if (!admin) throw new Stop("Access denied", 403);
          return mergeGuest(q, { guest: claim.from_email, email: claim.to_email, scope });
        }
        if (body.approve)
          return transfer(q, { key: claim.plate_key, from: claim.from_email, to: claim.to_email, car: claim.car, claimId: claim.id, by: user.email });
        await q.all("UPDATE vehicle_claims SET status='declined',decided_by=$1,decided=now() WHERE id=$2", user.email, claim.id);
        await notify(q, claim.to_email, "Vehicle request declined", claim.car.plate + ": if you own this vehicle, show the registration book at the workshop.");
      });
      return res.json({ ok: true });
    }
    // Accounts created before the plate check can hold the same vehicle twice.
    const key = plateKey(body.plate), keep = emailValue(body.email);
    await db.tx(async (q) => {
      await lockPlates(q);
      const holders = await q.all(holdersSql, key);
      if (!key || holders.length < 2 || !holders.some((h) => h.email === keep) || holders.some((h) => h.store_id !== scope))
        throw new Stop("Select the owner again after you reload the page.", 409);
      for (const h of holders.filter((h) => h.email !== keep)) await transfer(q, { key, from: h.email, to: keep, by: user.email });
    });
    return res.json({ ok: true });
  } catch (err) {
    if (err instanceof Stop) return fail(err.message, err.status);
    throw err;
  }
}

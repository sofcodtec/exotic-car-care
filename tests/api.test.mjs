import test from "node:test";
import assert from "node:assert/strict";
import { connect } from "../backend/src/db.mjs";
import { createApp } from "../backend/src/app.mjs";
import { once } from "node:events";
import { databaseName, dropTestDatabase } from "./helpers.mjs";
import { readFileSync } from "node:fs";

test("isolated API: role access, booking, invoicing, CMS, media and logout", async () => {
  const name = databaseName();
  process.env.DB_NAME = name;
  process.env.ADMIN_EMAIL = "staff@example.test";
  process.env.ADMIN_PASSWORD = "long-test-password";
  const db = await connect();
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  let client = "", staff = "";
  const call = async (path, body, cookie = "", origin = "http://127.0.0.1:5173") => {
    const r = await fetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { Origin: origin, Cookie: cookie, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    return { status: r.status, data: await r.json(), cookie: r.headers.get("set-cookie")?.split(";")[0] || "" };
  };
  try {
    assert.equal((await call("admin/inbox")).status, 401);
    assert.equal((await call("register", { name: "Test", email: "test@example.test", password: "test-password" }, "", "https://untrusted.example")).status, 403);
    const registration = await call("register", { name: "Test", email: "test@example.test", password: "test-password" });
    assert.equal(registration.status, 200); client = registration.cookie;
    assert.ok(client.startsWith("ecc_client="));
    assert.equal((await call("admin/inbox", undefined, client)).status, 401);
    assert.equal((await call("admin/login", { email: "staff@example.test", password: "long-test-password" }, "", "https://untrusted.example")).status, 403);
    const login = await call("admin/login", { email: "staff@example.test", password: "long-test-password" });
    assert.equal(login.status, 200); staff = login.cookie;
    assert.ok(staff.startsWith("ecc_admin="));
    assert.equal((await call("session", undefined, staff)).data.admin, false);
    const account = registration.data.data;
    const booked = await call("portal", {
      ...account,
      cars: [{ id: "car1", plate: "ABC-123", model: "Honda City", year: "2024", miles: "2000" }],
      visits: [{ id: "job1", car: "car1", service: "Oil change", time: "10:00", date: "2030-01-01", mode: "Workshop", status: "Requested" }]
    }, client);
    assert.equal(booked.status, 200, JSON.stringify(booked.data));
    let inbox = (await call("admin/inbox", undefined, staff)).data;
    assert.equal(inbox.customers[0].visits[0].status, "Requested");
    assert.equal(inbox.notifications.filter(n=>n.unread).length,1);
    const notificationId=inbox.notifications[0].id;
    assert.equal((await call("admin/notifications/read",{ids:[notificationId]},staff)).status,200);
    assert.equal((await call("admin/inbox",undefined,staff)).data.notifications[0].unread,false);
    const edit = { email: account.profile.email, id: "job1", version: booked.data.version };
    const confirmed = await call("admin/booking", { ...edit, status: "Confirmed" }, staff);
    assert.equal(confirmed.status, 200);
    const notification=(await call("client-notifications",undefined,client)).data[0];
    assert.equal(notification.title,"Appointment approved");
    assert.equal(notification.unread,true);
    assert.equal((await call("client-notifications",{ids:[notification.id]},client)).data[0].unread,false);
    assert.equal((await call("client-notifications",undefined,client)).data[0].unread,false);
    const done = await call("admin/invoices/save", { email: edit.email, visitId: "job1", revision: 0, lines: [{ type: "service", name: "Oil change", qty: 1, price: 8000 }], discount: 0, payment: { amount: 3000, method: "Cash" } }, staff);
    assert.equal(done.status, 200);
    assert.equal((await call("client-notifications",undefined,client)).data[0].title,"Invoice ready");
    assert.equal((await call("admin/inbox",undefined,staff)).data.notifications[0].unread,false);
    const demo=await call("admin/records/inventory",{record:{name:"Demo stock",Quantity:"3",demo:"true"}},staff);
    assert.equal(demo.status,200);
    assert.equal((await call("admin/inbox",undefined,staff)).data.records.inventory.length,1);
    const changed=await call("admin/records/inventory",{id:demo.data.id,revision:demo.data.revision,record:{name:"Edited demo stock",Quantity:"5",demo:"true"}},staff);
    assert.equal(changed.status,200);
    assert.equal((await call("admin/records/inventory",{id:changed.data.id,revision:changed.data.revision,remove:true},staff)).status,200);
    assert.equal((await call("session", undefined, client)).data.data.history[0].paid, 3000);
    assert.equal((await call("admin/theme", { brand: "#003399", ink: "#101012", surface: "#f7f6f3" }, staff)).status, 200);
    assert.equal((await call("session")).data.theme.brand, "#003399");
    const bytes = readFileSync(new URL("./test-clip.webm", import.meta.url));
    const upload = await fetch(base + "admin/upload", { method: "POST", headers: { Origin: "http://127.0.0.1:5173", Cookie: staff, "Content-Type": "video/webm", "X-More": "0" }, body: bytes });
    assert.equal(upload.status, 200);
    const { url } = await upload.json();
    const mediaPath = url.slice(5);
    assert.equal((await fetch(base + mediaPath)).status, 404);
    assert.equal((await fetch(base + "admin/" + mediaPath, { headers: { Cookie: staff } })).status, 200);
    const image = readFileSync(new URL("../public/images/services/detailing.webp", import.meta.url));
    const imageUpload = await fetch(base + "admin/upload", {method:"POST",headers:{Origin:"http://127.0.0.1:5173",Cookie:staff,"Content-Type":"image/webp","X-More":"0"},body:image});
    assert.equal(imageUpload.status,200);
    const imageUrl = (await imageUpload.json()).url;
    assert.equal((await fetch(base + imageUrl.slice(5))).status,404);
    assert.equal((await fetch(base + "admin/" + imageUrl.slice(5),{headers:{Cookie:staff}})).status,200);
    const site = {
      phone: "+92 333 7777777", email: "info@example.test", address: "Karachi", hours: "9-5", announcement: "Workshop update", whatsapp: "",
      services: [{ name: "Oil change", description: "Test", enabled: true, home: false, image: 0, slug:"oil-change", heroImage:imageUrl, detailImage:imageUrl, detailDescription:"Detailed maintenance", included:"Filter\nOil", process:"Inspect | Check oil" }, { name:"Tyre check", description:"Tread", enabled:true, home:false, image:3 }],
      plans: [["A","100","A"],["B","200","B"],["C","300","C"]],
      reviews: [], work: [{ title: "Workshop video", description: "", category: "Workshop", visible: true, url }]
    };
    assert.equal((await call("admin/site",{...site, services:site.services.map((s,i)=>i? s : {...s,heroImage:url})},staff)).status,400);
    const published = await call("admin/site", site, staff);
    assert.equal(published.status, 200);
    const media = await fetch(base + mediaPath, { headers: { Range: "bytes=0-" } });
    assert.equal(media.status, 206);
    assert.deepEqual(Buffer.from(await media.arrayBuffer()), bytes);
    assert.equal((await call("session")).data.site.announcement, "Workshop update");
    const detail = (await call("session")).data.site.services[0];
    assert.equal(detail.detailDescription,"Detailed maintenance");
    assert.equal(detail.heroImage,imageUrl);
    assert.deepEqual(Buffer.from(await (await fetch(base + imageUrl.slice(5))).arrayBuffer()),image);
    const hidden = {...published.data, services:published.data.services.map((s,i)=>i?s:{...s,enabled:false})};
    assert.equal((await call("admin/site",hidden,staff)).status,200);
    assert.equal((await fetch(base + imageUrl.slice(5))).status,404);
    assert.equal((await call("session")).data.site.services.some(s=>s.slug==="oil-change"),false);
    assert.equal((await call("admin/logout", {}, staff)).status, 200);
    assert.equal((await call("admin/inbox", undefined, staff)).status, 401);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await db.close();
    await dropTestDatabase(name);
  }
});
x
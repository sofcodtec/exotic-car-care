import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { connect } from "../backend/src/db.mjs";
import { createApp } from "../backend/src/app.mjs";
import { validSlot, readPin, itemsTotal } from "../frontend/shared/schedule.mjs";
import { total, clientParts, partsCost } from "../frontend/shared/billing.mjs";
import { databaseName, dropTestDatabase } from "./helpers.mjs";

test("bill arithmetic, times and map pins", () => {
  const b = { lines: [{ qty: 1, price: 5350 }, { qty: 1, price: 50000, from: "client" }, { qty: 1, price: 2000 }], discount: 350 };
  assert.equal(clientParts(b), 50000);
  assert.equal(total(b), 7000);
  assert.equal(itemsTotal([{ status: "approved", price: 900 }, { status: "approved", price: 100, qty: 3 }, { status: "approved", price: 5, qty: 2, from: "client" }]), 1200);
  assert.equal(validSlot("2090-05-01", "13:00"), true);
  assert.equal(validSlot("2090-05-01", "02:35"), true);
  for (const bad of ["24:00", "9:00", "09:60", ""]) assert.equal(validSlot("2090-05-01", bad), false, bad);
  assert.deepEqual(readPin("24.860700,67.001100"), [24.8607, 67.0011]);
  for (const bad of ["", "91,0", "1,181", "24.8,67&x=1", "javascript:1,2", undefined]) assert.equal(readPin(bad), null, bad);
});

test("quotation parts, customer's own part, stock held for jobs, car photo and pin", async () => {
  const name = databaseName();
  Object.assign(process.env, { DB_NAME: name, ADMIN_EMAIL: "boss@example.test", ADMIN_PASSWORD: "long-test-password" });
  const db = await connect(), server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const call = async (path, body, cookie = "") => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { Origin: "http://127.0.0.1:5173", Cookie: cookie, ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    return { status: r.status, data: /json/.test(r.headers.get("content-type")) ? await r.json() : null, cookie: r.headers.get("set-cookie")?.split(";")[0] || "" };
  };
  const ok = async (...a) => { const r = await call(...a); assert.equal(r.status, 200, a[0] + " " + JSON.stringify(r.data)); return r.data; };
  const bad = async (pattern, ...a) => { const r = await call(...a); assert.equal(r.status, 400, a[0] + " " + JSON.stringify(r.data)); assert.match(r.data.error, pattern); };
  try {
    const boss = (await call("admin/login", { email: "boss@example.test", password: "long-test-password" })).cookie;
    const user = async (n) => (await call("register", { name: n, email: n + "@example.test", password: "test-password" })).cookie;
    const ali = await user("ali"), sara = await user("sara");
    // Car photo
    const image = Buffer.concat([Buffer.from("ffd8ffe0", "hex"), Buffer.alloc(500, 1)]).toString("base64");
    await bad(/photo/, "car-photo", { image: "aGVsbG8=" }, ali);
    const photo = (await ok("car-photo", { image }, ali)).id;
    const setup = async (cookie, plate, extra = {}, visit = {}) => {
      const { data } = await ok("session", null, cookie);
      return call("portal", { ...data, cars: [{ id: "c1", plate, model: "Toyota Vigo", year: "2020", miles: "1", ...extra }], visits: [{ id: "v1", car: "c1", service: "AC Service", date: "2090-05-01", time: "13:00", mode: "Home service", address: "Street 1", status: "Requested", notes: "", ...visit }] }, cookie);
    };
    assert.equal((await setup(sara, "S-1", { photo })).status, 400); // someone else's photo
    assert.equal((await setup(ali, "A-1", { photo }, { pin: "1,2&x=3" })).status, 400);
    assert.equal((await setup(ali, "A-1", { photo }, { pin: "24.860700,67.001100" })).status, 200);
    assert.equal((await setup(sara, "S-1", {}, { time: "03:15" })).status, 200);
    assert.equal((await call("photo/" + photo, null, ali)).status, 200);
    assert.equal((await call("photo/" + photo, null, sara)).status, 404);
    assert.equal((await call("admin/photo/" + photo, null, boss)).status, 200);
    const inbox = () => ok("admin/inbox", null, boss);
    for (const email of ["ali@example.test", "sara@example.test"]) {
      const c = (await inbox()).customers.find((x) => x.profile.email === email);
      await ok("admin/booking", { email, version: c.version, id: "v1", status: "Confirmed" }, boss);
    }
    // Quotation
    const filter = await ok("admin/records/inventory", { record: { name: "Oil filter", SKU: "OF", Quantity: "3", "Unit price (PKR)": "900", Supplier: "x", "Cost price (PKR)": "600" } }, boss);
    const card = (email, staffRevision, items) => ({ email, visitId: "v1", stage: "Inspection", mileage: "", technician: "", fuel: "", condition: "", belongings: "", findings: "", ready: "", staffRevision, items });
    const A = "ali@example.test", S = "sara@example.test";
    const quote = [
      { type: "service", name: "Service charges", qty: 1, price: 2000 },
      { type: "part", name: "Oil filter", from: "stock", stockId: filter.id, qty: 2, price: 900 },
      { type: "part", name: "AC filter", from: "stock", received: 4, cost: 1000, qty: 1, price: 1500 },
      { type: "part", name: "Radiator", from: "shop", shop: "Ali Autos", cost: 8000, qty: 1, price: 10000 },
      { type: "part", name: "Seat cover", from: "client", qty: 1, price: 50000 },
    ];
    await bad(/Choose/, "admin/card/save", card(A, 0, [{ type: "part", name: "X", from: "stock", qty: 1, price: 1 }]), boss);
    await bad(/only 1 came in/, "admin/card/save", card(A, 0, [{ ...quote[2], received: 1, qty: 2 }]), boss);
    await bad(/Only 3 of Oil filter/, "admin/card/save", card(A, 0, [{ ...quote[1], qty: 4 }]), boss);
    await bad(/already in the inventory/, "admin/card/save", card(A, 0, [{ ...quote[2], name: "oil FILTER" }]), boss);
    assert.equal((await inbox()).records.inventory.length, 1); // failed saves add nothing
    const saved = await ok("admin/card/save", card(A, 0, quote), boss);
    let parts = (await inbox()).records.inventory;
    const added = parts.find((r) => r.body.name === "AC filter");
    assert.deepEqual([added.body.Quantity, added.body["Cost price (PKR)"], added.body["Unit price (PKR)"]], ["4", "1000", "1500"]);
    // Two of three filters are held for Ali from the moment the quotation is sent
    await bad(/Only 1 of Oil filter free in stock \(2 kept/, "admin/card/save", card(S, 0, [{ ...quote[1], qty: 2 }]), boss);
    // The customer never sees where we buy or what we pay
    let mine = (await ok("workshop", null, ali)).cards[0];
    assert.equal(/Autos|8000|stockId|cost|shop/.test(JSON.stringify(mine.items)), false);
    const line = (n) => { const { id, price, qty } = mine.items.find((i) => i.name === n); return { id, price, qty }; };
    const decide = (items, more = {}) => call("card/decide", { visitId: "v1", approve: true, items, ...more }, ali);
    assert.equal((await decide([{ ...line("Oil filter"), qty: 1 }])).status, 409); // not what is on the screen
    assert.equal((await decide([line("Service charges")], { own: true })).status, 400);
    assert.equal((await decide([line("Radiator")], { own: true })).status, 200); // "I have this part"
    assert.equal((await decide([line("Oil filter")], { own: true })).status, 200);
    assert.equal((await decide(["Service charges", "AC filter", "Seat cover"].map(line))).status, 200);
    mine = (await ok("workshop", null, ali)).cards[0];
    assert.equal(mine.stage, "Approved");
    assert.equal(itemsTotal(mine.items), 3500);
    await ok("admin/card/save", card(S, 0, [{ ...quote[1], qty: 3 }]), boss); // Ali's filters are free again
    // A declined line frees its part too; editing a card keeps its own part and does not add it twice
    const sc = await ok("admin/card/save", card(S, 1, [{ ...(await inbox()).cards.find((c) => c.email === S).body.items[0], qty: 2 }]), boss);
    assert.equal(sc.items[0].qty, 2);
    // Invoice
    const approved = (await inbox()).cards.find((c) => c.email === A).body.items.map(({ id, ...i }) => i);
    const bill = { email: A, visitId: "v1", revision: 0, lines: approved, discount: 500, note: "", warranty: "", nextDate: "", nextKm: "" };
    await bad(/discount/, "admin/invoices/save", { ...bill, discount: 3501 }, boss); // not from the customer's own parts
    await bad(/Only 1 of Oil filter/, "admin/invoices/save", { ...bill, lines: [{ ...quote[1], qty: 2 }] }, boss); // held for Sara
    const inv = await ok("admin/invoices/save", bill, boss);
    assert.equal(clientParts(inv.body), 61800);
    assert.equal(total(inv.body), 3000);
    assert.equal(partsCost(inv.body), 1000);
    parts = (await inbox()).records.inventory;
    assert.equal(parts.find((r) => r.body.name === "AC filter").body.Quantity, "3");
    assert.equal(parts.find((r) => r.body.name === "Oil filter").body.Quantity, "3");
    const again = await ok("admin/invoices/save", { ...bill, revision: 1, lines: inv.body.lines }, boss);
    assert.equal(total(again.body), 3000);
    assert.equal((await inbox()).records.inventory.find((r) => r.body.name === "AC filter").body.Quantity, "3");
    const seen = (await ok("workshop", null, ali)).invoices[0];
    assert.equal(/cost|shop|stockId/.test(JSON.stringify(seen.body)), false);
    assert.equal(total(seen.body), 3000);
    assert.equal(saved.items.length, 5);
  } finally {
    server.close();
    await db.close();
    await dropTestDatabase(name);
  }
});

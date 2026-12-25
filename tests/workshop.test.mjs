import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { connect } from "../backend/src/db.mjs";
import { createApp } from "../backend/src/app.mjs";
import { workshopNow, validSlot } from "../frontend/shared/schedule.mjs";
import { databaseName, dropTestDatabase } from "./helpers.mjs";

test("job cards, estimate approval, booking times and vehicle ownership", async () => {
  const name = databaseName();
  Object.assign(process.env, { DB_NAME: name, ADMIN_EMAIL: "boss@example.test", ADMIN_PASSWORD: "long-test-password" });
  const db = await connect();
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const call = async (path, body, cookie = "") => {
    const r = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { Origin: "http://127.0.0.1:5173", Cookie: cookie, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { status: r.status, data: await r.json(), cookie: r.headers.get("set-cookie")?.split(";")[0] || "" };
  };
  const person = async (n) => (await call("register", { name: n, email: n + "@example.test", password: "test-password" })).cookie;
  const mine = async (cookie) => (await call("session", null, cookie)).data.data;
  const car = (id, plate) => ({ id, plate, model: "Toyota Hilux", year: "2020", miles: "1000" });
  const visit = (id, over = {}) => ({ id, car: "c1", service: "Oil change + Tyres & Wheels", issue: "Noise", time: "10:00", date: "2030-01-01", mode: "Workshop", status: "Requested", ...over });
  try {
    const boss = (await call("admin/login", { email: "boss@example.test", password: "long-test-password" })).cookie;
    const ali = await person("ali"), sara = await person("sara"), omar = await person("omar");
    const staffStore = (await call("admin/stores/create", { name: "Second" }, boss)).data;
    await call("admin/users/create", { email: "far@example.test", name: "Far", role: "store_admin", storeId: staffStore.id, password: "long-test-password" }, boss);
    await call("admin/users/create", { email: "tech@example.test", name: "Tech", role: "staff", storeId: "main", password: "long-test-password" }, boss);
    const far = (await call("admin/login", { email: "far@example.test", password: "long-test-password" })).cookie;
    const tech = (await call("admin/login", { email: "tech@example.test", password: "long-test-password" })).cookie;

    // Booking times
    assert.equal(validSlot("2020-01-01", "10:00"), false);
    assert.equal(validSlot("2030-02-31", "10:00"), false);
    let data = await mine(ali);
    const today = workshopNow().slice(0, 10);
    for (const over of [{ date: "2020-01-01" }, { time: "25:00" }, { date: today, time: "00:00" }, { service: " " }])
      assert.equal((await call("portal", { ...data, cars: [car("c1", "ABC-123")], visits: [visit("v1", over)] }, ali)).status, 400);
    const saved = await call("portal", { ...data, cars: [car("c1", "ABC-123")], visits: [visit("v1")] }, ali);
    assert.equal(saved.status, 200, JSON.stringify(saved.data));

    // The same plate, written differently, cannot be saved in another account
    const taken = await call("portal", { ...(await mine(sara)), cars: [car("s1", "abc 123")] }, sara);
    assert.equal(taken.status, 409);
    assert.equal(taken.data.code, "plate_taken");
    assert.equal(JSON.stringify(taken.data).includes("ali"), false);

    // Job card
    const target = { email: "ali@example.test", visitId: "v1" };
    const fields = { stage: "Inspection", mileage: "52000", fuel: "1/2", condition: "Scratch", belongings: "", findings: "Worn pads", ready: "2030-01-01T17:00", staffRevision: 0, items: [{ name: "Brake pads", price: 8000 }, { name: "Polish", price: 3000 }] };
    assert.equal((await call("admin/card/save", { ...target, ...fields }, boss)).status, 400); // not confirmed
    data = await mine(ali);
    assert.equal((await call("admin/booking", { email: target.email, id: "v1", version: data.version, status: "Confirmed" }, boss)).status, 200);
    assert.equal((await call("admin/card/save", { ...target, ...fields }, far)).status, 404);
    assert.equal((await call("card/save", { ...target, ...fields }, ali)).status, 403);
    assert.equal((await call("admin/card/save", { ...target, ...fields, items: [{ name: "x", price: -1 }] }, boss)).status, 400);
    const card = (await call("admin/card/save", { ...target, ...fields }, tech)).data;
    assert.equal(card.stage, "Waiting approval");
    assert.equal((await call("admin/card/save", { ...target, ...fields }, boss)).status, 409); // stale staff revision

    data = await mine(ali);
    const complete = { ...target, revision: 0, lines: [{ type: "service", name: "Brake pads", qty: 1, price: 8000 }], discount: 0 };
    assert.equal((await call("admin/invoices/save", complete, boss)).status, 400); // open estimate
    const cancel = { ...data, visits: data.visits.map((v) => ({ ...v, status: "Cancelled" })) };
    assert.equal((await call("portal", cancel, ali)).status, 409);
    const [pads, polish] = (await call("workshop", null, ali)).data.cards[0].items;
    assert.equal("staffName" in (await call("workshop", null, ali)).data.cards[0], false);
    assert.equal((await call("card/decide", { visitId: "v1", approve: true, items: [{ id: pads.id, price: 1 }] }, ali)).status, 409);
    assert.equal((await call("card/decide", { visitId: "v1", approve: true, items: [pads] }, sara)).status, 409);
    assert.equal((await call("card/decide", { visitId: "v1", approve: true, items: [pads] }, ali)).status, 200);
    // A later staff save cannot change or drop an answered line
    const later = (await call("admin/card/save", { ...target, ...fields, staffRevision: 1, items: [{ id: pads.id, name: "Brake pads", price: 99999 }, polish] }, boss)).data;
    assert.deepEqual(later.items.map((i) => [i.name, i.price, i.status]), [["Brake pads", 8000, "approved"], ["Polish", 3000, "pending"]]);
    const answered = (await call("card/decide", { visitId: "v1", approve: false, items: [polish] }, ali)).data;
    assert.equal(answered.items[1].status, "declined");
    assert.ok((await call("admin/inbox", null, boss)).data.notifications.some((n) => n.title === "Customer answered an estimate"));

    // Ownership cannot move while the vehicle is at the workshop
    const wanted = { plate: "ABC123", model: "Toyota Hilux", year: "2020", miles: "52000" };
    assert.equal((await call("claims/create", wanted, sara)).status, 200);
    assert.equal((await call("claims/create", wanted, sara)).status, 409);
    const claim = (await call("workshop", null, ali)).data.claims[0];
    assert.equal(claim.name, "sara");
    assert.equal(JSON.stringify(claim).includes("@"), false);
    assert.equal((await call("claims/decide", { id: claim.id, approve: true }, sara)).status, 404);
    assert.equal((await call("claims/decide", { id: claim.id, approve: true }, ali)).status, 409);
    data = await mine(ali);
    assert.equal((await call("admin/invoices/save", complete, boss)).status, 200);
    assert.equal((await call("admin/claims/decide", { id: claim.id, approve: true }, tech)).status, 403);
    assert.equal((await call("admin/claims/decide", { id: claim.id, approve: true }, far)).status, 404);
    assert.equal((await call("claims/decide", { id: claim.id, approve: false }, ali)).status, 200);
    assert.equal((await call("claims/decide", { id: claim.id, approve: true }, ali)).status, 409);
    assert.equal((await call("admin/claims/decide", { id: claim.id, approve: true }, boss)).status, 200); // registration book checked

    const saraData = await mine(sara), aliData = await mine(ali);
    assert.equal(saraData.cars.length, 1);
    assert.ok(aliData.cars[0].transferred);
    assert.equal(aliData.history.length, 1); // old bills stay with the person who paid
    const history = (await call("workshop", null, sara)).data.claims.find((c) => c.status === "approved").history;
    assert.equal(history[0].findings, "Worn pads");
    assert.deepEqual(history[0].work, ["Brake pads"]);
    assert.equal(/ali|8000|amount|paid/i.test(JSON.stringify(history)), false);
    // The old owner cannot take it back or book it
    assert.equal((await call("portal", { ...aliData, cars: aliData.cars.map(({ transferred, ...c }) => c) }, ali)).status, 400);
    assert.equal((await call("portal", { ...aliData, visits: [visit("v2", { car: "c1" }), ...aliData.visits] }, ali)).status, 400);
    // The history follows a second sale
    assert.equal((await call("claims/create", wanted, omar)).status, 200);
    const second = (await call("workshop", null, sara)).data.claims.find((c) => !c.mine);
    assert.equal((await call("claims/decide", { id: second.id, approve: true }, sara)).status, 200);
    assert.equal((await call("workshop", null, omar)).data.claims[0].history.length, 1);

    // Accounts that shared a plate before this check existed
    for (const who of ["ali", "sara"])
      await db.all("UPDATE users SET data=jsonb_set(data,'{cars}',data->'cars' || $1::jsonb) WHERE email=$2", JSON.stringify([car("dup-" + who, "DUP-1")]), who + "@example.test");
    assert.equal((await call("admin/claims/resolve", { plate: "DUP-1", email: "sara@example.test" }, tech)).status, 403);
    assert.equal((await call("admin/claims/resolve", { plate: "DUP-1", email: "sara@example.test" }, boss)).status, 200);
    assert.ok((await mine(ali)).cars.find((c) => c.id === "dup-ali").transferred);
    assert.equal((await mine(sara)).cars.find((c) => c.id === "dup-sara").transferred, undefined);

    // Deleting a vehicle: never with an open booking, and old bills keep its name
    const free = await call("portal", { ...(await mine(ali)), cars: [car("new1", "NEW-1"), car("new2", "NEW-2"), ...(await mine(ali)).cars], visits: [visit("v9", { car: "new1" }), ...(await mine(ali)).visits] }, ali);
    assert.equal(free.status, 200, JSON.stringify(free.data));
    assert.equal((await call("vehicles/remove", { id: "new1" }, ali)).status, 409);
    assert.equal((await call("vehicles/remove", { id: "new2" }, sara)).status, 404);
    assert.equal((await call("vehicles/remove", { id: "new2" }, ali)).data.cars.some((c) => c.id === "new2"), false);
    const closed = await call("portal", { ...(await mine(ali)), visits: (await mine(ali)).visits.map((v) => (v.id === "v9" ? { ...v, status: "Cancelled" } : v)) }, ali);
    assert.equal(closed.status, 200);
    assert.ok((await call("vehicles/remove", { id: "new1" }, ali)).data.cars.find((c) => c.id === "new1").transferred);
    assert.equal((await call("portal", { ...(await mine(sara)), cars: [car("s9", "NEW-1"), ...(await mine(sara)).cars] }, sara)).status, 200); // the plate is free again

    // Two accounts save the same new plate at the same moment
    const [a, b] = [await mine(ali), await mine(sara)];
    const race = await Promise.all([[a, ali, "r1"], [b, sara, "r2"]].map(([d, cookie, id]) => call("portal", { ...d, cars: [car(id, "RACE-1"), ...d.cars] }, cookie)));
    assert.deepEqual(race.map((r) => r.status).sort(), [200, 409]);
  } finally {
    server.close();
    await db.close();
    await dropTestDatabase(name);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { connect } from "../backend/src/db.mjs";
import { createApp } from "../backend/src/app.mjs";
import { workshopNow } from "../frontend/shared/schedule.mjs";
import { salaryMonth, salaryBefore, profitMonth, total } from "../frontend/shared/billing.mjs";
import { databaseName, dropTestDatabase } from "./helpers.mjs";

test("salary and profit arithmetic", () => {
  const money = { rates: [{ employee_id: "a", month: "2026-01", amount: 30000 }, { employee_id: "a", month: "2026-03", amount: 40000 }], entries: [
    { employee_id: "a", month: "2026-01", kind: "paid", amount: 25000 }, { employee_id: "a", month: "2026-02", kind: "advance", amount: 5000 }, { employee_id: "a", month: "2026-02", kind: "paid", amount: 25000 },
    { employee_id: "a", month: "2026-03", kind: "bonus", amount: 2000 }, { employee_id: "a", month: "2026-03", kind: "deduction", amount: 1000 }] };
  assert.equal(salaryMonth(money, "a", "2025-12").salary, 0);
  assert.equal(salaryMonth(money, "a", "2026-02").due, 0);
  assert.equal(salaryBefore(money, "a", "2026-03"), 5000);
  assert.equal(salaryMonth(money, "a", "2026-03").earned, 41000);
  const body = { date: "2026-03-05", lines: [{ qty: 2, price: 5000, cost: 3000 }], discount: 1000, payments: [{ amount: 4000, date: "2026-03-05" }] };
  const row = profitMonth({ invoices: [{ body }], expenses: [{ body: { Date: "2026-03-01", "Amount (PKR)": "20000" } }, { body: { Date: "2026-03-01", "Amount (PKR)": "9", demo: "true" } }], money }, "2026-03");
  assert.deepEqual([row.sales, row.parts, row.expenses, row.salaries, row.profit, row.received], [9000, 6000, 20000, 41000, -58000, 4000]);
});

test("invoices, stock, walk-in customers, photos and owner-only salaries", async () => {
  const name = databaseName();
  Object.assign(process.env, { DB_NAME: name, ADMIN_EMAIL: "boss@example.test", ADMIN_PASSWORD: "long-test-password" });
  const db = await connect();
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const call = async (path, body, cookie = "") => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { Origin: "http://127.0.0.1:5173", Cookie: cookie, ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    return { status: r.status, type: r.headers.get("content-type"), data: /json/.test(r.headers.get("content-type")) ? await r.json() : null, cookie: r.headers.get("set-cookie")?.split(";")[0] || "" };
  };
  const ok = async (...a) => { const r = await call(...a); assert.equal(r.status, 200, a[0] + " " + JSON.stringify(r.data)); return r.data; };
  try {
    const login = async (email) => (await call("admin/login", { email, password: "long-test-password" })).cookie;
    const boss = await login("boss@example.test");
    const store = await ok("admin/stores/create", { name: "Second" }, boss);
    for (const [email, role, storeId] of [["manager@example.test", "store_admin", "main"], ["tech@example.test", "staff", "main"], ["far@example.test", "store_admin", store.id]])
      await ok("admin/users/create", { email, name: email, role, storeId, password: "long-test-password" }, boss);
    const manager = await login("manager@example.test"), tech = await login("tech@example.test"), far = await login("far@example.test");
    const part = await ok("admin/records/inventory", { record: { name: "Oil filter", SKU: "OF", Quantity: "5", "Unit price (PKR)": "900", Supplier: "", "Cost price (PKR)": "600" } }, tech);
    const stock = async () => (await ok("admin/inbox", null, boss)).records.inventory[0].body.Quantity;

    // Walk-in
    const job = { plate: "lea 12-345", model: "Honda City", year: "2021", miles: "40000", name: "Bilal", phone: "0300-1234567", email: "bilal@example.test", services: ["Oil change"], issue: "", technician: "Asif", ready: "" };
    assert.equal((await call("admin/jobs/create", { ...job, name: "" }, tech)).status, 400);
    assert.equal((await call("admin/jobs/create", { ...job, phone: "", email: "" }, tech)).status, 400);
    assert.equal((await call("admin/jobs/create", { ...job, services: [] }, tech)).status, 400);
    const first = await ok("admin/jobs/create", job, tech);
    const again = await ok("admin/jobs/create", { ...job, plate: "NEW-9", phone: "+92 300 1234567", email: "" }, tech);
    assert.equal(again.email, first.email); // same phone, same customer
    assert.equal((await call("admin/jobs/create", job, far)).status, 400); // held by another workshop
    assert.equal((await call("login", { email: first.email, password: "password12" })).status, 401);

    // Photos
    const image = Buffer.concat([Buffer.from("ffd8ffe0", "hex"), Buffer.alloc(500, 1)]).toString("base64");
    assert.equal((await call("admin/photos/add", { ...first, image: Buffer.alloc(500, 1).toString("base64") }, tech)).status, 400);
    assert.equal((await call("admin/photos/add", { ...first, image }, far)).status, 404);
    const photo = await ok("admin/photos/add", { ...first, image }, tech);
    assert.equal((await call("admin/photo/" + photo.id, null, tech)).type, "image/jpeg");
    assert.equal((await call("admin/photo/" + photo.id, null, far)).status, 404);

    // Invoice and stock
    const bill = { ...first, revision: 0, discount: 300, note: "", warranty: "1 month", nextDate: "2030-01-01", nextKm: "45000",
      lines: [{ type: "service", name: "Oil change", qty: 1, price: 2000 }, { type: "part", name: "Oil filter", stockId: part.id, qty: 2, price: 900 }] };
    for (const wrong of [{ lines: [] }, { discount: 999999 }, { discount: -1 }, { payment: { amount: 9999, method: "Cash" } }, { payment: { amount: 10, method: "x" } }, { lines: [{ ...bill.lines[1], qty: 6 }] }, { lines: [{ ...bill.lines[1], qty: 0.5 }] }])
      assert.equal((await call("admin/invoices/save", { ...bill, ...wrong }, tech)).status, 400, JSON.stringify(wrong));
    assert.equal(await stock(), "5"); // failed attempts change nothing
    assert.equal((await call("admin/invoices/save", bill, far)).status, 400);
    const row = await ok("admin/invoices/save", { ...bill, payment: { amount: 1000, method: "Cash" } }, tech);
    assert.match(row.id, /^INV-\d+$/);
    assert.equal(total(row.body), 3500);
    assert.equal(row.body.lines[1].cost, 600);
    assert.equal(await stock(), "3");
    assert.equal((await call("admin/invoices/save", { ...bill, revision: 1 }, tech)).status, 403); // staff cannot rewrite a bill
    assert.equal((await call("admin/invoices/save", bill, manager)).status, 409);
    const edited = await ok("admin/invoices/save", { ...bill, revision: 1, lines: [row.body.lines[0], { ...row.body.lines[1], qty: 1 }] }, manager);
    assert.equal(await stock(), "4"); // the unused part is back
    assert.equal((await call("admin/invoices/pay", { id: row.id, amount: 5000, method: "Cash" }, tech)).status, 400);
    const paid = await ok("admin/invoices/pay", { id: row.id, amount: 1600, method: "Card" }, tech);
    assert.equal(paid.body.payments.length, 2);
    assert.equal((await call("admin/invoices/unpay", { id: row.id, paymentId: paid.body.payments[1].id }, tech)).status, 403);
    assert.equal((await call("admin/invoices/pay", { id: row.id, amount: 1, method: "Cash" }, far)).status, 404);
    // Two workers cannot sell the same last part
    const third = await ok("admin/jobs/create", { ...job, plate: "NEW-10" }, tech);
    const race = await Promise.all([again, third].map((j) => call("admin/invoices/save", { ...bill, ...j, discount: 0, lines: [{ ...bill.lines[1], qty: 3 }] }, tech)));
    assert.deepEqual(race.map((r) => r.status).sort(), [200, 400]);
    assert.equal(await stock(), "1");

    // The customer opens an account later; the workshop confirms who it is
    const bilal = (await call("register", { name: "Bilal", email: "bilal@example.test", password: "test-password" })).cookie;
    assert.equal((await ok("workshop", null, bilal)).invoices.length, 0); // a matching email alone shows nothing
    assert.equal((await call("admin/customers/link", { guest: first.email, email: "bilal@example.test" }, tech)).status, 403);
    assert.equal((await call("admin/customers/link", { guest: first.email, email: "bilal@example.test" }, far)).status, 400);
    await ok("admin/customers/link", { guest: first.email, email: "bilal@example.test" }, manager);
    const mine = await ok("workshop", null, bilal), data = (await ok("session", null, bilal)).data;
    assert.equal(data.cars.length, 3);
    assert.equal(data.history.find((h) => h.id === row.id).paid, 2600);
    const own = mine.invoices.find((i) => i.id === row.id);
    assert.equal(/cost|stockId|"by"/.test(JSON.stringify(own)), false);
    assert.equal(mine.cards.find((c) => c.visit_id === first.visitId).photos[0], photo.id);
    assert.equal((await call("photo/" + photo.id, null, bilal)).status, 200);
    const other = (await call("register", { name: "Other", email: "other@example.test", password: "test-password" })).cookie;
    assert.equal((await call("photo/" + photo.id, null, other)).status, 404);
    assert.equal((await call("invoices/approve", { id: own.id, revision: own.revision }, other)).status, 409);
    await ok("invoices/approve", { id: own.id, revision: own.revision }, bilal);
    assert.equal((await call("invoices/approve", { id: own.id, revision: edited.revision - 1 }, bilal)).status, 409);
    const saved = await call("portal", { ...data, profile: { ...data.profile, phone: "0300 1234567" } }, bilal);
    assert.equal(saved.status, 200, JSON.stringify(saved.data));
    // Claim on a walk-in vehicle by the same person
    await ok("admin/jobs/create", { ...job, plate: "WALK-1", name: "Hina", phone: "03110000000", email: "" }, tech);
    const hina = (await call("register", { name: "Hina", email: "hina@example.test", password: "test-password" })).cookie;
    await ok("claims/create", { plate: "WALK1", model: "Honda", year: "2020", miles: "1" }, hina);
    const claim = (await ok("admin/inbox", null, manager)).claims[0];
    assert.equal(claim.from_guest, true);
    await ok("admin/claims/decide", { id: claim.id, approve: true, link: true }, manager);
    assert.equal((await ok("session", null, hina)).data.visits[0].status, "Confirmed");

    // Salaries
    const worker = await ok("admin/records/employees", { record: { name: "Asif", Role: "Technician", Phone: "1", Shift: "Morning" } }, tech), month = workshopNow().slice(0, 7);
    for (const cookie of [manager, tech]) {
      assert.equal((await call("admin/money", null, cookie)).status, 403);
      assert.equal((await call("admin/salary/rate", { employeeId: worker.id, month, amount: 1 }, cookie)).status, 403);
    }
    await ok("admin/salary/rate", { employeeId: worker.id, month, amount: 40000 }, boss);
    await ok("admin/salary/entry", { employeeId: worker.id, month, kind: "advance", amount: 5000, date: month + "-01", note: "" }, boss);
    assert.equal((await call("admin/salary/entry", { employeeId: worker.id, month, kind: "advance", amount: -5, date: month + "-01" }, boss)).status, 400);
    assert.equal(salaryMonth(await ok("admin/money", null, boss), worker.id, month).due, 35000);
    assert.equal(JSON.stringify(await ok("admin/inbox", null, tech)).includes("40000,"), false);
  } finally {
    server.close();
    await db.close();
    await dropTestDatabase(name);
  }
});

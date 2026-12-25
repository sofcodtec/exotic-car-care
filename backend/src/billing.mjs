import { randomUUID, randomBytes } from "node:crypto";
import { emailValue, validEmail, canManage } from "./access.mjs";
import { Stop, notify, lockPlates, holdersSql, mergeGuest } from "./workshop.mjs";
import { readLine, checkFree, publicLine } from "./parts.mjs";
import { plateKey, workshopNow, joinServices, customOnly } from "../../frontend/shared/schedule.mjs";
import { methods, total, paidOn, phoneKey } from "../../frontend/shared/billing.mjs";

const today = () => workshopNow().slice(0, 10);
const text = (v, max, label = "form") => {
  if (v !== undefined && v !== null && (typeof v !== "string" || v.length > max)) throw new Stop("Check the " + label + " fields.");
  return (v || "").trim();
};
const rupees = (v, label, min = 0) => {
  if (!Number.isSafeInteger(v) || v < min || v > 1000000000) throw new Stop("Enter " + label + " in whole rupees.");
  return v;
};
const isDate = (v) => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
const isMonth = (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const uuid = (v) => (typeof v === "string" && /^[0-9a-f-]{36}$/.test(v) ? v : null);

const customer = async (q, email, scope) =>
  (await q.one("SELECT data FROM users WHERE email=$1 AND NOT admin AND store_id=$2 FOR UPDATE", email, scope))?.data;
const jpeg = (image) => {
  const bytes = Buffer.from(typeof image === "string" ? image : "", "base64");
  if (bytes.length < 100 || bytes.length > 190000 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new Stop("This photo could not be read. Try another one.");
  return bytes;
};
// Keeps the short copy in the customer's account equal to the invoice.
function copyToHistory(data, id, visit, body) {
  const entry = { id, booking: visit.id, car: visit.car, date: body.date, service: visit.service, amount: total(body), paid: paidOn(body), note: body.note };
  const index = data.history.findIndex((r) => r.id === id);
  if (index < 0) data.history.unshift(entry); else data.history[index] = entry;
}
const storeData = (q, email, data) => q.all("UPDATE users SET data=$1 WHERE email=$2", JSON.stringify({ ...data, version: data.version + 1 }), email);

function payment(input, user) {
  if (!methods.includes(input?.method)) throw new Stop("Choose how the customer paid.");
  return { id: randomUUID(), amount: rupees(input.amount, "the payment", 1), method: input.method, date: today(), by: user.name };
}

async function saveInvoice(q, { body, user, scope }) {
  const email = emailValue(body.email), data = await customer(q, email, scope);
  const visit = data?.visits.find((v) => v.id === body.visitId);
  if (!visit || !["Confirmed", "Completed"].includes(visit.status)) throw new Stop("Confirm the booking before you make its invoice.");
  const old = await q.one("SELECT * FROM invoices WHERE email=$1 AND visit_id=$2 FOR UPDATE", email, visit.id);
  if (old && !canManage(user)) throw new Stop("Only a workshop admin can change a saved invoice.", 403);
  if ((old?.revision || 0) !== body.revision) throw new Stop("This invoice was changed by someone else. Reload before editing.", 409);
  const card = (await q.one("SELECT body FROM job_cards WHERE email=$1 AND visit_id=$2", email, visit.id))?.body;
  if (card?.items.some((i) => i.status === "pending")) throw new Stop("The customer has not answered every estimate line yet.");
  if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 100) throw new Stop("Add at least one line to the invoice.");

  const before = old?.body.lines || [], change = new Map();
  const count = (id, n) => change.set(id, (change.get(id) || 0) + n);
  for (const l of before) if (l.stockId) count(l.stockId, -l.qty);
  const lines = [];
  for (const l of body.lines) {
    const line = { id: uuid(l?.id) || randomUUID(), ...(await readLine(q, l, scope)) };
    if (line.stockId) count(line.stockId, line.qty);
    lines.push(line);
  }
  const costs = new Map(before.filter((l) => l.stockId).map((l) => [l.stockId, l.cost || 0]));
  for (const [stockId, used] of [...change].sort(([a], [b]) => a.localeCompare(b))) {
    const item = await checkFree(q, { stockId, need: used, scope, email, visitId: visit.id });
    if (!item) { if (used > 0) throw new Stop("A selected part is no longer in the inventory."); continue; }
    if (!costs.has(stockId)) costs.set(stockId, Math.round(Number(item.body["Cost price (PKR)"]) || 0));
    if (!used) continue;
    const left = (Number(item.body.Quantity) || 0) - used;
    await q.all("UPDATE records SET body=$1,revision=revision+1,updated=now() WHERE kind='inventory' AND id=$2", JSON.stringify({ ...item.body, Quantity: String(left) }), stockId);
  }
  for (const l of lines) if (l.stockId) l.cost = costs.get(l.stockId) || 0;

  const car = data.cars.find((c) => c.id === visit.car) || {};
  const nextDate = text(body.nextDate, 10), nextKm = text(body.nextKm, 7);
  if ((nextDate && !isDate(nextDate)) || (nextKm && !/^\d+$/.test(nextKm))) throw new Stop("Check the next service date and mileage.");
  const invoice = {
    date: old?.body.date || today(), service: visit.service,
    car: { model: car.model, plate: car.plate, year: car.year }, mileage: card?.mileage || old?.body.mileage || "", technician: card?.technician || "",
    lines, discount: rupees(body.discount, "the discount"), note: text(body.note, 1000), warranty: text(body.warranty, 300), nextDate, nextKm,
    payments: old?.body.payments || [], by: user.name, approved: "",
  };
  if (!old && body.payment?.amount) invoice.payments = [payment(body.payment, user)];
  if (total(invoice) < 0) throw new Stop("The discount is larger than the bill.");
  if (paidOn(invoice) > total(invoice)) throw new Stop("The customer has paid more than this total. Check the lines, discount and payment.");
  const id = old?.id || "INV-" + (await q.one("SELECT nextval('invoice_numbers') AS n")).n;
  const row = await q.one(`INSERT INTO invoices(id,store_id,email,visit_id,body) VALUES($1,$2,$3,$4,$5)
    ON CONFLICT(id) DO UPDATE SET body=excluded.body,revision=invoices.revision+1 RETURNING *`, id, scope, email, visit.id, JSON.stringify(invoice));
  visit.status = "Completed";
  copyToHistory(data, id, visit, invoice);
  await storeData(q, email, data);
  await notify(q, email, old ? "Invoice updated" : "Invoice ready", id + " · " + visit.service);
  return row;
}

async function changePayment(q, { body, user, scope, remove }) {
  const found = await q.one("SELECT email FROM invoices WHERE id=$1 AND store_id=$2", String(body.id), scope);
  const data = found && (await customer(q, found.email, scope));
  const row = data && (await q.one("SELECT * FROM invoices WHERE id=$1 FOR UPDATE", String(body.id)));
  if (!row) throw new Stop("Invoice not found.", 404);
  const invoice = row.body;
  if (remove) {
    if (!canManage(user)) throw new Stop("Only a workshop admin can remove a payment.", 403);
    invoice.payments = invoice.payments.filter((p) => p.id !== body.paymentId);
  } else {
    const paid = payment(body, user);
    if (paidOn(invoice) + paid.amount > total(invoice)) throw new Stop("The payment is larger than the balance due.");
    invoice.payments = [...invoice.payments, paid];
  }
  const saved = await q.one("UPDATE invoices SET body=$1,revision=revision+1 WHERE id=$2 RETURNING *", JSON.stringify(invoice), row.id);
  const visit = data.visits.find((v) => v.id === row.visit_id), entry = data.history.find((r) => r.id === row.id);
  if (visit) copyToHistory(data, row.id, visit, invoice); else if (entry) entry.paid = paidOn(invoice);
  await storeData(q, row.email, data);
  await notify(q, row.email, remove ? "Payment corrected" : "Payment received", row.id + " · PKR " + paidOn(invoice).toLocaleString("en-PK") + " paid in total");
  return saved;
}

// A vehicle at the door without an online booking.
async function createJob(q, { body, user, scope }) {
  const car = { plate: text(body.plate, 20).toUpperCase(), model: text(body.model, 55), year: text(body.year, 4), miles: text(body.miles, 7) };
  const key = plateKey(car.plate), issue = text(body.issue, 1000), ready = text(body.ready, 16), technician = text(body.technician, 100);
  if (!key) throw new Stop("Enter the vehicle plate in English letters and numbers.");
  if (car.miles && !/^\d+$/.test(car.miles)) throw new Stop("Enter the mileage in numbers.");
  if (ready && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(ready)) throw new Stop("Check the expected ready time.");
  if (!Array.isArray(body.services) || body.services.length > 30) throw new Stop("Choose the services.");
  const services = body.services.map((s) => text(s, 200)).filter(Boolean);
  if (!services.length && !issue) throw new Stop("Choose a service or describe the problem.");
  await lockPlates(q);
  const holder = (await q.all(holdersSql, key))[0];
  if (holder && holder.store_id !== scope) throw new Stop("This vehicle belongs to a customer of another workshop. Switch to that workshop first.");
  let email = holder?.email;
  if (!email) {
    const name = text(body.name, 70), phone = text(body.phone, 30), contact = emailValue(body.email);
    if (!name || (!phoneKey(phone) && !contact)) throw new Stop("Enter the customer's name and a phone number or email.");
    if (contact && !validEmail(contact)) throw new Stop("Enter a valid email.");
    if (!car.model) throw new Stop("Enter the make and model.");
    // The same walk-in customer may bring a second vehicle.
    const guests = await q.all("SELECT email,data FROM users WHERE store_id=$1 AND NOT admin AND data ? 'guest' FOR UPDATE", scope);
    email = guests.find((g) => (phoneKey(phone).length === 10 && phoneKey(g.data.profile.phone) === phoneKey(phone)) || (contact && g.data.guest.email === contact))?.email;
    if (!email) {
      email = "guest-" + randomUUID() + "@walkin.invalid";
      await q.all("INSERT INTO users(email,salt,hash,admin,data,role,store_id,name,active) VALUES($1,$2,$3,false,$4,'client',$5,$6,false)",
        email, randomBytes(16).toString("hex"), randomBytes(64),
        JSON.stringify({ profile: { name, phone, email, address: "" }, guest: { email: contact }, cars: [], visits: [], history: [], version: 0 }), scope, name);
    }
  }
  const data = await customer(q, email, scope);
  let own = data.cars.find((c) => !c.transferred && plateKey(c.plate) === key);
  if (!own) data.cars.unshift(own = { ...car, id: randomUUID() });
  if (car.miles) own.miles = car.miles;
  const now = workshopNow();
  const visit = { id: "BK-" + randomUUID().slice(0, 8).toUpperCase(), car: own.id, service: services.length ? joinServices(services) : customOnly, date: now.slice(0, 10), time: now.slice(11), mode: "Workshop", status: "Confirmed", notes: "", ...(issue ? { issue } : {}) };
  data.visits.unshift(visit);
  await storeData(q, email, data);
  const card = { stage: "Received", mileage: car.miles, ready, technician, fuel: "", condition: "", belongings: "", findings: "", items: [], staffRevision: 1, staffName: user.name, answered: "" };
  await q.all("INSERT INTO job_cards(email,visit_id,body) VALUES($1,$2,$3)", email, visit.id, JSON.stringify(card));
  await notify(q, email, "Vehicle received", "Your vehicle is checked in for " + visit.service + ".");
  return { email, visitId: visit.id };
}

async function employee(q, id, scope) {
  const row = uuid(id) && (await q.one("SELECT body FROM records WHERE kind='employees' AND id=$1 AND store_id=$2", id, scope));
  if (!row) throw new Stop("Employee not found.", 404);
  return row.body.name;
}

export const adminInvoices = (db, scope) => db.all("SELECT id,email,visit_id,body,revision FROM invoices WHERE store_id=$1 ORDER BY created DESC", scope);
export async function clientInvoices(db, email) {
  const rows = await db.all("SELECT id,visit_id,body,revision FROM invoices WHERE email=$1 ORDER BY created DESC", email);
  // Purchase cost and staff names stay inside the workshop.
  return rows.map(({ body: { by, ...body }, ...row }) => ({ ...row, body: { ...body, lines: body.lines.map(publicLine), payments: body.payments.map(({ by: _, ...p }) => p) } }));
}

export async function handleBilling({ db, res, fail, path, post, admin, body, user, scope }) {
  const photo = !post && path.match(/^\/photo\/([0-9a-f-]{36})$/)?.[1];
  const staff = ["/invoices/save", "/invoices/pay", "/invoices/unpay", "/jobs/create", "/photos/add", "/photos/remove", "/customers/link"];
  const owner = ["/salary/rate", "/salary/entry", "/salary/remove"];
  const known = photo || (!post && admin && path === "/money") || (post && (admin ? [...staff, ...owner].includes(path) : ["/invoices/approve", "/car-photo"].includes(path)));
  if (!known) return false;
  try {
    if (photo) {
      const row = await db.one(`SELECT p.bytes FROM (SELECT id,email,bytes FROM job_photos WHERE id=$1 UNION ALL SELECT id,email,bytes FROM car_photos WHERE id=$1) p JOIN users u USING(email) WHERE p.id=$1 AND ${admin ? "u.store_id" : "p.email"}=$2`, photo, admin ? scope : user.email);
      if (!row) return fail("Photo not found.", 404);
      res.set({ "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400" });
      return res.end(row.bytes);
    }
    if (path === "/invoices/approve") {
      const row = await db.one(`UPDATE invoices SET body=body||jsonb_build_object('approved',$1::text) WHERE id=$2 AND email=$3 AND revision=$4 RETURNING id`,
        new Date().toISOString(), String(body.id), user.email, Number.isSafeInteger(body.revision) ? body.revision : 0);
      return row ? res.json({ ok: true }) : fail("The invoice has changed. Check it again before you approve.", 409);
    }
    if (path === "/car-photo") {
      const bytes = jpeg(body.image), id = randomUUID();
      await db.tx(async (q) => {
        const { data } = await q.one("SELECT data FROM users WHERE email=$1 FOR UPDATE", user.email);
        // Photos that were replaced, or uploaded without saving the vehicle, are cleared after a day.
        await q.all("DELETE FROM car_photos WHERE email=$1 AND created<now()-interval '1 day' AND id::text<>ALL($2::text[])", user.email, data.cars.map((c) => c.photo).filter(Boolean));
        if (Number((await q.one("SELECT count(*) AS n FROM car_photos WHERE email=$1", user.email)).n) >= 40) throw new Stop("Too many photos today. Try again tomorrow.");
        await q.all("INSERT INTO car_photos(id,email,bytes) VALUES($1,$2,$3)", id, user.email, bytes);
      });
      return res.json({ id });
    }
    if (path === "/invoices/save") return res.json(await db.tx((q) => saveInvoice(q, { body, user, scope })));
    if (path === "/invoices/pay" || path === "/invoices/unpay")
      return res.json(await db.tx((q) => changePayment(q, { body, user, scope, remove: path === "/invoices/unpay" })));
    if (path === "/jobs/create") return res.json(await db.tx((q) => createJob(q, { body, user, scope })));
    if (path === "/customers/link") {
      if (!canManage(user)) throw new Stop("Only a workshop admin can link customers.", 403);
      await db.tx(async (q) => { await lockPlates(q); await mergeGuest(q, { guest: emailValue(body.guest), email: emailValue(body.email), scope }); });
      return res.json({ ok: true });
    }
    if (path === "/photos/add") {
      const bytes = jpeg(body.image), id = randomUUID();
      await db.tx(async (q) => {
        const email = emailValue(body.email), data = await customer(q, email, scope);
        if (!data?.visits.some((v) => v.id === body.visitId && v.status === "Confirmed")) throw new Stop("Booking not found in this workshop.", 404);
        if (Number((await q.one("SELECT count(*) AS n FROM job_photos WHERE email=$1 AND visit_id=$2", email, body.visitId)).n) >= 12) throw new Stop("A job can have up to 12 photos.");
        await q.all("INSERT INTO job_photos(id,email,visit_id,bytes) VALUES($1,$2,$3,$4)", id, email, body.visitId, bytes);
      });
      return res.json({ id });
    }
    if (path === "/photos/remove") {
      await db.all("DELETE FROM job_photos p USING users u WHERE p.id=$1 AND u.email=p.email AND u.store_id=$2", uuid(body.id), scope);
      return res.json({ ok: true });
    }
    if (user.role !== "super_admin") return fail("Only the owner can open salaries and profit.", 403);
    if (path === "/money")
      return res.json({
        rates: await db.all("SELECT employee_id,month,name,amount FROM salary_rates WHERE store_id=$1", scope),
        entries: await db.all("SELECT id,employee_id,month,name,kind,amount,date,note FROM salary_entries WHERE store_id=$1 ORDER BY date,created", scope),
      });
    if (path === "/salary/remove") {
      await db.all("DELETE FROM salary_entries WHERE id=$1 AND store_id=$2", uuid(body.id), scope);
      return res.json({ ok: true });
    }
    if (!isMonth(body.month)) throw new Stop("Choose a month.");
    const name = await employee(db, body.employeeId, scope);
    if (path === "/salary/rate")
      await db.all("INSERT INTO salary_rates(employee_id,month,store_id,name,amount) VALUES($1,$2,$3,$4,$5) ON CONFLICT(employee_id,month) DO UPDATE SET amount=excluded.amount,name=excluded.name",
        body.employeeId, body.month, scope, name, rupees(body.amount, "the salary"));
    else {
      if (!["paid", "advance", "bonus", "deduction"].includes(body.kind) || !isDate(body.date)) throw new Stop("Check the salary entry.");
      await db.all("INSERT INTO salary_entries(id,employee_id,month,store_id,name,kind,amount,date,note) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",
        randomUUID(), body.employeeId, body.month, scope, name, body.kind, rupees(body.amount, "the amount", 1), body.date, text(body.note, 200));
    }
    return res.json({ ok: true });
  } catch (err) {
    if (err instanceof Stop) return fail(err.message, err.status);
    throw err;
  }
}

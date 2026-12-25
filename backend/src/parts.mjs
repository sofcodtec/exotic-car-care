import { randomUUID } from "node:crypto";
import { Stop } from "./workshop.mjs";

const words = (v, max) => {
  if (v !== undefined && v !== null && (typeof v !== "string" || v.length > max)) throw new Stop("Check the names of the parts and services.");
  return (v || "").trim();
};
const whole = (v, label, min, max) => {
  if (!Number.isSafeInteger(v) || v < min || v > max) throw new Stop("Enter " + label + " as a whole number" + (min ? " of " + min + " or more." : "."));
  return v;
};
const uuid = (v) => (typeof v === "string" && /^[0-9a-f-]{36}$/.test(v) ? v : null);

// Pieces that other open jobs hold. A quotation holds its stock parts until the customer declines them or the job ends.
async function heldElsewhere(q, stockId, scope, email, visitId) {
  const row = await q.one(`SELECT COALESCE(sum(COALESCE((i->>'qty')::int,1)),0)::int AS n
    FROM job_cards j JOIN users u USING(email) CROSS JOIN LATERAL jsonb_array_elements(j.body->'items') i
    WHERE u.store_id=$1 AND i->>'stockId'=$2 AND i->>'status' IN ('pending','approved') AND NOT (j.email=$3 AND j.visit_id=$4)
      AND EXISTS (SELECT 1 FROM jsonb_array_elements(u.data->'visits') v WHERE v->>'id'=j.visit_id AND v->>'status'='Confirmed')`, scope, stockId, email, visitId);
  return row.n;
}
const lockPart = (q, id, scope) => q.one("SELECT body FROM records WHERE kind='inventory' AND id=$1 AND store_id=$2 FOR UPDATE", id, scope);

// Stops when a job needs more pieces than the shelf has free. Returns the stock record.
export async function checkFree(q, { stockId, need, inUse = 0, scope, email, visitId }) {
  const item = await lockPart(q, stockId, scope);
  if (!item) return null;
  const stock = Number(item.body.Quantity) || 0, held = need > 0 ? await heldElsewhere(q, stockId, scope, email, visitId) : 0;
  if (need > 0 && need > stock + inUse - held)
    throw new Stop("Only " + Math.max(0, stock + inUse - held) + " of " + item.body.name + " free in stock" + (held ? " (" + held + " kept for other jobs)." : "."));
  return item;
}

// Reads one line of an estimate or invoice. A part that is new to the shop is added to the inventory here.
export async function readLine(q, line, scope) {
  const type = ["service", "part", "custom"].includes(line?.type) ? line.type : "service";
  const name = words(line?.name, 200);
  if (!name) throw new Stop("Enter a name for each line.");
  const out = { type, name, qty: whole(line.qty ?? 1, "the quantity", 1, 10000), price: whole(line.price, "each price", 0, 100000000) };
  if (type !== "part") return out;
  out.from = ["stock", "shop", "client"].includes(line.from) ? line.from : "stock";
  if (out.from === "shop") return { ...out, shop: words(line.shop, 100), cost: whole(line.cost ?? 0, "the purchase price", 0, 100000000) };
  if (out.from === "client") return out;
  out.stockId = uuid(line.stockId);
  if (out.stockId) return out;
  if (line.received === undefined) throw new Stop("Choose " + name + " from the inventory list.");
  const received = whole(line.received, "how many pieces came", 1, 100000), cost = whole(line.cost ?? 0, "the purchase price", 0, 100000000);
  if (received < out.qty) throw new Stop("You use " + out.qty + " of " + name + " but only " + received + " came in.");
  await q.all("SELECT pg_advisory_xact_lock(720243)");
  if (await q.one("SELECT 1 FROM records WHERE kind='inventory' AND store_id=$1 AND lower(trim(body->>'name'))=lower($2) AND body->>'demo' IS DISTINCT FROM 'true'", scope, name))
    throw new Stop(name + " is already in the inventory. Choose it from the list.");
  out.stockId = randomUUID();
  await q.all("INSERT INTO records(kind,id,body,store_id) VALUES('inventory',$1,$2,$3)", out.stockId, JSON.stringify({
    name, SKU: "P-" + out.stockId.slice(0, 6).toUpperCase(), Quantity: String(received), "Unit price (PKR)": String(out.price), Supplier: "Not set", "Cost price (PKR)": String(cost) }), scope);
  return out;
}
// The customer sees only whether a part is their own, never where we bought it or what we paid.
export const publicLine = ({ cost, shop, stockId, from, ...line }) => (from === "client" ? { ...line, from } : line);

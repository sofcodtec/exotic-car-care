import React from "react";
import { subtotal, clientParts } from "../shared/billing.mjs";
import { useAdminData, money } from "./AdminData";
import { Icon } from "./AdminShell";

export const charges = "Service charges";
export const newLine = (type = "service", name = "", price = "") => ({ key: crypto.randomUUID(), type, name, qty: "1", price: String(price), from: "stock", stockId: "", fresh: false, received: "", cost: "", shop: "" });
// A saved line, opened for editing. Older lines have no quantity or source.
export const editLine = (l, keepId = true) => ({ ...newLine(l.type || "service", l.name, l.price), ...(keepId ? { id: l.id } : {}), qty: String(l.qty || 1), from: l.from || "stock", stockId: l.stockId || "", cost: l.from === "shop" ? String(l.cost || "") : "", shop: l.shop || "" });
export const sumsOf = (lines, discount = 0) => ({ lines: lines.map((l) => ({ qty: +l.qty || 0, price: +l.price || 0, from: l.type === "part" ? l.from : undefined })), discount });
// Empty lines are left out, so an unused "Service charges" line does no harm.
export const linesToSend = (lines) => lines.filter((l) => l.price !== "" || !(l.name.trim() === charges || !l.name.trim()) || l.stockId).map((l) => ({
  id: l.id, type: l.type, name: l.name, qty: Number(l.qty), price: Number(l.price || 0),
  ...(l.type !== "part" ? {} : l.from === "stock" ? (l.fresh ? { from: "stock", received: Number(l.received), cost: Number(l.cost || 0) } : { from: "stock", stockId: l.stockId }) : l.from === "shop" ? { from: "shop", shop: l.shop, cost: Number(l.cost || 0) } : { from: "client" }),
}));
// Stock that is not kept for other open jobs.
function freeStock(data, email, visitId) {
  const held = {};
  for (const c of data.cards) {
    if (c.email === email && c.visit_id === visitId) continue;
    if (data.customers.find((x) => x.profile.email === c.email)?.visits.find((v) => v.id === c.visit_id)?.status !== "Confirmed") continue;
    for (const i of c.body.items) if (i.stockId && i.status !== "declined") held[i.stockId] = (held[i.stockId] || 0) + (i.qty || 1);
  }
  return (r) => Math.max(0, (Number(r.body.Quantity) || 0) - (held[r.id] || 0));
}
function Choice({ label, value, options, onChange }) {
  return <div className="ln-choice" role="group" aria-label={label}>{options.map(([v, name]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{name}</button>)}</div>;
}
export default function LineEditor({ lines, setLines, email, visitId, services }) {
  const { data } = useAdminData(), stock = data.records.inventory.filter((r) => r.body.demo !== "true"), free = freeStock(data, email, visitId);
  const change = (key, v) => setLines(lines.map((l) => (l.key === key ? { ...l, ...v } : l)));
  const number = (l, k, label, props = {}) => <label>{label}<input type="number" min="0" step="1" max="100000000" value={l[k]} onChange={(e) => change(l.key, { [k]: e.target.value })} {...props} /></label>;
  const sums = sumsOf(lines), theirs = clientParts(sums);
  return (
    <div className="ln-list">
      <datalist id="line-services">{services.map((s) => <option key={s} value={s} />)}</datalist>
      {lines.map((l) => {
        const part = l.type === "part", pick = part && l.from === "stock" && !l.fresh, row = pick && stock.find((r) => r.id === l.stockId);
        return (
          <div className={"ln " + (part ? "part" : "")} key={l.key}>
            <div className="ln-main">
              <div className="ln-name"><span>{part ? "Part" : l.type === "custom" ? "Other work" : "Service"}</span>
                {pick
                  ? <select aria-label="Part from inventory" required value={l.stockId} onChange={(e) => {
                      if (e.target.value === "new") return change(l.key, { fresh: true, stockId: "", name: "" });
                      const r = stock.find((x) => x.id === e.target.value);
                      change(l.key, { stockId: e.target.value, name: r?.body.name || "", price: r ? String(Math.round(+r.body["Unit price (PKR)"] || 0)) : l.price });
                    }}>
                      <option value="">Choose from inventory</option>
                      {l.stockId && !row && <option value={l.stockId}>{l.name}</option>}
                      {stock.map((r) => <option key={r.id} value={r.id}>{r.body.name} · {free(r)} free</option>)}
                      <option value="new">+ New part (not in the list)</option>
                    </select>
                  : <input aria-label={part ? "Part name" : "Work or service"} placeholder={part ? "Part name" : "Choose or type the work"} list={part ? undefined : "line-services"} required maxLength={200} value={l.name} onChange={(e) => change(l.key, { name: e.target.value })} />}</div>
              {number(l, "qty", "Qty", { min: 1, max: 10000, required: true })}
              {number(l, "price", "Price (PKR)", { required: l.name !== charges && !(part && l.from === "client"), placeholder: part && l.from === "client" ? "0" : "" })}
              <div className="ln-sum"><span>Amount</span><b>{((+l.qty || 0) * (+l.price || 0)).toLocaleString("en-PK")}</b></div>
              <button type="button" className="ecc-ad-icon-btn" aria-label={"Remove " + (l.name || "line")} onClick={() => setLines(lines.filter((x) => x.key !== l.key))}><Icon name="close" /></button>
            </div>
            {part && <div className="ln-more">
              <Choice label="Where the part comes from" value={l.from === "stock" ? "stock" : "out"} options={[["stock", "Indoor (our stock)"], ["out", "Outsource"]]} onChange={(v) => change(l.key, { from: v === "stock" ? "stock" : "shop", stockId: "", fresh: false, ...(l.stockId ? { name: "" } : {}) })} />
              {l.from !== "stock" && <Choice label="Who brought the part" value={l.from} options={[["shop", "We bought it"], ["client", "Customer brought it"]]} onChange={(from) => change(l.key, { from })} />}
              {l.from === "stock" && l.fresh && <div className="ln-fields">{number(l, "received", "Pieces that came in", { min: 1, required: true })}{number(l, "cost", "Our purchase price (each)")}<button type="button" className="ecc-ad-btn small" onClick={() => change(l.key, { fresh: false, name: "" })}>Back to the list</button><small>This part is added to your inventory when you save.</small></div>}
              {l.from === "shop" && <div className="ln-fields"><label>Shop name<input maxLength={100} value={l.shop} onChange={(e) => change(l.key, { shop: e.target.value })} /></label>{number(l, "cost", "Our purchase price (each)")}<small>The customer does not see the shop or the purchase price.</small></div>}
              {l.from === "client" && <small>The price shows on the bill and is taken off at the end. Leave it empty if you do not know it.</small>}
              {row && (+l.qty || 0) > free(row) && <small className="ln-warn">Only {free(row)} free. Other jobs may be holding this part.</small>}
            </div>}
          </div>
        );
      })}
      <div className="ecc-ad-actions"><button type="button" className="ecc-ad-btn" onClick={() => setLines([...lines, newLine("part")])}><Icon name="add" /> Add part</button>
        <button type="button" className="ecc-ad-btn" onClick={() => setLines([...lines, newLine()])}><Icon name="add" /> Add line</button></div>
      <div className="bill-sums"><div><span>Total</span><b>{money(subtotal(sums))}</b></div>
        {theirs > 0 && <><div><span>Customer's own parts</span><b>− {money(theirs)}</b></div><div className="big"><span>Customer pays</span><span>{money(subtotal(sums) - theirs)}</span></div></>}</div>
    </div>
  );
}

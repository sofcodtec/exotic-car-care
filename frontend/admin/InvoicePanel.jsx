import React, { useState } from "react";
import { api } from "../shared/api";
import { methods, subtotal, total, paidOn } from "../shared/billing.mjs";
import { choices, initialSite } from "../shared/catalog";
import { itemsTotal, splitServices, customOnly } from "../shared/schedule.mjs";
import InvoiceView, { Printable, Dialog } from "../shared/Invoice";
import { useAdminData, money, contactOf } from "./AdminData";
import { useAdmin } from "./AccessContext";
import { Icon } from "./AdminShell";
const newLine = (type = "service", name = "", price = "") => ({ key: crypto.randomUUID(), type, name, qty: "1", price: String(price), stockId: "" });

export function InvoiceDialog({ invoice, customer, close }) {
  const session = useAdmin().session;
  return (
    <Dialog label={"Invoice " + invoice.id} close={close}>
      <Printable><InvoiceView invoice={invoice} customer={contactOf(customer)} site={session.site || initialSite} workshop={session.stores?.find((s) => s.id === session.storeId)} /></Printable>
      <div className="bar"><button className="ecc-ad-btn" onClick={close}>Close</button><button className="ecc-ad-btn primary" onClick={() => window.print()}><Icon name="print" /> Print / Save PDF</button></div>
    </Dialog>
  );
}
function Editor({ customer, visit, card, invoice, close, saved }) {
  const { data, update } = useAdminData(), session = useAdmin().session;
  const stock = data.records.inventory.filter((r) => r.body.demo !== "true");
  const [lines, setLines] = useState(() => {
    if (invoice) return invoice.body.lines.map((l) => ({ ...l, key: l.id, qty: String(l.qty), price: String(l.price), stockId: l.stockId || "" }));
    const approved = (card?.items || []).filter((i) => i.status === "approved");
    if (approved.length) return approved.map((i) => newLine("service", i.name, i.price));
    return splitServices(visit.service).filter((s) => s !== customOnly).map((s) => newLine("service", s)).concat(visit.service === customOnly ? [newLine("custom")] : []);
  });
  const b = invoice?.body;
  const [form, setForm] = useState({ discount: String(b?.discount || ""), note: b?.note || "", warranty: b?.warranty || "", nextDate: b?.nextDate || "", nextKm: b?.nextKm || "", pay: "", method: methods[0] });
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const change = (key, v) => setLines(lines.map((l) => (l.key === key ? { ...l, ...v } : l)));
  const draft = { lines: lines.map((l) => ({ qty: +l.qty || 0, price: +l.price || 0 })), discount: +form.discount || 0 };
  const approved = itemsTotal(card?.items);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const row = await api("invoices/save", {
        email: customer.profile.email, visitId: visit.id, revision: invoice?.revision || 0,
        lines: lines.map((l) => ({ id: l.id, type: l.type, name: l.name, qty: Number(l.qty), price: Number(l.price), stockId: l.type === "part" ? l.stockId : undefined })),
        discount: Number(form.discount || 0), note: form.note, warranty: form.warranty, nextDate: form.nextDate, nextKm: form.nextKm,
        payment: !invoice && Number(form.pay) ? { amount: Number(form.pay), method: form.method } : undefined,
      });
      await update();
      saved(row);
    } catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <form className="ad-job" onSubmit={save}>
      <strong>{invoice ? "Edit " + invoice.id : "New invoice"}</strong>
      <datalist id="invoice-services">{choices(session.site || initialSite).map((s) => <option key={s} value={s} />)}</datalist>
      <div className="bill-lines">
        {lines.map((l) => (
          <div className="bill-line" key={l.key}>
            <select aria-label="Line type" value={l.type} onChange={(e) => change(l.key, { type: e.target.value, stockId: "" })}><option value="service">Service</option><option value="part">Part (stock)</option><option value="custom">Other</option></select>
            {l.type === "part"
              ? <select aria-label="Part from inventory" required value={l.stockId} onChange={(e) => { const r = stock.find((x) => x.id === e.target.value); change(l.key, { stockId: e.target.value, name: r?.body.name || l.name, ...(r && !+l.price ? { price: String(Math.round(+r.body["Unit price (PKR)"] || 0)) } : {}) }); }}>
                  <option value="">Choose a part</option>
                  {l.stockId && !stock.some((r) => r.id === l.stockId) && <option value={l.stockId}>{l.name}</option>}
                  {stock.map((r) => <option key={r.id} value={r.id}>{r.body.name} · {r.body.Quantity} in stock</option>)}
                </select>
              : <input aria-label="Description" placeholder={l.type === "service" ? "Choose or type a service" : "Describe the work"} list={l.type === "service" ? "invoice-services" : undefined} required maxLength={200} value={l.name} onChange={(e) => change(l.key, { name: e.target.value })} />}
            <input aria-label="Quantity" type="number" min="1" max="10000" step="1" required value={l.qty} onChange={(e) => change(l.key, { qty: e.target.value })} />
            <input aria-label="Price (PKR)" placeholder="PKR" type="number" min="0" step="1" required value={l.price} onChange={(e) => change(l.key, { price: e.target.value })} />
            <b>{((+l.qty || 0) * (+l.price || 0)).toLocaleString("en-PK")}</b>
            <button type="button" className="ecc-ad-icon-btn" aria-label="Remove line" onClick={() => setLines(lines.filter((x) => x.key !== l.key))}><Icon name="close" /></button>
          </div>
        ))}
        <div className="ecc-ad-actions">{[["service", "Service"], ["part", "Part from stock"], ["custom", "Other work"]].map(([t, n]) => <button key={t} type="button" className="ecc-ad-btn small" onClick={() => setLines([...lines, newLine(t)])}><Icon name="add" /> {n}</button>)}</div>
      </div>
      <div className="bill-sums">
        <div><span>Subtotal</span><b>{money(subtotal(draft))}</b></div>
        <div><label htmlFor="bill-discount">Discount (PKR)</label><input id="bill-discount" type="number" min="0" max={subtotal(draft)} step="1" placeholder="0" value={form.discount} onChange={set("discount")} /></div>
        <div className="big"><span>Total</span><span>{money(total(draft))}</span></div>
        {!invoice && <><div><label htmlFor="bill-pay">Paid now (PKR)</label><input id="bill-pay" type="number" min="0" max={Math.max(0, total(draft))} step="1" placeholder="0" value={form.pay} onChange={set("pay")} /></div>
          <div><label htmlFor="bill-method">Paid by</label><select id="bill-method" value={form.method} onChange={set("method")}>{methods.map((m) => <option key={m}>{m}</option>)}</select></div></>}
      </div>
      {approved > 0 && total(draft) > approved && <p className="ecc-ad-alert">This total is higher than the {money(approved)} that the customer approved.</p>}
      <div className="ecc-ad-form">
        <label>Warranty<input maxLength={300} placeholder="Example: 3 months on brake pads" value={form.warranty} onChange={set("warranty")} /></label>
        <label>Next service date<input type="date" value={form.nextDate} onChange={set("nextDate")} /></label>
        <label>Next service at (km)<input inputMode="numeric" pattern="\d*" maxLength={7} value={form.nextKm} onChange={set("nextKm")} /></label>
        <label className="wide">Note on the invoice<textarea rows={2} maxLength={1000} value={form.note} onChange={set("note")} /></label>
      </div>
      {error && <p className="ecc-ad-alert" role="alert">{error}</p>}
      <div className="ecc-ad-actions"><button className="ecc-ad-btn primary" disabled={busy || !lines.length}>{busy ? "Saving…" : invoice ? "Save invoice" : "Complete job & save invoice"}</button><button type="button" className="ecc-ad-btn" onClick={close}>Cancel</button></div>
    </form>
  );
}
export default function InvoicePanel({ customer, visit, card }) {
  const { data, update } = useAdminData(), role = useAdmin().session.role;
  const invoice = data.invoices.find((i) => i.email === customer.profile.email && i.visit_id === visit.id);
  const [editing, setEditing] = useState(false), [view, setView] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const manager = ["super_admin", "store_admin"].includes(role);
  if (!["Confirmed", "Completed"].includes(visit.status) || (visit.status === "Completed" && !invoice)) return null;
  async function act(path, body, form) {
    setBusy(true);
    setError("");
    try { await api(path, { id: invoice.id, ...body }); form?.reset(); await update(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  if (editing) return <Editor customer={customer} visit={visit} card={card} invoice={invoice} close={() => setEditing(false)} saved={() => { setEditing(false); setView(true); }} />;
  const open = card?.items.some((i) => i.status === "pending");
  if (!invoice) return <div className="ad-job"><div className="ecc-ad-chart-label"><div><strong>Invoice</strong><small style={{ display: "block" }}>{open ? "The customer has not answered every estimate line yet." : "Make the invoice when the work is finished."}</small></div><button className="ecc-ad-btn primary" disabled={open} onClick={() => setEditing(true)}><Icon name="receipt_long" /> Make invoice</button></div></div>;
  const b = invoice.body, due = total(b) - paidOn(b);
  return (
    <div className="ad-job">
      <div className="ecc-ad-chart-label"><div><strong>{invoice.id} · {money(total(b))}</strong><small style={{ display: "block" }}>{due ? money(due) + " due" : "Paid in full"}{b.approved ? " · Approved by the customer" : ""}</small></div>
        <div className="ecc-ad-actions">{manager && <button className="ecc-ad-btn" onClick={() => setEditing(true)}>Edit</button>}<button className="ecc-ad-btn primary" onClick={() => setView(true)}><Icon name="print" /> View / print</button></div></div>
      {b.payments.map((p) => <div className="ws-item" key={p.id}><span>{p.date} · {p.method}{p.by && " · " + p.by}</span><b>{money(p.amount)}</b>{manager && <button className="ecc-ad-btn small danger" disabled={busy} onClick={() => confirm("Remove this payment of " + money(p.amount) + "?") && act("invoices/unpay", { paymentId: p.id })}>Remove</button>}</div>)}
      {due > 0 && <form className="ecc-ad-bill" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; act("invoices/pay", { amount: +f.amount.value, method: f.method_.value }, f); }}>
        <label>New payment (PKR)<input name="amount" type="number" required min="1" max={due} step="1" /></label>
        <label>Paid by<select name="method_">{methods.map((m) => <option key={m}>{m}</option>)}</select></label>
        <button className="ecc-ad-btn primary" disabled={busy}>Add payment</button></form>}
      {error && <p className="ecc-ad-alert" role="alert">{error}</p>}
      {view && <InvoiceDialog invoice={invoice} customer={customer} close={() => setView(false)} />}
    </div>
  );
}

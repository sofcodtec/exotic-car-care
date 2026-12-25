import React, { useState } from "react";
import { api } from "../shared/api";
import { methods, subtotal, clientParts, total, paidOn } from "../shared/billing.mjs";
import { choices, initialSite } from "../shared/catalog";
import { itemsTotal, splitServices, customOnly } from "../shared/schedule.mjs";
import InvoiceView, { Printable, Dialog } from "../shared/Invoice";
import { useAdminData, money, contactOf } from "./AdminData";
import { useAdmin } from "./AccessContext";
import { Icon } from "./AdminShell";
import LineEditor, { charges, newLine, editLine, sumsOf, linesToSend } from "./LineEditor";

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
  const { update } = useAdminData(), session = useAdmin().session;
  const [lines, setLines] = useState(() => {
    if (invoice) return invoice.body.lines.map((l) => editLine(l));
    const approved = (card?.items || []).filter((i) => i.status === "approved");
    if (approved.length) return approved.map((i) => editLine(i, false));
    return splitServices(visit.service).filter((s) => s !== customOnly).map((s) => newLine("service", s)).concat(visit.service === customOnly ? [newLine("custom")] : [], [newLine("service", charges)]);
  });
  const b = invoice?.body;
  const [form, setForm] = useState({ discount: String(b?.discount || ""), note: b?.note || "", warranty: b?.warranty || "", nextDate: b?.nextDate || "", nextKm: b?.nextKm || "", pay: "", method: methods[0] });
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const draft = sumsOf(lines, +form.discount || 0);
  const approved = itemsTotal(card?.items);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const row = await api("invoices/save", {
        email: customer.profile.email, visitId: visit.id, revision: invoice?.revision || 0,
        lines: linesToSend(lines),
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
      <LineEditor lines={lines} setLines={setLines} email={customer.profile.email} visitId={visit.id} services={choices(session.site || initialSite)} />
      <div className="bill-sums">
        <div><label htmlFor="bill-discount">Discount (PKR)</label><input id="bill-discount" type="number" min="0" max={subtotal(draft) - clientParts(draft)} step="1" placeholder="0" value={form.discount} onChange={set("discount")} /></div>
        <div className="big"><span>Grand total</span><span>{money(total(draft))}</span></div>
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
  const ready = { lines: (card?.items || []).filter((i) => i.status === "approved").map((i) => ({ ...i, qty: i.qty || 1 })) }, theirs = clientParts(ready);
  if (!invoice) return <div className="ad-job"><div className="ecc-ad-chart-label"><div><strong>Invoice</strong><small style={{ display: "block" }}>{open ? "The customer has not answered every estimate line yet." : "Make the invoice when the work is finished."}</small></div><button className="ecc-ad-btn primary" disabled={open} onClick={() => setEditing(true)}><Icon name="receipt_long" /> Make invoice</button></div>
    {ready.lines.length > 0 && <div className="bill-ready"><strong>Bill so far (approved by the customer)</strong>{ready.lines.map((l) => <div className="ws-item" key={l.id}><span>{l.name} × {l.qty}{l.from === "client" && <small className="ln-tag">Customer's own part</small>}</span><b>{money(l.qty * l.price)}</b></div>)}
      <div className="bill-sums">{theirs > 0 && <><div><span>Total</span><b>{money(subtotal(ready))}</b></div><div><span>Customer's own parts</span><b>− {money(theirs)}</b></div></>}<div className="big"><span>Grand total</span><span>{money(total(ready))}</span></div></div></div>}</div>;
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

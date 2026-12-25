import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { subtotal, clientParts, total, paidOn } from "./billing.mjs";
import "./billing.css";
export const pkr = (n) => "PKR " + Number(n || 0).toLocaleString("en-PK");
export const day = (v) => (v ? new Date(v.slice(0, 10) + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

// Shows its content on screen and prints only that content.
export function Printable({ children }) {
  return <>{children}{createPortal(<div className="ecc-print">{children}</div>, document.body)}</>;
}
export function Dialog({ label, close, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog className="ecc-dialog" ref={ref} aria-label={label} onCancel={(e) => { e.preventDefault(); close(); }}>{children}</dialog>;
}
export function PaperHead({ site, workshop, title, lines }) {
  return (
    <header className="inv-head">
      <img src="/exotic.png" alt="Exotic Car Care" />
      <div><strong>{workshop?.name && workshop.name !== "Main Workshop" ? "Exotic Car Care · " + workshop.name : "Exotic Car Care"}</strong><span>{workshop?.address || site?.address}</span><span>{site?.phone}</span></div>
      <div className="inv-title"><h2>{title}</h2>{lines.map((l) => <span key={l}>{l}</span>)}</div>
    </header>
  );
}
export default function InvoiceView({ invoice, customer, site, workshop }) {
  const b = invoice.body, due = total(b) - paidOn(b), theirs = clientParts(b);
  return (
    <article className="inv">
      <PaperHead site={site} workshop={workshop} title="Invoice" lines={[invoice.id, day(b.date)]} />
      <section className="inv-who">
        <div><small>Customer</small><strong>{customer.name}</strong>{customer.phone && <span>{customer.phone}</span>}{customer.email && <span>{customer.email}</span>}</div>
        <div><small>Vehicle</small><strong>{[b.car?.year, b.car?.model].filter(Boolean).join(" ") || "—"}</strong><span>{b.car?.plate}</span>{b.mileage && <span>{Number(b.mileage).toLocaleString("en-PK")} km</span>}{b.technician && <span>Technician: {b.technician}</span>}</div>
      </section>
      <table className="inv-lines"><thead><tr><th>Work and parts</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
        <tbody>{b.lines.map((l) => <tr key={l.id}><td>{l.name}{l.from === "client" ? <small style={{ display: "block" }}>Customer's own part · no warranty from us</small> : l.type === "part" && <small> · part</small>}</td><td>{l.qty}</td><td>{Number(l.price).toLocaleString("en-PK")}</td><td>{(l.qty * l.price).toLocaleString("en-PK")}</td></tr>)}</tbody></table>
      <dl className="inv-sums">
        {(b.discount > 0 || theirs > 0) && <div><dt>Total</dt><dd>{pkr(subtotal(b))}</dd></div>}
        {theirs > 0 && <div><dt>Customer's own parts</dt><dd>− {pkr(theirs)}</dd></div>}
        {b.discount > 0 && <div><dt>Discount</dt><dd>− {pkr(b.discount)}</dd></div>}
        <div className="big"><dt>Grand total</dt><dd>{pkr(total(b))}</dd></div>
        {b.payments.map((p) => <div key={p.id}><dt>Paid {day(p.date)} · {p.method}</dt><dd>{pkr(p.amount)}</dd></div>)}
        <div className="big"><dt>{due ? "Balance due" : "Paid in full"}</dt><dd>{pkr(due)}</dd></div>
      </dl>
      {(b.warranty || b.nextDate || b.nextKm || b.note) && <section className="inv-notes">
        {b.warranty && <p><strong>Warranty:</strong> {b.warranty}</p>}
        {(b.nextDate || b.nextKm) && <p><strong>Next service:</strong> {[b.nextDate && day(b.nextDate), b.nextKm && Number(b.nextKm).toLocaleString("en-PK") + " km"].filter(Boolean).join(" or ")}</p>}
        {b.note && <p>{b.note}</p>}</section>}
      <footer>Thank you for choosing Exotic Car Care.</footer>
    </article>
  );
}

import React, { useState } from "react";
import { api } from "../shared/api";
import { stages, itemsTotal } from "../shared/schedule.mjs";
import { day } from "../shared/Invoice";
import "../shared/workshop.css";
const pkr = (n) => "PKR " + n.toLocaleString("en-PK");
const readyAt = (v) => new Date(v).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// Progress, inspection result and estimate for a vehicle at the workshop.
export default function WorkshopCard({ card, visit, onChange }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const pending = card.items.filter((i) => i.status === "pending"), open = visit.status === "Confirmed";
  const step = stages.indexOf(card.stage), approved = itemsTotal(card.items);
  async function decide(items, approve, own) {
    if (own && !confirm("Do you already have this part? Bring it with you. We take its price off your bill, and we cannot give a warranty on it.")) return;
    if (!approve && !confirm("Decline this work? The workshop will not do it.")) return;
    setBusy(true);
    setError("");
    try { await api("card/decide", { visitId: visit.id, approve, own, items: items.map(({ id, price, qty }) => ({ id, price, qty: qty || 1 })) }); }
    catch (err) { setError(err.message); }
    finally { await onChange(); setBusy(false); }
  }
  return (
    <div className="ws-card">
      {open && (
        <ol className="ws-steps" aria-label="Job progress">
          {stages.map((s, i) => <li key={s} className={i < step ? "done" : i === step ? "now" : ""} aria-current={i === step ? "step" : undefined}>{s}</li>)}
        </ol>
      )}
      {open && card.ready && <p className="ws-ready">Expected ready: <strong>{readyAt(card.ready)}</strong></p>}
      <dl>
        {[["Technician", card.technician], ["Found in inspection", card.findings], ["Condition at check-in", card.condition], ["Items left in the car", card.belongings], ["Mileage", card.mileage && Number(card.mileage).toLocaleString("en-US") + " km"], ["Fuel", card.fuel]]
          .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {card.photos?.length > 0 && <div><strong>Photos at check-in</strong><div className="ws-photos">{card.photos.map((id, i) => <a key={id} href={"/api/photo/" + id} target="_blank" rel="noreferrer"><img loading="lazy" src={"/api/photo/" + id} alt={"Your vehicle, photo " + (i + 1)} /></a>)}</div></div>}
      {card.items.length > 0 && (
        <div className="ws-items">
          <strong>Quotation</strong>
          {pending.some((i) => i.type === "part" && i.from !== "client") && open && <p className="ws-tip">Do you already have a part from this list? Choose “I have this part” and you do not pay for it.</p>}
          {card.items.map((i) => (
            <div key={i.id} className={"ws-item " + i.status}>
              <span>{i.name}{i.qty > 1 && " × " + i.qty}{i.type === "part" && <small className="ln-tag">{i.from === "client" ? "Your own part" : "Part"}{i.qty > 1 && " · " + pkr(i.price) + " each"}</small>}</span><b className={i.from === "client" ? "ws-off" : ""}>{pkr(i.price * (i.qty || 1))}</b>
              {i.status === "pending" && open ? (
                <div className="ws-answer">
                  <button type="button" className="ws-yes" disabled={busy} onClick={() => decide([i], true)}>Approve</button>
                  {i.type === "part" && i.from !== "client" && <button type="button" disabled={busy} onClick={() => decide([i], true, true)}>I have this part</button>}
                  <button type="button" disabled={busy} onClick={() => decide([i], false)}>Decline</button>
                </div>
              ) : <em>{i.status === "approved" ? (i.from === "client" ? "You bring it" : "Approved") : i.status === "declined" ? "Declined" : "Not answered"}</em>}
            </div>
          ))}
          <div className="ws-total"><span>You pay (approved)</span><b>{pkr(approved)}</b></div>
          {pending.length > 1 && open && <button type="button" className="cl-btn" disabled={busy} onClick={() => decide(pending, true)}>Approve all · {pkr(itemsTotal(pending, "pending"))}</button>}
        </div>
      )}
      {error && <p className="ws-error" role="alert">{error}</p>}
    </div>
  );
}
export function Claims({ claims, onChange, notify }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const incoming = claims.filter((c) => !c.mine && c.status === "pending");
  const mine = claims.filter((c) => c.mine && ["pending", "declined"].includes(c.status));
  async function act(path, body, message) {
    setBusy(true);
    setError("");
    try { await api(path, body); notify(message); }
    catch (err) { setError(err.message); }
    finally { await onChange(); setBusy(false); }
  }
  if (!incoming.length && !mine.length) return null;
  return (
    <section className="cl-card ws-claims">
      <h2>Vehicle requests</h2>
      {incoming.map((c) => (
        <div className="cl-line" key={c.id}>
          <div className="cl-grow"><strong>{c.name} says {c.plate} is now theirs</strong>
            <p>{c.model}. Approve only if you sold this vehicle. Its service history moves with it. Your name, phone and bills stay private.</p></div>
          <div className="ws-answer">
            <button className="ws-yes" disabled={busy} onClick={() => confirm("Transfer " + c.plate + " to " + c.name + "? This cannot be undone here.") && act("claims/decide", { id: c.id, approve: true }, "Vehicle transferred")}>Yes, I sold it</button>
            <button disabled={busy} onClick={() => act("claims/decide", { id: c.id, approve: false }, "Request declined")}>No, it is mine</button>
          </div>
        </div>
      ))}
      {mine.map((c) => (
        <div className="cl-line" key={c.id}>
          <div className="cl-grow"><strong>{c.plate} · {c.model}</strong>
            <p>{c.guest && c.status === "pending" ? "The workshop serviced this vehicle before. Our team will check and confirm your request." : c.status === "pending" ? "Waiting for the previous owner. If they do not answer, show the registration book at the workshop." : "The previous owner declined. Show the registration book at the workshop to prove that you own it."}</p></div>
          {c.status === "pending" && <button disabled={busy} onClick={() => act("claims/cancel", { id: c.id }, "Request cancelled")}>Cancel request</button>}
        </div>
      ))}
      {error && <p className="ws-error" role="alert">{error}</p>}
    </section>
  );
}
// Reminder from the latest invoice of each vehicle that is still in the garage.
export function NextService({ invoices, cars, book }) {
  const latest = cars.map((car) => ({ car, b: invoices.filter((i) => i.body.car?.plate === car.plate).sort((a, b) => b.body.date.localeCompare(a.body.date))[0]?.body })).filter((x) => x.b?.nextDate || x.b?.nextKm);
  if (!latest.length) return null;
  return <section className="cl-card" style={{ marginBottom: 22 }}><h2>Next service</h2>{latest.map(({ car, b }) => <div className="cl-line" key={car.id}><div className="cl-grow"><strong>{car.model} · {car.plate}</strong><p>{[b.nextDate && day(b.nextDate), b.nextKm && Number(b.nextKm).toLocaleString("en-US") + " km"].filter(Boolean).join(" or at ")}</p></div><button onClick={() => book({ car: car.id })}>Book</button></div>)}</section>;
}

import React from "react";
import Icon from "../shared/Icon";
import { splitServices } from "../shared/schedule.mjs";
import { day } from "../shared/Invoice";
import WorkshopCard from "./WorkshopCard";
import { carPhoto, clock, km } from "./portal";

export function Empty({ icon, title, text, children }) {
  return <div className="pt-empty"><span><Icon name={icon} /></span><h2>{title}</h2><p>{text}</p>{children}</div>;
}
export function Garage({ cars, history, visits, active, invoices, book, edit, remove, showHistory, add }) {
  if (!cars.length) return <Empty icon="directions_car" title="Your garage is empty" text="Add your car once. Booking then takes less than a minute.">{add}</Empty>;
  return (
    <div className="pt-cars">
      {cars.map((c) => {
        const done = history.filter((r) => r.car === c.id), last = done.map((r) => r.date).sort().at(-1), booked = visits.find((v) => v.car === c.id && active(v));
        const next = invoices.filter((i) => i.body.car?.plate === c.plate).sort((a, b) => b.body.date.localeCompare(a.body.date))[0]?.body;
        return (
          <article className="pt-car" key={c.id}>
            <div className={"pt-photo " + (carPhoto(c.model) ? "" : "none")}>
              {carPhoto(c.model) ? <img src={carPhoto(c.model)} alt="" loading="lazy" /> : <Icon name="directions_car" />}
              <span className="pt-plate">{c.plate}</span>{booked && <a className="pt-now" href="#client/bookings">{booked.status === "Confirmed" ? "Booked" : "Requested"} · {day(booked.date)}</a>}
            </div>
            <div className="pt-body">
              <h2>{c.model}</h2><p>{c.year}</p>
              <dl><div><dt>Mileage</dt><dd>{km(c.miles)}</dd></div><div><dt>Last service</dt><dd>{last ? day(last) : "None yet"}</dd></div><div><dt>Next service</dt><dd>{next?.nextDate ? day(next.nextDate) : next?.nextKm ? km(next.nextKm) : "Not set"}</dd></div></dl>
              <div className="pt-actions"><button className="cl-btn" onClick={() => book({ car: c.id })}>Book service</button>
                <button className="pt-round" title="Service history" aria-label={"Service history of " + c.plate} onClick={() => showHistory(c.id)}><Icon name="history" /></button>
                <button className="pt-round" title="Edit" aria-label={"Edit " + c.plate} onClick={() => edit(c)}><Icon name="edit" /></button>
                <button className="pt-round danger" title="Delete" aria-label={"Delete " + c.plate} onClick={() => remove(c)}><Icon name="delete" /></button></div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
export function Bookings({ list, active, car, cardOf, book, cancel, refresh, bookBtn }) {
  const coming = list.filter(active), past = list.filter((v) => !active(v)).reverse();
  if (!list.length) return <Empty icon="calendar_month" title="No bookings yet" text="Choose a service, a day and a time. We confirm it for you.">{bookBtn}</Empty>;
  const row = (v, old) => {
    const card = cardOf(v.id), c = car(v.car);
    return (
      <article className={"pt-booking " + (old ? "old" : "")} key={v.id}>
        <div className="pt-date"><small>{new Date(v.date + "T12:00").toLocaleDateString("en-GB", { month: "short" })}</small><strong>{+v.date.slice(-2)}</strong><small>{clock(v.time)}</small></div>
        <div className="pt-main">
          <div className="pt-top"><h2>{splitServices(v.service).join(", ")}</h2><span className={"pt-status " + v.status.toLowerCase()}>{v.status}</span></div>
          <p className="pt-meta"><span><Icon name="directions_car" />{c.model} · {c.plate}</span><span><Icon name="location_on" />{v.mode}{v.address ? " · " + v.address : ""}</span></p>
          {v.issue && <p><b>Problem:</b> {v.issue}</p>}{v.notes && <p><b>Notes:</b> {v.notes}</p>}
          {!old && !card && <div className="pt-actions">{v.status === "Requested" && <button className="pt-line" onClick={() => book(v)}>Reschedule</button>}<button className="pt-line danger" onClick={() => cancel(v)}>Cancel booking</button></div>}
        </div>
        {card && v.status !== "Cancelled" && (old ? <details><summary>Job details</summary><WorkshopCard card={card} visit={v} onChange={refresh} /></details> : <WorkshopCard card={card} visit={v} onChange={refresh} />)}
      </article>
    );
  };
  return <div className="pt-stack">{coming.length ? coming.map((v) => row(v)) : <Empty icon="calendar_month" title="Nothing booked now" text="Is your car due for a check?">{bookBtn}</Empty>}
    {past.length > 0 && <><h2 className="pt-heading">Past and cancelled</h2>{past.map((v) => row(v, true))}</>}</div>;
}
export function History({ list, car, cardOf, invoices, view, money, bookBtn }) {
  if (!list.length) return <Empty icon="history" title="No service history here yet" text="Every finished job appears here with what we found and what we did.">{bookBtn}</Empty>;
  return <ol className="pt-timeline">{[...list].sort((a, b) => b.date.localeCompare(a.date)).map((r) => { const c = car(r.car), card = cardOf(r.booking), b = invoices.find((i) => i.id === r.id)?.body; return (
    <li key={r.id}><article><div className="pt-top"><div><small>{day(r.date)}{b?.mileage && " · " + km(b.mileage)}</small><h2>{splitServices(r.service).join(", ")}</h2><p>{c.model} · {c.plate}</p></div><b>{money(r.amount)}</b></div>
      {card?.findings && <p><b>We found:</b> {card.findings}</p>}
      {b?.lines.length > 0 && <ul>{b.lines.map((l) => <li key={l.id}>{l.name}{l.qty > 1 && " × " + l.qty}</li>)}</ul>}
      {b?.warranty && <p className="pt-warranty"><Icon name="verified_user" /> Warranty: {b.warranty}</p>}
      <button className="pt-line" onClick={() => view(r)}>View invoice</button></article></li>); })}</ol>;
}
export function Payments({ list, car, invoices, view, money, bookBtn }) {
  if (!list.length) return <Empty icon="receipt_long" title="No invoices here yet" text="Your bills and payments appear here after a service.">{bookBtn}</Empty>;
  const sum = (k) => list.reduce((n, r) => n + r[k], 0), due = sum("amount") - sum("paid");
  return <div className="pt-stack"><section className="pt-stats">{[["Total billed", money(sum("amount")), "receipt_long"], ["Paid", money(sum("paid")), "check_circle"], ["Balance due", money(due), "account_balance_wallet"]].map(([k, v, icon], i) => <div key={k} className={i === 2 && due ? "due" : ""}><Icon name={icon} /><div><small>{k}</small><strong>{v}</strong></div></div>)}</section>
    {list.map((r) => { const left = r.amount - r.paid, inv = invoices.find((i) => i.id === r.id), c = car(r.car); return <article className="pt-bill" key={r.id}><span className="pt-billicon"><Icon name="receipt_long" /></span>
      <div className="pt-main"><h2>{r.id}</h2><p>{splitServices(r.service).join(", ")}</p><p>{day(r.date)} · {c.model} · {c.plate}</p>{left > 0 && <div className="pt-bar" role="img" aria-label={money(r.paid) + " of " + money(r.amount) + " paid"}><i style={{ width: (r.paid / r.amount) * 100 + "%" }} /></div>}</div>
      <div className="pt-amount"><strong>{money(r.amount)}</strong><span className={"pt-status " + (left ? "requested" : "completed")}>{left ? money(left) + " due" : "Paid"}</span></div>
      <button className={left && inv && !inv.body.approved ? "cl-btn" : "pt-line"} onClick={() => view(r)}>{left && inv && !inv.body.approved ? "Check & approve" : "View invoice"}</button></article>; })}</div>;
}
export function Profile({ profile, workshop, initials, edit, children }) {
  return <div className="pt-stack"><section className="pt-profile"><span className="pt-avatar">{initials}</span><div><h2>{profile.name}</h2><p>{profile.email}</p></div><button className="pt-line" onClick={edit}>Edit profile</button></section>
    <section className="pt-info">{[["call", "Phone", profile.phone], ["location_on", "Address", profile.address], ["garage", "Your workshop", workshop]].map(([icon, k, v]) => <div key={k}><Icon name={icon} /><div><small>{k}</small><strong>{v || "Not added yet"}</strong></div></div>)}</section>{children}</div>;
}

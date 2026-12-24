import { ChangePassword } from "../shared/Passwords";
import { api } from "../shared/api";
import React, { useState, useEffect, useRef } from "react";
import "./client.css";
import { ChatWindow, usePolling } from "../shared/Chat";
import InvoiceView, { Printable } from "../shared/Invoice";
import WorkshopCard, { Claims, NextService } from "./WorkshopCard";
import { slots, slotOpen, firstDay, workshopNow, joinServices, splitServices, customOnly } from "../shared/schedule.mjs";
import ClientNotifications from "./ClientNotifications";

const tabs = [
  "Overview",
  "My vehicles",
  "Bookings",
  "Service history",
  "Payments",
  "Profile",
  "Chat",
];
const pages = [
  "client",
  "client/vehicles",
  "client/bookings",
  "client/history",
  "client/payments",
  "client/profile",
  "client/chat",
];
import { choices, initialSite, vehicleModels } from "../shared/catalog";
const day = () => workshopNow().slice(0, 10);
const date = (value) =>
  new Date(value + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "PKR" });
function Icon({ name }) {
  return (
    <span aria-hidden="true" className="material-symbols-outlined">
      {name}
    </span>
  );
}
function Modal({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <div className="cl-row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Field({ label, name, values = {}, options, ...props }) {
  const Tag = options ? "select" : "input";
  return (
    <label>
      {label}
      <Tag name={name} required defaultValue={values[name] ?? ""} {...props}>
        {options?.map((o) => (
          <option key={o.value ?? o} value={o.value ?? o} disabled={o.disabled}>
            {o.label ?? o}
          </option>
        ))}
      </Tag>
    </label>
  );
}
import Overview from "./Overview";
export default function Client({
  route,
  dark,
  toggleTheme,
  session,
  authenticate,
  logout,
}) {
  const data = session.data;
  const [modal, open] = useState(null),
    [filter, setFilter] = useState(""),
    [message, notify] = useState(""),
    [mode, setMode] = useState("Workshop"),
    [pickedDay, setPickedDay] = useState(""),
    [formError, setFormError] = useState(""),
    [taken, setTaken] = useState(null),
    [workshop, setWorkshop] = useState({ cards: [], claims: [], invoices: [] });
  const { profile, visits, history } = data;
  // Transferred vehicles stay in the data for old invoices only.
  const cars = data.cars.filter((c) => !c.transferred);
  const cardOf = (id) => workshop.cards.find((c) => c.visit_id === id);
  async function refreshWorkshop() {
    try { setWorkshop(await api("workshop")); } catch { /* the next poll tries again */ }
  }
  const page = Math.max(0, pages.indexOf(route));
  const [chat, setChat] = useState(null),
    [chatError, setChatError] = useState("");
  async function refreshChat() {
    try {
      let next = await api("chat");
      const newest = next.messages.filter((m) => m.sender === "staff").at(-1);
      if (page === 6 && next.unread && newest) next = await api("chat/read", { upTo: newest.id });
      setChat(next);
      setChatError("");
    } catch (err) {
      setChatError(err.message);
    }
  }
  usePolling(refreshChat, page === 6 ? 5000 : 20000);
  usePolling(refreshWorkshop, page === 2 || page === 1 ? 8000 : 25000);
  const car = (id) => data.cars.find((c) => c.id === id);
  const ordered = [...visits].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const active = (v) => !["Cancelled","Completed"].includes(v.status) && (v.status === "Confirmed" || v.date >= day());
  const next = ordered.find(active);
  const due = history.reduce((sum, r) => sum + r.amount - r.paid, 0);
  const item = modal?.item || {};
  useEffect(() => {
    setFilter("");
    open(null);
    const intent = sessionStorage.getItem("af-intent");
    if (intent && route === "client/bookings") {
      if (cars.length) book(JSON.parse(intent));
      else open({ type: "vehicle" });
    }
  }, [route]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => notify(""), 3500);
      return () => clearTimeout(t);
    }
  }, [message]);
  async function save(change, text) {
    const updated = { ...data, ...change };
    if (change.cars) updated.cars = [...change.cars, ...data.cars.filter((c) => c.transferred)];
    setFormError("");
    try {
      const result = await api("portal", updated);
      authenticate({ ...session, data: result });
    } catch (err) {
      if (err.code === "plate_taken") setTaken(change.cars.find((c) => !cars.some((o) => o.id === c.id && o.plate === c.plate)));
      else if (modal) setFormError(err.message);
      else alert(err.message);
      return false;
    }
    open(null);
    notify(text);
    if (change.cars && sessionStorage.getItem("af-intent"))
      book({
        ...JSON.parse(sessionStorage.getItem("af-intent")),
        car: change.cars[0].id,
      });
    return true;
  }
  function book(v = {}) {
    if (!cars.length && !v.car) {
      sessionStorage.setItem("af-intent", JSON.stringify(v));
      open({ type: "vehicle" });
      return;
    }
    sessionStorage.removeItem("af-intent");
    setMode(v.mode || "Workshop");
    setPickedDay(v.date >= day() ? v.date : "");
    setFormError("");
    open({ type: "booking", item: v });
  }
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(
      [...new FormData(form)].filter(([k]) => k !== "services").map(([k, v]) => [k, v.trim()]),
    );
    function invalid(name, text) {
      const el = form.elements.namedItem(name);
      el.setCustomValidity(text);
      el.reportValidity();
    }
    for (const [k, v] of Object.entries(fields))
      if (!v && form.elements.namedItem(k).required)
        return invalid(k, "Enter a value.");
    if (modal.type === "profile")
      return save({ profile: fields }, "Profile saved");
    if (modal.type === "vehicle") {
      const norm = (s) => s.toUpperCase().replace(/[\s-]/g, "");
      if (
        !norm(fields.plate) ||
        cars.some(
          (c) => c.id !== item.id && norm(c.plate) === norm(fields.plate),
        )
      )
        return invalid("plate", "Enter a unique registration number.");
      const record = {
        ...fields,
        plate: fields.plate.toUpperCase(),
        id: item.id || crypto.randomUUID(),
      };
      return save(
        {
          cars: item.id
            ? cars.map((c) => (c.id === item.id ? record : c))
            : [record, ...cars],
        },
        "Vehicle saved",
      );
    }
    const chosen = new FormData(form).getAll("services");
    if (!chosen.length && !fields.issue)
      return setFormError("Choose at least one service or describe the problem.");
    if (!slotOpen(fields.date, fields.time))
      return invalid("time", "This time has passed. Choose another time.");
    fields.service = chosen.length ? joinServices(chosen) : customOnly;
    if (
      ordered.some(
        (v) =>
          v.id !== item.id &&
          active(v) &&
          v.date === fields.date &&
          v.time === fields.time,
      )
    )
      return invalid("time", "You have a booking at this time.");
    const visit = {
      ...fields,
      id: item.id || "BK-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      status: "Requested",
    };
    if (
      await save(
        {
          visits: item.id
            ? visits.map((v) => (v.id === item.id ? visit : v))
            : [visit, ...visits],
        },
        "Booking request sent",
      )
    )
      location.hash = pages[2];
  }
  const add = (
    <button className="cl-btn" onClick={() => { setTaken(null); setFormError(""); open({ type: "vehicle" }); }}>
      <Icon name="add" />
      Add vehicle
    </button>
  );
  const bookBtn = (
    <button className="cl-btn" onClick={() => book()}>
      <Icon name="calendar_month" />
      Book service
    </button>
  );
  const picker = (
    <select
      aria-label="Filter by vehicle"
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
    >
      <option value="">All vehicles</option>
      {cars.map((c) => (
        <option key={c.id} value={c.id}>
          {c.model} · {c.plate}
        </option>
      ))}
    </select>
  );
  function visit(v) {
    return (
      <div className="cl-line" key={v.id}>
        <div className="cl-symbol">
          <Icon name="event" />
        </div>
        <div className="cl-grow">
          <strong>{v.service}</strong>
          <p>
            {date(v.date)} · {v.time} · {v.mode}
          </p>
          <p>
            {car(v.car).model} · {car(v.car).plate}
          </p>
          {page === 2 && (
            <p>
              {v.id} {v.address} {v.notes}
            </p>
          )}
          {v.issue && <p>Problem: {v.issue}</p>}
        </div>
        <div>
          <small className={v.status === "Confirmed" ? "cl-good" : ""}>
            {v.status}
          </small>
          {active(v) && (
            <div className="cl-actions">
              {page === 2 ? (
                <>
                  {v.status==="Requested"&&<button onClick={() => book(v)}>Reschedule</button>}
                  {!cardOf(v.id) && <button onClick={() => open({ type: "cancel", item: v })}>
                    Cancel
                  </button>}
                </>
              ) : (
                <a href="#client/bookings">Manage</a>
              )}
            </div>
          )}
        </div>
        {page === 2 && cardOf(v.id) && v.status !== "Cancelled" && <WorkshopCard card={cardOf(v.id)} visit={v} onChange={refreshWorkshop} />}
      </div>
    );
  }
  function vehicle(c) {
    return (
      <div key={c.id} className="cl-line">
        <div className="cl-symbol">
          <Icon name="directions_car" />
        </div>
        <div className="cl-grow">
          <strong>
            {c.year} {c.model}
          </strong>
          <p>
            {c.plate} · {Number(c.miles).toLocaleString("en-US")} km
          </p>
        </div>
        <div className="cl-actions">
          {page === 1 && (
            <button onClick={() => { setTaken(null); setFormError(""); open({ type: "vehicle", item: c }); }}>
              Edit
            </button>
          )}
          <button onClick={() => book({ car: c.id })}>
            Book <Icon name="chevron_right" />
          </button>
        </div>
      </div>
    );
  }
  function record(r) {
    return (
      <div className="cl-line" key={r.id}>
        <div className="cl-symbol">
          <Icon name={page === 4 ? "receipt_long" : "build"} />
        </div>
        <div className="cl-grow">
          <strong>{page === 4 ? r.id : r.service}</strong>
          <p>
            {date(r.date)} · {car(r.car).model} · {car(r.car).plate}
          </p>
          {page === 3 && r.note && <p>{r.note}</p>}
          {page === 3 && cardOf(r.booking)?.findings && <p>Found: {cardOf(r.booking).findings}</p>}
          {page === 4 && <p>{r.service}</p>}
        </div>
        <div>
          <strong>{money(r.amount)}</strong>
          <p>
            {r.amount === r.paid ? "Paid" : money(r.amount - r.paid) + " due"}
          </p>
          {page === 4 && r.amount > r.paid && workshop.invoices.some((i) => i.id === r.id && !i.body.approved) && <small>Please approve</small>}
        </div>
        <button onClick={() => { setFormError(""); open({ type: "invoice", item: r }); }}>
          Invoice
        </button>
      </div>
    );
  }
  const titles = {
    profile: "Edit profile",
    vehicle: item.id ? "Edit vehicle" : "Add vehicle",
    booking: item.id ? "Reschedule booking" : "Book service",
    invoice: item.id,
    cancel: "Cancel booking?",
  };
  return (
    <div className="client">
      <div className="cl-top">
        <div className="cl-wrap cl-row">
          <a className="ecc-logo" href="/">
            <img alt="Exotic Car Care" src="/exotic-transparent.png" />
          </a>
          <div className="cl-actions">
            <ClientNotifications authenticate={authenticate} key={session.email}/>
            <button onClick={logout} title="Sign out">
              <Icon name="logout" />
              Sign out
            </button>
            <button aria-label="Toggle theme" onClick={toggleTheme}>
              <Icon name={dark ? "light_mode" : "dark_mode"} />
            </button>
            <a className="cl-avatar" href="#client/profile">
              {profile.name
                .split(/\s+/)
                .slice(0, 2)
                .map((s) => s[0])
                .join("")
                .toUpperCase()}
            </a>
          </div>
        </div>
        <nav className="cl-wrap">
          {tabs.map((t, i) => (
            <a
              key={t}
              aria-current={i === page ? "page" : undefined}
              href={"#" + pages[i]}
            >
              <Icon
                name={
                  [
                    "space_dashboard",
                    "directions_car",
                    "event",
                    "history",
                    "account_balance_wallet",
                    "person",
                    "forum",
                  ][i]
                }
              />
              {t}
              {i === 6 && page !== 6 && chat?.unread > 0 && <span className="ecc-chat-badge" aria-label={chat.unread + " unread messages"}>{chat.unread}</span>}
            </a>
          ))}
        </nav>
      </div>
      <main className="cl-wrap">
        <div className="cl-row cl-title">
          <div>
            <p className="cl-kicker">Client portal</p>
            <h1>
              {page
                ? tabs[page]
                : "Welcome back, " + profile.name.split(" ")[0]}
            </h1>
          </div>
          {page === 1 ? (
            add
          ) : page === 5 ? (
            <button
              className="cl-btn"
              onClick={() => open({ type: "profile", item: profile })}
            >
              Edit profile
            </button>
          ) : page === 3 || page === 4 ? (
            picker
          ) : (
            bookBtn
          )}
        </div>
        {!page && <NextService invoices={workshop.invoices} cars={cars} book={book} />}
        {!page && (
          <Overview
            cars={cars}
            next={next}
            upcoming={ordered.filter(active).length}
            history={history}
            due={due}
            site={session.site || initialSite}
            add={add}
            book={book}
            record={record}
            date={date}
            money={money}
          />
        )}
        {page === 1 && (
          <div className="cl-stack">
          <Claims claims={workshop.claims} onChange={async () => { await refreshWorkshop(); try { authenticate(await api("session")); } catch { /* polling retries */ } }} notify={notify} />
          <section className="cl-card">
            <h2>My garage ({cars.length})</h2>
            {cars.map(vehicle)}
          </section>
          {workshop.claims.filter((c) => c.mine && c.status === "approved" && c.history.length && cars.some((x) => x.id === c.carId)).map((c) => (
            <section className="cl-card" key={c.id}>
              <h2>{c.plate} · history before you owned it</h2>
              {c.history.map((h, i) => (
                <div className="cl-line" key={i}><div className="cl-grow"><strong>{h.service}</strong>
                  <p>{date(h.date)}{h.mileage && " · " + Number(h.mileage).toLocaleString("en-US") + " km"}</p>
                  {h.findings && <p>Found: {h.findings}</p>}
                  {h.work.length > 0 && <p>Work: {h.work.join(", ")}</p>}</div></div>
              ))}
            </section>
          ))}
          </div>
        )}
        {page === 2 && (
          <section className="cl-card">
            <h2>Appointments</h2>
            {ordered.filter(active).map(visit)}
            {!next && <p>No upcoming appointments.</p>}
            {ordered.some((v) => !active(v)) && <h2>Past & cancelled</h2>}
            {ordered
              .filter((v) => !active(v))
              .reverse()
              .map(visit)}
          </section>
        )}
        {(page === 3 || page === 4) && (
          <section className="cl-card">
            <h2>{page === 3 ? "Completed work" : "Invoices"}</h2>
            {page === 4 && (
              <p>
                Balance due ·{" "}
                {money(
                  history
                    .filter((r) => !filter || r.car === filter)
                    .reduce((n, r) => n + r.amount - r.paid, 0),
                )}
              </p>
            )}
            {history.filter((r) => !filter || r.car === filter).map(record)}
            {!history.length && <p>No records yet.</p>}
            {filter && !history.some((r) => r.car === filter) && (
              <p>No records for this vehicle yet.</p>
            )}
          </section>
        )}
        {page === 5 && (
          <section className="cl-card">
            <h2>Personal information</h2>
            <p className="text-sm">Workshop: {session.stores?.find(s=>s.id===session.storeId)?.name||"Main Workshop"}</p>
            {Object.entries(profile).map(([k, v]) => (
              <div className="cl-line" key={k}>
                <strong className="capitalize">{k}</strong>
                <p>{v}</p>
              </div>
            ))}
          </section>
        )}
        {page===5&&<ChangePassword onChanged={()=>{location.hash="login";location.reload()}}/>}
        {page === 6 && (
          <section className="cl-card cl-chat">
            <ChatWindow
              messages={chat?.messages}
              mine="client"
              error={chatError}
              empty="Ask us about your car, booking or invoice. Our team will reply here."
              send={async (message) => setChat(await api("chat", { message }))}
            />
          </section>
        )}
        <footer className="cl-row">
          <p>Exotic Car Care · {(session.site || initialSite).address}</p>
          <a href="#home">Website</a>
        </footer>
      </main>
      {modal && (
        <Modal
          title={titles[modal.type]}
          close={() => {
            sessionStorage.removeItem("af-intent");
            open(null);
          }}
        >
          {modal.type === "invoice" ? (
            (() => {
              const invoice = workshop.invoices.find((i) => i.id === item.id);
              if (!invoice) return <p>Loading invoice…</p>;
              return <div className="cl-stack">
                <Printable><InvoiceView invoice={invoice} customer={profile} site={session.site || initialSite} workshop={session.stores?.find((s) => s.id === session.storeId)} /></Printable>
                {invoice.body.approved ? <p>You approved this invoice.</p> : <button className="cl-btn" onClick={async () => { try { await api("invoices/approve", { id: invoice.id, revision: invoice.revision }); notify("Invoice approved"); } catch (err) { setFormError(err.message); } refreshWorkshop(); }}>Approve invoice</button>}
                {formError && <p className="ws-error" role="alert">{formError}</p>}
                <button onClick={() => window.print()}>Print / Save PDF</button>
              </div>;
            })()
          ) : modal.type === "cancel" ? (
            <>
              <p>
                {item.service} · {date(item.date)} at {item.time}
              </p>
              <button
                className="cl-btn"
                onClick={() =>
                  save(
                    {
                      visits: visits.map((v) =>
                        v.id === item.id ? { ...v, status: "Cancelled" } : v,
                      ),
                    },
                    "Booking cancelled",
                  )
                }
              >
                Confirm cancellation
              </button>
            </>
          ) : (
            <form
              onSubmit={submit}
              onInput={(e) => { e.target.setCustomValidity(""); setFormError(""); if (e.target.name === "plate") setTaken(null); }}
            >
              {modal.type === "vehicle" ? (
                <>
                  <Field
                    name="model"
                    label="Make and model"
                    list="local-models"
                    placeholder="Toyota Prado"
                    values={item}
                    maxLength={55}
                  />
                  <datalist id="local-models">
                    {vehicleModels.map((model) => (
                      <option key={model} value={model} />
                    ))}
                  </datalist>
                  <Field
                    name="year"
                    label="Model year"
                    type="number"
                    min="1886"
                    max={new Date().getFullYear() + 1}
                    values={item}
                  />
                  <Field
                    name="plate"
                    label="Registration number"
                    values={item}
                    maxLength={20}
                  />
                  <Field
                    name="miles"
                    label="Mileage (km)"
                    type="number"
                    min="0"
                    max="9999999"
                    values={item}
                  />
                </>
              ) : modal.type === "profile" ? (
                <>
                  <Field
                    name="name"
                    label="Full name"
                    values={item}
                    maxLength={70}
                  />
                  <Field
                    name="email"
                    readOnly
                    type="email"
                    label="Email"
                    values={item}
                  />
                  <Field
                    name="phone"
                    label="Phone"
                    type="tel"
                    values={item}
                    minLength={7}
                  />
                  <Field name="address" label="Address" values={item} />
                </>
              ) : (
                <>
                  <Field
                    name="car"
                    label="Vehicle"
                    values={item}
                    options={cars.map((c) => ({
                      value: c.id,
                      label: c.model + " · " + c.plate,
                    }))}
                  />
                  <fieldset className="ws-services">
                    <legend>Services (choose one or more)</legend>
                    <div>
                      {[...new Set([...splitServices(item.service).filter((s) => s !== customOnly), ...choices(session.site || initialSite)])].map((s) => (
                        <label key={s}>
                          <input type="checkbox" name="services" value={s} defaultChecked={splitServices(item.service).includes(s)} />
                          {s}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label>
                    Other problem (optional)
                    <textarea name="issue" rows={2} maxLength={1000} defaultValue={item.issue || ""} placeholder="Example: noise from the front left wheel when braking" />
                  </label>
                  <Field
                    name="mode"
                    label="Service location"
                    values={item}
                    options={["Workshop", "Home service", "Pickup & delivery"]}
                    onChange={(e) => setMode(e.target.value)}
                  />
                  {mode !== "Workshop" && (
                    <Field
                      name="address"
                      label="Service address"
                      values={{ address: item.address || profile.address }}
                    />
                  )}
                  <Field
                    name="date"
                    label="Preferred date"
                    type="date"
                    min={firstDay()}
                    values={{ date: item.date >= firstDay() ? item.date : "" }}
                    onChange={(e) => setPickedDay(e.target.value)}
                  />
                  <Field
                    name="time"
                    label="Preferred time"
                    options={[
                      { value: "", label: "Choose a time", disabled: true },
                      ...slots.map((t) => {
                        const passed = !!pickedDay && !slotOpen(pickedDay, t);
                        return { value: t, label: passed ? t + " (passed)" : t, disabled: passed };
                      }),
                    ]}
                    values={item}
                  />
                  <Field
                    name="notes"
                    label="Notes (optional)"
                    required={false}
                    values={item}
                  />
                  <p>The workshop will review your request.</p>
                </>
              )}
              {taken && modal.type === "vehicle" && (
                <div className="ws-taken" role="alert">
                  <strong>{taken.plate} is already registered in another account.</strong>
                  <p>Did you buy this vehicle? Send a request. The previous owner sees your name and can approve it. The service history then moves to you.</p>
                  <button type="button" className="cl-btn" onClick={async () => {
                    try {
                      const { plate, model, year, miles } = taken;
                      await api("claims/create", { plate, model, year, miles });
                      open(null);
                      notify("Request sent to the previous owner");
                      location.hash = pages[1];
                    } catch (err) { setFormError(err.message); }
                    refreshWorkshop();
                  }}>Claim this vehicle</button>
                </div>
              )}
              {formError && <p className="ws-error" role="alert">{formError}</p>}
              <button className="cl-btn">
                {modal.type === "booking" ? "Save request" : "Save changes"}
              </button>
            </form>
          )}
        </Modal>
      )}
      {message && <div role="status">{message}</div>}
    </div>
  );
}

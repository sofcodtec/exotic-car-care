import { ChangePassword } from "../shared/Passwords";
import { api } from "../shared/api";
import React, { useState, useEffect, useRef } from "react";
import "./client.css";
import { ChatWindow, usePolling } from "../shared/Chat";
import InvoiceView, { Printable } from "../shared/Invoice";
import { Claims, NextService } from "./WorkshopCard";
import { workshopNow } from "../shared/schedule.mjs";
import Icon from "../shared/Icon";
import MobileMenu, { MenuButton } from "../shared/MobileMenu";
import { shrink } from "../shared/shrink";
import Alerts, { AlertSettings } from "../shared/Alerts";
import BookingForm from "./BookingForm";
import { Garage, Bookings, History, Payments, Profile } from "./Pages";
import "./portal.css";
import ClientNotifications from "./ClientNotifications";

const tabs = [
  "Overview",
  "My garage",
  "Bookings",
  "Service history",
  "Payments",
  "Profile",
  "Chat",
];
const tabIcons = ["space_dashboard", "directions_car", "event", "history", "account_balance_wallet", "person", "forum"];
const pages = [
  "client",
  "client/vehicles",
  "client/bookings",
  "client/history",
  "client/payments",
  "client/profile",
  "client/chat",
];
import { initialSite, vehicleModels } from "../shared/catalog";
const day = () => workshopNow().slice(0, 10);
const date = (value) =>
  new Date(value + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "PKR" });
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
// The photo is kept here until the vehicle is saved.
function CarPhoto({ item, value, onChange, onError }) {
  const shown = value === undefined ? item.photo && "/api/photo/" + item.photo : value?.url;
  async function choose(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try { const data = await shrink(file); onChange({ data, url: "data:image/jpeg;base64," + data }); }
    catch (err) { onError(err.message); }
  }
  return (
    <div className="car-pic">
      <label className={"frame " + (shown ? "has" : "")}>
        {shown ? <img src={shown} alt="Your vehicle" /> : <span><Icon name="add_a_photo" />Add a photo of your car<small>Optional. JPG or PNG from your phone</small></span>}
        <input type="file" accept="image/*" aria-label={shown ? "Change the vehicle photo" : "Add a vehicle photo"} onChange={choose} />
      </label>
      {shown && <div><small>Tap the photo to change it.</small><button type="button" onClick={() => onChange(null)}>Remove photo</button></div>}
    </div>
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
    [formError, setFormError] = useState(""),
    [taken, setTaken] = useState(null),
    [pic, setPic] = useState(undefined),
    [saving, setSaving] = useState(false),
    [menu, setMenu] = useState(false),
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
      if (page === 6 && !document.hidden && next.unread && newest) next = await api("chat/read", { upTo: newest.id });
      setChat(next);
      setChatError("");
    } catch (err) {
      setChatError(err.message);
    }
  }
  usePolling(refreshChat, page === 6 ? 5000 : 15000, true);
  const wantedFilter = useRef(""), [bell, setBell] = useState(null);
  usePolling(refreshWorkshop, page === 2 || page === 1 ? 8000 : 25000);
  const car = (id) => data.cars.find((c) => c.id === id);
  const ordered = [...visits].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const active = (v) => !["Cancelled","Completed"].includes(v.status) && (v.status === "Confirmed" || v.date >= day());
  const next = ordered.find(active);
  const due = history.reduce((sum, r) => sum + r.amount - r.paid, 0);
  const item = modal?.item || {};
  useEffect(() => setPic(undefined), [modal]);
  useEffect(() => {
    setFilter(wantedFilter.current);
    wantedFilter.current = "";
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
  const saveError = useRef("");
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
      saveError.current = err.message;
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
    setFormError("");
    open({ type: "booking", item: v });
  }
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, v.trim()]),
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
      if (pic === undefined && item.photo) record.photo = item.photo;
      setSaving(true);
      try {
        if (pic) {
          record.photo = pic.id || (await api("car-photo", { image: pic.data })).id;
          setPic({ ...pic, id: record.photo });
        }
        return await save(
          {
            cars: item.id
              ? cars.map((c) => (c.id === item.id ? record : c))
              : [record, ...cars],
          },
          "Vehicle saved",
        );
      } catch (err) {
        setFormError(err.message);
      } finally {
        setSaving(false);
      }
    }
  }
  async function saveBooking(fields) {
    const id = item.id || "BK-" + crypto.randomUUID().slice(0, 8).toUpperCase(), visit = { ...fields, id, status: "Requested" };
    if (!(await save({ visits: item.id ? visits.map((v) => (v.id === id ? visit : v)) : [visit, ...visits] }, "Booking request sent"))) return saveError.current;
    location.hash = pages[2];
  }
  async function removeCar(c) {
    if (!confirm("Delete " + c.model + " · " + c.plate + " from your garage? Old invoices stay in Payments.")) return;
    try { authenticate({ ...session, data: await api("vehicles/remove", { id: c.id }) }); notify("Vehicle deleted"); }
    catch (err) { alert(err.message); }
  }
  const addButton = (label) => (
    <button className="cl-btn" onClick={() => { setTaken(null); setFormError(""); open({ type: "vehicle" }); }}>
      <Icon name="add" />
      {label}
    </button>
  );
  const add = addButton("Add vehicle");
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
  const view = (r) => { setFormError(""); open({ type: "invoice", item: r }); };
  // Short line for the overview page.
  function record(r) {
    return (
      <div className="cl-line" key={r.id}>
        <div className="cl-symbol"><Icon name="build" /></div>
        <div className="cl-grow"><strong>{r.service}</strong><p>{date(r.date)} · {car(r.car).model} · {car(r.car).plate}</p></div>
        <div><strong>{money(r.amount)}</strong><p>{r.amount === r.paid ? "Paid" : money(r.amount - r.paid) + " due"}</p></div>
        <button onClick={() => view(r)}>Invoice</button>
      </div>
    );
  }
  const initials = profile.name.split(/\s+/).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  const chosenHistory = history.filter((r) => !filter || r.car === filter);
  const lastReply = chat?.unread ? chat.messages.filter((m) => m.sender === "staff").at(-1) : null;
  const alerts = bell && chat && [
    ...(lastReply ? [{ id: "chat:" + lastReply.id, title: "New message from the workshop", detail: lastReply.body.slice(0, 120), href: "#client/chat", icon: "forum" }] : []),
    ...bell,
  ];
  const titles = {
    profile: "Edit profile",
    vehicle: item.id ? "Edit vehicle" : "Add vehicle",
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
            <ClientNotifications authenticate={authenticate} key={session.email} onItems={setBell}/>
            <button className="cl-signout" onClick={logout} title="Sign out" aria-label="Sign out">
              <Icon name="logout" />
              <span>Sign out</span>
            </button>
            <button className="cl-theme" aria-label="Toggle theme" onClick={toggleTheme}>
              <Icon name={dark ? "light_mode" : "dark_mode"} />
            </button>
            <a className="cl-avatar" href="#client/profile">
              {initials}
            </a>
            <MenuButton open={menu} onClick={() => setMenu(true)} dot={page !== 6 && chat?.unread > 0} />
          </div>
        </div>
        <MobileMenu open={menu} onClose={() => setMenu(false)} person={{ initials, name: profile.name, email: session.email }}
          items={tabs.map((t, i) => ({ href: "#" + pages[i], label: t, icon: tabIcons[i], current: i === page, badge: page !== 6 && i === 6 ? chat?.unread : 0 }))}>
          <div className="two">
            <button type="button" onClick={toggleTheme}><Icon name={dark ? "light_mode" : "dark_mode"} />{dark ? "Light mode" : "Dark mode"}</button>
            <a href="#home"><Icon name="home" />Website</a>
          </div>
          <button type="button" className="out" onClick={logout}><Icon name="logout" />Sign out</button>
        </MobileMenu>
        <nav className="cl-wrap">
          {tabs.map((t, i) => (
            <a
              key={t}
              aria-current={i === page ? "page" : undefined}
              href={"#" + pages[i]}
            >
              <Icon name={tabIcons[i]} />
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
          ) : page === 5 ? null : page === 3 || page === 4 ? (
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
            add={addButton("Add new vehicle")}
            book={book}
            record={record}
            date={date}
            money={money}
          />
        )}
        {page === 1 && (
          <div className="cl-stack">
          <Claims claims={workshop.claims} onChange={async () => { await refreshWorkshop(); try { authenticate(await api("session")); } catch { /* polling retries */ } }} notify={notify} />
          <Garage cars={cars} history={history} visits={ordered} active={active} invoices={workshop.invoices} book={book} add={add} remove={removeCar} edit={(c) => { setTaken(null); setFormError(""); open({ type: "vehicle", item: c }); }} showHistory={(id) => { wantedFilter.current = id; location.hash = pages[3]; }} />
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
        {page === 2 && <Bookings list={ordered} active={active} car={car} cardOf={cardOf} book={book} cancel={(v) => open({ type: "cancel", item: v })} refresh={refreshWorkshop} bookBtn={bookBtn} />}
        {page === 3 && <History list={chosenHistory} car={car} cardOf={cardOf} invoices={workshop.invoices} view={view} money={money} bookBtn={bookBtn} />}
        {page === 4 && <Payments list={chosenHistory} car={car} invoices={workshop.invoices} view={view} money={money} bookBtn={bookBtn} />}
        {page === 5 && <Profile profile={profile} initials={initials} workshop={session.stores?.find((s) => s.id === session.storeId)?.name || "Main Workshop"} edit={() => open({ type: "profile", item: profile })}>
          <section className="cl-card"><h2>Alerts</h2><p>Choose how this device tells you about bookings, estimates and messages.</p><AlertSettings /></section>
          <ChangePassword onChanged={() => { location.hash = "login"; location.reload(); }} /></Profile>}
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
      <Alerts account={session.email} items={alerts} count={(bell || []).filter((n) => n.unread).length + (chat?.unread || 0)} quiet={(i) => page === 6 && !document.hidden && i.id.startsWith("chat:")} />
      {modal?.type === "booking" && <BookingForm cars={cars} item={item} site={session.site || initialSite} profile={profile} taken={ordered.filter((v) => v.id !== item.id && active(v))} onSave={saveBooking} close={() => { sessionStorage.removeItem("af-intent"); open(null); }} />}
      {modal && modal.type !== "booking" && (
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
                  <CarPhoto item={item} value={pic} onChange={(p) => { setPic(p); setFormError(""); }} onError={setFormError} />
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
              ) : null}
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
              <button className="cl-btn" disabled={saving}>
                {saving ? "Saving…" : modal.type === "vehicle" && !item.id ? "Add vehicle" : "Save changes"}
              </button>
            </form>
          )}
        </Modal>
      )}
      {message && <div role="status">{message}</div>}
    </div>
  );
}

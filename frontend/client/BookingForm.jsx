import React, { useEffect, useRef, useState } from "react";
import { icons } from "../shared/catalog";
import { dayParts, slotOpen, firstDay, workshopNow, joinServices, splitServices, customOnly } from "../shared/schedule.mjs";
import { carPhoto, clock, longDay } from "./portal";
import Icon from "../shared/Icon";
import Calendar from "./Calendar";
import MapPin from "../shared/MapPin";

const places = [["Workshop", "garage", "Bring the car to us"], ["Home service", "home_repair_service", "We come to you"], ["Pickup & delivery", "local_shipping", "We collect and return it"]];
const steps = ["Car & services", "Date & place", "Review"];
const partOf = (time) => dayParts.findIndex(([, times]) => times.some((t) => t.slice(0, 2) === time.slice(0, 2)));

export default function BookingForm({ cars, item, site, profile, taken, onSave, close }) {
  const start = firstDay(), dialog = useRef(null), body = useRef(null), timeBox = useRef(null);
  const [step, setStep] = useState(0), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const [v, setV] = useState({
    car: cars.some((c) => c.id === item.car) ? item.car : cars[0].id, services: splitServices(item.service).filter((s) => s !== customOnly), issue: item.issue || "",
    mode: item.mode || "Workshop", address: item.address || profile.address || "", pin: item.pin || "", date: item.date >= start ? item.date : "", time: item.date >= start && item.time ? item.time : "", notes: item.notes || "",
  });
  useEffect(() => { dialog.current.showModal(); }, []);
  useEffect(() => { body.current.scrollTop = 0; }, [step]);
  const set = (change) => { setV({ ...v, ...change }); setError(""); };
  const services = site.services.filter((s) => s.enabled).map((s) => ({ name: s.name, icon: icons[s.image] || "build" }));
  const known = new Set([...services.map((s) => s.name), ...site.plans.map((p) => p[0])]);
  for (const s of v.services) if (!known.has(s)) services.push({ name: s, icon: "build" });
  const toggle = (name) => set({ services: v.services.includes(name) ? v.services.filter((s) => s !== name) : [...v.services, name] });
  const car = cars.find((c) => c.id === v.car);
  const [part, setPart] = useState(v.time ? partOf(v.time) : 1);
  function pickDate(date) {
    const time = v.time && slotOpen(date, v.time) ? v.time : "";
    set({ date, time });
    if (!time && !dayParts[part][1].some((t) => slotOpen(date, t))) setPart([1, 2, 3].find((i) => dayParts[i][1].some((t) => slotOpen(date, t))) ?? 3);
    setTimeout(() => timeBox.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60);
  }
  const isTaken = (time) => taken.some((t) => t.date === v.date && t.time === time);
  const summary = [...v.services, ...(v.issue.trim() ? ["Other problem"] : [])];
  function check() {
    if (step === 0 && !summary.length) return "Choose at least one service or describe the problem.";
    if (step === 1) {
      if (v.mode !== "Workshop" && !v.address.trim()) return "Enter the address for this service.";
      if (!v.date) return "Choose a date.";
      if (!v.time) return "Choose a time.";
      if (!slotOpen(v.date, v.time)) return "This time has passed. Choose another time.";
      if (isTaken(v.time)) return "You already have a booking at this time.";
    }
    return "";
  }
  async function next(e) {
    e.preventDefault();
    const problem = check();
    if (problem) return setError(problem);
    if (step < 2) return setStep(step + 1);
    setBusy(true);
    const visit = { car: v.car, service: v.services.length ? joinServices(v.services) : customOnly, date: v.date, time: v.time, mode: v.mode, notes: v.notes.trim() };
    if (v.issue.trim()) visit.issue = v.issue.trim();
    if (v.mode !== "Workshop") { visit.address = v.address.trim(); if (v.pin) visit.pin = v.pin; }
    const failed = await onSave(visit);
    if (failed) { setError(failed); setBusy(false); }
  }
  return (
    <dialog ref={dialog} className="bk" aria-label={item.id ? "Reschedule booking" : "Book service"} onCancel={(e) => { e.preventDefault(); close(); }}>
      <form onSubmit={next}>
        <header>
          <div><h2>{item.id ? "Reschedule booking" : "Book a service"}</h2><button type="button" className="bk-close" aria-label="Close" onClick={close}><Icon name="close" /></button></div>
          <ol>{steps.map((s, i) => <li key={s} className={i < step ? "done" : i === step ? "now" : ""} aria-current={i === step ? "step" : undefined}><i>{i < step ? <Icon name="check" /> : i + 1}</i><span>{s}</span></li>)}</ol>
        </header>
        <div className="bk-body" ref={body}>
          {step === 0 && <>
            <fieldset><legend>Which car?</legend><div className="bk-cars">{cars.map((c) => (
              <label key={c.id} className="bk-pick"><input type="radio" name="car" checked={v.car === c.id} onChange={() => set({ car: c.id })} />
                <span className="bk-thumb">{carPhoto(c) ? <img src={carPhoto(c)} alt="" /> : <Icon name="directions_car" />}</span><span><b>{c.model}</b><small>{c.plate}</small></span></label>))}</div></fieldset>
            <fieldset><legend>What does it need? <em>Choose one or more</em></legend><div className="bk-tiles">{services.map((s) => (
              <label key={s.name} className="bk-pick bk-tile"><input type="checkbox" name="services" value={s.name} checked={v.services.includes(s.name)} onChange={() => toggle(s.name)} /><Icon name={s.icon} /><b>{s.name}</b></label>))}</div></fieldset>
            {site.plans.length > 0 && <fieldset><legend>Or a care package</legend><div className="bk-tiles bk-plans">{site.plans.map(([name, price]) => (
              <label key={name} className="bk-pick"><input type="checkbox" name="services" value={name} checked={v.services.includes(name)} onChange={() => toggle(name)} /><span><b>{name}</b><small>From PKR {price}</small></span></label>))}</div></fieldset>}
            <label className="bk-text">Something else? Describe the problem<textarea name="issue" rows={2} maxLength={1000} value={v.issue} onChange={(e) => set({ issue: e.target.value })} placeholder="Example: noise from the front left wheel when braking" /></label>
          </>}
          {step === 1 && <>
            <fieldset><legend>Where?</legend><div className="bk-tiles bk-places">{places.map(([name, icon, text]) => (
              <label key={name} className="bk-pick"><input type="radio" name="mode" checked={v.mode === name} onChange={() => set({ mode: name })} /><Icon name={icon} /><span><b>{name}</b><small>{text}</small></span></label>))}</div></fieldset>
            {v.mode !== "Workshop" && <label className="bk-text">Your address<input name="address" autoComplete="street-address" placeholder="House number, street, area, city" maxLength={300} value={v.address} onChange={(e) => set({ address: e.target.value })} /></label>}
            {v.mode !== "Workshop" && <fieldset><legend>Your place on the map <em>Helps our driver find you</em></legend><MapPin pin={v.pin} label="Mark your place" onPick={(pin) => { setV((old) => ({ ...old, pin })); setError(""); }} /></fieldset>}
            <fieldset><legend>Which day? <em>Open 24 hours, every day</em></legend><Calendar value={v.date} min={start} onChange={pickDate} /></fieldset>
            {v.date && <div ref={timeBox}><fieldset><legend>What time? <em>{longDay(v.date)}</em></legend>
              <div className="bk-parts" role="group" aria-label="Part of the day">{dayParts.map(([name, times], i) => <button type="button" key={name} aria-pressed={part === i} onClick={() => setPart(i)}><b>{name}</b><small>{clock(times[0]).replace(":00", "")} – {clock(times[5]).replace(":00", "")}</small></button>)}</div>
              <div className="bk-times">{dayParts[part][1].map((t) => { const passed = !slotOpen(v.date, t), own = isTaken(t); return (
                <label key={t}><input type="radio" name="time" value={t} disabled={passed || own} checked={v.time === t} onChange={() => set({ time: t })} /><span>{clock(t)}{(passed || own) && <small>{own ? "Your booking" : "Passed"}</small>}</span></label>); })}</div>
              <label className={"bk-own " + (v.time && !v.time.endsWith(":00") ? "on" : "")}><span><b>Another time?</b><small>Type the exact time that suits you</small></span><input type="time" name="own-time" value={v.time} onChange={(e) => { set({ time: e.target.value }); if (e.target.value) setPart(partOf(e.target.value)); }} /></label>
            </fieldset></div>}
          </>}
          {step === 2 && <>
            <dl className="bk-review">
              {[["directions_car", "Car", car.model + " · " + car.plate, 0], ["build", "Services", v.services.join(", ") || "Other problem only", 0], ...(v.issue.trim() ? [["edit", "Problem", v.issue, 0]] : []), ["calendar_month", "Day and time", longDay(v.date) + ", " + clock(v.time), 1], ["location_on", "Place", v.mode + (v.mode === "Workshop" ? "" : " · " + v.address + (v.pin ? " · Pin on the map" : "")), 1]].map(([icon, k, text, to]) => (
                <div key={k}><Icon name={icon} /><div><dt>{k}</dt><dd>{text}</dd></div><button type="button" onClick={() => setStep(to)}>Change</button></div>))}
            </dl>
            <label className="bk-text">Notes for the workshop (optional)<textarea name="notes" rows={2} maxLength={1000} value={v.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
            <p className="bk-hint">We check your request and send a notification when it is confirmed.</p>
          </>}
        </div>
        <footer>
          {error ? <p className="ws-error" role="alert">{error}</p> : <p>{step === 0 ? (summary.length ? summary.length + (summary.length > 1 ? " items" : " item") + " chosen" : "Nothing chosen yet") : v.time ? longDay(v.date) + ", " + clock(v.time) : v.date ? longDay(v.date) + ", choose a time" : "Choose a day"}</p>}
          {step > 0 && <button type="button" className="bk-back" onClick={() => { setError(""); setStep(step - 1); }}>Back</button>}
          <button className="cl-btn" disabled={busy}>{step < 2 ? "Continue" : busy ? "Sending…" : "Send request"}</button>
        </footer>
      </form>
    </dialog>
  );
}

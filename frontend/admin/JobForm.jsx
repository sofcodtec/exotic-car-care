import React, { useState } from "react";
import { api } from "../shared/api";
import { choices, initialSite, vehicleModels } from "../shared/catalog";
import { plateKey } from "../shared/schedule.mjs";
import { useAdminData, technicians } from "./AdminData";
import { useAdmin } from "./AccessContext";
import { Icon } from "./AdminShell";
import PickOrType from "./PickOrType";
// Starts a job for a vehicle at the door, with or without a customer account.
export default function JobForm() {
  const { data, update } = useAdminData(), session = useAdmin().session;
  const [open, setOpen] = useState(false), [plate, setPlate] = useState(""), [technician, setTechnician] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState("");
  const cars = data.customers.flatMap((c) => c.cars.filter((x) => !x.transferred).map((car) => ({ c, car })));
  const found = plateKey(plate) && cars.find((x) => plateKey(x.car.plate) === plateKey(plate));
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = Object.fromEntries([...f].filter(([k]) => k !== "services"));
    setBusy(true);
    setError("");
    try {
      await api("jobs/create", { ...v, plate, technician, services: f.getAll("services") });
      setOpen(false);
      setPlate("");
      setTechnician("");
      setDone(plate.toUpperCase() + " is checked in. Open it below for the inspection, estimate and invoice.");
      await update();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return (
    <section className="ecc-ad-panel">
      <div className="ecc-ad-panel-head"><div><h2>New job</h2><p>For a customer who comes without an online booking.</p></div><button className="ecc-ad-btn primary" onClick={() => { setOpen(!open); setDone(""); setError(""); }}><Icon name="add" /> Add job</button></div>
      {done && <p className="ecc-ad-shell-note" role="status">{done}</p>}
      {open && (
        <form className="ecc-ad-form" style={{ alignItems: "start" }} onSubmit={submit}>
          <label>Vehicle plate<input required list="known-plates" maxLength={20} autoComplete="off" placeholder="AUV-946" value={plate} onChange={(e) => setPlate(e.target.value)} />
            <datalist id="known-plates">{cars.map(({ c, car }) => <option key={car.id} value={car.plate}>{car.model} · {c.profile.name}</option>)}</datalist></label>
          {found
            ? <div className="job-found" style={{ gridColumn: "span 2" }} role="status"><strong>Registered: {found.c.profile.name}</strong><div>{[found.car.year, found.car.model].filter(Boolean).join(" ")} · {found.c.visits.filter((v) => v.car === found.car.id && v.status === "Completed").length} earlier jobs{found.c.guest ? " · no account yet" : ""}</div></div>
            : <><label>Make and model<input name="model" required list="job-models" maxLength={55} /><datalist id="job-models">{vehicleModels.map((m) => <option key={m} value={m} />)}</datalist></label>
              <label>Model year<input name="year" type="number" min="1950" max={new Date().getFullYear() + 1} /></label>
              <label>Customer name<input name="name" required maxLength={70} autoComplete="off" /></label>
              <label>Phone<input name="phone" type="tel" maxLength={30} autoComplete="off" placeholder="0300 1234567" /></label>
              <label>Email (optional)<input name="email" type="email" maxLength={200} autoComplete="off" /></label></>}
          <label>Mileage (km)<input name="miles" inputMode="numeric" pattern="\d*" maxLength={7} /></label>
          <label>Technician<PickOrType label="Technician" options={technicians(data)} value={technician} onChange={setTechnician} empty="Not assigned" /></label>
          <label>Expected ready<input name="ready" type="datetime-local" /></label>
          <fieldset className="wide"><legend>Services</legend><div className="job-services">{choices(session.site || initialSite).map((s) => <label key={s}><input type="checkbox" name="services" value={s} />{s}</label>)}</div></fieldset>
          <label className="wide">Other work or problem<textarea name="issue" rows={2} maxLength={1000} /></label>
          {error && <p className="ecc-ad-alert wide" role="alert">{error}</p>}
          <div className="ecc-ad-actions wide"><button className="ecc-ad-btn primary" disabled={busy}>{busy ? "Saving…" : "Start job"}</button><button type="button" className="ecc-ad-btn" onClick={() => setOpen(false)}>Cancel</button></div>
        </form>
      )}
    </section>
  );
}

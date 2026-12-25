import React, { useState } from "react";
import { api } from "../shared/api";
import { stages, itemsTotal } from "../shared/schedule.mjs";
import { useAdminData, money, technicians } from "./AdminData";
import { choices, initialSite } from "../shared/catalog";
import { useAdmin } from "./AccessContext";
import LineEditor, { charges, newLine, editLine, linesToSend } from "./LineEditor";
import PickOrType from "./PickOrType";
import JobPhotos from "./JobPhotos";
import { Icon } from "./AdminShell";
import "../shared/workshop.css";
const blank = { stage: "Received", mileage: "", fuel: "", condition: "", belongings: "", findings: "", ready: "", technician: "", items: [], staffRevision: 0 };
const asked = ({ id, price, qty }) => ({ id, price, qty: qty || 1 });
const tagOf = (i) => i.type !== "part" ? "" : i.from === "client" ? "Brought by the customer" : i.from === "shop" ? "Outsourced" + (i.shop ? " · " + i.shop : "") + (i.cost ? " · bought for " + money(i.cost) : "") : "From our stock";
const fuels = ["", "Empty", "1/4", "1/2", "3/4", "Full"];
const draftOf = (card) => ({ ...card, items: [...card.items.filter((i) => i.status === "pending").map((i) => editLine(i)), ...(card.items.some((i) => i.name === charges) ? [] : [newLine("service", charges)])] });

// Check-in, inspection and estimate for one booking. The customer answers in the portal.
export default function JobCard({ customer, visit, card }) {
  const { data, update } = useAdminData(), session = useAdmin().session;
  const saved = card || blank, editable = visit.status === "Confirmed";
  const [draft, setDraft] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState("");
  const answered = saved.items.filter((i) => i.status !== "pending"), waiting = saved.items.filter((i) => i.status === "pending");
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  async function send(path, body, message) {
    setBusy(true);
    setError("");
    setDone("");
    try { await api(path, { email: customer.profile.email, visitId: visit.id, ...body }); setDraft(null); setDone(message); await update(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function save(e) {
    e.preventDefault();
    const { stage, mileage, technician, fuel, condition, belongings, findings, ready, staffRevision } = draft;
    const items = linesToSend(draft.items);
    send("card/save", { stage, mileage, technician, fuel, condition, belongings, findings, ready, staffRevision, items }, items.length ? "estimate" : "Job card saved.");
  }
  if (!card && !editable) return null;
  return (
    <div className="ad-job">
      <div className="ecc-ad-chart-label"><div><strong>Job card</strong><small style={{ display: "block" }}>{card ? card.stage + (card.staffName ? " · " + card.staffName : "") : "Vehicle not received yet"}</small></div>
        {editable && !draft && <button className="ecc-ad-btn primary" onClick={() => { setDone(""); setError(""); setDraft(draftOf(saved)); }}>{card ? "Update job card" : "Receive vehicle"}</button>}</div>
      {!draft && card && [["Technician", card.technician], ["Findings", card.findings], ["Condition", card.condition], ["Belongings", card.belongings], ["Mileage", card.mileage && card.mileage + " km"], ["Fuel", card.fuel], ["Expected ready", card.ready.replace("T", " ")]].filter(([, v]) => v).map(([k, v]) => <div key={k}><small>{k}</small><div style={{ whiteSpace: "pre-wrap" }}>{v}</div></div>)}
      {card && <JobPhotos customer={customer} visit={visit} />}
      {(answered.length > 0 || (!draft && waiting.length > 0)) && (
        <div className="ws-items">
          {[...answered, ...(draft ? [] : waiting)].map((i) => (
            <div key={i.id} className={"ws-item " + i.status}><span>{i.name}{i.qty > 1 && " × " + i.qty}<small className="ln-tag">{tagOf(i)}</small></span><b>{money(i.price * (i.qty || 1))}</b><em>{i.status === "pending" ? "Waiting for customer" : (i.from === "client" && i.status === "approved" ? "Customer's part" : i.status === "approved" ? "Approved" : "Declined") + (i.by === "staff" ? " by staff" : "")}</em>
              {!draft && editable && i.status === "pending" && i.type === "part" && i.from !== "client" && <button className="ecc-ad-btn small" disabled={busy} onClick={() => confirm("Does the customer already have " + i.name + "? Its price will be taken off the bill.") && send("card/decide", { approve: true, own: true, items: [i].map(asked) }, "Answer saved.")}>Customer has it</button>}</div>
          ))}
          <div className="ws-total"><span>Approved total</span><b>{money(itemsTotal(saved.items))}</b></div>
          {!draft && editable && waiting.length > 0 && <div className="ecc-ad-actions"><small>Customer answered by phone?</small>
            {[true, false].map((approve) => <button key={String(approve)} className="ecc-ad-btn small" disabled={busy} onClick={() => confirm((approve ? "Approve" : "Decline") + " all open lines on behalf of the customer?") && send("card/decide", { approve, items: waiting.map(asked) }, "Answer saved.")}>{approve ? "Approve" : "Decline"} for customer</button>)}</div>}
        </div>
      )}
      {draft && (
        <form onSubmit={save} style={{ display: "grid", gap: 14 }}>
          <div className="ecc-ad-form">
            <label>Job status<select value={draft.stage} onChange={(e) => set("stage", e.target.value)}>{stages.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Mileage (km)<input inputMode="numeric" pattern="\d*" maxLength={7} value={draft.mileage} onChange={(e) => set("mileage", e.target.value)} /></label>
            <label>Fuel<select value={draft.fuel} onChange={(e) => set("fuel", e.target.value)}>{fuels.map((f) => <option key={f} value={f}>{f || "Not checked"}</option>)}</select></label>
            <label className="wide">Condition at check-in (scratches, dents)<textarea rows={2} maxLength={1500} value={draft.condition} onChange={(e) => set("condition", e.target.value)} /></label>
            <label className="wide">Items left in the car<textarea rows={1} maxLength={500} value={draft.belongings} onChange={(e) => set("belongings", e.target.value)} /></label>
            <label className="wide">Found in test drive and inspection<textarea rows={3} maxLength={3000} value={draft.findings} onChange={(e) => set("findings", e.target.value)} /></label>
            <label>Technician<PickOrType label="Technician" options={technicians(data)} value={draft.technician} onChange={(v) => set("technician", v)} empty="Not assigned" /></label>
            <label>Expected ready<input type="datetime-local" value={draft.ready} onChange={(e) => set("ready", e.target.value)} /></label>
          </div>
          <div className="ad-job-lines"><strong>Quotation for the customer</strong><small>Add the parts and the work. After you save, the customer approves each line, or says that they already have the part.</small>
            <LineEditor lines={draft.items} setLines={(items) => set("items", items)} email={customer.profile.email} visitId={visit.id} services={choices(session.site || initialSite)} />
          </div>
          <div className="ecc-ad-actions"><button className="ecc-ad-btn primary" disabled={busy}>{busy ? "Saving…" : "Save job card"}</button><button type="button" className="ecc-ad-btn" onClick={() => setDraft(null)}>Cancel</button></div>
        </form>
      )}
      {error && <p className="ecc-ad-alert" role="alert">{error}</p>}
      {done && (done !== "estimate" || waiting.length > 0) && <p role="status">{done === "estimate" ? "Quotation sent. The customer can answer it in the portal." : done}</p>}
    </div>
  );
}

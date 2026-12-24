import React, { useState } from "react";
import { api } from "../shared/api";
import { plateKey } from "../shared/schedule.mjs";
import { useAdminData } from "./AdminData";
import { useAdmin } from "./AccessContext";
export default function VehicleClaims() {
  const { data, update } = useAdminData(), role = useAdmin()?.session.role;
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const canDecide = ["super_admin", "store_admin"].includes(role);
  const plates = new Map();
  for (const c of data.customers) for (const car of c.cars) {
    if (car.transferred) continue;
    const key = plateKey(car.plate);
    plates.set(key, [...(plates.get(key) || []), { name: c.profile.name, email: c.profile.email, guest: !!c.guest, plate: car.plate }]);
  }
  const doubles = [...plates.values()].filter((v) => v.length > 1);
  if (!data.claims.length && !doubles.length) return null;
  async function act(path, body, question) {
    if (!confirm(question)) return;
    setBusy(true);
    setError("");
    try { await api(path, body); } catch (err) { setError(err.message); } finally { await update(); setBusy(false); }
  }
  return (
    <section className="ecc-ad-panel">
      <div className="ecc-ad-panel-head"><div><h2>Ownership requests <span className="ecc-ad-total">{data.claims.length + doubles.length}</span></h2><p>Check the registration book before you decide.{!canDecide && " Only a workshop admin can decide."}</p></div></div>
      {error && <div className="ecc-ad-alert" role="alert">{error}</div>}
      <div className="ecc-ad-table-wrap"><table className="ecc-ad-table"><thead><tr><th>Vehicle</th><th>Situation</th><th>Actions</th></tr></thead><tbody>
        {data.claims.map((c) => <tr key={c.id}><td><strong>{c.car.plate}</strong><small>{c.car.model}</small></td>
          <td><strong>{c.to_name}</strong> claims it from <strong>{c.from_name}</strong><small>{c.to_email} · from {c.from_guest ? "a customer without an account" : c.from_email}</small><small>{c.from_guest ? "The previous owner has no account, so you decide" : c.status === "pending" ? "Waiting for the previous owner" : "Previous owner declined"}</small></td>
          <td>{canDecide && <div className="ecc-ad-actions">{c.from_guest && <button className="ecc-ad-btn small primary" disabled={busy} onClick={() => act("claims/decide", { id: c.id, approve: true, link: true }, "Is " + c.from_name + " the same person as " + c.to_name + "? All earlier jobs and invoices move to this account.")}>Same person: link all</button>}<button className="ecc-ad-btn small primary" disabled={busy} onClick={() => act("claims/decide", { id: c.id, approve: true }, "Transfer " + c.car.plate + " to " + c.to_name + "? Check the registration book first.")}>Transfer to {c.to_name}</button>
            {c.status === "pending" && <button className="ecc-ad-btn small danger" disabled={busy} onClick={() => act("claims/decide", { id: c.id, approve: false }, "Decline this request?")}>Decline</button>}</div>}</td></tr>)}
        {doubles.map((d) => <tr key={d[0].plate}><td><strong>{d[0].plate}</strong><small>Registered {d.length} times</small></td>
          <td>{d.map((h) => <small key={h.email}>{h.name}{h.guest ? " · no account" : " · " + h.email}</small>)}</td>
          <td>{canDecide && <div className="ecc-ad-actions">{d.map((h) => <button key={h.email} className="ecc-ad-btn small" disabled={busy} onClick={() => act("claims/resolve", { plate: h.plate, email: h.email }, "Keep " + h.plate + " only with " + h.name + "?")}>Owner is {h.name}</button>)}</div>}</td></tr>)}
      </tbody></table></div>
    </section>
  );
}

import React, { useState } from "react";
import { api } from "../shared/api";
import { useAdminData } from "./AdminData";
import { Icon } from "./AdminShell";
import { shrink } from "../shared/shrink";
export default function JobPhotos({ customer, visit }) {
  const { data, update } = useAdminData();
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const photos = data.photos.filter((p) => p.email === customer.profile.email && p.visit_id === visit.id), open = visit.status === "Confirmed";
  async function run(work) { setBusy(true); setError(""); try { await work(); } catch (err) { setError(err.message || "This photo could not be read."); } finally { await update(); setBusy(false); } }
  if (!open && !photos.length) return null;
  return (
    <div><small>Photos at check-in (the customer sees them too)</small>
      <div className="ws-photos">
        {photos.map((p, i) => <figure key={p.id}><a href={"/api/admin/photo/" + p.id} target="_blank" rel="noreferrer"><img loading="lazy" src={"/api/admin/photo/" + p.id} alt={"Vehicle photo " + (i + 1)} /></a>{open && <button aria-label={"Remove photo " + (i + 1)} disabled={busy} onClick={() => confirm("Remove this photo?") && run(() => api("photos/remove", { id: p.id }))}><Icon name="close" /></button>}</figure>)}
      </div>
      {open && photos.length < 12 && <label className="ecc-ad-btn" style={{ marginTop: 8 }}><Icon name="add" /> {busy ? "Uploading…" : "Add photos"}<input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => { const files = [...e.target.files].slice(0, 12 - photos.length); e.target.value = ""; run(async () => { for (const f of files) await api("photos/add", { email: customer.profile.email, visitId: visit.id, image: await shrink(f) }); }); }} /></label>}
      {error && <p className="ecc-ad-alert" role="alert">{error}</p>}
    </div>
  );
}

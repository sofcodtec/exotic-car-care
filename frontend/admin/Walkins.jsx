import React, { useState } from "react";
import { api } from "../shared/api";
import { phoneKey } from "../shared/billing.mjs";
import { useAdminData } from "./AdminData";
import { useAdmin } from "./AccessContext";
// Links the earlier jobs of a walk-in customer to the account that they open later.
export default function Walkins() {
  const { data, update } = useAdminData(), role = useAdmin().session.role;
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), [chosen, setChosen] = useState({});
  const guests = data.customers.filter((c) => c.guest), accounts = data.customers.filter((c) => !c.guest);
  if (!guests.length) return null;
  const match = (g) => accounts.find((a) => (g.guest.email && a.profile.email === g.guest.email) || (phoneKey(g.profile.phone).length === 10 && phoneKey(a.profile.phone) === phoneKey(g.profile.phone)));
  async function link(g, email) {
    const a = accounts.find((x) => x.profile.email === email);
    if (!confirm("Move all vehicles, jobs and invoices of " + g.profile.name + " to the account of " + a.profile.name + " (" + email + ")? First check that this is the same person. This cannot be undone.")) return;
    setBusy(true); setError("");
    try { await api("customers/link", { guest: g.profile.email, email }); } catch (err) { setError(err.message); } finally { await update(); setBusy(false); }
  }
  return (
    <section className="ecc-ad-panel"><div className="ecc-ad-panel-head"><div><h2>Customers without an account <span className="ecc-ad-total">{guests.length}</span></h2><p>When one of them opens an account, link it here. Check the person first.</p></div></div>
      {error && <div className="ecc-ad-alert" role="alert">{error}</div>}
      <div className="ecc-ad-table-wrap"><table className="ecc-ad-table"><thead><tr><th>Customer</th><th>Vehicles</th><th>Link to account</th></tr></thead><tbody>
        {guests.map((g) => { const same = match(g), value = chosen[g.profile.email] ?? same?.profile.email ?? ""; return <tr key={g.profile.email}><td><strong>{g.profile.name}</strong><small>{g.profile.phone}</small><small>{g.guest.email}</small></td><td>{g.cars.map((c) => <small key={c.id}>{c.plate} · {c.model}</small>)}</td>
          <td>{["super_admin", "store_admin"].includes(role) ? <div className="ecc-ad-actions"><select aria-label={"Account for " + g.profile.name} value={value} onChange={(e) => setChosen({ ...chosen, [g.profile.email]: e.target.value })}><option value="">No account yet</option>{accounts.map((a) => <option key={a.profile.email} value={a.profile.email}>{a.profile.name} · {a.profile.email}</option>)}</select><button className={"ecc-ad-btn small " + (same ? "primary" : "")} disabled={busy || !value} onClick={() => link(g, value)}>Link</button>{same && <small>Same phone or email found</small>}</div> : "Workshop admin only"}</td></tr>; })}
      </tbody></table></div></section>
  );
}

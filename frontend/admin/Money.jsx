import React, { useEffect, useState } from "react";
import { api } from "../shared/api";
import { workshopNow } from "../shared/schedule.mjs";
import { lastMonths, salaryMonth, salaryBefore, profitMonth, rateFor } from "../shared/billing.mjs";
import { initialSite } from "../shared/catalog";
import { Printable, Dialog, PaperHead, day } from "../shared/Invoice";
import { useAdminData, money } from "./AdminData";
import { useAdmin } from "./AccessContext";
import Records from "./Records";
import { Icon } from "./AdminShell";
const thisMonth = () => workshopNow().slice(0, 7);
const monthName = (m, short) => new Date(m + "-15").toLocaleDateString("en-GB", { month: short ? "short" : "long", ...(short ? {} : { year: "numeric" }) });
const Head = ({ title, text, month, setMonth }) => <div className="ecc-ad-page-head"><div><h1>{title}</h1><p>{text}</p></div><label className="month-pick">Month<input type="month" required max={thisMonth()} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} /></label></div>;
const Stat = ({ label, value, note }) => <div className="ecc-ad-metric"><span>{label}</span><span /><strong>{value}</strong><small>{note}</small></div>;
function useMoney() {
  const [state, setState] = useState({ data: null, error: "" });
  const load = async () => { try { setState({ data: await api("money"), error: "" }); } catch (err) { setState((s) => ({ ...s, error: err.message })); } };
  useEffect(() => { load(); }, []);
  return [state.data, load, state.error];
}
export function Expenses() {
  const { data } = useAdminData(), [month, setMonth] = useState(thisMonth());
  const rows = (data?.records.expenses || []).filter((r) => r.body.demo !== "true" && String(r.body.Date).startsWith(month));
  const groups = Object.entries(rows.reduce((g, r) => ({ ...g, [r.body.Category]: (g[r.body.Category] || 0) + (+r.body["Amount (PKR)"] || 0) }), {})).sort((a, b) => b[1] - a[1]);
  const sum = groups.reduce((n, g) => n + g[1], 0), max = groups[0]?.[1] || 1;
  return <><Head title="Expenses" text="Rent, electricity, lunch and every other workshop cost." month={month} setMonth={setMonth} />
    <section className="ecc-ad-panel ecc-chart"><div className="ecc-ad-panel-head"><div><h2>{money(sum)}</h2><p>Spent in {monthName(month)}, by category</p></div></div>
      {groups.length ? <div className="hbars">{groups.map(([name, n]) => <div className="hbar" key={name} title={Math.round((n / sum) * 100) + "% of the month"}><span>{name || "Other"}</span><div><i style={{ width: `calc((100% - 110px) * ${n / max})` }} /><b>{money(n)}</b></div></div>)}</div> : <p className="ecc-ad-shell-note">No expenses in this month yet.</p>}</section>
    <Records initial="expenses" fixed /></>;
}
export function Salaries() {
  const { data } = useAdminData(), session = useAdmin().session, [info, load, loadError] = useMoney();
  const [month, setMonth] = useState(thisMonth()), [open, setOpen] = useState(null), [slip, setSlip] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const staff = data.records.employees.filter((r) => r.body.demo !== "true");
  if (!info) return <section className="ecc-ad-panel"><p className="ecc-ad-shell-note">{loadError || "Loading salaries…"}</p></section>;
  const people = staff.map((r) => { const m = salaryMonth(info, r.id, month), before = salaryBefore(info, r.id, month); return { id: r.id, name: r.body.name, role: r.body.Role, ...m, before, left: before + m.due }; });
  async function act(path, body, form) { setBusy(true); setError(""); try { await api(path, body); form?.reset(); await load(); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  const sum = (k) => money(people.reduce((n, p) => n + p[k], 0));
  const words = { paid: "Salary paid", advance: "Advance", bonus: "Bonus", deduction: "Deduction" };
  const s = slip && people.find((p) => p.id === slip);
  return (
    <section className="ecc-ad-panel"><div className="ecc-ad-panel-head"><div><h2>Salaries</h2><p>Only the owner sees this section.</p></div><label className="month-pick">Month<input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} /></label></div>
      {error && <div className="ecc-ad-alert" role="alert">{error}</div>}
      {!people.length ? <p className="ecc-ad-shell-note">Add an employee below first.</p> : <div className="ecc-ad-table-wrap"><table className="ecc-ad-table"><thead><tr><th>Employee</th>{["Salary", "Advance", "Paid", "From before", "Remaining"].map((h) => <th key={h} className="num">{h}</th>)}<th>Actions</th></tr></thead><tbody>
        {people.map((p) => <React.Fragment key={p.id}><tr><td><strong>{p.name}</strong><small>{p.role}</small></td><td className="num">{money(p.salary)}{(p.bonus > 0 || p.deduction > 0) && <small>{p.bonus > 0 && "+" + p.bonus.toLocaleString("en-PK") + " bonus "}{p.deduction > 0 && "−" + p.deduction.toLocaleString("en-PK") + " cut"}</small>}</td><td className="num">{money(p.advance)}</td><td className="num">{money(p.paid)}</td><td className="num">{money(p.before)}</td><td className="num"><strong>{money(p.left)}</strong></td>
          <td><div className="ecc-ad-actions"><button className="ecc-ad-btn small" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? "Close" : "Pay / edit"}</button><button className="ecc-ad-btn small" onClick={() => setSlip(p.id)}><Icon name="print" /> Slip</button></div></td></tr>
          {open === p.id && <tr className="ecc-ad-detail-row"><td colSpan={7}><div style={{ display: "grid", gap: 14 }}>
            <form className="ecc-ad-bill" onSubmit={(e) => { e.preventDefault(); act("salary/rate", { employeeId: p.id, month, amount: +e.currentTarget.amount.value }); }}><label>Fixed monthly salary from {monthName(month)} (PKR)<input key={month + p.salary} name="amount" type="number" min="0" step="1" required style={{ width: 160 }} defaultValue={rateFor(info.rates, p.id, month) || ""} /></label><button className="ecc-ad-btn" disabled={busy}>Save salary</button></form>
            <form className="ecc-ad-bill" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; act("salary/entry", { employeeId: p.id, month, kind: f.kind.value, amount: +f.amount.value, date: f.date.value, note: f.note.value }, f); }}><label>Type<select name="kind">{Object.entries(words).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label><label>Amount (PKR)<input name="amount" type="number" min="1" step="1" required /></label><label>Date<input name="date" type="date" required style={{ width: 140 }} defaultValue={workshopNow().slice(0, 10)} /></label><label>Note<input name="note" maxLength={200} style={{ width: 160 }} /></label><button className="ecc-ad-btn primary" disabled={busy}>Add</button></form>
            {p.entries.map((e) => <div className="ws-item" key={e.id}><span>{e.date} · {words[e.kind]}{e.note && " · " + e.note}</span><b>{money(e.amount)}</b><button className="ecc-ad-btn small danger" disabled={busy} onClick={() => confirm("Remove this entry?") && act("salary/remove", { id: e.id })}>Remove</button></div>)}
          </div></td></tr>}</React.Fragment>)}
        <tr><td><strong>Total</strong></td>{["salary", "advance", "paid", "before", "left"].map((k) => <td className="num" key={k}><strong>{sum(k)}</strong></td>)}<td /></tr></tbody></table></div>}
      {s && <Dialog label="Salary slip" close={() => setSlip(null)}><Printable><article className="inv"><PaperHead site={session.site || initialSite} workshop={session.stores?.find((x) => x.id === session.storeId)} title="Salary slip" lines={[monthName(month)]} />
        <section className="inv-who"><div><small>Employee</small><strong>{s.name}</strong><span>{s.role}</span></div></section>
        <table className="inv-lines"><thead><tr><th>Item</th><th>PKR</th></tr></thead><tbody>{[["Fixed salary", s.salary], ["Bonus", s.bonus], ["Deduction", -s.deduction], ["Balance from earlier months", s.before], ...s.entries.filter((e) => ["advance", "paid"].includes(e.kind)).map((e) => [words[e.kind] + " · " + day(e.date), -e.amount])].filter(([, n], i) => !i || n).map(([k, n], i) => <tr key={i}><td>{k}</td><td>{n.toLocaleString("en-PK")}</td></tr>)}</tbody></table>
        <dl className="inv-sums"><div className="big"><dt>Remaining</dt><dd>{money(s.left)}</dd></div></dl><section className="inv-who" style={{ marginTop: 40 }}><span>Employee signature ____________</span><span>Owner signature ____________</span></section></article></Printable>
        <div className="bar"><button className="ecc-ad-btn" onClick={() => setSlip(null)}>Close</button><button className="ecc-ad-btn primary" onClick={() => window.print()}><Icon name="print" /> Print / Save PDF</button></div></Dialog>}
    </section>
  );
}
export function Report() {
  const { data } = useAdminData(), [info, , error] = useMoney(), [month, setMonth] = useState(thisMonth());
  if (!data || !info) return <section className="ecc-ad-panel"><p className="ecc-ad-shell-note">{error || "Loading report…"}</p></section>;
  const source = { invoices: data.invoices, expenses: data.records.expenses, money: info };
  const months = lastMonths(month, 6).map((m) => profitMonth(source, m)), now = months.at(-1), max = Math.max(1, ...months.flatMap((m) => [m.sales, m.costs]));
  const missing = data.invoices.filter((i) => i.body.date.startsWith(month)).flatMap((i) => i.body.lines).filter((l) => l.type === "part" && !l.cost).length;
  return <><Head title="Profit & reports" text="Only the owner sees this page." month={month} setMonth={setMonth} />
    <div className="ecc-ad-metrics"><Stat label="Sales" value={money(now.sales)} note={money(now.received) + " received"} /><Stat label="Total costs" value={money(now.costs)} note="Parts, salaries and expenses" /><Stat label={now.profit < 0 ? "Loss" : "Profit"} value={money(Math.abs(now.profit))} note={"Sales minus costs, " + monthName(month)} /><Stat label="Invoices" value={data.invoices.filter((i) => i.body.date.startsWith(month)).length} note={monthName(month)} /></div>
    {missing > 0 && <p className="ecc-ad-alert">{missing} parts were sold without a cost price in the inventory, so the real profit is lower. Add the cost price there.</p>}
    <section className="ecc-ad-panel ecc-chart"><div className="ecc-ad-panel-head"><div><h2>Sales and costs</h2><p>Six months to {monthName(month)}. Point to a month for its numbers.</p></div></div>
      <div className="chart-key"><span><i className="a" />Sales</span><span><i className="b" />Costs</span></div>
      <div className="vbars">{months.map((m) => <button type="button" key={m.month} aria-label={`${monthName(m.month)}: sales ${money(m.sales)}, costs ${money(m.costs)}, profit ${money(m.profit)}`}><span><i className="a" style={{ height: (m.sales / max) * 100 + "%" }} /><i className="b" style={{ height: (m.costs / max) * 100 + "%" }} /></span><span className="label">{monthName(m.month, true)}</span><span className="tip"><strong>{monthName(m.month)}</strong><br />Sales {money(m.sales)}<br />Costs {money(m.costs)}<br />Profit {money(m.profit)}</span></button>)}</div>
      <div className="ecc-ad-table-wrap" style={{ marginTop: 18 }}><table className="ecc-ad-table"><thead><tr><th>Month</th>{["Sales", "Parts", "Salaries", "Expenses", "Profit"].map((h) => <th className="num" key={h}>{h}</th>)}</tr></thead><tbody>{[...months].reverse().map((m) => <tr key={m.month}><td>{monthName(m.month)}</td>{["sales", "parts", "salaries", "expenses", "profit"].map((k) => <td className="num" key={k}>{k === "profit" ? <strong>{money(m[k])}</strong> : money(m[k])}</td>)}</tr>)}</tbody></table></div></section></>;
}
export function ServiceDue() {
  const { data } = useAdminData(), limit = workshopNow(Date.now() + 14 * 864e5).slice(0, 10), seen = new Set();
  // Only the latest invoice of each vehicle counts.
  const rows = [...data.invoices].sort((a, b) => b.body.date.localeCompare(a.body.date)).filter((i) => { const k = i.body.car?.plate; if (!k || seen.has(k)) return false; seen.add(k); return i.body.nextDate && i.body.nextDate <= limit; });
  if (!rows.length) return null;
  return <section className="ecc-ad-panel"><div className="ecc-ad-panel-head"><div><h2>Service due <span className="ecc-ad-total">{rows.length}</span></h2><p>Vehicles that need their next service within 14 days.</p></div></div><div className="ecc-ad-table-wrap"><table className="ecc-ad-table"><tbody>{rows.map((i) => { const c = data.customers.find((x) => x.profile.email === i.email); const phone = (c?.profile.phone || "").replace(/\D/g, "").replace(/^0/, "92"); return <tr key={i.id}><td><strong>{i.body.car.plate}</strong><small>{i.body.car.model}</small></td><td>{c?.profile.name}<small>{c?.profile.phone}</small></td><td>{day(i.body.nextDate)}</td><td>{phone.length >= 11 && <a className="ecc-ad-btn small" target="_blank" rel="noreferrer" href={"https://wa.me/" + phone + "?text=" + encodeURIComponent("Exotic Car Care: your " + i.body.car.model + " (" + i.body.car.plate + ") is due for service on " + day(i.body.nextDate) + ".")}>WhatsApp</a>}</td></tr>; })}</tbody></table></div></section>;
}

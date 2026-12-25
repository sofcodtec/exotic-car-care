// Money rules shared by the screens and the API. All amounts are whole rupees.
export const methods = ["Cash", "Bank transfer", "JazzCash", "Easypaisa", "Card"];
export const subtotal = (b) => b.lines.reduce((n, l) => n + l.qty * l.price, 0);
// Parts that the customer brought are listed with their price and taken off again.
export const clientParts = (b) => b.lines.reduce((n, l) => n + (l.from === "client" ? l.qty * l.price : 0), 0);
export const total = (b) => subtotal(b) - clientParts(b) - (b.discount || 0);
export const paidOn = (b) => (b.payments || []).reduce((n, p) => n + p.amount, 0);
export const partsCost = (b) => b.lines.reduce((n, l) => n + (l.cost || 0) * l.qty, 0);
export const phoneKey = (phone) => String(phone || "").replace(/\D/g, "").slice(-10);
export const nextMonth = (m) => { const d = new Date(m + "-01T00:00Z"); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 7); };
export const lastMonths = (month, count) => {
  const list = [], d = new Date(month + "-01T00:00Z");
  for (let i = 0; i < count; i++) { list.unshift(d.toISOString().slice(0, 7)); d.setUTCMonth(d.getUTCMonth() - 1); }
  return list;
};
// Fixed salary in force for a month: the latest amount set for that month or before it.
export const rateFor = (rates, id, month) =>
  rates.filter((r) => r.employee_id === id && r.month <= month).sort((a, b) => b.month.localeCompare(a.month))[0]?.amount || 0;
export function salaryMonth({ rates, entries }, id, month) {
  const mine = entries.filter((e) => e.employee_id === id && e.month === month);
  const sum = (kind) => mine.filter((e) => e.kind === kind).reduce((n, e) => n + e.amount, 0);
  const row = { salary: rateFor(rates, id, month), bonus: sum("bonus"), deduction: sum("deduction"), advance: sum("advance"), paid: sum("paid"), entries: mine };
  row.earned = row.salary + row.bonus - row.deduction;
  row.due = row.earned - row.advance - row.paid;
  return row;
}
// Unpaid (or overpaid) amount carried in from all earlier months.
export function salaryBefore(data, id, month) {
  const first = [...data.rates, ...data.entries].filter((r) => r.employee_id === id).map((r) => r.month).sort()[0];
  let sum = 0;
  for (let m = first; m && m < month; m = nextMonth(m)) sum += salaryMonth(data, id, m).due;
  return sum;
}
export function profitMonth({ invoices, expenses, money }, month) {
  const list = invoices.filter((i) => i.body.date.startsWith(month)).map((i) => i.body);
  const people = [...new Set([...money.rates, ...money.entries].map((r) => r.employee_id))];
  const row = {
    month, sales: list.reduce((n, b) => n + total(b), 0), parts: list.reduce((n, b) => n + partsCost(b), 0),
    expenses: expenses.filter((r) => r.body.demo !== "true" && String(r.body.Date).startsWith(month)).reduce((n, r) => n + (Number(r.body["Amount (PKR)"]) || 0), 0),
    salaries: people.reduce((n, id) => n + salaryMonth(money, id, month).earned, 0),
    received: invoices.flatMap((i) => i.body.payments || []).filter((p) => p.date.startsWith(month)).reduce((n, p) => n + p.amount, 0),
  };
  row.costs = row.parts + row.expenses + row.salaries;
  row.profit = row.sales - row.costs;
  return row;
}

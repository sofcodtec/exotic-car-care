import React, { useState } from "react";
import Icon from "../shared/Icon";
const move = (month, n) => { const d = new Date(month + "-01T00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// One month at a time. Days before "min" cannot be chosen; bookings open one year ahead.
export default function Calendar({ value, min, onChange }) {
  const [month, setMonth] = useState((value || min).slice(0, 7));
  const first = new Date(month + "-01T00:00Z"), blank = (first.getUTCDay() + 6) % 7, count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const name = first.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className="bk-cal">
      <div className="bk-calhead"><button type="button" aria-label="Previous month" disabled={month <= min.slice(0, 7)} onClick={() => setMonth(move(month, -1))}><Icon name="arrow_back" /></button>
        <strong aria-live="polite">{name}</strong><button type="button" aria-label="Next month" disabled={month >= move(min.slice(0, 7), 12)} onClick={() => setMonth(move(month, 1))}><Icon name="arrow_forward" /></button></div>
      <div className="bk-week" aria-hidden="true">{week.map((d) => <span key={d}>{d}</span>)}</div>
      <div className="bk-month">
        {Array.from({ length: count }, (_, i) => {
          const date = month + "-" + String(i + 1).padStart(2, "0");
          return <button type="button" key={date} style={i ? undefined : { gridColumnStart: blank + 1 }} disabled={date < min} aria-pressed={date === value} aria-label={(i + 1) + " " + name + (date === min ? ", today" : "")} className={date === min ? "today" : undefined} onClick={() => onChange(date)}>{i + 1}</button>;
        })}
      </div>
    </div>
  );
}

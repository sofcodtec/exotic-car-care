import React, { useState } from "react";
// A list with an "Other" choice that opens a text box.
export default function PickOrType({ options, value, onChange, name, required, label, empty = "Choose", maxLength = 100 }) {
  const [text, setText] = useState(value || "");
  const [other, setOther] = useState(!!value && !options.includes(value));
  const change = (v) => { setText(v); onChange?.(v); };
  return (
    <>
      <select aria-label={label} required={required} value={other ? "\u0000" : text} onChange={(e) => { const custom = e.target.value === "\u0000"; setOther(custom); change(custom ? "" : e.target.value); }}>
        <option value="">{empty}</option>
        {options.map((o) => <option key={o}>{o}</option>)}
        <option value={"\u0000"}>Other (type it)</option>
      </select>
      {other && <input aria-label={label + " (other)"} placeholder="Type here" autoFocus required={required} maxLength={maxLength} value={text} onChange={(e) => change(e.target.value)} />}
      {name && <input type="hidden" name={name} value={text} />}
    </>
  );
}

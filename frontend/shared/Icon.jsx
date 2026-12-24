import React from "react";
import { extraIcons } from "./extraIcons";
// Icons that are not in icons.woff2 are drawn from extraIcons.js.
export default function Icon({ name, className = "" }) {
  return extraIcons[name]
    ? <span className={"material-symbols-outlined " + className} aria-hidden="true"><svg viewBox="0 -960 960 960" width="1em" height="1em" fill="currentColor" style={{ display: "block" }}><path d={extraIcons[name]} /></svg></span>
    : <span className={"material-symbols-outlined " + className} aria-hidden="true">{name}</span>;
}

import Records from "./Records";
import Editor from "./Editor";
import React, { useState } from "react";
import { api, defaults } from "../shared/api";

export default function Manage({ route, session, authenticate, logout }) {
  const [colors, set] = useState(session.theme || defaults),
    [note, msg] = useState("");
  const theme = route === "customize";
  async function save(value) {
    try {
      const theme = await api("theme", value);
      authenticate({ ...session, theme });
      set(theme);
      msg("Theme saved for the website, client portal and admin.");
    } catch (e) {
      msg(e.message);
    }
  }
  return (
    <div className="space-y-5 min-w-0">
        <div className="flex items-center gap-4 flex-wrap">
          <h1 className="text-3xl font-bold flex-1">
            {route === "records"
              ? "Workshop records"
              : theme
                ? "Customize"
                : route === "work"
                  ? "Portfolio"
                  : "Client inbox"}
          </h1>
          <a href="/">Website ↗</a>

        </div>
        <p role="status" className="my-5">
          {note}
        </p>
        {route !== "records" && (
          <Editor
            key={route}
            session={session}
            authenticate={authenticate}
            portfolio={route === "work"}
          />
        )}
        {theme ? (
          <div className="grid xl:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6">
              <h2 className="text-xl font-bold">Brand colors</h2>
              <p className="my-4">
                Applies to all three areas. Photos and status indicators keep
                their original colors.
              </p>
              {Object.entries({
                brand: "Accent & buttons",
                ink: "Text",
                surface: "Background",
              }).map(([k, v]) => (
                <label
                  key={k}
                  className="flex items-center py-4 border-b gap-4"
                >
                  <span className="flex-1">{v}</span>
                  {colors[k]}
                  <input
                    type="color"
                    value={colors[k]}
                    onChange={(e) => {
                      set({ ...colors, [k]: e.target.value });
                      msg("");
                    }}
                  />
                </label>
              ))}
              <div className="flex gap-5 mt-6">
                <button
                  className="bg-light-primary text-light-on-primary px-5 py-3 rounded"
                  onClick={() => save(colors)}
                >
                  Save theme
                </button>
                <button onClick={() => save(defaults)}>Restore defaults</button>
              </div>
            </div>
            <div
              style={{ background: colors.surface, color: colors.ink }}
              className="rounded-xl border p-8"
            >
              <p>Live preview</p>
              <h2 className="text-4xl font-bold my-6">
                Expert Car Care
                <br />
                <span style={{ color: colors.brand }}>You Can Trust</span>
              </h2>
              <span
                style={{
                  background: colors.brand,
                  color: contrast(colors.brand),
                }}
                className="inline-block rounded-full px-6 py-3"
              >
                Book Appointment →
              </span>
            </div>
          </div>
        ) : route === "records" ? (
          <Records />
        ) : null}
    </div>
  );
}
export function contrast(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 155 ? "#111111" : "#ffffff";
}

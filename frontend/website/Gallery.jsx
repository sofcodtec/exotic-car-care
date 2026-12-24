import { isSample } from "../shared/samples.mjs";
import React, { useState } from "react";
import { Media } from "../shared/Media";
export default function Gallery({ work, home, serviceError }) {
  const [category, set] = useState("");
  const items = home
    ? work.slice(0, 3)
    : work.filter((w) => !category || w.category === category);
  return (
    <section className="af-wrap ecc-gallery">
      <div className="af-line">
        <h2>{home ? "Recent" : "Workshop"} <em>{home?"projects":"portfolio"}</em></h2>
        {home ? (
          <a href="#portfolio">View portfolio ↗</a>
        ) : (
          <select
            aria-label="Filter portfolio"
            value={category}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">All services</option>
            {[...new Set(work.map((w) => w.category).filter(Boolean))].map(
              (c) => (
                <option key={c}>{c}</option>
              ),
            )}
          </select>
        )}
      </div>
      {serviceError && <p role="status">Saved portfolio is unavailable. Showing the available site content.</p>}
      {!items.length && (
        <p>
          New workshop photos and videos will appear here.{" "}
          <a href="#services">Browse services ↗</a>
        </p>
      )}
      <div className="ecc-grid">
        {items.map((w, i) => (
          <article key={w.url + i}>
            <Media entry={w} />
            {isSample(w.url) && <span className="sample-tag">Sample</span>}
            <div>
              <sup>{w.category}</sup>
              <h3>{w.title}</h3>
              <p>{w.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}


import React, { useState } from "react";
export function Media({ entry }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <a className="af-btn" href={entry.url} download>
        Download original video
      </a>
    );
  return /\.(mp4|webm)$/.test(entry.url) ? (
    <video
      onError={() => setFailed(true)}
      src={entry.url}
      controls
      playsInline
      preload="metadata"
      aria-label={entry.title}
    />
  ) : (
    <img src={entry.url === "/images/services/mechanical.webp" ? "/images/exotic/engine-m.webp" : entry.url} loading="lazy" alt={entry.title} />
  );
}

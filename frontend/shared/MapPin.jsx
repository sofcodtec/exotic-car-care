import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { readPin } from "./schedule.mjs";
import "./map.css";

const pakistan = [30.4, 69.4];
const text = ([lat, lng]) => lat.toFixed(6) + "," + (((lng + 540) % 360) - 180).toFixed(6);
// A map with one pin. With onPick the customer places or drags the pin; without it the pin is fixed.
export default function MapPin({ pin, onPick, label = "Map" }) {
  const box = useRef(null), map = useRef(null), pick = useRef(onPick), [error, setError] = useState(""), [finding, setFinding] = useState(false), [ready, setReady] = useState(false);
  pick.current = onPick;
  useEffect(() => {
    let stopped = false;
    import("leaflet").then(({ default: L }) => {
      if (stopped) return;
      const at = readPin(pin), m = L.map(box.current, { scrollWheelZoom: !!onPick, center: at || pakistan, zoom: at ? 16 : 5 });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' }).addTo(m);
      if (onPick) m.on("click", (e) => { pick.current(text([e.latlng.lat, e.latlng.lng])); if (m.getZoom() < 16) m.setView(e.latlng, Math.min(16, m.getZoom() + 4)); });
      map.current = { L, m, marker: null };
      setReady(true);
    }).catch(() => setError("The map could not load. You can continue with the written address."));
    return () => { stopped = true; map.current?.m.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const { L, m, marker } = map.current, at = readPin(pin);
    if (!at) { marker?.remove(); map.current.marker = null; return; }
    if (marker) { marker.setLatLng(at); return; }
    const icon = L.divIcon({ className: "map-pin", iconSize: [34, 44], iconAnchor: [17, 43], html: '<svg viewBox="0 0 34 44" width="34" height="44"><path d="M17 1C8 1 1 8 1 17c0 11 16 26 16 26s16-15 16-26C33 8 26 1 17 1z" fill="#c62828" stroke="#fff" stroke-width="2"/><circle cx="17" cy="17" r="6" fill="#fff"/></svg>' });
    map.current.marker = L.marker(at, { icon, draggable: !!onPick, title: onPick ? "Drag to correct the place" : "Customer's place" }).addTo(m);
    map.current.marker.on("dragend", (e) => { const p = e.target.getLatLng(); pick.current(text([p.lat, p.lng])); });
  }, [ready, pin]);
  function find() {
    if (!navigator.geolocation) return setError("This device cannot share its location. Tap the map instead.");
    setFinding(true);
    setError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setFinding(false);
      pick.current(text([coords.latitude, coords.longitude]));
      map.current?.m.setView([coords.latitude, coords.longitude], 17);
    }, (e) => { setFinding(false); setError(e.code === 1 ? "Location is blocked in the browser. Allow it, or tap your place on the map." : "Your location was not found. Tap your place on the map."); }, { enableHighAccuracy: true, timeout: 15000 });
  }
  return (
    <div className="map-wrap">
      <div className="map-box" ref={box} role="region" aria-label={label} />
      {onPick && <div className="map-bar"><button type="button" onClick={find} disabled={finding}>{finding ? "Finding you…" : "Use my location"}</button>
        <span>{pin ? "Pin saved. Drag it if the place is not exact." : "Or tap your place on the map."}</span>{pin && <button type="button" onClick={() => onPick("")}>Remove pin</button>}</div>}
      {error && <p className="map-error" role="alert">{error}</p>}
    </div>
  );
}

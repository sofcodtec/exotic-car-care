// Small helpers for the client portal screens.
const photos = [["prado", "prado"], ["vigo", "vigo"], ["hilux", "vigo"], ["fortuner", "fortuner"], ["civic", "civic"], ["corolla", "corolla"], ["swift", "swift"]];
// The customer's own photo comes first, then a photo of the same model; other cars get a drawing.
export const carPhoto = ({ photo, model }) => { if (photo) return "/api/photo/" + photo; const hit = photos.find(([word]) => String(model).toLowerCase().includes(word)); return hit && "/images/exotic/" + hit[1] + "-m.webp"; };
export const clock = (t) => { const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " AM" : " PM"); };
export const longDay = (d) => new Date(d + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
export const km = (n) => Number(n || 0).toLocaleString("en-US") + " km";

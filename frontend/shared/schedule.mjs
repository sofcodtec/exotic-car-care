// Booking rules shared by the portal and the API.
// The workshop is open 24 hours, every day. These are the quick choices; the customer can also type a time.
export const dayParts = [["Night", 0], ["Morning", 6], ["Afternoon", 12], ["Evening", 18]].map(([name, from]) => [name, Array.from({ length: 6 }, (_, i) => String(from + i).padStart(2, "0") + ":00")]);
// Several services are stored in one readable field.
export const joinServices = (names) => names.join(" + ");
export const splitServices = (service) => String(service || "").split(" + ").filter(Boolean);
export const customOnly = "Other problem";
// Pakistan time (UTC+5, no daylight saving), whatever the clock of the device or server.
export const workshopNow = (at = Date.now()) => new Date(at + 5 * 3600000).toISOString().slice(0, 16);
export const slotOpen = (date, time) => date + "T" + time > workshopNow();
export const firstDay = () => workshopNow().slice(0, 10);
export const validSlot = (date, time) =>
  /^\d{4}-\d\d-\d\d$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time) && slotOpen(date, time);
export const plateKey = (plate) => String(plate || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const stages = ["Received", "Inspection", "Waiting approval", "Approved", "In progress", "Ready"];
export const itemsTotal = (items = [], status = "approved") =>
  items.filter((i) => i.status === status && i.from !== "client").reduce((sum, i) => sum + i.price * (i.qty || 1), 0);
// A map pin is stored as "latitude,longitude".
export const readPin = (pin) => {
  if (!/^-?\d{1,2}(\.\d{1,6})?,-?\d{1,3}(\.\d{1,6})?$/.test(pin || "")) return null;
  const [lat, lng] = pin.split(",").map(Number);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
};
export const directions = (pin) => "https://www.google.com/maps/dir/?api=1&destination=" + readPin(pin).join(",");

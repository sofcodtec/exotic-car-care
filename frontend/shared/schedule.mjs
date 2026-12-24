// Booking rules shared by the portal and the API.
export const slots = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
// Several services are stored in one readable field.
export const joinServices = (names) => names.join(" + ");
export const splitServices = (service) => String(service || "").split(" + ").filter(Boolean);
export const customOnly = "Other problem";
// Pakistan time (UTC+5, no daylight saving), whatever the clock of the device or server.
export const workshopNow = (at = Date.now()) => new Date(at + 5 * 3600000).toISOString().slice(0, 16);
export const slotOpen = (date, time) => date + "T" + time > workshopNow();
export const firstDay = () => {
  const today = workshopNow().slice(0, 10);
  return slots.some((time) => slotOpen(today, time)) ? today : workshopNow(Date.now() + 86400000).slice(0, 10);
};
export const validSlot = (date, time) =>
  /^\d{4}-\d\d-\d\d$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date &&
  slots.includes(time) && slotOpen(date, time);
export const plateKey = (plate) => String(plate || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const stages = ["Received", "Inspection", "Waiting approval", "Approved", "In progress", "Ready"];
export const itemsTotal = (items = [], status = "approved") =>
  items.filter((i) => i.status === status).reduce((sum, i) => sum + i.price, 0);

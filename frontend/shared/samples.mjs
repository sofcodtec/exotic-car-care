// Portfolio entries that the site starts with: real photos of our workshop.
const photos = [
  ["bay", "Service bay", "Workshop", "Our indoor bay with interlocking floor and full LED lighting."],
  ["mechanic", "Honda City under inspection", "Mechanical", "Cowl and covers removed to reach the engine bay for a check."],
  ["tools", "Detailing station", "Detailing", "Polishers, sprayers and car care products, kept ready on one shelf."],
  ["alto-side", "Suzuki Alto on the jack", "Mechanical", "Front side lifted to work under the car."],
  ["engine", "Honda i-VTEC engine bay", "Maintenance", "Engine, battery and fluids open for a routine check."],
  ["entrance", "Workshop entrance", "Workshop", "Where you bring your car, with a ramp into the bay."],
];
export const samples = photos.map(([image, title, category, description]) => ({ url: "/images/workshop/" + image + ".webp", title, category, description, visible: true }));
// The first version of the site used stock pictures. A saved portfolio may still list them.
const old = (url) => /^\/images\/services\/[a-z-]+\.webp$/.test(url);
export const isSample = (url) => old(url) || samples.some((s) => s.url === url);
export const currentWork = (work) => {
  const own = work.filter((w) => !old(w.url));
  return own.length === work.length ? work : [...own, ...samples.filter((s) => !own.some((w) => w.url === s.url))];
};

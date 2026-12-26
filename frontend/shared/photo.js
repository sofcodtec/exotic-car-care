// Real photos of our workshop: a small file for phones and a larger one for desktop screens.
export const photo = (name) => ({
  src: "/images/workshop/" + name + ".webp",
  srcSet: "/images/workshop/" + name + "-m.webp 640w, /images/workshop/" + name + ".webp 1080w",
  sizes: "(max-width: 800px) 75vw, 60vw",
});
export const preloadPhoto = (name) => {
  const image = new Image(), { src, srcSet, sizes } = photo(name);
  image.sizes = sizes;
  image.srcset = srcSet;
  image.src = src;
};
// One photo for each service card, in the order of the service list.
const workshopCards = ["mechanic", "engine", "tools", "wheels", "alto-engine", "paint", "alto-rear", "battery", "engine"];
const homeCards = ["alto-engine", "tools", "battery", "engine", "alto-wheel"];
export const serviceCard = (s) => s.heroImage || "/images/workshop/" + ((s.home ? homeCards : workshopCards)[s.image] || "bay") + "-m.webp";

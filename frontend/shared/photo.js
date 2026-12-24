// Workshop photos: a small file for phones and a larger one for desktop screens.
export const photo = (name) => ({
  src: "/images/exotic/" + name + ".webp",
  srcSet: "/images/exotic/" + name + "-m.webp 960w, /images/exotic/" + name + ".webp 1600w",
  sizes: "(max-width: 800px) 75vw, 60vw",
});
export const preloadPhoto = (name) => {
  const image = new Image(), { src, srcSet, sizes } = photo(name);
  image.sizes = sizes;
  image.srcset = srcSet;
  image.src = src;
};

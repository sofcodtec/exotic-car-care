// Reduces a phone photo to about 150 KB before upload. Returns JPEG data in base64.
export async function shrink(file) {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw Error("This photo could not be read. Try a JPG or PNG photo."); });
  const canvas = document.createElement("canvas");
  for (const [size, quality] of [[1280, 0.7], [1100, 0.6], [900, 0.5], [700, 0.45]]) {
    const scale = Math.min(1, size / Math.max(picture.width, picture.height));
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", quality).split(",")[1];
    if (data.length < 235000) return data;
  }
  throw Error("This photo is too large.");
}

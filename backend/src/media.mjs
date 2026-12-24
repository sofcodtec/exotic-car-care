import { isSample } from "./samples.mjs";

import { randomUUID } from "node:crypto";

const types = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};
export const mediaPattern =
  /^\/api\/media\/[a-f0-9-]{36}\.(png|jpg|webp|mp4|webm)$/;
export async function upload(req, db, send, fail) {
  const mime = req.headers["content-type"];
  if (!Object.hasOwn(types, mime))
    return fail("Choose a JPEG, PNG, WebP, MP4 or WebM file.");
  const chunks = [];
  if (Buffer.isBuffer(req.body)) chunks.push(req.body);
  let size = chunks[0]?.length || 0;
  if (!chunks.length)
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 4 * 1024 * 1024)
        return fail("Maximum upload size is 50 MB.", 413);
      chunks.push(chunk);
    }
  const data = Buffer.concat(chunks);
  const magic = data.subarray(0, 12).toString("hex");
  const signatures = {
    png: /^89504e470d0a1a0a/,
    jpg: /^ffd8ff/,
    webp: /^52494646.{8}57454250/,
    mp4: /^.{8}66747970/,
    webm: /^1a45dfa3/,
  };
  const ext = types[mime];
  if (!req.headers["x-upload-name"] && !signatures[ext].test(magic))
    return fail("The file content does not match its type.");

  const previous = req.headers["x-upload-name"];
  const name = previous || randomUUID() + "." + ext;
  const ready = req.headers["x-more"] !== "1";
  if (
    !mediaPattern.test("/api/media/" + name) ||
    !name.endsWith("." + ext) ||
    !data.length
  )
    return fail("Invalid upload");
  if (previous) {
    const row = await db.one(
      "UPDATE media SET bytes=bytes || $1::bytea,ready=$2 WHERE name=$3 AND NOT ready AND octet_length(bytes)=$4 AND octet_length(bytes)+octet_length($1::bytea)<=52428800 RETURNING name",
      data,
      ready,
      name,
      Number(req.headers["x-offset"]),
    );
    if (!row) return fail("Invalid upload position", 409);
  } else {
    await db.all(
      "DELETE FROM media WHERE NOT ready AND created<now()-interval '1 day'",
    );
    await db.all(
      "INSERT INTO media(name,bytes,ready) VALUES($1,$2,$3)",
      name,
      data,
      ready,
    );
  }
  send({ name, url: "/api/media/" + name });
}
export async function serve(req, res, path, db, fail) {
  const name = path.split("/").at(-1);
  const size = (
    await db.one(
      "SELECT octet_length(bytes) AS size FROM media WHERE name=$1 AND ready",
      name,
    )
  )?.size;
  if (!size) return fail("Media unavailable", 404);
  const match = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const start = match ? Number(match[1]) : 0,
    end = Math.min(
      match ? start + 3000000 - 1 : size - 1,
      size - 1,
      Number(match?.[2] || size - 1),
    );
  if (start > end) return fail("Invalid range", 416);
  res.setHeader(
    "Content-Type",
    Object.keys(types).find((k) => path.endsWith("." + types[k])),
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Length", end - start + 1);
  if (match) {
    res.statusCode = 206;
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
  }

  if (req.method === "HEAD") return res.end();
  for (let pos = start; pos <= end; pos += 1000000) {
    const { chunk } = await db.one(
      "SELECT substring(bytes from $1::int for $2::int) AS chunk FROM media WHERE name=$3",
      pos + 1,
      Math.min(1000000, end - pos + 1),
      name,
    );
    res.write(Buffer.from(chunk));
  }
  res.end();
}
export function validSite(s) {
  const text = (v) => typeof v === "string" && v.length <= 3000;
  const filled = (v) => text(v) && v.trim();
  const imageUrl = v => v === undefined || v === "" || (typeof v === "string" && /^\/api\/media\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(v));
  const slug = v => v.slug || String(v.name || "").normalize("NFKC").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  return (
    s &&
    ["phone", "address", "hours", "email"].every((k) => filled(s[k])) &&
    /^\S+@\S+\.\S+$/.test(s.email) &&
    /^[+\d ()-]+$/.test(s.phone) &&
    text(s.announcement) &&
    text(s.whatsapp) &&
    Array.isArray(s.services) &&
    s.services.some((v) => v.enabled) &&
    s.services.every(
      (v) =>
        filled(v.name) &&
        text(v.description) &&
        typeof v.enabled === "boolean" &&
        typeof v.home === "boolean" &&
        Number.isInteger(v.image) &&
        /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug(v)) &&
        slug(v).length <= 200 &&
        ["tagline","detailDescription","included","process","duration","price"].every(k => v[k] === undefined || text(v[k])) &&
        [v.heroImage, v.detailImage].every(imageUrl),
    ) &&
    new Set(s.services.map(slug)).size === s.services.length &&
    Array.isArray(s.plans) &&
    s.plans.length === 3 &&
    s.plans.every(
      (p) =>
        Array.isArray(p) &&
        p.length >= 3 &&
        p.every(filled) &&
        /^[\d,]+$/.test(p[1]),
    ) &&
    Array.isArray(s.reviews) &&
    s.reviews.every((v) => filled(v.name) && filled(v.text)) &&
    Array.isArray(s.work) &&
    s.work.every(
      (v) =>
        filled(v.title) &&
        text(v.description) &&
        text(v.category) &&
        typeof v.visible === "boolean" &&
        text(v.url) &&
        (mediaPattern.test(v.url) || isSample(v.url)),
    )
  );
}

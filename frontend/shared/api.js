import { sampleReviews } from "./catalog";
export const adminArea = /^\/admin\/?$/.test(location.pathname);
export const defaults = { brand: "#e1b34d", ink: "#101012", surface: "#f7f6f3" };
let activeStore = "";
export async function request(path, options = {}, timeout = 8000) {
  let response, data;
  try {
    response = await fetch(path, { ...options, headers: { ...(options.headers || {}), ...(adminArea && activeStore ? {"X-Store-ID":activeStore}: {}) }, credentials: "same-origin", signal: AbortSignal.timeout(timeout) });
    data = await response.json();
  } catch {
    const error = ["localhost","127.0.0.1"].includes(location.hostname)
      ? "Local API is unavailable. Start the backend and try again."
      : "The service is temporarily unavailable. Please try again shortly.";
    window.dispatchEvent(new CustomEvent("ecc-api-unavailable", { detail: error }));
    throw Error(error);
  }
  if (!response.ok) {
    const error = data.error || "Could not complete this request.";
    if (response.status >= 500)
      window.dispatchEvent(new CustomEvent("ecc-api-unavailable", { detail: error }));
    throw Object.assign(Error(error), { code: data.code });
  }
  return data;
}
export async function api(path, body) {
  const data = await request((adminArea ? "/api/admin/" : "/api/") + path, body ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  } : {}, path === "forgot-password" ? 22000 : 8000);
  if (adminArea && ["session","login","switch-store","logout"].includes(path)) activeStore = data.admin ? data.storeId : "";
  if (data.site && !data.site.reviewSamplesAdded) {
    data.site.reviews = [...sampleReviews, ...data.site.reviews];
    data.site.reviewSamplesAdded = true;
  }
  return data;
}

// Small helpers shared by every API route.

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const API_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function json(data, status = 200, extraHeaders = {}) {
  const headers = new Headers(API_HEADERS);
  for (const [k, v] of Object.entries(extraHeaders)) {
    if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
    else headers.set(k, v);
  }
  return new Response(JSON.stringify(data), { status, headers });
}

// Reads a JSON object body, refusing anything that is not JSON or is too large.
// Requiring application/json also blocks simple cross-site form posts.
export async function readJson(request, maxBytes = 64 * 1024) {
  const type = (request.headers.get("content-type") || "").toLowerCase();
  if (!type.startsWith("application/json")) throw new HttpError(415, "Please send JSON.");
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, "That is too long. Please shorten it.");
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new HttpError(400, "Could not read that request.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Could not read that request.");
  }
  return value;
}

// Trims and length-checks a text field.
export function text(value, name, { min = 0, max = 1000 } = {}) {
  const s = typeof value === "string" ? value.trim() : "";
  if (s.length < min) throw new HttpError(400, min <= 1 ? `Please fill in ${name}.` : `${name} must be at least ${min} characters.`);
  if (s.length > max) throw new HttpError(400, `${name} must be ${max} characters or fewer.`);
  return s;
}

export function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

export function nowSec() {
  return Math.floor(Date.now() / 1000);
}

export function newId(prefix) {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return prefix + "_" + [...bytes].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 14);
}

export function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") || "local";
}

// Blocks cross-site requests that change data. The session cookie is also
// SameSite=Strict, so this is a second lock on the same door.
export function checkOrigin(request) {
  if (request.method === "GET" || request.method === "HEAD") return;
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    throw new HttpError(403, "Request blocked: it came from another website.");
  }
}

export function parseCookies(request) {
  const out = {};
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

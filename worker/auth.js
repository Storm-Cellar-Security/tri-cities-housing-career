// Accounts and sign-in for both regular users and the Via-Protege team.
//
// How passwords are protected:
// - We never store a password. We store a PBKDF2-SHA256 hash with a random
//   per-user salt and 100,000 rounds (the most Cloudflare Workers allows).
// - Sign-in tokens live in an HttpOnly, Secure, SameSite=Strict cookie that
//   page scripts cannot read. The database keeps only a SHA-256 of each token.
// - Five wrong passwords lock the account for 15 minutes, and every IP address
//   has its own attempt limit.

import { HttpError, json, readJson, text, nowSec, newId, clientIp, parseCookies } from "./http.js";
import { hit } from "./ratelimit.js";
import { sendMail, appUrl } from "./mail.js";

const ITERATIONS = 100_000;
const COOKIE = "__Host-tc_session";
const USER_SESSION_SEC = 14 * 24 * 3600;
const STAFF_SESSION_SEC = 12 * 3600;
const LOCK_AFTER = 5;
const LOCK_SEC = 15 * 60;
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

const enc = new TextEncoder();

function toB64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
function fromB64(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function toB64Url(bytes) {
  return toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function randomBytes(n) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return a;
}
export function randomToken() {
  return toB64Url(randomBytes(32));
}
export async function sha256(s) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}
function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await pbkdf2(password, salt, ITERATIONS);
  return { pw_hash: toB64(hash), pw_salt: toB64(salt), pw_iter: ITERATIONS };
}
async function verifyPassword(password, user) {
  const hash = await pbkdf2(password, fromB64(user.pw_salt), user.pw_iter);
  return sameBytes(hash, fromB64(user.pw_hash));
}
// Used when the email is unknown, so a wrong email takes as long as a wrong password.
const DUMMY = { pw_salt: toB64(new Uint8Array(16)), pw_iter: ITERATIONS, pw_hash: toB64(new Uint8Array(32)) };

function cleanEmail(v) {
  const email = text(v, "your email", { min: 3, max: 254 }).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "That email address doesn't look right.");
  return email;
}
function cleanPassword(v, email) {
  const pw = typeof v === "string" ? v : "";
  if (pw.length < 10) throw new HttpError(400, "Use a password of at least 10 characters. A short phrase works well.");
  if (pw.length > 200) throw new HttpError(400, "That password is too long.");
  if (email && pw.toLowerCase().includes(email.split("@")[0])) {
    throw new HttpError(400, "Please don't use your email name inside your password.");
  }
  return pw;
}
function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

function sessionCookie(token, maxAge) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
const CLEAR_COOKIE = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

async function startSession(env, user) {
  const token = randomToken();
  const life = user.role === "staff" ? STAFF_SESSION_SEC : USER_SESSION_SEC;
  const now = nowSec();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND expires_at < ?").bind(user.id, now),
    env.DB.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
      .bind(await sha256(token), user.id, now, now + life),
  ]);
  return sessionCookie(token, life);
}

export async function audit(env, actorId, action, detail = "") {
  await env.DB.prepare("INSERT INTO audit_log (at, actor_id, action, detail) VALUES (?, ?, ?, ?)")
    .bind(nowSec(), actorId, action, detail.slice(0, 300))
    .run();
}

// Returns the signed-in user, or null.
export async function currentUser(request, env) {
  const token = parseCookies(request)[COOKIE];
  if (!token || token.length > 100) return null;
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  )
    .bind(await sha256(token), nowSec())
    .first();
  return row || null;
}
export async function requireUser(request, env) {
  const user = await currentUser(request, env);
  if (!user) throw new HttpError(401, "Please sign in first.");
  return user;
}
export async function requireStaff(request, env) {
  const user = await requireUser(request, env);
  if (user.role !== "staff") throw new HttpError(403, "This area is for the Via-Protege team.");
  return user;
}

async function register(request, env) {
  if (!(await hit(env.DB, "register:" + clientIp(request), 10, 3600))) {
    throw new HttpError(429, "Too many sign-ups from this connection. Please try again in an hour.");
  }
  const body = await readJson(request);
  const email = cleanEmail(body.email);
  const name = text(body.name, "your name", { max: 80 });
  const password = cleanPassword(body.password, email);
  // Hash first so a taken email takes as long as a new one, and answer with a
  // generic message that doesn't say whether the email is registered.
  const h = await hashPassword(password);
  const exists = await env.DB.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first();
  if (exists) {
    throw new HttpError(400, "We couldn't create an account with those details. If you already have one, try signing in or resetting your password.");
  }
  const user = { id: newId("u"), email, name, role: "user" };
  await env.DB.prepare(
    "INSERT INTO users (id, email, name, role, pw_hash, pw_salt, pw_iter, created_at) VALUES (?, ?, ?, 'user', ?, ?, ?, ?)"
  )
    .bind(user.id, email, name, h.pw_hash, h.pw_salt, h.pw_iter, nowSec())
    .run();
  await audit(env, user.id, "register");
  return json({ user: publicUser(user) }, 201, { "Set-Cookie": await startSession(env, user) });
}

async function login(request, env) {
  if (!(await hit(env.DB, "login:" + clientIp(request), 30, 900))) {
    throw new HttpError(429, "Too many sign-in attempts. Please wait 15 minutes.");
  }
  const body = await readJson(request);
  const email = cleanEmail(body.email);
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  const user = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  const wrong = new HttpError(401, "That email and password don't match. Check for typos and try again.");
  if (!user) {
    await verifyPassword(password, DUMMY);
    throw wrong;
  }
  const now = nowSec();
  if (user.locked_until > now) {
    throw new HttpError(429, "This account is paused for 15 minutes after too many tries. You can also reset your password.");
  }
  if (!(await verifyPassword(password, user))) {
    const fails = user.failed_logins + 1;
    const locked = fails >= LOCK_AFTER;
    await env.DB.prepare("UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?")
      .bind(locked ? 0 : fails, locked ? now + LOCK_SEC : 0, user.id)
      .run();
    if (locked) await audit(env, user.id, "lockout");
    throw wrong;
  }
  await env.DB.prepare("UPDATE users SET failed_logins = 0, locked_until = 0 WHERE id = ?").bind(user.id).run();
  await audit(env, user.id, "login", user.role);
  return json({ user: publicUser(user) }, 200, { "Set-Cookie": await startSession(env, user) });
}

async function logout(request, env) {
  const token = parseCookies(request)[COOKIE];
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return json({ ok: true }, 200, { "Set-Cookie": CLEAR_COOKIE });
}

async function me(request, env) {
  const user = await currentUser(request, env);
  return json({ user: user ? publicUser(user) : null });
}

async function forgot(request, env, ctx) {
  if (!(await hit(env.DB, "forgot:" + clientIp(request), 5, 3600))) {
    throw new HttpError(429, "Too many reset requests. Please try again in an hour.");
  }
  const body = await readJson(request);
  const email = cleanEmail(body.email);
  const user = await env.DB.prepare("SELECT id, email FROM users WHERE email = ?").bind(email).first();
  if (user) {
    const token = randomToken();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM password_resets WHERE user_id = ?").bind(user.id),
      env.DB.prepare("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
        .bind(await sha256(token), user.id, nowSec() + 30 * 60),
    ]);
    const link = `${appUrl(env, request)}/#reset=${token}`;
    ctx.waitUntil(
      sendMail(env, {
        to: user.email,
        subject: "Reset your Tri-Cities Assistant password",
        text:
          `Someone asked to reset the password for this account.\n\n` +
          `If it was you, open this link within 30 minutes:\n${link}\n\n` +
          `If it wasn't you, you can ignore this email. Your password has not changed.\n\n` +
          `— DOROTHY, for the Via-Protege team`,
      })
    );
  }
  // Same answer either way, so this form can't be used to test which emails have accounts.
  return json({ ok: true, message: "If that email has an account, a reset link is on its way. Check your inbox and spam folder." });
}

async function reset(request, env) {
  const body = await readJson(request);
  const token = typeof body.token === "string" ? body.token.slice(0, 100) : "";
  const row = await env.DB.prepare(
    "SELECT r.user_id, u.email FROM password_resets r JOIN users u ON u.id = r.user_id WHERE r.token_hash = ? AND r.expires_at > ?"
  )
    .bind(await sha256(token), nowSec())
    .first();
  if (!row) throw new HttpError(400, "This reset link has expired or was already used. Please request a new one.");
  const password = cleanPassword(body.password, row.email);
  const h = await hashPassword(password);
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ?, failed_logins = 0, locked_until = 0 WHERE id = ?")
      .bind(h.pw_hash, h.pw_salt, h.pw_iter, row.user_id),
    env.DB.prepare("DELETE FROM password_resets WHERE user_id = ?").bind(row.user_id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.user_id),
  ]);
  await audit(env, row.user_id, "password_reset");
  return json({ ok: true, message: "Password updated. Please sign in with your new password." });
}

// Users can delete their account and every ticket they wrote. Their data, their choice.
async function deleteAccount(request, env) {
  const user = await requireUser(request, env);
  const body = await readJson(request);
  const full = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(user.id).first();
  if (!(await verifyPassword(typeof body.password === "string" ? body.password : "", full))) {
    throw new HttpError(401, "That password isn't right.");
  }
  await env.DB.batch([
    env.DB.prepare("DELETE FROM ticket_messages WHERE ticket_id IN (SELECT id FROM tickets WHERE user_id = ?)").bind(user.id),
    env.DB.prepare("DELETE FROM tickets WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM password_resets WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM users WHERE id = ?").bind(user.id),
  ]);
  await audit(env, user.id, "account_deleted");
  return json({ ok: true }, 200, { "Set-Cookie": CLEAR_COOKIE });
}

export async function authRoutes(request, env, ctx, path) {
  const m = request.method;
  if (path === "/api/auth/register" && m === "POST") return register(request, env);
  if (path === "/api/auth/login" && m === "POST") return login(request, env);
  if (path === "/api/auth/logout" && m === "POST") return logout(request, env);
  if (path === "/api/auth/me" && m === "GET") return me(request, env);
  if (path === "/api/auth/forgot" && m === "POST") return forgot(request, env, ctx);
  if (path === "/api/auth/reset" && m === "POST") return reset(request, env);
  if (path === "/api/auth/account" && m === "DELETE") return deleteAccount(request, env);
  return null;
}

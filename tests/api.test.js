// End-to-end API checks against a running dev server:
//   npm run db:migrate:local && npm run dev   (in one terminal)
//   npm test                                 (in another)
// Set BASE to test another address.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";

const BASE = process.env.BASE || "http://127.0.0.1:8787";
const uniq = Date.now().toString(36);

// Sign-up and sign-in limits are per connection, and every test run comes from the same one.
// Clear the LOCAL counters first so repeated runs start fresh. (This never touches the live database.)
before(() => {
  if (!process.env.BASE) {
    execSync(`npx wrangler d1 execute tri-cities-assistant --local --command "DELETE FROM rate_limits"`, { stdio: "ignore" });
  }
});

function agent() {
  let cookie = "";
  return async function call(path, { method = "GET", body, headers = {} } = {}) {
    const res = await fetch(BASE + path, {
      method,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0].endsWith("=") ? "" : set.split(";")[0];
    let data = null;
    try { data = await res.json(); } catch {}
    return { status: res.status, data, setCookie: set };
  };
}

test("sign up, sign in, sign out", async () => {
  const a = agent();
  const email = `user-${uniq}@example.com`;
  let r = await a("/api/auth/register", { method: "POST", body: { email, name: "Test Person", password: "short" } });
  assert.equal(r.status, 400, "weak password refused");
  r = await a("/api/auth/register", { method: "POST", body: { email, name: "Test Person", password: "a long enough passphrase" } });
  assert.equal(r.status, 201);
  assert.match(r.setCookie, /HttpOnly/);
  assert.match(r.setCookie, /SameSite=Strict/);
  assert.match(r.setCookie, /Secure/);
  r = await a("/api/auth/me");
  assert.equal(r.data.user.email, email);
  assert.equal(r.data.user.role, "user");
  r = await a("/api/auth/register", { method: "POST", body: { email, name: "Again", password: "another long passphrase" } });
  assert.equal(r.status, 400, "duplicate refused");
  assert.doesNotMatch(r.data.error || "", /already exists/, "duplicate reply stays generic");
  await a("/api/auth/logout", { method: "POST", body: {} });
  r = await a("/api/auth/me");
  assert.equal(r.data.user, null);
  r = await a("/api/auth/login", { method: "POST", body: { email, password: "wrong password here" } });
  assert.equal(r.status, 401);
  r = await a("/api/auth/login", { method: "POST", body: { email, password: "a long enough passphrase" } });
  assert.equal(r.status, 200);
});

test("lockout after five wrong passwords", async () => {
  const a = agent();
  const email = `lock-${uniq}@example.com`;
  await a("/api/auth/register", { method: "POST", body: { email, name: "Lock", password: "correct horse battery" } });
  const b = agent();
  for (let i = 0; i < 5; i++) await b("/api/auth/login", { method: "POST", body: { email, password: "nope nope nope" } });
  const r = await b("/api/auth/login", { method: "POST", body: { email, password: "correct horse battery" } });
  assert.equal(r.status, 429, "locked even with the right password");
});

test("cross-site requests are blocked", async () => {
  const a = agent();
  const r = await a("/api/auth/login", { method: "POST", body: { email: "x@example.com", password: "whatever123" }, headers: { Origin: "https://evil.example" } });
  assert.equal(r.status, 403);
  const form = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "email=a" });
  assert.equal(form.status, 415);
});

test("tickets: owner and staff can see, strangers cannot; crisis is flagged", async () => {
  const owner = agent();
  const stranger = agent();
  const staff = agent();
  const staffEmail = `staff-${uniq}@example.com`;
  await owner("/api/auth/register", { method: "POST", body: { email: `owner-${uniq}@example.com`, name: "Owner", password: "owner passphrase 1" } });
  await stranger("/api/auth/register", { method: "POST", body: { email: `stranger-${uniq}@example.com`, name: "Stranger", password: "stranger passphrase" } });
  await staff("/api/auth/register", { method: "POST", body: { email: staffEmail, name: "Team", password: "team passphrase 99" } });

  let r = await owner("/api/tickets", { method: "POST", body: { subject: "Need help with deposit", category: "housing", message: "I got a notice and need rental help." } });
  assert.equal(r.status, 201);
  assert.equal(r.data.crisis, false);
  const id = r.data.ticket.id;

  r = await stranger(`/api/tickets/${id}`);
  assert.equal(r.status, 404, "stranger can't read it");
  r = await staff("/api/staff/tickets");
  assert.equal(r.status, 403, "regular user can't open team inbox");

  // Promote to staff the same way the deploy guide does, then sign in again.
  execSync(`npx wrangler d1 execute tri-cities-assistant --local --command "UPDATE users SET role='staff' WHERE email='${staffEmail}'"`, { stdio: "ignore" });
  r = await staff("/api/staff/tickets");
  assert.equal(r.status, 200);
  assert.ok(r.data.tickets.some((t) => t.id === id));

  r = await staff(`/api/tickets/${id}/messages`, { method: "POST", body: { message: "Hi! Call CAC at 509-545-4042.", status: "waiting_on_user" } });
  assert.equal(r.status, 200);
  r = await owner(`/api/tickets/${id}`);
  assert.equal(r.data.ticket.status, "waiting_on_user");
  assert.ok(r.data.messages.some((m) => m.author_role === "staff"));
  assert.equal(r.data.ticket.ai_summary, undefined, "AI notes stay team-only");

  r = await owner("/api/tickets", { method: "POST", body: { subject: "scared", category: "other", message: "I'm not safe at home tonight" } });
  assert.equal(r.data.crisis, true);
  r = await staff("/api/staff/tickets");
  assert.equal(r.data.tickets[0].urgency, "crisis", "crisis tickets sort first");
});

test("chat needs sign-in and answers without a key configured", async () => {
  const a = agent();
  let r = await a("/api/chat", { method: "POST", body: { messages: [{ role: "user", content: "hi" }] } });
  assert.equal(r.status, 401);
  await a("/api/auth/register", { method: "POST", body: { email: `chat-${uniq}@example.com`, name: "Chat", password: "chatty passphrase" } });
  r = await a("/api/chat", { method: "POST", body: { messages: [{ role: "user", content: "I want to kill myself" }] } });
  assert.equal(r.status, 200);
  assert.equal(r.data.crisis, true);
  assert.ok(r.data.reply.length > 0);
});

test("account deletion removes the account", async () => {
  const a = agent();
  const email = `del-${uniq}@example.com`;
  await a("/api/auth/register", { method: "POST", body: { email, name: "Del", password: "delete me please" } });
  let r = await a("/api/auth/account", { method: "DELETE", body: { password: "wrong password" } });
  assert.equal(r.status, 401);
  r = await a("/api/auth/account", { method: "DELETE", body: { password: "delete me please" } });
  assert.equal(r.status, 200);
  r = await agent()("/api/auth/login", { method: "POST", body: { email, password: "delete me please" } });
  assert.equal(r.status, 401);
});

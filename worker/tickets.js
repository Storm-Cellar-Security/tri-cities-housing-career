// Support tickets: users open them, DOROTHY triages them, the Via-Protege team answers.
//
// Privacy choice: alert emails carry no personal details, only the ticket
// number, category, urgency and a link. The details stay behind the team login.

import { HttpError, json, readJson, text, oneOf, nowSec, newId } from "./http.js";
import { requireUser, requireStaff, audit } from "./auth.js";
import { hit } from "./ratelimit.js";
import { looksLikeCrisis, triageTicket, CRISIS_TEXT } from "./dorothy.js";
import { sendMail, teamAddresses, appUrl } from "./mail.js";

const CATEGORIES = ["housing", "jobs", "resume", "documents", "account", "safety", "other"];
const STATUSES = ["open", "waiting_on_user", "resolved"];
const URGENCIES = ["low", "normal", "high", "crisis"];
const RANK = { low: 0, normal: 1, high: 2, crisis: 3 };

function shortId(id) {
  return id.slice(-6).toUpperCase();
}

function formatTranscript(value) {
  if (!Array.isArray(value) || value.length === 0) return "";
  const lines = value.slice(-20).map((m) => {
    const who = m?.role === "assistant" ? "DOROTHY" : "Me";
    const said = typeof m?.content === "string" ? m.content.trim().slice(0, 2000) : "";
    return said ? `${who}: ${said}` : "";
  });
  return lines.filter(Boolean).join("\n\n");
}

async function loadTicket(env, id, user) {
  const t = await env.DB.prepare("SELECT * FROM tickets WHERE id = ?").bind(String(id).slice(0, 40)).first();
  if (!t || (t.user_id !== user.id && user.role !== "staff")) throw new HttpError(404, "Ticket not found.");
  return t;
}

function forUser(t) {
  return { id: t.id, ref: shortId(t.id), subject: t.subject, category: t.category, status: t.status, created_at: t.created_at, updated_at: t.updated_at };
}
function forStaff(t) {
  return { ...forUser(t), urgency: t.urgency, ai_summary: t.ai_summary, ai_suggested_reply: t.ai_suggested_reply };
}

// Cloudflare cancels background work 30 seconds after the reply is sent, so the
// alert email must never wait on the AI for long. A possible crisis alerts the team
// at once. Other tickets wait up to 20 seconds for DOROTHY's sorting, then the
// email goes out either way.
const ALERT_WAIT_MS = 20_000;
const TIMED_OUT = Symbol("timed out");

function waitAtMost(promise, ms) {
  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(TIMED_OUT), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// The keyword screen can raise urgency; the AI can raise it too, but never lower a crisis.
function applyTriage(ticket, result) {
  let urgency = ticket.urgency;
  let category = ticket.category;
  if (result) {
    if (RANK[result.urgency] > RANK[urgency]) urgency = result.urgency;
    if (category === "other") category = result.category;
  }
  return { urgency, category };
}

async function saveTriage(env, ticket, result) {
  const { urgency, category } = applyTriage(ticket, result);
  await env.DB.prepare("UPDATE tickets SET ai_summary = ?, ai_suggested_reply = ?, urgency = ?, category = ? WHERE id = ?")
    .bind(result.summary.slice(0, 2000), result.suggested_reply.slice(0, 4000), urgency, category, ticket.id)
    .run();
}

async function sendAlert(env, request, ticket, result, stillSorting) {
  const { urgency, category } = applyTriage(ticket, result);
  const urgent = urgency === "crisis" || urgency === "high";
  const aiLine = result
    ? `DOROTHY has drafted a reply for you to review.\n`
    : stillSorting
      ? `DOROTHY is still sorting this one. Her summary and draft will show in the team inbox when ready.\n`
      : `No AI summary (DOROTHY not connected).\n`;
  await sendMail(env, {
    to: teamAddresses(env),
    subject: `${urgency === "crisis" ? "URGENT (possible crisis) " : urgent ? "URGENT " : ""}New ticket #${shortId(ticket.id)} · ${category}`,
    text:
      `A new support ticket is waiting.\n\n` +
      `Ticket: #${shortId(ticket.id)}\nCategory: ${category}\nUrgency: ${urgency}\n` +
      aiLine +
      `\nOpen the team inbox: ${appUrl(env, request)}/staff.html#${ticket.id}\n\n` +
      `Details are only shown after you sign in, to keep the person's information private.`,
  });
}

async function triageAndAlert(env, request, ticket, bodyText) {
  // triageTicket never throws; it returns null when the AI is unavailable.
  const triage = triageTicket(env, { subject: ticket.subject, category: ticket.category, body: bodyText });
  let result = null;
  let stillSorting = false;
  if (ticket.urgency === "crisis") {
    stillSorting = Boolean(env.ANTHROPIC_API_KEY);
  } else {
    const first = await waitAtMost(triage, ALERT_WAIT_MS);
    if (first === TIMED_OUT) stillSorting = true;
    else result = first;
  }
  if (result) await saveTriage(env, ticket, result);
  await sendAlert(env, request, ticket, result, stillSorting);
  if (result || !stillSorting) return;
  // DOROTHY was slow: save her summary and draft when they arrive. This may be cut
  // off at the 30-second limit, but the ticket and the alert are already safe.
  const late = await triage;
  if (late) await saveTriage(env, ticket, late);
}

async function createTicket(request, env, ctx) {
  const user = await requireUser(request, env);
  if (!(await hit(env.DB, `tickets:${user.id}`, 10, 86400))) {
    throw new HttpError(429, "You've opened a lot of tickets today. The team will get to them. You can add more details to an open ticket instead.");
  }
  const body = await readJson(request, 128 * 1024);
  const subject = text(body.subject, "a short subject", { min: 1, max: 120 });
  const message = text(body.message, "what you need help with", { min: 1, max: 5000 });
  const category = oneOf(body.category, CATEGORIES, "other");
  const transcript = body.includeChat ? formatTranscript(body.transcript) : "";
  const crisis = looksLikeCrisis(subject + "\n" + message + "\n" + transcript);
  const now = nowSec();
  const ticket = { id: newId("t"), user_id: user.id, subject, category, status: "open", urgency: crisis ? "crisis" : "normal", created_at: now, updated_at: now };

  const stmts = [
    env.DB.prepare("INSERT INTO tickets (id, user_id, subject, category, status, urgency, created_at, updated_at) VALUES (?, ?, ?, ?, 'open', ?, ?, ?)")
      .bind(ticket.id, user.id, subject, category, ticket.urgency, now, now),
    env.DB.prepare("INSERT INTO ticket_messages (id, ticket_id, author_role, author_id, body, created_at) VALUES (?, ?, 'user', ?, ?, ?)")
      .bind(newId("m"), ticket.id, user.id, message, now),
  ];
  if (transcript) {
    stmts.push(
      env.DB.prepare("INSERT INTO ticket_messages (id, ticket_id, author_role, author_id, body, created_at) VALUES (?, ?, 'user', ?, ?, ?)")
        .bind(newId("m"), ticket.id, user.id, "My chat with DOROTHY:\n\n" + transcript, now)
    );
  }
  stmts.push(
    env.DB.prepare("INSERT INTO ticket_messages (id, ticket_id, author_role, author_id, body, created_at) VALUES (?, ?, 'dorothy', NULL, ?, ?)")
      .bind(
        newId("m"),
        ticket.id,
        (crisis ? CRISIS_TEXT + "\n\n" : "") +
          "Thanks for reaching out. I've passed this to the Via-Protege team, and a person will reply here. You'll get an email when they do.",
        now + 1
      )
  );
  await env.DB.batch(stmts);
  await audit(env, user.id, "ticket_create", ticket.id);
  ctx.waitUntil(triageAndAlert(env, request, ticket, message + (transcript ? "\n\n" + transcript : "")));
  return json({ ticket: forUser(ticket), crisis }, 201);
}

async function listMine(request, env) {
  const user = await requireUser(request, env);
  const { results } = await env.DB.prepare("SELECT * FROM tickets WHERE user_id = ? ORDER BY updated_at DESC LIMIT 50").bind(user.id).all();
  return json({ tickets: results.map(forUser) });
}

async function getOne(request, env, id) {
  const user = await requireUser(request, env);
  const t = await loadTicket(env, id, user);
  const { results } = await env.DB.prepare(
    "SELECT id, author_role, body, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC"
  )
    .bind(t.id)
    .all();
  const isStaff = user.role === "staff";
  let owner;
  if (isStaff) {
    owner = await env.DB.prepare("SELECT name, email FROM users WHERE id = ?").bind(t.user_id).first();
    await audit(env, user.id, "ticket_view", t.id);
  }
  return json({ ticket: isStaff ? { ...forStaff(t), owner } : forUser(t), messages: results });
}

async function addMessage(request, env, ctx, id) {
  const user = await requireUser(request, env);
  const t = await loadTicket(env, id, user);
  const body = await readJson(request);
  const message = text(body.message, "a message", { min: 1, max: 5000 });
  const isStaff = user.role === "staff" && t.user_id !== user.id;
  const now = nowSec();
  let status = isStaff ? oneOf(body.status, STATUSES, "waiting_on_user") : "open";
  const crisis = !isStaff && looksLikeCrisis(message);
  const urgency = crisis ? "crisis" : t.urgency;
  await env.DB.batch([
    env.DB.prepare("INSERT INTO ticket_messages (id, ticket_id, author_role, author_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(newId("m"), t.id, isStaff ? "staff" : "user", user.id, message, now),
    env.DB.prepare("UPDATE tickets SET status = ?, urgency = ?, updated_at = ? WHERE id = ?").bind(status, urgency, now, t.id),
  ]);
  await audit(env, user.id, isStaff ? "staff_reply" : "user_reply", t.id);
  const link = appUrl(env, request);
  if (isStaff) {
    const owner = await env.DB.prepare("SELECT email FROM users WHERE id = ?").bind(t.user_id).first();
    if (owner) {
      ctx.waitUntil(
        sendMail(env, {
          to: owner.email,
          subject: `You have a reply from Via-Protege (ticket #${shortId(t.id)})`,
          text: `The Via-Protege team replied to your support ticket.\n\nSign in to read it: ${link}/#tickets\n\n— DOROTHY`,
        })
      );
    }
  } else {
    ctx.waitUntil(
      sendMail(env, {
        to: teamAddresses(env),
        subject: `${crisis ? "URGENT (possible crisis) " : ""}Reply on ticket #${shortId(t.id)}`,
        text: `The person on ticket #${shortId(t.id)} added a message.\n\nOpen: ${link}/staff.html#${t.id}`,
      })
    );
  }
  return json({ ok: true, status, crisis });
}

async function staffList(request, env) {
  await requireStaff(request, env);
  const url = new URL(request.url);
  const status = oneOf(url.searchParams.get("status"), [...STATUSES, "all"], "open");
  const where = status === "all" ? "" : "WHERE t.status = ?";
  const stmt = env.DB.prepare(
    `SELECT t.*, u.name AS owner_name, u.email AS owner_email FROM tickets t JOIN users u ON u.id = t.user_id ${where}
     ORDER BY CASE t.urgency WHEN 'crisis' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END, t.updated_at ASC
     LIMIT 200`
  );
  const { results } = await (status === "all" ? stmt : stmt.bind(status)).all();
  return json({
    tickets: results.map((t) => ({ ...forStaff(t), owner: { name: t.owner_name, email: t.owner_email } })),
  });
}

async function staffUpdate(request, env, id) {
  const staff = await requireStaff(request, env);
  const t = await loadTicket(env, id, staff);
  const body = await readJson(request);
  const status = oneOf(body.status, STATUSES, t.status);
  const urgency = oneOf(body.urgency, URGENCIES, t.urgency);
  await env.DB.prepare("UPDATE tickets SET status = ?, urgency = ?, updated_at = ? WHERE id = ?")
    .bind(status, urgency, nowSec(), t.id)
    .run();
  await audit(env, staff.id, "ticket_update", `${t.id} ${status} ${urgency}`);
  return json({ ok: true });
}

export async function ticketRoutes(request, env, ctx, path) {
  const m = request.method;
  if (path === "/api/tickets" && m === "POST") return createTicket(request, env, ctx);
  if (path === "/api/tickets" && m === "GET") return listMine(request, env);
  let match = path.match(/^\/api\/tickets\/([\w-]+)$/);
  if (match && m === "GET") return getOne(request, env, match[1]);
  match = path.match(/^\/api\/tickets\/([\w-]+)\/messages$/);
  if (match && m === "POST") return addMessage(request, env, ctx, match[1]);
  if (path === "/api/staff/tickets" && m === "GET") return staffList(request, env);
  match = path.match(/^\/api\/staff\/tickets\/([\w-]+)$/);
  if (match && m === "PATCH") return staffUpdate(request, env, match[1]);
  return null;
}

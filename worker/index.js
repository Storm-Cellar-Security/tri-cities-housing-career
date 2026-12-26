// Entry point. Static files come from ./public; anything under /api/ lands here.

import { HttpError, json, readJson, checkOrigin } from "./http.js";
import { authRoutes, requireUser } from "./auth.js";
import { ticketRoutes } from "./tickets.js";
import { chatReply, cleanChatMessages, looksLikeCrisis } from "./dorothy.js";
import { hit } from "./ratelimit.js";

async function chat(request, env) {
  const user = await requireUser(request, env);
  const body = await readJson(request, 160 * 1024);
  const messages = cleanChatMessages(body.messages);
  const crisis = looksLikeCrisis(messages[messages.length - 1].content);
  // Spending guards: a per-person daily cap and a whole-app daily cap.
  const perUser = Number(env.CHAT_DAILY_LIMIT_PER_USER || 40);
  const total = Number(env.CHAT_DAILY_LIMIT_TOTAL || 1500);
  if (!(await hit(env.DB, `chat:${user.id}`, perUser, 86400))) {
    return json({
      reply: "We've talked a lot today, and I need to rest until tomorrow. If you need a person, tap \"Ask the team\". For urgent help, dial 2-1-1.",
      crisis,
      limited: true,
    });
  }
  if (!(await hit(env.DB, "chat:all", total, 86400))) {
    return json({
      reply: "I'm getting a lot of questions today and have to pause until tomorrow. Tap \"Ask the team\" and a person will help. For urgent help, dial 2-1-1.",
      crisis,
      limited: true,
    });
  }
  try {
    const reply = await chatReply(env, messages);
    return json({ reply, crisis });
  } catch (err) {
    // Keep the crisis flag even when the AI call fails, so the app still shows
    // 911, 988 and the DV line. The keyword screen above doesn't need the AI.
    if (err instanceof HttpError) return json({ error: err.message, crisis }, err.status);
    throw err;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      checkOrigin(request);
      if (path === "/api/health") return json({ ok: true, dorothy: Boolean(env.ANTHROPIC_API_KEY) });
      if (path === "/api/chat" && request.method === "POST") return await chat(request, env);
      const res = (await authRoutes(request, env, ctx, path)) || (await ticketRoutes(request, env, ctx, path));
      if (res) return res;
      throw new HttpError(404, "Not found.");
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      console.error("unhandled", err?.stack || err);
      return json({ error: "Something went wrong on our side. Please try again." }, 500);
    }
  },
};

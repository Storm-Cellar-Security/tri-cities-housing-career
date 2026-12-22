/* DOROTHY chat widget: a drop-in "Ask DOROTHY" button and chat panel for any Storm Cellar Security app.
 *
 * Use:
 *   <link rel="stylesheet" href="storm-cellar-security.css">
 *   <script>
 *     window.DorothyConfig = {
 *       endpoint: "/api/chat",                 // POST { messages:[{role,content}] } -> { reply, crisis }
 *       avatar: "dorothy.svg",
 *       starters: ["Is my router safe?", "How do I spot a scam text?"],
 *       privacyNote: "What you type goes to our server and our AI provider so I can answer."
 *     };
 *   </script>
 *   <script src="dorothy-widget.js" defer></script>
 *
 * The server side is worker/dorothy.js in the Tri-Cities project: copy it and change the system prompt.
 * Everything shown on screen is escaped, so replies can't inject code into your page.
 */
(() => {
  const cfg = Object.assign({
    endpoint: "/api/chat",
    avatar: "dorothy.svg",
    title: "DOROTHY",
    subtitle: "Your Storm Cellar Security guardian · AI, not a person",
    greeting: "Hi! I'm DOROTHY. How can I help you stay safe today?",
    starters: ["How do I spot a scam?", "Is my home Wi-Fi secure?", "What should I do after a data breach?"],
    privacyNote: "What you type here leaves your device so I can answer. Please never share passwords, bank details or Social Security numbers.",
    crisis: [["📞 911 Emergency", "tel:911"], ["💬 988 Crisis Line", "tel:988"]]
  }, window.DorothyConfig || {});
  const KEY = "dorothy-widget-chat", CONSENT = "dorothy-widget-consent";
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const fmt = t => esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(\b\d{3}-\d{3}-\d{4}\b|\b911\b|\b988\b)/g, m => `<a href="tel:${m.replace(/\D/g, "")}">${m}</a>`).replace(/\n/g, "<br>");
  let chat = [];
  try { chat = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch {}
  let busy = false, crisis = false;

  const root = document.createElement("div");
  root.innerHTML = `
    <button class="fab" type="button" aria-label="Talk to ${esc(cfg.title)}"><img src="${esc(cfg.avatar)}" alt=""> Ask ${esc(cfg.title)}</button>
    <div class="sheet-backdrop"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(cfg.title)} chat" hidden>
      <div class="sheet-head"><img class="avatar sm" src="${esc(cfg.avatar)}" alt="">
        <div class="t"><b>${esc(cfg.title)}</b><span class="muted small">${esc(cfg.subtitle)}</span></div>
        <button class="icon-btn" type="button" data-close aria-label="Close">✕</button></div>
      <div class="sheet-body" aria-live="polite"></div>
      <div class="sheet-foot"></div>
    </section>`;
  document.body.appendChild(root);
  if (!document.querySelector(".nav")) root.querySelector(".fab").style.bottom = "calc(16px + env(safe-area-inset-bottom, 0px))";
  const fab = root.querySelector(".fab"), sheet = root.querySelector(".sheet"), back = root.querySelector(".sheet-backdrop");
  const body = root.querySelector(".sheet-body"), foot = root.querySelector(".sheet-foot");

  const bubble = (who, text) => who === "user"
    ? `<div class="msg me"><div class="b">${fmt(text)}</div></div>`
    : `<div class="msg them"><img class="avatar sm" src="${esc(cfg.avatar)}" alt=""><div class="b"><div class="who">${esc(cfg.title)}</div>${fmt(text)}</div></div>`;

  function draw() {
    if (!localStorage.getItem(CONSENT)) {
      body.innerHTML = bubble("bot", cfg.greeting + "\n\n" + cfg.privacyNote) +
        `<div style="padding-left:42px"><button class="btn" type="button" data-consent>I understand. Let's talk!</button></div>`;
      foot.innerHTML = "";
      body.querySelector("[data-consent]").onclick = () => { localStorage.setItem(CONSENT, "1"); draw(); };
      return;
    }
    body.innerHTML = (crisis ? `<div class="crisis" role="alert"><b>You matter, and help is available right now.</b><div class="row">${cfg.crisis.map(([l, h]) => `<a class="btn sm danger" href="${esc(h)}">${esc(l)}</a>`).join("")}</div></div>` : "") +
      bubble("bot", cfg.greeting) +
      (chat.length ? "" : `<div class="starters">${cfg.starters.map((q, i) => `<button class="chip pick" type="button" data-q="${i}">${esc(q)}</button>`).join("")}</div>`) +
      chat.map(m => bubble(m.role === "assistant" ? "bot" : "user", m.content)).join("") +
      (busy ? `<div class="msg them"><img class="avatar sm" src="${esc(cfg.avatar)}" alt=""><div class="b typing"><span></span><span></span><span></span></div></div>` : "");
    foot.innerHTML = `<textarea rows="1" maxlength="4000" placeholder="Type your question…" aria-label="Message"></textarea><button class="btn" type="button" aria-label="Send" ${busy ? "disabled" : ""}>➤</button>`;
    const input = foot.querySelector("textarea");
    foot.querySelector("button").onclick = () => send(input.value);
    input.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); } };
    body.querySelectorAll("[data-q]").forEach(b => b.onclick = () => send(cfg.starters[b.dataset.q]));
    body.scrollTop = body.scrollHeight;
  }
  async function send(text) {
    text = String(text || "").trim();
    if (!text || busy) return;
    chat.push({ role: "user", content: text.slice(0, 4000) });
    busy = true; draw();
    try {
      const res = await fetch(cfg.endpoint, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: chat.slice(-20) }) });
      const data = await res.json().catch(() => ({}));
      chat.push({ role: "assistant", content: res.ok ? data.reply : data.error || "Something went wrong. Please try again." });
      if (data.crisis) crisis = true;
    } catch { chat.push({ role: "assistant", content: "I can't connect right now. Please check your internet and try again." }); }
    busy = false;
    sessionStorage.setItem(KEY, JSON.stringify(chat.slice(-40)));
    draw();
  }
  function open() { sheet.hidden = false; requestAnimationFrame(() => { sheet.classList.add("open"); back.classList.add("open"); }); draw(); }
  function close() { sheet.classList.remove("open"); back.classList.remove("open"); setTimeout(() => { sheet.hidden = true; }, 320); fab.focus(); }
  fab.onclick = open;
  back.onclick = close;
  root.querySelector("[data-close]").onclick = close;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet.classList.contains("open")) close(); });
  window.Dorothy = { open, close };
})();

// Storm Cellar Security team inbox. Every value from the server is escaped before display.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const fmt = t => esc(t).replace(/\n/g, "<br>");
  const when = sec => new Date(sec * 1000).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const ago = sec => {
    const m = Math.round((Date.now() / 1000 - sec) / 60);
    return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
  };
  const URG = { crisis: ["CRISIS", "danger"], high: ["High", "hot"], normal: ["Normal", ""], low: ["Low", "ok"] };
  const STAT = { open: "Needs reply", waiting_on_user: "Waiting on person", resolved: "Resolved" };

  let me = null, filter = "open", list = [], current = null, timer = null;

  if (localStorage.getItem("tc-theme") === "dark" || (!localStorage.getItem("tc-theme") && matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }
  async function call(path, { method = "GET", body } = {}) {
    let res;
    try {
      res = await fetch("/api" + path, { method, credentials: "same-origin", headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
    } catch { throw new Error("You seem to be offline."); }
    let data = null;
    try { data = await res.json(); } catch {}
    if (res.status === 401 && path !== "/auth/login") { me = null; renderLogin("Your session ended. Please sign in again."); throw new Error("Signed out"); }
    if (!res.ok) throw new Error(data?.error || "Something went wrong.");
    return data;
  }

  function renderLogin(note = "") {
    clearInterval(timer);
    $("signOut").hidden = true;
    $("app").innerHTML = `
      <div class="card" style="max-width:420px;margin:30px auto">
        <div class="center"><img class="avatar" src="dorothy.svg" alt="" /></div>
        <h2 class="center">Team sign in</h2>
        <p class="muted center">For Storm Cellar Security team members only. Sessions end after 12 hours.</p>
        <form id="loginForm">
          <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="username" /></label>
          <label class="field"><span>Password</span><input type="password" name="password" required autocomplete="current-password" /></label>
          <button class="btn block" type="submit">Sign in</button>
        </form>
        <p class="small muted center" id="msg" role="alert">${esc(note)}</p>
      </div>`;
    $("loginForm").onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      $("msg").textContent = "One moment…";
      try {
        const data = await call("/auth/login", { method: "POST", body: f });
        if (data.user.role !== "staff") {
          await call("/auth/logout", { method: "POST", body: {} });
          return ($("msg").textContent = "This account isn't on the Storm Cellar Security team. Ask an admin to add you.");
        }
        me = data.user;
        start();
      } catch (err) { $("msg").textContent = err.message; }
    };
  }

  async function loadList() {
    try {
      const data = await call(`/staff/tickets?status=${filter}`);
      list = data.tickets;
      renderList();
    } catch (e) { if (me) toast(e.message); }
  }

  function renderShell() {
    $("signOut").hidden = false;
    $("app").innerHTML = `
      <div class="between" style="margin-bottom:10px">
        <div class="filters" style="margin:0">${[["open", "Needs reply"], ["waiting_on_user", "Waiting on person"], ["resolved", "Resolved"], ["all", "All"]]
          .map(([k, l]) => `<button type="button" data-f="${k}" class="${filter === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <span class="muted small">Signed in as ${esc(me.name || me.email)}</span>
      </div>
      <div class="staff-layout">
        <div id="list" class="list"><div class="empty">Loading…</div></div>
        <div id="detail" class="detail"><div class="card empty"><span class="em">📬</span>Pick a ticket to read it.</div></div>
      </div>`;
    document.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; renderShell(); loadList(); if (current) renderDetail(); });
  }

  function renderList() {
    const el = $("list");
    if (!el) return;
    el.innerHTML = list.length ? list.map(t => {
      const [u, cls] = URG[t.urgency] || URG.normal;
      return `<button type="button" class="item tcard ${current && current.ticket.id === t.id ? "sel" : ""}" data-id="${esc(t.id)}">
        <div class="between"><b>${esc(t.subject)}</b><span class="chip ${cls}">${u}</span></div>
        <div class="muted small">#${esc(t.ref)} · ${esc(t.category)} · ${esc(t.owner?.name || t.owner?.email || "")} · ${ago(t.updated_at)}</div>
        ${t.ai_summary ? `<div class="small" style="margin-top:6px">🛡️ ${esc(t.ai_summary)}</div>` : ""}
      </button>`;
    }).join("") : `<div class="card empty"><span class="em">🌤️</span>Nothing here. Nice work, team.</div>`;
    el.querySelectorAll("[data-id]").forEach(b => b.onclick = () => openTicket(b.dataset.id));
  }

  async function openTicket(id) {
    try {
      current = await call(`/tickets/${encodeURIComponent(id)}`);
      history.replaceState(null, "", "#" + id);
      renderDetail();
      renderList();
      if (matchMedia("(max-width: 979px)").matches) $("detail").scrollIntoView({ behavior: "smooth" });
    } catch (e) { toast(e.message); }
  }

  function renderDetail() {
    const { ticket: t, messages } = current;
    const [u, cls] = URG[t.urgency] || URG.normal;
    const hasStaffReply = messages.some(m => m.author_role === "staff");
    $("detail").innerHTML = `
      <div class="card">
        <div class="between"><h2>${esc(t.subject)}</h2><span class="chip ${cls}">${u}</span></div>
        <p class="muted small">#${esc(t.ref)} · ${esc(t.category)} · ${esc(STAT[t.status] || t.status)} · opened ${when(t.created_at)}<br>
          From <b>${esc(t.owner?.name || "")}</b> &lt;${esc(t.owner?.email || "")}&gt;</p>
        ${t.urgency === "crisis" ? `<div class="crisis"><b>Possible crisis.</b> Lead with safety: 911, 988 (call or text), DV line 509-582-9841. Follow your team's crisis procedure.</div>` : ""}
        ${t.ai_summary ? `<div class="tip"><b>🛡️ DOROTHY's summary</b>${fmt(t.ai_summary)}</div>` : ""}
        <div class="row">
          <label class="field" style="flex:1;margin:0"><span>Urgency</span>
            <select id="urg">${Object.keys(URG).map(k => `<option value="${k}" ${k === t.urgency ? "selected" : ""}>${URG[k][0]}</option>`).join("")}</select></label>
          <label class="field" style="flex:1;margin:0"><span>Status</span>
            <select id="stat">${Object.keys(STAT).map(k => `<option value="${k}" ${k === t.status ? "selected" : ""}>${STAT[k]}</option>`).join("")}</select></label>
        </div>
      </div>
      <div class="card">${messages.map(m => {
        const mine = m.author_role === "staff";
        const who = m.author_role === "user" ? (t.owner?.name || "Person") : m.author_role === "staff" ? "Storm Cellar Security team" : "DOROTHY (automatic)";
        return `<div class="msg ${mine ? "me" : m.author_role === "dorothy" ? "them" : "staff"}"><div class="b"><div class="who" ${mine ? 'style="color:inherit;opacity:.8"' : ""}>${esc(who)} · ${when(m.created_at)}</div>${fmt(m.body)}</div></div>`;
      }).join("")}</div>
      <div class="card">
        ${t.ai_suggested_reply && !hasStaffReply ? `<div class="draft-label">✍️ Drafted by DOROTHY. Read and edit before sending.</div>` : ""}
        <label class="field"><span>Your reply</span><textarea id="reply" rows="8" maxlength="5000">${esc(!hasStaffReply ? t.ai_suggested_reply : "")}</textarea></label>
        <div class="row">
          <button class="btn" type="button" id="sendWait">Send · wait for their answer</button>
          <button class="btn secondary" type="button" id="sendResolve">Send &amp; mark resolved</button>
        </div>
        <p class="small muted">The person gets an email saying there's a reply. The email doesn't include your message, for their privacy.</p>
      </div>`;
    const save = async () => {
      try {
        await call(`/staff/tickets/${t.id}`, { method: "PATCH", body: { urgency: $("urg").value, status: $("stat").value } });
        toast("Updated ✓"); loadList(); openTicket(t.id);
      } catch (e) { toast(e.message); }
    };
    $("urg").onchange = save;
    $("stat").onchange = save;
    const send = status => async () => {
      const message = $("reply").value.trim();
      if (!message) return toast("Write a reply first");
      try {
        await call(`/tickets/${t.id}/messages`, { method: "POST", body: { message, status } });
        toast("Reply sent ✓"); loadList(); openTicket(t.id);
      } catch (e) { toast(e.message); }
    };
    $("sendWait").onclick = send("waiting_on_user");
    $("sendResolve").onclick = send("resolved");
  }

  function start() {
    renderShell();
    loadList();
    const id = location.hash.slice(1);
    if (/^[\w-]{1,40}$/.test(id)) openTicket(id);
    clearInterval(timer);
    timer = setInterval(loadList, 60_000);
  }

  $("signOut").onclick = async () => {
    try { await call("/auth/logout", { method: "POST", body: {} }); } catch {}
    me = null; current = null; renderLogin("Signed out.");
  };

  (async () => {
    try {
      const data = await call("/auth/me");
      me = data.user;
    } catch { me = null; }
    if (me && me.role === "staff") start();
    else renderLogin(me ? "This account isn't on the Storm Cellar Security team." : "");
  })();
})();

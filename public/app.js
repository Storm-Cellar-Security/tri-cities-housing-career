/* Tri-Cities Housing & Career Assistant, with DOROTHY by Via-Protege. */
(() => {
"use strict";
/* ========== Seed data (public directory info — verify before relying) ========== */
  const HOUSING = [
    { id: "kha", name: "Kennewick Housing Authority", city: "Kennewick", type: "Housing Authority",
      phone: "509-586-8576", address: "1915 W 4th Place, Kennewick, WA 99336",
      website: "https://kennewickha.org/", email: "info@kennewickha.org",
      hours: "Mon–Wed 9:30–12 & 12:30–5:30; Thu 9:30–12; closed Fri",
      about: "Public housing & Housing Choice Vouchers for Kennewick, Richland, and Benton County. Call to confirm waitlist status.",
      priority: "high" },
    { id: "hacpfc", name: "Housing Authority of Pasco & Franklin County", city: "Pasco", type: "Housing Authority",
      phone: "509-547-3581", address: "2505 W Lewis St, Pasco, WA 99301",
      website: "https://hacpfc.org/", email: "info@hacpfc.org",
      hours: "Mon–Thu 10–5 (closed 12–12:30); closed Fri",
      about: "Public housing, HCV, and affordable apartments in Franklin County / Pasco area. Waitlists open/close periodically.",
      priority: "high" },
    { id: "cac", name: "Community Action Connections (Home Base / Coordinated Entry)", city: "Pasco", type: "Coordinated Entry",
      phone: "509-545-4042", address: "720 W Court St (upstairs), Pasco, WA 99301",
      website: "https://www.bfcac.org/", email: "info@bfcac.org",
      hours: "Mon–Fri 8–11:30 & 1–4 / 4:30",
      about: "Front door for many homeless & housing crisis services in Benton & Franklin Counties. Rental help, prevention, referrals. Call for current intake status.",
      priority: "high" },
    { id: "hrc", name: "Housing Resource Center (screenings)", city: "Kennewick", type: "Coordinated Entry",
      phone: "509-737-3946", address: "7404 W Hood Pl, Suite 201, Kennewick, WA (BFHD)",
      website: "https://www.bfcac.org/",
      hours: "Call to confirm screening times",
      about: "Walk-in / scheduled housing screenings linked to coordinated entry. Bring ID and any income or eviction paperwork if available.",
      priority: "high" },
    { id: "ugm", name: "Tri-City Union Gospel Mission", city: "Pasco", type: "Shelter",
      phone: "509-547-2112", address: "Tri-Cities (men / women / family programs — confirm site)",
      website: "https://www.uniongospelmission.org/",
      hours: "Emergency shelter; check-in times vary — call first",
      about: "Emergency shelter and recovery programs. Separate programs for men, women, and families. Call for bed availability and check-in rules.",
      priority: "high" },
    { id: "dvs", name: "Domestic Violence Services of Benton & Franklin Counties", city: "Tri-Cities", type: "Safety",
      phone: "509-582-9841", address: "Confidential",
      website: "https://www.dvsbf.org/",
      hours: "24/7 crisis line",
      about: "Crisis line, advocacy, and housing support for survivors. If you are in danger, call 911 first.",
      priority: "high" },
    { id: "salvation", name: "The Salvation Army — Tri-Cities", city: "Pasco", type: "Assistance",
      phone: "509-547-8384", address: "Tri-Cities service area",
      website: "https://www.salvationarmy.org/",
      hours: "Call for program hours",
      about: "Emergency assistance, seasonal help, and referrals. Availability varies by funding.",
      priority: "med" },
    { id: "habitat", name: "Habitat for Humanity Tri-Cities", city: "Kennewick", type: "Homeownership",
      phone: "509-586-1234", address: "Tri-Cities",
      website: "https://www.habitat-tcp.org/",
      hours: "Business hours — call",
      about: "Affordable homeownership pathway for income-eligible families. Application cycles and sweat-equity requirements apply.",
      priority: "med" },
    { id: "worksource-h", name: "WorkSource Columbia Basin (housing-adjacent supports)", city: "Kennewick", type: "Support",
      phone: "509-734-5900", address: "Kennewick / regional",
      website: "https://www.worksourcewa.com/",
      hours: "Typical business hours",
      about: "Employment services that often pair with stability goals. Not a housing authority; useful for income plans.",
      priority: "low" },
    { id: "211", name: "Washington 211", city: "Statewide", type: "Referral",
      phone: "211", address: "Phone / web",
      website: "https://wa211.org/",
      hours: "24/7",
      about: "Statewide health & human services referral line. Dial 2-1-1 or 1-877-211-9274.",
      priority: "high" },
    { id: "liheap", name: "LIHEAP / energy help via CAC", city: "Pasco", type: "Utilities",
      phone: "509-545-4042", address: "720 W Court St, Pasco",
      website: "https://www.bfcac.org/",
      hours: "Mon–Fri (see CAC hours)",
      about: "Low-income home energy assistance. Seasonal application windows — call CAC.",
      priority: "med" },
    { id: "senior", name: "Aging & Long Term Care of Eastern WA (senior housing resources)", city: "Regional", type: "Senior",
      phone: "509-458-2509", address: "Regional",
      website: "https://www.altcew.org/",
      hours: "Business hours",
      about: "Information and assistance for older adults, including housing options and supports.",
      priority: "low" }
  ];

  const JOBS = [
    { id: "bentonpud", name: "Benton PUD", city: "Kennewick",
      phone: "509-582-2175", website: "https://www.bentonpud.org/",
      about: "Public utility district — customer service, line work, engineering, admin.",
      how: ["Check Careers on bentonpud.org", "Note CDL / apprenticeship postings", "Bring proof of eligibility to work"],
      priority: "high" },
    { id: "pnnl", name: "Pacific Northwest National Laboratory (PNNL)", city: "Richland",
      website: "https://www.pnnl.gov/careers",
      about: "DOE national lab — science, engineering, IT, facilities, admin. Badge & background checks typical.",
      how: ["Create account on PNNL careers portal", "Filter by entry / facilities / admin if applicable", "Be ready for security requirements"],
      priority: "high" },
    { id: "bft", name: "Ben Franklin Transit", city: "Richland",
      phone: "509-735-5100", website: "https://www.bft.org/",
      about: "Regional transit — operators, maintenance, customer service.",
      how: ["Review Careers / employment page on bft.org", "CDL often required for operator roles", "Ask about training pathways"],
      priority: "high" },
    { id: "enw", name: "Energy Northwest", city: "Richland",
      website: "https://www.energy-northwest.com/",
      about: "Nuclear & energy services — skilled trades, operations, professional roles.",
      how: ["Use Energy Northwest careers portal", "Note union and clearance notes on postings"],
      priority: "high" },
    { id: "hanford", name: "Hanford / DOE site employers (e.g. CPCCo, HMIS)", city: "Richland",
      website: "https://www.hanford.gov/",
      about: "Cleanup & site support contractors. Badging, drug screens, and site access rules are common.",
      how: ["Search current prime contractor career pages", "Track badge / training requirements", "Attend job fairs when announced"],
      priority: "high" },
    { id: "kadlec", name: "Kadlec / Providence", city: "Richland",
      website: "https://www.providence.org/careers",
      about: "Hospital & health system — clinical and non-clinical roles.",
      how: ["Apply via Providence careers", "Certifications required for many clinical posts"],
      priority: "med" },
    { id: "worksource", name: "WorkSource Columbia Basin", city: "Kennewick",
      phone: "509-734-5900", website: "https://www.worksourcewa.com/",
      about: "Free job search help, workshops, WIOA programs, resume support.",
      how: ["Register / update WorkSourceWA profile", "Ask about hiring events", "Request career counseling"],
      priority: "high" },
    { id: "city-ken", name: "City of Kennewick", city: "Kennewick",
      website: "https://www.go2kennewick.com/",
      about: "Municipal jobs — public works, parks, admin, public safety support roles.",
      how: ["Check city employment / HR page", "Watch civil service postings"],
      priority: "med" },
    { id: "city-rich", name: "City of Richland", city: "Richland",
      website: "https://www.ci.richland.wa.us/",
      about: "City employment opportunities across departments.",
      how: ["Use city jobs portal", "Note residency or certification prefs"],
      priority: "med" },
    { id: "city-pasco", name: "City of Pasco", city: "Pasco",
      website: "https://www.pasco-wa.gov/",
      about: "City of Pasco careers — various city services.",
      how: ["Check Pasco employment listings", "Prepare standard application materials"],
      priority: "med" },
    { id: "benton-co", name: "Benton County", city: "Prosser / Kennewick",
      website: "https://www.co.benton.wa.us/",
      about: "County government openings.",
      how: ["Search Benton County jobs", "Read job class specs carefully"],
      priority: "med" },
    { id: "franklin-co", name: "Franklin County", city: "Pasco",
      website: "https://www.franklincountywa.gov/",
      about: "County government openings.",
      how: ["Search Franklin County employment", "Note exam or background steps"],
      priority: "med" }
  ];

  const CHECKS = [
    { id: "c-id", group: "Documents", label: "Government photo ID (driver license or state ID)" },
    { id: "c-ssn", group: "Documents", label: "Social Security card or number ready" },
    { id: "c-bc", group: "Documents", label: "Birth certificates for household members" },
    { id: "c-addr", group: "Documents", label: "Proof of current / last address (mail, lease, or letter)" },
    { id: "c-inc", group: "Income", label: "Zero-income statement prepared (if applicable)" },
    { id: "c-pay", group: "Income", label: "Pay stubs or benefit letters (if any income)" },
    { id: "c-bank", group: "Income", label: "Bank statements (if requested)" },
    { id: "c-tax", group: "Income", label: "Last tax return or W-2 (if available)" },
    { id: "c-exp", group: "Housing", label: "Eviction / notice paperwork (if any)" },
    { id: "c-hh", group: "Housing", label: "List of everyone who will live with you" },
    { id: "c-ref", group: "Housing", label: "Landlord or personal references" },
    { id: "c-vet", group: "Housing", label: "Veteran status docs (DD-214) if applicable" },
    { id: "c-resume", group: "Jobs", label: "Updated resume" },
    { id: "c-refs-j", group: "Jobs", label: "Job references list" },
    { id: "c-worksrc", group: "Jobs", label: "WorkSourceWA account created" },
    { id: "c-phone", group: "Jobs", label: "Reliable phone number & voicemail set up" }
  ];

  const H_STATUS = ["Not started", "Researching", "Applied", "Waitlisted", "Interview / appt", "Active help", "Closed"];
  const J_STATUS = ["Not started", "Researching", "Applied", "Interview", "Offer", "Closed"];
  // Extra fields on job cards. They save on this device with the status and follow-up date.
  const JOB_FIELDS = [
    { key: "dateApplied", label: "Date applied", type: "date" },
    { key: "jobRef", label: "Job link or requisition ID", max: 500, hint: "Paste the link or the job number" },
    { key: "contact", label: "Contact person", max: 120, hint: "Name, phone or email" },
    { key: "resumeUsed", label: "Resume version used", max: 120, hint: "Example: Warehouse resume, December" }
  ];
  const SITUATIONS = ["", "Looking for housing", "At risk of homelessness", "Experiencing homelessness", "Housed — seeking better option", "Other"];
  const CITIES = ["", "Kennewick", "Pasco", "Richland", "West Richland", "Prosser", "Other Benton/Franklin", "Outside area"];
  const BIG_STEPS = ["Applied", "Waitlisted", "Interview / appt", "Active help", "Interview", "Offer"];

  const STORE_KEY = "tc-housing-career-v1";
  const THEME_KEY = "tc-theme";
  const CHAT_KEY = "tc-dorothy-chat";
  const CONSENT_KEY = "tc-dorothy-consent";

  const SKILLS = [
    "Customer service", "Cash handling", "Teamwork", "Reliable & on time", "Bilingual (Spanish / English)",
    "Forklift certified", "Warehouse & shipping", "Heavy lifting", "Food handler card", "Cooking & food prep",
    "Cleaning & janitorial", "Retail & stocking", "Childcare", "Caregiving", "Driving (valid license)",
    "Basic computer skills", "Microsoft Word & Excel", "Data entry", "Phone & email etiquette",
    "Agricultural & orchard work", "Construction & tools", "Landscaping", "Problem solving", "Following safety rules"
  ];
  const GOAL_EXAMPLES = [
    "Reliable, hardworking team member looking for warehouse or production work in the Tri-Cities.",
    "Friendly, patient person seeking a customer service or retail role where I can help people every day.",
    "Dependable worker returning to the workforce, ready to learn quickly and grow with a local employer.",
    "Experienced caregiver looking for a home care or support role that values compassion and responsibility."
  ];
  const DUTY_EXAMPLES = [
    "Helped customers find what they needed and answered questions",
    "Handled cash and card payments accurately",
    "Kept work areas clean, safe and organized",
    "Trained new team members",
    "Loaded, unloaded and stocked products",
    "Cared for children or family members every day",
    "Volunteered at a food bank, church or school",
    "Showed up on time and covered extra shifts when needed"
  ];

  /* ========== Crisis screen ========== */
  // The same keyword screen the server runs (worker/dorothy.js). Running it here too
  // means the 911 / 988 / DV banner shows even when the phone is offline or the
  // server or AI is down. Keep the two lists the same: tests/crisis.test.js checks.
  const CRISIS_PATTERNS = [
    /\bsuicid/i, /\bkill (?:my ?self|myself)\b/i, /\bend (?:my|it all)\b.*\b(?:life|all)\b/i, /\bwant to die\b/i,
    /\bself[- ]?harm/i, /\bhurt(?:ing)? myself\b/i, /\boverdos/i, /\bno reason to live\b/i,
    /\b(?:he|she|they|partner|boyfriend|girlfriend|husband|wife) (?:hits?|beats?|chok\w*|hurts?) me\b/i,
    /\bdomestic (?:violence|abuse)\b/i, /\bnot safe at home\b/i, /\b(?:being|been) (?:abused|assaulted|raped)\b/i,
    /\bsexual(?:ly)? assault/i, /\bthreaten\w* to kill\b/i, /\bafraid for my life\b/i,
  ];
  function looksLikeCrisis(text) {
    return CRISIS_PATTERNS.some(re => re.test(text));
  }

  /* ========== Safety helpers ========== */
  // Every piece of text that came from a person, a file or the network goes through esc()
  // before it is placed on the page, so it can only ever show up as text.
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  // Only plain web links are allowed. "javascript:" and other tricks are dropped.
  function safeUrl(u) {
    try {
      const x = new URL(String(u).trim());
      return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
    } catch { return ""; }
  }
  const ID_RE = /^[\w-]{1,60}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const s = (v, max = 500) => (typeof v === "string" ? v : v == null ? "" : String(v)).slice(0, max);
  // Some browsers (private modes, embedded viewers) block storage. Never let that break the app.
  const store = {
    get(k, area) { try { return (area === undefined ? localStorage : area).getItem(k); } catch { return null; } },
    set(k, v, area) { try { (area === undefined ? localStorage : area).setItem(k, v); return true; } catch { return false; } },
    del(k, area) { try { (area === undefined ? localStorage : area).removeItem(k); } catch {} }
  };
  const session = (() => { try { return window.sessionStorage; } catch { return null; } })();

  /* ========== State ========== */
  function defaultResume() {
    return { goal: "", jobs: [], skills: [], education: [], certs: "", step: 0 };
  }
  function defaultState() {
    return {
      profile: { name: "", phone: "", email: "", city: "", situation: "", household: 1, income: "", zeroIncome: false, notes: "" },
      housing: {}, jobs: {}, checks: {}, customHousing: [], customJobs: [],
      resume: defaultResume(),
      wins: { day: "", count: 0 }
    };
  }
  // Rebuilds state from untrusted data (saved data or an imported backup), keeping only known, safe shapes.
  function sanitizeState(raw) {
    const d = defaultState();
    if (!raw || typeof raw !== "object") return d;
    const p = raw.profile || {};
    d.profile = {
      name: s(p.name, 100), phone: s(p.phone, 30), email: s(p.email, 120),
      city: CITIES.includes(p.city) ? p.city : "", situation: SITUATIONS.includes(p.situation) ? p.situation : "",
      household: Math.min(20, Math.max(1, parseInt(p.household, 10) || 1)),
      income: s(p.income, 1000), zeroIncome: !!p.zeroIncome, notes: s(p.notes, 1000)
    };
    const tracks = (obj, statuses, fields = []) => {
      const out = {};
      if (obj && typeof obj === "object") for (const [k, v] of Object.entries(obj)) {
        if (!ID_RE.test(k) || !v || typeof v !== "object") continue;
        out[k] = {
          status: statuses.includes(v.status) ? v.status : "Not started",
          followUp: DATE_RE.test(v.followUp || "") ? v.followUp : "",
          notes: s(v.notes, 2000)
        };
        for (const f of fields) out[k][f.key] = f.type === "date" ? (DATE_RE.test(v[f.key] || "") ? v[f.key] : "") : s(v[f.key], f.max);
      }
      return out;
    };
    d.housing = tracks(raw.housing, H_STATUS);
    d.jobs = tracks(raw.jobs, J_STATUS, JOB_FIELDS);
    const checkIds = new Set(CHECKS.map(c => c.id));
    if (raw.checks && typeof raw.checks === "object") for (const [k, v] of Object.entries(raw.checks)) if (checkIds.has(k)) d.checks[k] = !!v;
    const custom = (arr, prefix) => (Array.isArray(arr) ? arr.slice(0, 100) : []).filter(x => x && typeof x === "object" && x.name).map((x, i) => ({
      id: ID_RE.test(x.id || "") ? x.id : `${prefix}${Date.now()}-${i}`,
      name: s(x.name, 120), phone: s(x.phone, 30), city: s(x.city, 60) || "Tri-Cities",
      website: safeUrl(x.website), about: s(x.about, 1000), type: "Custom", priority: "med", custom: true
    }));
    d.customHousing = custom(raw.customHousing, "custom-h-");
    d.customJobs = custom(raw.customJobs, "custom-j-");
    const r = raw.resume || {};
    d.resume = {
      goal: s(r.goal, 600), certs: s(r.certs, 1000), step: Math.min(5, Math.max(0, parseInt(r.step, 10) || 0)),
      skills: (Array.isArray(r.skills) ? r.skills : []).slice(0, 40).map(x => s(x, 60)).filter(Boolean),
      jobs: (Array.isArray(r.jobs) ? r.jobs : []).slice(0, 15).map(j => ({
        title: s(j?.title, 80), employer: s(j?.employer, 80), city: s(j?.city, 60), start: s(j?.start, 20), end: s(j?.end, 20), duties: s(j?.duties, 1500)
      })),
      education: (Array.isArray(r.education) ? r.education : []).slice(0, 10).map(e => ({ school: s(e?.school, 100), what: s(e?.what, 100), year: s(e?.year, 20) }))
    };
    if (raw.wins && typeof raw.wins === "object") d.wins = { day: s(raw.wins.day, 10), count: Math.max(0, parseInt(raw.wins.count, 10) || 0) };
    return d;
  }
  function loadState() {
    try { return sanitizeState(JSON.parse(localStorage.getItem(STORE_KEY) || "null")); }
    catch { return defaultState(); }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch { toast("Couldn't save. Your phone's storage may be full."); }
  }
  let state = loadState();
  let tab = "home";
  let hFilter = "all";
  let jFilter = "all";
  let accountMode = "login";
  let resetToken = "";
  let me = null;            // signed-in user, or null
  let online = null;        // is the server reachable? null = still checking
  let tickets = null;       // my tickets (cached)
  let ticketView = null;    // { ticket, messages } for the open ticket
  let resumeFile = null;    // { name, type, size, added } of the uploaded resume
  let ticketsWithReply = 0;

  /* ========== Small helpers ========== */
  function telHref(p) {
    const d = String(p || "").replace(/[^\d+]/g, "");
    return d ? "tel:" + d : "";
  }
  function fmtPhone(p) {
    if (!p) return "";
    const d = String(p).replace(/\D/g, "");
    if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
    if (d === "211") return "2-1-1";
    return p;
  }
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function when(sec) {
    const d = new Date(sec * 1000);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " · " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); toast("Copied ✓"); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = t; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
      toast("Copied ✓");
    }
  }
  const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function confetti(n = 32) {
    if (reducedMotion()) return;
    const colors = ["#2fa595", "#f2b84b", "#e0703f", "#7cc4f5", "#1c6b62"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[i % colors.length];
      c.style.animationDelay = Math.random() * 0.35 + "s";
      c.style.animationDuration = 1.2 + Math.random() * 0.9 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 2600);
    }
  }
  function addWin() {
    const t = todayISO();
    if (state.wins.day !== t) state.wins = { day: t, count: 0 };
    state.wins.count++;
    saveState();
  }
  function celebrate(msg, big = false) {
    addWin();
    toast(msg);
    confetti(big ? 70 : 28);
  }
  function hTrack(id) { return state.housing[id] || { status: "Not started", followUp: "", notes: "" }; }
  function jTrack(id) { return state.jobs[id] || { status: "Not started", followUp: "", notes: "", dateApplied: "", jobRef: "", contact: "", resumeUsed: "" }; }
  function allHousing() { return [...HOUSING, ...state.customHousing]; }
  function allJobs() { return [...JOBS, ...state.customJobs]; }
  function isDue(tr) { return tr.followUp && tr.followUp <= todayISO() && tr.status !== "Closed"; }
  function progress() {
    const started = s => s !== "Not started" && s !== "Closed";
    const jPri = allJobs().filter(j => j.priority === "high");
    return {
      checksDone: CHECKS.filter(c => state.checks[c.id]).length, checksTotal: CHECKS.length,
      hDone: allHousing().filter(h => started(hTrack(h.id).status)).length, hTotal: allHousing().length,
      jDone: jPri.filter(j => started(jTrack(j.id).status)).length, jTotal: jPri.length
    };
  }
  function firstName() { return (state.profile.name || "").trim().split(" ")[0]; }
  function greeting() {
    const h = new Date().getHours();
    const hi = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    return firstName() ? `${hi}, ${firstName()}!` : `${hi}!`;
  }
  function dueCount() {
    return allHousing().filter(h => isDue(hTrack(h.id))).length + allJobs().filter(j => isDue(jTrack(j.id))).length;
  }
  function dorothySays() {
    const pr = progress();
    const due = dueCount();
    const done = pr.checksDone + pr.hDone + pr.jDone;
    if (due) return `You have ${due} follow-up${due > 1 ? "s" : ""} due. A quick call keeps you on their list.`;
    if (done === 0) return "Every big move starts small. Let's gather one document today. I'll be right here.";
    if (pr.checksDone === pr.checksTotal) return "Every document gathered. That's huge. You're ready when they call.";
    if (done < 5) return `You've already made ${done} move${done > 1 ? "s" : ""}. That's real progress. Keep going.`;
    return `${done} steps done. You're building momentum, and it shows.`;
  }
  function nextActions() {
    const acts = [];
    const p = state.profile;
    if (!p.name) acts.push({ t: "Add your name in Me", tab: "me" });
    if (!p.phone) acts.push({ t: "Add a phone number so agencies can reach you", tab: "me" });
    if (!p.situation) acts.push({ t: "Set your housing situation", tab: "me" });
    if (p.zeroIncome && !state.checks["c-inc"]) acts.push({ t: "Make your Zero-Income Statement", tab: "statement" });
    allHousing().forEach(h => { if (isDue(hTrack(h.id))) acts.push({ t: `Follow up: ${h.name}`, tab: "housing", id: h.id }); });
    allJobs().forEach(j => { if (isDue(jTrack(j.id))) acts.push({ t: `Job follow-up: ${j.name}`, tab: "jobs", id: j.id }); });
    if (!state.checks["c-resume"]) acts.push({ t: "Build or upload your resume", tab: "resume" });
    if (!state.checks["c-worksrc"]) acts.push({ t: "Create / update your WorkSourceWA account", tab: "jobs", id: "worksource" });
    allHousing().filter(h => h.priority === "high" && hTrack(h.id).status === "Not started").slice(0, 2)
      .forEach(h => acts.push({ t: `Start: ${h.name}`, tab: "housing", id: h.id }));
    allJobs().filter(j => j.priority === "high" && jTrack(j.id).status === "Not started").slice(0, 2)
      .forEach(j => acts.push({ t: `Research: ${j.name}`, tab: "jobs", id: j.id }));
    if (!state.checks["c-id"]) acts.push({ t: "Gather a government photo ID", tab: "checklist" });
    const seen = new Set();
    return acts.filter(a => !seen.has(a.t) && seen.add(a.t)).slice(0, 7);
  }
  function statementText() {
    const p = state.profile;
    const name = p.name || "[Your full legal name]";
    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    return `ZERO-INCOME STATEMENT

Date: ${date}

I, ${name}, currently residing in or near ${p.city || "[City]"}, Washington, state the following:

1. I am applying for housing and/or related assistance in Benton and/or Franklin County, Washington.

2. Household size: ${p.household || 1} person(s).

3. At this time, I have no income from employment, self-employment, unemployment benefits, Social Security, SSI, SSDI, TANF, child support, pensions, or any other regular source of income.

4. ${p.notes ? "Additional information: " + p.notes : "I will notify the housing agency promptly if my income situation changes."}

5. I understand that providing false information may result in denial of assistance and other consequences under applicable law.

I certify that the information in this statement is true and complete to the best of my knowledge.

Signature: _______________________________     Date: _______________

Printed name: ${name}

Phone: ${p.phone || "________________"}

Email: ${p.email || "________________"}

---
Disclaimer: This is a personal worksheet template, not legal advice. Agencies may require their own forms. Call to confirm what they accept.`;
  }
  function tasksText() {
    const lines = ["Tri-Cities Housing & Career — Task List", ""];
    nextActions().forEach((a, i) => lines.push(`${i + 1}. ${a.t}`));
    lines.push("", "Checklist remaining:");
    CHECKS.filter(c => !state.checks[c.id]).forEach(c => lines.push(`- [ ] ${c.label}`));
    lines.push("", "Priority housing to contact:");
    allHousing().filter(h => h.priority === "high").forEach(h => lines.push(`- ${h.name} (${hTrack(h.id).status}) ${h.phone ? "tel " + h.phone : ""}`));
    lines.push("", "Priority employers:");
    allJobs().filter(j => j.priority === "high").forEach(j => lines.push(`- ${j.name} (${jTrack(j.id).status})`));
    return lines.join("\n");
  }

  /* ========== Server connection ========== */
  const api = {
    async call(path, { method = "GET", body } = {}) {
      let res;
      try {
        res = await fetch("/api" + path, {
          method, credentials: "same-origin",
          headers: body ? { "Content-Type": "application/json" } : {},
          body: body ? JSON.stringify(body) : undefined
        });
      } catch { throw Object.assign(new Error("You seem to be offline. Check your connection and try again."), { status: 0 }); }
      let data = null;
      try { data = await res.json(); } catch {}
      if (!res.ok) {
        if (res.status === 401 && me && path !== "/auth/login") { me = null; renderNav(); }
        throw Object.assign(new Error(data?.error || "Something went wrong. Please try again."), { status: res.status, data });
      }
      return data;
    }
  };
  async function checkServer() {
    try {
      const res = await fetch("/api/auth/me", { credentials: "same-origin" });
      const data = await res.json();
      online = res.ok && data && "user" in data;
      me = online ? data.user : null;
    } catch { online = false; me = null; }
    if (me) await refreshTickets(false);
  }
  async function refreshTickets(rerender = true) {
    if (!me) return;
    try {
      const data = await api.call("/tickets");
      tickets = data.tickets;
      ticketsWithReply = tickets.filter(t => t.status === "waiting_on_user").length;
    } catch { /* keep what we had */ }
    if (rerender && (tab === "tickets" || tab === "home" || tab === "me")) render();
    else renderNav();
  }

  /* ========== Resume file storage (IndexedDB, on this device only) ========== */
  const FileStore = {
    _db: null,
    open() {
      return this._db || (this._db = new Promise((resolve, reject) => {
        const r = indexedDB.open("tc-files", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("files");
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      }));
    },
    async run(mode, fn) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction("files", mode);
        const req = fn(tx.objectStore("files"));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    },
    get(key) { return this.run("readonly", st => st.get(key)); },
    put(key, val) { return this.run("readwrite", st => st.put(val, key)); },
    del(key) { return this.run("readwrite", st => st.delete(key)); }
  };
  const RESUME_TYPES = /\.(pdf|docx?|odt|rtf|txt|jpe?g|png|heic|webp)$/i;
  async function loadResumeMeta() {
    try {
      const rec = await FileStore.get("resume");
      resumeFile = rec ? { name: rec.name, type: rec.type, size: rec.size, added: rec.added } : null;
    } catch { resumeFile = null; }
  }
  function prettySize(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }

  /* ========== Theme ========== */
  function applyTheme() {
    const t = store.get(THEME_KEY) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.classList.toggle("dark", t === "dark");
    document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#0f1615" : "#1c6b62";
  }
  function toggleTheme() {
    store.set(THEME_KEY, document.documentElement.classList.contains("dark") ? "light" : "dark");
    applyTheme();
  }

  /* ========== Navigation ========== */
  const PARENT = { checklist: "home", statement: "me", account: "me", tickets: "me", ticket: "me" };
  function setTab(t, focusId) {
    tab = t;
    render(focusId);
    window.scrollTo({ top: 0 });
    if (focusId) requestAnimationFrame(() => {
      const el = document.getElementById("item-" + focusId);
      if (el) { el.open = true; el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" }); }
    });
  }
  function renderNav() {
    const items = [
      { id: "home", label: "Home", icon: "M3 10.5 L12 3 L21 10.5 V21 H14 V14 H10 V21 H3 Z" },
      { id: "housing", label: "Housing", icon: "M4 12 L12 4 L20 12 V20 H4 Z M10 20 V15 H14 V20" },
      { id: "jobs", label: "Jobs", icon: "M4 8 H20 V19 H4 Z M9 8 V5 H15 V8 M4 13 H20" },
      { id: "resume", label: "Resume", icon: "M6 3 H14 L18 7 V21 H6 Z M14 3 V7 H18 M9 12 H15 M9 16 H15" },
      { id: "me", label: "Me", icon: "M12 12 a4 4 0 1 0 0-8 a4 4 0 0 0 0 8 M4 21 a8 8 0 0 1 16 0" }
    ];
    const active = PARENT[tab] || tab;
    const dots = { home: dueCount() > 0, me: ticketsWithReply > 0 };
    document.getElementById("nav").innerHTML = items.map(i => `
      <button type="button" class="${active === i.id ? "active" : ""}" data-tab="${i.id}" ${active === i.id ? 'aria-current="page"' : ""}>
        ${dots[i.id] ? '<span class="dot" aria-hidden="true"></span>' : ""}
        <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${i.icon}"/></svg></span>
        ${i.label}
      </button>`).join("");
    document.querySelectorAll("#nav button").forEach(b => b.onclick = () => setTab(b.dataset.tab));
  }

  /* ========== Views ========== */
  function ring(done, total, label, goto) {
    const C = 2 * Math.PI * 26;
    const pct = total ? done / total : 0;
    return `<button type="button" class="ring" data-goto="${goto}" aria-label="${esc(label)}: ${done} of ${total}">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle class="track" cx="32" cy="32" r="26" fill="none" stroke-width="7"/>
        <circle class="bar" cx="32" cy="32" r="26" fill="none" stroke-width="7" stroke-linecap="round"
          transform="rotate(-90 32 32)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-offset="${(C * (1 - pct)).toFixed(1)}"/>
        <text class="num" x="32" y="37" text-anchor="middle">${done}/${total}</text>
      </svg><div class="l">${esc(label)}</div></button>`;
  }

  function renderHome() {
    const pr = progress();
    const acts = nextActions();
    const winsToday = state.wins.day === todayISO() ? state.wins.count : 0;
    const dials = [
      { name: "CAC / Coordinated Entry", phone: "509-545-4042" },
      { name: "Kennewick Housing Authority", phone: "509-586-8576" },
      { name: "Pasco Housing Authority", phone: "509-547-3581" },
      { name: "WA 211 (any help)", phone: "211" },
      { name: "DV Crisis Line (24/7)", phone: "509-582-9841" },
      { name: "WorkSource", phone: "509-734-5900" }
    ];
    return `
      <div class="card hero">
        <div class="hero-top">
          <img class="avatar" src="dorothy.svg" alt="DOROTHY" />
          <div><h2>${esc(greeting())}</h2><div class="muted">Here's where you stand today.</div></div>
        </div>
        <div class="bubble-note">💬 ${esc(dorothySays())}</div>
        <div class="rings">
          ${ring(pr.hDone, pr.hTotal, "Housing", "housing")}
          ${ring(pr.jDone, pr.jTotal, "Priority jobs", "jobs")}
          ${ring(pr.checksDone, pr.checksTotal, "Documents", "checklist")}
        </div>
      </div>
      ${winsToday ? `<p class="center"><span class="wins">⭐ ${winsToday} win${winsToday > 1 ? "s" : ""} today. Nice work!</span></p>` : ""}
      ${ticketsWithReply ? `<div class="card"><div class="between"><div><h3>💌 The Via-Protege team replied</h3><p class="muted">You have ${ticketsWithReply} ticket${ticketsWithReply > 1 ? "s" : ""} with a new reply.</p></div><button class="btn sm" type="button" data-goto="tickets">Read</button></div></div>` : ""}
      <div class="card">
        <div class="between"><h2>Your next moves</h2>
          <button class="btn sm secondary" type="button" id="copyTasks">Copy list</button>
        </div>
        ${acts.length ? `<ol class="actions-list">${acts.map(a =>
          `<li><a href="#" data-goto="${a.tab}" data-id="${esc(a.id || "")}">${esc(a.t)}</a></li>`).join("")}</ol>`
          : `<div class="empty"><span class="em">🌤️</span>You're all caught up. Check waitlists and job boards once a week.</div>`}
      </div>
      <div class="card">
        <h2>Quick help</h2>
        <div class="tile-grid">
          <button class="tile" type="button" data-chat="1"><span class="em">🛡️</span><b>Talk to DOROTHY</b><span>Questions, scams, next steps</span></button>
          <button class="tile" type="button" data-goto="resume"><span class="em">📄</span><b>My resume</b><span>Upload one or build one</span></button>
          <button class="tile" type="button" data-goto="checklist"><span class="em">✅</span><b>Documents</b><span>${pr.checksDone} of ${pr.checksTotal} gathered</span></button>
          <button class="tile" type="button" data-goto="statement"><span class="em">📝</span><b>Zero-income form</b><span>Make, copy or print</span></button>
        </div>
      </div>
      <div class="card">
        <h2>Quick dial</h2>
        <p class="muted">Tap to call. Hours change, so it's okay to just ask what's open.</p>
        <div class="list">
          ${dials.map(d => `
            <div class="between item">
              <span style="font-size:.9rem;font-weight:700">${esc(d.name)}</span>
              <a class="btn sm" href="${telHref(d.phone)}">📞 ${esc(fmtPhone(d.phone))}</a>
            </div>`).join("")}
        </div>
      </div>`;
  }

  function trackerItem(x, kind) {
    const tr = kind === "h" ? hTrack(x.id) : jTrack(x.id);
    const statuses = kind === "h" ? H_STATUS : J_STATUS;
    const due = isDue(tr);
    const chip = tr.status === "Not started" ? "" : tr.status === "Closed" ? "warn" : "ok";
    const web = safeUrl(x.website);
    const sub = kind === "h" ? `${esc(x.city)} · ${esc(x.type)}` : `${esc(x.city)}${x.priority === "high" ? " · ⭐ Priority" : ""}`;
    return `
      <details class="item ${due ? "due" : ""}" id="item-${esc(x.id)}">
        <summary>
          <div class="between">
            <div><div style="font-weight:800">${esc(x.name)}</div><div class="muted small">${sub}${due ? " · <b>follow-up due</b>" : ""}</div></div>
            <span class="chip ${chip}">${esc(tr.status)}</span>
          </div>
        </summary>
        <div class="body">
          ${x.about ? `<p style="margin:0 0 8px;font-size:.9rem">${esc(x.about)}</p>` : ""}
          ${x.how && x.how.length ? `<ul style="margin:0 0 10px;padding-left:18px;font-size:.88rem">${x.how.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
          ${x.hours ? `<p class="muted" style="margin:0 0 8px">🕘 ${esc(x.hours)}</p>` : ""}
          ${x.address ? `<p class="muted" style="margin:0 0 8px">📍 ${esc(x.address)}</p>` : ""}
          <div class="row" style="margin-bottom:12px">
            ${x.phone ? `<a class="btn sm" href="${telHref(x.phone)}">📞 Call ${esc(fmtPhone(x.phone))}</a>` : ""}
            ${web ? `<a class="btn sm secondary" href="${esc(web)}" target="_blank" rel="noopener noreferrer">🌐 Website</a>` : ""}
            ${x.email ? `<a class="btn sm ghost" href="mailto:${esc(x.email)}">✉️ Email</a>` : ""}
          </div>
          <label class="field"><span>Status</span>
            <select data-status="${kind}:${esc(x.id)}">${statuses.map(st => `<option ${st === tr.status ? "selected" : ""}>${esc(st)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Follow-up date</span>
            <input type="date" data-follow="${kind}:${esc(x.id)}" value="${esc(tr.followUp)}" />
          </label>
          ${kind === "j" ? JOB_FIELDS.map(f => `<label class="field"><span>${esc(f.label)}</span>
            <input type="${f.type || "text"}" data-track="j:${esc(x.id)}:${f.key}" value="${esc(tr[f.key])}"${f.max ? ` maxlength="${f.max}" placeholder="${esc(f.hint)}"` : ""} />
          </label>`).join("") : ""}
          <label class="field"><span>Notes</span>
            <textarea data-notes="${kind}:${esc(x.id)}" rows="2" placeholder="Who you talked to, what they said…">${esc(tr.notes)}</textarea>
          </label>
          ${x.custom ? `<button class="btn sm danger" type="button" data-del="${kind}:${esc(x.id)}">Remove</button>` : ""}
        </div>
      </details>`;
  }
  function filterList(list, f, track) {
    if (f === "high") return list.filter(x => x.priority === "high");
    if (f === "active") return list.filter(x => { const st = track(x.id).status; return st !== "Not started" && st !== "Closed"; });
    if (f === "due") return list.filter(x => isDue(track(x.id)));
    return list;
  }
  function filterBar(cur, attr) {
    return `<div class="filters">${[["all", "All"], ["high", "⭐ Priority"], ["active", "In progress"], ["due", "Due"]].map(([k, l]) =>
      `<button type="button" class="${cur === k ? "on" : ""}" data-${attr}="${k}">${l}</button>`).join("")}</div>`;
  }
  function renderHousing() {
    const list = filterList(allHousing(), hFilter, hTrack);
    return `
      <div class="card">
        <h2>🏠 Housing tracker</h2>
        <p class="muted">Local agencies and programs, ready to go. Tap one to call, take notes and set a follow-up.</p>
        <div class="tip"><b>Where to start?</b>Call Coordinated Entry (CAC) first. They're the front door to most housing help here.</div>
        ${filterBar(hFilter, "hf")}
      </div>
      <div class="list">${list.map(h => trackerItem(h, "h")).join("") || `<div class="empty"><span class="em">🔍</span>Nothing here yet. Try another filter.</div>`}</div>
      <div class="card" style="margin-top:14px">
        <h3>Add your own contact</h3>
        <label class="field"><span>Name</span><input type="text" id="cName" maxlength="120" placeholder="Apartment, landlord or agency" /></label>
        <label class="field"><span>Phone</span><input type="tel" id="cPhone" maxlength="30" placeholder="509-555-0100" /></label>
        <label class="field"><span>City</span><input type="text" id="cCity" maxlength="60" placeholder="Kennewick" /></label>
        <label class="field"><span>Notes</span><textarea id="cAbout" rows="2" maxlength="1000"></textarea></label>
        <button class="btn block" type="button" id="addCustom" data-kind="h">Add to my tracker</button>
      </div>`;
  }
  function renderJobs() {
    const list = filterList(allJobs(), jFilter, jTrack);
    return `
      <div class="card">
        <h2>💼 Job tracker</h2>
        <p class="muted">Tri-Cities employers and WorkSource. Update the status as you apply. Every application counts.</p>
        <div class="row"><button class="btn sm warm" type="button" data-goto="resume">📄 Get my resume ready</button></div>
        ${filterBar(jFilter, "jf")}
      </div>
      <div class="list">${list.map(j => trackerItem(j, "j")).join("") || `<div class="empty"><span class="em">🔍</span>Nothing here yet. Try another filter.</div>`}</div>
      <div class="card" style="margin-top:14px">
        <h3>Add an employer</h3>
        <label class="field"><span>Name</span><input type="text" id="cName" maxlength="120" /></label>
        <label class="field"><span>Phone</span><input type="tel" id="cPhone" maxlength="30" /></label>
        <label class="field"><span>Website</span><input type="text" id="cWeb" maxlength="300" placeholder="https://" inputmode="url" /></label>
        <label class="field"><span>Notes</span><textarea id="cAbout" rows="2" maxlength="1000"></textarea></label>
        <button class="btn block" type="button" id="addCustom" data-kind="j">Add to my tracker</button>
      </div>`;
  }
  function renderChecklist() {
    const groups = [...new Set(CHECKS.map(c => c.group))];
    const pr = progress();
    return `
      <div class="card">
        <h2>✅ Document checklist</h2>
        <p class="muted">Tap each item as you gather it. It all saves on this phone.</p>
        <div class="progress" aria-hidden="true"><div style="width:${Math.round(pr.checksDone / pr.checksTotal * 100)}%"></div></div>
        <p class="small muted">${pr.checksDone} of ${pr.checksTotal} done${pr.checksDone === pr.checksTotal ? " 🎉" : ""}</p>
      </div>
      ${groups.map(g => `
        <div class="card">
          <div class="group-title">${esc(g)}</div>
          ${CHECKS.filter(c => c.group === g).map(c => `
            <label class="check-row ${state.checks[c.id] ? "done" : ""}">
              <input type="checkbox" data-check="${c.id}" ${state.checks[c.id] ? "checked" : ""} />
              <span>${esc(c.label)}</span>
            </label>`).join("")}
        </div>`).join("")}`;
  }

  /* ----- Resume ----- */
  const R_STEPS = ["Contact", "Goal", "Work", "Skills", "School", "Preview"];
  function resumeText() {
    const p = state.profile, r = state.resume;
    const L = [];
    L.push((p.name || "Your Name").toUpperCase());
    L.push([p.city ? p.city + ", WA" : "", fmtPhone(p.phone), p.email].filter(Boolean).join(" | "));
    if (r.goal) L.push("", "SUMMARY", r.goal);
    const jobs = r.jobs.filter(j => j.title || j.employer);
    if (jobs.length) {
      L.push("", "EXPERIENCE");
      jobs.forEach(j => {
        L.push([j.title, j.employer].filter(Boolean).join(" — ") + (j.city ? `, ${j.city}` : "") + ((j.start || j.end) ? ` (${[j.start, j.end].filter(Boolean).join(" – ")})` : ""));
        j.duties.split("\n").map(x => x.trim()).filter(Boolean).forEach(d => L.push("• " + d));
      });
    }
    if (r.skills.length) L.push("", "SKILLS", r.skills.join(" · "));
    const ed = r.education.filter(e => e.school || e.what);
    if (ed.length || r.certs) {
      L.push("", "EDUCATION & TRAINING");
      ed.forEach(e => L.push([e.what, e.school].filter(Boolean).join(", ") + (e.year ? ` (${e.year})` : "")));
      r.certs.split("\n").map(x => x.trim()).filter(Boolean).forEach(c => L.push("• " + c));
    }
    return L.join("\n");
  }
  function resumeSheet() {
    const p = state.profile, r = state.resume;
    const jobs = r.jobs.filter(j => j.title || j.employer);
    const ed = r.education.filter(e => e.school || e.what);
    const certs = r.certs.split("\n").map(x => x.trim()).filter(Boolean);
    return `<div class="resume-sheet" id="resumeSheet">
      <h1>${esc(p.name || "Your Name")}</h1>
      <div class="contact">${esc([p.city ? p.city + ", WA" : "", fmtPhone(p.phone), p.email].filter(Boolean).join("  ·  ") || "Add your phone and email in the Contact step")}</div>
      ${r.goal ? `<h4>Summary</h4><p>${esc(r.goal)}</p>` : ""}
      ${jobs.length ? `<h4>Experience</h4>${jobs.map(j => `
        <div class="job"><div class="top"><b>${esc([j.title, j.employer].filter(Boolean).join(" — "))}${j.city ? `, ${esc(j.city)}` : ""}</b>
        <span>${esc([j.start, j.end].filter(Boolean).join(" – "))}</span></div>
        ${j.duties.trim() ? `<ul>${j.duties.split("\n").map(x => x.trim()).filter(Boolean).map(d => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}</div>`).join("")}` : ""}
      ${r.skills.length ? `<h4>Skills</h4><p>${r.skills.map(esc).join("  ·  ")}</p>` : ""}
      ${ed.length || certs.length ? `<h4>Education &amp; training</h4>
        ${ed.map(e => `<p>${esc([e.what, e.school].filter(Boolean).join(", "))}${e.year ? ` (${esc(e.year)})` : ""}</p>`).join("")}
        ${certs.length ? `<ul>${certs.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}` : ""}
    </div>`;
  }
  function renderResumeStep() {
    const r = state.resume, p = state.profile;
    switch (r.step) {
      case 0: return `
        <h3>Your contact info</h3>
        <p class="muted">This goes at the top. It also updates your profile.</p>
        <label class="field"><span>Full name</span><input type="text" data-prof="name" maxlength="100" value="${esc(p.name)}" autocomplete="name" /></label>
        <label class="field"><span>Phone</span><input type="tel" data-prof="phone" maxlength="30" value="${esc(p.phone)}" autocomplete="tel" /></label>
        <label class="field"><span>Email</span><input type="email" data-prof="email" maxlength="120" value="${esc(p.email)}" autocomplete="email" /></label>
        <div class="tip"><b>Tip</b>Use an email that sounds professional, like firstname.lastname@gmail.com. Make sure your voicemail is set up and the greeting says your name.</div>`;
      case 1: return `
        <h3>What kind of work do you want?</h3>
        <p class="muted">One or two sentences about who you are and what you're looking for.</p>
        <label class="field"><span>Your summary</span><textarea data-r="goal" rows="4" maxlength="600" placeholder="Hardworking and reliable…">${esc(r.goal)}</textarea></label>
        <p class="small muted">Tap an example to use it, then make it yours:</p>
        <div class="row">${GOAL_EXAMPLES.map((g, i) => `<button type="button" class="chip pick" data-goal-ex="${i}">${esc(g.split(" ").slice(0, 5).join(" "))}…</button>`).join("")}</div>`;
      case 2: return `
        <h3>Work &amp; experience</h3>
        <div class="tip"><b>No job history? That's okay.</b>Volunteering, caregiving for family, school projects, odd jobs, farm work and side gigs all count. They show you're reliable.</div>
        ${r.jobs.map((j, i) => `
          <div class="entry">
            <div class="between"><b>#${i + 1}</b><button class="link-btn" type="button" data-job-del="${i}">Remove</button></div>
            <label class="field"><span>Job title or role</span><input type="text" data-rj="${i}:title" maxlength="80" value="${esc(j.title)}" placeholder="Cashier, Volunteer, Caregiver…" /></label>
            <label class="field"><span>Where</span><input type="text" data-rj="${i}:employer" maxlength="80" value="${esc(j.employer)}" placeholder="Business, organization or 'Family'" /></label>
            <div class="row" style="flex-wrap:nowrap">
              <label class="field" style="flex:1"><span>Start</span><input type="text" data-rj="${i}:start" maxlength="20" value="${esc(j.start)}" placeholder="2022" /></label>
              <label class="field" style="flex:1"><span>End</span><input type="text" data-rj="${i}:end" maxlength="20" value="${esc(j.end)}" placeholder="Present" /></label>
            </div>
            <label class="field"><span>What you did (one per line)</span><textarea data-rj="${i}:duties" rows="4" maxlength="1500" id="duties-${i}">${esc(j.duties)}</textarea></label>
            <div class="row">${DUTY_EXAMPLES.map((d, k) => `<button type="button" class="chip pick" data-duty="${i}:${k}">+ ${esc(d.split(" ").slice(0, 4).join(" "))}…</button>`).join("")}</div>
          </div>`).join("")}
        <button class="btn secondary block" type="button" id="jobAdd">+ Add ${r.jobs.length ? "another" : "a"} job or role</button>`;
      case 3: return `
        <h3>Your skills</h3>
        <p class="muted">Tap every skill you have. Don't be modest!</p>
        <div class="row">${[...new Set([...SKILLS, ...r.skills])].map(k => `<button type="button" class="chip pick ${r.skills.includes(k) ? "on" : ""}" data-skill="${esc(k)}" aria-pressed="${r.skills.includes(k)}">${esc(k)}</button>`).join("")}</div>
        <div class="row" style="margin-top:12px;flex-wrap:nowrap">
          <input type="text" id="skillNew" maxlength="60" placeholder="Add your own skill" />
          <button class="btn sm" type="button" id="skillAdd">Add</button>
        </div>`;
      case 4: return `
        <h3>School &amp; training</h3>
        ${r.education.map((e, i) => `
          <div class="entry">
            <div class="between"><b>#${i + 1}</b><button class="link-btn" type="button" data-edu-del="${i}">Remove</button></div>
            <label class="field"><span>What</span><input type="text" data-re="${i}:what" maxlength="100" value="${esc(e.what)}" placeholder="High school diploma, GED, Welding course…" /></label>
            <label class="field"><span>School or program</span><input type="text" data-re="${i}:school" maxlength="100" value="${esc(e.school)}" placeholder="Columbia Basin College" /></label>
            <label class="field"><span>Year</span><input type="text" data-re="${i}:year" maxlength="20" value="${esc(e.year)}" /></label>
          </div>`).join("")}
        <button class="btn secondary block" type="button" id="eduAdd">+ Add school or training</button>
        <label class="field" style="margin-top:12px"><span>Certificates &amp; licenses (one per line)</span>
          <textarea data-r="certs" rows="3" maxlength="1000" placeholder="Food handler card&#10;Forklift certification&#10;CPR / First Aid">${esc(r.certs)}</textarea></label>`;
      default: return `
        <h3>Looking good! 🎉</h3>
        <p class="muted no-print">Here's your resume. Print it, save it as a PDF, or copy the text into an online application.</p>
        <div class="row no-print" style="margin-bottom:12px">
          <button class="btn" type="button" id="resumePrint">🖨️ Print / Save PDF</button>
          <button class="btn secondary" type="button" id="resumeCopy">Copy text</button>
          <button class="btn ghost" type="button" id="resumePolish">🛡️ Ask DOROTHY to polish it</button>
        </div>
        ${resumeSheet()}
        ${!state.checks["c-resume"] ? `<button class="btn warm block no-print" type="button" id="resumeDone" style="margin-top:12px">✅ Mark "Updated resume" as done</button>` : ""}`;
    }
  }
  function renderResume() {
    const r = state.resume;
    const icon = !resumeFile ? "" : /pdf/i.test(resumeFile.type) || /\.pdf$/i.test(resumeFile.name) ? "📕" : /image/i.test(resumeFile.type) ? "🖼️" : "📘";
    return `
      <div class="card no-print">
        <h2>📄 Your resume</h2>
        <p class="muted">Keep your resume handy on your phone, so it's ready whenever an employer asks. It's saved <b>only on this phone</b>.</p>
        ${resumeFile ? `
          <div class="file-card">
            <span class="em">${icon}</span>
            <div style="flex:1;min-width:0"><b style="overflow-wrap:anywhere">${esc(resumeFile.name)}</b>
              <div class="muted small">${prettySize(resumeFile.size)} · added ${esc(new Date(resumeFile.added).toLocaleDateString())}</div></div>
          </div>
          <div class="row" style="margin-top:10px">
            <button class="btn sm" type="button" id="fileView">👀 View</button>
            <button class="btn sm secondary" type="button" id="fileDownload">⬇️ Download</button>
            ${navigator.canShare ? `<button class="btn sm secondary" type="button" id="fileShare">📤 Share / attach</button>` : ""}
            <button class="btn sm ghost" type="button" id="fileReplace">Replace</button>
            <button class="btn sm ghost" type="button" id="fileDelete">Delete</button>
          </div>` : `
          <button class="dropzone" type="button" id="fileReplace"><span class="em">⬆️</span><b>Upload your resume</b><br><span class="muted small">PDF, Word or a photo · up to 10 MB</span></button>`}
        <input type="file" id="fileInput" hidden accept=".pdf,.doc,.docx,.odt,.rtf,.txt,image/*" />
      </div>
      <div class="card">
        <div class="between no-print"><h2>✨ Build a resume with me</h2><span class="chip hot">Step ${r.step + 1} of ${R_STEPS.length}</span></div>
        <p class="muted no-print">No resume yet, or want a fresh one? Answer a few easy questions and we'll make one together.</p>
        <div class="steps no-print" role="tablist">${R_STEPS.map((n, i) => `<button type="button" role="tab" data-rstep="${i}" class="${i === r.step ? "on" : i < r.step ? "done" : ""}" aria-selected="${i === r.step}">${i < r.step ? "✓ " : ""}${n}</button>`).join("")}</div>
        <div class="progress no-print" aria-hidden="true"><div style="width:${Math.round((r.step + 1) / R_STEPS.length * 100)}%"></div></div>
        <div id="rstep">${renderResumeStep()}</div>
        <div class="between no-print" style="margin-top:14px">
          <button class="btn secondary" type="button" id="rBack" ${r.step === 0 ? "disabled" : ""}>← Back</button>
          ${r.step < R_STEPS.length - 1 ? `<button class="btn" type="button" id="rNext">Next →</button>` : `<button class="btn ghost" type="button" id="rRestart">Edit from the start</button>`}
        </div>
      </div>`;
  }

  /* ----- Me, account, tickets ----- */
  function accountCard() {
    if (online === false) return `
      <div class="card"><h2>🔐 Account</h2>
        <p class="muted">Sign-in, DOROTHY chat and support tickets work on the online version of this app. Everything else here works offline.</p></div>`;
    if (online === null) return `<div class="card"><h2>🔐 Account</h2><p class="muted">Checking your connection…</p></div>`;
    if (!me) return `
      <div class="card"><h2>🔐 Your free account</h2>
        <p class="muted">An account lets you chat with DOROTHY and get help from the Via-Protege team. Your tracker, documents and resume still stay on this phone.</p>
        <div class="row"><button class="btn" type="button" data-account="register">Create account</button><button class="btn secondary" type="button" data-account="login">Sign in</button></div></div>`;
    return `
      <div class="card"><h2>🔐 Hi, ${esc(me.name || me.email)}</h2>
        <p class="muted">Signed in as ${esc(me.email)}${me.role === "staff" ? " · Via-Protege team" : ""}</p>
        <div class="row">
          <button class="btn" type="button" data-goto="tickets">💬 My tickets${ticketsWithReply ? ` (${ticketsWithReply} new)` : ""}</button>
          ${me.role === "staff" ? `<a class="btn warm" href="staff.html">Team inbox</a>` : ""}
          <button class="btn secondary" type="button" id="signOut">Sign out</button>
        </div>
        <details style="margin-top:12px"><summary class="muted small" style="cursor:pointer">Delete my account</summary>
          <p class="muted small">This permanently deletes your account and every ticket you wrote. Your tracker on this phone is not affected.</p>
          <label class="field"><span>Type your password to confirm</span><input type="password" id="delPw" autocomplete="current-password" /></label>
          <button class="btn sm danger" type="button" id="delAccount">Delete my account forever</button>
        </details></div>`;
  }
  function renderMe() {
    const p = state.profile;
    return `
      ${accountCard()}
      <div class="card">
        <h2>🙂 About me</h2>
        <p class="muted">Used for your next moves, your resume and the zero-income statement. Saved only on this phone.</p>
        <label class="field"><span>Full name</span><input type="text" id="pName" maxlength="100" value="${esc(p.name)}" autocomplete="name" /></label>
        <label class="field"><span>Phone</span><input type="tel" id="pPhone" maxlength="30" value="${esc(p.phone)}" autocomplete="tel" /></label>
        <label class="field"><span>Email</span><input type="email" id="pEmail" maxlength="120" value="${esc(p.email)}" autocomplete="email" /></label>
        <label class="field"><span>City</span>
          <select id="pCity">${CITIES.map(c => `<option value="${esc(c)}" ${c === p.city ? "selected" : ""}>${esc(c || "Select…")}</option>`).join("")}</select></label>
        <label class="field"><span>Housing situation</span>
          <select id="pSit">${SITUATIONS.map(c => `<option value="${esc(c)}" ${c === p.situation ? "selected" : ""}>${esc(c || "Select…")}</option>`).join("")}</select></label>
        <label class="field"><span>Household size</span><input type="number" id="pHH" min="1" max="20" value="${p.household || 1}" /></label>
        <label class="field"><span>Income notes</span><textarea id="pIncome" rows="2" maxlength="1000">${esc(p.income)}</textarea></label>
        <label class="check-row" style="border:none;padding:4px 0 12px"><input type="checkbox" id="pZero" ${p.zeroIncome ? "checked" : ""} /><span>I currently have zero income</span></label>
        <label class="field"><span>Other notes</span><textarea id="pNotes" rows="2" maxlength="1000">${esc(p.notes)}</textarea></label>
        <button class="btn block" type="button" id="saveProfile">Save</button>
      </div>
      <div class="card">
        <h2>🧰 Tools</h2>
        <div class="tile-grid">
          <button class="tile" type="button" data-goto="checklist"><span class="em">✅</span><b>Document checklist</b><span>What to gather</span></button>
          <button class="tile" type="button" data-goto="statement"><span class="em">📝</span><b>Zero-income statement</b><span>Make, copy or print</span></button>
        </div>
      </div>
      <div class="card">
        <h2>🛡️ Your privacy</h2>
        <p class="muted"><b>Stays on this phone:</b> your profile, trackers, checklist, resume and uploaded file. These are saved in your browser without encryption, so anyone who can open this browser can see them. On a shared phone, erase them when you're done.<br>
        <b>Goes to Via-Protege's server:</b> only what you type to DOROTHY or into a support ticket, plus your account email and name.<br>
        <b>DOROTHY's AI</b> is provided by Anthropic. Your chat is sent there to get an answer. We don't keep a copy of your chat unless you attach it to a ticket.</p>
      </div>
      <div class="card">
        <h2>💾 Backup</h2>
        <p class="muted">Save a backup file before you switch phones. Only import backup files you made yourself.</p>
        <div class="row">
          <button class="btn secondary" type="button" id="exportBtn">Export backup</button>
          <button class="btn ghost" type="button" id="importBtn">Import backup</button>
          <button class="btn danger" type="button" id="eraseBtn">Erase this phone's data</button>
        </div>
        <input type="file" id="importFile" accept="application/json,.json" hidden />
      </div>`;
  }
  function renderAccount() {
    const back = `<button class="link-btn" type="button" data-goto="me">← Back</button>`;
    if (online === false) return `<div class="card">${back}<h2>Not available here</h2><p class="muted">Accounts work on the online version of this app.</p></div>`;
    if (me) return `<div class="card">${back}<h2>You're signed in ✓</h2><p class="muted">Signed in as ${esc(me.email)}.</p></div>`;
    const pwTips = `<p class="small muted">Use 10 or more characters. A short phrase like "blue river pancakes" is strong and easy to remember.</p>`;
    const views = {
      login: `
        <h2>Welcome back 👋</h2>
        <form id="authForm" data-mode="login" novalidate>
          <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="email" maxlength="254" /></label>
          <label class="field"><span>Password</span><input type="password" name="password" required autocomplete="current-password" maxlength="200" /></label>
          <button class="btn block" type="submit">Sign in</button>
        </form>
        <p class="center"><button class="link-btn" type="button" data-account="forgot">Forgot your password?</button></p>
        <p class="center muted small">New here? <button class="link-btn" type="button" data-account="register">Create a free account</button></p>`,
      register: `
        <h2>Create your free account</h2>
        <p class="muted">So DOROTHY and the Via-Protege team can help you. No cost, ever.</p>
        <form id="authForm" data-mode="register" novalidate>
          <label class="field"><span>Your name</span><input type="text" name="name" required autocomplete="name" maxlength="80" value="${esc(state.profile.name)}" /></label>
          <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="email" maxlength="254" value="${esc(state.profile.email)}" /></label>
          <label class="field"><span>Password</span><input type="password" name="password" required minlength="10" autocomplete="new-password" maxlength="200" /></label>
          <label class="field"><span>Password again</span><input type="password" name="password2" required minlength="10" autocomplete="new-password" maxlength="200" /></label>
          ${pwTips}
          <button class="btn block" type="submit">Create account</button>
        </form>
        <p class="center muted small">Already have one? <button class="link-btn" type="button" data-account="login">Sign in</button></p>`,
      forgot: `
        <h2>Reset your password</h2>
        <p class="muted">Enter your email. If it has an account, we'll send a reset link that works for 30 minutes.</p>
        <form id="authForm" data-mode="forgot" novalidate>
          <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="email" maxlength="254" /></label>
          <button class="btn block" type="submit">Send reset link</button>
        </form>
        <p class="center"><button class="link-btn" type="button" data-account="login">Back to sign in</button></p>`,
      reset: `
        <h2>Choose a new password</h2>
        <form id="authForm" data-mode="reset" novalidate>
          <label class="field"><span>New password</span><input type="password" name="password" required minlength="10" autocomplete="new-password" maxlength="200" /></label>
          <label class="field"><span>New password again</span><input type="password" name="password2" required minlength="10" autocomplete="new-password" maxlength="200" /></label>
          ${pwTips}
          <button class="btn block" type="submit">Save new password</button>
        </form>`
    };
    return `<div class="card">${back}<div class="center" style="margin:6px 0"><img class="avatar" src="dorothy.svg" alt="" /></div>${views[accountMode] || views.login}
      <p class="small muted center" id="authMsg" role="alert"></p></div>`;
  }
  const STATUS_LABEL = { open: ["With the team", ""], waiting_on_user: ["New reply ✨", "hot"], resolved: ["Resolved", "ok"] };
  function renderTickets() {
    const back = `<button class="link-btn" type="button" data-goto="me">← Back</button>`;
    if (!me) return `<div class="card">${back}<h2>My tickets</h2><p class="muted">Sign in to see your support tickets.</p><button class="btn" type="button" data-account="login">Sign in</button></div>`;
    return `
      <div class="card">${back}
        <div class="between"><h2>💬 My tickets</h2><button class="btn sm warm" type="button" data-ticket-new="1">+ Ask the team</button></div>
        <p class="muted">A real person from the Via-Protege team reads every ticket. You'll get an email when they reply.</p>
      </div>
      ${tickets === null ? `<div class="empty">Loading…</div>` : tickets.length ? `<div class="list">${tickets.map(t => {
        const [label, cls] = STATUS_LABEL[t.status] || [t.status, ""];
        return `<button class="item tcard" type="button" data-ticket="${esc(t.id)}">
          <div class="between"><b>${esc(t.subject)}</b><span class="chip ${cls}">${esc(label)}</span></div>
          <div class="muted small">#${esc(t.ref)} · ${esc(t.category)} · updated ${esc(when(t.updated_at))}</div></button>`;
      }).join("")}</div>` : `<div class="empty"><span class="em">📭</span>No tickets yet. If you need a person, tap "Ask the team".</div>`}`;
  }
  function fmtMsg(t) {
    return esc(t)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(\b1-\d{3}-\d{3}-\d{4}\b|\b\d{3}-\d{3}-\d{4}\b|\b2-1-1\b|\b911\b|\b988\b)/g, m => `<a href="tel:${m.replace(/\D/g, "")}">${m}</a>`)
      .replace(/\n/g, "<br>");
  }
  function msgBubble(role, body, label) {
    if (role === "user" || role === "me") return `<div class="msg me"><div class="b">${fmtMsg(body)}</div></div>`;
    const isStaff = role === "staff";
    return `<div class="msg ${isStaff ? "staff" : "them"}">
      ${isStaff ? `<div class="avatar sm" style="display:grid;place-items:center;background:var(--sun);border-radius:50%;font-weight:800">SC</div>` : `<img class="avatar sm" src="dorothy.svg" alt="" />`}
      <div class="b"><div class="who">${esc(label || (isStaff ? "Via-Protege team" : "DOROTHY"))}</div>${fmtMsg(body)}</div></div>`;
  }
  function crisisBanner() {
    return `<div class="crisis" role="alert"><b>You matter, and help is available right now.</b>
      <div class="row">
        <a class="btn sm danger" href="tel:911">📞 911 Emergency</a>
        <a class="btn sm danger" href="tel:988">💬 988 Crisis Line</a>
        <a class="btn sm danger" href="tel:5095829841">🛡️ DV Line 509-582-9841</a>
      </div></div>`;
  }
  function renderTicket() {
    const back = `<button class="link-btn" type="button" data-goto="tickets">← My tickets</button>`;
    if (!ticketView) return `<div class="card">${back}<div class="empty">Loading…</div></div>`;
    const { ticket: t, messages, crisis } = ticketView;
    const [label, cls] = STATUS_LABEL[t.status] || [t.status, ""];
    return `
      <div class="card">${back}
        <div class="between"><h2>${esc(t.subject)}</h2><span class="chip ${cls}">${esc(label)}</span></div>
        <p class="muted small">Ticket #${esc(t.ref)} · ${esc(t.category)}</p>
        ${crisis ? crisisBanner() : ""}
      </div>
      <div class="card">${messages.map(m => msgBubble(m.author_role, m.body) + `<div class="muted small" style="margin:-6px 0 10px;${m.author_role === "user" ? "text-align:right" : "padding-left:42px"}">${esc(when(m.created_at))}</div>`).join("")}</div>
      <div class="card">
        <label class="field"><span>Add a message</span><textarea id="ticketReply" rows="3" maxlength="5000" placeholder="Add details or answer the team…"></textarea></label>
        <button class="btn block" type="button" id="ticketSend">Send</button>
      </div>`;
  }
  function renderStatement() {
    return `
      <div class="card no-print">
        <button class="link-btn" type="button" data-goto="me">← Back</button>
        <h2>📝 Zero-Income Statement</h2>
        <div class="warning">Agencies may require their own form or a notarized statement. This is a personal worksheet, not legal advice. Call to confirm what they accept.</div>
        <div class="row">
          <button class="btn" type="button" id="copyStmt">Copy text</button>
          <button class="btn secondary" type="button" id="printStmt">Print</button>
          <button class="btn ghost" type="button" data-goto="me">Edit my info</button>
        </div>
      </div>
      <div class="card"><div class="statement">${esc(statementText())}</div></div>`;
  }

  function render(focusId) {
    const views = {
      home: renderHome, housing: renderHousing, jobs: renderJobs, checklist: renderChecklist, resume: renderResume,
      me: renderMe, account: renderAccount, tickets: renderTickets, ticket: renderTicket, statement: renderStatement
    };
    document.getElementById("app").innerHTML = (views[tab] || renderHome)();
    renderNav();
    bind(focusId);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.querySelectorAll(".ring .bar").forEach(b => b.setAttribute("stroke-dashoffset", b.dataset.offset));
    }));
  }

  /* ========== Actions ========== */
  function updateTrack(kind, id, patch) {
    const store = kind === "h" ? state.housing : state.jobs;
    const cur = kind === "h" ? hTrack(id) : jTrack(id);
    store[id] = { ...cur, ...patch };
    saveState();
    return cur;
  }
  async function handleResumeUpload(file) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast("That file is over 10 MB. Try a smaller PDF or photo.");
    if (!RESUME_TYPES.test(file.name) && !/^image\//.test(file.type)) return toast("Please choose a PDF, Word file or photo.");
    try {
      await FileStore.put("resume", { name: file.name.slice(0, 120), type: file.type, size: file.size, added: Date.now(), blob: file });
      await loadResumeMeta();
      if (!state.checks["c-resume"]) { state.checks["c-resume"] = true; saveState(); }
      celebrate("Resume saved on this phone 🎉", true);
      render();
    } catch { toast("Couldn't save the file. Your phone's storage may be full."); }
  }
  async function openResumeFile(mode) {
    const rec = await FileStore.get("resume");
    if (!rec) return toast("No resume saved yet.");
    if (mode === "share") {
      const f = new File([rec.blob], rec.name, { type: rec.type || "application/octet-stream" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: "My resume" }); } catch { /* cancelled */ }
      } else toast("Sharing files isn't supported here. Try Download.");
      return;
    }
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement("a");
    a.href = url;
    if (mode === "download") a.download = rec.name; else { a.target = "_blank"; a.rel = "noopener"; }
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  async function submitAuth(form) {
    const f = Object.fromEntries(new FormData(form));
    const msg = document.getElementById("authMsg");
    const btn = form.querySelector("button[type=submit]");
    const say = t => { msg.textContent = t; };
    if ((form.dataset.mode === "register" || form.dataset.mode === "reset") && f.password !== f.password2) return say("Those passwords don't match. Please try again.");
    btn.disabled = true; say("One moment…");
    try {
      if (form.dataset.mode === "login" || form.dataset.mode === "register") {
        const data = await api.call(`/auth/${form.dataset.mode}`, { method: "POST", body: { name: f.name, email: f.email, password: f.password } });
        me = data.user;
        online = true;
        if (form.dataset.mode === "register") celebrate("Welcome! Your account is ready 🎉", true); else toast(`Welcome back, ${me.name || ""} 👋`);
        refreshTickets(false);
        if (pendingChat) { pendingChat = false; setTab("home"); openChat(); } else setTab("me");
      } else if (form.dataset.mode === "forgot") {
        const data = await api.call("/auth/forgot", { method: "POST", body: { email: f.email } });
        say(data.message); btn.disabled = false;
      } else if (form.dataset.mode === "reset") {
        const data = await api.call("/auth/reset", { method: "POST", body: { token: resetToken, password: f.password } });
        resetToken = ""; accountMode = "login"; render(); toast(data.message);
      }
    } catch (e) { say(e.message); btn.disabled = false; }
  }

  function bind(focusId) {
    const $ = id => document.getElementById(id);
    document.querySelectorAll("[data-goto]").forEach(el => el.addEventListener("click", e => {
      e.preventDefault();
      setTab(el.dataset.goto, el.dataset.id || undefined);
    }));
    document.querySelectorAll("[data-chat]").forEach(el => el.onclick = () => openChat());
    document.querySelectorAll("[data-account]").forEach(el => el.onclick = () => { accountMode = el.dataset.account; setTab("account"); });
    document.querySelectorAll("[data-hf]").forEach(b => b.onclick = () => { hFilter = b.dataset.hf; render(); });
    document.querySelectorAll("[data-jf]").forEach(b => b.onclick = () => { jFilter = b.dataset.jf; render(); });

    // Trackers
    document.querySelectorAll("[data-status]").forEach(el => el.onchange = () => {
      const [kind, id] = el.dataset.status.split(":");
      const before = updateTrack(kind, id, { status: el.value });
      if (BIG_STEPS.includes(el.value) && before.status !== el.value) {
        celebrate(el.value === "Offer" ? "A job offer! Amazing! 🎉" : el.value.startsWith("Interview") ? "An interview! You've got this 💪" : "Big step! Proud of you 🎉", el.value === "Offer");
      }
      render(id);
    });
    document.querySelectorAll("[data-follow]").forEach(el => el.onchange = () => { const [k, id] = el.dataset.follow.split(":"); updateTrack(k, id, { followUp: el.value }); toast("Follow-up date saved"); });
    document.querySelectorAll("[data-track]").forEach(el => el.onchange = () => {
      const [k, id, key] = el.dataset.track.split(":");
      updateTrack(k, id, { [key]: el.value });
      toast(`${JOB_FIELDS.find(f => f.key === key).label} saved`);
    });
    document.querySelectorAll("[data-notes]").forEach(el => el.onchange = () => { const [k, id] = el.dataset.notes.split(":"); updateTrack(k, id, { notes: el.value.slice(0, 2000) }); toast("Notes saved"); });
    document.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      const [k, id] = el.dataset.del.split(":");
      if (k === "h") { state.customHousing = state.customHousing.filter(x => x.id !== id); delete state.housing[id]; }
      else { state.customJobs = state.customJobs.filter(x => x.id !== id); delete state.jobs[id]; }
      saveState(); render();
    });
    const addC = $("addCustom");
    if (addC) addC.onclick = () => {
      const name = $("cName").value.trim();
      if (!name) return toast("Please add a name");
      const kind = addC.dataset.kind;
      const webRaw = $("cWeb") ? $("cWeb").value.trim() : "";
      const website = webRaw ? safeUrl(/^https?:\/\//i.test(webRaw) ? webRaw : "https://" + webRaw) : "";
      if (webRaw && !website) return toast("That website address doesn't look right");
      const item = sanitizeState({ [kind === "h" ? "customHousing" : "customJobs"]: [{
        id: `custom-${kind}-${Date.now()}`, name, phone: $("cPhone").value.trim(), city: $("cCity") ? $("cCity").value.trim() : "", website, about: $("cAbout").value.trim()
      }] })[kind === "h" ? "customHousing" : "customJobs"][0];
      (kind === "h" ? state.customHousing : state.customJobs).push(item);
      saveState(); toast("Added to your tracker ✓"); render();
    };
    document.querySelectorAll("[data-check]").forEach(el => el.onchange = () => {
      state.checks[el.dataset.check] = el.checked;
      saveState();
      if (el.checked) {
        const pr = progress();
        if (pr.checksDone === pr.checksTotal) celebrate("Every document gathered! 🏆", true);
        else celebrate(`Nice! ${pr.checksTotal - pr.checksDone} to go.`);
      }
      render();
    });

    // Resume file
    const fileInput = $("fileInput");
    if (fileInput) {
      $("fileReplace").onclick = () => fileInput.click();
      fileInput.onchange = () => handleResumeUpload(fileInput.files[0]);
      $("fileView") && ($("fileView").onclick = () => openResumeFile("view"));
      $("fileDownload") && ($("fileDownload").onclick = () => openResumeFile("download"));
      $("fileShare") && ($("fileShare").onclick = () => openResumeFile("share"));
      $("fileDelete") && ($("fileDelete").onclick = async () => {
        if (!confirm("Delete the resume file saved on this phone?")) return;
        await FileStore.del("resume"); resumeFile = null; toast("Deleted"); render();
      });
    }
    // Resume builder: typing saves without redrawing, so the keyboard stays put.
    document.querySelectorAll("[data-prof]").forEach(el => el.oninput = () => { state.profile[el.dataset.prof] = el.value; saveState(); });
    document.querySelectorAll("[data-r]").forEach(el => el.oninput = () => { state.resume[el.dataset.r] = el.value; saveState(); });
    document.querySelectorAll("[data-rj]").forEach(el => el.oninput = () => { const [i, f] = el.dataset.rj.split(":"); state.resume.jobs[i][f] = el.value; saveState(); });
    document.querySelectorAll("[data-re]").forEach(el => el.oninput = () => { const [i, f] = el.dataset.re.split(":"); state.resume.education[i][f] = el.value; saveState(); });
    document.querySelectorAll("[data-goal-ex]").forEach(el => el.onclick = () => { state.resume.goal = GOAL_EXAMPLES[el.dataset.goalEx]; saveState(); render(); });
    document.querySelectorAll("[data-duty]").forEach(el => el.onclick = () => {
      const [i, k] = el.dataset.duty.split(":");
      const j = state.resume.jobs[i];
      j.duties = (j.duties.trim() ? j.duties.trim() + "\n" : "") + DUTY_EXAMPLES[k];
      saveState(); render();
    });
    document.querySelectorAll("[data-job-del]").forEach(el => el.onclick = () => { state.resume.jobs.splice(+el.dataset.jobDel, 1); saveState(); render(); });
    document.querySelectorAll("[data-edu-del]").forEach(el => el.onclick = () => { state.resume.education.splice(+el.dataset.eduDel, 1); saveState(); render(); });
    $("jobAdd") && ($("jobAdd").onclick = () => { state.resume.jobs.push({ title: "", employer: "", city: "", start: "", end: "", duties: "" }); saveState(); render(); });
    $("eduAdd") && ($("eduAdd").onclick = () => { state.resume.education.push({ school: "", what: "", year: "" }); saveState(); render(); });
    document.querySelectorAll("[data-skill]").forEach(el => el.onclick = () => {
      const k = el.dataset.skill, list = state.resume.skills;
      const i = list.indexOf(k);
      if (i >= 0) list.splice(i, 1); else list.push(k);
      saveState();
      el.classList.toggle("on", i < 0); el.setAttribute("aria-pressed", String(i < 0));
    });
    $("skillAdd") && ($("skillAdd").onclick = () => {
      const v = $("skillNew").value.trim().slice(0, 60);
      if (v && !state.resume.skills.includes(v)) { state.resume.skills.push(v); saveState(); render(); }
    });
    document.querySelectorAll("[data-rstep]").forEach(el => el.onclick = () => { state.resume.step = +el.dataset.rstep; saveState(); render(); });
    $("rBack") && ($("rBack").onclick = () => { state.resume.step = Math.max(0, state.resume.step - 1); saveState(); render(); });
    $("rNext") && ($("rNext").onclick = () => {
      state.resume.step = Math.min(R_STEPS.length - 1, state.resume.step + 1); saveState(); render();
      if (state.resume.step === R_STEPS.length - 1) confetti(40);
    });
    $("rRestart") && ($("rRestart").onclick = () => { state.resume.step = 0; saveState(); render(); });
    $("resumePrint") && ($("resumePrint").onclick = () => window.print());
    $("resumeCopy") && ($("resumeCopy").onclick = () => copyText(resumeText()));
    $("resumePolish") && ($("resumePolish").onclick = () => openChat(
      "Can you help me polish my resume? Point out what to improve and suggest stronger wording. Here it is:\n\n" + resumeText()));
    $("resumeDone") && ($("resumeDone").onclick = () => { state.checks["c-resume"] = true; saveState(); celebrate("Resume done! You're ready to apply 🎉", true); render(); });

    // Profile
    $("saveProfile") && ($("saveProfile").onclick = () => {
      state.profile = sanitizeState({ profile: {
        name: $("pName").value.trim(), phone: $("pPhone").value.trim(), email: $("pEmail").value.trim(),
        city: $("pCity").value, situation: $("pSit").value, household: $("pHH").value,
        income: $("pIncome").value.trim(), zeroIncome: $("pZero").checked, notes: $("pNotes").value.trim()
      } }).profile;
      saveState(); toast("Saved ✓");
    });
    $("copyTasks") && ($("copyTasks").onclick = () => copyText(tasksText()));
    $("copyStmt") && ($("copyStmt").onclick = () => copyText(statementText()));
    $("printStmt") && ($("printStmt").onclick = () => window.print());

    // Backup
    $("exportBtn") && ($("exportBtn").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "tri-cities-assistant-backup.json";
      a.click();
      toast("Backup downloaded. The resume file isn't included.");
    });
    const importFile = $("importFile");
    $("importBtn") && ($("importBtn").onclick = () => importFile.click());
    if (importFile) importFile.onchange = () => {
      const f = importFile.files?.[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) return toast("That file is too big to be a backup.");
      const r = new FileReader();
      r.onload = () => {
        try {
          state = sanitizeState(JSON.parse(r.result));
          saveState(); toast("Backup restored ✓"); render();
        } catch { toast("That doesn't look like a backup file."); }
      };
      r.readAsText(f);
    };
    $("eraseBtn") && ($("eraseBtn").onclick = async () => {
      if (!confirm("Erase everything saved on this phone, including your resume file?")) return;
      state = defaultState(); saveState();
      try { await FileStore.del("resume"); } catch {}
      resumeFile = null; store.del(CHAT_KEY, session); chat = [];
      toast("Erased"); render();
    });

    // Account
    const authForm = $("authForm");
    if (authForm) authForm.onsubmit = e => { e.preventDefault(); submitAuth(authForm); };
    $("signOut") && ($("signOut").onclick = async () => {
      try { await api.call("/auth/logout", { method: "POST", body: {} }); } catch {}
      me = null; tickets = null; ticketsWithReply = 0; chat = []; store.del(CHAT_KEY, session);
      if (confirm("Also erase your profile, trackers and resume saved on this phone? Choose this on a shared or borrowed device.")) {
        state = defaultState(); saveState();
        try { await FileStore.del("resume"); } catch {}
        resumeFile = null;
        toast("Signed out and erased from this phone"); render();
        return;
      }
      toast("Signed out. See you soon 👋"); render();
    });
    $("delAccount") && ($("delAccount").onclick = async () => {
      if (!confirm("Permanently delete your account and tickets?")) return;
      try {
        await api.call("/auth/account", { method: "DELETE", body: { password: $("delPw").value } });
        me = null; tickets = null; ticketsWithReply = 0; toast("Your account was deleted."); render();
      } catch (e) { toast(e.message); }
    });

    // Tickets
    document.querySelectorAll("[data-ticket-new]").forEach(el => el.onclick = () => openChat(null, "ticket"));
    document.querySelectorAll("[data-ticket]").forEach(el => el.onclick = () => openTicket(el.dataset.ticket));
    $("ticketSend") && ($("ticketSend").onclick = async () => {
      const box = $("ticketReply");
      const message = box.value.trim();
      if (!message) return toast("Write a message first");
      $("ticketSend").disabled = true;
      try {
        const res = await api.call(`/tickets/${ticketView.ticket.id}/messages`, { method: "POST", body: { message } });
        toast("Sent ✓ The team will see it.");
        await openTicket(ticketView.ticket.id, res.crisis);
      } catch (e) { toast(e.message); $("ticketSend").disabled = false; }
    });

    if (focusId) { const el = document.getElementById("item-" + focusId); if (el) el.open = true; }
  }
  async function openTicket(id, crisis = false) {
    ticketView = null;
    setTab("ticket");
    try {
      const data = await api.call(`/tickets/${encodeURIComponent(id)}`);
      ticketView = { ...data, crisis: crisis || (ticketView && ticketView.crisis) };
      if (data.ticket.status === "waiting_on_user") refreshTickets(false);
    } catch (e) { toast(e.message); return setTab("tickets"); }
    if (tab === "ticket") render();
  }

  /* ========== DOROTHY chat sheet ========== */
  let chat = [];
  try { chat = JSON.parse(store.get(CHAT_KEY, session) || "[]").filter(m => m && typeof m.content === "string").slice(-40); } catch { chat = []; }
  let chatMode = "chat";      // "chat" | "ticket"
  let chatBusy = false;
  let chatCrisis = false;
  let pendingChat = false;
  let draft = "";
  const STARTERS = [
    "Where do I start with housing help?",
    "Help me get my resume ready",
    "Is this rental listing a scam?",
    "What documents do I need to apply?",
    "How do I find work in the Tri-Cities?"
  ];
  function saveChat() { store.set(CHAT_KEY, JSON.stringify(chat.slice(-40)), session); }
  function openChat(prefill, mode = "chat") {
    chatMode = mode;
    if (prefill) draft = prefill;
    const sheet = document.getElementById("sheet");
    sheet.hidden = false;
    requestAnimationFrame(() => { sheet.classList.add("open"); document.getElementById("sheetBackdrop").classList.add("open"); });
    renderSheet();
  }
  function closeChat() {
    const sheet = document.getElementById("sheet");
    sheet.classList.remove("open");
    document.getElementById("sheetBackdrop").classList.remove("open");
    setTimeout(() => { if (!sheet.classList.contains("open")) sheet.hidden = true; }, 320);
    document.getElementById("fab").focus();
  }
  function renderSheet() {
    const body = document.getElementById("sheetBody");
    const foot = document.getElementById("sheetFoot");
    document.getElementById("sheetTickets").hidden = !me;
    foot.innerHTML = "";
    if (online === false) {
      body.innerHTML = `${msgBubble("dorothy", "Hi! I'm DOROTHY. I can only chat on the online version of this app. For help right now, dial 2-1-1.")}`;
      return;
    }
    if (!me) {
      body.innerHTML = `${msgBubble("dorothy", "Hi, I'm DOROTHY, your Via-Protege guardian. 🛡️ I can help with housing steps, job searching, resumes, and spotting scams.\n\nTo keep our conversations private and safe, please sign in or create a free account first.")}
        <div class="row" style="padding-left:42px"><button class="btn" type="button" id="chatSignup">Create free account</button><button class="btn secondary" type="button" id="chatSignin">Sign in</button></div>`;
      document.getElementById("chatSignup").onclick = () => { pendingChat = true; closeChat(); accountMode = "register"; setTab("account"); };
      document.getElementById("chatSignin").onclick = () => { pendingChat = true; closeChat(); accountMode = "login"; setTab("account"); };
      return;
    }
    if (!store.get(CONSENT_KEY)) {
      body.innerHTML = `${msgBubble("dorothy", `Hi ${me.name ? me.name.split(" ")[0] : "there"}! Before we talk, one important thing:\n\nWhat you type to me leaves your phone. It goes to Via-Protege's secure server and to Anthropic, the company whose AI powers me, so I can answer. We don't keep a copy of our chat unless you attach it to a support ticket.\n\n**Please never share your Social Security number, bank or card details, or passwords with me.**`)}
        <div style="padding-left:42px"><button class="btn" type="button" id="chatConsent">I understand. Let's talk!</button></div>`;
      document.getElementById("chatConsent").onclick = () => { store.set(CONSENT_KEY, "1"); renderSheet(); };
      return;
    }
    if (chatMode === "ticket") return renderTicketForm(body, foot);
    body.innerHTML = `
      ${chatCrisis ? crisisBanner() : ""}
      ${msgBubble("dorothy", `Hi ${me.name ? me.name.split(" ")[0] : "there"}! I'm DOROTHY. What can I help you with today?`)}
      ${chat.length ? "" : `<div class="starters">${STARTERS.map((q, i) => `<button class="chip pick" type="button" data-starter="${i}">${esc(q)}</button>`).join("")}</div>`}
      ${chat.map(m => msgBubble(m.role === "assistant" ? "dorothy" : "user", m.content)).join("")}
      ${chatBusy ? `<div class="msg them"><img class="avatar sm" src="dorothy.svg" alt="" /><div class="b typing" aria-label="DOROTHY is typing"><span></span><span></span><span></span></div></div>` : ""}
      ${chat.length ? `<p class="center"><button class="link-btn small" type="button" id="chatNew">Start a new chat</button></p>` : ""}`;
    foot.innerHTML = `
      <button class="btn sm warm" type="button" id="chatTeam" title="Send a message to a real person">🙋 Ask the team</button>
      <textarea id="chatInput" rows="1" maxlength="4000" placeholder="Type your question…" aria-label="Message to DOROTHY">${esc(draft)}</textarea>
      <button class="btn" type="button" id="chatSend" ${chatBusy ? "disabled" : ""} aria-label="Send">➤</button>`;
    body.scrollTop = body.scrollHeight;
    const input = document.getElementById("chatInput");
    input.oninput = () => { draft = input.value; input.style.height = "auto"; input.style.height = Math.min(140, input.scrollHeight) + "px"; };
    input.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !/Mobi/.test(navigator.userAgent)) { e.preventDefault(); sendChat(); } };
    document.getElementById("chatSend").onclick = sendChat;
    document.getElementById("chatTeam").onclick = () => { chatMode = "ticket"; renderSheet(); };
    body.querySelectorAll("[data-starter]").forEach(b => b.onclick = () => { draft = STARTERS[b.dataset.starter]; sendChat(); });
    const nw = document.getElementById("chatNew");
    if (nw) nw.onclick = () => { chat = []; chatCrisis = false; saveChat(); renderSheet(); };
    if (!/Mobi/.test(navigator.userAgent)) input.focus();
  }
  async function sendChat() {
    const text = draft.trim();
    if (!text || chatBusy) return;
    chat.push({ role: "user", content: text.slice(0, 4000) });
    if (looksLikeCrisis(text)) chatCrisis = true; // show help now, before the server answers
    draft = ""; chatBusy = true; saveChat(); renderSheet();
    try {
      const res = await api.call("/chat", { method: "POST", body: { messages: chat.slice(-20) } });
      chat.push({ role: "assistant", content: res.reply });
      if (res.crisis) chatCrisis = true;
    } catch (e) {
      chat.push({ role: "assistant", content: e.message || "Something went wrong. Please try again." });
      if (e.data?.crisis) chatCrisis = true;
      if (e.status === 401) { me = null; }
    }
    chatBusy = false; saveChat(); renderSheet();
  }
  function renderTicketForm(body, foot) {
    const cats = [["housing", "🏠 Housing"], ["jobs", "💼 Jobs"], ["resume", "📄 Resume"], ["documents", "🗂️ Documents"], ["safety", "🛡️ Safety or scams"], ["account", "🔐 My account"], ["other", "💬 Something else"]];
    body.innerHTML = `
      ${msgBubble("dorothy", "I'll pass this to the Via-Protege team. A real person will read it and reply in the app, and you'll get an email when they do.")}
      <div class="card" style="animation:none">
        <label class="field"><span>Short subject</span><input type="text" id="tSubject" maxlength="120" placeholder="Example: Need help with a deposit" /></label>
        <label class="field"><span>What's it about?</span><select id="tCat">${cats.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>
        <label class="field"><span>How can we help?</span><textarea id="tMsg" rows="5" maxlength="5000" placeholder="Tell us what's going on and any deadlines.">${esc(draft)}</textarea></label>
        ${chat.length ? `<label class="check-row" style="border:none"><input type="checkbox" id="tChat" checked /><span>Include my chat with DOROTHY so the team has the background</span></label>` : ""}
        <p class="small muted">Please don't include your Social Security number or bank details.</p>
        <div class="row"><button class="btn warm" type="button" id="tSend">Send to the team</button><button class="btn ghost" type="button" id="tCancel">Back to chat</button></div>
      </div>`;
    document.getElementById("tCancel").onclick = () => { chatMode = "chat"; renderSheet(); };
    document.getElementById("tSend").onclick = async () => {
      const subject = document.getElementById("tSubject").value.trim();
      const message = document.getElementById("tMsg").value.trim();
      if (!subject || !message) return toast("Please add a subject and a message");
      const btn = document.getElementById("tSend");
      btn.disabled = true;
      try {
        const res = await api.call("/tickets", { method: "POST", body: {
          subject, message, category: document.getElementById("tCat").value,
          includeChat: !!document.getElementById("tChat")?.checked, transcript: chat.slice(-20)
        } });
        draft = ""; chatMode = "chat";
        closeChat();
        celebrate("Sent! The team will reply soon 💌", true);
        tickets = null;
        refreshTickets(false);
        openTicket(res.ticket.id, res.crisis);
      } catch (e) { toast(e.message); btn.disabled = false; }
    };
  }

  /* ========== Boot ========== */
  applyTheme();
  document.getElementById("themeBtn").onclick = toggleTheme;
  document.getElementById("fab").onclick = () => openChat();
  document.getElementById("sheetClose").onclick = closeChat;
  document.getElementById("sheetBackdrop").onclick = closeChat;
  document.getElementById("sheetTickets").onclick = () => { closeChat(); setTab("tickets"); refreshTickets(); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.getElementById("sheet").classList.contains("open")) closeChat(); });

  const hash = location.hash;
  if (hash.startsWith("#reset=")) {
    resetToken = hash.slice(7, 120);
    accountMode = "reset";
    tab = "account";
    history.replaceState(null, "", location.pathname); // keep the reset token out of history
  } else if (hash === "#tickets") {
    tab = "tickets";
    history.replaceState(null, "", location.pathname);
  }
  render();
  if (!store.get("tc-seen", session)) { document.getElementById("fab").classList.add("wiggle"); store.set("tc-seen", "1", session); }
  Promise.all([checkServer(), loadResumeMeta()]).then(() => render());

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

})();

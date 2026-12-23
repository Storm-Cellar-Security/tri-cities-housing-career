// Job card fields, tested by running the real public/app.js against a tiny stand-in page.
// No server needed: node --test tests/job-card.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const STORE_KEY = "tc-housing-career-v1";
const JOB = "worksource";
const FIELDS = {
  dateApplied: "2026-12-20",
  jobRef: "https://example.com/jobs/R-1042?a=1&b=2",
  contact: "Sam <hiring>",
  resumeUsed: 'Warehouse "v2"',
};
const EMPTY = { dateApplied: "", jobRef: "", contact: "", resumeUsed: "" };

const unesc = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function element() {
  return {
    dataset: {}, style: {}, innerHTML: "", textContent: "", value: "",
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {}, setAttribute() {},
  };
}

// Starts the app with this saved data and opens a tab.
function openApp(tab, saved) {
  const data = new Map(saved ? [[STORE_KEY, JSON.stringify(saved)]] : []);
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const parts = Object.fromEntries(
    ["app", "nav", "toast", "themeBtn", "fab", "sheetClose", "sheetBackdrop", "sheetTickets"].map((id) => [id, element()]));
  const latest = {}; // selector -> elements the app last looked up (and attached handlers to)
  const find = (html, attr) => [...html.matchAll(new RegExp(`<[a-z]+\\b[^>]*\\bdata-${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => {
    const el = element();
    el.dataset[attr] = unesc(m[1]);
    el.value = unesc(/\bvalue="([^"]*)"/.exec(m[0])?.[1] ?? "");
    return el;
  });
  const document = {
    documentElement: element(), querySelector: element, addEventListener() {},
    getElementById: (id) => parts[id] ?? null,
    querySelectorAll: (sel) => {
      const attr = /^\[data-(\w+)\]$/.exec(sel)?.[1];
      return (latest[sel] = sel === "#nav button" ? find(parts.nav.innerHTML, "tab") : attr ? find(parts.app.innerHTML, attr) : []);
    },
  };
  vm.runInNewContext(SOURCE, {
    document, URL, localStorage: storage, navigator: {}, location: { hash: "", pathname: "/" },
    window: { sessionStorage: storage, scrollTo() {} },
    matchMedia: () => ({ matches: false }), requestAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {},
    fetch: () => new Promise(() => {}),
  });
  latest["#nav button"].find((b) => b.dataset.tab === tab).onclick();
  const inputs = () => latest["[data-track]"] ?? [];
  return {
    inputs,
    input: (name) => inputs().find((el) => el.dataset.track === `j:${JOB}:${name}`),
    choose: (sel, value) => { const el = latest[sel].find((e) => Object.values(e.dataset)[0] === `j:${JOB}`); el.value = value; el.onchange(); },
    saved: () => JSON.parse(data.get(STORE_KEY)),
  };
}

test("a job card with nothing saved shows the four fields empty", () => {
  const app = openApp("jobs");
  for (const name of Object.keys(FIELDS)) assert.equal(app.input(name)?.value, "", name);
});

test("housing cards don't get the job fields", () => {
  assert.equal(openApp("housing").inputs().length, 0);
});

test("the four fields save and come back after a reload", () => {
  const app = openApp("jobs");
  for (const [name, value] of Object.entries(FIELDS)) {
    const el = app.input(name);
    assert.ok(el, `${name} is on the card`);
    el.value = value;
    el.onchange();
  }
  assert.deepEqual(app.saved().jobs[JOB], { status: "Not started", followUp: "", notes: "", ...FIELDS });
  const again = openApp("jobs", app.saved());
  for (const [name, value] of Object.entries(FIELDS)) assert.equal(again.input(name).value, value, name);
});

test("a first save on a job includes the empty defaults", () => {
  const app = openApp("jobs");
  app.choose("[data-follow]", "2026-12-30");
  assert.deepEqual(app.saved().jobs[JOB], { status: "Not started", followUp: "2026-12-30", notes: "", ...EMPTY });
});

test("data saved before these fields existed keeps working", () => {
  const old = { status: "Applied", followUp: "2026-12-30", notes: "Called" };
  const app = openApp("jobs", { jobs: { [JOB]: old } });
  app.choose("[data-follow]", "2026-12-31");
  assert.deepEqual(app.saved().jobs[JOB], { ...old, followUp: "2026-12-31", ...EMPTY });
});

test("bad saved values are cleaned up", () => {
  const app = openApp("jobs", { jobs: { [JOB]: { status: "Applied", dateApplied: "soon", contact: "x".repeat(5000) } } });
  assert.equal(app.input("dateApplied")?.value, "");
  assert.equal(app.input("contact").value.length, 120);
});

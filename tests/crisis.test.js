// Crisis screen checks. No server needed: node --test tests/crisis.test.js
// The app (public/app.js) and the server (worker/dorothy.js) each run the same
// keyword screen, so crisis help shows even when the server or the AI is down.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function patternsFrom(file) {
  const src = readFileSync(new URL(file, import.meta.url), "utf8");
  const m = /const CRISIS_PATTERNS = (\[[\s\S]*?\]);/.exec(src);
  assert.ok(m, `CRISIS_PATTERNS not found in ${file}`);
  return { text: m[1].replace(/\s+/g, ""), list: new Function(`return ${m[1]}`)() };
}

const app = patternsFrom("../public/app.js");
const server = patternsFrom("../worker/dorothy.js");
const looksLikeCrisis = (t) => app.list.some((re) => re.test(t));

test("app and server use the same crisis keywords", () => {
  assert.equal(app.text, server.text);
});

test("crisis phrases are caught", () => {
  for (const t of ["I want to die", "thinking about suicide", "my boyfriend hits me", "I'm not safe at home", "I keep hurting myself"]) {
    assert.ok(looksLikeCrisis(t), t);
  }
});

test("everyday questions are not flagged", () => {
  for (const t of ["Where do I start with housing help?", "Help me get my resume ready", "What documents do I need?"]) {
    assert.ok(!looksLikeCrisis(t), t);
  }
});

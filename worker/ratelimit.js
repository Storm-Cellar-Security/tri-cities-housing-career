import { nowSec } from "./http.js";

// Fixed-window counter stored in D1. Returns true while under the limit.
// Each call counts as one use.
export async function hit(db, key, limit, windowSec) {
  const now = nowSec();
  const windowStart = now - (now % windowSec);
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, window_start, count) VALUES (?1, ?2, 1)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN window_start = ?2 THEN count + 1 ELSE 1 END,
         window_start = ?2
       RETURNING count`
    )
    .bind(key, windowStart)
    .first();
  return row.count <= limit;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

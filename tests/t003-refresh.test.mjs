// FROZEN — DO NOT MODIFY
// T-003 Refresh behaviour. Enforces SC-5, A-007.
import { test } from "node:test";
import assert from "node:assert/strict";
import { choiceAt, nextIndex, loadIndex, saveIndex } from "../src/core/refresh.js";

const day = { pick: 10, shortlist: [11, 12, 13] };
const memStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m }; };

test("T-003a index 0 is the pick, then the shortlist in order, each exactly once (SC-5)", () => {
  const seen = [];
  let i = 0;
  while (i !== null) { seen.push(choiceAt(day, i)); i = nextIndex(day, i); }
  assert.deepEqual(seen, [10, 11, 12, 13]);
});

test("T-003b out-of-range indices are rejected", () => {
  assert.throws(() => choiceAt(day, 4), RangeError);
  assert.throws(() => choiceAt(day, -1), RangeError);
  assert.throws(() => choiceAt(day, 1.5), RangeError);
});

test("T-003c the position is remembered per date on this device", () => {
  const s = memStorage();
  assert.equal(loadIndex(s, "2026-12-01", day), 0);
  assert.equal(saveIndex(s, "2026-12-01", 2), true);
  assert.equal(loadIndex(s, "2026-12-01", day), 2);
  assert.equal(loadIndex(s, "2026-12-02", day), 0, "another date starts at the pick");
});

test("T-003d storage failures and bad stored values fall back to the pick, never throw", () => {
  const throwing = { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("QuotaExceededError"); } };
  assert.equal(loadIndex(throwing, "2026-12-01", day), 0);
  assert.equal(saveIndex(throwing, "2026-12-01", 1), false);
  assert.equal(loadIndex(null, "2026-12-01", day), 0);
  const s = memStorage();
  for (const bad of ["9", "-1", "abc", "1.5", ""]) {
    s.setItem("daily-listening:refresh:2026-12-01", bad);
    assert.equal(loadIndex(s, "2026-12-01", day), 0, `bad value ${JSON.stringify(bad)}`);
  }
});

test("T-003e storage key is namespaced and holds only the index", () => {
  const s = memStorage();
  saveIndex(s, "2026-12-01", 3);
  assert.deepEqual([...s._m.entries()], [["daily-listening:refresh:2026-12-01", "3"]]);
});

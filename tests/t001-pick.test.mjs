// FROZEN — DO NOT MODIFY
// T-001 pick logic. Enforces SC-1, SC-3, SC-4, SC-7, A-006, A-016, A-017; claims C-004.
import { test } from "node:test";
import assert from "node:assert/strict";
import { uniqueAlbums, blockedByHistory, buildSchedule, HISTORY_WINDOW_DAYS, SHORTLIST_SIZE, LOOKAHEAD_DAYS } from "../src/core/pick.js";
import { hashSeed, mulberry32, seededShuffle } from "../src/core/prng.js";
import { addDays } from "../src/core/london.js";

const album = (id) => ({ releaseId: id, title: `Album ${id}`, artists: [`Artist ${id}`], year: 1970 + (id % 50), coverImage: null });
const albums = (n, from = 1) => Array.from({ length: n }, (_, i) => album(from + i));

test("T-001b PRNG is deterministic and well-formed (SC-1)", () => {
  assert.equal(hashSeed("daily-listening:2026-12-01"), hashSeed("daily-listening:2026-12-01"));
  assert.notEqual(hashSeed("daily-listening:2026-12-01"), hashSeed("daily-listening:2026-12-02"));
  assert.equal(hashSeed(""), 2166136261, "FNV-1a offset basis for the empty string");
  assert.equal(hashSeed("a"), 0xe40c292c, "FNV-1a 32-bit of 'a'");
  const r = mulberry32(42);
  const xs = Array.from({ length: 1000 }, () => r());
  assert.ok(xs.every((x) => x >= 0 && x < 1));
  const r2 = mulberry32(42);
  assert.deepEqual(Array.from({ length: 1000 }, () => r2()), xs);
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const s1 = seededShuffle(items, "x");
  assert.deepEqual(seededShuffle(items, "x"), s1);
  assert.deepEqual([...s1].sort((a, b) => a - b), items, "a permutation");
  assert.deepEqual(items, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "input not mutated");
});

test("T-001c duplicate copies of a release count once, sorted by id (A-017)", () => {
  const u = uniqueAlbums([album(5), album(2), album(5), album(9)]);
  assert.deepEqual(u.map((a) => a.releaseId), [2, 5, 9]);
});

test("T-001d history window covers date-730 to date inclusive (SC-3 boundary)", () => {
  const d = "2026-12-01";
  const listened = [
    { date: addDays(d, -730), releaseId: 1 },
    { date: addDays(d, -731), releaseId: 2 },
    { date: d, releaseId: 3 },
    { date: addDays(d, 1), releaseId: 4 },
  ];
  const b = blockedByHistory(listened, d);
  assert.ok(b.has(1));
  assert.ok(!b.has(2));
  assert.ok(b.has(3));
  assert.ok(!b.has(4), "future-dated history does not block");
});

test("T-001e same input gives the same schedule; schedule shape; constants (SC-1, SC-3, SC-5, SC-7, A-016)", () => {
  const input = { albums: albums(50), picks: [], listened: [], startDate: "2026-12-01", previous: null };
  const a = buildSchedule(structuredClone(input));
  assert.equal(HISTORY_WINDOW_DAYS, 730);
  assert.equal(SHORTLIST_SIZE, 10);
  assert.equal(LOOKAHEAD_DAYS, 7);
  const b = buildSchedule(structuredClone(input));
  assert.deepEqual(a, b);
  assert.equal(a.days.length, 7);
  a.days.forEach((day, i) => {
    assert.equal(day.date, addDays("2026-12-01", i));
    assert.equal(day.shortlist.length, 10);
    assert.ok(!day.shortlist.includes(day.pick));
    assert.equal(new Set(day.shortlist).size, 10);
    assert.equal(day.relaxed, false);
  });
  assert.equal(new Set(a.days.map((d) => d.pick)).size, 7, "no repeat within the lookahead");
  assert.deepEqual(a.picksToRecord, [{ date: "2026-12-01", releaseId: a.days[0].pick }]);
});

test("T-001f listened albums within 730 days are never picked or shortlisted (SC-3)", () => {
  // Amended by D-026: 40 albums, so 20 stay eligible, above the relaxed threshold of 11.
  const all = albums(40);
  const listened = all.slice(0, 20).map((a, i) => ({ date: addDays("2026-12-01", -10 - i * 30), releaseId: a.releaseId }));
  const s = buildSchedule({ albums: all, picks: [], listened, startDate: "2026-12-01", previous: null });
  const blocked = new Set(listened.filter((l) => l.date >= addDays("2026-12-07", -730)).map((l) => l.releaseId));
  for (const day of s.days) {
    const dayBlocked = blockedByHistory(listened, day.date);
    assert.ok(!dayBlocked.has(day.pick));
    for (const id of day.shortlist) assert.ok(!dayBlocked.has(id));
  }
  assert.ok(blocked.size > 0);
});

test("T-001g no album is picked twice until every eligible album has been picked; then least recently picked first (SC-4)", () => {
  const all = albums(12);
  let picks = [];
  let previous = null;
  const seen = [];
  let date = "2026-12-01";
  for (let i = 0; i < 30; i++) {
    const s = buildSchedule({ albums: all, picks, listened: [], startDate: date, previous });
    picks = picks.concat(s.picksToRecord);
    previous = s.days;
    seen.push(s.days[0].pick);
    date = addDays(date, 1);
  }
  assert.equal(new Set(seen.slice(0, 12)).size, 12, "first 12 days use all 12 albums");
  assert.deepEqual(seen.slice(12, 24), seen.slice(0, 12), "second cycle reuses albums in least-recently-picked order");
  assert.equal(picks.length, 30);
});

test("T-001h a published day is reused by later runs while still valid (SC-7)", () => {
  const all = albums(40);
  const first = buildSchedule({ albums: all, picks: [], listened: [], startDate: "2026-12-01", previous: null });
  const picks = first.picksToRecord;
  const second = buildSchedule({ albums: all, picks, listened: [], startDate: "2026-12-02", previous: first.days });
  for (const day of second.days.slice(0, 6)) {
    const old = first.days.find((d) => d.date === day.date);
    assert.deepEqual(day, old, `day ${day.date} unchanged`);
  }
});

test("T-001i a published day is replaced if its album left the collection or entered the history (SC-3, SC-7)", () => {
  const all = albums(40);
  const first = buildSchedule({ albums: all, picks: [], listened: [], startDate: "2026-12-01", previous: null });
  const gone = first.days[1].pick;
  const listenedId = first.days[2].pick;
  const second = buildSchedule({
    albums: all.filter((a) => a.releaseId !== gone),
    picks: first.picksToRecord,
    listened: [{ date: "2026-11-30", releaseId: listenedId }],
    startDate: "2026-12-02",
    previous: first.days,
  });
  assert.notEqual(second.days[0].pick, gone);
  assert.notEqual(second.days[1].pick, listenedId);
  for (const day of second.days) {
    assert.ok(!day.shortlist.includes(gone));
    assert.ok(!day.shortlist.includes(listenedId));
  }
});

test("T-001j missed runs: picks shown for skipped dates are recorded at the next run (SC-7, SC-4)", () => {
  const all = albums(40);
  const first = buildSchedule({ albums: all, picks: [], listened: [], startDate: "2026-12-01", previous: null });
  const later = buildSchedule({ albums: all, picks: first.picksToRecord, listened: [], startDate: "2026-12-04", previous: first.days });
  assert.deepEqual(later.picksToRecord, [
    { date: "2026-12-02", releaseId: first.days[1].pick },
    { date: "2026-12-03", releaseId: first.days[2].pick },
    { date: "2026-12-04", releaseId: first.days[3].pick },
  ]);
});

test("T-001o albums shown on missed days count as picked: no repeat while unpicked albums remain (SC-4, SC-7)", () => {
  const all = albums(30);
  for (let k = 0; k < 40; k++) {
    const start = addDays("2026-12-01", k * 3);
    const first = buildSchedule({ albums: all, picks: [], listened: [], startDate: start, previous: null });
    const later = buildSchedule({ albums: all, picks: first.picksToRecord, listened: [], startDate: addDays(start, 3), previous: first.days });
    const shown = [...first.days.slice(0, 3).map((d) => d.pick), ...later.days.map((d) => d.pick)];
    assert.equal(new Set(shown).size, shown.length, `start ${start}: an album repeats within ${shown.length} days`);
  }
});

test("T-001k a collection smaller than the shortlist gives a shorter shortlist, never duplicates", () => {
  const s = buildSchedule({ albums: albums(4), picks: [], listened: [], startDate: "2026-12-01", previous: null });
  for (const day of s.days) {
    assert.equal(day.shortlist.length, 3);
    assert.equal(new Set([day.pick, ...day.shortlist]).size, 4);
  }
});

test("T-001l when the history blocks everything, the least recently listened album is used and the day is marked relaxed", () => {
  const all = albums(3);
  const listened = [
    { date: "2026-11-01", releaseId: 1 },
    { date: "2026-10-01", releaseId: 2 },
    { date: "2026-11-15", releaseId: 3 },
  ];
  const s = buildSchedule({ albums: all, picks: [], listened, startDate: "2026-12-01", previous: null, days: 1 });
  assert.equal(s.days[0].pick, 2);
  assert.equal(s.days[0].relaxed, true);
});

test("T-001m an empty collection is an error, not an empty schedule", () => {
  assert.throws(() => buildSchedule({ albums: [], picks: [], listened: [], startDate: "2026-12-01", previous: null }), /empty collection/i);
});

test("T-001n performance: 10,000 albums and 730 days of history schedule in under 500 ms (ubuntu-24.04 runner, 4 vCPU; budget gates the build)", () => {
  const all = albums(10000);
  const listened = Array.from({ length: 730 }, (_, i) => ({ date: addDays("2026-12-01", -i), releaseId: 1 + ((i * 37) % 10000) }));
  const picks = Array.from({ length: 2000 }, (_, i) => ({ date: addDays("2026-11-30", -i), releaseId: 1 + ((i * 53) % 10000) }));
  const t0 = performance.now();
  buildSchedule({ albums: all, picks, listened, startDate: "2026-12-01", previous: null });
  const ms = performance.now() - t0;
  assert.ok(ms < 500, `took ${ms.toFixed(1)} ms`);
});

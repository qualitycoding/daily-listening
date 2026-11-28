// FROZEN — DO NOT MODIFY
// T-010 Amendment 1 (D-026), from the S-ADVERSARIAL test challenge and pre-mortem round 6. Enforces SC-3, SC-4, SC-5, A-007; findings AD-001 to AD-004, P6-1, P6-2, P6-4.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createRefreshState, loadIndex } from "../src/core/refresh.js";
import { fetchCollection } from "../src/node/discogs.js";
import { parseExport } from "../src/node/whatsapp.js";
import { importChat } from "../src/node/import-chat.js";
import { buildSchedule } from "../src/core/pick.js";

const root = new URL("../", import.meta.url);
const day = { pick: 10, shortlist: [11, 12, 13] };
const memStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m }; };
const storageVariants = () => ({
  "getItem and setItem throw": { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("SecurityError"); } },
  "setItem throws (quota)": { getItem: () => null, setItem() { throw new Error("QuotaExceededError"); } },
  "storage is null": null,
});

// ---------- AD-001: refresh state kept in memory, mirrored to storage ----------

test("T-010a createRefreshState steps through the shortlist when storage fails, and stops at the end (AD-001, SC-5, A-007)", () => {
  for (const [name, storage] of Object.entries(storageVariants())) {
    const s = createRefreshState(storage, "2026-12-01", day);
    assert.equal(s.current(), 0, `${name}: starts at the pick`);
    assert.equal(s.advance(), 1, name);
    assert.equal(s.current(), 1, `${name}: the step is kept in memory`);
    assert.equal(s.advance(), 2, name);
    assert.equal(s.advance(), 3, name);
    assert.equal(s.advance(), null, `${name}: the shortlist is used up`);
    assert.equal(s.current(), 3, `${name}: stays on the last alternative`);
  }
});

test("T-010b createRefreshState mirrors each step to working storage and resumes from it (AD-001, SC-5)", () => {
  const storage = memStorage();
  const s = createRefreshState(storage, "2026-12-01", day);
  s.advance();
  s.advance();
  assert.equal(loadIndex(storage, "2026-12-01", day), 2, "mirrored to storage");
  assert.deepEqual([...storage._m.entries()], [["daily-listening:refresh:2026-12-01", "2"]], "same key and value as T-003e");
  assert.equal(createRefreshState(storage, "2026-12-01", day).current(), 2, "a reload resumes the position");
  assert.equal(createRefreshState(storage, "2026-12-02", day).current(), 0, "another date starts at the pick");
});

// A minimal fake DOM for site/app.js, with a fixed clock. 2026-12-01 12:00 UTC is 12:00 in London (GMT), after 07:30.
const FIXED = Date.parse("2026-12-01T12:00:00Z");
const ALBUM = (id) => ({ releaseId: id, title: `Album ${id}`, artists: [`Artist ${id}`], year: 1980, coverImage: null });
function published() {
  const dates = ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"];
  const albums = {};
  for (const id of [10, 11, 12, 13, 20, 21, 22]) albums[id] = ALBUM(id);
  return {
    generatedAt: "2026-12-01T04:17:00.000Z", generatedFor: "2026-12-01", collectionSource: "live", collectionFetchedAt: "2026-12-01T04:17:00.000Z",
    timeZone: "Europe/London", reveal: "07:30",
    days: dates.map((date) => (date === "2026-12-02" ? { date, pick: 20, shortlist: [21, 22], relaxed: false } : { date, pick: 10, shortlist: [11, 12, 13], relaxed: false })),
    albums, mbids: { 10: null, 11: null, 12: null, 13: null, 20: null, 21: null, 22: null },
  };
}
function element() {
  return { textContent: "", src: "", alt: "", disabled: false, dataset: {}, onclick: null, listeners: {},
    addEventListener(type, f) { (this.listeners[type] ??= []).push(f); } };
}
const click = (el) => { if (typeof el.onclick === "function") el.onclick({ type: "click" }); for (const f of el.listeners.click ?? []) f({ type: "click" }); };
const settle = async () => { for (let i = 0; i < 50; i++) await new Promise((r) => setImmediate(r)); };

// Copies site/app.js and src/core/*.js into a fresh directory (the built layout, D-010) and runs it once.
async function loadPage(windowObject) {
  const dir = mkdtempSync(join(tmpdir(), "dl-page-"));
  mkdirSync(join(dir, "core"));
  copyFileSync(new URL("site/app.js", root), join(dir, "app.js"));
  for (const f of readdirSync(new URL("src/core/", root)).filter((n) => n.endsWith(".js"))) copyFileSync(new URL(`src/core/${f}`, root), join(dir, "core", f));
  const els = {};
  for (const id of ["label", "cover", "title", "artist", "year", "refresh", "status"]) els[id] = element();
  const saved = { window: globalThis.window, document: globalThis.document, fetch: globalThis.fetch, setInterval: globalThis.setInterval, Date: globalThis.Date };
  const RealDate = Date;
  const clock = { now: FIXED };
  const intervals = [];
  class FixedDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(clock.now); else super(...a); }
    static now() { return clock.now; }
  }
  Object.defineProperty(globalThis, "window", { value: windowObject, configurable: true, writable: true });
  globalThis.document = { getElementById: (id) => els[id] ?? (els[id] = element()) };
  globalThis.fetch = async () => new Response(JSON.stringify(published()), { status: 200, headers: { "content-type": "application/json" } });
  globalThis.setInterval = (f) => { intervals.push(f); return intervals.length; };
  globalThis.Date = FixedDate;
  try {
    await import(pathToFileURL(join(dir, "app.js")).href);
    await settle();
  } catch (e) {
    restore(saved);
    throw e;
  }
  const tick = async () => { for (const f of intervals) f(); await settle(); };
  return { els, done: () => restore(saved), settle, clock, tick };
}
function restore(saved) {
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete globalThis[k];
    else Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  }
}

test("T-010c the page's 'Pick another' steps through the shortlist when browser storage is unavailable (AD-001, SC-5)", async () => {
  const windows = {
    "the localStorage getter throws": { get localStorage() { throw new Error("SecurityError"); } },
    "localStorage is null": { localStorage: null },
    "getItem and setItem throw": { localStorage: { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("SecurityError"); } } },
    "setItem throws (quota)": { localStorage: { getItem: () => null, setItem() { throw new Error("QuotaExceededError"); } } },
  };
  for (const [name, w] of Object.entries(windows)) {
    const page = await loadPage(w);
    try {
      const { els } = page;
      assert.equal(els.title.textContent, "Album 10", `${name}: the day's pick is shown`);
      click(els.refresh);
      await page.settle();
      assert.equal(els.title.textContent, "Album 11", `${name}: first click shows the first alternative`);
      click(els.refresh);
      await page.settle();
      assert.equal(els.title.textContent, "Album 12", `${name}: second click shows the second alternative`);
      click(els.refresh);
      await page.settle();
      assert.equal(els.title.textContent, "Album 13", name);
      assert.equal(els.refresh.disabled, true, `${name}: the button is disabled at the end of the shortlist`);
    } finally {
      page.done();
    }
  }
});

test("T-010d with working storage the page steps, and a reload keeps the position (SC-5, A-007)", async () => {
  const storage = memStorage();
  const first = await loadPage({ localStorage: storage });
  try {
    click(first.els.refresh);
    await first.settle();
    click(first.els.refresh);
    await first.settle();
    assert.equal(first.els.title.textContent, "Album 12");
  } finally {
    first.done();
  }
  const second = await loadPage({ localStorage: storage });
  try {
    assert.equal(second.els.title.textContent, "Album 12", "the reload resumes the position");
  } finally {
    second.done();
  }
});

test("T-010i when the day changes at 07:30 with the page open, the new day's pick is shown and Refresh starts again from it (P6-1, D-013, SC-5)", async () => {
  for (const [name, w] of Object.entries({ "working storage": { localStorage: memStorage() }, "storage is null": { localStorage: null } })) {
    const page = await loadPage(w);
    try {
      const { els } = page;
      click(els.refresh);
      await page.settle();
      assert.equal(els.title.textContent, "Album 11", `${name}: 2026-12-01, first alternative`);
      page.clock.now = Date.parse("2026-12-02T07:29:00Z");
      await page.tick();
      assert.equal(els.title.textContent, "Album 11", `${name}: before 07:30 the previous day is still shown`);
      page.clock.now = Date.parse("2026-12-02T07:31:00Z");
      await page.tick();
      assert.equal(els.title.textContent, "Album 20", `${name}: after 07:30 the new day's pick is shown, not its alternative at the old position`);
      click(els.refresh);
      await page.settle();
      assert.equal(els.title.textContent, "Album 21", `${name}: Refresh steps from the new day's pick`);
    } finally {
      page.done();
    }
  }
});

// ---------- AD-003: inconsistent Discogs pagination is an error ----------

const TOKEN = "tok_ABCDEFGHIJKLMNOP1234";
const item = (id) => ({ id, instance_id: id * 10, folder_id: 1, rating: 0, basic_information: { id, title: `Title ${id}`, year: 1980, artists: [{ name: `Artist ${id}` }], cover_image: `https://i.discogs.com/c${id}.jpeg` } });
const page = (n, pages, releases) => ({ pagination: { page: n, pages, items: releases.length, per_page: 100, urls: {} }, releases });
const resp = (body) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json", "x-discogs-ratelimit": "60", "x-discogs-ratelimit-remaining": "59" } });
function fakeFetch(script) {
  const f = async (url) => { const next = script.shift(); if (!next) throw new Error("unexpected request " + url); return next; };
  return f;
}
const sleep = async () => {};

test("T-010e fetchCollection throws on inconsistent pagination instead of returning a short list (AD-003, Rule 14)", async () => {
  const cases = {
    "page number differs from the one requested": [resp(page(1, 3, [item(1)])), resp(page(1, 3, [item(1)])), resp(page(1, 3, [item(1)]))],
    "pages changes between pages": [resp(page(1, 5, [item(1)])), resp(page(2, 2, [item(2)]))],
    "pages is 0 with items present": [resp(page(1, 0, [item(1)]))],
    "pages is negative with items present": [resp(page(1, -3, [item(1)]))],
  };
  for (const [name, script] of Object.entries(cases)) {
    await assert.rejects(fetchCollection({ username: "u", token: TOKEN, fetchImpl: fakeFetch(script), sleep }), (e) => {
      assert.match(e.message, /malformed|inconsistent/i, name);
      assert.ok(!e.message.includes(TOKEN) && !String(e.stack).includes(TOKEN), `${name}: no token in the error`);
      return true;
    }, name);
  }
  // Consistent responses still work, and T-005i's empty collection is still an empty list.
  const ok = await fetchCollection({ username: "u", token: TOKEN, fetchImpl: fakeFetch([resp(page(1, 2, [item(1)])), resp(page(2, 2, [item(2)]))]), sleep });
  assert.deepEqual(ok.map((a) => a.releaseId), [1, 2]);
  assert.deepEqual(await fetchCollection({ username: "u", token: TOKEN, fetchImpl: fakeFetch([resp(page(1, 0, []))]), sleep }), []);
});

// ---------- AD-004: the chat name comes only from the file's first header line ----------

const NOTICE = "Messages and calls are end-to-end encrypted. No one outside of this chat can read them.";
const androidForged = [
  `01/12/2025, 07:31 - ${NOTICE}`,
  "01/12/2025, 07:32 - Ann: Kind of Blue - Miles Davis",
  "02/12/2025, 07:33 - Ben: nice one",
  `02/12/2025, 07:34 - Ann: ${NOTICE}`,
  "03/12/2025, 07:35 - Ann: Low - David Bowie",
].join("\n") + "\n";

test("T-010f a header-shaped notice line after the first cannot turn another sender's messages into system messages (AD-004)", () => {
  const m = parseExport(androidForged);
  assert.equal(m.length, 5);
  assert.equal(m[0].system, true, "the real notice, which has no sender, is a system message");
  for (const i of [1, 4]) {
    assert.equal(m[i].system, false, `message ${i + 1} from Ann stays an ordinary message`);
    assert.equal(m[i].sender, "Ann");
  }
  const ios = [
    `[01/12/2025, 07:31:02] Daily Listening: ‎${NOTICE}`,
    "[01/12/2025, 07:32:00] Daily Listening: ‎Ann added Ben",
    "[02/12/2025, 07:33:00] Ann: Kind of Blue - Miles Davis",
    `[02/12/2025, 07:34:00] Ben: ‎${NOTICE}`,
    "[03/12/2025, 07:35:00] Ben: Low - David Bowie",
  ].join("\n") + "\n";
  const n = parseExport(ios);
  assert.equal(n[1].system, true, "the chat's own name, from the first line, marks system lines (D-009)");
  assert.equal(n[2].system, false);
  assert.equal(n[4].system, false, "a forged notice later in the file does not make Ben the chat name");
  assert.equal(n[4].sender, "Ben");
});

test("T-010g importChat reports how many messages it treated as system messages (AD-004, D-009, R-028)", async () => {
  const repoRoot = mkdtempSync(join(tmpdir(), "dl-imp-"));
  const dataDir = join(repoRoot, "data");
  mkdirSync(dataDir);
  mkdirSync(join(repoRoot, "private"));
  const A = (releaseId, title, artist) => ({ releaseId, title, artists: [artist], year: null, coverImage: null });
  writeFileSync(join(dataDir, "collection.json"), JSON.stringify({ fetchedAt: "2026-11-28T00:00:00Z", albums: [A(101, "Kind Of Blue", "Miles Davis"), A(102, "Low", "David Bowie")] }));
  const outside = mkdtempSync(join(tmpdir(), "dl-exp-"));
  writeFileSync(join(outside, "chat.txt"), androidForged);
  const logs = [];
  const r = await importChat({ exportPath: join(outside, "chat.txt"), dataDir, repoRoot, now: new Date("2026-11-28T10:00:00Z"), log: (s) => logs.push(s) });
  assert.equal(r.system, 1, "only the real notice is a system message");
  assert.equal(r.matched, 2, "both of Ann's album posts are matched");
  const summary = logs.find((s) => s.startsWith("matched "));
  assert.match(summary, /^matched \d+, unmatched \d+, ambiguous \d+, system 1, added \d+$/);
  for (const s of logs) assert.ok(!/Ann|Ben|Kind of Blue|encrypted/.test(s), "no sender or message text in the log");
});

// ---------- AD-002, P6-2, P6-4: the relaxed branch rotates by each album's later date ----------

test("T-010h when the history blocks every album, the relaxed days rotate by the later of last pick and last listen (AD-002, D-004, SC-4)", () => {
  const all = [1, 2, 3].map(ALBUM);
  const listened = [
    { date: "2026-11-01", releaseId: 1 },
    { date: "2026-10-01", releaseId: 2 },
    { date: "2026-11-15", releaseId: 3 },
  ];
  const s = buildSchedule({ albums: all, picks: [], listened, startDate: "2026-12-01", previous: null });
  assert.deepEqual(s.days.map((d) => d.pick), [2, 1, 3, 2, 1, 3, 2]);
  assert.ok(s.days.every((d) => d.relaxed === true));
  assert.deepEqual(s.days[0].shortlist, [1, 3], "the shortlist follows the same order");
  // Rolling day by day, feeding the recorded picks back, never repeats within three days.
  let picks = [];
  let previous = null;
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const date = `2026-12-0${i + 1}`;
    const r = buildSchedule({ albums: all, picks, listened, startDate: date, previous });
    seen.push(r.days[0].pick);
    picks = picks.filter((p) => p.date !== date).concat(r.picksToRecord).sort((a, b) => a.date.localeCompare(b.date));
    previous = r.days;
  }
  assert.deepEqual(seen, [2, 1, 3, 2, 1, 3]);
});

test("T-010j with fewer than 11 eligible albums, the whole collection rotates and the shortlist is full (P6-2, D-004, SC-4, SC-5)", () => {
  const all = Array.from({ length: 12 }, (_, i) => ALBUM(i + 1));
  // Albums 2 to 12 were heard on 2026-11-01 to 2026-11-11; album 1 was never heard, so it alone is eligible.
  const listened = all.slice(1).map((a, i) => ({ date: `2026-11-${String(i + 1).padStart(2, "0")}`, releaseId: a.releaseId }));
  const s = buildSchedule({ albums: all, picks: [], listened, startDate: "2026-12-01", previous: null });
  assert.equal(s.days[0].pick, 1, "the album not heard in two years comes first");
  assert.deepEqual(s.days[0].shortlist, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], "ten alternatives, least recently heard first");
  assert.ok(s.days.every((d) => d.relaxed === true));
  let picks = [];
  let previous = null;
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const date = `2026-12-0${i + 1}`;
    const r = buildSchedule({ albums: all, picks, listened, startDate: date, previous });
    seen.push(r.days[0].pick);
    picks = picks.filter((p) => p.date !== date).concat(r.picksToRecord).sort((a, b) => a.date.localeCompare(b.date));
    previous = r.days;
  }
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 6], "the pick rotates instead of repeating album 1");
});

test("T-010k in rotation, an album counts from the later of its last pick and its last listen (P6-4, D-004)", () => {
  const all = [1, 2, 3].map(ALBUM);
  const listened = [
    { date: "2026-11-30", releaseId: 1 },
    { date: "2025-01-10", releaseId: 2 },
    { date: "2026-03-01", releaseId: 3 },
  ];
  const picks = [{ date: "2026-11-29", releaseId: 2 }];
  const s = buildSchedule({ albums: all, picks, listened, startDate: "2026-12-01", previous: null });
  // Later dates: album 1 2026-11-30 (heard), album 2 2026-11-29 (picked), album 3 2026-03-01 (heard).
  assert.equal(s.days[0].pick, 3, "album 3 has the oldest later date");
  assert.deepEqual(s.days[0].shortlist, [2, 1], "album 1, heard yesterday but never picked, comes last; album 2's old listen does not outrank its recent pick");
  assert.equal(s.days[0].relaxed, true);
});

test("T-010l in rotation, a tie on the later date goes to the album picked longer ago, so the week never repeats (cold read 3, D-004, SC-4)", () => {
  const all = Array.from({ length: 7 }, (_, i) => ALBUM(i + 1));
  for (let k = 1; k <= 28; k++) {
    const start = `2026-12-${String(k).padStart(2, "0")}`;
    // Albums 1 to 3 were heard on the start date itself, so their later date equals that day's pick.
    const listened = [1, 2, 3].map((releaseId) => ({ date: start, releaseId }));
    const s = buildSchedule({ albums: all, picks: [], listened, startDate: start, previous: null });
    const ids = s.days.map((d) => d.pick);
    assert.equal(new Set(ids).size, 7, `start ${start}: picks ${ids.join(",")} repeat inside the week`);
  }
});

// FROZEN — DO NOT MODIFY
// T-002 WhatsApp export parsing, matching and the privacy shape of the history. Enforces SC-3, SC-8, A-004, A-018; claims C-011, C-012, C-021.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseExport, normalise, matchMessages, mergeListened } from "../src/node/whatsapp.js";
import { importChat } from "../src/node/import-chat.js";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const fx = (n) => readFileSync(new URL(`./fixtures/${n}`, import.meta.url), "utf8");
const A = (releaseId, title, artist) => ({ releaseId, title, artists: [artist], year: null, coverImage: null });
const albums = [
  A(101, "Kind Of Blue", "Miles Davis"),
  A(102, "Low", "David Bowie"),
  A(103, "Blue Lines", "Massive Attack"),
  A(104, "The Köln Concert", "Keith Jarrett"),
  A(105, '"Heroes"', "David Bowie"),
  A(106, "Kind Of Blue", "Miles Davis (2)"),
  A(107, "Low", "Low Fidelity Orchestra"),
];

test("T-002b iOS export: headers, 12-hour times, continuation lines, U+200E (C-011, C-021)", () => {
  const raw = fx("chat-ios.txt");
  assert.ok(raw.includes("\u200e") && raw.includes("\u202f"), "fixture sanity: carries U+200E and U+202F");
  const m = parseExport(raw);
  assert.equal(m.length, 8);
  assert.deepEqual(m[0], { date: "2025-12-01", time: "07:31", sender: "Sam", text: "Kind of Blue – Miles Davis", system: false });
  assert.equal(m[1].date, "2025-12-02");
  assert.equal(m[1].time, "21:05");
  assert.equal(m[1].text, "Today: Low by David Bowie\nwhat a record\nand the second side!");
  assert.equal(m[2].sender, "Sam");
  assert.ok(!m[2].text.includes("\u200e"), "U+200E removed");
  assert.equal(m[7].time, "00:01", "12:01 am is 00:01");
  assert.equal(m[7].date, "2025-12-08");
});

test("T-002c Android export: dashes, two-digit years, 12-hour pm, system lines (C-011, C-012)", () => {
  const m = parseExport(fx("chat-android.txt"));
  assert.equal(m.length, 4);
  assert.equal(m[0].system, true);
  assert.equal(m[0].sender, null);
  assert.equal(m[1].text, "Kind of Blue - Miles Davis");
  assert.equal(m[2].date, "2025-12-02");
  assert.equal(m[2].time, "21:05");
  assert.equal(m[3].time, "21:05");
});

test("T-002d date order: auto-detects month-first exports and rejects contradictory files", () => {
  const us = parseExport(fx("chat-us.txt"));
  assert.equal(us[0].date, "2025-12-25");
  assert.equal(us[1].time, "21:05");
  assert.throws(() => parseExport(fx("chat-conflict.txt")), /date order/i);
  const forced = parseExport("01/02/2026, 07:00 - Sam: x\n", { dateOrder: "mdy" });
  assert.equal(forced[0].date, "2026-01-02");
  const dflt = parseExport("01/02/2026, 07:00 - Sam: x\n");
  assert.equal(dflt[0].date, "2026-02-01", "ambiguous files default to day-first (UK)");
});

test("T-002e normalise: case, diacritics, punctuation, '&', leading 'the', Discogs '(2)' suffix", () => {
  assert.equal(normalise("The Köln Concert"), "koln concert");
  assert.equal(normalise('"Heroes"'), "heroes");
  assert.equal(normalise("Simon & Garfunkel"), "simon and garfunkel");
  assert.equal(normalise("Miles Davis (2)"), "miles davis");
  assert.equal(normalise("  Blue   Lines! "), "blue lines");
});

test("T-002f matching needs title and first artist; duplicates of the same title and artist all match; others are reported (A-018)", () => {
  const msgs = parseExport(fx("chat-ios.txt"));
  const r = matchMessages(msgs, albums);
  const by = (d) => r.matches.filter((x) => x.date === d).map((x) => x.releaseId).sort((a, b) => a - b);
  assert.deepEqual(by("2025-12-01"), [101, 106], "same normalised title and artist: both pressings");
  assert.deepEqual(by("2025-12-02"), [102]);
  assert.deepEqual(by("2025-12-04"), [103]);
  assert.deepEqual(by("2025-12-05"), [104]);
  assert.deepEqual(by("2025-12-07"), [105]);
  assert.deepEqual(by("2025-12-03"), [], "image omitted matches nothing");
  assert.ok(r.unmatched.some((m) => m.date === "2025-12-06"));
  assert.ok(r.unmatched.some((m) => m.date === "2025-12-03"));
});

test("T-002g artist mentioned only by surname still matches when the surname is the artist's last word", () => {
  const r = matchMessages(parseExport("[02/12/2025, 07:00:00] Sam: Low by Bowie\n"), albums);
  assert.deepEqual(r.matches.map((x) => x.releaseId), [102]);
});

test("T-002h matching is by whole words; a title found only inside another matched title's words is dropped; separate matches are ambiguous", () => {
  const al = [A(1, "Blue", "Joni Mitchell"), A(2, "Blue Lines", "Massive Attack"), A(3, "Blue", "Massive Attack")];
  const r = matchMessages(parseExport("[02/12/2025, 07:00:00] Sam: Blue Lines - Massive Attack\n"), al);
  assert.deepEqual(r.matches.map((x) => x.releaseId), [2]);
  const r3 = matchMessages(parseExport("[02/12/2025, 07:00:00] Sam: Lowlands by Bowie\n"), [A(1, "Low", "David Bowie")]);
  assert.deepEqual(r3.matches, [], "'low' inside 'lowlands' is not a whole-word match");
  const al2 = [A(1, "Low", "David Bowie"), A(2, "Heroes", "David Bowie")];
  const r2 = matchMessages(parseExport("[02/12/2025, 07:00:00] Sam: Low and Heroes, David Bowie\n"), al2);
  assert.deepEqual(r2.matches, []);
  assert.equal(r2.ambiguous.length, 1);
  assert.deepEqual(r2.ambiguous[0].releaseIds.sort(), [1, 2]);
});

test("T-002i system messages never match", () => {
  const r = matchMessages(parseExport(fx("chat-android.txt")), [A(9, "Messages And Calls", "End")]);
  assert.ok(r.matches.every((x) => x.date !== "2025-12-01" || x.releaseId !== 9));
});

test("T-002j merged history holds only {date, releaseId}, sorted and unique: no names or text (SC-8)", () => {
  const existing = { entries: [{ date: "2025-11-30", releaseId: 5 }] };
  const merged = mergeListened(existing, [{ date: "2025-12-01", releaseId: 101 }, { date: "2025-11-30", releaseId: 5 }, { date: "2025-12-01", releaseId: 101 }]);
  assert.deepEqual(merged.entries, [{ date: "2025-11-30", releaseId: 5 }, { date: "2025-12-01", releaseId: 101 }]);
  const json = JSON.stringify(merged);
  assert.ok(!/Sam|Jo|Kind of Blue|text|sender/i.test(json));
  for (const e of merged.entries) assert.deepEqual(Object.keys(e).sort(), ["date", "releaseId"]);
});

test("T-002k malformed input: empty file and a file with no headers give no messages, never a throw", () => {
  assert.deepEqual(parseExport(""), []);
  assert.deepEqual(parseExport("just text\nmore text\n"), []);
});

function importWorld() {
  const repoRoot = mkdtempSync(join(tmpdir(), "dl-imp-"));
  const dataDir = join(repoRoot, "data");
  mkdirSync(dataDir);
  mkdirSync(join(repoRoot, "private"));
  writeFileSync(join(dataDir, "collection.json"), JSON.stringify({ fetchedAt: "2026-11-28T00:00:00Z", albums }));
  const outside = mkdtempSync(join(tmpdir(), "dl-exp-"));
  copyFileSync(new URL("./fixtures/chat-ios.txt", import.meta.url), join(outside, "chat.txt"));
  return { repoRoot, dataDir, exportPath: join(outside, "chat.txt") };
}

test("T-002l importChat writes listened.json with only ids and dates, and logs counts (D-009, D-026, SC-8)", async () => {
  const w = importWorld(), logs = [];
  const r = await importChat({ exportPath: w.exportPath, dataDir: w.dataDir, repoRoot: w.repoRoot, now: new Date("2026-11-28T10:00:00Z"), log: (s) => logs.push(s) });
  assert.equal(r.matched, 7);
  assert.ok(r.unmatched >= 2);
  assert.equal(r.system, 0, "the iOS fixture has no system messages (amended by D-026, AD-004)");
  const l = JSON.parse(readFileSync(join(w.dataDir, "listened.json"), "utf8"));
  assert.equal(l.importedAt, "2026-11-28T10:00:00.000Z");
  assert.ok(l.entries.every((e) => Object.keys(e).sort().join() === "date,releaseId"));
  assert.ok(!readFileSync(join(w.dataDir, "listened.json"), "utf8").includes("Sam"));
  assert.ok(logs.some((s) => /matched/i.test(s)));
  for (const s of logs) {
    assert.match(s, /^(matched \d+, unmatched \d+, ambiguous \d+, system \d+, added \d+|covers \d{4}-\d{2}-\d{2} to \d{4}-\d{2}-\d{2})$/, "log carries only the two summary lines (R-028)");
    assert.ok(!/Sam|Jo\b|Something I do not own/.test(s), "no sender or message text in the log");
  }
  assert.ok(Array.isArray(r.reviewLines));
  assert.ok(r.reviewLines.some((l) => l.includes("Something I do not own")), "unmatched messages are returned for the private review file");
});

test("T-002o importChat refuses an export in which no message header is recognised, and writes nothing (R-040)", async () => {
  const w = importWorld();
  const bad = join(w.repoRoot, "private", "dotted.txt");
  writeFileSync(bad, "01.12.2025, 07:31 - Sam: Kind of Blue - Miles Davis\n02.12.2025, 07:31 - Sam: Low - Bowie\n");
  await assert.rejects(importChat({ exportPath: bad, dataDir: w.dataDir, repoRoot: w.repoRoot, now: new Date("2026-11-28T10:00:00Z"), log: () => {} }), /no messages recognised/i);
  assert.ok(!existsSync(join(w.dataDir, "listened.json")));
});

test("T-002m importChat additions: valid ids are added; unknown ids and bad dates are rejected before writing", async () => {
  const w = importWorld();
  const r = await importChat({ exportPath: w.exportPath, dataDir: w.dataDir, repoRoot: w.repoRoot, additions: ["103:2025-06-01"], now: new Date("2026-11-28T10:00:00Z"), log: () => {} });
  assert.equal(r.added, 1);
  const l = JSON.parse(readFileSync(join(w.dataDir, "listened.json"), "utf8"));
  assert.ok(l.entries.some((e) => e.releaseId === 103 && e.date === "2025-06-01"));
  const old = await importChat({ exportPath: w.exportPath, dataDir: w.dataDir, repoRoot: w.repoRoot, additions: ["104:2019-01-01"], now: new Date("2026-11-28T10:00:00Z"), log: () => {} });
  assert.equal(old.added, 1, "entries of any age are kept; the 730-day window applies only when picking (D-009)");
  const w2 = importWorld();
  for (const bad of ["999:2025-06-01", "103:2025-13-01", "abc"]) {
    await assert.rejects(importChat({ exportPath: w2.exportPath, dataDir: w2.dataDir, repoRoot: w2.repoRoot, additions: [bad], now: new Date("2026-11-28T10:00:00Z"), log: () => {} }), /addition/i);
    assert.ok(!existsSync(join(w2.dataDir, "listened.json")));
  }
});

test("T-002n importChat refuses an export inside the working tree unless it is under private/ (SC-8)", async () => {
  const w = importWorld();
  const inside = join(w.repoRoot, "chat.txt");
  copyFileSync(w.exportPath, inside);
  await assert.rejects(importChat({ exportPath: inside, dataDir: w.dataDir, repoRoot: w.repoRoot, now: new Date("2026-11-28T10:00:00Z"), log: () => {} }), /private/i);
  const ok = join(w.repoRoot, "private", "chat.txt");
  copyFileSync(w.exportPath, ok);
  const r = await importChat({ exportPath: ok, dataDir: w.dataDir, repoRoot: w.repoRoot, now: new Date("2026-11-28T10:00:00Z"), log: () => {} });
  assert.equal(r.matched, 7);
});

test("T-002p senders lose invisible format characters and a leading '~ ' (non-contacts), so containment checks can match them (R-050)", () => {
  const raw = fx("chat-decorated.txt");
  assert.ok(raw.includes("\u202a") && raw.includes("\u2068") && raw.includes("~\u202f"), "fixture sanity");
  const m = parseExport(raw);
  assert.deepEqual(m.map((x) => x.sender), ["Sam Smith", "+44 7700 900123", "Jo"]);
  for (const x of m) assert.ok(!/[\p{Cf}]/u.test(x.sender + x.text), "no format characters left");
});

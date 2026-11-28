// FROZEN — DO NOT MODIFY
// T-004 London time, reveal at 07:30 and the page view model. Enforces SC-1, SC-2, SC-6, SC-7; claims C-010.
import { test } from "node:test";
import assert from "node:assert/strict";
import { londonParts, addDays, daysBetween, revealDate, TIME_ZONE, REVEAL } from "../src/core/london.js";
import { viewModel, escapeHtml } from "../src/core/view.js";

test("T-004b London wall clock in GMT and BST and on both change days; constants (C-010)", () => {
  assert.deepEqual(londonParts(new Date("2026-11-28T07:30:00Z")), { date: "2026-11-28", hour: 7, minute: 30 });
  assert.equal(TIME_ZONE, "Europe/London");
  assert.equal(REVEAL, "07:30");
  assert.deepEqual(londonParts(new Date("2026-11-28T07:30:00Z")), { date: "2026-11-28", hour: 7, minute: 30 });
  assert.deepEqual(londonParts(new Date("2027-06-01T06:30:00Z")), { date: "2027-06-01", hour: 7, minute: 30 });
  assert.deepEqual(londonParts(new Date("2027-03-28T01:00:00Z")), { date: "2027-03-28", hour: 2, minute: 0 });
  assert.deepEqual(londonParts(new Date("2027-10-30T23:30:00Z")), { date: "2027-10-31", hour: 0, minute: 30 });
});

test("T-004c date arithmetic across months, years and leap days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2028-03-01", -1), "2028-02-29");
  assert.equal(addDays("2026-12-01", -730), "2024-12-01");
  assert.equal(daysBetween("2024-12-01", "2026-12-01"), 730);
  assert.equal(daysBetween("2026-12-02", "2026-12-01"), -1);
  assert.equal(addDays("2027-03-27", 1), "2027-03-28", "no DST drift: pure calendar arithmetic");
});

test("T-004d reveal at 07:30:00 London in GMT and BST (SC-2)", () => {
  assert.equal(revealDate(new Date("2026-12-01T07:29:59Z")), "2026-11-30");
  assert.equal(revealDate(new Date("2026-12-01T07:30:00Z")), "2026-12-01");
  assert.equal(revealDate(new Date("2027-06-01T06:29:59Z")), "2027-05-31");
  assert.equal(revealDate(new Date("2027-06-01T06:30:00Z")), "2027-06-01");
  assert.equal(revealDate(new Date("2027-03-28T06:29:00Z")), "2027-03-27", "spring-forward day: 07:29 BST");
  assert.equal(revealDate(new Date("2027-03-28T06:30:00Z")), "2027-03-28");
  assert.equal(revealDate(new Date("2027-10-31T07:29:00Z")), "2027-10-30", "fall-back day: 07:29 GMT");
  assert.equal(revealDate(new Date("2027-10-31T07:30:00Z")), "2027-10-31");
});

const album = (id) => ({ releaseId: id, title: `T<${id}>`, artists: [`A&${id}`], year: 1990, coverImage: id % 2 ? `https://i.discogs.com/x${id}.jpeg` : null });
const published = () => {
  const days = [];
  for (let i = 0; i < 7; i++) days.push({ date: addDays("2026-12-01", i), pick: 100 + i, shortlist: [200 + i, 300 + i], relaxed: false });
  const albums = {};
  for (const d of days) for (const id of [d.pick, ...d.shortlist]) albums[id] = album(id);
  return { days, albums, mbids: { 100: "11111111-2222-3333-4444-555555555555" } };
};

test("T-004e view: today from 07:30, yesterday before, labelled (SC-2)", () => {
  const p = published();
  const v1 = viewModel(p, new Date("2026-12-02T07:30:00Z"), 0);
  assert.equal(v1.date, "2026-12-02");
  assert.equal(v1.label, "today");
  assert.equal(v1.album.releaseId, 101);
  const v0 = viewModel(p, new Date("2026-12-02T07:00:00Z"), 0);
  assert.equal(v0.date, "2026-12-01");
  assert.equal(v0.label, "yesterday");
  assert.equal(v0.stale, false);
});

test("T-004f view is identical for the same data and instant (SC-1)", () => {
  const t = new Date("2026-12-03T12:00:00Z");
  assert.deepEqual(viewModel(published(), t, 1), viewModel(published(), t, 1));
});

test("T-004g view: refresh index selects the shortlist; canRefresh false at the end (SC-5)", () => {
  const p = published();
  const t = new Date("2026-12-01T08:00:00Z");
  assert.equal(viewModel(p, t, 1).album.releaseId, 200);
  assert.equal(viewModel(p, t, 1).canRefresh, true);
  assert.equal(viewModel(p, t, 2).album.releaseId, 300);
  assert.equal(viewModel(p, t, 2).canRefresh, false);
  assert.equal(viewModel(p, t, 99).index, 0, "an invalid index falls back to the pick");
});

test("T-004h view: when the date is past the published schedule, the last day is shown and marked stale (SC-7)", () => {
  const v = viewModel(published(), new Date("2026-12-20T08:00:00Z"), 0);
  assert.equal(v.date, "2026-12-07");
  assert.equal(v.label, "stale");
  assert.equal(v.stale, true);
  assert.deepEqual(viewModel({ days: [], albums: {}, mbids: {} }, new Date(), 0), { empty: true });
});

test("T-004i view: image candidates are CAA, then Discogs, then a placeholder (SC-6)", () => {
  const p = published();
  const v = viewModel(p, new Date("2026-12-01T08:00:00Z"), 0);
  assert.equal(v.images[0], "https://coverartarchive.org/release/11111111-2222-3333-4444-555555555555/front-500");
  assert.ok(v.images.at(-1).startsWith("data:image/svg+xml"));
  const v2 = viewModel(p, new Date("2026-12-02T08:00:00Z"), 0);
  assert.equal(v2.images[0], "https://i.discogs.com/x101.jpeg");
  assert.equal(v2.images.length, 2);
});

test("T-004j HTML escaping", () => {
  assert.equal(escapeHtml(`<img src=x onerror="a">&'`), "&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;");
});

test("T-004l view reports how old the collection data is, from collectionFetchedAt (R-027)", () => {
  const p = { ...published(), generatedFor: "2026-12-06", collectionFetchedAt: "2026-12-01T04:17:00.000Z" };
  assert.equal(viewModel(p, new Date("2026-12-01T08:00:00Z"), 0).collectionAgeDays, 0);
  assert.equal(viewModel(p, new Date("2026-12-06T08:00:00Z"), 0).collectionAgeDays, 5);
  assert.equal(viewModel(p, new Date("2026-12-06T08:00:00Z"), 0).lateDays, 0, "fresh schedule, old collection");
  assert.equal(viewModel(published(), new Date("2026-12-06T08:00:00Z"), 0).collectionAgeDays, 0, "absent: 0");
});

test("T-004k view reports how late the daily data is, from generatedFor (R-015, R-016)", () => {
  const p = { ...published(), generatedFor: "2026-12-01" };
  assert.equal(viewModel(p, new Date("2026-12-01T08:00:00Z"), 0).lateDays, 0, "generated today");
  assert.equal(viewModel(p, new Date("2026-12-02T03:00:00Z"), 0).lateDays, 0, "generated yesterday: today's run may not have happened yet");
  assert.equal(viewModel(p, new Date("2026-12-03T08:00:00Z"), 0).lateDays, 1);
  assert.equal(viewModel(p, new Date("2026-12-06T08:00:00Z"), 0).lateDays, 4);
  assert.equal(viewModel(published(), new Date("2026-12-06T08:00:00Z"), 0).lateDays, 0, "no generatedFor: 0");
});

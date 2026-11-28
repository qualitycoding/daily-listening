// FROZEN — DO NOT MODIFY
// T-007 Daily run, end to end against a temporary data directory. Enforces SC-1, SC-4, SC-6, SC-7, SC-8; operational categories (config errors, corrupt state, resume and idempotency, degraded mode).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runDaily } from "../src/node/daily.js";

const TOKEN = "tok_SECRETSECRETSECRET99";
const MBID = "6a2b1c3d-0000-4000-8000-0000000000aa";
const releases = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, instance_id: i + 100, basic_information: { id: i + 1, title: `T${i + 1}`, year: 1990, artists: [{ name: `A${i + 1}` }], cover_image: `https://i.discogs.com/${i + 1}.jpeg`, thumb: "" } }));
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
function world({ discogs = "ok", mb = "ok" } = {}) {
  const calls = { discogs: 0, mb: 0 };
  const fetchImpl = async (url) => {
    const u = new URL(String(url));
    if (u.host === "api.discogs.com") {
      calls.discogs++;
      if (discogs === "down") return json(500, {});
      if (discogs === "empty") return json(200, { pagination: { page: 1, pages: 0, items: 0, per_page: 100, urls: {} }, releases: [] });
      return json(200, { pagination: { page: 1, pages: 1, items: 30, per_page: 100, urls: {} }, releases });
    }
    if (u.host === "musicbrainz.org") { calls.mb++; if (mb === "down") return json(400, {}); return json(200, { relations: [{ release: { id: MBID } }] }); }
    throw new Error("unexpected host " + u.host);
  };
  return { fetchImpl, calls };
}
function dirs() {
  const root = mkdtempSync(join(tmpdir(), "dl-"));
  const dataDir = join(root, "data"), siteDataDir = join(root, "site", "data");
  mkdirSync(dataDir, { recursive: true }); mkdirSync(siteDataDir, { recursive: true });
  return { root, dataDir, siteDataDir };
}
const opts = (d, w, now, extra = {}) => ({ dataDir: d.dataDir, siteDataDir: d.siteDataDir, now: new Date(now), username: "owner", token: TOKEN, fetchImpl: w.fetchImpl, sleep: async () => {}, log: () => {}, ...extra });
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
function allText(dir) { let s = ""; for (const f of readdirSync(dir, { recursive: true })) { const p = join(dir, String(f)); if (statSync(p).isFile()) s += readFileSync(p, "utf8"); } return s; }

test("T-007a first run writes collection, picks, mbids and today.json with the published shape (D-015)", async () => {
  const d = dirs(), w = world();
  const r = await runDaily(opts(d, w, "2026-12-01T04:17:00Z"));
  assert.deepEqual(r, { exitCode: 0, collectionSource: "live", fresh: false });
  const t = read(join(d.siteDataDir, "today.json"));
  assert.equal(t.generatedFor, "2026-12-01");
  assert.equal(t.collectionSource, "live");
  assert.equal(t.timeZone, "Europe/London");
  assert.equal(t.reveal, "07:30");
  assert.equal(t.days.length, 7);
  for (const day of t.days) for (const id of [day.pick, ...day.shortlist]) assert.ok(t.albums[id], `album ${id} published`);
  assert.equal(t.mbids[t.days[0].pick], MBID);
  assert.equal(read(join(d.dataDir, "collection.json")).albums.length, 30);
  assert.deepEqual(read(join(d.dataDir, "picks.json")).entries, [{ date: "2026-12-01", releaseId: t.days[0].pick }]);
  assert.ok(existsSync(join(d.dataDir, "mbids.json")));
});

test("T-007b a second run the same day after a live run changes nothing (idempotent resume)", async () => {
  const d = dirs(), w = world();
  await runDaily(opts(d, w, "2026-12-01T04:17:00Z"));
  const before = allText(d.root);
  const calls = w.calls.discogs;
  const r = await runDaily(opts(d, w, "2026-12-01T05:17:00Z"));
  assert.deepEqual(r, { exitCode: 0, collectionSource: "live", fresh: true });
  assert.equal(allText(d.root), before);
  assert.equal(w.calls.discogs, calls, "no Discogs call when fresh");
});

test("T-007c Discogs down: the cached collection is used, today.json still written, exit code 1; the next run retries live", async () => {
  const d = dirs();
  await runDaily(opts(d, world(), "2026-12-01T04:17:00Z"));
  const r = await runDaily(opts(d, world({ discogs: "down" }), "2026-12-02T04:17:00Z"));
  assert.deepEqual(r, { exitCode: 1, collectionSource: "cache", fresh: false });
  const t = read(join(d.siteDataDir, "today.json"));
  assert.equal(t.generatedFor, "2026-12-02");
  assert.equal(t.collectionSource, "cache");
  assert.equal(t.collectionFetchedAt, "2026-12-01T04:17:00.000Z", "a cache run publishes the cache's own fetch time (R-027)");
  assert.equal(read(join(d.dataDir, "collection.json")).fetchedAt, "2026-12-01T04:17:00.000Z", "the cache is not rewritten");
  const w2 = world();
  const r2 = await runDaily(opts(d, w2, "2026-12-02T05:17:00Z"));
  assert.equal(r2.fresh, false, "a cache run is not fresh");
  assert.ok(w2.calls.discogs > 0);
  const t2 = read(join(d.siteDataDir, "today.json"));
  const day2 = read(join(d.dataDir, "picks.json")).entries.filter((p) => p.date === "2026-12-02");
  assert.deepEqual(day2, [{ date: "2026-12-02", releaseId: t2.days[0].pick }], "exactly one entry for the date, matching the published pick (R-066)");
});

test("T-007d an empty live collection is treated as a failure, not as an empty schedule", async () => {
  const d = dirs();
  await runDaily(opts(d, world(), "2026-12-01T04:17:00Z"));
  const r = await runDaily(opts(d, world({ discogs: "empty" }), "2026-12-02T04:17:00Z"));
  assert.equal(r.exitCode, 1);
  assert.equal(r.collectionSource, "cache");
  assert.equal(read(join(d.dataDir, "collection.json")).albums.length, 30, "cache not overwritten by an empty list");
});

test("T-007e Discogs down with no cache: exit code 1, nothing written", async () => {
  const d = dirs();
  const r = await runDaily(opts(d, world({ discogs: "down" }), "2026-12-01T04:17:00Z"));
  assert.deepEqual(r, { exitCode: 1, collectionSource: "none", fresh: false });
  assert.deepEqual(readdirSync(d.siteDataDir), []);
});

test("T-007f MusicBrainz failures do not fail the run: albums are published without an MBID (SC-6)", async () => {
  const d = dirs(), logs = [];
  const r = await runDaily(opts(d, world({ mb: "down" }), "2026-12-01T04:17:00Z", { log: (s) => logs.push(s) }));
  assert.equal(r.exitCode, 0);
  const t = read(join(d.siteDataDir, "today.json"));
  assert.equal(t.mbids[t.days[0].pick] ?? null, null);
  assert.ok(logs.some((l) => /^::warning::.*musicbrainz/i.test(l)), "a visible warning annotation");
});

test("T-007g configuration errors give exit code 2 and write nothing", async () => {
  for (const extra of [{ username: undefined }, { token: undefined }, { username: "" }]) {
    const d = dirs();
    const r = await runDaily(opts(d, world(), "2026-12-01T04:17:00Z", extra));
    assert.equal(r.exitCode, 2);
    assert.deepEqual(readdirSync(d.dataDir), []);
    assert.deepEqual(readdirSync(d.siteDataDir), []);
  }
});

test("T-007h a corrupt state file gives exit code 3 and leaves every file untouched", async () => {
  const d = dirs();
  await runDaily(opts(d, world(), "2026-12-01T04:17:00Z"));
  writeFileSync(join(d.dataDir, "picks.json"), "{ not json");
  const before = allText(d.root);
  const r = await runDaily(opts(d, world(), "2026-12-02T04:17:00Z"));
  assert.equal(r.exitCode, 3);
  assert.equal(allText(d.root), before);
});

test("T-007i the token is never written anywhere and never logged (SC-8)", async () => {
  const d = dirs(), logs = [];
  await runDaily(opts(d, world(), "2026-12-01T04:17:00Z", { log: (s) => logs.push(s) }));
  await runDaily(opts(d, world({ discogs: "down" }), "2026-12-02T04:17:00Z", { log: (s) => logs.push(s) }));
  assert.ok(!allText(d.root).includes(TOKEN));
  assert.ok(!logs.join("\n").includes(TOKEN));
});

test("T-007j a week of daily runs: no repeats, each day's shown album recorded once (SC-4, SC-7)", async () => {
  const d = dirs();
  const shown = [];
  for (let i = 1; i <= 9; i++) {
    const date = `2026-12-${String(i).padStart(2, "0")}`;
    if (i === 4 || i === 5) continue; // missed runs
    await runDaily(opts(d, world(), `${date}T04:17:00Z`));
  }
  const picks = read(join(d.dataDir, "picks.json")).entries;
  assert.deepEqual(picks.map((p) => p.date), ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09"]);
  assert.equal(new Set(picks.map((p) => p.releaseId)).size, 9);
});

test("T-007k state files are written atomically: no temporary files left behind", async () => {
  const d = dirs();
  await runDaily(opts(d, world(), "2026-12-01T04:17:00Z"));
  for (const f of [...readdirSync(d.dataDir), ...readdirSync(d.siteDataDir)]) assert.ok(!/\.tmp|~$/.test(f), f);
});

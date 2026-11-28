// FROZEN — DO NOT MODIFY
// T-006 Picture candidates and MusicBrainz lookup. Enforces SC-6, A-002; claims C-005, C-016, C-017.
import { test } from "node:test";
import assert from "node:assert/strict";
import { imageCandidates, placeholderDataUri } from "../src/core/images.js";
import { findMbid, resolveMbids } from "../src/node/musicbrainz.js";
import { USER_AGENT } from "../src/node/discogs.js";

const MBID = "6a2b1c3d-0000-4000-8000-000000000001";
const album = { releaseId: 42, title: 'Low & "Heroes" <1>', artists: ["David Bowie"], year: 1977, coverImage: "https://i.discogs.com/abc.jpeg" };

test("T-006a candidate order: CAA front-500, Discogs URL unchanged, placeholder (SC-6, C-005, C-017)", () => {
  const c = imageCandidates(album, MBID);
  assert.deepEqual(c.slice(0, 2), [`https://coverartarchive.org/release/${MBID}/front-500`, "https://i.discogs.com/abc.jpeg"]);
  assert.equal(c.length, 3);
  assert.ok(c[2].startsWith("data:image/svg+xml"));
  assert.equal(imageCandidates({ ...album, coverImage: null }, null).length, 1);
});

test("T-006b an MBID that is not a UUID is ignored (no URL built from untrusted text)", () => {
  assert.equal(imageCandidates(album, "../../evil").length, 2);
});

test("T-006c placeholder escapes XML and shows title and artist", () => {
  const uri = placeholderDataUri(album);
  const svg = decodeURIComponent(uri.slice(uri.indexOf(",") + 1));
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("Low &amp; &quot;Heroes&quot; &lt;1&gt;"));
  assert.ok(svg.includes("David Bowie"));
  assert.ok(!svg.includes("<1>"));
});

const resp = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("T-006d MusicBrainz lookup uses the exact Discogs URL form and the User-Agent (C-016)", async () => {
  const calls = [];
  const f = async (url, init) => { calls.push({ url: String(url), init }); return resp(200, { resource: "https://www.discogs.com/release/42", relations: [{ release: { id: MBID } }, { release: { id: "6a2b1c3d-0000-4000-8000-000000000002" } }] }); };
  const id = await findMbid({ discogsReleaseId: 42, fetchImpl: f, sleep: async () => {} });
  assert.equal(id, MBID, "first linked release");
  const u = new URL(calls[0].url);
  assert.equal(u.origin + u.pathname, "https://musicbrainz.org/ws/2/url");
  assert.equal(u.searchParams.get("resource"), "https://www.discogs.com/release/42");
  assert.equal(u.searchParams.get("inc"), "release-rels");
  assert.equal(u.searchParams.get("fmt"), "json");
  assert.equal(new Headers(calls[0].init.headers).get("user-agent"), USER_AGENT);
});

test("T-006e 404 and an empty relation list give null; 503 is retried 3 times then null with a warning; other errors throw", async () => {
  assert.equal(await findMbid({ discogsReleaseId: 1, fetchImpl: async () => resp(404, {}), sleep: async () => {} }), null);
  assert.equal(await findMbid({ discogsReleaseId: 1, fetchImpl: async () => resp(200, { relations: [] }), sleep: async () => {} }), null);
  let n = 0;
  assert.equal(await findMbid({ discogsReleaseId: 1, fetchImpl: async () => { n++; return resp(503, {}); }, sleep: async () => {} }), null);
  assert.equal(n, 4);
  await assert.rejects(findMbid({ discogsReleaseId: 1, fetchImpl: async () => resp(400, {}), sleep: async () => {} }), /400/);
});

test("T-006f resolveMbids: cache reuse, 1.1 s spacing, nulls re-checked after 90 days", async () => {
  const waits = [];
  const asked = [];
  const f = async (url) => { asked.push(new URL(String(url)).searchParams.get("resource")); return resp(200, { relations: [{ release: { id: MBID } }] }); };
  const cache = {
    "1": { mbid: MBID, checked: "2026-01-01" },
    "2": { mbid: null, checked: "2026-11-01" },
    "3": { mbid: null, checked: "2026-08-01" },
  };
  const out = await resolveMbids({ releaseIds: [1, 2, 3, 4], cache, today: "2026-12-01", fetchImpl: f, sleep: async (ms) => waits.push(ms) });
  assert.deepEqual(asked.sort(), ["https://www.discogs.com/release/3", "https://www.discogs.com/release/4"]);
  assert.equal(out["1"].mbid, MBID);
  assert.equal(out["2"].mbid, null);
  assert.deepEqual(out["3"], { mbid: MBID, checked: "2026-12-01" });
  assert.deepEqual(out["4"], { mbid: MBID, checked: "2026-12-01" });
  assert.ok(waits.filter((ms) => ms >= 1100).length >= 1, "spacing between MusicBrainz requests");
  assert.deepEqual(cache["3"], { mbid: null, checked: "2026-08-01" }, "input cache not mutated");
});

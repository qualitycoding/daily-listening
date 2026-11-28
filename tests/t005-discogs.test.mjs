// FROZEN — DO NOT MODIFY
// T-005 Discogs client against recorded-shape fixtures. Enforces SC-8, A-003, A-017; claims C-001, C-002, C-003, C-004, C-020.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchCollection, USER_AGENT } from "../src/node/discogs.js";

const TOKEN = "tok_ABCDEFGHIJKLMNOP1234";
const item = (id, extra = {}) => ({
  id, instance_id: id * 10, folder_id: 1, rating: 0, date_added: "2020-01-01T00:00:00-08:00",
  basic_information: { id, title: `Title ${id}`, year: id === 3 ? 0 : 1980, artists: [{ name: `Artist ${id} (2)` }, { name: "Other" }], cover_image: `https://i.discogs.com/c${id}.jpeg`, thumb: `https://i.discogs.com/t${id}.jpeg`, formats: [{ name: "Vinyl" }], ...extra },
});
const page = (n, pages, releases) => ({ pagination: { page: n, pages, items: 5, per_page: 100, urls: n < pages ? { next: `https://api.discogs.com/users/u/collection/folders/0/releases?page=${n + 1}&per_page=100` } : {} }, releases });
const resp = (status, body, headers = {}) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json", "x-discogs-ratelimit": "60", "x-discogs-ratelimit-remaining": "59", ...headers } });

function fakeFetch(script) {
  const calls = [];
  const f = async (url, init = {}) => { calls.push({ url: String(url), init }); const next = script.shift(); if (!next) throw new Error("unexpected request " + url); return typeof next === "function" ? next(url, init) : next; };
  f.calls = calls;
  return f;
}
const sleeps = [];
const sleep = async (ms) => { sleeps.push(ms); };

test("T-005a pages through folder 0 with per_page=100, token header and User-Agent (C-001, C-003)", async () => {
  const f = fakeFetch([resp(200, page(1, 2, [item(1), item(2), item(3)])), resp(200, page(2, 2, [item(4), item(2)]))]);
  const albums = await fetchCollection({ username: "owner name", token: TOKEN, fetchImpl: f, sleep });
  assert.equal(f.calls.length, 2);
  const u = new URL(f.calls[0].url);
  assert.equal(u.origin + u.pathname, "https://api.discogs.com/users/owner%20name/collection/folders/0/releases");
  assert.equal(u.searchParams.get("per_page"), "100");
  assert.equal(u.searchParams.get("page"), "1");
  assert.equal(new URL(f.calls[1].url).searchParams.get("page"), "2");
  const h = new Headers(f.calls[0].init.headers);
  assert.equal(h.get("authorization"), `Discogs token=${TOKEN}`);
  assert.equal(h.get("user-agent"), USER_AGENT);
  assert.match(USER_AGENT, /^DailyListening\/\d+\.\d+ \+https:\/\/github\.com\/qualitycoding\/daily-listening$/);
  assert.deepEqual(albums.map((a) => a.releaseId), [1, 2, 3, 4], "deduplicated by release id, sorted (A-017, C-020)");
});

test("T-005b field mapping: title, all artists without '(n)' suffix, year 0 as null, spacer images as null (C-004, C-020)", async () => {
  const f = fakeFetch([resp(200, page(1, 1, [item(3), item(5, { cover_image: "https://s.discogs.com/images/spacer.gif" }), item(6, { cover_image: "" })]))]);
  const [a3, a5, a6] = await fetchCollection({ username: "u", token: TOKEN, fetchImpl: f, sleep });
  assert.deepEqual(a3, { releaseId: 3, title: "Title 3", artists: ["Artist 3", "Other"], year: null, coverImage: "https://i.discogs.com/c3.jpeg" });
  assert.equal(a5.coverImage, null);
  assert.equal(a6.coverImage, null);
});

test("T-005c throttles to at most one request per second (C-002)", async () => {
  sleeps.length = 0;
  let t = 0;
  const now = () => t;
  const f = fakeFetch([resp(200, page(1, 3, [item(1)])), resp(200, page(2, 3, [item(2)])), resp(200, page(3, 3, [item(3)]))]);
  await fetchCollection({ username: "u", token: TOKEN, fetchImpl: f, sleep: async (ms) => { sleeps.push(ms); t += ms; }, now });
  assert.equal(sleeps.filter((ms) => ms >= 1000).length, 2, "a wait of at least 1 s before each request after the first");
});

test("T-005d HTTP 429 is retried after waiting at least 60 s, at most 3 times, then fails loudly (C-002, Rule 14)", async () => {
  sleeps.length = 0;
  const ok = fakeFetch([resp(429, { message: "slow down" }), resp(200, page(1, 1, [item(1)]))]);
  const r = await fetchCollection({ username: "u", token: TOKEN, fetchImpl: ok, sleep });
  assert.equal(r.length, 1);
  assert.ok(sleeps.some((ms) => ms >= 60000));
  const bad = fakeFetch([resp(429, {}), resp(429, {}), resp(429, {}), resp(429, {})]);
  await assert.rejects(fetchCollection({ username: "u", token: TOKEN, fetchImpl: bad, sleep }), /429/);
  assert.equal(bad.calls.length, 4, "one try plus three retries");
});

test("T-005e HTTP 5xx and network errors are retried 3 times with backoff; 401, 403 and 404 fail at once", async () => {
  const flaky = fakeFetch([resp(502, "bad gateway"), () => { throw new TypeError("fetch failed"); }, resp(200, page(1, 1, [item(1)]))]);
  assert.equal((await fetchCollection({ username: "u", token: TOKEN, fetchImpl: flaky, sleep })).length, 1);
  for (const status of [401, 403, 404]) {
    const f = fakeFetch([resp(status, { message: "nope" })]);
    await assert.rejects(fetchCollection({ username: "u", token: TOKEN, fetchImpl: f, sleep }), new RegExp(String(status)));
    assert.equal(f.calls.length, 1);
  }
});

test("T-005f the token never appears in error messages or stacks (SC-8)", async () => {
  const f = fakeFetch([resp(401, { message: `invalid token ${TOKEN}` })]);
  try {
    await fetchCollection({ username: "u", token: TOKEN, fetchImpl: f, sleep });
    assert.fail("should reject");
  } catch (e) {
    assert.match(String(e.message), /401/, "the error names the status");
    assert.ok(!String(e.message).includes(TOKEN));
    assert.ok(!String(e.stack).includes(TOKEN));
  }
});

test("T-005g malformed responses fail loudly: non-JSON body, missing pagination, wrong shapes", async () => {
  for (const body of ["<html>", { releases: [] }, { pagination: { page: 1, pages: 1 }, releases: "x" }, { pagination: { page: 1, pages: 1 }, releases: [{ id: 1 }] }]) {
    const f = fakeFetch([resp(200, body)]);
    await assert.rejects(fetchCollection({ username: "u", token: TOKEN, fetchImpl: f, sleep }), /malformed|unexpected|parse/i);
  }
});

test("T-005h configuration errors: missing username or token", async () => {
  await assert.rejects(fetchCollection({ username: "", token: TOKEN, fetchImpl: fakeFetch([]), sleep }), /username/i);
  await assert.rejects(fetchCollection({ username: "u", token: "", fetchImpl: fakeFetch([]), sleep }), /token/i);
});

test("T-005i an empty collection is returned as an empty list (the caller decides)", async () => {
  const f = fakeFetch([resp(200, { pagination: { page: 1, pages: 0, items: 0, per_page: 100, urls: {} }, releases: [] })]);
  assert.deepEqual(await fetchCollection({ username: "u", token: TOKEN, fetchImpl: f, sleep }), []);
});

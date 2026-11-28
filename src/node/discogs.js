// Interface D-003.
import { uniqueAlbums } from "../core/pick.js";

const API = "https://api.discogs.com";
const RATE_LIMIT_WAIT_MS = 60000;
const BACKOFF_MS = [2000, 4000, 8000];
export const REQUEST_TIMEOUT_MS = 30000;
const MAX_PAGES = 1000;
export const USER_AGENT = "DailyListening/1.0 +https://github.com/qualitycoding/daily-listening";
/**
 * One authenticated GET to api.discogs.com with the D-003 throttle and retry rules; returns the parsed JSON body.
 * Used by fetchCollection and by the contract check (src/node/contract-cli.js), which needs raw item field names.
 * @param {{path: string, token: string, fetchImpl: typeof fetch, sleep: (ms: number) => Promise<void>, now?: () => number, state?: {lastStart: number|null}}} opts
 * @returns {Promise<any>}
 */
export async function discogsGetJson(opts) {
  const { path, token, fetchImpl, sleep } = opts;
  const now = opts.now ?? Date.now;
  const state = opts.state ?? { lastStart: null };
  const scrub = (text) => (token ? text.replaceAll(token, "***") : text);
  const fail = (what) => new Error(scrub(`Discogs request failed: ${what} ${path}`));
  const headers = { Authorization: `Discogs token=${token}`, "User-Agent": USER_AGENT, Accept: "application/json" };
  let rateLimited = 0;
  let transient = 0;
  for (;;) {
    if (state.lastStart !== null) {
      const wait = 1000 - (now() - state.lastStart);
      if (wait > 0) await sleep(wait);
    }
    state.lastStart = now();
    let response = null;
    try {
      response = await fetchImpl(API + path, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch {
      // A thrown fetch is a network failure; its message is never reused (it could echo the request).
    }
    const status = response ? response.status : "network";
    if (response && response.ok) {
      try {
        return await response.json();
      } catch {
        throw new Error("Discogs response malformed: not JSON");
      }
    }
    await response?.body?.cancel().catch(() => {});
    if (status === 429) {
      if (rateLimited >= 3) throw fail("HTTP 429");
      rateLimited++;
      await sleep(RATE_LIMIT_WAIT_MS);
    } else if (status === "network" || status >= 500) {
      if (transient >= BACKOFF_MS.length) throw fail(status === "network" ? "network" : `HTTP ${status}`);
      await sleep(BACKOFF_MS[transient++]);
    } else {
      throw fail(`HTTP ${status}`);
    }
  }
}

/**
 * Fetch every collection item from folder 0 and map to Album objects (deduplicated by releaseId).
 * @param {{username: string, token: string, fetchImpl: typeof fetch, sleep: (ms: number) => Promise<void>, now?: () => number}} opts
 * @returns {Promise<import('../core/pick.js').Album[]>}
 * Errors never contain the token.
 */
export async function fetchCollection(opts) {
  const { username, token, fetchImpl, sleep, now } = opts;
  const state = opts.state ?? { lastStart: null };
  if (!username) throw new Error("Discogs username missing");
  if (!token) throw new Error("Discogs token missing");
  const base = `/users/${encodeURIComponent(username)}/collection/folders/0/releases`;
  const albums = [];
  let pages = 1;
  for (let n = 1; n <= pages; n++) {
    const body = await discogsGetJson({ path: `${base}?page=${n}&per_page=100`, token, fetchImpl, sleep, now, state });
    const pagination = body?.pagination;
    if (typeof pagination?.page !== "number" || typeof pagination?.pages !== "number") throw new Error("Discogs response malformed: pagination");
    if (!Array.isArray(body.releases)) throw new Error("Discogs response malformed: releases");
    if (pagination.pages > MAX_PAGES) throw new Error("Discogs response malformed: pages");
    // D-026 (AD-003): a page that is not the one requested, or a total that changes, would silently shorten the list.
    if (pagination.page !== n || (n > 1 && pagination.pages !== pages)) throw new Error("Discogs response malformed: pagination");
    if (pagination.pages <= 0) {
      if (body.releases.length > 0) throw new Error("Discogs response malformed: pagination");
      break;
    }
    pages = pagination.pages;
    for (const item of body.releases) albums.push(toAlbum(item));
  }
  return uniqueAlbums(albums);
}

function toAlbum(item) {
  const info = item?.basic_information;
  if (typeof info?.id !== "number" || typeof info?.title !== "string") throw new Error("Discogs response malformed: item");
  const artists = (Array.isArray(info.artists) ? info.artists : [])
    .map((a) => (typeof a?.name === "string" ? a.name.replace(/ \(\d+\)$/, "") : ""))
    .filter((name) => name !== "");
  const cover = info.cover_image;
  return {
    releaseId: info.id,
    title: info.title,
    artists,
    year: Number.isInteger(info.year) && info.year > 0 ? info.year : null,
    coverImage: typeof cover === "string" && cover !== "" && !cover.includes("spacer.gif") ? cover : null,
  };
}

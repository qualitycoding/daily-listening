// Interface D-005.
import { daysBetween } from "../core/london.js";
import { REQUEST_TIMEOUT_MS, USER_AGENT } from "./discogs.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const BACKOFF_MS = [2000, 4000, 8000];
const RECHECK_NULL_DAYS = 90;
const SPACING_MS = 1100;
/**
 * Find a MusicBrainz release MBID linked to a Discogs release page; null when none (404, no relations, or 503 after 3 retries).
 * HTTP 503 exhaustion logs `::warning::MusicBrainz busy for <id>` through log. Other non-2xx statuses and network errors (after 3 retries) throw.
 * @param {{discogsReleaseId: number, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>, log?: (s: string) => void}} opts
 * @returns {Promise<string|null>}
 */
export async function findMbid(opts) {
  const { discogsReleaseId, fetchImpl, sleep } = opts;
  const log = opts.log ?? (() => {});
  const resource = encodeURIComponent(`https://www.discogs.com/release/${discogsReleaseId}`);
  const url = `https://musicbrainz.org/ws/2/url?resource=${resource}&inc=release-rels&fmt=json`;
  const headers = { "User-Agent": USER_AGENT, Accept: "application/json" };
  for (let retries = 0; ; retries++) {
    let response = null;
    try {
      response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch {
      // Treated as a network failure below.
    }
    if (response && response.ok) {
      let body;
      try {
        body = await response.json();
      } catch {
        throw new Error("MusicBrainz response malformed: not JSON");
      }
      const id = body?.relations?.[0]?.release?.id;
      return typeof id === "string" && UUID.test(id) ? id : null;
    }
    const status = response ? response.status : "network";
    await response?.body?.cancel().catch(() => {});
    if (status === 404) return null;
    const retryable = status === "network" || status >= 500;
    if (!retryable) throw new Error(`MusicBrainz request failed: HTTP ${status}`);
    if (retries >= BACKOFF_MS.length) {
      if (status === 503) {
        log(`::warning::MusicBrainz busy for ${discogsReleaseId}`);
        return null;
      }
      throw new Error(status === "network" ? "MusicBrainz request failed: network" : `MusicBrainz request failed: HTTP ${status}`);
    }
    await sleep(BACKOFF_MS[retries]);
  }
}

/**
 * Resolve MBIDs for releaseIds, reusing cache {releaseId: {mbid, checked}}. An entry is looked up again when absent, or when its mbid is null and daysBetween(checked, today) >= 90.
 * A lookup that throws is logged as `::warning::MusicBrainz lookup failed for <id>: <message>` and leaves that id without a new entry.
 * Returns a new object: every input cache entry plus the updated ones (the input is not mutated).
 * @param {{releaseIds: number[], cache: Object<string, {mbid: string|null, checked: string}>, today: string, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>, log?: (s: string) => void}} opts
 * @returns {Promise<Object<string, {mbid: string|null, checked: string}>>}
 */
export async function resolveMbids(opts) {
  const { releaseIds, cache, today, fetchImpl, sleep } = opts;
  const log = opts.log ?? (() => {});
  const out = { ...cache };
  let lookups = 0;
  for (const id of releaseIds) {
    const known = cache[String(id)];
    if (known && (known.mbid !== null || daysBetween(known.checked, today) < RECHECK_NULL_DAYS)) continue;
    if (lookups++ > 0) await sleep(SPACING_MS);
    try {
      out[String(id)] = { mbid: await findMbid({ discogsReleaseId: id, fetchImpl, sleep, log }), checked: today };
    } catch (e) {
      log(`::warning::MusicBrainz lookup failed for ${id}: ${e.message}`);
    }
  }
  return out;
}

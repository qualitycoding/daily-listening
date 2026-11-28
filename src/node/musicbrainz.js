// Interface D-005.
/**
 * Find a MusicBrainz release MBID linked to a Discogs release page; null when none (404, no relations, or 503 after 3 retries).
 * HTTP 503 exhaustion logs `::warning::MusicBrainz busy for <id>` through log. Other non-2xx statuses and network errors (after 3 retries) throw.
 * @param {{discogsReleaseId: number, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>, log?: (s: string) => void}} opts
 * @returns {Promise<string|null>}
 */
export async function findMbid(opts) { throw new Error("not implemented"); }
/**
 * Resolve MBIDs for releaseIds, reusing cache {releaseId: {mbid, checked}}. An entry is looked up again when absent, or when its mbid is null and daysBetween(checked, today) >= 90.
 * A lookup that throws is logged as `::warning::MusicBrainz lookup failed for <id>: <message>` and leaves that id without a new entry.
 * Returns a new object: every input cache entry plus the updated ones (the input is not mutated).
 * @param {{releaseIds: number[], cache: Object<string, {mbid: string|null, checked: string}>, today: string, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>, log?: (s: string) => void}} opts
 * @returns {Promise<Object<string, {mbid: string|null, checked: string}>>}
 */
export async function resolveMbids(opts) { throw new Error("not implemented"); }

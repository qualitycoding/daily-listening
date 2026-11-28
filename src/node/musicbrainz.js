// Interface D-005.
/** Find a MusicBrainz release MBID linked to a Discogs release page; null when none. @param {{discogsReleaseId: number, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>}} opts @returns {Promise<string|null>} */
export async function findMbid(opts) { throw new Error("not implemented"); }
/** Resolve MBIDs for the given release IDs, reusing a cache {releaseId: {mbid, checked}}; nulls are re-checked after 90 days. @returns {Promise<Object<string, {mbid: string|null, checked: string}>>} */
export async function resolveMbids({ releaseIds, cache, today, fetchImpl, sleep }) { throw new Error("not implemented"); }

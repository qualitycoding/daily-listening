// Interface D-014. Orchestrates one daily run against a data directory.
/**
 * @param {{dataDir: string, siteDataDir: string, now: Date, username: string|undefined, token: string|undefined, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>, log: (s: string) => void}} opts
 * @returns {Promise<{exitCode: 0|1|2|3, collectionSource: 'live'|'cache'|'none', fresh: boolean}>}
 * exitCode 0 success; 1 live fetch failed and the cached collection was used (schedule still written); 2 configuration error; 3 corrupt state file (nothing written).
 */
export async function runDaily(opts) { throw new Error("not implemented"); }

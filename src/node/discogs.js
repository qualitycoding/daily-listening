// Interface D-003.
export const USER_AGENT = "DailyListening/1.0 +https://github.com/qualitycoding/daily-listening";
/**
 * One authenticated GET to api.discogs.com with the D-003 throttle and retry rules; returns the parsed JSON body.
 * Used by fetchCollection and by the contract check (src/node/contract-cli.js), which needs raw item field names.
 * @param {{path: string, token: string, fetchImpl: typeof fetch, sleep: (ms: number) => Promise<void>, now?: () => number, state?: {lastStart: number|null}}} opts
 * @returns {Promise<any>}
 */
export async function discogsGetJson(opts) { throw new Error("not implemented"); }
/**
 * Fetch every collection item from folder 0 and map to Album objects (deduplicated by releaseId).
 * @param {{username: string, token: string, fetchImpl: typeof fetch, sleep: (ms: number) => Promise<void>, now?: () => number}} opts
 * @returns {Promise<import('../core/pick.js').Album[]>}
 * Errors never contain the token.
 */
export async function fetchCollection(opts) { throw new Error("not implemented"); }

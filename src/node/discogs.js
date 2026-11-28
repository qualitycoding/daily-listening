// Interface D-003.
export const USER_AGENT = "DailyListening/1.0 +https://github.com/qualitycoding/daily-listening";
/**
 * Fetch every collection item from folder 0 and map to Album objects (deduplicated by releaseId).
 * @param {{username: string, token: string, fetchImpl: typeof fetch, sleep: (ms: number) => Promise<void>, now?: () => number}} opts
 * @returns {Promise<import('../core/pick.js').Album[]>}
 * Errors never contain the token.
 */
export async function fetchCollection(opts) { throw new Error("not implemented"); }

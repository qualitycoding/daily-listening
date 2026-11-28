// Interface D-013. Pure: turns published data and the clock into what the page shows.
/**
 * @param {{days: Array<{date: string, pick: number, shortlist: number[], relaxed: boolean}>, albums: Object<string, object>, mbids: Object<string, string|null>}} published  (the parsed site/data/today.json, D-015)
 * @param {Date} now
 * @param {number} index refresh index
 * @returns {{date: string, label: 'today'|'yesterday'|'stale', stale: boolean, album: object, images: string[], index: number, canRefresh: boolean, lateDays: number, collectionAgeDays: number}|{empty: true}}
 * lateDays = max(0, daysBetween(published.generatedFor, londonParts(now).date) - 1), or 0 when generatedFor is absent (R-015).
 * collectionAgeDays = max(0, daysBetween(londonParts(new Date(published.collectionFetchedAt)).date, londonParts(now).date)), or 0 when absent (R-027).
 */
export function viewModel(published, now, index) { throw new Error("not implemented"); }
/** Escape text for HTML. @param {string} s @returns {string} */
export function escapeHtml(s) { throw new Error("not implemented"); }

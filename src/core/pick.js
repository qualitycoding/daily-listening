// Interface D-004. Pure.
export const HISTORY_WINDOW_DAYS = 730;
export const SHORTLIST_SIZE = 10;
export const LOOKAHEAD_DAYS = 7;
/**
 * @typedef {{releaseId: number, title: string, artists: string[], year: number|null, coverImage: string|null}} Album
 * @typedef {{date: string, releaseId: number}} DatedId
 * @typedef {{date: string, pick: number, shortlist: number[], relaxed: boolean}} Day
 */
/** Unique albums by releaseId, sorted ascending. @param {Album[]} albums @returns {Album[]} */
export function uniqueAlbums(albums) { throw new Error("not implemented"); }
/** Release IDs blocked on a date by the listening history (date - 730 days .. date inclusive). @param {DatedId[]} listened @param {string} date @returns {Set<number>} */
export function blockedByHistory(listened, date) { throw new Error("not implemented"); }
/**
 * Build the published schedule.
 * @param {{albums: Album[], picks: DatedId[], listened: DatedId[], startDate: string, previous: Day[]|null, days?: number, shortlistSize?: number}} input
 * @returns {{days: Day[], picksToRecord: DatedId[]}} picksToRecord holds the picks for dates <= startDate that are not yet in picks
 */
export function buildSchedule(input) { throw new Error("not implemented"); }

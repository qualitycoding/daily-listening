// Interface D-013. Pure. Index 0 is the day's pick; 1..n are the shortlist in order.
/** @param {{pick: number, shortlist: number[]}} day @param {number} index @returns {number} releaseId */
export function choiceAt(day, index) { throw new Error("not implemented"); }
/** @param {{pick: number, shortlist: number[]}} day @param {number} index @returns {number|null} next index, or null when the shortlist is used up */
export function nextIndex(day, index) { throw new Error("not implemented"); }
/** Read the saved index; any storage error or bad value gives 0. @param {{getItem(k: string): string|null}|null} storage @param {string} date @param {{pick:number, shortlist:number[]}} day @returns {number} */
export function loadIndex(storage, date, day) { throw new Error("not implemented"); }
/** Save the index; storage errors are reported by returning false, never thrown. @returns {boolean} */
export function saveIndex(storage, date, index) { throw new Error("not implemented"); }
/**
 * Refresh state for one displayed date (D-013, amended by D-026). The index is kept in memory for the page's lifetime;
 * storage only mirrors it, so a storage failure loses the remembering, never the stepping (SC-5).
 * current(): the index, starting from loadIndex(storage, date, day). advance(): moves to nextIndex(day, current());
 * returns the new index after mirroring it with saveIndex (whose result is ignored), or null, leaving the index unchanged, when the shortlist is used up.
 * @param {{getItem(k: string): string|null, setItem(k: string, v: string): void}|null} storage @param {string} date @param {{pick:number, shortlist:number[]}} day
 * @returns {{current(): number, advance(): number|null}}
 */
export function createRefreshState(storage, date, day) { throw new Error("not implemented"); }

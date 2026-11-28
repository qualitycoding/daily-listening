// Interface D-013. Pure. Index 0 is the day's pick; 1..n are the shortlist in order.
const keyFor = (date) => `daily-listening:refresh:${date}`;
/** @param {{pick: number, shortlist: number[]}} day @param {number} index @returns {number} releaseId */
export function choiceAt(day, index) {
  if (!Number.isInteger(index) || index < 0 || index > day.shortlist.length) throw new RangeError(`refresh index out of range: ${index}`);
  return index === 0 ? day.pick : day.shortlist[index - 1];
}
/** @param {{pick: number, shortlist: number[]}} day @param {number} index @returns {number|null} next index, or null when the shortlist is used up */
export function nextIndex(day, index) {
  return index < day.shortlist.length ? index + 1 : null;
}
/** Read the saved index; any storage error or bad value gives 0. @param {{getItem(k: string): string|null}|null} storage @param {string} date @param {{pick:number, shortlist:number[]}} day @returns {number} */
export function loadIndex(storage, date, day) {
  try {
    const saved = storage?.getItem(keyFor(date));
    if (typeof saved === "string" && /^\d+$/.test(saved) && Number(saved) <= day.shortlist.length) return Number(saved);
  } catch {
    // Blocked or broken storage: start from the pick.
  }
  return 0;
}
/** Save the index; storage errors are reported by returning false, never thrown. @returns {boolean} */
export function saveIndex(storage, date, index) {
  try {
    if (!storage) return false;
    storage.setItem(keyFor(date), String(index));
    return true;
  } catch {
    return false;
  }
}
/**
 * Refresh state for one displayed date (D-013, amended by D-026). The index is kept in memory for the page's lifetime;
 * storage only mirrors it, so a storage failure loses the remembering, never the stepping (SC-5).
 * current(): the index, starting from loadIndex(storage, date, day). advance(): moves to nextIndex(day, current());
 * returns the new index after mirroring it with saveIndex (whose result is ignored), or null, leaving the index unchanged, when the shortlist is used up.
 * @param {{getItem(k: string): string|null, setItem(k: string, v: string): void}|null} storage @param {string} date @param {{pick:number, shortlist:number[]}} day
 * @returns {{current(): number, advance(): number|null}}
 */
export function createRefreshState(storage, date, day) {
  let index = loadIndex(storage, date, day);
  return {
    current: () => index,
    advance() {
      const next = nextIndex(day, index);
      if (next === null) return null;
      index = next;
      saveIndex(storage, date, index);
      return index;
    },
  };
}

// Interface D-004. Pure.
import { addDays } from "./london.js";
import { seededShuffle } from "./prng.js";
export const HISTORY_WINDOW_DAYS = 730;
export const SHORTLIST_SIZE = 10;
export const LOOKAHEAD_DAYS = 7;
/**
 * @typedef {{releaseId: number, title: string, artists: string[], year: number|null, coverImage: string|null}} Album
 * @typedef {{date: string, releaseId: number}} DatedId
 * @typedef {{date: string, pick: number, shortlist: number[], relaxed: boolean}} Day
 */
/** Unique albums by releaseId, sorted ascending. @param {Album[]} albums @returns {Album[]} */
export function uniqueAlbums(albums) {
  const byId = new Map();
  for (const a of albums) if (!byId.has(a.releaseId)) byId.set(a.releaseId, a);
  return [...byId.values()].sort((a, b) => a.releaseId - b.releaseId);
}
/** Release IDs blocked on a date by the listening history (date - 730 days .. date inclusive). @param {DatedId[]} listened @param {string} date @returns {Set<number>} */
export function blockedByHistory(listened, date) {
  const from = addDays(date, -HISTORY_WINDOW_DAYS);
  const blocked = new Set();
  for (const e of listened) if (e.date >= from && e.date <= date) blocked.add(e.releaseId);
  return blocked;
}
/**
 * Build the published schedule.
 * @param {{albums: Album[], picks: DatedId[], listened: DatedId[], startDate: string, previous: Day[]|null, days?: number, shortlistSize?: number}} input
 * @returns {{days: Day[], picksToRecord: DatedId[]}} picksToRecord holds the picks for dates <= startDate that are not yet in picks
 */
export function buildSchedule(input) {
  const { picks, listened, startDate, previous } = input;
  const days = input.days ?? LOOKAHEAD_DAYS;
  const shortlistSize = input.shortlistSize ?? SHORTLIST_SIZE;
  const unique = uniqueAlbums(input.albums);
  if (unique.length === 0) throw new Error("empty collection");
  const ids = unique.map((a) => a.releaseId);
  const inCollection = new Set(ids);
  const prevByDate = new Map((previous ?? []).map((d) => [d.date, d]));
  const pickedDates = new Set(picks.map((e) => e.date));
  const later = (map, id, date) => { if (!map.has(id) || map.get(id) < date) map.set(id, date); };

  const lastPicked = new Map();
  for (const e of picks) later(lastPicked, e.releaseId, e.date);
  for (const d of previous ?? []) if (d.date < startDate && !pickedDates.has(d.date)) later(lastPicked, d.pick, d.date);

  const listenedBy = new Map();
  for (const e of listened) {
    if (!listenedBy.has(e.releaseId)) listenedBy.set(e.releaseId, []);
    listenedBy.get(e.releaseId).push(e.date);
  }

  const dates = Array.from({ length: days }, (_, i) => addDays(startDate, i));
  const blockedOn = new Map(dates.map((d) => [d, blockedByHistory(listened, d)]));
  const fixed = new Map();

  for (const date of dates) {
    const prev = prevByDate.get(date);
    if (!prev) continue;
    const blocked = blockedOn.get(date);
    const usable = [prev.pick, ...prev.shortlist].every((id) => inCollection.has(id) && !blocked.has(id));
    if (!usable) continue;
    fixed.set(date, prev);
    later(lastPicked, prev.pick, date);
  }

  const result = [];
  for (const date of dates) {
    if (fixed.has(date)) { result.push(fixed.get(date)); continue; }
    const blocked = blockedOn.get(date);
    const position = new Map(seededShuffle(ids, "daily-listening:" + date).map((id, i) => [id, i]));
    const eligible = ids.filter((id) => !blocked.has(id));
    const relaxed = eligible.length < shortlistSize + 1;
    const byRank = (a, b) => position.get(a) - position.get(b);
    // Never picked first, otherwise the earlier pick first (the order of D-004 "order").
    const byPick = (a, b) => {
      const pa = lastPicked.get(a), pb = lastPicked.get(b);
      return pa === pb ? 0 : pa === undefined ? -1 : pb === undefined ? 1 : pa < pb ? -1 : 1;
    };
    // Relaxed (D-026): the later of the last pick and the last listen on or before this date; an album with neither is earliest.
    const laterDate = (id) => {
      const heard = (listenedBy.get(id) ?? []).filter((d) => d <= date).sort().at(-1) ?? "";
      const picked = lastPicked.get(id) ?? "";
      return heard > picked ? heard : picked;
    };
    const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
    const ordered = relaxed
      ? [...ids].sort((a, b) => cmp(laterDate(a), laterDate(b)) || byPick(a, b) || byRank(a, b))
      : eligible.sort((a, b) => byPick(a, b) || byRank(a, b));
    const pick = ordered[0];
    result.push({ date, pick, shortlist: ordered.slice(1, 1 + Math.min(shortlistSize, ordered.length - 1)), relaxed });
    later(lastPicked, pick, date);
  }

  const picksToRecord = [];
  for (const d of previous ?? []) if (d.date < startDate && !pickedDates.has(d.date)) picksToRecord.push({ date: d.date, releaseId: d.pick });
  picksToRecord.sort((a, b) => a.date.localeCompare(b.date));
  const first = result[0];
  if (!picks.some((e) => e.date === startDate && e.releaseId === first.pick)) picksToRecord.push({ date: startDate, releaseId: first.pick });
  return { days: result, picksToRecord };
}

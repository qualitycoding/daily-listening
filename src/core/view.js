// Interface D-013. Pure: turns published data and the clock into what the page shows.
import { daysBetween, londonParts, revealDate } from "./london.js";
import { imageCandidates } from "./images.js";
import { choiceAt, nextIndex } from "./refresh.js";

/**
 * @param {{days: Array<{date: string, pick: number, shortlist: number[], relaxed: boolean}>, albums: Object<string, object>, mbids: Object<string, string|null>}} published  (the parsed site/data/today.json, D-015)
 * @param {Date} now
 * @param {number} index refresh index
 * @returns {{date: string, label: 'today'|'yesterday'|'stale', stale: boolean, album: object, images: string[], index: number, canRefresh: boolean, lateDays: number, collectionAgeDays: number}|{empty: true}}
 * lateDays = max(0, daysBetween(published.generatedFor, londonParts(now).date) - 1), or 0 when generatedFor is absent (R-015).
 * collectionAgeDays = max(0, daysBetween(londonParts(new Date(published.collectionFetchedAt)).date, londonParts(now).date)), or 0 when absent (R-027).
 */
export function viewModel(published, now, index) {
  const days = published.days ?? [];
  if (days.length === 0) return { empty: true };
  const want = revealDate(now);
  let day = days.find((d) => d.date === want);
  const stale = day === undefined;
  if (stale) day = want > days.at(-1).date ? days.at(-1) : days[0];
  const today = londonParts(now).date;
  const label = stale ? "stale" : day.date === today ? "today" : "yesterday";
  const safeIndex = Number.isInteger(index) && index >= 0 && index <= day.shortlist.length ? index : 0;
  const releaseId = choiceAt(day, safeIndex);
  const album = published.albums?.[releaseId];
  if (!album) return { empty: true };
  const lateDays = published.generatedFor ? Math.max(0, daysBetween(published.generatedFor, today) - 1) : 0;
  const collectionAgeDays = Number.isFinite(Date.parse(published.collectionFetchedAt))
    ? Math.max(0, daysBetween(londonParts(new Date(published.collectionFetchedAt)).date, today))
    : 0;
  return {
    date: day.date,
    label,
    stale,
    album,
    images: imageCandidates(album, published.mbids?.[releaseId] ?? null),
    index: safeIndex,
    canRefresh: nextIndex(day, safeIndex) !== null,
    lateDays,
    collectionAgeDays,
  };
}
export { escapeHtml } from "./escape.js";

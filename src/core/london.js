// Interface D-007. Pure; runs in Node and the browser.
export const TIME_ZONE = "Europe/London";
export const REVEAL = "07:30";
const REVEAL_MINUTES = 7 * 60 + 30;
const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
/** @param {Date} instant @returns {{date: string, hour: number, minute: number}} London wall-clock parts; date as YYYY-MM-DD */
export function londonParts(instant) {
  const p = Object.fromEntries(formatter.formatToParts(instant).filter((x) => x.type !== "literal").map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute) };
}
const dayNumber = (date) => {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
};
/** @param {string} date YYYY-MM-DD @param {number} n @returns {string} */
export function addDays(date, n) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
/** Whole days from a to b (b - a). @param {string} a @param {string} b @returns {number} */
export function daysBetween(a, b) {
  return dayNumber(b) - dayNumber(a);
}
/** The date whose album is shown at this instant: today's London date from 07:30, otherwise yesterday's. @param {Date} instant @returns {string} */
export function revealDate(instant) {
  const p = londonParts(instant);
  return p.hour * 60 + p.minute >= REVEAL_MINUTES ? p.date : addDays(p.date, -1);
}

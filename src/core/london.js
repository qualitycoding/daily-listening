// Interface D-007. Pure; runs in Node and the browser.
export const TIME_ZONE = "Europe/London";
export const REVEAL = "07:30";
/** @param {Date} instant @returns {{date: string, hour: number, minute: number}} London wall-clock parts; date as YYYY-MM-DD */
export function londonParts(instant) { throw new Error("not implemented"); }
/** @param {string} date YYYY-MM-DD @param {number} n @returns {string} */
export function addDays(date, n) { throw new Error("not implemented"); }
/** Whole days from a to b (b - a). @param {string} a @param {string} b @returns {number} */
export function daysBetween(a, b) { throw new Error("not implemented"); }
/** The date whose album is shown at this instant: today's London date from 07:30, otherwise yesterday's. @param {Date} instant @returns {string} */
export function revealDate(instant) { throw new Error("not implemented"); }

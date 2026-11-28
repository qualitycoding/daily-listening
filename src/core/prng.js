// Interface D-004. Pure; runs in Node and the browser.
/** FNV-1a 32-bit hash of a string. @param {string} s @returns {number} unsigned 32-bit */
export function hashSeed(s) { throw new Error("not implemented"); }
/** Mulberry32 generator. @param {number} seed @returns {() => number} values in [0, 1) */
export function mulberry32(seed) { throw new Error("not implemented"); }
/** Deterministic Fisher-Yates shuffle (new array). @template T @param {T[]} items @param {string} seedText @returns {T[]} */
export function seededShuffle(items, seedText) { throw new Error("not implemented"); }

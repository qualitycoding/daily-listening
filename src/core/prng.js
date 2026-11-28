// Interface D-004. Pure; runs in Node and the browser.
/** FNV-1a 32-bit hash of a string. @param {string} s @returns {number} unsigned 32-bit */
export function hashSeed(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/** Mulberry32 generator. @param {number} seed @returns {() => number} values in [0, 1) */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Deterministic Fisher-Yates shuffle (new array). @template T @param {T[]} items @param {string} seedText @returns {T[]} */
export function seededShuffle(items, seedText) {
  const out = items.slice();
  const rng = mulberry32(hashSeed(seedText));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

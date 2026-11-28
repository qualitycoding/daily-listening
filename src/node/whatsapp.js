// Interface D-009.
/** @typedef {{date: string, time: string, sender: string|null, text: string, system: boolean}} Message */
/** Parse an exported chat. @param {string} text @param {{dateOrder?: 'dmy'|'mdy'|'auto'}} [opts] @returns {Message[]} */
export function parseExport(text, opts) { throw new Error("not implemented"); }
/** Normalise text for matching. @param {string} s @returns {string} */
export function normalise(s) { throw new Error("not implemented"); }
/**
 * Match messages to albums (A-018).
 * @returns {{matches: Array<{date: string, releaseId: number}>, unmatched: Message[], ambiguous: Array<{message: Message, releaseIds: number[]}>}}
 */
export function matchMessages(messages, albums) { throw new Error("not implemented"); }
/** Merge new matches into a listened file object; result has only {date, releaseId} entries, sorted and unique. */
export function mergeListened(existing, matches) { throw new Error("not implemented"); }

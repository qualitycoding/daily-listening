// Interface D-009.
/**
 * Import a WhatsApp export into data/listened.json.
 * Reads albums from <dataDir>/collection.json; merges into <dataDir>/listened.json (created if absent), written atomically.
 * additions: extra entries given by the owner at G-004, as "releaseId:YYYY-MM-DD" strings; each must name an album in the collection.
 * Refuses an exportPath inside repoRoot unless it is under <repoRoot>/private/ (git-ignored).
 * @param {{exportPath: string, dataDir: string, repoRoot: string, dateOrder?: 'dmy'|'mdy'|'auto', additions?: string[], now: Date, log: (s:string)=>void}} opts
 * An export in which no message header is recognised throws Error("no messages recognised") before anything is written (R-040).
 * Matches of any age are kept (the 730-day window applies only when picking). log receives only the two summary lines;
 * the unmatched and ambiguous messages are returned as reviewLines ("<date> <time> <sender>: <text>") for the CLI to write to private/import-review.txt.
 * @returns {Promise<{matched: number, unmatched: number, ambiguous: number, added: number, reviewLines: string[]}>}
 */
export async function importChat(opts) { throw new Error("not implemented"); }

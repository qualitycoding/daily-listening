// Interface D-009.
import fs from "node:fs";
import path from "node:path";
import { matchMessages, mergeListened, parseExport } from "./whatsapp.js";

const ADDITION = /^(\d+):(\d{4})-(\d{2})-(\d{2})$/;

const realOrResolved = (p) => {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
};

function checkExportPath(exportPath, repoRoot) {
  const rel = path.relative(realOrResolved(repoRoot), realOrResolved(exportPath));
  const inside = rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel);
  const underPrivate = rel.startsWith("private" + path.sep);
  if (inside && !underPrivate) throw new Error("export must be outside the repository or under private/");
}

function parseAddition(value, knownIds) {
  const m = ADDITION.exec(value);
  const ok = m !== null && knownIds.has(Number(m[1])) && isRealDate(Number(m[2]), Number(m[3]), Number(m[4]));
  if (!ok) throw new Error(`invalid addition ${value}`);
  return { date: `${m[2]}-${m[3]}-${m[4]}`, releaseId: Number(m[1]) };
}

function isRealDate(y, m, d) {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function readExistingListened(file) {
  if (!fs.existsSync(file)) return { entries: [] };
  const parsed = readJson(file);
  const valid = Array.isArray(parsed?.entries) && parsed.entries.every((e) => typeof e?.date === "string" && Number.isInteger(e?.releaseId));
  if (!valid) throw new Error("listened.json is malformed");
  return parsed;
}

const reviewLine = (m) => `${m.date} ${m.time} ${m.sender}: ${m.text.split("\n").map((l) => l.trim()).join(" | ")}`;

/**
 * Import a WhatsApp export into data/listened.json.
 * Reads albums from <dataDir>/collection.json; merges into <dataDir>/listened.json (created if absent), written atomically.
 * additions: extra entries given by the owner at G-004, as "releaseId:YYYY-MM-DD" strings; each must name an album in the collection.
 * Refuses an exportPath inside repoRoot unless it is under <repoRoot>/private/ (git-ignored).
 * @param {{exportPath: string, dataDir: string, repoRoot: string, dateOrder?: 'dmy'|'mdy'|'auto', additions?: string[], now: Date, log: (s:string)=>void}} opts
 * An export in which no message header is recognised throws Error("no messages recognised") before anything is written (R-040).
 * Matches of any age are kept (the 730-day window applies only when picking). log receives only the two summary lines;
 * the unmatched and ambiguous messages are returned as reviewLines ("<date> <time> <sender>: <text>") for the CLI to write to private/import-review.txt.
 * @returns {Promise<{matched: number, unmatched: number, ambiguous: number, system: number, added: number, reviewLines: string[]}>}
 */
export async function importChat(opts) {
  const { exportPath, dataDir, repoRoot, now, log } = opts;
  checkExportPath(exportPath, repoRoot);
  const collection = readJson(path.join(dataDir, "collection.json"));
  const albums = collection.albums;
  const knownIds = new Set(albums.map((a) => a.releaseId));
  const additions = (opts.additions ?? []).map((value) => parseAddition(value, knownIds));
  const listenedFile = path.join(dataDir, "listened.json");
  const existing = readExistingListened(listenedFile);

  const messages = parseExport(fs.readFileSync(exportPath, "utf8"), { dateOrder: opts.dateOrder ?? "auto" });
  if (messages.length === 0) throw new Error("no messages recognised");
  const { matches, unmatched, ambiguous } = matchMessages(messages, albums);

  const before = mergeListened(existing, matches);
  const merged = mergeListened(before, additions);
  const added = merged.entries.length - before.entries.length;
  const dates = messages.map((m) => m.date).sort();

  const out = { importedAt: now.toISOString(), entries: merged.entries };
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${listenedFile}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(out, null, 2) + "\n");
  fs.renameSync(tmp, listenedFile);

  const system = messages.filter((m) => m.system).length;
  log(`matched ${matches.length}, unmatched ${unmatched.length}, ambiguous ${ambiguous.length}, system ${system}, added ${added}`);
  log(`covers ${dates[0]} to ${dates.at(-1)}`);
  return {
    matched: matches.length,
    unmatched: unmatched.length,
    ambiguous: ambiguous.length,
    system,
    added,
    reviewLines: [...unmatched, ...ambiguous.map((a) => a.message)].map(reviewLine),
  };
}

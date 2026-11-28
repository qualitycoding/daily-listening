// Interface D-014. Orchestrates one daily run against a data directory.
import fs from "node:fs";
import path from "node:path";
import { londonParts, TIME_ZONE, REVEAL } from "../core/london.js";
import { buildSchedule } from "../core/pick.js";
import { fetchCollection } from "./discogs.js";
import { resolveMbids } from "./musicbrainz.js";

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** Reads a state file: null when absent; throws when it is not valid JSON of the expected shape. */
function readState(file, isValid) {
  if (!fs.existsSync(file)) return null;
  const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!isValid(parsed)) throw new Error("unexpected shape");
  return parsed;
}

function writeAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + "\n");
  fs.renameSync(tmp, file);
}

const isEntry = (e) => isObject(e) && typeof e.date === "string" && Number.isInteger(e.releaseId);
const isAlbum = (a) => isObject(a) && Number.isInteger(a.releaseId) && typeof a.title === "string" && Array.isArray(a.artists);
const isDay = (d) => isObject(d) && typeof d.date === "string" && Number.isInteger(d.pick) && Array.isArray(d.shortlist) && d.shortlist.every(Number.isInteger);

const STATE = [
  ["collection.json", (v) => Array.isArray(v?.albums) && v.albums.every(isAlbum)],
  ["picks.json", (v) => Array.isArray(v?.entries) && v.entries.every(isEntry)],
  ["listened.json", (v) => Array.isArray(v?.entries) && v.entries.every(isEntry)],
  ["mbids.json", isObject],
];

/**
 * @param {{dataDir: string, siteDataDir: string, now: Date, username: string|undefined, token: string|undefined, fetchImpl: typeof fetch, sleep: (ms:number)=>Promise<void>, log: (s: string) => void}} opts
 * @returns {Promise<{exitCode: 0|1|2|3, collectionSource: 'live'|'cache'|'none', fresh: boolean}>}
 * exitCode 0 success; 1 live fetch failed and the cached collection was used (schedule still written); 2 configuration error; 3 corrupt state file (nothing written).
 */
export async function runDaily(opts) {
  const { dataDir, siteDataDir, now, username, token, fetchImpl, sleep, log } = opts;
  const finish = (exitCode, collectionSource, fresh = false) => ({ exitCode, collectionSource, fresh });

  if (!username) { log("::error::DISCOGS_USERNAME is empty"); return finish(2, "none"); }
  if (!token) { log("::error::DISCOGS_TOKEN is empty"); return finish(2, "none"); }

  const state = {};
  let published;
  try {
    for (const [name, isValid] of STATE) state[name] = readState(path.join(dataDir, name), isValid);
    published = readState(path.join(siteDataDir, "today.json"), (v) => Array.isArray(v?.days) && v.days.every(isDay));
  } catch (e) {
    log(`::error::A state file could not be read (${e.message}); nothing was written`);
    return finish(3, "none");
  }

  const startDate = londonParts(now).date;
  if (published && published.generatedFor === startDate && published.collectionSource === "live") {
    log(`daily: ${startDate} source=live albums=${state["collection.json"]?.albums.length ?? 0} exit=0`);
    return finish(0, "live", true);
  }

  let albums = null;
  let source = "none";
  let fetchedAt = null;
  let exitCode = 0;
  try {
    const live = await fetchCollection({ username, token, fetchImpl, sleep });
    if (live.length > 0) {
      albums = live;
      source = "live";
      fetchedAt = now.toISOString();
    } else {
      log("::error::Discogs returned an empty collection");
    }
  } catch (e) {
    log(`::error::Discogs fetch failed: ${e.message}`);
  }
  if (albums === null) {
    exitCode = 1;
    const cache = state["collection.json"];
    if (cache && cache.albums.length > 0) {
      albums = cache.albums;
      source = "cache";
      fetchedAt = cache.fetchedAt;
    } else {
      log("daily: no collection available; nothing written");
      return finish(1, "none");
    }
  }

  const picks = state["picks.json"]?.entries ?? [];
  const { days, picksToRecord } = buildSchedule({
    albums, picks, listened: state["listened.json"]?.entries ?? [], startDate, previous: published?.days ?? null,
  });

  const byId = new Map(albums.map((a) => [a.releaseId, a]));
  const shownIds = [...new Set(days.flatMap((d) => [d.pick, ...d.shortlist]))];
  const mbidCache = await resolveMbids({ releaseIds: shownIds, cache: state["mbids.json"] ?? {}, today: startDate, fetchImpl, sleep, log });

  const firstPick = days[0].pick;
  const entries = [...picks.filter((e) => e.date !== startDate || e.releaseId === firstPick), ...picksToRecord]
    .filter((e, i, all) => all.findIndex((o) => o.date === e.date && o.releaseId === e.releaseId) === i)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (source === "live") writeAtomic(path.join(dataDir, "collection.json"), { fetchedAt, albums });
  writeAtomic(path.join(dataDir, "picks.json"), { entries });
  writeAtomic(path.join(dataDir, "mbids.json"), mbidCache);
  writeAtomic(path.join(siteDataDir, "today.json"), {
    generatedAt: now.toISOString(),
    generatedFor: startDate,
    collectionSource: source,
    collectionFetchedAt: fetchedAt,
    timeZone: TIME_ZONE,
    reveal: REVEAL,
    days,
    albums: Object.fromEntries(shownIds.map((id) => [id, byId.get(id)])),
    mbids: Object.fromEntries(shownIds.map((id) => [id, mbidCache[String(id)]?.mbid ?? null])),
  });

  log(`daily: ${startDate} source=${source} albums=${albums.length} exit=${exitCode}`);
  return finish(exitCode, source);
}

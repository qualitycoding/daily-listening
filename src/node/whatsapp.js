// Interface D-009.
/** @typedef {{date: string, time: string, sender: string|null, text: string, system: boolean}} Message */

const IOS_HEADER = /^\[(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}), (\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([ap]m))?\] (.*)$/i;
const ANDROID_HEADER = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}), (\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([ap]m))? - (.*)$/i;
const ENCRYPTION_NOTICE = "Messages and calls are end-to-end encrypted";

const pad = (n) => String(n).padStart(2, "0");
const isRealDate = (y, m, d) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};

/** Parse an exported chat. @param {string} text @param {{dateOrder?: 'dmy'|'mdy'|'auto'}} [opts] @returns {Message[]} */
export function parseExport(text, opts) {
  const requested = opts?.dateOrder ?? "auto";
  const cleaned = text.replace(/[\u202f\u00a0]/g, " ").replace(/\p{Cf}/gu, "");
  const headers = [];
  let dayFirstLine = null;
  let monthFirstLine = null;
  for (const [index, line] of cleaned.split(/\r?\n/).entries()) {
    const m = IOS_HEADER.exec(line) ?? ANDROID_HEADER.exec(line);
    if (m) {
      const lineNo = index + 1;
      if (Number(m[1]) > 12) dayFirstLine ??= lineNo;
      if (Number(m[2]) > 12) monthFirstLine ??= lineNo;
      headers.push({ lineNo, m, continuation: [] });
    } else if (headers.length > 0) {
      headers[headers.length - 1].continuation.push(line);
    }
  }
  let order = requested;
  if (requested === "auto") {
    if (dayFirstLine !== null && monthFirstLine !== null) throw new Error(`date order conflict on lines ${dayFirstLine} and ${monthFirstLine}`);
    order = monthFirstLine !== null ? "mdy" : "dmy";
  }

  const raw = headers.map(({ lineNo, m, continuation }) => {
    const [first, second] = [Number(m[1]), Number(m[2])];
    const [day, month] = order === "mdy" ? [second, first] : [first, second];
    const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    if (!isRealDate(year, month, day)) throw new Error(`invalid date for date order ${order} on line ${lineNo}`);
    const suffix = m[7]?.toLowerCase();
    const hour = suffix ? (Number(m[4]) % 12) + (suffix === "pm" ? 12 : 0) : Number(m[4]);
    const rest = [m[8], ...continuation].join("\n");
    const firstLine = m[8];
    const cut = firstLine.indexOf(": ");
    const sender = cut === -1 ? null : firstLine.slice(0, cut).replace(/^~\s*/, "").trim();
    const body = cut === -1 ? rest : rest.slice(cut + 2);
    return { date: `${year}-${pad(month)}-${pad(day)}`, time: `${pad(hour)}:${m[5]}`, sender, text: body.trim() };
  });

  // D-026 (AD-004): only the file's first header line can name the chat, so a later forged notice cannot choose a sender to discard.
  const chatName = raw.length > 0 && raw[0].sender !== null && raw[0].text.startsWith(ENCRYPTION_NOTICE) ? raw[0].sender : null;
  return raw.map((r) => {
    const system = r.sender === null || (chatName !== null && r.sender === chatName);
    return { date: r.date, time: r.time, sender: system ? null : r.sender, text: r.text, system };
  });
}

/** Normalise text for matching. @param {string} s @returns {string} */
export function normalise(s) {
  const folded = s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("&", " and ").replace(/\s+/g, " ").trim().replace(/ ?\(\d+\)$/, "");
  const words = folded.replace(/[^\p{L}\p{N}]+/gu, " ").replace(/ +/g, " ").trim();
  return words.startsWith("the ") ? words.slice(4) : words;
}

const containsWords = (text, phrase) => phrase !== "" && ` ${text} `.includes(` ${phrase} `);

/** Normalises each album once per matchMessages call. */
function indexAlbums(albums) {
  return albums.map((album) => {
    const title = normalise(album.title);
    const artist = normalise(album.artists[0] ?? "");
    const lastWord = artist.split(" ").at(-1) ?? "";
    return { album, title, artist, lastWord: /^\p{L}{4,}$/u.test(lastWord) ? lastWord : "" };
  });
}

function candidatesFor(text, index) {
  const padded = ` ${text} `;
  const has = (phrase) => phrase !== "" && padded.includes(` ${phrase} `);
  const found = index.filter((c) => has(c.title) && (has(c.artist) || has(c.lastWord)));
  return found.filter((c) => !found.some((o) => o.title !== c.title && containsWords(o.title, c.title)));
}

/**
 * Match messages to albums (A-018).
 * @returns {{matches: Array<{date: string, releaseId: number}>, unmatched: Message[], ambiguous: Array<{message: Message, releaseIds: number[]}>}}
 */
export function matchMessages(messages, albums) {
  const matches = [];
  const unmatched = [];
  const ambiguous = [];
  const index = indexAlbums(albums);
  for (const message of messages) {
    if (message.system) continue;
    const found = candidatesFor(normalise(message.text), index);
    const groups = new Set(found.map((c) => `${c.title}\u0000${c.artist}`));
    if (found.length === 0) unmatched.push(message);
    else if (groups.size === 1) for (const c of found) matches.push({ date: message.date, releaseId: c.album.releaseId });
    else ambiguous.push({ message, releaseIds: found.map((c) => c.album.releaseId) });
  }
  return { matches, unmatched, ambiguous };
}

/** Merge new matches into a listened file object; result has only {date, releaseId} entries, sorted and unique. */
export function mergeListened(existing, matches) {
  const seen = new Map();
  for (const e of [...(existing?.entries ?? []), ...matches]) seen.set(`${e.date}\u0000${e.releaseId}`, { date: e.date, releaseId: e.releaseId });
  const entries = [...seen.values()].sort((a, b) => a.date.localeCompare(b.date) || a.releaseId - b.releaseId);
  return { entries };
}

#!/usr/bin/env node
// Containment check (R-009, S-012). Usage: node scripts/check-no-chat.mjs <export.txt> [<repo-dir>]
// Fails (exit 1) if the staged diff of <repo-dir> (default: current directory) contains any sender name
// or any message text of 12 or more characters from the WhatsApp export. Prints only counts and file names,
// never the matched text. Exit 2 on usage errors.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [exportPath, repoDir = "."] = process.argv.slice(2);
if (!exportPath) { console.error("usage: check-no-chat.mjs <export.txt> [<repo-dir>]"); process.exit(2); }
const HEADER = /^‎?\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s\d{1,2}:\d{2}(?::\d{2})?(?:\s?[ap]\.?m\.?)?\]?\s(?:-\s)?([^:]+?):\s(.*)$/i;
const norm = (s) => s.replace(/[  ]/g, " ").replace(/[‎‏]/g, "").trim();
const senders = new Set();
const texts = new Set();
for (const raw of readFileSync(exportPath, "utf8").split(/\r?\n/)) {
  const line = norm(raw);
  const m = HEADER.exec(line);
  if (m) { senders.add(m[1].trim()); if (m[2].trim().length >= 12) texts.add(m[2].trim()); }
  else if (line.length >= 12) texts.add(line);
}
const diff = execFileSync("git", ["-C", repoDir, "diff", "--cached", "--unified=0", "--no-color"], { encoding: "utf8", maxBuffer: 1 << 28 });
let file = "";
const hits = new Map();
for (const l of diff.split("\n")) {
  if (l.startsWith("+++ ")) { file = l.slice(6); continue; }
  if (!l.startsWith("+") || l.startsWith("+++")) continue;
  const added = norm(l.slice(1));
  let hit = false;
  for (const s of senders) if (s.length >= 2 && added.includes(s)) { hit = true; break; }
  if (!hit) for (const t of texts) if (added.includes(t)) { hit = true; break; }
  if (hit) hits.set(file, (hits.get(file) || 0) + 1);
}
if (hits.size) {
  for (const [f, n] of hits) console.log(`chat content staged: ${f} (${n} line${n === 1 ? "" : "s"})`);
  process.exit(1);
}
console.log(`no chat content staged (${senders.size} senders, ${texts.size} texts checked)`);

#!/usr/bin/env node
// Containment check (R-009, S-012). Usage: node scripts/check-no-chat.mjs <export.txt> [<repo-dir>]
// Fails (exit 1) if the staged diff of <repo-dir> (default: current directory) contains any sender name
// (whole word, 3 or more characters) or any message text of 12 or more characters from the WhatsApp export.
// The chat's own name (the sender of the end-to-end encryption notice) is not treated as a sender.
// Prints only <file>:<line> positions in the staged version, never the matched text. Exit 2 on usage errors.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [exportPath, repoDir = "."] = process.argv.slice(2);
if (!exportPath) { console.error("usage: check-no-chat.mjs <export.txt> [<repo-dir>]"); process.exit(2); }
const HEADER = /^\u200e?\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s\d{1,2}:\d{2}(?::\d{2})?(?:\s?[ap]\.?m\.?)?\]?\s(?:-\s)?([^:]+?):\s(.*)$/i;
const norm = (s) => s.replace(/[\u202f\u00a0]/g, " ").replace(/\p{Cf}/gu, "").trim();
// Senders as WhatsApp writes them: "~ Name" for non-contacts, phone numbers in bidi wrappers (R-050).
const cleanSender = (s) => norm(s).replace(/^~\s*/, "").trim();
const phones = new Set();
const senders = new Set();
const texts = new Set();
for (const raw of readFileSync(exportPath, "utf8").split(/\r?\n/)) {
  const line = norm(raw);
  const m = HEADER.exec(line);
  if (m) {
    const sender = cleanSender(m[1]), text = m[2].trim();
    const digits = sender.replace(/\D/g, "");
    if (/^[+\d\s()-]+$/.test(sender) && digits.length >= 9) phones.add(digits.slice(-9)); // last 9 digits: matches national and international forms
    if (/end-to-end encrypted/i.test(text)) continue;
    if (sender.length >= 3) senders.add(sender);
    if (text.length >= 12) texts.add(text);
  }
  else if (line.length >= 12) texts.add(line);
}
// Binary or NUL-containing staged files cannot be scanned as text, so they fail the check (R-009, F-12 in round 3).
const numstat = execFileSync("git", ["-C", repoDir, "diff", "--cached", "--numstat", "--no-color"], { encoding: "utf8", maxBuffer: 1 << 28 });
const binary = numstat.split("\n").filter((l) => /^-\t-\t/.test(l)).map((l) => l.split("\t")[2]).filter((f) => !f.startsWith("tests/fixtures/"));
if (binary.length) {
  for (const f of binary) console.log(`binary file staged, cannot be checked: ${f}`);
  process.exit(1);
}
const diff = execFileSync("git", ["-C", repoDir, "diff", "--cached", "--unified=0", "--no-color"], { encoding: "utf8", maxBuffer: 1 << 28 });
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const senderRes = [...senders].map((n) => new RegExp(`(^|[^\\p{L}\\p{N}])${esc(n)}($|[^\\p{L}\\p{N}])`, "u"));
let file = "", lineNo = 0, prev = "";
const hits = [];
for (const l of diff.split("\n")) {
  const isHeader = l.startsWith("+++ ") && prev.startsWith("--- ");
  prev = l;
  if (isHeader) { file = l.slice(6); continue; }
  const h = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(l);
  if (h) { lineNo = Number(h[1]); continue; }
  if (!l.startsWith("+")) continue;
  const added = norm(l.slice(1));
  const addedDigits = added.replace(/\D/g, "");
  if (senderRes.some((re) => re.test(added)) || [...texts].some((t) => added.includes(t)) || [...phones].some((d) => addedDigits.includes(d))) hits.push(`${file}:${lineNo}`);
  lineNo++;
}
if (hits.length) {
  for (const h of hits) console.log(`chat content staged: ${h}`);
  process.exit(1);
}
console.log(`no chat content staged (${senders.size} senders, ${texts.size} texts checked)`);

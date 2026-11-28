// FROZEN — DO NOT MODIFY
// T-008 Repository and workflow hygiene. Enforces SC-8, Rule 14, D-007, D-010, D-016; security tests (secrets, pinning, triggers); deployment tests (permissions, rollback input).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const has = (p) => existsSync(new URL(p, root));
// Files the daily job writes. Only these are exempt from the text guards; T-008k restricts what else may live in data/ and site/data/ (R-041, R-049).
const BOT = new Set(["data/collection.json", "data/mbids.json", "data/picks.json", "site/data/today.json"]);
const WF = [".github/workflows/daily.yml", ".github/workflows/ci.yml", ".github/workflows/contract.yml"];
const PINS = {
  "actions/checkout": ["3d3c42e5aac5ba805825da76410c181273ba90b1", "v7.0.1"],
  "actions/setup-node": ["949feb2413d6458794dcd2491c4babbbce0c15c1", "v7.1.0"],
  "actions/upload-pages-artifact": ["fc324d3547104276b827a68afc52ff2a11cc49c9", "v5.0.0"],
  "actions/deploy-pages": ["368f82528645a54fb793d4d04e342629a3f51346", "v5.0.1"],
};

test("T-008a the three workflows exist", () => { for (const f of WF) assert.ok(has(f), `${f} missing`); });

test("T-008b every action is pinned to the verified commit with its tag as a comment (C-014, 1.3.6)", () => {
  for (const f of WF) {
    if (!has(f)) assert.fail(`${f} missing`);
    const uses = [...read(f).matchAll(/^\s*-?\s*uses:\s*(\S+)(.*)$/gm)];
    assert.ok(uses.length > 0, `${f} uses at least one action`);
    for (const [, ref, rest] of uses) {
      const [name, sha] = ref.split("@");
      assert.ok(PINS[name], `${f}: ${name} is not an approved action`);
      assert.equal(sha, PINS[name][0], `${f}: ${name} pinned to the verified commit`);
      assert.match(rest, new RegExp(`#\\s*${PINS[name][1].replace(/\./g, "\\.")}\\b`), `${f}: tag comment for ${name}`);
    }
  }
});

test("T-008c no failure-swallowing idioms and no -latest runner labels (Rule 14, 3.9)", () => {
  for (const f of WF) {
    if (!has(f)) assert.fail(`${f} missing`);
    const t = read(f);
    for (const bad of ["|| true", "continue-on-error", "set +e", "|| :"]) assert.ok(!t.includes(bad), `${f} contains ${bad}`);
    assert.ok(!/runs-on:\s*\S*-latest/.test(t), `${f} uses a -latest label`);
    for (const [, label] of t.matchAll(/runs-on:\s*(\S+)/g)) assert.equal(label, "ubuntu-24.04", `${f}: runner label`);
  }
});

test("T-008d triggers: no pull_request_target anywhere; contract runs on dispatch only; CI has no secrets", () => {
  for (const f of WF) if (has(f)) assert.ok(!read(f).includes("pull_request_target"), f);
  assert.ok(has(WF[2]) && /on:\s*\n\s*workflow_dispatch:/.test(read(WF[2])), "contract.yml is workflow_dispatch only");
  assert.ok(has(WF[2]) && !/\n\s*(schedule|push|pull_request):/.test(read(WF[2])));
  assert.ok(has(WF[1]) && !read(WF[1]).includes("secrets."), "ci.yml uses no secrets");
});

test("T-008e the Discogs token is referenced only where needed (SC-8)", () => {
  const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  const users = files.filter((f) => !f.startsWith("tests/") && !f.startsWith("plan/") && !f.startsWith("research/") && !f.startsWith("premortem/") && f !== "HANDOFF.md" && /secrets\.DISCOGS_TOKEN/.test(readFileSync(new URL(f, root), "utf8")));
  assert.deepEqual(users.sort(), [".github/workflows/contract.yml", ".github/workflows/daily.yml"]);
});

test("T-008f daily.yml: schedule, dispatch with regenerate input, push to main, concurrency, least privilege, deploy job gated by DEPLOY_ENABLED, keep-alive (D-007, D-010, D-021)", () => {
  assert.ok(has(WF[0]), "daily.yml missing");
  const t = read(WF[0]);
  for (const s of ["cron: '17 4 * * *'", "cron: '17 5 * * *'", "workflow_dispatch:", "regenerate:", "branches: [main]", "concurrency:", "cancel-in-progress: false", "node-version: '22.23.5'", "node --test", "pages: write", "id-token: write", "name: github-pages", "actions: write", "/actions/workflows/daily.yml/enable", "vars.DEPLOY_ENABLED == 'true'", "DISCOGS_USERNAME: ${{ vars.DISCOGS_USERNAME }}", "id: commit", "steps.commit.outcome == 'success'"]) {
    assert.ok(t.includes(s), `daily.yml contains ${s}`);
  }
  assert.match(t, /^permissions:\s*\n\s+contents: read\s*$/m, "top-level permissions default to contents: read");
  assert.ok(!t.includes("timezone:"), "D-007: UTC crons, no timezone field");
});

test("T-008g ci.yml runs the suite and the freeze check on pull requests and pushes", () => {
  assert.ok(has(WF[1]), "ci.yml missing");
  const t = read(WF[1]);
  for (const s of ["pull_request:", "push:", "node --test", "sha256sum -c tests/FROZEN_MANIFEST.sha256", "persist-credentials: false", "permissions:", "contents: read"]) assert.ok(t.includes(s), `ci.yml contains ${s}`);
});

test("T-008h no raw chat export is tracked: no file outside tests/fixtures and research/spikes (synthetic samples) has 3 or more WhatsApp header lines (SC-8)", () => {
  const RE = /^\u200e?\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s\d{1,2}:\d{2}/;
  const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter((f) => f && !f.startsWith("tests/fixtures/") && !f.startsWith("research/spikes/") && !BOT.has(f));
  // Bot-written files are exempt by name (R-041, R-049).
  for (const f of files) {
    const buf = readFileSync(new URL(f, root));
    if (buf.includes(0)) continue;
    const n = buf.toString("utf8").split(/\r?\n/).filter((l) => RE.test(l)).length;
    assert.ok(n < 3, `${f} looks like a chat export (${n} header lines)`);
  }
});

test("T-008i .gitignore keeps exports and build output out; no dependencies in package.json (D-001)", () => {
  const gi = read(".gitignore");
  for (const p of ["*.txt", "!tests/fixtures/*.txt", "WhatsApp Chat*", "*.zip", "private/", "_site/"]) assert.ok(gi.split("\n").includes(p), `.gitignore has ${p}`);
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.equal(pkg.engines.node, "22.23.5");
});

test("T-008j tracked files contain no credential patterns (SC-8)", () => {
  const SECRET = /github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|Discogs token=[A-Za-z0-9]{20,}/;
  const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter((f) => f && !BOT.has(f));
  // Bot-written files can hold signed image URLs that look like tokens; they are exempt by name (R-041, R-049).
  for (const f of files) {
    const buf = readFileSync(new URL(f, root));
    if (buf.includes(0)) continue;
    assert.ok(!SECRET.test(buf.toString("utf8")), `${f} matches a secret pattern`);
  }
});

test("T-008k committed history files hold only the allowed fields, and data/ and site/data/ hold only the known files (SC-8, D-009, R-049)", () => {
  const ALLOWED = new Set([...BOT, "data/listened.json", "data/.gitkeep", "site/data/.gitkeep"]);
  const tracked = execFileSync("git", ["ls-files", "data", "site/data"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  for (const f of tracked) assert.ok(ALLOWED.has(f), `${f} is not an allowed file in data/ or site/data/`);
  if (has("data/listened.json")) {
    const l = JSON.parse(read("data/listened.json"));
    assert.deepEqual(Object.keys(l).sort(), ["entries", "importedAt"]);
    for (const e of l.entries) assert.deepEqual(Object.keys(e).sort(), ["date", "releaseId"]);
  }
  if (has("data/picks.json")) {
    for (const e of JSON.parse(read("data/picks.json")).entries) assert.deepEqual(Object.keys(e).sort(), ["date", "releaseId"]);
  }
  assert.ok(true);
});

test("T-008l no tracked file holds importer-style chat lines or a bare token next to the word token (SC-8, R-009, R-011)", () => {
  const CHAT = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} [^:\n]{1,60}: \S/;
  const TOKEN = /token\W{0,20}[A-Za-z0-9]{30,}/i;
  const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter((f) => f && !f.startsWith("tests/") && !f.startsWith("research/spikes/") && !BOT.has(f));
  // Bot-written files are exempt by name; scanning them could fail on album titles (R-030, R-049).
  for (const f of files) {
    const buf = readFileSync(new URL(f, root));
    if (buf.includes(0)) continue;
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      assert.ok(!CHAT.test(line), `${f} contains a line shaped like an imported chat message`);
      assert.ok(!TOKEN.test(line), `${f} contains a long token-like string next to the word token`);
    }
  }
});

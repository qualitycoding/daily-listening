# Plan: daily-listening

<!-- STATUS HEADER: written in Phase 5 -->

Read `HANDOFF.md` first. Paths are relative to the repository root. Every step appends one line per attempt to `EXECUTION_LOG.md`, and pushes after it turns green (Rule 6).

### S-000 Environment & access verification
- Tier: T4
- Profile: software
- Depends on: none
- Inputs: generation branch `gen-20261128T001500Z-daily-listening`; `plan/ENVIRONMENT.md`
- Actions:
  1. `git fetch origin gen-20261128T001500Z-daily-listening && git checkout -b impl-gen-20261128T001500Z-daily-listening origin/gen-20261128T001500Z-daily-listening`
  2. Run every command in `plan/ENVIRONMENT.md` § Setup commands. Expected results:
     - `node --version` prints `v22.23.5`;
     - the test run reports `# tests 81`, with exactly the 4 guard tests passing (D-017);
     - `sha256sum -c` prints `OK` for every line;
     - the schema check prints `all entries valid`.
  3. Re-run the 0.1 checks from your environment:
     - `git ls-remote origin` succeeds;
     - push a no-op tag-free branch update (the `EXECUTION_LOG.md` creation below) and verify it with `git ls-remote origin refs/heads/impl-gen-20261128T001500Z-daily-listening`;
     - record whether `gh api repos/qualitycoding/daily-listening/actions/workflows` answers (field `actions_api`: `yes` or `no`).
  4. Try to read `qualitycoding/Lessons` and `qualitycoding/knowledge` (`git ls-remote https://github.com/qualitycoding/Lessons.git`). If readable, apply `research/PRIOR_KNOWLEDGE.md` § What the implementer must do.
  5. Create `EXECUTION_LOG.md` with the header `| UTC time | step | attempt | outcome | commit | note |` and the first row.
  6. Create an empty `DEVIATIONS.md` with the header `| UTC time | step | substitution | reason |`.
  7. `git add EXECUTION_LOG.md DEVIATIONS.md && git commit -m "S-000 environment verified" && git push -u origin HEAD`
- Outputs: `EXECUTION_LOG.md`, `DEVIATIONS.md`, branch `impl-gen-20261128T001500Z-daily-listening` on the remote
- Evidence produced: none
- Done when:
  - every check in action 2 matches;
  - the branch exists on the remote at local HEAD;
  - `EXECUTION_LOG.md` exists and has a header plus at least one row.
- Checkpoint: `S-000 pass`, with `actions_api` recorded in the log note
- On failure: halt and write `BLOCKED.md` listing the failed checks
- Gate: none
- Relevant decisions/claims: D-001, D-002, C-018, C-019
- Lessons applied: L-20261128T012000Z-node-test-directory-argument (check the test count)
- Exclusive resources: none

### S-001 PRNG and London time
- Tier: T3
- Profile: software
- Depends on: S-000
- Inputs: `src/core/prng.js`, `src/core/london.js` (stubs); `plan/DECISIONS.md` (Pick algorithm, D-007)
- Actions:
  1. Implement `hashSeed` (FNV-1a 32-bit over UTF-16 code units, offset 2166136261, prime 16777619, `Math.imul`, `>>> 0`), `mulberry32` and `seededShuffle` (Fisher–Yates from the last index down, on a copy).
  2. Implement `londonParts` with `Intl.DateTimeFormat("en-GB", {timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"})`, as in `research/spikes/spike-london-time.mjs`.
  3. Implement `addDays` and `daysBetween` on UTC midnight dates (`Date.UTC`), and `revealDate`: compare `hour*60+minute` to 450.
  4. Run `node --test "tests/t001-pick.test.mjs" "tests/t004-time-view.test.mjs"`. T-001b, T-004b, T-004c and T-004d must pass.
- Outputs: `src/core/prng.js`, `src/core/london.js`
- Evidence produced: T-001b, T-004b, T-004c, T-004d green
- Done when: those four tests pass; both files contain no `not implemented`
- Checkpoint: `S-001 pass`
- On failure: fix the implementation and retry. Never edit a test (2E.3); for a test you believe is wrong, see 2E.4 in `HANDOFF.md`
- Gate: none
- Relevant decisions/claims: D-004, D-007, C-010
- Lessons applied: none
- Exclusive resources: none

### S-002 Pick algorithm
- Tier: T2
- Profile: software
- Depends on: S-001
- Inputs: `src/core/pick.js`; `plan/DECISIONS.md` § Pick algorithm
- Actions:
  1. Implement `uniqueAlbums`, `blockedByHistory` and `buildSchedule` exactly as § Pick algorithm describes. Use `Map` and `Set` for last-pick and history lookups, so that T-001n stays under 500 ms.
  2. `node --test "tests/t001-pick.test.mjs"`: every T-001 test must pass.
- Outputs: `src/core/pick.js`
- Evidence produced: T-001 green
- Done when: all T-001 tests pass, including T-001n, which reports its time in the failure message
- Checkpoint: `S-002 pass`
- On failure: if T-001n fails, apply the performance decision rule in `plan/DECISIONS.md`; any other failure, fix and retry
- Gate: none
- Relevant decisions/claims: D-004, A-006, A-016, A-017
- Lessons applied: none
- Exclusive resources: none

### S-003 Discogs and MusicBrainz clients
- Tier: T3
- Profile: software
- Depends on: S-000
- Inputs: `src/node/discogs.js`, `src/node/musicbrainz.js`; D-003, D-005
- Actions:
  1. Implement `fetchCollection` per D-003.
     - `now` defaults to `Date.now`.
     - Before each request after the first, sleep `max(0, 1000 - (now() - lastRequestStart))`, but never less than 1000 ms when `now` does not advance (the T-005c fake clock advances only by sleeping).
     - Retry 429 by sleeping 60000 ms; retry 5xx and network errors by sleeping 2000, 4000 and 8000 ms.
     - On final failure, throw `Error("Discogs request failed: HTTP <status> <path>")` with the token removed (`message.replaceAll(token, "***")`).
  2. Implement `findMbid` and `resolveMbids` per D-005: `encodeURIComponent` the resource URL; accept only MBIDs matching `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/`.
  3. Create `src/node/contract-cli.js`. It runs `fetchCollection` with the environment's `DISCOGS_USERNAME` and `DISCOGS_TOKEN`, then prints:
     - the album count;
     - the field names of the first raw item (no values);
     - for the first 3 albums, whether `findMbid` found an MBID;
     - for the first album with a cover image, the HTTP status of an unauthenticated `fetch(url, {method: "HEAD"})`.
     It exits 1 if `fetchCollection` throws or returns zero albums, and 0 otherwise.
  4. `node --test "tests/t005-discogs.test.mjs" "tests/t006-images.test.mjs"`: T-005 and T-006d to T-006f must pass.
- Outputs: `src/node/discogs.js`, `src/node/musicbrainz.js`, `src/node/contract-cli.js`
- Evidence produced: T-005, T-006d, T-006e, T-006f green
- Done when: those tests pass; `node src/node/contract-cli.js` with no environment exits non-zero, with a message naming the missing variable
- Checkpoint: `S-003 pass`
- On failure: fix and retry
- Gate: none
- Relevant decisions/claims: D-003, D-005, C-001 to C-004, C-016, C-020
- Lessons applied: none
- Exclusive resources: none

### S-004 WhatsApp import
- Tier: T3
- Profile: software
- Depends on: S-000
- Inputs: `src/node/whatsapp.js`, `src/node/import-chat.js`; D-009, A-018; `research/spikes/spike-whatsapp-regex-2.mjs`
- Actions:
  1. Implement `parseExport`, `normalise`, `matchMessages` and `mergeListened` per D-009.
     - `normalise`: NFKD; strip marks `\p{M}`; lower-case; `&` becomes ` and `; remove a trailing Discogs ` (n)`; replace non-letters and non-digits with spaces; collapse spaces; trim; drop a leading `the `.
     - Whole-word containment: `(" " + text + " ").includes(" " + phrase + " ")`.
     - The artist test: the text contains the normalised first artist, or its last word when that word has at least 4 letters.
  2. Implement `importChat` per its JSDoc. Resolve paths with `path.resolve`; an export is inside the tree when `path.relative(repoRoot, exportPath)` does not start with `..`. Write `listened.json` atomically.
  3. Create `src/node/import-chat-cli.js`:
     - arguments `<path> [--date-order dmy|mdy] [--add id:date]...`;
     - `repoRoot = process.cwd()` and `dataDir = repoRoot/data`;
     - print `matched N, unmatched N, ambiguous N, added N`, then the unmatched and ambiguous messages as `date time sender: text`, to stdout only.
  4. `node --test "tests/t002-whatsapp.test.mjs"`: all T-002 tests must pass.
- Outputs: `src/node/whatsapp.js`, `src/node/import-chat.js`, `src/node/import-chat-cli.js`
- Evidence produced: T-002 green
- Done when: all T-002 tests pass
- Checkpoint: `S-004 pass`
- On failure: fix and retry
- Gate: none
- Relevant decisions/claims: D-009, C-011, C-012, C-021, A-018
- Lessons applied: L-20261128T004000Z-whatsapp-spike-missed-12-hour (the fixtures include 12-hour, U+202F and U+200E lines)
- Exclusive resources: none

### S-005 Page logic: refresh, images, view model
- Tier: T3
- Profile: software
- Depends on: S-001
- Inputs: `src/core/refresh.js`, `src/core/images.js`, `src/core/view.js`; D-005, D-013, D-015
- Actions:
  1. Implement `choiceAt`, `nextIndex`, `loadIndex` and `saveIndex` with the key `daily-listening:refresh:<date>`. `loadIndex` accepts only `/^\d+$/` values within range.
  2. Implement `imageCandidates` (skip a non-UUID MBID) and `placeholderDataUri`: a 500×500 SVG with the escaped title and first artist, encoded with `encodeURIComponent` after `data:image/svg+xml;charset=utf-8,`.
  3. Implement `viewModel` and `escapeHtml` (`& < > " '` become `&amp; &lt; &gt; &quot; &#39;`).
     - Find the day whose date equals `revealDate(now)`.
     - If there is none and that date is after the last day, show the last day with `label: "stale"`.
     - If it is before the first day, show the first day as stale.
     - The label is `today` when the date equals London's date at `now`, otherwise `yesterday`.
  4. `node --test "tests/t003-refresh.test.mjs" "tests/t004-time-view.test.mjs" "tests/t006-images.test.mjs"`: all must pass.
- Outputs: `src/core/refresh.js`, `src/core/images.js`, `src/core/view.js`
- Evidence produced: T-003, T-004, T-006a to T-006c green
- Done when: those tests pass
- Checkpoint: `S-005 pass`
- On failure: fix and retry
- Gate: none
- Relevant decisions/claims: D-005, D-013, D-015
- Lessons applied: none
- Exclusive resources: none

### S-006 Daily orchestration and site build
- Tier: T2
- Profile: software
- Depends on: S-002, S-003, S-005
- Inputs: `src/node/daily.js`, `src/node/build-site.js`; D-014, D-015, D-010
- Actions:
  1. Implement `runDaily` per D-014.
     - Use `londonParts(now).date` as `startDate`.
     - The `previous` days come from `site/data/today.json` when present.
     - MBIDs are resolved for every album in the schedule.
     - Each state file is written atomically: write `<name>.tmp`, then `rename`.
     - Configuration and corrupt-state checks happen before any write.
     - Log MusicBrainz failures as `::warning::MusicBrainz lookup failed for <id>: <status>`.
  2. Create `src/node/daily-cli.js`: call `runDaily` with `dataDir = data`, `siteDataDir = site/data`, `now = new Date()`, global `fetch`, a `setTimeout`-based sleep, and `console.log`; then `process.exit(result.exitCode)`.
  3. Implement `buildSite`.
     - Remove `outDir` if it exists, with `fs.rmSync(outDir, {recursive: true, force: true})`, only after checking that `outDir` ends in `_site`.
     - Copy `site/index.html`, `site/app.js`, `site/style.css`, every `src/core/*.js` into `core/`, and `site/data/today.json` into `data/`.
     - Throw `Error("missing <path>")` for any required file that is absent.
     - Return the relative paths.
  4. Create `src/node/build-site-cli.js`: `buildSite({root: process.cwd(), outDir: "_site"})`, then print the file list.
  5. Create `data/.gitkeep` and `site/data/.gitkeep`.
  6. `node --test "tests/t007-daily.test.mjs" "tests/t009-site.test.mjs"`: T-007, T-009c and T-009d must pass.
- Outputs: `src/node/daily.js`, `src/node/daily-cli.js`, `src/node/build-site.js`, `src/node/build-site-cli.js`, `data/.gitkeep`, `site/data/.gitkeep`
- Evidence produced: T-007, T-009c, T-009d green
- Done when: those tests pass
- Checkpoint: `S-006 pass`
- On failure: fix and retry
- Gate: none
- Relevant decisions/claims: D-014, D-015, D-010
- Lessons applied: none
- Exclusive resources: none

### S-007 The page
- Tier: T3
- Profile: software
- Depends on: S-005
- Inputs: D-008, D-012, D-013
- Actions:
  1. Write `site/index.html`. It contains:
     - `<!doctype html>` and `<html lang="en-GB">`;
     - the CSP meta tag from D-013, verbatim;
     - `<meta name="viewport" content="width=device-width, initial-scale=1">`;
     - `<link rel="stylesheet" href="style.css">`;
     - `<main>` with `<p id="label">`, `<img id="cover" alt="">`, `<h1 id="title">`, `<p id="artist">`, `<p id="year">`, `<button type="button" id="refresh">Pick another</button>` and `<p id="status" role="status">`;
     - a `<footer>`, `Data provided by <a href="https://www.discogs.com/" rel="noopener">Discogs</a>. Cover art from the <a href="https://coverartarchive.org/" rel="noopener">Cover Art Archive</a> where available.`;
     - `<script type="module" src="app.js"></script>`.
  2. Write `site/app.js`.
     - Import `./core/london.js`, `./core/refresh.js`, `./core/view.js` and `./core/images.js`.
     - Fetch `data/today.json` with `{cache: "no-store"}`.
     - Compute the view with `loadIndex(localStorage-or-null, …)`.
     - Set text with `textContent` only. The label text is:
       - `today`: "Today's album, `<date>`";
       - `yesterday`: "Yesterday's album (today's arrives at 07:30)";
       - `stale`: "The latest album I have (the daily update is late)".
       - Format dates with `Intl.DateTimeFormat("en-GB", {weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC"})` applied to `<date>T00:00:00Z`.
     - Images: set `cover.src` to `images[0]`; an `error` listener moves to the next candidate.
     - Refresh: `nextIndex`, then `saveIndex`, then re-render. Disable the button when `canRefresh` is false, with status text "No more alternatives today".
     - Re-check `revealDate(new Date())` every 60 s; when it changes, re-fetch and re-render.
     - A fetch failure shows "Could not load today's album." in `#status`.
     - Wrap `localStorage` access in `try`/`catch`; if it throws, use `null`.
  3. Write `site/style.css`: a single centred column, max-width 32rem, system font stack, and the image at `width: 100%; aspect-ratio: 1; object-fit: cover`.
  4. `node --test "tests/t009-site.test.mjs"`: T-009a and T-009b must pass.
- Outputs: `site/index.html`, `site/app.js`, `site/style.css`
- Evidence produced: T-009a, T-009b green
- Done when: those tests pass
- Checkpoint: `S-007 pass`
- On failure: fix and retry
- Gate: none
- Relevant decisions/claims: D-008, D-012, D-013
- Lessons applied: none
- Exclusive resources: none

### S-008 Workflows and README
- Tier: T3
- Profile: software
- Depends on: S-006, S-007
- Inputs: D-007, D-010, D-016, D-020; `plan/ENVIRONMENT.md`
- Actions:
  1. Write `.github/workflows/ci.yml`, `.github/workflows/daily.yml` and `.github/workflows/contract.yml` exactly as given in Appendix W below.
  2. Write `README.md` in British English: what the app does; the owner's settings (`DISCOGS_TOKEN`, `DISCOGS_USERNAME`, `DEPLOY_ENABLED`, Pages source); how to import the chat history; and a pointer to `plan/OPERATIONS.md`.
  3. `node --test "tests/*.test.mjs"`: all 81 tests must pass, with `# fail 0`.
  4. `sha256sum -c tests/FROZEN_MANIFEST.sha256`
- Outputs: the three workflow files and `README.md`
- Evidence produced: the full suite green (T-008 included)
- Done when: `# tests 81` and `# fail 0`; the freeze check is OK
- Checkpoint: `S-008 pass`
- On failure: fix and retry
- Gate: none
- Relevant decisions/claims: D-007, D-010, D-016, C-014, C-015, C-024
- Lessons applied: L-20261128T012000Z-node-test-directory-argument
- Exclusive resources: none

### S-REVIEW Traditional code review
- Tier: T2 (fresh context; the reviewer wrote none of the code)
- Profile: software
- Depends on: S-008
- Inputs: `git diff gen-20261128T001500Z-daily-listening...HEAD`; the frozen tests
- Actions:
  1. Review per software-ci 3.8 item 1:
     - anti-patterns;
     - untested paths: name every function without a test, with `contract-cli.js` expected;
     - security: secrets, injection, unsafe DOM, CSP;
     - dependencies: confirm there are none (T-008i);
     - the British-English check on `README.md` and page text (D-012).
  2. Classify findings per Global Rule 4. Fix every Critical and High finding in new commits. Record each fix of the implementer's own mistake as a lesson (Rule 11).
  3. Write `reviews/CODE_REVIEW.md`. Each finding links to its fix commit or to an `R-###` entry if accepted.
- Outputs: `reviews/CODE_REVIEW.md`
- Evidence produced: none
- Done when: the file exists, lists findings by severity, has no open Critical or High finding, and the full suite is green
- Checkpoint: `S-REVIEW pass`
- On failure: Critical or High findings block every later step until fixed
- Gate: none
- Relevant decisions/claims: D-016
- Lessons applied: none
- Exclusive resources: none

### S-ADVERSARIAL Adversarial review
- Tier: T2 (fresh context)
- Profile: software
- Depends on: S-REVIEW
- Inputs: the implementation; `plan/ASSUMPTIONS.md`
- Actions:
  1. Try to break it per software-ci 3.8 item 2:
     - hostile `today.json` (huge, wrong types, script in titles);
     - hostile chat exports (100 MB, no headers, mixed date orders, right-to-left marks);
     - Discogs returning 10,000 pages or a redirect;
     - corrupt state files;
     - clock edge cases (31 December, DST days, leap days);
     - storage disabled;
     - images failing.
  2. Turn every confirmed break into a new test through the Phase 2 machinery (`TEST_CHALLENGE.md`), or into an accepted risk with a Rule 4 severity. Critical and High breaks block S-INTEGRATE.
  3. Write `reviews/ADVERSARIAL_REVIEW.md`.
- Outputs: `reviews/ADVERSARIAL_REVIEW.md`
- Evidence produced: none, or new tests via amendment
- Done when: the file exists, every break is dispositioned, and no Critical or High break is open
- Checkpoint: `S-ADVERSARIAL pass`
- On failure: as above
- Gate: none
- Relevant decisions/claims: A-001 to A-018
- Lessons applied: none
- Exclusive resources: none

### S-INTEGRATE Create `main` (D-011, 3.12)
- Tier: T4
- Profile: software
- Depends on: S-ADVERSARIAL
- Inputs: `impl-gen-20261128T001500Z-daily-listening`
- Actions:
  1. Base check: `git ls-remote origin refs/heads/main` must print nothing. If `main` exists, follow route `pull-request` instead (3.12 item 3).
  2. Halt at G-INT with the evidence bundle in `plan/GATES.md`.
  3. On `merge`, create `main` and set it as the default:
     - `git checkout -b main`;
     - `git rm -r --cached research premortem .checkpoints lessons knowledge` (these do not travel, D-011);
     - `git commit -m "Create main"`;
     - `git push origin main`;
     - verify with `git ls-remote origin refs/heads/main` that it equals local HEAD.
     - Then set the default branch: `gh api -X PATCH repos/qualitycoding/daily-listening -f default_branch=main`. If that is refused, the owner sets it under Settings → General and confirms at G-INT round 2.
  4. Wait for the `CI` run on `main`. It must be green, and its `Set up job` log must show an Ubuntu 24.04 image. Record the image version in `EXECUTION_LOG.md`.
- Outputs: branch `main`
- Evidence produced: a green CI run on `main`
- Done when: `main` exists at the merge commit, it is the default branch, and CI on `main` is green
- Checkpoint: `S-INTEGRATE pass`
- On failure: a red CI on `main` means halt with `BLOCKED.md`. Never force-push `main`
- Gate: G-INT
- Relevant decisions/claims: D-011, C-008
- Lessons applied: none
- Exclusive resources: branch `main`

### S-009 Credentials, keep-alive check and live contract check
- Tier: T4
- Profile: software
- Depends on: S-INTEGRATE
- Inputs: `contract.yml` on `main`
- Actions:
  1. Halt at G-005.
  2. On `credentials-set`, dispatch the contract run: `gh workflow run contract.yml --ref main`. If the Actions API is refused (S-000 `actions_api: no`), ask the owner to run it from the Actions tab and paste the run URL.
  3. Read the run log. It must show:
     - an album count of at least 1;
     - item field names including `id`, `instance_id` and `basic_information`;
     - MusicBrainz results;
     - the HEAD status.
  4. Apply the decision rules for an unexpected Discogs shape, for MusicBrainz, and for cover images. Record the HEAD status in `EXECUTION_LOG.md`.
- Outputs: log notes in `EXECUTION_LOG.md`
- Evidence produced: the live confirmation of C-003, C-004 and C-020 (and of C-016 if MBIDs are found)
- Done when: the contract run is green and its log has every item in action 3
- Checkpoint: `S-009 pass`
- On failure: if the run is red, apply the D-003 rules. A 401 means the owner re-checks the token (G-005 round 2)
- Gate: G-005
- Relevant decisions/claims: C-003, C-004, C-005, C-016, C-020
- Lessons applied: none
- Exclusive resources: none

### S-010 Import the listening history
- Tier: T4
- Profile: software
- Depends on: S-INTEGRATE, S-011
- Inputs: the owner's export file, saved as `private/chat.txt` (git-ignored); `data/collection.json` from S-011's data commit
- Actions:
  1. `git checkout main && git pull`, then `git checkout -b history-import`.
  2. `npm run import-chat -- private/chat.txt`
  3. Halt at G-004 with the summary. Show the unmatched and ambiguous messages in chat only.
  4. On `accept` or `accept-with-additions`, re-run with the `--add` pairs if any. Then:
     - `git add data/listened.json`;
     - `git commit -m "Import listening history"`;
     - `git push -u origin history-import`;
     - `gh pr create --base main --title "Import listening history" --body "Imported from the Daily Listening export; ids and dates only."`
     The owner merges it.
  5. Delete `private/chat.txt` after the merge. If the shell cannot delete it, tell the owner its path.
- Outputs: `data/listened.json` on `main` (via pull request)
- Evidence produced: SC-3 now enforced on real data
- Done when:
  - the pull request is merged;
  - `data/listened.json` on `main` parses and passes T-008k;
  - `git ls-files private` prints nothing.
- Checkpoint: `S-010 pass` or `S-010 skipped (skip-history)`
- On failure: on a parser error, read the message. A date-order conflict means re-running with `--date-order`; any other error means halt with `BLOCKED.md`
- Gate: G-004
- Relevant decisions/claims: D-009, A-004, A-018
- Lessons applied: none
- Exclusive resources: none

### S-011 First data run (no deployment)
- Tier: T4
- Profile: software
- Depends on: S-009
- Inputs: `daily.yml` on `main`; `vars.DEPLOY_ENABLED` unset
- Actions:
  1. `gh workflow run daily.yml --ref main -f regenerate=true`, or ask the owner to do it from the Actions tab.
  2. Check the run:
     - the Test step is green;
     - "Keep the schedule enabled" printed `enable endpoint returned 204`;
     - "Choose albums" exited 0;
     - "Commit data" pushed a commit;
     - the deploy job was skipped.
  3. On `main`: `data/collection.json` has at least 1 album, and `site/data/today.json` has `generatedFor` equal to `TZ=Europe/London date +%F` and 7 days.
- Outputs: the data commit on `main`
- Evidence produced: a live run of SC-1, SC-4 and SC-7 data generation
- Done when: every check in actions 2 and 3 holds
- Checkpoint: `S-011 pass`
- On failure: a keep-alive 403 triggers that decision rule; exit code 2 means the owner checks the variable name; exit code 3 means halt with `BLOCKED.md`
- Gate: none
- Relevant decisions/claims: D-007, D-014, C-022, C-024
- Lessons applied: none
- Exclusive resources: branch `main`

### S-012 First public deployment
- Tier: T4
- Profile: software
- Depends on: S-011
- Inputs: the G-002 evidence bundle
- Actions:
  1. Halt at G-002.
  2. On `deploy`, dispatch `daily.yml` with `regenerate=false`. The deploy job must run, and its smoke step must pass.
  3. Rollback rehearsal: dispatch `daily.yml` with `regenerate=false` a second time. It must redeploy the same `today.json`; the smoke step checks `generatedFor`.
  4. Ask the G-002 checklist question as round 2.
- Outputs: the live site at `https://qualitycoding.github.io/daily-listening/`
- Evidence produced: SC-2, SC-5 and SC-6 seen by the owner
- Done when: the deploy and smoke steps are green, the rehearsal is green, and the owner answered `checklist-passed`
- Checkpoint: `S-012 pass`
- On failure: `checklist-failed` means fix under the default rule and repeat this step
- Gate: G-002
- Relevant decisions/claims: D-008, D-010, D-018, D-020
- Lessons applied: none
- Exclusive resources: branch `main`

### S-RETRO Retrospective
- Tier: T2 (fresh context)
- Profile: software
- Depends on: every step above
- Inputs: as in `HANDOFF.md` § S-RETRO
- Actions: carry out `HANDOFF.md` § S-RETRO exactly.
- Outputs: `RETROSPECTIVE.md`, new lessons and knowledge items, the source register amended
- Evidence produced: none
- Done when: every finding links to an `L-` or `K-` file, and `python3 scripts/check_knowledge_schema.py` exits 0
- Checkpoint: `S-RETRO pass`
- On failure: retry
- Gate: none
- Relevant decisions/claims: none
- Lessons applied: all
- Exclusive resources: none

### S-KNOW Lessons and knowledge push
- Tier: T4
- Profile: software
- Depends on: S-RETRO
- Inputs: `lessons/`, `knowledge/`
- Actions: carry out `HANDOFF.md` § S-KNOW exactly.
- Outputs: pushes to the stores, or bundles
- Evidence produced: none
- Done when: as in `HANDOFF.md` § S-KNOW
- Checkpoint: `S-KNOW pass`
- On failure: use the bundle fallback
- Gate: G-003
- Relevant decisions/claims: none
- Lessons applied: none
- Exclusive resources: none

## Appendix W: workflow files (verbatim)

`.github/workflows/ci.yml`

```yaml
name: CI
on:
  pull_request:
  push:
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: '22.23.5'
      - run: node --version
      - run: node --test "tests/*.test.mjs"
      - run: sha256sum -c tests/FROZEN_MANIFEST.sha256
```

`.github/workflows/contract.yml`

```yaml
name: Contract
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  contract:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: '22.23.5'
      - name: Live contract check
        env:
          DISCOGS_USERNAME: ${{ vars.DISCOGS_USERNAME }}
          DISCOGS_TOKEN: ${{ secrets.DISCOGS_TOKEN }}
        run: npm run contract
```

`.github/workflows/daily.yml`

```yaml
name: Daily
on:
  schedule:
    - cron: '17 4 * * *'
    - cron: '17 5 * * *'
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      regenerate:
        description: Choose albums (untick to redeploy what is on main)
        type: boolean
        default: true
permissions:
  contents: read
concurrency:
  group: daily-listening
  cancel-in-progress: false
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: write
      actions: write
    outputs:
      uploaded: ${{ steps.upload.outcome == 'success' }}
      generated_for: ${{ steps.built.outputs.generated_for }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          ref: main
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: '22.23.5'
      - name: Test
        id: test
        run: node --test "tests/*.test.mjs"
      - name: Keep the schedule enabled
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          status=$(gh api -X PUT "repos/${GITHUB_REPOSITORY}/actions/workflows/daily.yml/enable" -i | head -n 1 | awk '{print $2}')
          echo "enable endpoint returned ${status}"
          test "${status}" = "204"
      - name: Choose albums
        id: daily
        if: ${{ !cancelled() && steps.test.outcome == 'success' && (github.event_name != 'workflow_dispatch' || inputs.regenerate) }}
        env:
          DISCOGS_USERNAME: ${{ vars.DISCOGS_USERNAME }}
          DISCOGS_TOKEN: ${{ secrets.DISCOGS_TOKEN }}
        run: npm run daily
      - name: Commit data
        if: ${{ !cancelled() && steps.test.outcome == 'success' }}
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add data site/data
          if git diff --cached --quiet; then
            echo "no data changes"
            exit 0
          fi
          git commit -m "data: daily run $(date -u +%Y-%m-%dT%H:%MZ)"
          for attempt in 1 2 3; do
            if git push origin HEAD:main; then exit 0; fi
            echo "push rejected (attempt ${attempt}); rebasing"
            git pull --rebase origin main
          done
          echo "push failed after 3 attempts"
          exit 1
      - name: Build site
        id: built
        if: ${{ !cancelled() && steps.test.outcome == 'success' }}
        run: |
          npm run build-site
          echo "generated_for=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("_site/data/today.json","utf8")).generatedFor)')" >> "$GITHUB_OUTPUT"
      - uses: actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5.0.0
        id: upload
        if: ${{ !cancelled() && steps.built.outcome == 'success' && vars.DEPLOY_ENABLED == 'true' }}
        with:
          path: _site
  deploy:
    needs: build
    if: ${{ !cancelled() && vars.DEPLOY_ENABLED == 'true' && needs.build.outputs.uploaded == 'true' }}
    runs-on: ubuntu-24.04
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1
      - name: Smoke test
        env:
          PAGE_URL: ${{ steps.deployment.outputs.page_url }}
          EXPECTED: ${{ needs.build.outputs.generated_for }}
        run: |
          for attempt in 1 2 3 4 5; do
            got=$(curl -fsS "${PAGE_URL}data/today.json?run=${GITHUB_RUN_ID}" | python3 -c 'import json,sys; print(json.load(sys.stdin)["generatedFor"])') && [ "${got}" = "${EXPECTED}" ] && { echo "live today.json is for ${got}"; exit 0; }
            echo "attempt ${attempt}: live generatedFor='${got:-none}', expected '${EXPECTED}'"
            sleep 30
          done
          exit 1
```

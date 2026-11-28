# Code review (S-REVIEW)

Scope: `git diff origin/gen-20261128T001500Z-daily-listening...HEAD` (src/, site/, .github/workflows/, README.md, data/.gitkeep). Reviewer: fresh-context subagent that wrote none of the code. Node 22.23.5. Suite at review time: 87 tests, 87 pass, 0 fail. No file other than this one was changed.

Result: 0 Critical, 0 High, 3 Medium, 11 Low. No finding blocks a later step. The implementer dispositioned every finding after the review (fixes in 5149772; accepted items are R-071 to R-074 in `premortem/RISK_REGISTER.md`). Each finding below ends with its disposition. After the fixes: 87 of 87 tests pass and the freeze check is OK.

## Checks requested

| # | Check | Result |
|---|---|---|
| 1a | Pick algorithm (D-004) | Matches, with one Low deviation (CR-005). Reuse pass, `lastPicked` seeding from missed-run days, eligible and relaxed ordering, shortlist length and `picksToRecord` follow the text. `hashSeed`, `mulberry32` and `seededShuffle` are as specified |
| 1b | Discogs client (D-003) | Matches: headers, 1000 ms throttle against `state.lastStart`, 429 wait of 60000 ms with 3 retries, backoff of 2000/4000/8000 ms, no retry on other statuses, error text built from status and path only and passed through `replaceAll(token, "***")` (discogs.js:18-19). The token is only ever placed in the Authorization header (discogs.js:20); a thrown fetch error's own message is discarded (discogs.js:32-34). One Medium (CR-001) and two Low items (CR-009, CR-010) |
| 1c | MusicBrainz client (D-005) | Matches: URL, headers, UUID check, 404 gives null, 503 exhaustion gives null plus warning, other 4xx throws at once, 5xx and network are retried then throw, `sleep(1100)` before every lookup after the first (musicbrainz.js:68), cache and 90-day null recheck |
| 1d | WhatsApp parser, matching and import (D-009) | Matches the text. Privacy holds: `log` receives only the two summary lines (import-chat.js:85-86), thrown messages carry line numbers or option values only, `listened.json` holds `importedAt` and `{date, releaseId}` only (import-chat.js:79, whatsapp.js:103-105), message text goes only to `private/import-review.txt` (import-chat-cli.js:33), which `.gitignore` covers. The export-path guard resolves symlinks (import-chat.js:8-21). Findings CR-002, CR-006 to CR-008, CR-014 |
| 1e | `runDaily` order and exit codes (D-014) | Matches: config check (exit 2), all state files parsed before any write (exit 3), fresh check, live fetch with `::error::` lines, cache fallback (exit 1, collection left unchanged), schedule, MBIDs, atomic writes in the stated order, one-line summary. See CR-012 for the shallow shape checks |
| 1f | `buildSite` (D-010) | Matches. Required files are checked before the old output is removed (a recorded deviation, harmless). Verified in a scratch copy: a real build writes `core/escape.js` as well, so the `images.js` import resolves in the browser. It does not check that `today.json` parses (CR-012) |
| 1g | Page (D-013, D-012) | `textContent` only, no `innerHTML` and similar (app.js:37-73). The CSP element in index.html:5 is character for character the one in D-013. `lang="en-GB"`. 60 s reveal poll with re-fetch (app.js:90-97). `fetch(..., {cache: "no-store"})` (app.js:79). Lateness text and collection-age text are shown (app.js:71-72). Storage wrapped by `loadIndex` and `saveIndex`. Findings CR-004, CR-011, CR-014 |
| 1h | Workflows | `ci.yml`, `contract.yml` and `daily.yml` were compared with the three yaml blocks of PLAN Appendix W by script: all three identical. Plan-level remark in CR-013 |
| 2 | British English (D-012) | README.md and page text (index.html and the app.js strings) are clean: no American spellings found, dates built as D-012 prescribes. Strings reviewed: "Pick another", "Today's album", "Yesterday's album (today's arrives at 07:30)", "The latest album I have (the daily update is late)", "The daily update is N day(s) late.", "Albums last read from Discogs N days ago.", "No more alternatives today" |
| 3 | File names (R-067) | `git ls-files`: 137 names, all match `^[A-Za-z0-9/_.-]+$`. No violation |
| 4 | Wall clock and bot-written files (R-030) | No new test was added (tests/ is frozen). In src/, `Date.now` appears only as the injectable default of `now` (discogs.js:16), and `new Date()` only in the CLIs and in app.js, which is runtime page code. `runDaily`, `importChat` and the core take the instant as a parameter. No src module reads `data/` or `site/data/` at import time. The by-design cases T-001n, T-008k and T-008e are not findings |
| 5 | Doc-text rule | README.md and this file do not contain the secrets-reference literal. A search of tracked files outside the exempt directories found it nowhere, and found header-shaped lines only in tests/fixtures/. README and reviews/ have none |
| 6 | Real bugs | See the findings |
| - | Dependencies | No third-party package exists (package.json has no dependencies; D-001). Not verifiable from this sandbox: the action pins in the workflows against their current releases (no egress, D-002); S-000 checked them and R-069 schedules the day-50 re-check. Node 22 is the pinned line (CR-013) |

## Medium

### CR-001 No timeout on any outbound request
- Where: src/node/discogs.js:31, src/node/musicbrainz.js:24, src/node/contract-cli.js:46; the job in .github/workflows/daily.yml has no `timeout-minutes`.
- Description: `fetch` is called without an `AbortSignal`. A connection that stalls after it is accepted, or a response body that never ends, hangs `runDaily` until the runner's default job limit (6 hours). The workflow's `concurrency` group has `cancel-in-progress: false`, so that hung run also holds back every later scheduled run. The 7-day lookahead keeps the page right for a while, but picks and the keep-alive commit stop for the duration. The retry logic cannot help, because it only reacts to a returned status or a thrown error.
- Suggested fix: pass `signal: AbortSignal.timeout(30000)` in each `fetchImpl` call (a timeout rejects, which the existing code already treats as a network failure and retries); keep the signal live for `response.json()` so a stalled body is also covered. For the workflow, add `timeout-minutes` through a plan amendment, since Appendix W is verbatim.

- Disposition: Fixed in 5149772 (30 s `AbortSignal.timeout` on every request, including body reads). `timeout-minutes` for the workflow needs a plan amendment: accepted as R-074.

### CR-002 Message matching cost grows with messages times albums, with heavy per-pair work
- Where: src/node/whatsapp.js:69-79 (`candidatesFor`), called per message at whatsapp.js:91.
- Description: for every message, `candidatesFor` re-runs `normalise` (NFKD plus several regex passes) on every album's title and first artist, and `containsWords` builds a new padded string per call. Measured in a scratch copy: 20,000 messages against 2,000 albums took 111 s. A multi-year chat with a larger collection will take minutes. It works, so this is degraded behaviour, not wrong output; the CLI also prints nothing while it runs, so the G-004 step can look hung.
- Suggested fix: compute `{title, artist, lastWord, lastWordOk}` once per album per `matchMessages` call, and pad the normalised message once per message. The result must stay identical (T-002 covers it).

- Disposition: Fixed in 5149772: albums are normalised once per call; 20,000 messages against 2,000 albums now take about 5 s (was 111 s). T-002 still green.

### CR-003 Named coverage gaps: entry points and page behaviour have no executing test
- Where: src/node/import-chat-cli.js (whole file), src/node/daily-cli.js, src/node/build-site-cli.js, src/node/contract-cli.js (live by nature), site/app.js (render, refresh handler, image fallback, interval).
- Description: no frozen test runs any of the four CLIs or executes app.js. T-009a and T-009b are static checks (regular expressions over source text). The untested paths that matter most are the import CLI's argument parsing and its promise to print no message text (privacy), `process.exit(result.exitCode)` in the daily CLI (the exit-code contract of D-014), and the page's label and status selection. T-002, T-007 and T-009c do cover the library functions underneath. D-018 makes the page a human check at G-002, which accepts the app.js part for now.
- Suggested fix: through the Phase 2 machinery, add tests that spawn the import CLI and the daily CLI with a stub environment (an unset token gives exit 2; a corrupt state file gives exit 3), and a test that loads app.js against a minimal fake DOM. Alternatively, record the gap as an accepted `R-###` with G-002 named as the control.

## Low

- Disposition: Accepted as R-071 (control: S-ADVERSARIAL exercises the CLIs; G-002 checks the page).

### CR-004 Corrupt or partial `today.json` gives a blank page with no message
- Where: src/core/view.js:35 (`album` may be undefined, so `imageCandidates` throws on `album.coverImage`), src/core/view.js:28 (an unparseable `collectionFetchedAt` makes `Intl` throw "Invalid time value"), site/app.js:41-51, 85.
- Description: `render()` has no guard, so a throw inside it (called from `load()`) leaves the DOM as it was and sets no status text; the "Could not load" text is only set for fetch failures. Both throws were reproduced in a scratch copy. The job writes the file atomically and from consistent data, so this needs hand editing or a bug elsewhere, hence Low.
- Suggested fix: in `viewModel`, return `{empty: true}` when the chosen album is missing, and treat an invalid `collectionFetchedAt` as absent; wrap `render()` in `load()` with a try/catch that sets the status line.

- Disposition: Fixed in 5149772: `viewModel` returns `{empty: true}` for a missing album and ignores an unparseable `collectionFetchedAt`; `load()` catches render errors.

### CR-005 `lastPicked` can move backwards in a small collection
- Where: src/core/pick.js:60 and src/core/pick.js:80.
- Description: D-004 says "A later date always replaces an earlier one". The two `lastPicked.set` calls overwrite unconditionally, while the `later` helper (pick.js:40) is used elsewhere. When a reused day later in the window has already set album X to D+5 and a computed day D+2 picks X again, the value goes back to D+2. This can only happen when the collection has fewer albums than the window (the "smaller one repeats" case); T-001g and T-001k pass.
- Suggested fix: use `later(lastPicked, pick, date)` in both places, then re-run T-001.

- Disposition: Fixed in 5149772: both `lastPicked` updates use the later-date helper.

### CR-006 Quadratic regular expressions on long whitespace runs
- Where: src/node/whatsapp.js:62 (`.trim().replace(/\s*\(\d+\)$/, "")`), src/node/import-chat.js:47 (`/\s*\n\s*/g`).
- Description: a message with a very long internal run of spaces costs time quadratic in the run length. Measured in a scratch copy: 40,000 spaces took 2.1 s in `normalise` and 1.4 s in the review-line join. WhatsApp allows messages of about 65,000 characters, so an odd or hostile chat participant can add several seconds per message. Local tool, bounded, so Low.
- Suggested fix: collapse whitespace first (`s.replace(/\s+/g, " ")`) and then apply the suffix removal.

- Disposition: Fixed in 5149772: whitespace is collapsed before the suffix is removed; review lines are joined without a backtracking pattern.

### CR-007 Parsed times are not range-checked
- Where: src/node/whatsapp.js:44, 50.
- Description: a header with the time `25:99` is accepted and produces `time: "25:99"` (verified). The date is validated but the time is not. The time is not used for matching, so there is no wrong result today.
- Suggested fix: reject an hour above 23 (or above 12 with an am/pm suffix) and a minute above 59 with the same line-number error style, or document that the time is informational.

- Disposition: Accepted as R-072 (time is informational).

### CR-008 System lines that contain ": " are read as messages from a sender
- Where: src/node/whatsapp.js:47-48.
- Description: an Android system line such as a subject change that quotes a title containing a colon is split at the first ": ", giving a bogus sender and a text fragment (verified with a sample line). The fragment can then match an album and add a listened entry that nobody posted. D-009 defines the rule as written, so this follows the decision; the effect is a possible false block of an album for two years.
- Suggested fix: none required. If wanted, treat a first segment with many words, or one that contains known system verbs, as a system line, via the Phase 2 machinery; otherwise record as accepted.

- Disposition: Accepted as R-072 (follows D-009 as written; the review file shows the owner each such message).

### CR-009 Contract check does not space its calls across the helper boundary
- Where: src/node/contract-cli.js:13, 27; src/node/discogs.js:66.
- Description: the first two calls share one `state`, but `fetchCollection` creates its own, so its first request follows the identity call with no 1 s gap (D-003). One request, on a manual workflow; harmless in practice.
- Suggested fix: let `fetchCollection` accept an optional `state` in `opts` and pass the CLI's.

- Disposition: Fixed in 5149772: `fetchCollection` takes an optional shared `state`, and the contract check passes its own.

### CR-010 Unbounded paging and unread error bodies
- Where: src/node/discogs.js:69-76 (the loop bound is the server's `pagination.pages`), discogs.js:35-52 and musicbrainz.js:28-49 (the body of a non-2xx response is never read or cancelled).
- Description: a faulty `pages` value would make the loop run for a very long time at one request per second. Unread bodies keep the socket until garbage collection; with at most a handful of retries this is not a leak in practice.
- Suggested fix: cap `pages` (for example at 1000, then throw the malformed error), and call `await response.body?.cancel()` on non-2xx paths.

- Disposition: Fixed in 5149772: more than 1000 pages is rejected as malformed; non-2xx bodies are cancelled.

### CR-011 Cover image has an empty alt text
- Where: site/index.html:13; site/app.js (no alt is ever set).
- Description: the cover is meaningful content, but `alt=""` hides it from screen readers. Title and artist are present as text, so the loss is small.
- Suggested fix: set `alt` through `setAttribute` to "Cover of <title> by <artist>" when rendering.

- Disposition: Fixed in 5149772: the cover gets an `alt` of "Cover of <title> by <artists>".

### CR-012 State-file validation is shallow
- Where: src/node/daily.js:14-16 and 26-31; src/core/pick.js:57; src/node/build-site.js:11.
- Description: D-014 step 2 exits 3 on a corrupt state file, but the check is only "valid JSON with an array in the right key". An entries array holding `null`, or a `days` element without a `shortlist`, passes step 2 and throws later as an uncaught TypeError. Nothing has been written at that point, so no data is damaged, but the process exits with status 1, which D-014 reserves for "live fetch failed, cache used", and the log has a stack trace rather than an `::error::` line. `buildSite` likewise checks only that `site/data/today.json` exists, not that it parses.
- Suggested fix: validate element shapes in the `STATE` predicates (date string, integer release id), and have `buildSite` `JSON.parse` the file and check that `days` is a non-empty array.

- Disposition: Fixed in 5149772: element shapes are checked for every state file (exit 3). `buildSite` checks only that `today.json` parses, because frozen T-009c writes `{}` there.

### CR-013 Plan-level and supply-chain remarks (no code change)
- Where: .github/workflows/daily.yml (identical to Appendix W), package.json:5.
- Description: (a) the Daily job has no `timeout-minutes` (see CR-001). (b) Node 22 is in maintenance support and reaches end of life in April 2027 on the published Node schedule; a move to the next LTS line will be needed then, and the pin appears in package.json, the workflows and `plan/ENVIRONMENT.md`. (c) The action pins could not be compared with their current releases from this sandbox; S-000 and R-069 own that check.
- Suggested fix: record (b) and (c) as `R-###` with the day-50 check as control; raise (a) with the planner.

- Disposition: (a) accepted as R-074; (b) and (c) accepted as R-073 (control: the day-50 check, R-069).

### CR-014 Smaller page and code tidiness items
- Where: site/app.js:71-73, 87; src/node/musicbrainz.js:5 and 40; src/core/images.js:4; src/node/whatsapp.js:9-12, 17; src/node/import-chat.js:30-33; src/node/import-chat-cli.js:33.
- Description: (a) the lateness status hides "No more alternatives today", and a failed re-fetch overwrites a lateness message with "Could not load today's album." while the old album stays shown. (b) The UUID regular expression is defined twice (images.js:4, musicbrainz.js:5) and `isRealDate` twice (whatsapp.js:9, import-chat.js:30). (c) musicbrainz.js:40 repeats `status === 503` inside `status >= 500`. (d) whatsapp.js:17 holds two literal non-ASCII space characters inside a character class, which an editor can silently turn into ordinary spaces; `  ` escapes would be safe. (e) The import CLI writes `private/import-review.txt` with default permissions; mode `0o600` would suit a file of chat text.
- Suggested fix: as listed; none changes behaviour.

- Disposition: Fixed in 5149772: (c) the repeated 503 test, (d) escapes in place of literal characters, (e) review file mode 0600. (a) kept as designed (lateness takes precedence, plan S-007); (b) kept: two small duplicates across the core/node boundary, because `src/core` is copied to the browser and must not import from `src/node`.

## Counts

| Severity | Count |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 3 (CR-001, CR-002, CR-003) |
| Low | 11 (CR-004 to CR-014) |

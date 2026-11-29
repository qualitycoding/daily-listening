# Retrospective: daily-listening (S-RETRO)

Run `gen-20261128T001500Z-daily-listening`, implementation branch `impl-gen-20261128T001500Z-daily-listening`. Written from the records only (HANDOFF.md section "S-RETRO", 3.7.1): nothing was re-run and no deliverable was changed. This file stays on the implementation branch (D-011). It contains counts and file formats only, no chat text.

## Implementation results

| Measure | Result |
|---|---|
| Suite | 99 tests, 99 pass (87 frozen at the first freeze, plus T-010a to T-010l from amendment 1 / D-026); freeze check OK |
| Code review (S-REVIEW, `reviews/CODE_REVIEW.md`) | 0 Critical, 0 High, 3 Medium, 11 Low. Fixed in commit 5149772: CR-001 (code part), CR-002, CR-004, CR-005, CR-006, CR-009, CR-010, CR-011, CR-012, CR-014 (10 findings). Accepted: CR-003 as R-071, CR-007 and CR-008 as R-072, CR-013 as R-073 and R-074, and the workflow part of CR-001 as R-074 (4 findings plus that part) |
| Adversarial review (S-ADVERSARIAL, `reviews/ADVERSARIAL_REVIEW.md`) | 14 breaks confirmed: 0 Critical, 1 High (AD-001, Pick another failed when browser storage was unavailable), 3 Medium (AD-002 to AD-004), 10 Low (AD-005 to AD-014). AD-001 to AD-004 fixed after test amendment D-026 (`TEST_CHALLENGE.md`, 12 new tests); the date-order effect of AD-004 accepted as R-080. AD-005 to AD-010 accepted as R-075, AD-011 to AD-014 as R-076 |
| Review of the amendment code (fresh reviewer, after the merge of the generation branch) | 0 Critical, 0 High, 2 Medium, 6 Low, 1 observation. Fixed: M1, M2, L1, L2, L3, L6. Accepted: L4 and L5 as R-085. Other amendment risks: R-077 to R-079 and R-081 to R-084 (mitigated or accepted in the register) |
| Mutation score | S-MUTATE opted out (D-019), so there is no score against a floor |
| CI history (`gh run list --limit 40`) | 29 runs listed, 29 success, 0 failure. Slowest: Daily on main 13 min 11 s (first run, 15,495 albums); Contract 5 min 13 s |
| Live checks | contract run green (item fields, identity, 3 of 3 sampled Cover Art Archive ids, cover HEAD 200); Daily run actor was the owner's account, keep-alive enable endpoint returned 204; deploy run and rollback rehearsal green; G-002 round 2 checklist passed by the owner |
| History import | round 1: 45 matched (Without media export); round 2: 909 matched (907 entries for 788 albums), 476 unmatched, 115 ambiguous, 50 system lines; PR 1 merged; only dates and release ids are in `data/listened.json` |
| Pending | S-KNOW (gate G-003) has not run: nothing is pushed to the lesson or knowledge stores yet |

Plain-language summary of the run: S-ADVERSARIAL needed one halt (a test challenge) and one amendment; S-012 needed two import rounds because the export option dropped picture captions. `BLOCKED.md` was never written.

## The six questions

### 1. What went wrong, and what was corrected? Is each correction a lesson?

| What went wrong | Correction | Record |
|---|---|---|
| Network clients had retries but no request timeout, and two updates overwrote a later date (CR-001, CR-005) | 30 s abort signal on every request; later-date helper | L-20261128T172500Z-network-calls-written-without-timeouts (existing) |
| Pick another did nothing when storage was unavailable (AD-001); frozen tests covered the storage helpers, not the page | amendment D-026, 12 tests, in-memory state | L-20261128T175500Z-page-wiring-untested-below-pure-helpers (existing, planner) |
| All-blocked rotation, inconsistent paging, forged header line, slow matcher (AD-002 to AD-004, CR-002) | D-026 amendment and fixes; R-080 accepted | L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review (new) |
| The export option Without media drops the captions of picture posts, so round 1 matched 45 | owner re-exported with media; round 2 matched 909 | L-20261129T002454Z-export-without-media-drops-picture-captions, K-20261129T002624Z-whatsapp-export-without-media-drops-captions, K-20261129T002625Z-whatsapp-export-with-media-caption-layout (new) |
| Scale assumed up to 10,000 albums and under 2 minutes; the collection has 15,495 and the first run took 13 minutes | none needed (green); recorded | L-20261129T002458Z-collection-size-and-run-time-assumption-too-low, K-20261129T002629Z-first-daily-run-duration-for-15495-albums (new) |
| Playwright was absent although the environment text said it was; the default Node was v26.13.0 | Node v22.23.5 and Playwright installed in the scratchpad | L-20261129T002457Z-environment-text-claimed-playwright-and-node-default, K-20261129T002630Z-sandbox-node-default-and-playwright-absent (new) |
| A 261 MB zip could not reach the session through the Drive connector, and a private Drive link could not be downloaded | extracted text file attached | L-20261129T002459Z-large-export-needs-extracted-text-file (new) |
| A pre-push check inside an and-list was ignored under set -e | planner fixed the recipe | L-20261128T210500Z-precondition-in-and-list-ignored-by-set-e (existing, planner) |
| The plan was marked READY while the checkpoint still said BLOCKED | planner fixed the state | L-20261128T165500Z-checkpoint-status-not-verified-after-write (existing, planner) |
| Records lagged behind design changes | D-025 | L-20261128T150200Z-records-not-updated-when-design-changed (existing, planner) |
| The amendment's two expected merge conflicts | resolved by hand as HANDOFF.md says; no loss of implementation code or frozen files | no new lesson: the amendment worked as designed (pre-mortem round 6 simulated it) |

Planner-era lessons (L-20261128T004000Z-whatsapp-spike-missed-12-hour, L-20261128T004100Z-personal-wiki-page-cited-as-docs, L-20261128T012000Z-node-test-directory-argument, L-20261128T014500Z-planted-secret-in-negative-control, L-20261128T020500Z-lookahead-missed-days-not-seeded, L-20261128T150000Z-fallback-argument-not-checked-in-degraded-mode, L-20261128T150100Z-ios-system-lines-have-a-sender, L-20261128T150300Z-url-resolution-of-repo-paths) are unchanged and need no further record.

### 1a. Is EXECUTION_LOG.md complete, and does DEVIATIONS.md record every substitution?

- **Execution log.** 24 rows: S-000 to S-008, S-REVIEW, S-ADVERSARIAL (blocked, then pass), S-009, S-INTEGRATE, S-010, S-011, S-013 and S-012 (two note rows each plus a pass row). Gates are recorded in the `GATE-*.md` files. Gaps: attempt numbers are loose (S-012 has a note row for attempt 2 and then a pass row that says attempt 1; S-013 has note rows and then a pass row that says attempt 1), and the second fresh review of the amendment code is folded into the S-ADVERSARIAL pass row. No attempt is missing.
- **Workflows and manifests against `plan/ENVIRONMENT.md`.** `.github/` and `package.json` changed only in commit 35aa943 (S-008). The three workflows were compared with Appendix W by the code review and match. The runner label, action pins, Node 22.23.5 and zero third-party packages match `plan/ENVIRONMENT.md`. No difference.
- **Unlogged differences found (missing deviation entries):** (1) Playwright installed in the scratchpad for the adversarial review, outside the pinned manifest; (2) a 30 s timeout added to every request (a timeout change, recorded only in the code review and R-074). `DEVIATIONS.md` has 4 rows (Node binary, escape helper, build-site check order, page imports). Not edited here (DEVIATIONS.md is a deliverable record); the two items are listed here and in L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts. Related protocol proposal: L-20261129T002549Z-protocol-review-step-diffs-deviations.

### 2. What was overlooked?

- **A check that would have caught the export problem sooner:** a sample of the real export option, or a gate question naming the option. Found at G-004 round 1 (L-20261129T002454Z-export-without-media-drops-picture-captions; protocol proposal L-20261129T002547Z-protocol-require-export-option-sample-before-freeze).
- **Scale and run time:** the owner's collection size was never asked (L-20261129T002458Z-collection-size-and-run-time-assumption-too-low).
- **Tool probes at S-000:** only the runtime was probed (L-20261129T002457Z-environment-text-claimed-playwright-and-node-default; protocol proposal L-20261129T002548Z-protocol-probe-every-named-tool-at-s-000).
- **Degenerate inputs** at specification time (L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review).
- **File transfer route** for a large export (L-20261129T002459Z-large-export-needs-extracted-text-file).
- **Knowledge rediscovered:** the live Discogs item field names, which the planner's item took from a library's type definitions (K-20261129T002626Z-discogs-collection-live-field-names).
- **Follow-up for the owner or a later session (not done here, deliverables are off limits):** `README.md` and `plan/OPERATIONS.md` still tell the owner to export Without media; they should say to include media, and to attach only the extracted text file. `.github/workflows/daily.yml` has no `timeout-minutes` (R-074).

### 3. Which lessons loaded in R0 were not applied, or recurred anyway?

- The planner's R0 loaded nothing (the stores were unreadable to it: R-001). The implementer loaded 132 file names at S-000 (68 knowledge items, 64 lessons) and read four prevention rules in full.
- **Recurred:** L-20261101T041900Z-log-every-substitution-in-the-commit-it-happens (two substitutions unlogged until this retrospective; recorded with `recurrence_of`: L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts). L-20261009T150601Z-browser-tests-could-not-run-in-the-sandbox-so-four-defects-i (the page was not driven in a browser until the adversarial review found AD-001; recorded with `recurrence_of`: L-20261129T002457Z-environment-text-claimed-playwright-and-node-default).
- **Applied, as far as the records show:** the green-CI and dispatch-default-branch rules (first CI run on main checked at S-INTEGRATE; contract and Daily runs dispatched on main), the immutable action pins (T-008, CR review), and the public-repo publication lesson (G-INT asked for consent before pushing main). The implementer skimmed the remaining entries by title only (its own note at the end of `research/PRIOR_KNOWLEDGE-impl.md`), so non-recurrence of those is not proved.

### 4. Which new facts about the Subject are not yet knowledge items?

All now recorded: K-20261129T002624Z-whatsapp-export-without-media-drops-captions, K-20261129T002625Z-whatsapp-export-with-media-caption-layout, K-20261129T002626Z-discogs-collection-live-field-names, K-20261129T002628Z-caa-and-discogs-cover-live-results (3 of 3 sampled Cover Art Archive ids, 20 in the first schedule, one Discogs cover HEAD 200), K-20261129T002629Z-first-daily-run-duration-for-15495-albums, K-20261129T002630Z-sandbox-node-default-and-playwright-absent.

### 5. Sources checked after R7 and missing from the register, or listed without a read licence?

- **Added (rows 94 to 96 of `knowledge/K-20261128T005900Z-source-register-daily-listening.md`, and `research/SOURCES.md`):** the Node.js v22.23.5 distribution and checksum file (nodejs.org), the Playwright 1.65.1 package, and the live API responses seen in the contract run. The register now holds 96 sources, 33 used, 84 with an unknown licence. Linked: K-20261128T005900Z-source-register-daily-listening.
- **Licences never read from the source:** 83 of the first 93 rows are `unknown` (page bodies were not readable in the planning session: R-002), plus row 96. Nothing was re-fetched here, so this stays open; S-KNOW's gate G-003 will state the count.
- Sources used by amendment 1 (rows 92 and 93) were already registered.

### 6. How did the protocol itself perform?

#### Protocol performance

| Measure | Value |
|---|---|
| Protocol core and module versions; rigour level | core v4.0; modules software-ci v1.0 and ephemeral v1.0; source commit a87d63c6cbf44c9d565813e24ef0429b867668de; rigour `standard`; profile `software`, `software.deploys` true; environment class `ephemeral` |
| Research rounds run; the round in which the last new load-bearing claim appeared | 6 rounds (rounds 1 to 5, plus round 6 for amendment 1); the last new load-bearing claim (C-024) appeared in round 4; round 5 reached saturation. Round 6 added two sources (rows 92 and 93) and no new C-number |
| Cold-read passes; items found in each | 5 full passes: 42 (28 dry run + 14 mechanical), 21 (9 + 12), 7 (2 + 5), 13 (7 + 6), 13 (6 + 7). Re-reads after pre-mortem rounds 1 to 4: 10 (6 + 4), 11 (7 + 4), 4, 3. Re-reads after amendment 1: 12, 8, 1, 0. The plan's 5-pass bound was reached without a zero pass (R-008); the amendment re-read ended at zero |
| Pre-mortem rounds; new Critical and High risks in each; mitigations added | 6 rounds. New Critical / High: round 1: 4 / 3; round 2: 2 / 3; round 3: 3 / 4; round 4: 4 / 0; round 5: 3 / 0 (non-convergence recorded as R-063, accepted by the owner at D1); round 6: 0 / 0 (converged). Register: 84 risks (17 Critical, 10 High, 32 Medium, 25 Low); 60 mitigated, 23 accepted, 1 speculative, 0 open (plan header). Mitigations added in the register as tests, steps and gates are not counted per round in the records, so no figure is given |
| Assumption-audit verdicts (confirmed, falsified, unverifiable) | pass 1 rows: 33 confirmed, 8 falsified (all amended under D-025), 23 unverifiable (each mapped to a mitigation); 2 audit passes (a third was not run, R-070) |
| Implementation halts (`BLOCKED.md`), amendments (`TEST_CHALLENGE.md`) and `DEVIATIONS.md` entries | 0 halts (no `BLOCKED.md`); 1 test challenge, which led to amendment 1 (D-026, 12 tests); 4 deviation entries, plus 2 unlogged differences found here |
| Rounds at each gate | G-005: 1; G-INT: 1; G-002: 2 (deploy, then checklist); G-004: 2 (the second after the re-export); D1 (R-063): answered by the owner before implementation; G-003: not opened yet (S-KNOW pending); G-HIST: never opened (no leak) |
| Problems first found during implementation, each with the planning phase that should have caught it | (1) Export option drops captions: intake / 2B assumption audit (A-004 was `unverifiable`, gated only on counts). (2) Collection size and run time: intake. (3) Playwright absent: 0.1 diagnostic. (4) No request timeout (CR-001): 3 spec of D-003 / pre-mortem. (5) Page broke without storage (AD-001): 3 test design (the planner's own lesson L-20261128T175500Z-page-wiring-untested-below-pure-helpers). (6) All-blocked rotation (AD-002), paging consistency (AD-003), forged header (AD-004), matcher speed (CR-002): 3 specification and pre-mortem lenses. (7) README still names the wrong export option: 3 documents |
| Planning checks that found nothing in this run | Cold-read re-read pass 4 after amendment 1 (0 items); pre-mortem round 6 (0 Critical, 0 High); G-HIST (never opened); no `BLOCKED.md` halt; the third assumption-audit pass (not run); the leak checks (`scripts/check-no-chat.mjs`, T-008e and T-008h) never failed on a real leak as far as the records show |

Answers (five lines):

1. **Prevented a real problem:** gate G-004 (counts shown, messages never) caught the 45-match import before anything was merged; the test-challenge route (2E.4) fixed AD-001 without editing a frozen test; the doc-text rule and the no-chat checks kept every record free of chat text.
2. **Cost effort and found nothing here:** the last cold-read re-read (0 items), pre-mortem round 6 (0 Critical or High), and the planned G-HIST gate. The counts are recorded so several runs can be read together.
3. **No rule covered:** how an owner-supplied export reaches the session when it is large, and which export option holds each field (see below).
4. Proposals, each its own lesson (tag `kind:protocol`): L-20261129T002547Z-protocol-require-export-option-sample-before-freeze, L-20261129T002548Z-protocol-probe-every-named-tool-at-s-000, L-20261129T002549Z-protocol-review-step-diffs-deviations.
5. The large-file route is in L-20261129T002459Z-large-export-needs-extracted-text-file.

## Findings and their records

Every finding above links to a lesson or a knowledge item. For checking, the new files are:

- Lessons (9): L-20261129T002454Z-export-without-media-drops-picture-captions, L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts, L-20261129T002457Z-environment-text-claimed-playwright-and-node-default, L-20261129T002458Z-collection-size-and-run-time-assumption-too-low, L-20261129T002459Z-large-export-needs-extracted-text-file, L-20261129T002547Z-protocol-require-export-option-sample-before-freeze, L-20261129T002548Z-protocol-probe-every-named-tool-at-s-000, L-20261129T002549Z-protocol-review-step-diffs-deviations, L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review.
- Knowledge (6, plus the amended source register): K-20261129T002624Z-whatsapp-export-without-media-drops-captions, K-20261129T002625Z-whatsapp-export-with-media-caption-layout, K-20261129T002626Z-discogs-collection-live-field-names, K-20261129T002628Z-caa-and-discogs-cover-live-results, K-20261129T002629Z-first-daily-run-duration-for-15495-albums, K-20261129T002630Z-sandbox-node-default-and-playwright-absent.

## Taxonomy note for S-KNOW

`TAXONOMY.md` in the two stores belongs to the stores, not to this repository, so it was not edited. These tags used by this run's lessons and knowledge items are not yet in it and must be added when S-KNOW copies the files: `domain:album-art`, `domain:listening-log`, `domain:music-collection`, `kind:protocol`, `subject:cover-art-archive`, `subject:discogs-api`, `subject:whatsapp-chat-export`, `tech:cover-art-archive`, `tech:discogs-api`, `tech:musicbrainz-api`, `tech:whatsapp-export`. The planner's items also use these not-yet-listed tags: `domain:web`, `kind:test-gap`, `phase:delivery`, `subject:daily-listening-research`, `subject:europe-london-time`, `subject:github-actions-schedule`, `subject:github-pages-actions-deploy`, `subject:google-photos-api`, `subject:musicbrainz-api`, `subject:nodejs-runtime`, `tech:agent-sandbox`, `tech:browser-storage`, `tech:github-pages`, `tech:google-photos-api`. Gate G-003 should list them.

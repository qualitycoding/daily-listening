# Cold-read log (3.6)

## Pass 1

Two fresh-context agents ran: a T3 dry run and a T4 mechanical check.
- **Items found:** 28 from the dry run and 14 from the mechanical check (several overlap). Every item was resolved by amending the plan.
- **Main changes:**
  - the pick algorithm was rewritten (two passes; other days' picks are ordered last instead of being excluded; picksToRecord is keyed by date);
  - the Discogs and MusicBrainz error and message contracts are now explicit;
  - `discogsGetJson` was added for the contract check;
  - MusicBrainz takes a `log` parameter;
  - the credentials gate moved before the creation of `main`;
  - the steps were renumbered S-009 to S-013;
  - S-000 actions were reordered and given a resume path;
  - TAP test counts are used throughout;
  - protocol text (Global Rule 4, software-ci 3.8, the Phase 2 machinery, 1.3.6, 3.12) was added verbatim to `HANDOFF.md`;
  - the doc-text rule was added for T-008e and T-008h;
  - the GitHub access probes and fallbacks were added;
  - the build-site output check fails closed;
  - the guard-script secret literal was removed (lesson L-20261128T014500Z).
- **Frozen tests:** unchanged.

## Pass 2

Two new fresh-context agents ran.
- **Items found:** 9 from the dry run and 12 from the mechanical check.
- **Load-bearing item: missed-run days were not seeded into `lastPicked`.** This could repeat an album within the window. Because a frozen test was missing for it, the freeze was opened:
  - T-001o was added, red-verified against the stub, and re-frozen;
  - the prototype in `research/spikes/pick-prototype/` passes the corrected spec on all 14 T-001 tests and fails T-001o on the old spec;
  - lesson `L-20261128T020500Z-lookahead-missed-days-not-seeded`.
- **Other fixes:**
  - the logging of a failed Discogs fetch and the decision rules for exit 1 on the first run;
  - `buildSite` signature;
  - import ordering;
  - date-order rules;
  - MusicBrainz 4xx;
  - the cache run leaves `collection.json` unchanged;
  - contract-check error lines;
  - G-INT round purposes;
  - step references in R-001 to R-003 and in the decision rules;
  - PROFILE uses A-003;
  - OPERATIONS stale wording;
  - S-003 now depends on S-001;
  - interfaces list `--add`;
  - D-011 classifies every travelling path;
  - HANDOFF restates software-ci 3.9 items 1 to 3 and explains provenance-only citations.
- **Suite:** 82 tests.

## Pass 3

Two new fresh-context agents ran.
- **Items found:** 2 from the dry run and 5 from the mechanical check, all resolved.
- **Dry run.** The dry-run agent wrote throwaway implementations of every stub, plus `site/` and the Appendix W workflows, following the plan. The suite then reported 82 of 82 tests passing, which shows the plan and the frozen tests are mutually satisfiable.
- **Fixes:**
  - the MusicBrainz spacing is a fixed `sleep(1100)`;
  - S-005 runs only T-006a to T-006c;
  - the ENVIRONMENT count is 82;
  - the TRACEABILITY range includes T-001o;
  - the S-REVIEW diff base is `origin/gen-…`;
  - the G-003 count includes `none stated`;
  - the S-INTEGRATE done-when uses `merge-base --is-ancestor`.

## Pass 4

Two new fresh-context agents ran.
- **Dry run.** The dry-run agent implemented every stub from the plan text alone, in dependency order. Every step's own test command passed, and the full suite reached 82 of 82. It reported 7 forced guesses or unruled forks.
- **Mechanical check.** The mechanical agent reported 6 items: step test commands that named tests owned by later steps, a test command without the TAP reporter, and one step citation.
- **Fixes:**
  - name patterns on step test commands;
  - the TAP reporter everywhere;
  - the `Message.time` format and the date-order conflict message;
  - the history import in a separate git worktree;
  - rules for red Daily runs at other steps and for non-2xx HEAD;
  - contract lines for small collections;
  - release ids allowed in contract output;
  - D-011 says later records stay on the implementation branch.

## Pass 5 (last permitted at `standard` rigour)

- **Items found:** 6 from the dry run and 7 from the mechanical check.
- **Fixes:**
  - traceability step lists;
  - the T-001k citation;
  - S-RETRO closure semantics and the gate branches;
  - the full text of software-ci 3.9 items 1 to 3 and 8;
  - Python on the implementer's side;
  - rule precedence at S-INTEGRATE;
  - S-013 failure rules;
  - § Fixes after `main` exists;
  - S-010 red-run rules;
  - zip exports and deletion on every G-004 outcome;
  - G-003 with a single target.
- **Outcome:** the bound was reached without a zero-item pass, so the residual is recorded as R-008 (High) and carried into Phase 4.

## Re-read after pre-mortem round 1 (D-024)

A dry run and a mechanical pass were scoped to `git diff cd19cc1 a76f4b6`.
- **Items found:** 6 from the dry run and 4 from the mechanical check. All were fixed.
- **Fixes:**
  - G-INT answer token `merge-and-publish`;
  - G-002 round-1 token `deploy-notifications-moved`;
  - the Discogs shape checks moved into `fetchCollection` only;
  - S-010 `albums: 0` halts;
  - G-004 Verbatim is withheld too;
  - `check-no-chat.mjs`: whole-word sender names of 3 or more characters, the chat's own name excluded, `file:line` output (spike re-run);
  - the data-rollback recipe deletes `site/data/today.json` through a fix PR;
  - the round-1 count and the guard-script comment corrected.
- **Not re-verified:** these fixes have not had another re-read. They are recorded as R-026 and handed to pre-mortem round 2.

## Re-read after pre-mortem round 2 (D-024)

A dry run and a mechanical pass were scoped to `git diff c8fd93c 7c84a07`.
- **Items found:** 7 from the dry run and 4 from the mechanical check. All were fixed before round 3's hardening.
- **Fixes:**
  - the OPERATIONS re-import runs on a branch, with the check after `git add`;
  - HANDOFF Fixes allows `data/listened.json` for re-imports;
  - the review-file wording;
  - the G-005 and G-004 GitHub-channel rule (answer counts; a new G-005 round on a leak; G-HIST defined);
  - G-002 rounds numbered by purpose, with a `settings-fixed` branch;
  - round-2 N-7 wording;
  - TRACEABILITY citations.

## Re-read after pre-mortem round 3 (D-024)

One agent ran both passes, scoped to `git diff 7c84a07 02dbbd9`.
- **Items found:** 4. All were fixed:
  - the OPERATIONS re-import recipe was rewritten: no duplicate import, the count check comes before `git add`, the suite runs before commit, and it is scoped to after the run;
  - HANDOFF Fixes no longer points re-imports at OPERATIONS;
  - the R-027 row names T-009b;
  - the round-3 F-3 wording points at the amended R-027 row.
- **Mechanical checks:** all passed.

## Re-read after pre-mortem round 4 (D-024)

One agent ran both passes, scoped to `git diff 02dbbd9 67a9688`.
- **Items found:** 3. All were fixed:
  - the G-HIST rebuild uses `cherry-pick -n` with the containment check, moves the local branch, and puts the mapping commit on the rebuilt branch;
  - the R-049 count;
  - this log's round-3 entry.
- **Dry run:** a prototype of the D-009 rules written from the text passed T-002p and the earlier T-002 tests.

## Re-read after amendment 1 (2E.4, D-024), pass 1

One fresh-context agent ran both passes, scoped to `git diff 54cf7ce 0aa5e2a`, with a merge simulation in a scratch worktree.
- **Items found:** 12. All were fixed:
  - R-080 was not committed; it is now;
  - `premortem/round-6.md` did not exist; it does now;
  - the PLAN.md risk counts, and R-002's source count, were recounted;
  - D-013 now says `window.localStorage`, and lists the members the fake DOM provides;
  - D-003 says `pagination.items` is not checked;
  - HANDOFF § Amendment 1 now shows the stub's JSDoc with `git show MERGE_HEAD:…`, gives the add and commit commands, and is pushed before the hand-over;
  - D-026 says why the `import-chat.js` stub was not changed (D-009 is authoritative);
  - the planted-violation output is recorded, and the red run now covers the full suite;
  - `.checkpoints/` and the fate of `TEST_CHALLENGE.md` are covered;
  - S-ADVERSARIAL: action 4 moved, inputs, outputs and lessons completed, and the review kind stated;
  - R-071 records SC-2 and SC-6 as page behaviours not run under the fake DOM, and the SC rows list S-ADVERSARIAL.
- **Mechanical checks:** passed (manifest, counts, headers, IDs, no failure-swallowing idioms).

## Re-read after amendment 1, pass 2

A new fresh-context agent ran both passes on `8a62f0b`, following HANDOFF step 1 literally in a scratch worktree (exactly two conflicts; the freeze check 15 of 15 OK; 98 of 98 with the reference fix). All pass-1 items were confirmed fixed.
- **Items found:** 8. All were fixed:
  - D-013 now states every limit of the fake DOM (globals, `document`, element members, the interval, the import folder);
  - `.checkpoints/` updated for amendment 1;
  - the T-010h title and its section comment now describe the later-date order (re-frozen);
  - HANDOFF: R-002 in the register bullet, the reference fix's stale `refresh.js` hunk, copying the JSDoc, and `git add` for a frozen-file conflict;
  - G-004 question 2 now uses the allowed `accept` response;
  - OPERATIONS cites R-083 for a wrong `system`, separately from R-040;
  - the Pick algorithm says that only listens on or before `D` count, and that a collection under 11 albums is always relaxed.
- **Mechanical checks:** passed.

## Re-read after amendment 1, pass 3

A new fresh-context agent checked `008cd5b`. All eight pass-2 items were confirmed fixed; the HANDOFF dry run gave exactly two conflicts, the freeze check 15 of 15 OK, and 98 of 98 with the reference fix. Mechanical checks, including the `.checkpoints/` hashes, passed.
- **Items found:** 1, fixed: in the relaxed branch, an album picked on the start date tied with albums heard that day and could repeat inside the week (SC-4). The relaxed order now breaks ties by `lastPicked` before `rank(D)`, and T-010l (red on the previous reference fix: picks 4,7,6,5,1,2,4 from 2026-12-03) checks 28 start dates.

## Re-read after amendment 1, pass 4

A new fresh-context agent checked `git diff 008cd5b 035dfed` (the relaxed tie-break, T-010l and the counts).
- **Items found:** zero. The cold-read gate is passed for amendment 1.
- **Dry run:** the merge into `origin/impl` gave the two expected conflicts; with the reference fix, 99 of 99 passed and the freeze check passed.
- **Falsification attempt:** about 10,000 random schedules (7 to 30 albums, random past listens and picks, chained runs with `previous` reuse) showed no repeated pick inside any 7-day schedule and no duplicate shortlist.
- **Mechanical checks:** passed (counts, manifest, `.checkpoints/` hashes).

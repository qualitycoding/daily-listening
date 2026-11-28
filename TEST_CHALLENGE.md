**Resolved by D-026 (amendment 1): tests T-010a to T-010l were added and the fixes are in commit 1985699. The file is kept as the record.**

# Test challenge: S-ADVERSARIAL (2E.4)

Raised by the implementer at S-ADVERSARIAL. Evidence is in `reviews/ADVERSARIAL_REVIEW.md` (AD-001 to AD-014), reproduced by a fresh-context reviewer in scratch copies. The frozen suite (87 tests) passes, so these are gaps in the suite, not failures of it. No frozen test has been edited, skipped or weakened. No code has been changed in response, because step 1 of "Adding a test after freeze" comes before the fix.

## Blocking item (High): new test needed

| Item | Break | Proposed test | Proposed fix (after the amendment) |
|---|---|---|---|
| AD-001 | With browser storage unavailable (setItem throws, the `localStorage` getter throws, `getItem` throws, or storage is null), "Pick another" does nothing: `render()` re-reads the index from storage and gets 0. SC-5 allows only the remembering to be lost, not the stepping | A test that loads `site/app.js` against a minimal fake DOM and a throwing or null storage, clicks the button twice, and expects the second shortlist album (the DOM harness is new; `site/app.js` is not executed by any frozen test today, R-071) | Keep the current index in memory for the page's lifetime; `saveIndex` mirrors it to storage |

Alternative to a DOM harness, if the planner prefers pure-function tests: move the index state into `src/core/refresh.js` (for example a small `createRefreshState(storage, date, day)` with `current()` and `advance()`), and test that with throwing storage. The fix is the same either way. The planner chooses the shape, because it changes an interface in D-013.

## Medium items: new tests proposed (the same amendment round, to save a round)

| Item | Break | Proposed test |
|---|---|---|
| AD-003 | Inconsistent Discogs pagination (the `pages` value changes mid-way, the same page is returned repeatedly, `pages` is zero or negative with items present) returns a short list as a success, and `runDaily` overwrites `data/collection.json` with it | `fetchCollection` throws on a page whose number differs from the one requested, on a changing `pages`, and on a non-positive `pages` with a non-empty `releases` array. T-005i (pages 0 with no releases is an empty list) must stay valid |
| AD-004 | One forged header-shaped line inside a message can make the parser treat another member's messages as system messages, or flip an ambiguous export's date order | `parseExport` takes the chat name only from the first header line of the file; a forged later line does not change which sender is discarded. `importChat` reports, in its summary, how many messages were treated as system messages. The planner decides whether the summary line format (T-002l checks it with a regular expression) can change |
| AD-002 | When every album is blocked by the 730-day history, the relaxed branch (D-004) ignores `lastPicked`, so the same album is picked every day | Needs a decision, not only a test: amend D-004 so the relaxed order is `lastPicked` first, then listened date, and add a test; or accept the behaviour. Owner input may be needed |

## Low items

AD-005 to AD-014 are recorded as accepted risks R-075 and R-076 and do not need tests.

## What I did while halted

I recorded dispositions in `reviews/ADVERSARIAL_REVIEW.md` and the risk register, wrote the `EXECUTION_LOG.md` row (`S-ADVERSARIAL`, outcome `blocked`), and pushed. Next steps (S-009 onwards) wait for the amendment. When the amended tests are frozen and pulled, I will apply the fixes, re-run the suite and the freeze check, and then close S-ADVERSARIAL.

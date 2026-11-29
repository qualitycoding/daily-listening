---
id: L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review
title: Four degenerate-input cases and a scale case were found only by the reviews: all albums blocked, inconsistent paging, a forged header line, a slow matcher
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:javascript, phase:specification, kind:verification-gap]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:29:41Z
---
## Trigger
A specification covers the normal path of a pick algorithm, a paged API client and a text-export parser, and the frozen tests mirror the specification, with six pre-mortem rounds that asked about operations and privacy rather than about degenerate input.
## What went wrong
After 99 frozen-test-clean steps, the reviews found cases that no test or pre-mortem row had named. The adversarial review (AD-002) found that when every album is blocked by the 730-day history the same album is picked every day; AD-003 that a changing, repeated or non-positive `pages` value returns a short collection as a success and overwrites the cache; AD-004 that one forged header-shaped line in a message can make the parser discard another sender's posts. The code review (CR-002) found that matching 20,000 messages against 2,000 albums took 111 seconds, because the only performance test (T-001n) covers the pick. AD-002 to AD-004 needed a plan amendment (D-026), 12 new tests (T-010a to T-010l) and a fresh pre-mortem round, about 3 hours 36 minutes between the blocked and the passed S-ADVERSARIAL log rows.
## Correction
D-026 and the amended tests were frozen and the code fixed; the date-order effect of a forged line stays accepted as R-080. CR-002 was fixed in the S-REVIEW fixes (about 5 seconds after the fix).
## Prevention rule
For every function that picks from a pool, reads pages from an API, or parses a user-supplied file, the plan lists at least one test for each of: the pool is entirely excluded, the API's paging fields contradict each other, hostile text has the shape of the format's own markers, and an input at the stated maximum size.
## Detection check
`grep -c "entirely excluded\|inconsistent\|forged\|maximum" tests/*.test.mjs` is above zero for the pick, the client and the parser, or the plan names the accepted risk instead.
## Evidence
reviews/ADVERSARIAL_REVIEW.md AD-002 to AD-004, reviews/CODE_REVIEW.md CR-002, TEST_CHALLENGE.md, EXECUTION_LOG.md S-ADVERSARIAL rows (17:48:43Z blocked, 21:24:23Z pass).

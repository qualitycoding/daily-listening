# Traceability

## Success criteria → tests → steps

| Requirement | Tests | Steps |
|---|---|---|
| SC-1 deterministic album for a date | T-001b, T-001e, T-004f, T-007a | S-001, S-002, S-005, S-006 |
| SC-2 reveal at 07:30 London, label before | T-004b, T-004d, T-004e, T-009a | S-001, S-005, S-007, S-013 (owner checklist) |
| SC-3 no album from the 730-day history | T-001d, T-001f, T-001i, T-002b to T-002i, T-002l, T-010f, T-010g, T-010j | S-002, S-004, S-012, S-ADVERSARIAL |
| SC-4 no repeats until exhausted, then least recent | T-001e, T-001g, T-001j, T-001o, T-007j, T-010h, T-010j, T-010k, T-010l | S-002, S-006, S-ADVERSARIAL |
| SC-5 refresh through up to 10 alternatives, remembered | T-001e, T-001k, T-003a to T-003e, T-004g, T-009a, T-010a to T-010d, T-010i | S-002, S-005, S-007, S-013, S-ADVERSARIAL |
| SC-6 always a picture, with fallbacks | T-004i, T-006a to T-006f, T-007f, T-009b | S-003, S-005, S-006, S-007, S-013 |
| SC-7 7-day lookahead and reuse | T-001h, T-001i, T-001j, T-001o, T-004h, T-007b, T-007c, T-007j | S-002, S-005, S-006 |
| SC-8 no token or raw chat anywhere | T-002j, T-002l, T-002n, T-005f, T-007i, T-008e, T-008h, T-008j, T-008k, T-008l | S-003, S-004, S-006, S-008, S-REVIEW |

## Tests → requirement (every test maps to at least one requirement or decision)

| Test file | Tests | Enforces |
|---|---|---|
| `tests/t001-pick.test.mjs` | T-001b to T-001o | SC-1, SC-3, SC-4, SC-5, SC-7, A-016, A-017, performance target (T-001n, `ubuntu-24.04`, 500 ms) |
| `tests/t002-whatsapp.test.mjs` | T-002b to T-002p | SC-3, SC-8, D-009, A-018, C-011, C-012, C-021, R-030, R-040, R-042, R-050 |
| `tests/t003-refresh.test.mjs` | T-003a to T-003e | SC-5, A-007 |
| `tests/t004-time-view.test.mjs` | T-004b to T-004l | SC-1, SC-2, SC-5, SC-6, SC-7, C-010, R-015, R-027 |
| `tests/t005-discogs.test.mjs` | T-005a to T-005i | SC-8, D-003, C-001 to C-004, C-020 |
| `tests/t006-images.test.mjs` | T-006a to T-006f | SC-6, D-005, C-005, C-016, C-017 |
| `tests/t007-daily.test.mjs` | T-007a to T-007k | SC-1, SC-4, SC-6, SC-7, SC-8, D-014, D-015, R-027, R-066 (operational: configuration errors, corrupt state, resume and idempotency, degraded mode) |
| `tests/t008-hygiene.test.mjs` | T-008a to T-008l | SC-8, D-007, D-010, D-016, D-023, R-013, R-030, R-041, R-049, Rule 14 (security and deployment tests) |
| `tests/t009-site.test.mjs` | T-009a to T-009d | SC-2, SC-5, SC-6, D-008, D-010, D-013, R-015, R-027 |
| `tests/t010-amendment-1.test.mjs` | T-010a to T-010l | Amendment 1 (D-026): SC-3, SC-4, SC-5, A-007, D-003, D-004, D-009, D-013; AD-001 (T-010a to T-010d), P6-1 (T-010i), AD-003 (T-010e), AD-004 (T-010f, T-010g; T-002l amended), AD-002 (T-010h), P6-2 (T-010j; T-001f amended), P6-4 (T-010k), cold read 3 (T-010l) |

## Required test categories (2B.3)

| Category | Where |
|---|---|
| Unit | T-001, T-002 (parser and matcher), T-003, T-004, T-005, T-006, T-010a, T-010b, T-010e, T-010f, T-010h, T-010j, T-010k, T-010l |
| Integration | T-002l to T-002n, T-007, T-009c, T-009d, T-010c, T-010d, T-010i (the page under a fake DOM), T-010g |
| Operational (startup, configuration errors, exhaustion, shutdown, resume) | T-007b (resume and idempotency), T-007c to T-007e (degraded mode), T-007g (configuration), T-007h (corrupt state), T-007k (atomic writes), T-005d (rate-limit exhaustion). A graceful shutdown has no meaning for a one-shot job: an interrupted run leaves only complete files (T-007k) |
| Security | T-005f, T-007i, T-008b to T-008e, T-008h to T-008k, T-009a (CSP), T-009b (no `innerHTML`), T-006b, T-006c. Dependency scan: none needed while T-008i holds |
| Performance | T-001n (500 ms budget on `ubuntu-24.04`, gating) |
| Deployment (`software.deploys`) | T-008f (permissions, environment, deploy gate, keep-alive). The post-deploy smoke step is in `daily.yml` (written in S-008, first run in S-013). Rollback: D-020, rehearsed in S-013 action 3. Health and monitoring: failed-run e-mail plus the stale banner (T-004h) |

## CI platform mapping (3.9)

| Platform at intake | CI job | Waiver |
|---|---|---|
| GitHub-hosted Linux runner (the daily job) | `ci.yml` `test` on `ubuntu-24.04`; `daily.yml` `build` on `ubuntu-24.04` | — |
| Safari on iOS, Chrome on Android and desktop (the page) | none | D-018: the owner's checklist at G-002; T-004 and T-009 cover the logic |
| ARM64, libc variant, oldest toolchain, macOS, Windows | none | D-019 |
| Mutation testing | none | D-019 (`S-MUTATE` opted out) |

# Research round 6: amendment 1 (2E.4)

Scope: only the claims behind the challenged items AD-001 to AD-004 (`TEST_CHALLENGE.md` on `impl-gen-20261128T001500Z-daily-listening` at d7a1fb7).

| Item | Question | Source (register no.) | Finding | Effect on the plan |
|---|---|---|---|---|
| AD-001 | Can reading `window.localStorage` itself throw? | MDN, Window.localStorage (92) | Yes: a `SecurityError` when the origin is not a valid tuple or a policy (such as blocked cookies) forbids persisting data | The page must survive a throwing getter, a null value, and throwing `getItem`/`setItem`; T-010c covers all four |
| AD-001 | Is the stepping state required to survive storage loss? | SC-5, A-007 (plan) | SC-5 lets only the remembering be lost | In-memory state mirrored to storage (D-013 amended) |
| AD-003 | What do the pagination fields mean? | Discogs API documentation (93) | `page` is the current page, `pages` the total pages, `items` the total items, `per_page` up to 100 | A page whose number differs from the one requested, or a total that changes between pages, is inconsistent; `pages` of 0 is only consistent with no items (T-005i) |
| AD-004 | Can the parser tell a forged header-shaped line from a real one? | K-20261128T002010Z, K-20261128T150400Z (export format) | No: the format has no escape for header-shaped text inside a message | The chat name is fixed by the first header line only; the forged line's date-order effect stays an accepted risk (R-080) |
| AD-002 | Which order should the relaxed branch use? | The owner, in chat, 2026-11-28 | "Rotate (Recommended)" | `lastPicked` first, then listened date, then rank (D-004 Pick algorithm amended) |

Spikes: `research/spikes/amendment-1/` (red run against the implementation, green run with a throwaway reference fix, the fix's diff).

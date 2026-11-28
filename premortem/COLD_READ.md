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

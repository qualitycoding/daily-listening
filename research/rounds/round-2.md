# Research round 2 (R4, R6, R3)

- **R4 depth.** Action pins read at source: each repository cloned at its tag and `action.yml` and `README.md` read (C-014, C-015). Discogs and MusicBrainz could not be read at Tier 1 live (sandbox egress, C-018; fetch approvals not given), so their claims stay as recorded and the plan carries a live contract check in CI (S-003) as the first use of each API.
- **R6 spikes.**
  - `spike-london-time.mjs` → C-010 `verified`.
  - `spike-whatsapp-regex.mjs` → C-012 `verified`. Finding: sender-less system lines need a separate rule; otherwise they would be glued onto the previous message as continuation text. Recorded in D-009.
  - `reachability.out` → C-018 `verified`: Discogs, MusicBrainz and the Cover Art Archive are unreachable from the planning sandbox, so every live call is planned for CI (D-002).
  - `action-tags.txt` → C-014 `verified`.
- **R3.** New load-bearing claims this round: C-010, C-012, C-014, C-015, C-018, C-019. No contradictions. C-005, C-008 and C-016 remain below `corroborated` and are carried as risks.

## Sources checked

| Source | URL | Accessed | Outcome | Reason |
|---|---|---|---|---|
| actions/checkout at v7.0.1 | https://github.com/actions/checkout (tag v7.0.1, 3d3c42e5aac5ba805825da76410c181273ba90b1) | 2026-11-28 | used | C-014; `persist-credentials` default true |
| actions/setup-node at v7.1.0 | https://github.com/actions/setup-node (tag v7.1.0, 949feb2413d6458794dcd2491c4babbbce0c15c1) | 2026-11-28 | used | C-014 |
| actions/upload-pages-artifact at v5.0.0 | https://github.com/actions/upload-pages-artifact (tag v5.0.0, fc324d3547104276b827a68afc52ff2a11cc49c9) | 2026-11-28 | used | C-014; hidden files excluded by default |
| actions/deploy-pages at v5.0.1 | https://github.com/actions/deploy-pages (tag v5.0.1, 368f82528645a54fb793d4d04e342629a3f51346) | 2026-11-28 | used | C-014, C-015 |
| actions/configure-pages at v6.0.0 | https://github.com/actions/configure-pages (tag v6.0.0, 45bfe0192ca1faeb007ade9deae92b16b8254a0d) | 2026-11-28 | used | C-015 enablement input |
| qualitycoding/skills planning protocol | https://github.com/qualitycoding/skills (a87d63c6cbf44c9d565813e24ef0429b867668de) | 2026-11-28 | used | the protocol itself; not a claim source |

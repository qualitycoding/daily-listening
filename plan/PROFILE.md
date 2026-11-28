# Profile

- **Task:** daily-listening — a GitHub Pages app that picks one album a day from the owner's Discogs collection.
- **Run:** `gen-20261128T001500Z-daily-listening`
- **Active profiles:** `software`
- **Mode flags:** `software.deploys = true` (a GitHub Pages site and a scheduled GitHub Actions workflow that runs every day); `math.exploration = false`; `courseware = false`; `audio = false` (the app neither produces nor shapes sound).
- **Rigour level:** `standard`. `light` is not eligible: the deliverable handles a credential (the Discogs token, A-003) and personal data (the WhatsApp chat export, A-004).
- **Environment class:** `ephemeral` (see `.checkpoints/state.json`, `diagnostic.environment_class_evidence`).
- **Project nature:** `hobby` (A-013).

## Protocol files read

| File | Version | Reason |
|---|---|---|
| `protocols/planning-protocol.md` (core) | core v4.0 | always |
| `protocols/modules/software-ci.md` | v1.0 | `software` is active |
| `protocols/modules/ephemeral.md` | v1.0 | environment class `ephemeral` |

All files were read at `qualitycoding/skills` commit `a87d63c6cbf44c9d565813e24ef0429b867668de`.

## Modules not read (condition not met)

`math.md`, `computational.md`, `figures.md`, `publication.md`, `audio.md`, `courseware.md`.

## Model tiers

| Tier | Model |
|---|---|
| T1 | Claude Opus 5.5 |
| T2 | Claude Opus 5.5 |
| T3 | Claude Opus 5.5 |
| T4 | Claude Opus 5.5 |

All tiers are filled by the one available model; fresh-context subagents give the independence the cold read, R5, pre-mortem and audit require.

## Not applicable sections

`[math]`, `[computational]` and `[publication]` sections: 0.3.3 to 0.3.5, 2A, 2C, 2D, R2b, Global Rules 7 and 8, `G-001`, `math/`, `figures/`, `manuscript/`, `research/NOVELTY.md`. Module sections 3.10 and 3.11.

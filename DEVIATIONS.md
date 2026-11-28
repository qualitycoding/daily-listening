| UTC time | step | substitution | reason |
|---|---|---|---|
| 2026-11-28T16:54:06Z | S-000 | Node v22.23.5 taken from nodejs.org (checksum verified) into the session scratchpad and put first on PATH, instead of the sandbox default v26.13.0 | the plan pins v22.23.5; the sandbox default differs. The system install is unchanged. |
| 2026-11-28T17:02:41Z | S-005 | added src/core/escape.js, re-exported from view.js | avoids an import cycle between images.js and view.js; buildSite copies every src/core/*.js so nothing else changes |
| 2026-11-28T17:03:57Z | S-006 | buildSite checks required files before removing the old output directory | keeps a previous good build if a required file is missing; the plan lists the removal first but the observable outcome (error, same message) is the same |

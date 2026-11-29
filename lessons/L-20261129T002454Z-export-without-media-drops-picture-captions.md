---
id: L-20261129T002454Z-export-without-media-drops-picture-captions
title: The plan assumed a text-only chat export holds the album names, but the default export option drops the captions of picture posts
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: High
tags: [tech:whatsapp-export, domain:listening-log, phase:specification, kind:wrong-assumption]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:24:54Z
---
## Trigger
A feature reads data out of a user-supplied export, the plan names one export option (here "Without media"), and no real sample of that option was inspected before the specification and the tests were frozen.
## What went wrong
Assumptions A-004 and A-018 said album names appear in the exported text. They do not for the option the plan and the README tell the owner to choose. In the first import (G-004 round 1), 982 picture posts were read only as a media-omitted marker, so only 45 matches were found. The owner caught the low count at the gate. A re-export that includes media writes a file-attached line followed by the caption lines, and the second import (G-004 round 2) gave 909 matches (907 history entries for 788 albums), 476 unmatched and 115 ambiguous. The gate worked, but it cost a second round and a second pull-request update. `README.md` and `plan/OPERATIONS.md` still tell the owner to export without media; they are deliverables and were not changed in the retrospective.
## Correction
The owner re-exported with media. No source file changed after the re-export (the importer needed no change). The records now say which option holds the captions (K-20261129T002625Z-whatsapp-export-with-media-caption-layout and K-20261129T002624Z-whatsapp-export-without-media-drops-captions).
## Prevention rule
Before freezing a parser or matcher that depends on an export option, state in the plan which option carries each field it needs, and get one real sample of that option (inspected by counts and line shapes only, never copied into a file) or mark the field `unverifiable` with a gate question that asks about the option itself, not only about the match counts.
## Detection check
`grep -n "export" plan/ASSUMPTIONS.md` shows, for every export-dependent assumption, either a sample reference or an `unverifiable` verdict with a gate question naming the option; the shipped README names the option that G-004 confirmed.
## Evidence
GATE-G-004.md (round 1: matched 45), GATE-G-004-r2.md (round 2: matched 909, unmatched 476, ambiguous 115), EXECUTION_LOG.md S-012 rows, plan/ASSUMPTIONS.md A-004 and A-018. Counts only; no message text.

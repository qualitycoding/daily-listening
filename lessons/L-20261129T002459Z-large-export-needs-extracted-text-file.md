---
id: L-20261129T002459Z-large-export-needs-extracted-text-file
title: The plan did not say how a large chat export reaches the session, and the first two routes failed
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [phase:implementation, kind:tooling, kind:environment]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:24:59Z
---
## Trigger
A step needs a file from the owner that may be large (an export with media can be hundreds of megabytes), and the plan says only "attach it to the session".
## What went wrong
The re-export with media was a 261 MB zip. The Google Drive connector cannot carry a file that size (the content is passed as base64 into the context), and a private Drive link cannot be downloaded from the sandbox. Extracting the text file from the zip and attaching only that worked. Two routes failed before this one was found.
## Correction
The owner attached the extracted text file. The export files were deleted from the session after the merge, and no message text was written to any tracked file.
## Prevention rule
In the plan step that needs an owner file, say that the owner should attach only the extracted text file (not an archive with media), and name the size limit of each transfer route.
## Detection check
The step's wording names the file type to attach; the session's import log shows the text file, not an archive.
## Evidence
EXECUTION_LOG.md S-012 rows, GATE-G-004-r2.md (second import).

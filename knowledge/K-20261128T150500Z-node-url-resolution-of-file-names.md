---
id: K-20261128T150500Z-node-url-resolution-of-file-names
statement: "In Node 22.23.5, new URL(name, base) for a repository file name treats '#' as a fragment and decodes '%XX' escapes, so readFileSync(new URL(name, base)) opens the wrong path or fails for such names; git ls-files without -z quotes non-ASCII names."
status: current
supersedes: []
tags: [subject:nodejs-runtime, tech:nodejs, tech:javascript, phase:verification]
applies_to_version: "node v22.23.5"
source: { url: "", doi: "", title: "Probe in the 4.7 assumption audit (scratch repository)", locator: "premortem/ASSUMPTION_AUDIT.md TP-06", accessed: "2026-11-28", tier: 1 }
confidence: verified
derived_from: [C-019]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T15:05:00Z
---
Observed by the audit agent in a scratch git repository.

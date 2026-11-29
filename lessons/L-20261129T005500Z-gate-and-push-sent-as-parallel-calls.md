---
id: L-20261129T005500Z-gate-and-push-sent-as-parallel-calls
title: A precondition check and the push it guarded were sent as parallel tool calls, so the push ran although the check failed
status: active
supersedes: []
recurrence_of: L-20261128T210500Z-precondition-in-and-list-ignored-by-set-e
occurrences: 1
severity: Medium
tags: [phase:delivery, kind:verification-gap, tech:git, tech:agent-tools, applies:all]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:55:00Z
---
## Trigger
Pushing (or any other state change) after a check that is meant to allow it, when the agent can send several tool calls at once.
## What went wrong
For plan revision 1 the planner sent three tool calls in one parallel batch: the commit, a hard-gated "has `main` moved?" check, and the push of `plan-revision-1`. The skill `verify-before-reporting` was loaded and the gate was written correctly (`if [ ... ]; then exit 1; fi`), but parallel calls all run, whatever the others return. `main` had moved to 2264f1e (the 00:44Z daily data commit), the gate failed, and the branch was pushed anyway, based on the old `main`. No harm followed: no pull request existed yet, `main` was untouched, and the daily commit touched other files.
## Correction
The branch was rebased onto 2264f1e, the suite (99 of 99) and the freeze check were rerun, the gate was run on its own and its output read, and the branch was updated with a lease pinned to the planner's earlier commit. Pull request #3 was then opened from the verified branch. The skill was amended in qualitycoding/skills at 63f4e37.
## Prevention rule
Never send a gate and the command it guards in the same batch of parallel tool calls. Send the gate alone, read its result, then send the guarded command; or put both in one script whose gate exits non-zero. Use parallel calls only for independent reads.
## Detection check
In any batch of tool calls, no call changes state (edit, commit, push, publish, merge) if another call in the same batch is a check that the change depends on.
## Evidence
`plan-revision-1` pushed first at 27f7939 on top of 6a7ce8a while `main` was at 2264f1e; rebuilt as d78fbae, then b9c6f4f; pull request #3. qualitycoding/skills commit 63f4e37.

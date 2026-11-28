# Prior knowledge (R0)

## Prevention-rule checklist

The lesson store (`qualitycoding/Lessons`) and the knowledge store (`qualitycoding/knowledge`) could not be read from this planning session: the request to attach them was refused (see `.checkpoints/state.json`, `lesson_store` and `knowledge_store`). Under 0.3.7 this is recorded as risk R-001 (Medium) and research continued without them. No lessons or knowledge items were loaded, so the checklist is empty.

One standing instruction from the owner applies as a constraint, and is applied as a check in the cold read and in `S-REVIEW`:

- [ ] Prose and language rules are written in British English, with British references (the owner's stated preference, recorded as a lesson in the lesson store by an earlier run). Applied as: D-012, and a check in S-REVIEW.

## Lessons loaded

None (store unreadable).

## Knowledge items loaded

None (store unreadable).

## What the implementer must do

`S-000` re-tries reading both stores from the implementer's environment. If they are readable, it loads every lesson and item matching the task tags (`tech:github-actions`, `tech:github-pages`, `tech:javascript`, `tech:nodejs`, `tech:discogs-api`, `tech:musicbrainz-api`, `tech:cover-art-archive`, `tech:whatsapp-export`, `domain:music-collection`, `domain:album-art`, `domain:listening-log`, and `applies:all`) by the Appendix C matching rule, writes them to `research/PRIOR_KNOWLEDGE-impl.md`, and halts with `BLOCKED.md` if any prevention rule contradicts a frozen test or a step (Rule 16: a rule is applied only as a constraint; a contradiction is for the planner to resolve by amendment).

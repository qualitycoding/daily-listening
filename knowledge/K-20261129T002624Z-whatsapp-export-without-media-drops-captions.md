---
id: K-20261129T002624Z-whatsapp-export-without-media-drops-captions
statement: "A WhatsApp chat export made with the option Without media omits the captions of picture posts: each such post is exported only as a media-omitted marker line, so any text that was in the caption (for example an album name) is absent from the file."
status: current
supersedes: []
tags: [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:verification]
applies_to_version: version-independent
source: { url: "", doi: "", title: "Gate records G-004 rounds 1 and 2 (daily-listening)", locator: "GATE-G-004.md, GATE-G-004-r2.md", accessed: "2026-11-29", tier: 1 }
confidence: verified
derived_from: []
discovered_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:26:24Z
---
Observed on the owner's real chat in this run (counts only, no message text): the export without media had 982 picture posts that read only as the omitted-media marker, and the matcher found 45 matches. The same chat re-exported with media gave 909 matches. Text-only posts are unaffected. This contradicts assumptions A-004 and A-018 of the plan, which expected album names in the exported text. The export option is chosen in the phone app, so the instruction given to the person exporting must name Include media. Recorded in L-20261129T002454Z-export-without-media-drops-picture-captions.

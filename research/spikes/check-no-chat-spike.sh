#!/usr/bin/env bash
# Planning spike: regenerates research/spikes/check-no-chat.out. Run from the repository root.
set -euo pipefail
root="$(pwd)"; w="$(mktemp -d)"; chat="$(mktemp)"
printf '%s\n' '[01/12/2025, 07:31:02] Daily Listening: Messages and calls are end-to-end encrypted.' '[01/12/2025, 07:32:00] Daily Listening: Sam created group "Daily Listening"' > "$chat"
cat "$root/tests/fixtures/chat-ios.txt" "$root/tests/fixtures/chat-decorated.txt" >> "$chat"
cd "$w" && git init -q
run() { if node "$root/scripts/check-no-chat.mjs" "$chat" .; then echo "exit 0 ($1)"; else echo "exit $? ($1)"; fi; }
echo '{"entries":[{"date":"2025-12-01","releaseId":101}]}' > listened.json; git add listened.json; run "plain data: expect 0"
printf 'note: John checked the export\n' > LOG.md; git add LOG.md; run "name containing sender Jo, under 3 chars: expect 0"
printf 'note about the Daily Listening export\n' > LOG2.md; git add LOG2.md; run "chat name from a created-group system line: accepted false positive, expect 1"
git reset -q LOG2.md
printf 'line one\nSam said hi\n' > G.md; git add G.md; run "sender Sam: expect 1"
git reset -q G.md
printf -- '++ 2025-12-06 07:45 Jo: Something I do not own - Nobody\n' > H.md; git add H.md; run "message on a line starting ++: expect 1"
git reset -q H.md
printf 'S\0a\0m\0' > U.bin; git add U.bin; run "binary file: expect 1"
git reset -q U.bin
printf 'asked Sam Smith about it\n' > N.md; git add N.md; run "non-contact sender written as ~ Name in the export: expect 1"
git reset -q N.md
printf 'number 07700 900123 mentioned\n' > P.md; git add P.md; run "phone-number sender, other formatting: expect 1"

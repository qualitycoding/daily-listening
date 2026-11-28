// Spike C-022: after normalising U+202F/U+00A0 to spaces, one header rule covers 12-hour UK variants too.
const norm = (s) => s.replace(/[  ]/g, " ");
const RE = /^‎?\[?(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}),?\s(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s?([ap])\.?m\.?)?\]?\s(?:-\s)?([^:]+?):\s([\s\S]*)$/i;
const samples = [
  '[28/11/2026, 9:05:12 pm] Alex: Low – David Bowie',
  '28/11/2026, 9:05 pm - Alex: Low - David Bowie',
  '[28/11/2026, 12:01:00 am] Alex: Blue Lines, Massive Attack',
  '28/11/2026, 21:05 - Alex: Low by Bowie',
  '[28/11/2026, 07:31:02] Alex: Kind of Blue – Miles Davis',
];
for (const s of samples) { const m = RE.exec(norm(s)); console.log(JSON.stringify(s), '=>', m ? JSON.stringify(m.slice(1)) : 'NO MATCH'); }

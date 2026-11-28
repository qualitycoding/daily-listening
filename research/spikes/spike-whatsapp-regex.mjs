// Spike C-012: one header regex covers iOS bracketed and Android dashed UK-locale exports, incl. U+200E marks.
const RE = /^‎?\[?(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}),?\s(\d{1,2}):(\d{2})(?::(\d{2}))?\s?(?:[ap]\.?m\.?)?\]?\s(?:-\s)?([^:]+?):\s([\s\S]*)$/i;
const samples = [
  '[28/11/2026, 07:31:02] Alex: Kind of Blue – Miles Davis',
  '28/11/2026, 07:31 - Alex: Kind of Blue - Miles Davis',
  '‎[28/11/2026, 07:31:02] Alex: ‎image omitted',
  '28/11/26, 07:31 - Alex: Today: Bowie, Low',
  '28/11/2026, 07:31 - Messages and calls are end-to-end encrypted.',
  'continuation line without header',
];
for (const s of samples) { const m = RE.exec(s); console.log(JSON.stringify(s), '=>', m ? JSON.stringify(m.slice(1)) : 'NO MATCH'); }

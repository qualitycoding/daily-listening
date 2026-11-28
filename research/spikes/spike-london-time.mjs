// Spike C-010: Intl gives Europe/London wall-clock date/time across DST boundaries.
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const parts = (d) => Object.fromEntries(fmt.formatToParts(d).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
for (const iso of ['2027-03-28T00:59:00Z','2027-03-28T01:00:00Z','2027-03-28T06:29:00Z','2027-03-28T06:30:00Z','2027-10-31T07:29:00Z','2027-10-31T07:30:00Z','2026-11-28T07:30:00Z','2026-12-31T23:59:00Z']) {
  const p = parts(new Date(iso)); console.log(iso, '->', `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`);
}
console.log('node', process.version, 'icu', process.versions.icu, 'tz', process.versions.tz);

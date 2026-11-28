import { seededShuffle } from "./prng.js"; import { addDays } from "./london.js";
export const HISTORY_WINDOW_DAYS=730, SHORTLIST_SIZE=10, LOOKAHEAD_DAYS=7;
export function uniqueAlbums(a){const m=new Map();for(const x of a)if(!m.has(x.releaseId))m.set(x.releaseId,x);return[...m.values()].sort((p,q)=>p.releaseId-q.releaseId);}
export function blockedByHistory(l,date){const from=addDays(date,-730);return new Set(l.filter(e=>e.date>=from&&e.date<=date).map(e=>e.releaseId));}
const SEED_MISSED = process.env.BUGGY !== "1";
export function buildSchedule({albums,picks,listened,startDate,previous,days=7,shortlistSize=10}){
  const al=uniqueAlbums(albums); if(!al.length) throw new Error("empty collection");
  const ids=al.map(a=>a.releaseId), idset=new Set(ids);
  const last=new Map(); const setLast=(id,d)=>{const c=last.get(id); if(!c||d>c) last.set(id,d);};
  for(const p of picks) setLast(p.releaseId,p.date);
  const prev=new Map((previous||[]).map(d=>[d.date,d]));
  const pickDates=new Set(picks.map(p=>p.date));
  if(SEED_MISSED) for(const d of previous||[]) if(d.date<startDate&&!pickDates.has(d.date)) setLast(d.pick,d.date);
  const lastListened=new Map(); for(const l of listened){const c=lastListened.get(l.releaseId); if(!c||l.date>c) lastListened.set(l.releaseId,l.date);}
  const order=(D,cand,key)=>{const r=new Map(seededShuffle(ids,"daily-listening:"+D).map((id,i)=>[id,i]));return [...cand].sort((a,b)=>{const ka=key.get(a)||"",kb=key.get(b)||"";return ka<kb?-1:ka>kb?1:r.get(a)-r.get(b);});};
  const out=new Array(days); const dates=[...Array(days)].map((_,i)=>addDays(startDate,i));
  dates.forEach((D,i)=>{const p=prev.get(D); if(!p)return; const b=blockedByHistory(listened,D); const all=[p.pick,...p.shortlist]; if(all.every(x=>idset.has(x)&&!b.has(x))){out[i]=p; setLast(p.pick,D);}});
  dates.forEach((D,i)=>{ if(out[i])return; const b=blockedByHistory(listened,D); let el=ids.filter(x=>!b.has(x)), relaxed=false, o;
    if(el.length) o=order(D,el,last); else {relaxed=true; o=order(D,ids,lastListened);}
    out[i]={date:D,pick:o[0],shortlist:o.slice(1,1+Math.min(shortlistSize,o.length-1)),relaxed}; setLast(o[0],D);});
  const rec=[]; for(const d of previous||[]) if(d.date<startDate&&!pickDates.has(d.date)) rec.push({date:d.date,releaseId:d.pick});
  if(!picks.some(p=>p.date===startDate&&p.releaseId===out[0].pick)) rec.push({date:startDate,releaseId:out[0].pick});
  rec.sort((a,b)=>a.date<b.date?-1:1);
  return {days:out,picksToRecord:rec};
}

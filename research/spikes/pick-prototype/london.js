export const TIME_ZONE="Europe/London"; export const REVEAL="07:30";
const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:TIME_ZONE,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
export function londonParts(d){const p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,hour:+p.hour,minute:+p.minute};}
export function addDays(date,n){const[y,m,d]=date.split("-").map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);}
export function daysBetween(a,b){const f=s=>{const[y,m,d]=s.split("-").map(Number);return Date.UTC(y,m-1,d);};return Math.round((f(b)-f(a))/86400000);}
export function revealDate(i){const p=londonParts(i);return p.hour*60+p.minute>=450?p.date:addDays(p.date,-1);}

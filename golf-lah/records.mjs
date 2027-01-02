import { standings } from './match.mjs?v=2027010212';
import { COURSE_REVISION } from './courses.mjs?v=2027010212';
const KEY='golf-lah-records-v2';
export function readRecords(){
  try {const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.best&&Array.isArray(r.seen)){if(r.courseRevision!==COURSE_REVISION){r.previousCourses={...(r.previousCourses||{}),[r.courseRevision??1]:{best:r.best,daily:r.daily}};r.best={};r.daily={};r.courseRevision=COURSE_REVISION;}return r;}}catch{}
  return {courseRevision:COURSE_REVISION,rounds:0,aces:0,wins:0,best:{},daily:{},seen:[]};
}
export function recordResult(r,m,id,courseIds){
  if(!m||m.phase!=='finished'||r.seen.includes(m.id))return false;
  const p=m.players.find(q=>q.id===id);if(!p||p.left)return false;
  r.seen=[...r.seen.slice(-99),m.id];r.rounds++;r.aces+=p.aces;
  const others=m.players.filter(q=>q.id!==id&&!q.left);
  const total=q=>q.scores.reduce((s,n)=>s+(n??0),0);
  if(others.length&&standings(m).find(q=>q.id===id)?.rank===1)r.wins++;
  for(const [i,n] of p.scores.entries()){
    const key=courseIds[m.holes[i]];
    if(Number.isFinite(n)&&key&&p.holedHistory[i])r.best[key]=Math.min(r.best[key]??Infinity,n);
  }
  if(m.config.mode==='daily')r.daily[m.daily]=Math.min(r.daily[m.daily]??Infinity,total(p));
  try{localStorage.setItem(KEY,JSON.stringify(r));}catch{}
  return true;
}
export function unlocked(r){return {classic:true,striped:r.rounds>=3,star:r.aces>=1,trail:r.rounds>=5};}

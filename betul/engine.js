/* Host-authoritative Classic game. Pure transitions, also used by Solo Practice. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.BetulEngine=api})(globalThis,()=>{
'use strict';
const defaults={count:15,seconds:30,difficulty:'Mixed',categories:[],speed:true};
const phases={LOBBY:'LOBBY',QUESTION:'QUESTION',ANSWER_REVEAL:'ANSWER_REVEAL',GAME_OVER:'GAME_OVER'};
const clean=s=>typeof s==='string'?s.trim().replace(/\s+/g,' ').slice(0,14):'';
const shuffle=(items,rng=Math.random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function settings(s,bank){
 if(!s||![10,15,20,30].includes(s.count)||![10,15,20,30,60].includes(s.seconds)||!['Easy','Medium','Hard','Mixed'].includes(s.difficulty)||typeof s.speed!=='boolean'||!Array.isArray(s.categories))return null;
 const cats=new Set(bank.map(q=>q.category));if(s.categories.some(c=>!cats.has(c)))return null;
 return {count:s.count,seconds:s.seconds,difficulty:s.difficulty,categories:[...new Set(s.categories)],speed:s.speed};
}
const eligible=(s,bank)=>bank.filter(q=>(s.difficulty==='Mixed'||q.difficulty===s.difficulty)&&(!s.categories.length||s.categories.includes(q.category)));
function sequence(s,bank,previous=[],rng=Math.random){
 const pool=eligible(s,bank);if(pool.length<s.count)return null;
 // Prefer an approximately 40% Malaysian mix; fall back to available filtered questions.
 const seen=new Set(previous);
 const fresh=pool.filter(q=>!seen.has(q.id)),old=pool.filter(q=>seen.has(q.id));
 const selected=[],familyCounts=new Map();
 // Prefer varied formats (e.g. football finals, capitals, vocabulary) within
 // each local/global quota. Still exhaust all unseen IDs before recycling.
 function take(candidates,target){
  const left=shuffle(candidates,rng);
  while(left.length&&target-->0){
   let best=0,lowest=Infinity;
   for(let i=0;i<left.length;i++){
    const key=left[i].family||left[i].id,count=familyCounts.get(key)||0;
    if(count<lowest){best=i;lowest=count;if(!count)break}
   }
   const q=left.splice(best,1)[0],key=q.family||q.id;
   familyCounts.set(key,(familyCounts.get(key)||0)+1);selected.push(q);
  }
 }
 for(const local of [true,false]){
  const target=local?Math.round(s.count*.4):s.count-Math.round(s.count*.4);
  take(fresh.filter(q=>q.malaysia===local),target);
 }
 const remaining=fresh.filter(q=>!selected.includes(q));
 take(remaining,s.count-selected.length);
 // Exhaust unseen items before recycling the least recently selected IDs.
 const rank=new Map(previous.map((id,i)=>[id,i]));
 selected.push(...old.sort((a,b)=>rank.get(a.id)-rank.get(b.id)).slice(0,s.count-selected.length));
 return shuffle(selected,rng).map(q=>{
  const shuffled=shuffle(q.options,rng);
  const correctId=String(shuffled.findIndex(o=>o.id===q.correctId));
  const options=shuffled.map((o,i)=>({...o,id:String(i)}));
  return {...q,options,correctId};
 });
}
function player(id,name,ava){return {id,name:clean(name),ava:Number.isInteger(ava)&&ava>=4&&ava<=9?ava:4,ready:false,score:0,correct:0,streak:0,bestStreak:0,answered:0,time:0}}
function create(id,name,ava,solo=false){return {phase:phases.LOBBY,players:[player(id,name,ava)],host:id,solo,settings:{...defaults,categories:[]},rev:0,match:0,round:-1,sequence:[],answers:{},history:[],previous:[],blocked:[],deadline:0}}
function join(g,id,name,ava){
 if(g.players.some(p=>p.id===id))return false;
 if(g.phase!==phases.LOBBY||g.solo||g.players.length>=12||g.blocked.includes(id)||!clean(name)||g.players.some(p=>p.name.toLowerCase()===clean(name).toLowerCase()))return false;
 g.players.push(player(id,name,ava));return true;
}
function start(g,id,s,bank,now,rng=Math.random){
 if(id!==g.host||![phases.LOBBY,phases.GAME_OVER].includes(g.phase)||(!g.solo&&(g.players.length<2||g.players.some(p=>p.id!==id&&!p.ready))))return false;
 const valid=settings(s,bank);if(!valid)return false;
 const key='betul-question-rotation-v1';
 let seen=g.rotation||g.previous;
 try{const saved=JSON.parse(globalThis.localStorage.getItem(key));if(Array.isArray(saved))seen=saved}catch{}
 const qs=sequence(valid,bank,seen,rng);if(!qs)return false;
 g.settings=valid;g.sequence=qs;g.previous=qs.map(q=>q.id);const bankIds=new Set(bank.map(q=>q.id)),currentIds=new Set(g.previous);g.rotation=[...new Set(seen.filter(id=>!currentIds.has(id)&&bankIds.has(id))),...g.previous];
 try{globalThis.localStorage.setItem(key,JSON.stringify(g.rotation))}catch{}
 g.match++;g.round=-1;g.history=[];
 g.players=g.players.map(p=>({...player(p.id,p.name,p.ava),ready:true}));next(g,now);return true;
}
function next(g,now){
 g.round++;g.answers={};g.phase=phases.QUESTION;g.started=now+1800;g.deadline=g.started+g.settings.seconds*1000;
}
function points(correct,elapsed,total,streak,speed){
 if(!correct)return 0;
 const base=speed?500+Math.round(500*Math.max(0,Math.min(1,(total-elapsed)/total))):1000;
 return base+({3:100,5:250,10:500}[streak]||0);
}
function answer(g,id,m,now){
 if(g.phase!==phases.QUESTION||m.match!==g.match||m.round!==g.round||now<g.started||now>=g.deadline||Object.hasOwn(g.answers,id)||!g.players.some(p=>p.id===id))return false;
 if(!g.sequence[g.round].options.some(o=>o.id===m.option))return false;
 g.answers[id]={option:m.option,elapsed:now-g.started};
 if(g.players.every(p=>Object.hasOwn(g.answers,p.id)))reveal(g,now);
 return true;
}
function reveal(g,now){
 if(g.phase!==phases.QUESTION)return false;
 const q=g.sequence[g.round],rows=g.players.map(p=>{
  const a=g.answers[p.id],correct=a?.option===q.correctId;
  p.streak=correct?p.streak+1:0;p.bestStreak=Math.max(p.bestStreak,p.streak);
  if(a){p.answered++;p.time+=a.elapsed}
  if(correct)p.correct++;
  const earned=points(correct,a?.elapsed||0,g.settings.seconds*1000,p.streak,g.settings.speed);
  p.score+=earned;return {id:p.id,option:a?.option??null,earned,correct};
 });
 g.history.push({q,rows});g.phase=phases.ANSWER_REVEAL;g.deadline=now+6500;return true;
}
function advance(g,now,force=false){
 if(g.phase===phases.QUESTION&&now>=g.deadline)return reveal(g,now);
 if(g.phase!==phases.ANSWER_REVEAL||(!force&&now<g.deadline))return false;
 if(g.round+1===g.sequence.length){g.phase=phases.GAME_OVER;g.deadline=0}else next(g,now);
 return true;
}
function lobby(g,id){if(id!==g.host||g.phase!==phases.GAME_OVER)return false;g.phase=phases.LOBBY;g.deadline=0;return true}
function view(g,id,online={}){
 const active=g.phase===phases.QUESTION,revealQ=g.phase===phases.ANSWER_REVEAL,q=g.sequence[g.round];
 const question=active||revealQ?(active?{text:q.text,category:q.category,options:q.options}:q):null;
 return {phase:g.phase,match:g.match,round:g.round,settings:g.settings,host:g.host,solo:g.solo,me:id,players:g.players.map(p=>({...p,connected:online[p.id]!==false})),started:g.started,deadline:g.deadline,question,answered:Object.keys(g.answers).length,mine:g.answers[id]?.option??null,rows:revealQ?g.history.at(-1).rows:null,review:g.phase===phases.GAME_OVER?g.history.filter(h=>!h.rows.find(r=>r.id===id)?.correct).map(h=>({q:h.q,option:h.rows.find(r=>r.id===id)?.option??null})):null};
}
// End-game presentation only; scoring and shared ranks remain unchanged.
const endMessages={
 "winner": [
  "Pandai jugak kau ni!",
  "Otak kau pakai turbo ke?",
  "Google pun insecure.",
  "Member lain jadi NPC.",
  "Satu Malaysia bangga.",
  "Bukan calang-calang.",
  "Kau study ke cheat ni?",
  "Main-main pun menang.",
  "Confirm budak kelas depan.",
  "Okay professor, relax."
 ],
 "loser": [
  "Fikir sebelum jawab ❌\nJawab sebelum fikir ✅",
  "Otak masih buffering.",
  "Muka confident, jawapan kelaut.",
  "SPM dulu macam mana?",
  "Nasib baik bukan exam.",
  "Banyak potensi, belum unlock.",
  "Jangan salahkan WiFi.",
  "Ilmu ada, cuma tak keluar.",
  "Otak dalam airplane mode.",
  "Esok cuba lagi, hari ni jangan."
 ],
 "close": [
  "Sikit lagi weh!",
  "Kalah tipis, sakit tebal."
 ],
 "draw": [
  "Dua-dua pandai ke dua-dua hentam?",
  "Settle next round.",
  "Dua otak, satu takhta."
 ]
};
function endResult(v,room=''){
 const me=v.players.find(p=>p.id===v.me),top=Math.max(...v.players.map(p=>p.score));
 if(v.solo)return {kind:'solo',headline:'Practice complete!',subtitle:me.score.toLocaleString()+' pts',celebrate:false};
 const rank=1+v.players.filter(p=>p.score>me.score).length,tied=v.players.filter(p=>p.score===top).length;
 const kind=rank===1?(tied===1?'winner':'draw'):top>0&&(top-me.score)*10<=top?'close':'loser';
 const suffix=rank%100>=11&&rank%100<=13?'th':({1:'st',2:'nd',3:'rd'}[rank%10]||'th');
 const subtitle=kind==='winner'?'You win!':kind==='draw'?'You tied for 1st!':'You finished '+rank+suffix+'!';
 // Stable pseudo-random choice per room/player/match, including refresh and repeat packets.
 let hash=2166136261;for(const c of room+'|'+v.match+'|'+v.me+'|'+kind)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 const messages=endMessages[kind];
 return {kind,headline:messages[(hash>>>0)%messages.length],subtitle,celebrate:kind==='winner'};
}
function validateBank(bank){
 const ids=new Set(),texts=new Set();
 for(const q of bank){
  const key=q.text?.trim().toLowerCase();
  if(!q.id||ids.has(q.id)||!key||texts.has(key)||!q.category||!['Easy','Medium','Hard'].includes(q.difficulty)||q.type!=='multiple-choice'||typeof q.malaysia!=='boolean'||!q.explanation||!q.source||q.options?.length!==4||new Set(q.options.map(o=>o.id)).size!==4||new Set(q.options.map(o=>o.text.trim().toLowerCase())).size!==4||q.options.filter(o=>o.id===q.correctId).length!==1)throw Error('Invalid question '+q.id);
  ids.add(q.id);texts.add(key);
 }
 return true;
}
return {defaults,phases,clean,settings,eligible,sequence,create,join,start,answer,advance,lobby,view,points,validateBank,endResult};
});

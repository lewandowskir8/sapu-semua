// Tai Ti rules. Cards 0..51: ranks 3..2, suits diamonds, clubs, hearts, spades.
export const ranks=['3','4','5','6','7','8','9','10','J','Q','K','A','2'];
export const suits=['♦','♣','♥','♠'];
export const label=c=>ranks[c>>2]+suits[c%4];
const rank=c=>c>>2;
const cmp=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]??0)-(b[i]??0);if(d)return Math.sign(d)}return 0};
export function classify(cards, triples=false){
 if(!Array.isArray(cards)||new Set(cards).size!==cards.length||cards.some(c=>!Number.isInteger(c)||c<0||c>=52))return null;
 const n=cards.length, sorted=[...cards].sort((a,b)=>b-a), rs=sorted.map(rank), counts=new Map();
 for(const r of rs)counts.set(r,(counts.get(r)||0)+1);
 const groups=[...counts].sort((a,b)=>b[1]-a[1]||b[0]-a[0]);
 if(n===1||((n===2||(n===3&&triples))&&counts.size===1))return {n,name:['','Single','Pair','Triple'][n],key:[sorted[0]]};
 if(n!==5)return null;
 const distinct=[...counts.keys()].sort((a,b)=>a-b);
 // 3-7 through 10-A, then 2-6, then A-5; no J-Q-K-A-2 or other wraps.
 let straight=-1, high=-1;
 if(distinct.length===5){
  if(distinct.every((v,i)=>v===distinct[0]+i)&&distinct[4]<=11){straight=distinct[4];high=distinct[4]}
  else if(distinct.join(',')==='0,1,2,3,12'){straight=12;high=12}
  else if(distinct.join(',')==='0,1,2,11,12'){straight=13;high=12}
 }
 const flush=sorted.every(c=>c%4===sorted[0]%4);
 const topSuit=high<0?0:sorted.find(c=>rank(c)===high)%4;
 if(flush&&straight>=0)return {n,name:'Straight flush',key:[4,straight,topSuit]};
 if(groups[0][1]===4)return {n,name:'Four of a kind',key:[3,groups[0][0]]};
 if(groups[0][1]===3&&groups[1]?.[1]===2)return {n,name:'Full house',key:[2,groups[0][0]]};
 if(flush)return {n,name:'Flush',key:[1,...sorted]};
 if(straight>=0)return {n,name:'Straight',key:[0,straight,topSuit]};
 return null;
}
// Presentation only: retain the exact comparison rules above.
export function displayPlay(cards,triples=false){
 const sorted=[...cards].sort((a,b)=>a-b), combo=classify(cards,triples);
 if(!combo)return {cards:sorted,deciders:[],caption:''};
 if(combo.name==='Straight'||combo.name==='Straight flush'){
  const sequence=combo.key[1]===13?[11,12,0,1,2]:combo.key[1]===12?[12,0,1,2,3]:Array.from({length:5},(_,i)=>combo.key[1]-4+i);
  const ordered=sequence.map(r=>sorted.find(c=>rank(c)===r));
  const decisive=combo.key[1]>=12?12:combo.key[1];
  const card=sorted.find(c=>rank(c)===decisive);
  return {cards:ordered,deciders:[card],caption:'Highest: '+label(card)};
 }
 if(combo.name==='Full house'||combo.name==='Four of a kind'){
  const main=sorted.filter(c=>rank(c)===combo.key[1]);
  return {cards:[...sorted.filter(c=>rank(c)!==combo.key[1]),...main],deciders:main,caption:(main.length===3?'Deciding triple: ':'Deciding four: ')+ranks[combo.key[1]]};
 }
 const highest=sorted.at(-1);
 return {cards:sorted,deciders:[highest],caption:'Highest: '+label(highest)};
}
// Explicit player-requested sorting, never called automatically by game rules.
export function sortHand(cards,mode){
 if(mode==='rank')return [...cards].sort((a,b)=>b-a);
 if(mode==='suit')return [...cards].sort((a,b)=>a%4-b%4||rank(b)-rank(a));
 return [...cards];
}
export function groupHand(cards,chosen,before=null){
 const set=new Set(chosen), group=cards.filter(c=>set.has(c)), rest=cards.filter(c=>!set.has(c));
 if(!group.length)return [...cards];
 const at=before===null?cards.slice(0,cards.indexOf(group[0])).filter(c=>!set.has(c)).length:rest.indexOf(before);
 rest.splice(at<0?rest.length:at,0,...group);
 return rest;
}
export const beats=(a,b)=>!!a&&(!b||(a.n===b.n&&cmp(a.key,b.key)>0));
export function deal(players,triples=false,random=Math.random,noFinishTwos=false){
 if(players.length<3||players.length>4||players.filter(p=>!p.bot).length<1)throw Error('Need 3 to 4 seats and at least one human');
 const deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 const hands=Object.fromEntries(players.map(p=>[p.id,[]])), each=Math.floor(52/players.length);
 for(let i=0;i<each*players.length;i++)hands[players[i%players.length].id].push(deck[i]);
 const extra=deck.slice(each*players.length);
 // If the 3♦ itself is the extra, assign it to a uniformly random seat.
 const starter=players.find(p=>hands[p.id].includes(0))?.id??players[Math.floor(random()*players.length)].id;
 hands[starter].push(...extra);
 return {players:players.map(p=>({...p})),hands,triples,noFinishTwos,blocked:[],phase:'arrange',ready:players.filter(p=>p.bot).map(p=>p.id),turn:starter,opening:true,table:[],leader:null,passes:0,history:[],played:[],winner:null,finishOrder:[],version:0};
}
export function ready(s,id){
 if(s.phase!=='arrange'||!s.players.some(p=>p.id===id)||s.ready.includes(id))return false;
 s.ready.push(id);s.version++;
 if(s.ready.length===s.players.length)s.phase='play';
 return true;
}
// Any all-2 finish is forbidden; five-card combinations remain legal.
export const onlyTwos=cards=>cards.length>0&&cards.every(c=>rank(c)===12);
export const forbiddenFinish=(hand,cards,enabled)=>enabled===true&&cards.length===hand.length&&onlyTwos(cards);
export const strandsTwos=(hand,cards)=>onlyTwos(hand.filter(c=>!cards.includes(c)));
const active=(s,id)=>!!s.hands[id]?.length&&!s.blocked?.includes(id);
export function validate(s,id,cards){
 if(s.phase!=='play'||id!==s.turn||!active(s,id))return 'Not your turn.';
 if(!Array.isArray(cards))return 'Invalid cards.';
 if(cards.length===0)return s.table.length?'':'You need to lead a play.';
 if(cards.some(c=>!s.hands[id].includes(c)))return 'That card is not in your hand.';
 const hand=classify(cards,s.triples);
 if(!hand)return 'Not a valid combination.';
 if(forbiddenFinish(s.hands[id],cards,s.noFinishTwos))return 'Cannot finish with 2s. Play them earlier.';
 if(s.opening&&!cards.includes(0))return 'First play must include 3♦.';
 if(!beats(hand,classify(s.table,s.triples)))return 'Play a stronger combination of the same size.';
 return '';
}
// Find the next seat still holding cards, even when the previous leader finished.
function nextActive(s,id){
 const at=s.players.findIndex(p=>p.id===id);
 for(let i=1;i<=s.players.length;i++){const next=s.players[(at+i)%s.players.length].id;if(active(s,next))return next}
 return null;
}
export function act(s,id,cards){
 const error=validate(s,id,cards);if(error)return error;
 s.finishOrder??=[];s.blocked??=[];
 if(!cards.length){
  s.passes++;s.history.push({id,cards:[]});
  const activeCount=s.players.filter(p=>active(s,p.id)).length;
  const leaderActive=active(s,s.leader);
  // A finished leader is not a contender. All remaining players must pass
  // before the trick resets, then the next active seat leads.
  if(s.passes>=activeCount-(leaderActive?1:0)){
   s.turn=leaderActive?s.leader:nextActive(s,s.leader);s.table=[];s.passes=0;s.leader=null;
  }else s.turn=nextActive(s,id);
 }else{
  s.hands[id]=s.hands[id].filter(c=>!cards.includes(c));s.table=[...cards];s.played.push(...cards);
  s.history.push({id,cards:[...cards]});s.opening=false;s.leader=id;s.passes=0;
  if(!s.hands[id].length){
   s.finishOrder.push(id);s.winner=s.finishOrder[0];
  }else if(s.noFinishTwos&&onlyTwos(s.hands[id])){
   // No legal way to empty this hand. Reserve bottom places in elimination order.
   s.blocked.push(id);
  }
  const remaining=s.players.filter(p=>active(s,p.id));
  if(remaining.length<=1){
   s.finishOrder.push(...remaining.map(p=>p.id),...[...s.blocked].reverse());
   s.winner=s.finishOrder[0];s.phase='end';s.turn=null;
  }else s.turn=nextActive(s,id);
 }
 s.version++;return '';
}
function* choose(a,n,start=0,prefix=[]){
 if(!n){yield prefix;return}
 for(let i=start;i<=a.length-n;i++)yield* choose(a,n-1,i+1,[...prefix,a[i]]);
}
export function botMove(hand,table,opening,triples,noFinishTwos=false){
 // Uses only its own hand and public table. No opponent hand, deal order or future cards.
 const target=classify(table,triples), sizes=target?[target.n]:[5,...(triples?[3]:[]),2,1];
 for(const n of sizes){
  let best=null,bestClass=null;
  for(const cards of choose(hand,n)){
   if(opening&&!cards.includes(0))continue;
   const c=classify(cards,triples);
   if(!beats(c,target)||forbiddenFinish(hand,cards,noFinishTwos)||noFinishTwos&&strandsTwos(hand,cards))continue;
   if(!best||cmp(c.key,bestClass.key)<0){best=cards;bestClass=c}
  }
  if(best)return best;
 }
 return [];
}
export function view(s,id){
 return {players:s.players.map(p=>({...p,count:s.hands[p.id].length})),hand:[...s.hands[id]],phase:s.phase,triples:s.triples,noFinishTwos:!!s.noFinishTwos,blocked:[...(s.blocked??[])],ready:[...s.ready],turn:s.turn,opening:s.opening,table:[...s.table],leader:s.leader,passes:s.passes,winner:s.winner,finishOrder:[...(s.finishOrder??(s.winner?[s.winner]:[]))],version:s.version,history:s.phase==='end'?s.history:s.history.slice(-8)};
}

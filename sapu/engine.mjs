import {shuffle} from '../shared/random.mjs?v=2027010214'
// ===== Rules engine. The host runs it; everyone else only sends moves. =====
const REG={
 kl:{n:'Kuala Lumpur',sh:'KL',c:'#d92f4b',size:4,fee:[1,2,4,7]},
 pg:{n:'Penang',c:'#c75c14',size:3,fee:[1,3,5]},
 kn:{n:'Kelantan',c:'#a8324f',size:3,fee:[1,3,5]},
 pk:{n:'Perak',c:'#8a6a3d',size:3,fee:[1,2,5]},
 is:{n:'Islands',c:'#0b7ba0',size:3,fee:[1,3,6]},
 sb:{n:'Sabah',c:'#4a63c9',size:3,fee:[1,3,6]},
 sw:{n:'Sarawak',c:'#7b4bb0',size:2,fee:[2,4]},
 hl:{n:'Highlands',c:'#2f8044',size:2,fee:[2,4]}
};
const PLACE={
 klcc:['kl','Twin Towers',4],kltower:['kl','KL Tower',3],batu:['kl','Batu Caves',3],merdeka:['kl','Dataran Merdeka',3],
 george:['pg','George Town',3],bridge:['pg','Penang Bridge',2],hill:['pg','Penang Hill',2],
 kb:['kn','Rantau Panjang',3],pcb:['kn','PCB',2],machang:['kn','Machang',2],
 kellie:['pk','Gua Tempurung',2],ipoh:['pk','Ipoh Old Town',2],taiping:['pk','Taiping Lake',2],
 sky:['is','Langkawi',4],turtle:['is','Perhentian',3],tioman:['is','Tioman',3],
 kinabalu:['sb','Mount Kinabalu',4],sipadan:['sb','Sipadan',3],sepilok:['sb','Sepilok',3],
 mulu:['sw','Mulu Caves',3],kuching:['sw','Kuching',2],
 cameron:['hl','Cameron Highlands',3],genting:['hl','Genting',3]
};
const ACT={
 toll:['Tol!',1,0,'Every rival pays the toll for one of your regions.'], // the old kind: no longer in the deck, kept so saved games still run
 tpgpk:['Tol!',1,2,'Every rival pays your toll for Penang or Perak.'],
 tsbsw:['Tol!',1,2,'Every rival pays your toll for Sabah or Sarawak.'],
 tklhl:['Tol!',1,2,'Every rival pays your toll for Kuala Lumpur or Highlands.'],
 tknis:['Tol!',1,2,'Every rival pays your toll for Kelantan or Islands.'],
 tone:['Tol Kau!',2,3,'Pick one rival. They pay the toll for your best region.'],
 saman:['Saman',3,3,'Fine one rival RM5.'],
 sapu:['Sapu Semua!',5,2,'Take a whole finished region from a rival.'],
 teh:['Teh Tarik',1,10,'Draw 2 cards.'],
 rempit:['Rompak',3,4,'Steal one place. Finished regions are safe.'],
 bawang:['Makcik Bawang',3,3,"See a rival's hand. Take one card."],
 swap:['Kelentong',3,3,'Make a rival trade: you take one of their places and give them one of yours. Finished regions are safe.'],
 monyet:['Monyet',2,3,"Take the biggest card in a rival's bank."],
 gajah:['Gajah',4,3,"Break a rival's finished region. Remove one main card. Spares stay separate. Any Pasar Malam closes."],
 pasar:['Pasar Malam',3,3,'+RM3 toll on a finished region.'],
 raya:['Duit Raya',2,3,'Every rival gives you RM2.'],
 mall:['Mall Besar',4,2,'+RM4 toll on a finished region that has a Pasar Malam.'],
 ganda:['Tol Berganda',1,2,'Double your next toll this turn. Play it before the toll card.'],
 taknak:['Tak Nak!',4,4,'Cancel an action against you, or cancel a Tak Nak!']
};
// two-region Wildcards: each counts for either of its regions
const DUO={pgpk:['pg','pk'],sbsw:['sb','sw'],klhl:['kl','hl'],knis:['kn','is']};
// which regions each toll card may charge for. null: any region
const TOLL={toll:null,tpgpk:DUO.pgpk,tsbsw:DUO.sbsw,tklhl:DUO.klhl,tknis:DUO.knis,tone:null};
const EVENT={
 cerah:['Clear skies','No special rule this round.'],
 cuti:['School holidays','Tolls are RM2 higher this round.'],
 banjir:['Flash flood','Roads closed. No Tol! cards this round.'],
 durian:['Durian season','Draw 3 cards at the start of your turn.'],
 jem:['Massive jam','Nobody gets through. No Rompak or Kelentong this round.'],
 gaji:['Payday','Everyone has cash. Saman collects RM2 more this round.']
};
const MOVES=3,HAND=7,LAST=20;
function makeDeck(){ // always the same cards
 let n=0;const d=[],add=(o,q)=>{while(q--)d.push({id:'c'+n++,...o})};
 for(const k in PLACE)add({t:'place',k,r:PLACE[k][0],v:PLACE[k][2]},1);
 add({t:'wild',k:'wild',v:2},2);for(const k in DUO)add({t:'wild',k,v:2},2);
 for(const [v,q] of [[1,5],[2,5],[3,4],[5,3],[10,1]])add({t:'cash',k:'cash',v},q);
 for(const k in ACT)add({t:'act',k,v:ACT[k][1]},ACT[k][2]);
 return shuffle(d);
}
const cardName=c=>c.t=='place'?PLACE[c.k][1]:c.t=='wild'?'Wildcard':c.t=='cash'?'RM'+c.v:ACT[c.k][0];
const tollRegs=(s,p,k)=>(TOLL[k]||Object.keys(REG)).filter(r=>tollCount(p,r)>0).sort((a,b)=>feeOf(s,p,b)-feeOf(s,p,a)); // regions this card can charge for now, dearest first
const mainSet=(p,r)=>p.reg[r].filter(c=>!c.sp),anchored=(p,r)=>p.reg[r].some(c=>!c.sp&&c.t=='place');
const tollCount=(p,r)=>Math.min(mainSet(p,r).length,REG[r].size);
const activeCount=(p,r)=>anchored(p,r)?tollCount(p,r):0;
const full=(p,r)=>activeCount(p,r)===REG[r].size;
const laid=(p,r)=>[...mainSet(p,r),...p.reg[r].filter(c=>c.sp)];
const fits=c=>DUO[c.k]||Object.keys(REG),room=(p,c)=>fits(c).filter(r=>anchored(p,r)&&!full(p,r));
const wildFor=(p,c)=>{const a=room(p,c);return a.length?a:fits(c).filter(r=>anchored(p,r))};
const playableWildRegs=(p,c)=>[...wildFor(p,c),...fits(c).filter(r=>!anchored(p,r))];
function insertPlace(p,r,c){
 const a=p.reg[r],size=REG[r].size;
 if(!anchored(p,r)&&c.t=='place'&&mainSet(p,r).length>=size){
  const i=a.findIndex(x=>!x.sp);a[i]={...a[i],sp:true}
 }
 a.push({...c,sp:mainSet(p,r).length>=size})
}
const canRepair=(p,r,c)=>c.sp&&!full(p,r)&&(c.t=='place'||anchored(p,r));
const stars=p=>Object.keys(REG).reduce((s,r)=>s+(full(p,r)?REG[r].size:0),0);
// win target chosen by the host: a number of stars, or a number of finished regions
const RULE={k:'regions',n:3,ev:false},LIMIT={stars:[4,12],regions:[2,4]};
const okRule=r=>{const k=r&&Object.hasOwn(LIMIT,r.k)?r.k:RULE.k,n=r&&Number.isInteger(r.n)?r.n:k==='stars'?8:3;return{k,n:Math.min(LIMIT[k][1],Math.max(LIMIT[k][0],n)),ev:!!(r&&r.ev)}};
const ruleTxt=r=>r.n+(r.k=='stars'?' stars':' finished regions');
const score=(s,p)=>(s.rule||RULE).k=='regions'?Object.keys(REG).filter(r=>full(p,r)).length:stars(p);
const sum=a=>a.reduce((s,c)=>s+c.v,0);
const feeOf=(s,p,r)=>{const n=tollCount(p,r);return n?REG[r].fee[n-1]+(full(p,r)?(p.mkt[r]?3:0)+(p.mkt[r+'+']?4:0):0)+(s.event=='cuti'?2:0):0};
const dueOf=(s,p,r)=>feeOf(s,p,r)*(s.dbl||1); // what the next toll card charges, after any Tol Berganda
const assets=p=>[...p.bank,...Object.values(p.reg).flat()];
const P_=(s,id)=>s.players.find(p=>p.id==id);
const cur=s=>s.players[s.turn];
function newGame(list,rule){
 const s={rule:okRule(rule),players:list.map(p=>({id:p.id,name:p.name,ava:p.ava,bot:!!p.bot,off:!!p.off,hand:[],bank:[],mkt:{},reg:Object.fromEntries(Object.keys(REG).map(r=>[r,[]]))})),
  deck:null,disc:[],turn:Math.random()*list.length|0,first:0,round:1,event:'cerah',left:0,evd:shuffle(Object.keys(EVENT).filter(k=>k!='cerah')),pend:null,log:[],seq:0,win:null};
 s.deck=makeDeck();s.first=s.turn;for(const p of s.players)draw(s,p,5); // everyone gets the same opening hand
 s.summary=Object.fromEntries(s.players.map(p=>[p.id,{got:0,paid:0,tolls:0,stolen:0,lost:0,blocked:0,sets:0,tea:0,broken:0,rivals:{}}]));
 s.series={};s.un=[];s.tn=0;s.us=0;
 s.left=MOVES;if(s.players.length>2)draw(s,cur(s),1); // going first is an edge: no draw in 1v1, one card instead of two in a bigger game
 return s;
}
function refill(s){ // the draw pile is empty: shuffle the whole used pile back in
 if(s.deck.length||!s.disc.length)return;s.deck=shuffle(s.disc);s.disc=[];say(s,null,'Draw pile empty. '+s.deck.length+' used cards shuffled back in.','mix')}
function draw(s,p,n){while(n--){refill(s);if(!s.deck.length)return;p.hand.push(s.deck.pop());refill(s)}}
function say(s,p,txt,k){s.log.push({n:++s.seq,p:p&&p.id,txt,k});if(s.log.length>40)s.log.shift()}
function startTurn(s){
 const p=cur(s);s.left=MOVES;
 draw(s,p,p.hand.length?(s.event=='durian'?3:2):5);
}
function nextEvent(s){ // conditions are a small shuffled deck too: each comes up once before any repeats
 if(!s.evd||!s.evd.length){s.evd=shuffle(Object.keys(EVENT));if(s.evd[s.evd.length-1]==s.event)s.evd.unshift(s.evd.pop())}
 return s.evd.pop();
}
function nextTurn(s){
 s.tn=(s.tn|0)+1;s.dbl=1;
 s.turn=(s.turn+1)%s.players.length;
 if(s.turn==s.first){
  s.round++;
  if(s.round>LAST){s.round=LAST;s.sunset=true;const b=[...s.players].sort((a,b)=>score(s,b)-score(s,a)||stars(b)-stars(a)||sum(assets(b))-sum(assets(a)))[0];s.win=b.id;say(s,b,'is ahead at sunset and wins');return}
  if(s.rule.ev){s.event=nextEvent(s);
  say(s,null,EVENT[s.event][0]+'. '+EVENT[s.event][1],'event')}
 }
 startTurn(s);
}
function tidy(s){
 if(!s.win)refill(s);
 for(const p of s.players)for(const r in p.mkt){const q=r.replace('+','');if(!full(p,q)){s.disc.push(p.mkt[r]);delete p.mkt[r];say(s,p,'loses the '+(q==r?'Pasar Malam':'Mall Besar')+' in '+REG[q].n)}} // a Mall Besar is kept under its region key with a +
 if(!s.win)for(const p of [cur(s),...s.players])if(score(s,p)>=(s.rule||RULE).n){s.win=p.id;s.pend=null;say(s,p,'wins with '+ruleTxt({k:(s.rule||RULE).k,n:score(s,p)}));break}
 if(s.pend&&!Object.keys(s.pend.w).length)s.pend=null;
}
const pull=(a,id)=>{const i=a.findIndex(c=>c.id==id);return i<0?null:a.splice(i,1)[0]};
const pullReg=(p,id)=>{for(const r in p.reg){const c=pull(p.reg[r],id);if(c)return c}return null};
const whereReg=(p,id)=>Object.keys(p.reg).find(r=>p.reg[r].some(c=>c.id==id));
// where a place or Wildcard lands on a new owner's table. A Wildcard goes to the region closest to finished; moving it later is free on the owner's turn
const wildLast=l=>[...l].sort((a,b)=>(a.t=="wild")-(b.t=="wild"));
const landReg=(p,c)=>c.t=='place'?c.r:[...wildFor(p,c)].sort((a,b)=>(REG[a].size-activeCount(p,a))-(REG[b].size-activeCount(p,b))||REG[b].size-REG[a].size)[0]||fits(c).find(r=>p.reg[r].length)||fits(c)[0];
const gain=(p,c)=>c.t=='place'||c.t=='wild'?insertPlace(p,landReg(p,c),c):p.bank.push(c);
function sweep(from,to,r){
 const set=mainSet(from,r);from.reg[r]=from.reg[r].filter(c=>c.sp);
 to.reg[r]=[...set,...to.reg[r].map(c=>({...c,sp:true}))];return set
}
function legal(s,me,c){ // can this action card be played at all right now?
 const o=s.players.filter(p=>p.id!=me.id),loose=p=>Object.keys(REG).some(r=>p.reg[r].length&&!full(p,r));
 switch(c.k){
  case'toll':case'tpgpk':case'tsbsw':case'tklhl':case'tknis':case'tone':return s.event!='banjir'&&tollRegs(s,me,c.k).length>0;
  case'rempit':return s.event!='jem'&&o.some(loose);case'swap':return s.event!='jem'&&o.some(loose)&&loose(me);
  case'bawang':return o.some(p=>p.hand?p.hand.length:p.hc);case'monyet':return o.some(p=>p.bank.length);
  case'gajah':return o.some(p=>Object.keys(REG).some(r=>full(p,r)));
  case'sapu':return o.some(p=>Object.keys(REG).some(r=>full(p,r)&&!full(me,r)));
  case'pasar':return Object.keys(REG).some(r=>full(me,r)&&!me.mkt[r]);case'mall':return Object.keys(REG).some(r=>full(me,r)&&me.mkt[r]&&!me.mkt[r+'+']);
  case'raya':return o.some(p=>assets(p).length);
  case'ganda':return s.event!='banjir'&&s.left>1&&!!me.hand&&me.hand.some(x=>x.k in TOLL&&tollRegs(s,me,x.k).length>0);
  case'taknak':return false}
 return true;
}
// rewind: every move is written down as the cards that moved, from where to where, so the last lap of turns can be undone one by one
const where=s=>{const m=new Map(),put=(l,a,r)=>l.forEach(c=>m.set(c.id,[c,a,r]));put(s.deck,'d');put(s.disc,'u');
 for(const p of s.players){put(p.hand,'h'+p.id);put(p.bank,'b'+p.id);for(const r in p.reg)put(p.reg[r],'r'+p.id,r);for(const r in p.mkt)put([p.mkt[r]],'m'+p.id,r)}return m};
function act(s,pid,a){
 const A=where(s),{turn,left,round,event}=s,tn=s.tn|0,pending=s.pend,need=pending?.w[pid]?.need,from=pending?.w[pid]?.from,er=act1(s,pid,a);if(er)return er;
 // Update the host ledger only after a move has been accepted.
 if(s.summary){
  const r=s.summary[pid];
  if(a.t=='play'&&A.get(a.id)?.[0].k=='teh')r.tea++;
  if(a.t=='reply'&&need){
   const target=s.summary[pending.src],k=pending.k;
   if(need=='counter'){if(a.nope)s.summary[from].blocked--}
   else if(a.nope)r.blocked++;
   else if(need=='pay'){
    const amount=sum(assets(P_(s,pending.src)).filter(c=>A.get(c.id)?.[1]?.slice(1)==pid));
    r.paid+=amount;target.got+=amount;if(k in TOLL)target.tolls+=amount
   }else if(need=='ok'){
    if(k=='gajah')target.broken++;
    if(k=='sapu')target.sets++;
    if(['monyet','sapu','rempit'].includes(k)){
     const loot=assets(P_(s,pending.src)).filter(c=>A.get(c.id)?.[1]?.slice(1)==pid).length;
     target.stolen+=loot;r.lost+=loot;target.rivals[pid]=(target.rivals[pid]||0)+loot
    }
   }else if(need=='pick'){
    const victim=pending.d.victim||A.get(a.pick)?.[1]?.slice(1);
    if(s.summary[victim]){r.stolen++;s.summary[victim].lost++;r.rivals[victim]=(r.rivals[victim]||0)+1}
   }
  }
  if(s.win)s.series[s.win]=(s.series[s.win]||0)+1
 }
 const B=where(s),d=[],l=s.log.filter(x=>x.n>(s.us|0)).map(x=>[x.p||0,x.txt]),drew={};s.us=s.seq;
 for(const[id,[c,fr,r0]]of A){const[,to,r]=B.get(id);if(fr==to&&r0==r&&!!c.sp===!!B.get(id)[0].sp)continue;d.push([c,fr,r0||0,to,r||0]);if(fr=='d'&&to[0]=='h')drew[to.slice(1)]=(drew[to.slice(1)]||0)+1}
 const next=(s.tn|0)!=tn,q=cur(s);
 if(a.t=='reply'&&need=='discard'&&a.discard){const k=d.filter(m=>m[1]=='h'+pid&&m[3]=='u').length;if(k)l.unshift([pid,'throws away '+k+' card'+(k>1?'s':'')])}
 if(a.t=='reply'&&need=='pick'&&a.pick){const f=d.find(m=>m[3]=='h'+pid);if(f)l.unshift([pid,'takes a card from '+P_(s,f[1].slice(1)).name])}
 if(next&&!s.win&&drew[q.id])l.push([q.id,'draws '+drew[q.id]]);
 if(next||d.length||l.length)(s.un=s.un||[]).push({tn,p:pid,turn,left,round,event,l,d});
 s.un=(s.un||[]).filter(x=>x.round>=s.round-1); // previous complete round plus the final round
}
function undo(v,x){ // the table as it was before step x
 const o={...v,turn:x.turn,left:x.left,round:x.round,event:x.event,pend:null,disc:[...v.disc],players:v.players.map(p=>({...p,hand:[...p.hand],bank:[...p.bank],mkt:{...p.mkt},reg:Object.fromEntries(Object.entries(p.reg).map(([r,l])=>[r,[...l]]))}))};
 const pile=(w,r)=>{const p=P_(o,w.slice(1));return w[0]=='u'?o.disc:w[0]=='h'?p.hand:w[0]=='b'?p.bank:p.reg[r]};
 for(const[c,,,to,r]of x.d)if(to=='d')o.deck--;else if(to[0]=='m')delete P_(o,to.slice(1)).mkt[r];else pull(pile(to,r),c.id);
 for(const[c,fr,r]of x.d)if(fr=='d')o.deck++;else if(fr[0]=='m')P_(o,fr.slice(1)).mkt[r]=c;else pile(fr,r).push(c);
 for(const p of o.players)p.hc=p.hand.length;return o}
function act1(s,pid,a){ // returns an error string, or nothing when the move is done
 const p=P_(s,pid);if(!p||s.win||!a)return'Not now';
 if(a.t=='reply')return reply(s,p,a);
 if(s.pend)return'Waiting for a reply';
 if(cur(s)!==p)return'Not your turn';
 if(a.t=='end'){
  if(p.hand.length>HAND)s.pend={src:pid,k:'discard',w:{[pid]:{need:'discard',n:p.hand.length-HAND}}};else nextTurn(s);
  return;
 }
 if(a.t=='repair'){
  const r=whereReg(p,a.id),c=r&&p.reg[r].find(c=>c.id===a.id);
  if(!c||!canRepair(p,r,c)||s.left<1)return'Cannot use this spare';
  insertPlace(p,r,pullReg(p,c.id));s.left--;say(s,p,'uses a spare in '+REG[r].n);tidy(s);return
 }
 if(a.t=='move'){
  const from=whereReg(p,a.id);if(!from||!REG[a.r]||from==a.r)return'Cannot move that';
  if(p.reg[from].find(c=>c.id==a.id).t!='wild')return'Only wildcards move';
  if(!fits(p.reg[from].find(c=>c.id==a.id)).includes(a.r))return'Not one of its regions';
  if(!anchored(p,a.r)||full(p,a.r))return'Choose a matching real place with space';
  const c=pull(p.reg[from],a.id);insertPlace(p,a.r,c);say(s,p,'moves a Wildcard to '+REG[a.r].n,c.k);tidy(s);return;
 }
 if(s.left<1)return'No moves left';
 const c=p.hand.find(c=>c.id==a.id);if(!c)return'Card not found';
 if(a.t=='bank'){if(c.t=='place'||c.t=='wild')return'Places cannot be banked';p.bank.push(pull(p.hand,c.id));s.left--;say(s,p,'banks RM'+c.v,'cash');return}
 if(a.t=='place'){
  const r=c.t=='wild'?a.r:c.r;if(!['place','wild'].includes(c.t)||!Object.hasOwn(REG,r))return'Cannot place that';
  const spare=mainSet(p,r).length>=REG[r].size;if(c.t=='wild'&&!playableWildRegs(p,c).includes(r))return fits(c).includes(r)?'Region is full':'Not one of its regions';
  insertPlace(p,r,pull(p.hand,c.id));s.left--;say(s,p,(c.t=='wild'?(spare?'keeps a spare Wildcard in ':'plays a Wildcard in '):(spare?'keeps a spare ':'visits ')+cardName(c)+', ')+REG[r].n,c.k);tidy(s);return;
 }
 if(a.t!='play'||c.t!='act')return'Cannot play that';
 if(!legal(s,p,c))return'No valid target';
 const to=P_(s,a.to),others=s.players.filter(o=>o!==p),k=c.k;let w={},d={};
 if(['tone','saman','rempit','swap','bawang','monyet','gajah','sapu'].includes(k)&&(!to||to===p))return'Pick a rival';
 if(k=='tone'){const r=tollRegs(s,p,k)[0],f=dueOf(s,p,r);w[to.id]={need:'pay',due:f};d.txt='makes '+to.name+' pay RM'+f+' Tol! for '+REG[r].n}
 else if(k in TOLL){if(!tollRegs(s,p,k).includes(a.r))return'Pick a region';const f=dueOf(s,p,a.r);others.forEach(o=>w[o.id]={need:'pay',due:f});d.txt='collects RM'+f+' Tol! for '+REG[a.r].n}
 const xtra=s.event=='gaji'?2:0;
 if(k=='saman'){w[to.id]={need:'pay',due:5+xtra};d.txt='gives '+to.name+' a saman of RM'+(5+xtra)}
 if(k=='rempit'||k=='swap'||k=='gajah'){
  const r=whereReg(to,a.card);if(!r)return'Pick a place';
  if(k=='gajah'&&to.reg[r].find(x=>x.id==a.card).sp)return'Choose a main set card';if((k=='gajah')!=full(to,r))return k=='gajah'?'Region is not finished':'Finished regions are safe';
  d.card=a.card;const nm=cardName(to.reg[r].find(x=>x.id==a.card));
  if(k=='swap'){const m=whereReg(p,a.mine);if(!m||full(p,m))return'Pick one of your places';d.mine=a.mine;d.give=cardName(p.reg[m].find(x=>x.id==a.mine))}
  d.txt=k=='rempit'?'tries to rompak '+to.name+"'s "+nm:k=='swap'?'tries to kelentong '+to.name+': takes '+nm+', gives '+d.give:'sends Gajah to '+to.name+"'s "+REG[r].n;
 }
 if(k=='sapu'){const r=whereReg(to,a.card);if(!r||!full(to,r))return'Pick a finished region';if(full(p,r))return'You already finished that region';d.r=r;d.txt='tries to sapu semua '+to.name+"'s "+REG[r].n}
 if(k=='bawang'){if(!to.hand.length)return'Their hand is empty';d.txt='sends Makcik Bawang to '+to.name}
 if(k=='monyet'){if(!to.bank.length)return'Their bank is empty';d.txt='sends Monyet to '+to.name}
 if(['rempit','swap','bawang','monyet','gajah','sapu'].includes(k))w[to.id]={need:'ok'};
 if(k=='pasar'){if(!Object.hasOwn(REG,a.r)||!full(p,a.r)||p.mkt[a.r])return'Pick a finished region';d.txt='opens a Pasar Malam in '+REG[a.r].n}
 if(k=='mall'){if(!Object.hasOwn(REG,a.r)||!full(p,a.r)||!p.mkt[a.r]||p.mkt[a.r+'+'])return'Pick a region with a Pasar Malam';d.txt='builds a Mall Besar in '+REG[a.r].n}
 if(k=='raya'){others.filter(o=>assets(o).length).forEach(o=>w[o.id]={need:'pay',due:2});d.txt='asks everyone for RM2 Duit Raya'}
 if(k=='ganda'){s.dbl=(s.dbl||1)*2;d.txt='doubles the next toll'}
 if(k in TOLL)s.dbl=1;
 if(k=='teh')d.txt='orders teh tarik and draws 2';
 pull(p.hand,c.id);s.left--;if(k=='pasar')p.mkt[a.r]=c;else if(k=='mall')p.mkt[a.r+'+']=c;else s.disc.push(c);
 say(s,p,d.txt,k);if(k=='teh')draw(s,p,2);
 if(Object.keys(w).length){
  s.pend={src:pid,k,d,w}; // everyone hit is asked, with or without a Tak Nak!, so a pause never gives the card away
 }
 tidy(s);
}
// Previews can move cards between lists, but must leave the live table intact.
function previewBoard(player) {
  const reg = {};
  for (const r in player.reg) reg[r] = [...player.reg[r]];
  return { ...player, reg, bank: [...player.bank] };
}

function stake(s, o) {
  const { k, d, src } = s.pend,
    p = P_(s, src),
    a = previewBoard(p),
    b = previewBoard(o),
    rows = [],
    lose = [],
    get = [],
    row = (r, who) => {
      if (!rows.some((q) => q.r == r && q.who == who.id)) rows.push({ r, who: who.id });
    },
    move = (x, to, who) => {
      const r = landReg(to, x);
      insertPlace(to, r, x);
      row(r, who);
    };
  if (k == 'rempit' || k == 'swap' || k == 'gajah') {
    const r = whereReg(b, d.card),
      x = pullReg(b, d.card);
    lose.push(x);
    row(r, o);
    if (k == 'rempit') move(x, a, p);
    if (k == 'swap') {
      const m = whereReg(a, d.mine),
        y = pullReg(a, d.mine);
      get.push(y);
      row(m, p);
      move(x, a, p);
      move(y, b, o);
    }
  }
  if (k == 'sapu') {
    lose.push(...sweep(b, a, d.r));
    row(d.r, o);
    row(d.r, p);
  }
  return {
    lose,
    get,
    rows: rows.map(({ r, who }) => {
      const [x, y] = who == src ? [p, a] : [o, b];
      return {
        r,
        who,
        was: tollCount(x, r),
        now: tollCount(y, r),
        size: REG[r].size,
        done: full(y, r) && !full(x, r),
        broke: full(x, r) && !full(y, r),
      };
    }),
    them: [score(s, p), score(s, a)],
    me: [score(s, o), score(s, b)],
  };
}
function settle(s,o){ // the target did not cancel
 const {k,d,src,w}=s.pend,p=P_(s,src);delete w[o.id];
 if(k=='rempit'){const x=pullReg(o,d.card);gain(p,x);say(s,p,'gets '+cardName(x)+' from '+o.name)}
 if(k=='swap'){const x=pullReg(o,d.card),y=pullReg(p,d.mine);gain(p,x);gain(o,y);say(s,p,'gets '+cardName(x)+' and '+o.name+' gets '+cardName(y))}
 if(k=='gajah'){const x=pullReg(o,d.card);s.disc.push(x);say(s,o,'loses '+cardName(x))}
 if(k=='sapu'){ // the region and its night market move over
  sweep(o,p,d.r);for(const r of [d.r,d.r+'+'])if(o.mkt[r]){p.mkt[r]=o.mkt[r];delete o.mkt[r]}
  say(s,p,'takes the completed set of '+REG[d.r].n+' from '+o.name)}
 if(k=='monyet'){const b=[...o.bank].sort((a,b)=>b.v-a.v)[0];p.bank.push(pull(o.bank,b.id));say(s,p,'gets RM'+b.v+' from '+o.name,'cash')}
 if(k=='bawang')w[src]={need:'pick',from:o.id};
}
// someone said Tak Nak!: the attacker may cancel that with their own, one answer at a time. They are always asked, so a pause gives nothing away
function askBack(s){const{src,q,w}=s.pend;if(q&&q.length&&!w[src])w[src]={need:'counter',from:q[0].t}}
function reply(s,p,a){
 const w=s.pend&&s.pend.w[p.id];if(!w)return'Nothing to answer';
 if(w.need=='counter'){
  const c=a.nope&&p.hand.find(c=>c.k=='taknak');if(a.nope&&!c)return'No Tak Nak! card';
  const x=s.pend.q.shift();delete s.pend.w[p.id];
  if(c){s.disc.push(pull(p.hand,c.id));s.pend.w[x.t]=x.w;say(s,p,'says Tak Nak! right back to '+P_(s,x.t).name,'taknak')}
  askBack(s);
 }else if(a.nope){
  if(!['pay','ok'].includes(w.need))return'Cannot cancel that';
  const c=p.hand.find(c=>c.k=='taknak');if(!c)return'No Tak Nak! card';
  s.disc.push(pull(p.hand,c.id));delete s.pend.w[p.id];say(s,p,'says Tak Nak!','taknak');
  (s.pend.q=s.pend.q||[]).push({t:p.id,w});askBack(s);
 }else if(w.need=='pay'){
  const ids=[...new Set(Array.isArray(a.pay)?a.pay:[])],all=assets(p),pay=all.filter(c=>ids.includes(c.id));
  if(sum(pay)<w.due&&pay.length<all.length)return'Not enough yet';
  const to=P_(s,s.pend.src);for(const c of wildLast(pay))gain(to,pull(p.bank,c.id)||pullReg(p,c.id));
  delete s.pend.w[p.id];pay.length?say(s,p,'pays '+to.name+' RM'+sum(pay),'cash'):say(s,p,'is pokai and pays nothing');
 }else if(w.need=='ok')settle(s,p);
 else if(w.need=='pick'){const c=pull(P_(s,w.from).hand,a.pick);if(!c)return'Pick a card';p.hand.push(c);delete s.pend.w[p.id]}
 else if(w.need=='discard'){
  const ids=[...new Set(Array.isArray(a.discard)?a.discard:[])];if(ids.length!=w.n||!ids.every(id=>p.hand.some(c=>c.id===id)))return'Pick '+w.n;
  ids.forEach(id=>s.disc.push(pull(p.hand,id)));s.pend=null;nextTurn(s);
 }
 tidy(s);
}
function viewFor(s,pid){ // hides what this player must not see
 const w=s.pend&&s.pend.w[pid],peek=w&&w.need=='pick'?w.from:0;
 return{you:pid,...(s.win&&s.summary?{summary:s.summary,series:s.series,sunset:!!s.sunset}:{}),rule:okRule(s.rule),turn:s.turn,round:s.round,event:s.event,left:s.left,dbl:s.dbl||1,log:s.log,win:s.win,deck:s.deck.length,disc:s.win?s.disc:s.disc.map(({t,k,r,v})=>({t,k,r,v})),un:s.win?s.un:0,pend:s.pend,
  players:s.players.map(p=>({...p,hc:p.hand.length,hand:p.id==pid||p.id==peek||s.win?p.hand:null}))};
}
function suggestPay(p,due){ // cheapest sensible payment: bank first, then spares, then loose places
 const cost=c=>{const r=whereReg(p,c.id);return r?(!anchored(p,r)&&c.t=='wild'?10:c.sp?c.t=='wild'?90:20:full(p,r)?200:100)+c.v:c.v},pay=[];
 for(const c of assets(p).sort((a,b)=>cost(a)-cost(b))){if(sum(pay)>=due)break;pay.push(c)}
 for(const c of [...pay].sort((a,b)=>cost(b)-cost(a)))if(sum(pay)-c.v>=due)pull(pay,c.id);
 return pay.map(c=>c.id);
}
function timeUp(s,ids){ // the clock ran out: play the default answer, or lose one move. The turn only ends when no moves are left
 for(const id of ids){const p=P_(s,id),w=s.pend&&s.pend.w[id];
  if(w){const n=w.need;say(s,p,'ran out of time');act(s,id,n=='pay'?{t:'reply',pay:suggestPay(p,w.due)}:n=='ok'||n=='counter'?{t:'reply',ok:1}:bot(s,id))}
  else if(!s.pend&&!s.win&&cur(s)===p){if(s.left>0){s.left--;say(s,p,'ran out of time and loses a move')}if(s.left>0)continue;act(s,id,{t:'end'});if(s.pend&&s.pend.w[id])act(s,id,bot(s,id))}}
}
function bot(s,pid){ // one move for a computer player
 const p=P_(s,pid),w=s.pend&&s.pend.w[pid],R={t:'reply'},need=r=>REG[r].size-activeCount(p,r);
 if(w){
  const no=p.hand.some(c=>c.k=='taknak');
  if(w.need=='pay')return no&&(w.due>=4||sum(p.bank)<w.due)?{...R,nope:1}:{...R,pay:suggestPay(p,w.due)};
  if(w.need=='counter'){const k=s.pend.k,x=s.pend.q[0].w;return no&&(['sapu','rempit','swap','gajah'].includes(k)||x.due>=5)?{...R,nope:1}:{...R,ok:1}}
  if(w.need=='ok')return no?{...R,nope:1}:{...R,ok:1};
  const worth=c=>c.t=='wild'?(c.k=='wild'?9:room(p,c).length?7:1):c.t=='place'?(need(c.r)<1?0:5+4/need(c.r)):c.k=='taknak'?8:c.v;
  if(w.need=='pick')return{...R,pick:[...P_(s,w.from).hand].sort((a,b)=>worth(b)-worth(a))[0].id};
  return{...R,discard:[...p.hand].sort((a,b)=>worth(a)-worth(b)).slice(0,w.n).map(c=>c.id)};
 }
 if(s.left<1)return{t:'end'};
 const h=p.hand,f=k=>h.find(c=>c.k==k&&legal(s,p,c)),o=s.players.filter(x=>x!==p).sort((a,b)=>stars(b)-stars(a)||sum(assets(b))-sum(assets(a)));
 let c;
 for(const r in REG){const spare=p.reg[r].find(c=>canRepair(p,r,c));if(spare)return{t:'repair',id:spare.id}}
 const pl=h.filter(c=>c.t=='place'&&need(c.r)>0).sort((a,b)=>need(a.r)-need(b.r))[0];
 if(pl)return{t:'place',id:pl.id};
 const best=c=>room(p,c).sort((a,b)=>need(a)-need(b)||REG[b].size-REG[a].size)[0];
 for(const r in REG)for(const c of p.reg[r])if(c.t=='wild'&&c.sp){
  const target=best(c);
  if(target)return{t:'move',id:c.id,r:target}
 }
 for(const c of h.filter(c=>c.t=='wild').sort((a,b)=>(a.k=='wild')-(b.k=='wild'))){
  const target=best(c);
  if(target)return{t:'place',id:c.id,r:target}
 }
 if(c=f('pasar'))return{t:'play',id:c.id,r:Object.keys(REG).find(r=>full(p,r)&&!p.mkt[r])};
 if(c=f('mall'))return{t:'play',id:c.id,r:Object.keys(REG).find(r=>full(p,r)&&p.mkt[r]&&!p.mkt[r+'+'])};
 if(c=f('sapu')){const L=[];for(const x of o)for(const r in REG)if(full(x,r)&&!full(p,r))L.push([x,r,REG[r].size]);L.sort((a,b)=>b[2]-a[2]);return{t:'play',id:c.id,to:L[0][0].id,card:L[0][0].reg[L[0][1]][0].id}}
 if(c=f('gajah')){const t=o.find(x=>stars(x)>1),r=Object.keys(REG).find(r=>full(t,r));return{t:'play',id:c.id,to:t.id,card:mainSet(t,r)[0].id}}
 if((c=f('teh'))&&h.length<8)return{t:'play',id:c.id};
 const loot=[];for(const x of o)for(const r in REG)if(!full(x,r))for(const q of x.reg[r])if(q.t=='place'&&need(r)>0)loot.push({x,q,n:need(r)});
 loot.sort((a,b)=>a.n-b.n);
 if(loot[0]){
  if(c=f('rempit'))return{t:'play',id:c.id,to:loot[0].x.id,card:loot[0].q.id};
  const r=Object.keys(REG).filter(r=>r!=loot[0].q.r&&p.reg[r].length&&!full(p,r)).sort((a,b)=>need(b)-need(a))[0];
  if((c=f('swap'))&&r&&loot[0].n<need(r))return{t:'play',id:c.id,to:loot[0].x.id,card:loot[0].q.id,mine:p.reg[r][0].id};
 }
 if(c=f('bawang'))return{t:'play',id:c.id,to:o.find(x=>x.hand.length).id};
 if(c=f('monyet'))return{t:'play',id:c.id,to:[...o].sort((a,b)=>Math.max(0,...b.bank.map(q=>q.v))-Math.max(0,...a.bank.map(q=>q.v)))[0].id};
 const tolls=h.filter(c=>c.k in TOLL&&legal(s,p,c)).map(c=>{const r=tollRegs(s,p,c.k)[0],fee=dueOf(s,p,r),got=x=>Math.min(fee,sum(assets(x))),to=[...o].sort((a,b)=>got(b)-got(a))[0];return{c,r,fee,to,n:c.k=='tone'?got(to):o.reduce((t,x)=>t+got(x),0)}}).filter(t=>t.fee>1).sort((a,b)=>b.n-a.n);
 if(tolls[0]&&tolls[0].fee>2&&(c=f('ganda')))return{t:'play',id:c.id};
 if(tolls[0]){const t=tolls[0];return t.c.k=='tone'?{t:'play',id:t.c.id,to:t.to.id}:{t:'play',id:t.c.id,r:t.r}}
 if(c=f('raya'))return{t:'play',id:c.id};
 if(c=f('saman'))return{t:'play',id:c.id,to:o[0].id};
 if(c=h.find(c=>c.t=='cash')||(sum(p.bank)<6||h.length>5)&&h.find(c=>c.t=='act'&&c.k!='taknak'))return{t:'bank',id:c.id};
 if(c=h.find(c=>c.t=='place'))return{t:'place',id:c.id}; // only spares are left by now
 if(c=h.find(c=>c.t=='wild'&&playableWildRegs(p,c).length))return{t:'place',id:c.id,r:playableWildRegs(p,c)[0]};
 return{t:'end'};
}

export {REG, PLACE, ACT, DUO, TOLL, EVENT, LAST, LIMIT, makeDeck, cardName, tollRegs, mainSet, anchored, tollCount, activeCount, full, laid, room, playableWildRegs, insertPlace, canRepair, stars, okRule, ruleTxt, score, sum, feeOf, dueOf, assets, P_, cur, newGame, pullReg, whereReg, wildLast, gain, legal, act, undo, previewBoard, stake, viewFor, suggestPay, timeUp, bot}

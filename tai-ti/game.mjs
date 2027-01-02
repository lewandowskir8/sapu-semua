import {bindHeader,headerMarkup,toggleTheme} from '../shared/components/header.mjs?v=2027010214';
import {profileMarkup,bindLobbyProfile} from '../shared/components/profile.mjs?v=2027010214';
import {roomEntry,roomHeader,waitingRoom,sendInvite,installRoomUI,ROOM_TEXT,ROOM_TIMES,presence,seatBadge} from '../shared/rooms-ui.mjs?v=2027010214';
import {acceptsAction,snapshotStatus,nextRoundNoFinishTwos} from './session-guards.mjs?v=2';
import {motionEnabled,setMotion} from '../shared/card-motion.mjs?v=2027010214';
import {animateTable,cancelTableMotion,botDelay,dealArrivals,dealLength} from './card-motion.mjs?v=4';
import {timerChoices,DEFAULT_SECONDS,createClock,secondsLeft,warnClock} from '../shared/timers.mjs?v=2027010214';
import {ensureTurnClock,expireTurn} from './turn-clock.mjs?v=4';
import {sound} from '../shared/audio.mjs?v=2027010214';
import {roomChat} from '../shared/chat.mjs?v=2027010214';
import {seatLayout,avatarIndex,avatarHTML,handColumns,fanPosition,avatarMotion} from './tabletop.mjs?v=3';
import {me,store} from '../shared/platform.mjs?v=2027010214';
import {ranks,suits,label,classify,beats,deal,ready,act,botMove,view,displayPlay,sortHand,groupHand,forbiddenFinish,strandsTwos} from './engine.mjs?v=7';
import {relay,wait,roomCode,hostRoom} from '../shared/network.mjs?v=2027010214';
installRoomUI(roomCode);
const app=document.querySelector('#app'), params=new URLSearchParams(location.search);
const local=params.get('local')==='1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const key='tai-ti-session-v1',orderKey='tai-ti-order-v1';
const read=k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}};
const save=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}};
let chat;
let session=read(key),code=roomCode(params.get('room'),'tai'),name=me.name||'',soloSeats=3,soloTriples=false,soloNoFinishTwos=true,id='',host=false,transport=null,epoch=0,room=null,state=null,snapshot=null,selected=new Set(),order=[],error='',pending=false,connecting=false,lastHost=0,botTimer,joinTimer,drag=null,online=false;
let dealRound=null,dealStarted=0,dealTimer;
let soloSeconds=0,botKey='',lastRenderedTurn='',lastRenderedSnapshot=null;
const displayClock=createClock(),warnSound=sound.countdown(),retiredRounds=new Set();
const timerOptions=value=>timerChoices().map(n=>'<option value="'+n+'" '+(n===value?'selected':'')+'>'+(n?n+' seconds':'Unlimited')+'</option>').join('');
const finishOptions=enabled=>'<option value="1" '+(enabled?'selected':'')+'>On · Malaysian house rule</option><option value="0" '+(!enabled?'selected':'')+'>Off · Standard rules</option>';
function drawClock(){
 const el=app.querySelector('#tai-clock'),s=snapshot;
 if(!el||!s)return;
 const left=host?secondsLeft(s.deadline):displayClock.left();
 el.textContent=s.deadline?left+'s':'∞';
 warnClock(el,left,!!s.deadline);warnSound(s.round+':'+s.version,left,!!s.deadline&&s.turn===id);
}
function expireCurrent(){
 if(!host||!state||!expireTurn(state,state.version))return false;
 publish();return true;
}
let sortMode='manual',manualOrder=[],previousArrangement=null;
const names=id=>snapshot?.players.find(p=>p.id===id)?.name||'Player';
const cardHTML=(c,own=false,decider=false)=>'<button '+(own?'data-card="'+c+'" aria-pressed="'+selected.has(c)+'"':'disabled tabindex="-1"')+' class="card '+([0,2].includes(c%4)?'red ':'')+(own&&selected.has(c)?'selected ':'')+(decider?'decider':'')+'" aria-label="'+label(c)+'"><span class="corner">'+ranks[c>>2]+'<i>'+suits[c%4]+'</i></span><span class="pip">'+suits[c%4]+'</span><span class="corner bottom">'+ranks[c>>2]+'<i>'+suits[c%4]+'</i></span></button>';
function avatarFor(p){
 return '<div class="avatar" aria-hidden="true"><span>'+esc(p.name?.[0]?.toUpperCase()||'?')+'</span>'+avatarHTML(p)+'</div>';
}
function layoutHand(){
 const hand=app.querySelector('#hand');if(!hand)return;
 const cards=[...hand.querySelectorAll('[data-card]')];
 hand.style.setProperty('--columns',handColumns(cards.length));
 cards.forEach((card,i)=>{
  const {tilt,lift}=fanPosition(i,cards.length);
  card.style.setProperty('--tilt',tilt+'deg');card.style.setProperty('--lift',lift+'px');
 });
}
function saveOrder(){save(orderKey,{round:snapshot?.round,order,sortMode,manualOrder,previousArrangement})}
function reconcile(list,hand){const result=Array.isArray(list)?list.filter(c=>hand.includes(c)):[];for(const c of hand)if(!result.includes(c))result.push(c);return result}
function syncOrder(){
 const hand=snapshot?.hand||[], old=read(orderKey);
 if(!order.length&&old?.round===snapshot?.round){order=old.order||[];sortMode=['manual','rank','suit'].includes(old.sortMode)?old.sortMode:'manual';manualOrder=old.manualOrder||order;previousArrangement=old.previousArrangement||null}
 order=reconcile(order,hand);manualOrder=reconcile(manualOrder.length?manualOrder:order,hand);
 if(previousArrangement){previousArrangement.order=reconcile(previousArrangement.order,hand);previousArrangement.manualOrder=reconcile(previousArrangement.manualOrder,hand)}
 selected=new Set([...selected].filter(c=>hand.includes(c)));saveOrder();
}
function rememberArrangement(){previousArrangement={order:[...order],manualOrder:[...manualOrder],sortMode}}
function chooseSort(mode){
 if(mode===sortMode)return;
 rememberArrangement();
 if(sortMode==='manual')manualOrder=[...order];
 order=mode==='manual'?reconcile(manualOrder,order):sortHand(order,mode);
 sortMode=mode;saveOrder();show();
}
function undoArrangement(){
 if(!previousArrangement)return;
 ({order,manualOrder,sortMode}=previousArrangement);previousArrangement=null;saveOrder();show();
}
function makeManual(){sortMode='manual';manualOrder=[...order];saveOrder()}
function groupSelected(before=null){
 if(!selected.size)return;
 rememberArrangement();order=groupHand(order,selected,before);selected.clear();makeManual();show();
}
function sortButtons(){
 return '<div class="sortbar" aria-label="Arrange your hand">'+[['manual','Manual'],['rank','Rank ↓'],['suit','Suit']].map(([mode,txt])=>'<button class="sort-choice '+(sortMode===mode?'active':'')+'" aria-pressed="'+(sortMode===mode)+'" data-action="sort-'+mode+'">'+txt+'</button>').join('')+'<button class="sort-undo" data-action="undo-sort" '+(!previousArrangement?'disabled':'')+'>Undo</button></div>';
}
function show(){
 if(drag)return;
 const atTable=['arrange','play'].includes(snapshot?.phase);
 const previous=lastRenderedSnapshot;lastRenderedSnapshot=snapshot;
 if(snapshot?.phase==='arrange'&&dealRound!==snapshot.round){dealRound=snapshot.round;dealStarted=motionEnabled()&&!document.hidden&&Element.prototype.animate?performance.now():0;clearTimeout(dealTimer);if(dealStarted)dealTimer=setTimeout(()=>{dealStarted=0;show()},dealLength(snapshot.players)+30)}
 const turnKey=snapshot?.phase==='play'?snapshot.round+':'+snapshot.turn:'';
 const pulse=!!turnKey&&turnKey!==lastRenderedTurn;lastRenderedTurn=turnKey;
 app.classList.toggle('at-table',atTable);app.classList.toggle('skip-motion',!motionEnabled());
 app.classList.toggle('playing',snapshot?.phase==='play');
 const head=atTable?'<header><a class="brand ll-brand ll-wordmark" href="../" aria-label="Back to Lepak Lah!">LEPAK LAH!</a><button class="theme secondary" data-action="theme" aria-label="Toggle light or dark theme">◐</button></header>':headerMarkup('../');
 if(!snapshot){
  app.innerHTML=head+'<div class="hero ll-tai-hero"><h1 class="ll-game-title ll-wordmark">TAI TI!</h1><p>Susun cards. Outplay your geng.</p></div><div class="ll-panel ll-profile-panel">'+profileMarkup('name',24)+'</div><div class="menu-grid"><section class="panel menu ll-panel"><h2>Play against bots</h2><p>No internet needed. Just you and the table.</p><label>Number of opponents<select id="solo-seats"><option value="3" '+(soloSeats===3?'selected':'')+'>2 bots · 3 seats</option><option value="4" '+(soloSeats===4?'selected':'')+'>3 bots · 4 seats</option></select></label><details class="ll-settings" open><summary>Game settings</summary><label>House rules<select id="solo-rules"><option value="0" '+(!soloTriples?'selected':'')+'>Singles, pairs & five-card sets</option><option value="1" '+(soloTriples?'selected':'')+'>Allow triples too</option></select></label><label>No finishing with 2<select id="solo-finish-twos">'+finishOptions(soloNoFinishTwos)+'</select></label><label>Move timer<select id="solo-timer">'+timerOptions(soloSeconds)+'</select></label></details><button class="purple" data-action="solo" '+(connecting?'disabled':'')+'>Play solo</button></section><section class="panel menu ll-panel"><h2>Play with friends</h2><p>2 to 4 humans. A bot fills the third seat if needed.</p>'+(connecting?waitingRoom('tai',code,'',host):roomEntry('tai','code','<button data-action="create">Host a room</button>','<button data-action="join">Join room</button>',code))+(connecting?'<button data-action="leave" class="secondary">Cancel</button>':'')+'</section></div><p class="error" role="status">'+esc(error||(connecting?'Connecting…':''))+'</p>'+rules();bindHeader(app.querySelector('.ll-header'),sound);bindLobbyProfile(app,{profile:me,save:()=>store.set('me',me),initialName:name});return;
 }
 const s=snapshot, lobby=s.phase==='lobby',solo=!!s.solo,mine=s.players.find(p=>p.id===id), turn=s.turn===id, chosen=order.filter(c=>selected.has(c)),combo=classify(chosen,s.triples);
 const positions=s.finishOrder||[],blocked=s.blocked||[];
 const placeFor=pid=>{const index=blocked.indexOf(pid);return positions.includes(pid)?positions.indexOf(pid)+1:index>=0?s.players.length-index:0};
 const myPlace=placeFor(id),finished=s.phase==='play'&&myPlace>0;
 const forbidden=forbiddenFinish(s.hand||[],chosen,s.noFinishTwos), stranded=s.noFinishTwos&&chosen.length>0&&strandsTwos(s.hand||[],chosen);
 const rankText=n=>n===1?'1st':n===2?'2nd':n===3?'3rd':n+'th';
 const shown=displayPlay(s.table||[],s.triples), preview=displayPlay(chosen,s.triples);
 const matches=combo&&beats(combo,classify(s.table,s.triples));
 const check=!chosen.length?'Tap cards to build a combo.':!combo?(chosen.length===5?'Not a valid five-card combination.':'Not a valid combo yet.'):s.phase==='arrange'?combo.name+' · Valid':forbidden?'Cannot finish with 2s. Play them earlier.':s.opening&&!chosen.includes(0)?combo.name+' · Valid, but first play must include 3♦':!matches?combo.name+' · Valid, but too low':stranded?'Only 2s will remain. You’ll be out.':combo.name+' · Valid'+(turn?' · Ready to play':'');
 const canPlay=turn&&s.phase==='play'&&combo&&!forbidden&&(!s.opening||chosen.includes(0))&&beats(combo,classify(s.table,s.triples));
 const seat=(p,position='')=>{
  const place=placeFor(p.id),current=s.phase==='play'&&s.turn===p.id,self=p.id===id;
  const readyNow=s.phase==='arrange'&&s.ready.includes(p.id);
  const detail=lobby?seatBadge(p.bot?'bot':p.id===s.players[0]?.id?'host':'joined'):place?rankText(place)+' place':(p.bot?'Bot · ':'')+p.count+' card'+(p.count===1?'':'s');
  const fan=!lobby&&!self&&p.count?'<div class="back-fan" aria-hidden="true">'+Array.from({length:Math.min(p.count,5)},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>':'';
  const motion=avatarMotion(s,p,previous),character=atTable&&!self?'<div class="character" aria-hidden="true">'+avatarFor(p)+'<div class="character-body"><i class="arm left"></i><i class="arm right"></i>'+fan+'</div></div>':avatarFor(p);
  return '<div class="seat '+(current?'turn ':'')+(current&&pulse?'turn-pulse ':'')+(position?'seat-'+position:'')+'" data-seat="'+position+'" data-pose="'+motion.pose+'" data-reaction="'+motion.reaction+'" '+(current?'aria-current="true"':'')+'>'+character+'<div class="seat-info"><strong title="'+esc(p.name)+'">'+esc(p.name)+(self&&p.name!=='You'?' (You)':'')+'</strong><small>'+detail+'</small></div>'+(readyNow?'<div class="ready-mark">Ready</div>':'')+'</div>';
 };
 const players=s.players.map(p=>seat(p)).join('');
 const seating=atTable?seatLayout(s.players,id):[];
 const opponents=seating.filter(x=>x.position!=='self').map(x=>seat(x.player,x.position)).join('');

 const title=lobby?'Room lobby':s.phase==='arrange'?'Susun your cards':s.phase==='end'?(s.winner===id?'You win!':names(s.winner)+' wins!'):finished?(blocked.includes(id)?'Stuck with 2s · Watching':'You finished '+rankText(myPlace)+' · Watching'):turn?'Turn kau!':names(s.turn)+'’s turn';
 const bar=lobby?'':'<div class="gamebar row">'+(solo?'<h1>Tai Ti!</h1>':'<span class="chat-slot"></span>')+'<strong class="roomtag">'+(solo?'Solo · '+(s.players.length-1)+' bots':'Room '+esc(code))+'</strong>'+(solo||lobby?'':'<button class="secondary invite-button" data-action="copy" aria-label="Copy invite">'+(atTable?'Invite':'Copy invite')+'</button>')+'<button class="secondary" data-action="leave">Leave</button>'+(atTable?'<button class="secondary table-theme" data-action="theme" aria-label="Toggle light or dark theme">◐</button>':'')+'</div>';
 const finishStatus='No finishing with 2: '+(s.noFinishTwos?'On':'Off')+(!s.noFinishTwos&&s.nextNoFinishTwos?' (On next round)':'');
 const status='<p class="error" role="status">'+esc(error||(!host&&!online?'Host connection lost. Reconnecting…':''))+'</p>';
 const history=(!lobby&&s.history.length?'<details class="play-log" '+(s.phase==='end'?'open':'')+'><summary>'+(s.phase==='end'?'Round history':'Recent plays')+'</summary><div class="history">'+s.history.map(h=>'<span>'+esc(names(h.id))+': '+(h.cards.length?displayPlay(h.cards,s.triples).cards.map(label).join(' '):'Pass')+'</span>').join('')+'</div></details>':'');
 if(atTable){
  const arranging=s.phase==='arrange',readyCount=s.ready.length,dealing=arranging&&dealStarted&&motionEnabled();
  const tableStatus=arranging?readyCount+' / '+s.players.length+' ready':s.table.length?classify(s.table,s.triples)?.name+' · '+names(s.leader):s.opening?'Start with 3♦':'New trick · any valid combo';
  const centre='<div class="centre-play"><div class="table-meta"><h2 title="'+esc(title)+'">'+esc(title)+'</h2>'+(arranging?'':'<span id="tai-clock" class="move-clock ll-timer" aria-label="Time remaining"></span>')+'</div><div class="status" title="'+esc(tableStatus)+'">'+esc(tableStatus)+'</div>'+(arranging?'<p class="arrange-hint">Take your time. Tap Ready when set.</p>':'<div class="cards centre-cards">'+shown.cards.map(c=>cardHTML(c,false,shown.deciders.includes(c))).join('')+'</div>'+(shown.caption?'<div class="decider-label">'+esc(shown.caption)+'</div>':''))+'</div>';
  const tray='<div id="builder" class="builder"><div class="tray-top"><strong>Build your combo</strong><span>'+chosen.length+'/5</span>'+(chosen.length>1?'<button class="group-handle secondary" data-group data-action="group" aria-label="Group selected cards together">↕ Group</button>':'')+'</div><div class="cards">'+preview.cards.map(c=>cardHTML(c,true,preview.deciders.includes(c))).join('')+Array.from({length:5-chosen.length},()=>'<div class="empty-slot" aria-hidden="true">+</div>').join('')+'</div><p class="combo-check '+(forbidden||stranded?'invalid':combo?'valid':chosen.length===5?'invalid':'')+'" role="status">'+esc(check)+'</p></div>';
  const controls='<div class="controls"><button class="secondary" data-action="clear" '+(!chosen.length?'disabled':'')+'>Return cards</button>'+(arranging?'<button class="yellow" data-action="ready" '+(dealing||s.ready.includes(id)||pending||!online?'disabled':'')+'>'+(s.ready.includes(id)?'Ready ✓':'Ready')+'</button>':'<button class="yellow" data-action="play" '+(!canPlay||pending||!online?'disabled':'')+'>Play'+(chosen.length?' '+chosen.length:'')+'</button><button class="secondary" data-action="pass" '+(!turn||!s.table.length||pending||!online?'disabled':'')+'>Pass</button>')+'</div>';
  const foreground='<section class="player-zone" aria-label="Your cards">'+(finished?seat(mine,'self')+'<p class="spectating">'+(blocked.includes(id)?'Only 2s left. You are out this round.':'Done! Watch the rest play.')+'</p>':tray+'<div class="local-heading">'+seat(mine,'self')+'<small class="hand-hint">Drag to arrange · tap to build</small></div>'+sortButtons()+'<div class="cards hand" id="hand">'+order.filter(c=>!selected.has(c)).map((c,i)=>dealing?'<span data-deal-slot="'+i+'" style="visibility:hidden">'+cardHTML(c,true)+'</span>':cardHTML(c,true)).join('')+'</div>'+controls)+'</section>';
  app.innerHTML=head+bar+status+'<div class="tabletop"><section class="table-scene seats-'+s.players.length+' '+(arranging?'arranging':'')+'" aria-label="Table and opponents"><div class="floor" aria-hidden="true"></div><div class="table-surface" aria-hidden="true"></div><div class="table-props" aria-hidden="true"><i class="cup"></i><i class="cup second"></i></div>'+opponents+centre+'</section>'+foreground+'</div><div class="table-footer"><button class="secondary motion-toggle" data-action="motion" aria-pressed="'+motionEnabled()+'">Motion: '+(motionEnabled()?'On':'Off')+'</button><span class="roomtag" id="finish-rule-status">'+esc(finishStatus)+'</span>'+history+rules()+'</div>';
  // Keep the legacy play-table selector for browser tests and accessibility.
  if(!arranging)app.querySelector('.table-scene').classList.add('table');
  layoutHand();
   if(arranging&&dealStarted&&motionEnabled()){
    const elapsed=performance.now()-dealStarted, arrivals=dealArrivals(s.players,id);
    app.querySelector('.player-zone').inert=true;
    app.querySelectorAll('#hand [data-deal-slot]').forEach((slot,i)=>{const reveal=()=>{if(slot.isConnected){const card=slot.firstElementChild;slot.replaceWith(card);layoutHand()}};const delay=arrivals[i]-elapsed;if(delay>0)setTimeout(reveal,delay);else reveal();});
   }
   animateTable(app,previous,s,id);
 }else{
  cancelTableMotion();
  app.innerHTML=head+bar+(lobby&&!solo?roomHeader('tai',code,s.players.length,host):'')+'<div class="players '+(lobby?'ll-room-roster':'')+'">'+players+'</div><section class="panel game-panel '+(s.phase==='end'?'victory':'')+'"><h2>'+esc(title)+'</h2>'+status+
  (lobby?'<label>Three-card sets</label><p>'+(s.triples?'Triples allowed':'Singles, pairs & five-card sets only')+'</p>'+(host?'<label>No finishing with 2<select id="room-finish-twos">'+finishOptions(s.noFinishTwos)+'</select></label><label>Move timer<select id="room-timer">'+timerOptions(s.moveSeconds??DEFAULT_SECONDS)+'</select></label><div class="row"><button class="secondary" data-action="toggle">Change rule</button><button data-action="start" '+(s.players.filter(p=>!p.bot).length<2?'disabled':'')+'>Start game</button></div>':'<p>No finishing with 2: '+(s.noFinishTwos?'On':'Off')+'</p><p>Move timer: '+(s.moveSeconds?s.moveSeconds+'s':'Unlimited')+'</p>'):'')+
  (s.phase==='end'?'<p id="finish-rule-status">'+esc(finishStatus)+'</p><div class="results ll-results">'+positions.map((player,i)=>'<div class="result-row ll-result-row"><strong>'+rankText(i+1)+'</strong><span>'+esc(names(player))+(player===id?' (You)':'')+'</span><small>'+s.players.find(p=>p.id===player)?.count+' card'+(s.players.find(p=>p.id===player)?.count===1?'':'s')+' left'+(blocked.includes(player)?' · Stuck with 2s':'')+'</small></div>').join('')+'</div><p>'+esc(mine?.id===s.winner?'Nice one!':'Next round boleh comeback.')+'</p>'+(host?'<button data-action="again">Play again</button>':'<p>Waiting for host to start another round.</p>'):'')+(lobby&&!solo?'<button class="secondary" data-action="leave">Leave room</button>':'')+'</section>'+history+rules();
 }
 if(!solo)chat?.mount(app.querySelector('.ll-room-chat')||app.querySelector('.chat-slot'));
 if(atTable)sound.button(app.querySelector('.gamebar'));else bindHeader(app.querySelector('.ll-header'),sound);drawClock();
}
function rules(){return '<details class="rules"><summary>How to play / house rules</summary><p>Empty your hand first! 3 to 4 seats. Three seats get 17 cards each, with the 3♦ holder getting the extra; four seats get 13. The first play must include 3♦. Rank: 3 lowest, 2 highest. Suits: ♦ &lt; ♣ &lt; ♥ &lt; ♠.</p><p>Play a single, pair, optional triple or five-card combo. Match the number of cards on the table and beat it, or pass. Five-card order: straight &lt; flush &lt; full house &lt; four of a kind + kicker &lt; straight flush. Flushes compare highest cards first. Straights: 3 to 7 through 10–A, then 2 to 6, then A–5; no other wraps.</p><p>Passing doesn’t lock you out. When everyone else passes, the last active leader starts a new trick; if finished, the next active seat leads. Keep playing for all finishing places. The final player is automatically last. With No finishing with 2 on, you can finish with a valid five-card combo containing 2s, but not just 2s. If only 2s remain in your hand, you’re out and placed at the bottom. If everyone else is out, the last eligible player wins.</p><p>Susun your hand before Ready, no timer. On timeout, pass if possible; otherwise play the lowest legal single.</p></details>'}
function localRelay(namespace,mine,onmsg){
 const bc=new BroadcastChannel(namespace);bc.onmessage=e=>{if(e.data.to===mine)onmsg(e.data.from,e.data.packet)};
 return {ready:Promise.resolve(),send(to,packet){bc.postMessage({to,from:mine,packet})},close(){bc.close()}};
}
function persist(){save(key,{code,name,id,host,room:host?room:null,state:host?state:null})}
function publish(){
 if(!host||!room)return;
 room.moveSeconds??=state||room.solo?0:DEFAULT_SECONDS;
 if(state)ensureTurnClock(state,room.moveSeconds);
 for(const p of room.players.filter(p=>!p.bot)){
  const v=state?{...view(state,p.id),round:room.round,solo:!!room.solo}:{phase:'lobby',players:room.players,triples:room.triples,noFinishTwos:nextRoundNoFinishTwos(room),version:room.version,round:room.round};
  Object.assign(v,{nextNoFinishTwos:nextRoundNoFinishTwos(room),moveSeconds:room.moveSeconds??0,deadline:state?.deadline||0,hostNow:Date.now()});
  if(p.id===id)receive(v);else transport?.send(p.id,{type:'snapshot',v});
 }
 persist();scheduleBot();
}
function receive(v){
 if(!v||!Array.isArray(v.players)||!v.players.some(p=>p.id===id))return;
 const status=snapshotStatus(snapshot,v,retiredRounds);if(status==='stale')return;
 const wasOffline=!online;lastHost=Date.now();online=true;connecting=false;clearTimeout(joinTimer);
 displayClock.sample(v.round+':'+v.version,v.deadline,v.hostNow);
 if(status==='duplicate'){if(wasOffline)show();return}
 if(snapshot?.round!==v.round){if(snapshot?.round){retiredRounds.add(snapshot.round);if(retiredRounds.size>32)retiredRounds.delete(retiredRounds.values().next().value)}order=[];selected.clear();sortMode='manual';manualOrder=[];previousArrangement=null}
 const prior=snapshot;
 if(prior&&prior.round!==v.round&&v.phase==='arrange'){sound.cue('shuffle');sound.cue('deal')}
 else if(prior&&prior.round===v.round){
  if(v.phase==='end'&&prior.phase!=='end')sound.cue(v.winner===id?'win':'lose');
  else if(v.phase==='play'){
   const last=v.history?.at(-1);
   if(last&&v.version>prior.version&&JSON.stringify(last)!==JSON.stringify(prior.history?.at(-1)))sound.cue(last.cards.length?'place':'pass');
   if(v.turn===id&&(prior.turn!==id||prior.phase!=='play'))sound.cue('turn');
  }
 }else if(!prior&&v.phase==='arrange'){sound.cue('shuffle');sound.cue('deal')}
 if(drag&&(prior?.round!==v.round||v.phase==='end'||(!drag.group&&!v.hand?.includes(drag.card))))cancelDrag();
 snapshot=v;pending=false;error='';if(v.hand)syncOrder();persist();show();
}
const here=presence(),stepped=new Set();
function hostMessage(from,m){
 if(!room||!m||typeof from!=='string'||from==='host')return;
 let player=room.players.find(p=>p.id===from&&!p.bot);
 here.seen(from);if(player&&m.type!=='leave')stepped.delete(from);
 if(m.type==='hello'){
  if(!player){
   if(state||room.players.length>=4){transport.send(from,{type:'error',message:'Room is full or already playing.'});return}
   if(!/^[a-f0-9]{32}$/.test(from)||typeof m.name!=='string'||!m.name.trim())return;
   room.players.push({id:from,name:m.name.trim().slice(0,24),ava:avatarIndex({ava:m.ava}),bot:false});chat.receive(from,m);room.version++;
  }
  publish();return;
 }
 if(!player)return;
 if(m.type==='ready'||m.type==='act'){
  if(expireCurrent()||!acceptsAction(state,room.round,m)){publish();return}
  const message=m.type==='ready'?(ready(state,from)?'':'Already ready.') : act(state,from,m.cards);
  if(message)transport.send(from,{type:'error',message});publish();
 }
 if(m.type==='leave'&&state&&from!==id){stepped.add(from);publish();return}
 if(m.type==='leave'&&!state&&from!==id){room.players=room.players.filter(p=>p.id!==from);room.version++;publish()}
}
function sendAction(type,cards){
 if(pending||!online||(type==='ready'&&dealStarted&&motionEnabled()))return;
 const packet={type,round:snapshot.round,version:snapshot.version,cards};
 if(host){if(expireCurrent())return;const msg=type==='ready'?(ready(state,id)?'':'Already ready.'):act(state,id,cards);if(msg){error=msg;show()}else publish()}
 else {const request={round:packet.round,version:packet.version};pending=request;transport.send('host',packet);show();setTimeout(()=>{if(pending===request){pending=false;error='No confirmation yet. Try again after reconnecting.';show()}},4000)}
}
function scheduleBot(){
 // Seats whose player dropped out are readied and played for, so nobody is stuck waiting. Checking in takes the seat back.
 if(state?.phase==='arrange'){let did=false;for(const p of stepped)did=ready(state,p)||did;if(did)return publish()}
 if(!state||state.phase!=='play'||!(state.players.find(p=>p.id===state.turn)?.bot||stepped.has(state.turn))){clearTimeout(botTimer);botKey='';return}
 const version=state.version,round=room.round,next=round+':'+version;
 if(botKey===next)return;clearTimeout(botTimer);botKey=next;
 botTimer=setTimeout(()=>{if(state?.version!==version||room?.round!==round)return;
  const bot=state.turn,move=botMove(state.hands[bot],state.table,state.opening,state.triples,state.noFinishTwos);
  if(!act(state,bot,move))publish();
 },botDelay(!room.solo||motionEnabled()));
}
async function connect(asHost,resume=false){
 if(connecting)return;error='';name=(name||'').trim();
 if(!name){error='Enter your name first.';show();return}
 if(!resume){me.name=name;store.set('me',me)}
 code=asHost&&!resume?'':roomCode(code,'tai');
 if(!code&&(!asHost||resume)){error=ROOM_TEXT.invalid;show();return}
 const attempt=++epoch;host=asHost;id=resume?session.id:uid();connecting=true;show();
 try{
  const open=local?localRelay:relay;
  const receivePacket=(from,m)=>{
   if(attempt!==epoch||chat?.receive(from,m))return;
   if(host)hostMessage(from,m);else if(from==='host'){
    if(m.type==='snapshot')receive(m.v);
    if(m.type==='error'){pending=false;error=m.message;show()}
   }
  };
  const t=asHost?await hostRoom('tai-ti-v2/','host',receivePacket,code,open):await open('tai-ti-v2/'+code,id,receivePacket);
  if(attempt!==epoch){t.close();return}transport=t;
  if(asHost)code=t.code;
  await wait(t.ready,ROOM_TIMES.connect,'Relay unavailable. Try again.');
  if(attempt!==epoch){t.close();return}
  chat=roomChat({game:'tai',code,host,self:id,players:()=>room.players,link:t,resume});
  if(host){room=resume?session.room:{players:[{id,name,ava:me.ava,bot:false}],triples:false,noFinishTwos:true,moveSeconds:DEFAULT_SECONDS,round:uid(),version:0};state=resume?session.state:null;online=true;publish()}
  else {t.send('host',{type:'hello',name,ava:me.ava,chatSince:chat.cursor()});joinTimer=setTimeout(()=>{if(!snapshot){stop(false);error=ROOM_TEXT.timeout;show()}},ROOM_TIMES.join)}
 }catch(e){if(attempt!==epoch)return;stop(false);error=e.message;show()}
}
function stop(clear=true){
 chat?.destroy();chat=null;cancelTableMotion();clearTimeout(dealTimer);dealStarted=0;dealRound=null;
 epoch++;botKey='';retiredRounds.clear();stepped.clear();displayClock.reset();clearTimeout(botTimer);clearTimeout(joinTimer);transport?.close();transport=null;connecting=false;pending=false;online=false;snapshot=null;room=null;state=null;selected.clear();order=[];sortMode='manual';manualOrder=[];previousArrangement=null;if(clear){save(key,null);save(orderKey,null)}show();
}
function start(){
 if(!host||!room||state&&state.phase!=='end'||(!room.solo&&room.players.filter(p=>!p.bot).length<2))return;
 if(room.players.length===2)room.players.push({id:'bot-1',name:'Bot Ah Huat',ava:0,bot:true});
 room.moveSeconds??=room.solo?0:DEFAULT_SECONDS;room.round=uid();room.noFinishTwos=nextRoundNoFinishTwos(room);state=deal(room.players,room.triples,Math.random,room.noFinishTwos);publish();
}
function soloStart(resume=false){
 if(connecting)return;
 host=true;online=true;id=resume?session.id:uid();code='';name=(name||'You').trim()||'You';
 if(resume){room=session.room;state=session.state;publish();return}
 me.name=name;store.set('me',me);
 room={solo:true,players:[{id,name,ava:me.ava,bot:false},...Array.from({length:soloSeats-1},(_,i)=>({id:'bot-'+(i+1),name:['Ah Huat','Kak Lim','Pak Mat'][i],ava:i,bot:true}))],triples:soloTriples,noFinishTwos:soloNoFinishTwos,moveSeconds:soloSeconds,round:uid(),version:0};
 start();
}
app.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.style.visibility='hidden'},true);
app.addEventListener('input',e=>{if(e.target.id==='name')name=e.target.value;if(e.target.id==='code')code=e.target.value.replace(/[a-z]/g,c=>c.toUpperCase()).trim();if(e.target.id==='solo-seats')soloSeats=Number(e.target.value);if(e.target.id==='solo-rules')soloTriples=e.target.value==='1'});
app.addEventListener('change',e=>{
 if(e.target.id==='solo-finish-twos')soloNoFinishTwos=e.target.value==='1';
 if(e.target.id==='room-finish-twos'&&host&&room&&!state&&['0','1'].includes(e.target.value)){room.noFinishTwos=e.target.value==='1';room.version++;publish()}
 if(e.target.id==='solo-timer')soloSeconds=+e.target.value;
 if(e.target.id==='room-timer'&&host&&room&&!state&&timerChoices().includes(+e.target.value)){room.moveSeconds=+e.target.value;room.version++;publish()}
});
setInterval(()=>{expireCurrent();drawClock()},200);
app.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 switch(b.dataset.action){
 case 'motion':setMotion(!motionEnabled());cancelTableMotion();show();break;
 case 'theme':{toggleTheme();break;}case 'solo':soloStart();break;case 'create':connect(true);break;case 'join':connect(false);break;
 case 'copy':error=await sendInvite('tai',code,'copy');show();break;
 case 'leave':if(snapshot&&!confirm('Leave this room?'))return;if(!host)await transport?.send('host',{type:'leave'});stop();break;
 case 'toggle':if(host&&!state){room.triples=!room.triples;room.version++;publish()}break;
 case 'start':case 'again':start();break;
 case 'ready':sendAction('ready');break;
 case 'play':sendAction('act',order.filter(c=>selected.has(c)));break;
 case 'pass':sendAction('act',[]);break;
 case 'clear':selected.clear();show();break;
 case 'sort-manual':chooseSort('manual');break;
 case 'sort-rank':chooseSort('rank');break;
 case 'sort-suit':chooseSort('suit');break;
 case 'undo-sort':undoArrangement();break;
 case 'group':groupSelected();break;
 }
});
function toggleSelected(c){if(selected.has(c))selected.delete(c);else if(selected.size<5)selected.add(c);else return;sound.cue('select')}
function moveCard(from,to){
 if(from===to||from<0||to<0)return;
 if(!drag||!drag.remembered){rememberArrangement();if(drag)drag.remembered=true}
 const [card]=order.splice(from,1);order.splice(to,0,card);makeManual();
}
app.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-card],[data-group]');if(!el||e.button!==0||drag)return;
 drag={el,card:+el.dataset.card,group:el.hasAttribute('data-group'),x:e.clientX,y:e.clientY,pointer:e.pointerId,moved:false};
 app.setPointerCapture(e.pointerId);
});
app.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.pointer)return;
 const d=drag;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
 if(!d.moved){d.moved=true;d.ghost=d.el.cloneNode(true);d.ghost.classList.add('ghost');if(d.group)d.ghost.classList.add('group-ghost');d.ghost.removeAttribute('data-card');d.ghost.removeAttribute('data-group');document.body.append(d.ghost);d.el.classList.add('dragging')}
 const rect=d.ghost.getBoundingClientRect();d.ghost.style.left=e.clientX-rect.width/2+'px';d.ghost.style.top=e.clientY-rect.height/2+'px';
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-card]');
 if(!d.group&&target&&target!==d.el&&d.el.closest('#hand')&&target.closest('#hand')){
  const from=order.indexOf(d.card),to=order.indexOf(+target.dataset.card);
  if(from>=0&&to>=0&&from!==to){moveCard(from,to);target.parentNode.insertBefore(d.el,from<to?target.nextSibling:target);layoutHand()}
 }
});
function cancelDrag(){
 const d=drag;if(!d)return null;drag=null;d.ghost?.remove();
 if(app.hasPointerCapture(d.pointer))app.releasePointerCapture(d.pointer);return d;
}
function finishDrag(e,cancel=false){
 if(!drag||e.pointerId!==drag.pointer)return;const d=cancelDrag();
 if(!cancel){
  const drop=document.elementFromPoint(e.clientX,e.clientY);
  if(d.group){if(!d.moved){groupSelected();return}if(drop?.closest('#hand')){groupSelected(drop.closest('[data-card]')?+drop.closest('[data-card]').dataset.card:-1);return}}
  else if(!d.moved)toggleSelected(d.card);
  else if(drop?.closest('#builder')&&!selected.has(d.card)&&selected.size<5)selected.add(d.card);
  else if(drop?.closest('#hand')&&selected.has(d.card))selected.delete(d.card);
 }
 show();
}
app.addEventListener('pointerup',finishDrag);app.addEventListener('pointercancel',e=>finishDrag(e,true));
app.addEventListener('lostpointercapture',e=>finishDrag(e,true));
app.addEventListener('keydown',e=>{
 const el=e.target.closest('[data-card]');if(!el)return;const c=+el.dataset.card;
 if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const i=order.indexOf(c);moveCard(i,Math.max(0,Math.min(order.length-1,i+(e.key==='ArrowLeft'?-1:1))));show();app.querySelector('[data-card="'+c+'"]')?.focus()}
 if(e.key===' '||e.key==='Enter'){e.preventDefault();toggleSelected(c);show();app.querySelector('[data-card="'+c+'"]')?.focus()}
});
setInterval(()=>{
 if(!transport)return;
 if(!host){transport.send('host',{type:'hello',name,ava:me.ava,chatSince:chat.cursor()});if(snapshot&&Date.now()-lastHost>ROOM_TIMES.quiet&&online){online=false;show()}return}
 if(!room||room.solo)return;
 const gone=here.silent(room.players.filter(p=>!p.bot&&p.id!==id).map(p=>p.id)).filter(p=>!stepped.has(p));if(!gone.length)return;
 if(state)gone.forEach(p=>stepped.add(p));else room.players=room.players.filter(p=>!gone.includes(p.id));
 room.version++;publish();
},ROOM_TIMES.beat);
try{document.documentElement.classList.toggle('night',(localStorage.getItem('ssTheme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark')}catch{}
if(session&&(!params.has('room')||!session.room?.solo&&code===session.code)){({code,name}=session);if(session.room?.solo)soloStart(true);else connect(session.host,true)}else show();

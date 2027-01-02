import {bindHeader} from '../shared/components/header.mjs?v=2027010214';
import {mountProfile,avatarMarkup,validPicture} from '../shared/components/profile.mjs?v=2027010214';
import {roomHeader,installRoomUI,ROOM_TEXT,ROOM_TIMES,presence,seatBadge} from '../shared/rooms-ui.mjs?v=2027010214';
import {me as playerProfile,store as profileStore} from '../shared/platform.mjs?v=2027010214';
import { COURSES, WIDTH, HEIGHT, COURSE_REVISION } from './courses.mjs?v=2027010214';
import { DT, createBall, clearVisualLie } from './physics.mjs?v=2027010214';
import { bindAimStick } from './aim-stick.mjs?v=2027010214';
import { bindCamera } from './camera.mjs?v=2027010214';
import { bindAim, flatRoll, precisionShot, UNITS_PER_METRE } from './input.mjs?v=2027010214';
import { drawGolfer } from './pov.mjs?v=2027010214';
import { terrainSummary } from './terrain-view.mjs?v=2027010214';
import { drawCourse } from './renderer.mjs?v=2027010214';
import { createMatch, settings, takeShot, acceptRoomShot, predictShot, predictIdle, updateMatch, canShoot, standings, abandon, addReaction, sampleFlight, currentCourse, REACTIONS, turnBased, COLORS } from './match.mjs?v=2027010214';
import { botShot } from './bots.mjs?v=2027010214';
import { openRoom, parseCode, makeId, persistSeat, savedSeat, clearSeat } from './rooms.mjs?v=2027010214';
import { readRecords, recordResult, unlocked } from './records.mjs?v=2027010214';
import { roomChat } from '../shared/chat.mjs?v=2027010214';
import { sound, beep, flick } from '../shared/audio.mjs?v=2027010214';

import { createClock, localTime, retryState, smoothPosition, shotAgeBudget } from './latency.mjs?v=2027010214';

const clockSync=createClock(),clockRequests=new Map(),visuals=new Map(),idleViews=new Map(),peerTiming=new Map();
let lastClockPing=0,ownIdleBlocked=false,hostTimed=true;
const resetTiming=()=>{clockSync.reset();clockRequests.clear();peerTiming.clear();visuals.clear();idleViews.clear();lastClockPing=0;ownIdleBlocked=false;hostTimed=true;};
installRoomUI(parseCode);
const $=id=>document.getElementById(id);
const canvas=$('course'),ctx=canvas.getContext('2d'),cover=$('cover');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const localRelay=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('localRelay')==='1';
const stored=(key,fallback)=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}};
const setStored=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
const here=presence();
let chat=null,room=null,pipe=null,seat='local',isHost=false,isOnline=false,opening=false,lastHost=0,pending=null;
let aim=null,frame=0,ambientTimer=0,lastUi='',lastHole='',lastPhase='',watchId=null,replay=null,lastFlights=new Map(),heard=new Set(),records=readRecords();
let scoreOpen=false,toastUntil=0,botAt=new Map(),lobbyStatus='',lastHeartbeat=0,joinGeneration=0,joinDeadline=0;
let skin=stored('golf-skin','classic');
const match=()=>room?.match;
const me=()=>match()?.players.find(p=>p.id===seat);
const hostNow=()=>isOnline&&!isHost?clockSync.now(localTime()):Date.now();
const ready=()=>!!match()&&(!isOnline||isHost||((!hostTimed||clockSync.synced)&&Date.now()-lastHost<ROOM_TIMES.quiet))&&!pending&&!ownIdleBlocked&&canShoot(match(),seat,hostNow());
const setText=(id,v)=>{$(id).textContent=v;};
function button(label,cls,action){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls; b.onclick=action;return b;}
bindHeader(document.querySelector('.ll-header'),sound);
function sfx(kind){
  if(match()?.config.mode==='office')return;
  if(kind==='putt')flick();else if(kind==='bounce')beep(260);else if(kind==='water')beep(275,175);
  else if(kind==='ace'){sound.cue('win');try{if(!reduced.matches)navigator.vibrate?.(40);}catch{}}
  else if(kind==='hole')beep(740,980);else if(kind==='finish')sound.cue('complete');
}
function notice(t){setText('boardToast',t);$('boardToast').hidden=false;toastUntil=performance.now()+1600;queue();}
function playerName(){return $('name').value.trim().slice(0,18)||'Golfer';}
function config(){return settings({mode:$('mode').value,cap:+$('cap').value,timer:+$('timer').value,practice:+$('holes').value});}
function setupFields(){
  const practice=$('mode').value==='practice',daily=$('mode').value==='daily';
  $('practiceField').hidden=!practice;
  for(const id of ['cap','timer','bots','difficulty'])$(id).disabled=practice||(daily&&id==='bots');
  $('host').disabled=practice||daily||opening;$('solo').disabled=opening;
  $('join').disabled=opening;
}
$('mode').onchange=()=>{if($('mode').value==='office')$('timer').value='0';else if($('timer').value==='0')$('timer').value='30';setupFields();};
const profileEditor=mountProfile({avatars:$('avs'),name:$('name'),file:$('ownfile'),profile:playerProfile,save:()=>profileStore.set('me',playerProfile),fallback:stored('golf-name',''),error:msg=>setText('setupStatus',msg)});
for(const [i,c] of COURSES.entries()){const o=document.createElement('option');o.value=i;o.textContent=c.name+' · Par '+c.par;$('holes').append(o);}
$('holes').onchange=()=>{const c=COURSES[+$('holes').value];drawCourse(cover.getContext('2d'),c,createBall(c));};
function showRecords(){
  const stats=$('recordStats');stats.replaceChildren(...[['Matches',records.rounds],['Aces',records.aces],['Wins',records.wins],['Best holes',Object.keys(records.best).length]].map(([a,b])=>{const s=document.createElement('span');s.textContent=a+' '+b;return s;}));
  const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10);if(records.daily[today]!==undefined){const el=document.createElement('span');el.textContent='Today '+records.daily[today]+' strokes';stats.append(el);}
  $('personalBests').replaceChildren(...COURSES.map(c=>{const d=document.createElement('div');d.textContent=c.name+' · '+(records.best[c.id]??'Not played');return d;}));
  const keys=unlocked(records);if(!keys[skin])skin='classic';$('skin').value=skin;
  for(const o of $('skin').options)o.disabled=!keys[o.value];
}
$('skin').onchange=()=>{skin=$('skin').value;setStored('golf-skin',skin);};
function showScreen(){
  const m=match();$('setup').hidden=!!room;$('lobby').hidden=!room||!!m;$('game').hidden=!m;
  if(!m||(!scoreOpen&&m.phase==='play'))hideSummary();
  $('resume').hidden=!savedSeat()||opening;
  if(m){chat?.mount($('chatMount'));resize();showMatch(true);}else if(room)showLobby();else{showRecords();setupFields();}
}
const avatarChoice=value=>Number.isInteger(value)&&value>=4&&value<=9?value:4;
function member(name,id,bot=null,avatar=playerProfile.ava){return {id,name,bot,ava:bot?Math.max(0,Number(id.split('-').at(-1))||0)%4:avatarChoice(avatar),seen:Date.now()};}
function botSeats(count,difficulty){
  const names=['Ah Huat','Kak Long','Muthu','Pak Din','Mei','Afiq','Siti'];
  return Array.from({length:count},(_,i)=>member(names[i],'bot-'+i,difficulty));
}
function makeRoom(cfg,players,code=''){return {code,config:cfg,members:players,match:null,version:0};}
function setupLocal(){
  profileEditor.commitName('Golfer');setStored('golf-name',playerName());clearSeat();
  isHost=true;isOnline=false;seat='local';resetTiming();
  const cfg=config(),count=['practice','daily'].includes(cfg.mode)?0:+$('bots').value;
  room=makeRoom(cfg,[member(playerName(),seat),...botSeats(count,$('difficulty').value)]);
  startMatch();showScreen();
}
$('solo').onclick=setupLocal;
function saveRoom(){
  if(!isOnline||!room)return;
  persistSeat({host:isHost,code:room.code,seat,name:playerName(),room:isHost?room:null,localRelay,courseRevision:COURSE_REVISION});
}
function snapshot(to){
  if(!pipe||!room)return;
  pipe.send(to,{type:'snapshot',room,at:Date.now(),timedShots:1,courseRevision:COURSE_REVISION});
}
function publish(){
  if(!room||!isHost)return;room.version++;
  saveRoom();
  if(isOnline)for(const p of room.members)if(p.id!=='host'&&!p.bot&&!p.left)snapshot(p.id);
  showScreen();
}
function startMatch(){
  if(!room||!isHost||room.match&&room.match.phase!=='finished')return;
  const members=room.members.filter(p=>!p.left);
  if(isOnline&&members.length<2){lobbyStatus='Need at least two players (bots count).';showLobby();return;}
  room.match=createMatch(members,room.config,Date.now(),makeId());
  lastHole='';lastPhase='';scoreOpen=false;watchId=null;replay=null;pending=null;botAt.clear();lastFlights.clear();heard.clear();
  publish();
}
$('start').onclick=startMatch;$('playAgain').onclick=()=>{if(isHost)startMatch();};
function showLobby(){
  const header=$('golfRoomHeader'),count=room.members.filter(p=>!p.left).length,pending=!isHost&&room.version<0;
  const stamp=[room.code,count,isHost,pending].join(':');
  if(header.dataset.stamp!==stamp){header.dataset.stamp=stamp;header.innerHTML=roomHeader('golf',room.code,count,isHost,{pending});header.querySelector('.ll-room-code').id='roomCode';}
  if(!pending)chat?.mount(header.querySelector('.ll-room-chat'));else chat?.hide();
  setText('lobbyStatus',lobbyStatus===ROOM_TEXT.joining||lobbyStatus==='Joining…'||lobbyStatus==='Waiting for host to start.'?'':lobbyStatus);
  setText('leaveLobby',pending?'Cancel':'Leave room');
  const rows=room.members.filter(p=>!p.left).map(p=>{
   const d=document.createElement('div');d.className='lobby-seat ll-room-person';
   const image=document.createElement('span');image.className='golf-lobby-avatar';const ownPicture=p.id===seat&&validPicture(playerProfile.pic);
   if(ownPicture){const photo=document.createElement('img');photo.src=ownPicture;photo.alt='';image.append(photo)}else image.innerHTML=avatarMarkup(p.bot?Math.max(0,Number(p.id.split('-').at(-1))||0)%4:avatarChoice(p.id===seat?playerProfile.ava:p.ava));
   const n=document.createElement('strong');n.textContent=p.name+(p.id===seat?' (You)':'');
   const status=document.createElement('span');status.innerHTML=seatBadge(p.bot?'bot':p.id==='host'?'host':'joined',p.bot?'Bot · '+p.bot:undefined);
   d.append(image,n,status.firstElementChild);return d;
  });
  $('lobbyPlayers').replaceChildren(...rows);$('start').hidden=!isHost;$('start').disabled=rows.length<2;
}
function initChat(resume){
  chat?.destroy();chat=roomChat({game:'golf',code:room.code,host:isHost,self:seat,resume:!!resume,players:()=>room?.members.filter(p=>!p.left)||[],link:pipe,enabled:()=>!!room});
}
function onHostPacket(from,msg){
  const received=Date.now();
  if(!room||!pipe||!msg||typeof from!=='string'||from.length>100||from==='host'||from.startsWith('bot-'))return;
  let p=room.members.find(q=>q.id===from);
  if(msg.type==='hello'){
    if(msg.courseRevision!==COURSE_REVISION){pipe.send(from,{type:'error',text:'Different Golf Lah course version. Refresh and join a new room.'});return;}
    if(!p){
      if(room.match||room.members.filter(q=>!q.left).length>=8||room.members.length>=8){pipe.send(from,{type:'error',text:'Room full or already playing.'});return;}
      p=member(String(msg.name||'Golfer').slice(0,18),from,null,avatarChoice(msg.ava));room.members.push(p);chat?.receive(from,msg);publish();return;
    }
    if(p.left){pipe.send(from,{type:'error',text:'This seat has left the room.'});return;}
    p.seen=Date.now();here.seen(from);chat?.receive(from,msg);
    if(msg.version!==room.version)snapshot(from);else pipe.send(from,{type:'alive',at:Date.now()});
    return;
  }
  if(!p||p.left||p.bot)return;
  p.seen=received;here.seen(from);if(chat?.receive(from,msg))return;
  if(msg.type==='clock'&&typeof msg.id==='string'&&msg.id.length<=80){
    const peer=peerTiming.get(from)||{sent:new Map(),samples:[]};
    const sent=Date.now();
    for(const [id,t] of peer.sent)if(sent-t>2500)peer.sent.delete(id);
    if(peer.sent.size<20){peer.sent.set(msg.id,sent);peerTiming.set(from,peer);}
    pipe.send(from,{type:'clock',id:msg.id,received,sent});return;
  }
  if(msg.type==='clockAck'){
    const peer=peerTiming.get(from),sent=peer?.sent.get(msg.id);
    if(sent!==undefined){
      peer.sent.delete(msg.id);
      const rtt=received-sent;
      if(rtt>=0&&rtt<=2000)peer.samples=[...peer.samples.filter(q=>received-q.at<30000),{rtt,at:received}].slice(-16);
    }
    return;
  }
  if(msg.type==='leave'){
    p.left=true;peerTiming.delete(from);if(room.match)abandon(room.match,from,Date.now(),{network:true});else room.members=room.members.filter(q=>q.id!==from);
    publish();return;
  }
  if(!room.match||msg.match!==room.match.id)return;
  if(msg.type==='shot'){
    const revision=room.match.revision;
    const samples=peerTiming.get(from)?.samples.filter(q=>received-q.at<30000)||[];
    const accepted=acceptRoomShot(room.match,from,msg,received,shotAgeBudget(samples.length?Math.min(...samples.map(q=>q.rtt)):null),peerTiming.has(from));
    pipe.send(from,{type:'shotAck',request:msg.request,match:msg.match,hole:msg.hole,accepted});
    if(room.match.revision!==revision)publish();else snapshot(from);
  }else if(msg.type==='reaction'&&addReaction(room.match,from,msg.index,Date.now()))publish();
}
function onGuestPacket(from,msg){
  if(from!=='host'||!msg)return;
  if(chat?.receive(from,msg)){lastHost=Date.now();return;}
  if(msg.type==='error'){leave(false);setText('setupStatus',String(msg.text||'Unable to join.'));return;}
  if(msg.type==='alive'){lastHost=Date.now();return;}
  if(msg.type==='clock'){
    const t0=clockRequests.get(msg.id);if(t0===undefined)return;
    clockRequests.delete(msg.id);
    if(clockSync.sample(t0,msg.received,msg.sent,localTime())){pipe?.send('host',{type:'clockAck',id:msg.id});lastHost=Date.now();showMatch(true);}
    return;
  }
  if(msg.type==='shotAck'){
    if(pending&&msg.request===pending.packet.request&&msg.match===pending.packet.match&&msg.hole===pending.packet.hole){
      if(msg.accepted){pending.acked=true;pending.sent=localTime();}
      else{pending=null;notice('Putt not accepted. Try again.');showMatch(true);}
    }
    return;
  }
  if(msg.type!=='snapshot'||!msg.room||msg.room.code!==room?.code||!Array.isArray(msg.room.members)||!msg.room.members.some(p=>p.id===seat))return;
  if(msg.courseRevision!==COURSE_REVISION){leave(true);setText('setupStatus','This room uses an older course layout. Ask the host to refresh and open a new room.');return;}
  if(msg.room.version<(room?.version??-1))return;
  lastHost=Date.now();joinDeadline=0;lobbyStatus='Waiting for host to start.';clockSync.seed(msg.at,localTime());
  const old=room.match,oldMine=old?.players.find(p=>p.id===seat);
  // Preserve last trajectory for optional spectator replay, even after settlement.
  for(const p of old?.players||[])if(p.flight)lastFlights.set(p.id,p.flight);
  room=msg.room;
  hostTimed=msg.timedShots===1||!!room.match?.players?.some(p=>Number.isFinite(p.readyAt));
  if(hostTimed&&!clockSync.synced)pingClock();
  const mine=me();
  if(pending&&(!mine||pending.packet.match!==match()?.id||pending.packet.hole!==match()?.index||mine.seq>=pending.packet.seq||mine.flight?.ambient))pending=null;
  if(old?.id!==match()?.id||old?.index!==match()?.index){replay=null;scoreOpen=false;lastFlights.clear();heard.clear();visuals.clear();idleViews.clear();ownIdleBlocked=false;}
  if(oldMine?.flight&&!mine?.flight&&old?.index===match()?.index)finishCue(mine);
  saveRoom();showScreen();
}
function setOpening(v,text=''){opening=v;setupFields();setText('setupStatus',text);}
async function connect(asHost,code='',resume=null){
  if(opening)return;
  if(resume&&resume.courseRevision!==COURSE_REVISION){setText('setupStatus','Course layout updated. Finish the old room in its existing tab or start a new room.');return;}
  const generation=++joinGeneration;
  profileEditor.commitName('Golfer');setStored('golf-name',playerName());setOpening(true,ROOM_TEXT.connecting);
  isHost=asHost;isOnline=true;seat=asHost?'host':resume?.seat||makeId();resetTiming();
  const cfg=config();
  if(asHost){room=resume?.room||makeRoom(cfg,[member(playerName(),'host'),...botSeats(+$('bots').value,$('difficulty').value)],code);for(const p of room.match?.players||[])if(!Number.isFinite(p.readyAt))p.readyAt=room.match.started;}
  else room=null;
  try {
    const t=await openRoom(asHost,code,seat,(from,msg)=>{if(generation!==joinGeneration)return;(asHost?onHostPacket:onGuestPacket)(from,msg);},localRelay);
    if(generation!==joinGeneration){t.close();return;}
    pipe=t;
    if(asHost){room.code=t.code;initChat(resume);for(const p of room.members)p.seen=Date.now();saveRoom();setOpening(false);showScreen();publish();}
    else{room=makeRoom(cfg,[],code);room.version=-1;initChat(resume);lastHost=Date.now();joinDeadline=Date.now()+ROOM_TIMES.join;hello();setOpening(false);showScreen();lobbyStatus=ROOM_TEXT.joining;showLobby();}
  }catch(e){if(generation!==joinGeneration)return;room=null;pipe=null;isOnline=false;setOpening(false,String(e.message||'Relay unavailable.'));showScreen();}
}
$('host').onclick=()=>connect(true);
$('join').onclick=()=>{const c=parseCode($('joinCode').value);if(!c){setText('setupStatus',ROOM_TEXT.invalid);return;}connect(false,c);};
$('joinCode').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);};
$('resume').onclick=()=>{const s=savedSeat();if(!s||Date.now()-s.updated>6*3600000){clearSeat();showScreen();return;}if(s.name)$('name').value=s.name;connect(s.host,s.code,s);};
function pingClock(){
  if(!hostTimed||!pipe||!room||isHost||!room.members.some(p=>p.id===seat))return;
  const t0=localTime(),id=makeId();lastClockPing=t0;
  for(const [key,t] of clockRequests)if(t0-t>2500)clockRequests.delete(key);
  clockRequests.set(id,t0);pipe.send('host',{type:'clock',id});
}
function hello(){if(pipe&&room&&!isHost)pipe.send('host',{type:'hello',name:playerName(),ava:avatarChoice(playerProfile.ava),version:room.version,chatSince:chat?.cursor()??-1,courseRevision:COURSE_REVISION});}
function leave(notify=true){
  if(notify&&isOnline&&!isHost)pipe?.send('host',{type:'leave'});
  chat?.destroy();chat=null;
  const oldPipe=pipe;setTimeout(()=>oldPipe?.close(),notify?150:0);pipe=null;joinGeneration++;joinDeadline=0;
  room=null;isOnline=false;isHost=false;seat='local';pending=null;resetTiming();scoreOpen=false;replay=null;aim=null;lastUi='';lastHole='';lastPhase='';watchId=null;lobbyStatus='';clearSeat();pov=false;povAnchor=null;cancelPointer();camera.reset();
  showScreen();setOpening(false);
}
$('leaveLobby').onclick=()=>leave();$('exit').onclick=()=>{if(confirm('Leave this game?'))leave();};$('backHome').onclick=()=>leave();
let aimMode=stored('golf-aim-mode-v2',stored('golf-aim-mode','classic')),direction=null,dragging=false;
const KEY_HELP='Keyboard: left and right arrows aim, up and down change power, Enter putts.';
let pov=false,povHeading=0,povPitch=.23,povAnchor=null,povSwing=0;
let slopes=stored('golf-terrain-markers','on')!=='off';
if(!['precision','aim-controller','classic'].includes(aimMode))aimMode='classic';
$('aimMode').value=aimMode;
const isController=()=>aimMode==='aim-controller'&&!pov;
const isPrecision=()=>pov||aimMode!=='classic';
const distanceLabel=m=>m<1?Math.round(m*100)+' cm':m.toFixed(1)+' m';
function powerPercent(){return +$('powerSlider').value;}
function setPower(s){const n=s?Math.round(Math.hypot(s.x,s.y)*100):0;$('power').value=n;setText('powerText',n+'%');}
function updateAimUI(){
  $('classicPower').hidden=isPrecision();$('precisionPower').hidden=!isPrecision();$('aimStick').hidden=!isController();$('cameraStick').hidden=isController();$('lookCamera').hidden=isController()||pov;$('povCamera').setAttribute('aria-pressed',String(pov));setText('povCamera',pov?'Wide view':'Golfer POV');setText('viewStickLabel',pov?'AIM':'VIEW');canvas.setAttribute('aria-label',(pov?'Drag to aim the golfer view. ':isController()?'Drag course to rotate camera. ':'Drag backwards to aim. ')+KEY_HELP);
  $('terrainToggle').setAttribute('aria-pressed',String(slopes));
  const enabled=ready()&&!scoreOpen&&!camera.blocked();
  const hud=$('boardPower'),n=isPrecision()?powerPercent():Number($('power').value);hud.hidden=false;setText('boardPowerText',n+'%');$('boardPowerFill').style.width=n+'%';
  $('powerSlider').disabled=!enabled;$('powerDown').disabled=!enabled||powerPercent()<=2;$('powerUp').disabled=!enabled||powerPercent()>=100;
  $('putt').disabled=!enabled||!direction||dragging;$('aimStick').disabled=!enabled;
  $('cancel').disabled=!direction&&!dragging;
  setText('precisionText',powerPercent()+'%');setText('rollEstimate','Flat roll ≈ '+distanceLabel(flatRoll(powerPercent()/100)));
  const p=me(),m=match();if(p&&m){const c=currentCourse(m);setText('cupDistance','Cup '+distanceLabel(Math.hypot(c.cup.x-p.ball.x,c.cup.y-p.ball.y)/UNITS_PER_METRE));const t=terrainSummary(c,p.ball);$('terrainInfo').hidden=!slopes||!t.slopes||pov;setText('terrainInfo',(Math.abs(t.delta)<.01?'Cup level':('Cup '+(t.delta>0?'↑ ':'↓ ')+distanceLabel(Math.abs(t.delta)/UNITS_PER_METRE)))+' · '+(t.grade>.001?'On slope '+Math.round(t.grade*100)+'% grade':'Level lie'));}
}
function clearAim(){direction=null;dragging=false;aim=null;$('aimAnchor').hidden=true;setPower(null);updateAimUI();queue();}
function commitShot(s){
  const m=match(),p=me();if(!ready()||!p||scoreOpen||camera.blocked())return;
  if(pov){povAnchor={...p.ball};povSwing=performance.now();}
  const release=hostNow(),at=localTime();
  clearAim();replay=null;sfx('putt');
  if(isHost){const revision=m.revision;if(takeShot(m,seat,s,m.index,p.seq+1,release)||m.revision!==revision)publish();}
  else{
    const packet={type:'shot',match:m.id,hole:m.index,seq:p.seq+1,shot:s,release,readyAt:p.readyAt,request:makeId()};
    // Send first so expensive terrain simulation on a phone never delays transmission.
    pending={packet,at,sent:at,prediction:null,retries:0,acked:false};
    pipe.send('host',packet);
    if(hostTimed)pending.prediction=predictShot(m,seat,s,release);
    showMatch(true);queue();
  }
}
const camera=bindCamera(canvas,$('cameraStick'),$('cameraKnob'),$('lookCamera'),$('resetCamera'),$('topCamera'),{onLook:()=>{if(!pov&&dragging)cancelPointer();},direct:isController,alwaysLook:()=>pov,onRotate:(dx,dy)=>{if(!pov)return false;povHeading+=dx;povPitch=Math.max(.10,Math.min(.48,povPitch+dy));if(ready()&&!scoreOpen){direction={x:Math.cos(povHeading),y:Math.sin(povHeading)};aim=precisionShot(direction,powerPercent());}updateAimUI();queue();return true;},onPreset:()=>{if(pov){pov=false;povAnchor=null;showMatch(true);}},side:$('sideCamera'),reduced:()=>reduced.matches,canLook:()=>!dragging,redraw:()=>{updateAimUI();queue();},course:()=>match()?currentCourse(match()):COURSES[0],isVisible:()=>!!match()&&!$('game').hidden&&!document.hidden});
const cancelDrag=bindAim(canvas,{getView:camera.view,canAim:()=>!pov&&!isController()&&!camera.blocked()&&!scoreOpen,getBall:()=>ready()?me().ball:{status:'blocked',x:0,y:0},aim(s,active,marker){
  dragging=true;direction=null;aim=isPrecision()?precisionShot(s,powerPercent()):s;setPower(aim);
  const a=$('aimAnchor');a.hidden=!marker;if(marker){a.style.left=marker.x+'px';a.style.top=marker.y+'px';a.classList.toggle('in-zone',marker.cancelling);}updateAimUI();queue();
},cancel:clearAim,lock(s){
  if(!isPrecision()){commitShot(s);return;}
  if(!ready()||camera.blocked()||scoreOpen)return;
  direction=s;aim=precisionShot(direction,powerPercent());updateAimUI();queue();
}});
const cancelStick=bindAimStick($('aimStick'),$('aimKnob'),{canvas,getView:camera.view,canAim:()=>isController()&&ready()&&!scoreOpen&&!camera.blocked(),
  preview(d){dragging=true;direction=null;aim=precisionShot(d,powerPercent());updateAimUI();queue();},
  lock(d){dragging=false;direction=d;aim=precisionShot(d,powerPercent());updateAimUI();queue();},cancel:clearAim
});
function cancelPointer(){cancelDrag();cancelStick();clearAim();}
$('povCamera').onclick=()=>{
  if(!match()||!me())return;
  const previous=direction||aim;cancelPointer();pov=!pov;povAnchor=null;povSwing=0;
  if(pov){const p=me().ball,c=currentCourse(match());const d=previous||{x:c.cup.x-p.x,y:c.cup.y-p.y};
    povHeading=Math.atan2(d.y,d.x);povPitch=.23;
    if(ready()){direction={x:Math.cos(povHeading),y:Math.sin(povHeading)};aim=precisionShot(direction,powerPercent());}
  }else if(previous&&ready()&&aimMode!=='classic'){direction=previous;aim=precisionShot(direction,powerPercent());}
  camera.refresh();showMatch(true);
};
$('terrainToggle').onclick=()=>{slopes=!slopes;setStored('golf-terrain-markers',slopes?'on':'off');updateAimUI();queue();};
$('cancel').addEventListener('pointerdown',e=>{e.preventDefault();cancelPointer();});$('cancel').onclick=cancelPointer;
$('aimMode').onchange=()=>{aimMode=$('aimMode').value;setStored('golf-aim-mode-v2',aimMode);pov=false;povAnchor=null;cancelPointer();camera.refresh();showMatch(true);};
function changePower(){if(direction)aim=precisionShot(direction,powerPercent());updateAimUI();queue();}
$('powerSlider').oninput=changePower;
$('powerDown').onclick=()=>{$('powerSlider').stepDown();changePower();};
$('powerUp').onclick=()=>{$('powerSlider').stepUp();changePower();};
$('putt').onclick=()=>{if(direction&&!dragging){const s=precisionShot(direction,powerPercent());if(s)commitShot(s);}};
// Keyboard putting works in every control mode: left/right turn, up/down power, Enter putts.
canvas.addEventListener('keydown',e=>{
  if(!ready()||scoreOpen||camera.blocked()||dragging||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(direction&&!e.repeat){const s=precisionShot(direction,powerPercent());if(s)commitShot(s);}return;}
  const turn={ArrowLeft:-1,ArrowRight:1}[e.key],push={ArrowUp:1,ArrowDown:-1}[e.key];if(!turn&&!push)return;
  e.preventDefault();
  if(!direction){const b=me().ball,c=currentCourse(match()).cup;direction={x:c.x-b.x,y:c.y-b.y};}
  else if(turn){const a=Math.atan2(direction.y,direction.x)+turn*(e.shiftKey?.5:2)*Math.PI/180;direction={x:Math.cos(a),y:Math.sin(a)};if(pov)povHeading=a;}
  if(push)$('powerSlider').value=powerPercent()+push*(e.shiftKey?5:1);
  aim=precisionShot(direction,powerPercent());setPower(aim);updateAimUI();queue();
},true);
window.addEventListener('blur',cancelPointer);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPointer();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelPointer();});
camera.refresh();
function playerChip(p){
  const b=button('','player'+((watchId||seat)===p.id?' selected':''),()=>{if(!me()?.done&&p.id!==seat)return;watchId=p.id;replay=null;showMatch(true);});
  const dot=document.createElement('span');dot.className='dot';dot.style.background=p.color;
  const info=document.createElement('span');info.className='player-info';
  const name=document.createElement('span');name.className='player-name';name.textContent=p.name+(p.id===seat?' · You':'');
  const score=document.createElement('span');score.className='player-strokes';score.textContent=p.strokes+' putt'+(p.strokes===1?'':'s');
  info.append(name,score);const mark=document.createElement('span');mark.className='mark';mark.textContent=p.done?(p.finish!==null?'✓':'×'):p.flight?'↗':'';
  b.append(dot,info,mark);return b;
}
function finishCue(p){
  if(!p)return;
  if(p.outcome==='holed'){sfx(p.strokes===1?'ace':'hole');notice(p.strokes===1?'HOLE-IN-ONE!':p.strokes<currentCourse(match()).par?'Birdie!':'Nice putt!');}
  else if(p.outcome==='water'){sfx('water');notice('Masuk longkang! +1');}
  else if(p.outcome==='missed-jump'){sfx('water');notice('Aiyo, missed the jump! +2');}
  else if(p.outcome==='knocked-water'){sfx('water');notice('Knocked into the water!');}
  else if(p.outcome==='recovered'){sfx('water');notice('Out of bounds! +1');}
  else if(p.outcome==='knocked-out')notice('Barrier pushed you out. No penalty.');
  else if(p.outcome==='close')notice('Aduh! So close.');
}
function showMatch(force=false){
  const m=match(),p=me();if(!m||!p)return;
  const c=currentCourse(m),key=m.id+':'+m.index;
  if(key!==lastHole){pov=false;povAnchor=null;povSwing=0;lastHole=key;lastPhase='';scoreOpen=false;watchId=null;replay=null;lastFlights.clear();heard.clear();visuals.clear();idleViews.clear();ownIdleBlocked=false;cancelPointer();camera.reset();$('boardToast').hidden=true;}
  if(m.phase!==lastPhase){if(m.phase==='summary')sfx('finish');if(m.phase==='finished'){sfx('finish');recordResult(records,m,seat,COURSES.map(q=>q.id));}lastPhase=m.phase;}
  const k=[m.id,m.revision,watchId,pending?.packet.seq,ownIdleBlocked,isOnline&&!isHost&&Date.now()-lastHost>ROOM_TIMES.quiet].join(':');
  if(force||lastUi!==k){
    lastUi=k;setText('themeName',c.theme);setText('holeName',c.name);setText('holeCount','Hole '+(m.index+1)+' / '+m.holes.length);setText('par','Par '+c.par);setText('hint',c.hint);
    $('players').replaceChildren(...m.players.filter(q=>q.active).map(playerChip));
    const status=isOnline&&!isHost&&Date.now()-lastHost>ROOM_TIMES.quiet?'Host reconnecting…':isOnline&&!isHost&&hostTimed&&!clockSync.synced?'Syncing game…':pending?'Rolling…':m.phase!=='play'?'Round complete':p.done?(p.finish!==null?'Holed! Watch your geng.':'Out of strokes.'):p.flight?.ambient?'Barrier pushed your ball!':p.flight?'Rolling…':ownIdleBlocked?'Barrier moving your ball…':!ready()?('Waiting for '+(m.players[m.turn]?.name||'turn')):p.outcome==='water'?'Water penalty. Try again.':p.outcome==='recovered'?'Out of bounds. Try again.':p.outcome==='close'?'Almost! Your next putt.':pov?'Aim, set power, then PUTT.':isController()?'Swipe to look. Arrow shows aim, dots show roll.':isPrecision()?'Arrow shows aim, dots show roll.':'Drag to aim. Pull further for more power.';
    setText('status',status);
    $('replay').disabled=!(p.done&&lastFlights.has(watchId||seat));
    if(m.phase==='summary'||m.phase==='finished'||scoreOpen)showSummary();
    else hideSummary();
  }
  if(m.phase==='summary')setText('continueText','Next hole in '+Math.max(0,Math.ceil((m.nextAt-hostNow())/1000))+'s');
  const active=turnBased(m)?m.players[m.turn]:p;
  setText('clock',m.phase==='play'&&active?.deadline!==null&&active?.deadline!==undefined?Math.max(0,Math.ceil((active.deadline-hostNow())/1000))+'s':'');
  if(!ready()&&(aim||dragging||direction))cancelPointer();
  if(pov&&povAnchor&&ready()){povAnchor=null;povSwing=0;direction={x:Math.cos(povHeading),y:Math.sin(povHeading)};aim=precisionShot(direction,powerPercent());}
  updateAimUI();
  for(const r of m.reactions){const key=r.id+':'+r.at;if(!heard.has(key)&&hostNow()-r.at<1800){heard.add(key);notice((m.players.find(q=>q.id===r.id)?.name||'')+': '+r.text);}}
  for(const q of m.players)if(q.flight)lastFlights.set(q.id,q.flight);
  queue();
}
// The score sheet behaves as a dialog: focus moves in, stays in, and returns when it closes.
const sheet=$('summary').querySelector('.summary-sheet');let sheetReturn=null;
function hideSummary(){if($('summary').hidden)return;$('summary').hidden=true;const back=sheetReturn;sheetReturn=null;(back?.isConnected&&back.checkVisibility()?back:canvas).focus({preventScroll:true});}
function closeScores(){scoreOpen=false;const m=match();if(!m||m.phase==='play')hideSummary();}
$('summary').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('closeScores').hidden){e.preventDefault();closeScores();}
  if(e.key!=='Tab')return;
  const stops=[...sheet.querySelectorAll('button')].filter(b=>!b.hidden),last=stops.at(-1),now=document.activeElement;
  if(!stops.length||(e.shiftKey?now===stops[0]||now===sheet:now===last)){e.preventDefault();(stops.length?(e.shiftKey?last:stops[0]):sheet).focus();}
});
function showSummary(){
  const opening=$('summary').hidden;
  const m=match(),p=me(),rows=standings(m),finished=m.phase==='finished',summary=m.phase==='summary';
  $('summary').hidden=false;
  setText('summaryKicker',finished?'FINAL STANDINGS':summary?'HOLE '+(m.index+1)+' COMPLETE':'LIVE SCORECARD');
  const leaders=rows.filter(q=>q.rank===1);
  setText('summaryTitle',finished?(m.players.length===1?'Nice round!':leaders.length>1?'It’s a tie!':leaders[0].name+' wins!'):summary?(p.finish===null?'Next hole awaits':p.strokes===1?'Hole-in-one!':p.strokes<currentCourse(m).par?'Under par!':'Hole complete'):'Scorecard');
  setText('summaryNote',m.config.mode==='race'?'Highest points wins.':'Lowest total strokes wins.');
  $('standingRows').replaceChildren(...rows.map(r=>{const d=document.createElement('div');d.className='score-row ll-result-row';const rank=document.createElement('strong');rank.textContent='#'+r.rank;const name=document.createElement('span');name.textContent=r.name+(r.id===seat?' · You':'')+(r.left?' · Left':'');const score=document.createElement('strong');score.textContent=m.config.mode==='race'?r.points+' pts':r.total+' strokes';const detail=document.createElement('span');detail.className='sub';detail.textContent=r.scores.length?'Holes: '+r.scores.map(n=>n??'N/A').join(' · '):'No finished holes yet';d.append(rank,name,score,detail);return d;}));
  $('closeScores').hidden=summary||finished;$('playAgain').hidden=!finished||!isHost;$('backHome').hidden=!finished;
  if(finished)setText('continueText',isHost?'Ready for another round?': 'Waiting for host or return to clubhouse.');
  else if(!summary)setText('continueText','Game still running.');
  if(!document.querySelector('dialog[open]')&&(opening||$('summary').contains(document.activeElement)&&document.activeElement.hidden)){if(opening)sheetReturn=document.activeElement;sheet.focus({preventScroll:true});}
}
$('scorecard').onclick=()=>{cancelPointer();scoreOpen=true;showSummary();};$('closeScores').onclick=closeScores;
$('replay').onclick=()=>{const f=lastFlights.get(watchId||seat);if(f&&me()?.done){replay={f,at:hostNow(),id:watchId||seat};queue();}};
for(const [i,r] of REACTIONS.entries())$('reactions').append(button(r,'',()=>{
  const m=match();if(!m)return;
  if(isHost){if(addReaction(m,seat,i,Date.now()))publish();}
  else pipe?.send('host',{type:'reaction',match:m.id,index:i});
}));
function resize(){
  if($('game').hidden)return;
  const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;ctx.setTransform(w/WIDTH,0,0,h/HEIGHT,0,0);}
  queue();
}
function queue(){
  if(ambientTimer){clearTimeout(ambientTimer);ambientTimer=0;}
  if(!frame&&!document.hidden&&match())frame=requestAnimationFrame(render);
}
function render(){
  frame=0;const m=match(),p=me();if(!m||!p||document.hidden)return;
  camera.tick(performance.now());
  const c=currentCourse(m),now=hostNow(),effects=[],trail=[],balls=[];
  const watching=watchId||seat;
  const tick=Math.max(0,Math.floor((now-m.started)/(DT*1000)+1e-7));
  for(const q of m.players){
    if(!q.active||q.left)continue;
    const predicted=q.id===seat&&pending?.prediction;
    let f=q.flight||predicted,clock=now;
    if(replay?.id===q.id){f=replay.f;clock=f.from+(now-replay.at);if(clock>=f.to+300){replay=null;f=q.flight;clock=now;}}
    const liveTick=c.movers.length&&!replay?tick:null;
    const afterFlight=f&&!replay&&clock>=f.to;
    const lie=afterFlight?f.result:q.ball;
    let pos=f?sampleFlight(f,clock,liveTick):lie,scale=1,status=f?'rolling':lie.status;
    // The authoritative loop can run late (and guests have a release grace
    // window). Predict idle motion at the exact same tick as the rendered gate,
    // in solo, on the host, and on every guest, including between flights.
    if((isHost||hostTimed)&&(!f||afterFlight)&&m.phase==='play'&&!q.done&&c.movers.length){
      const key=[q.seq,lie.x,lie.y,lie.z,lie.status,lie.tick].join(':');
      const old=idleViews.get(q.id);
      const b=predictIdle(lie,c,tick,old?.key===key?old.ball:null);
      idleViews.set(q.id,{key,ball:b});pos=b;status=b.status;
      if(q.id===seat){
        const block=b.status!==lie.status||Math.hypot(b.x-lie.x,b.y-lie.y)>.1;
        if(block!==ownIdleBlocked){ownIdleBlocked=block;updateAimUI();}
      }
    }else{
      idleViews.delete(q.id);
      if(q.id===seat&&ownIdleBlocked){ownIdleBlocked=false;updateAimUI();}
    }
    if(f){
      if(f.result.status==='holed'&&!reduced.matches)scale=Math.max(.16,Math.min(1,(f.to-clock)/130));
      if(q.id===watching&&!reduced.matches)for(let k=(skin==='trail'&&q.id===seat?9:5);k>=1;k--){const old=sampleFlight(f,clock-k*35);if(clock-k*35>=f.from&&old&&(old.z??0)>=-.5)trail.push(old);}
      for(const e of f.events){
        const eventTime=f.from+e.tick*DT*1000,age=clock-eventTime;
        if(age>=0&&age<340&&!reduced.matches)effects.push({x:e.x??c.cup.x,y:e.y??c.cup.y,z:e.z,progress:age/340,color:e.type==='water'?'#a6efff':'#fff4b4'});
        const key=m.id+':'+m.index+':'+q.id+':'+f.from+':'+e.tick+':'+e.type;
        if(!replay&&q.id===seat&&age>=0&&age<200&&e.type==='bounce'&&!heard.has(key)){heard.add(key);sfx('bounce');}
      }
    }
    const key=f?['flight',f.from,f.points.length,f.result.x,f.result.y,f.result.status].join(':'):'lie:'+q.seq+':'+q.ball.x+':'+q.ball.y;
    if(isOnline&&!replay){
      const old=visuals.get(q.id);
      const hazard=(!f||afterFlight)&&['water','recovered','holed'].includes(lie.status);
      let visual=smoothPosition(old,pos,key,performance.now(),hazard||reduced.matches);
      // Reconciliation must never drag a ball backwards through a moving gate.
      if(c.movers.length&&!clearVisualLie(visual.pos,c,tick))visual=smoothPosition(null,pos,key,performance.now(),true);
      visuals.set(q.id,visual);pos=visual.pos;
    }
    balls.push({...pos,status,scale,color:q.color,skin:q.id===seat?skin:'classic',id:q.id});
  }
  // Draw our ball on top when several players are still at the same tee.
  balls.sort((a,b)=>Number(a.id===seat)-Number(b.id===seat));
  if(pov){
    const anchor=(p.flight||pending)&&povAnchor?povAnchor:p.ball;
    const swing=povSwing?Math.min(1,(performance.now()-povSwing)/280):-1;
    drawGolfer(ctx,c,anchor,povHeading,povPitch,balls,ready()?aim:null,p.ball,{tick,putter:ready()||((p.flight||pending)&&swing>=0&&swing<1),swing:reduced.matches?-1:swing,cssWidth:canvas.clientWidth||WIDTH});
  }else drawCourse(ctx,c,p.ball,ready()?aim:null,trail,{balls,effects,tick,time:reduced.matches?0:now,view:camera.view(),slopes,cssWidth:canvas.clientWidth||WIDTH});
  if(toastUntil && performance.now()>=toastUntil){$('boardToast').hidden=true;toastUntil=0;}
  if(camera.active()||(m.phase==='play'&&(m.players.some(q=>q.flight)||pending||[...visuals.values()].some(v=>performance.now()-v.at<120)||replay||toastUntil)))queue();
  else if(m.phase==='play'&&(c.movers.length||(!reduced.matches&&(c.water.length||c.id==='genting-down'))))
    ambientTimer=setTimeout(()=>{ambientTimer=0;queue();},33);

}
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;clearTimeout(ambientTimer);ambientTimer=0;}else{hello();showScreen();queue();}});
setInterval(()=>{
  if(!room)return;
  const now=Date.now(),m=match();
  if(isOnline&&!isHost){
    if(now-lastHeartbeat>ROOM_TIMES.beat){lastHeartbeat=now;hello();}
    if(joinDeadline&&now>joinDeadline){leave(false);setText('setupStatus','No answer from host. Check the code.');return;}
    if(localTime()-lastClockPing>(clockSync.synced?1500:250))pingClock();
    const retry=retryState(pending,localTime());
    if(retry==='expired'){pending=null;notice('No confirmation. Try again.');}
    else if(retry==='retry'){pending.sent=localTime();pending.retries++;pipe?.send('host',pending.packet);}
    else if(retry==='sync'){pending.sent=localTime();hello();}
  }
  if(isHost&&isOnline&&!m){
    const before=room.members.length,gone=here.silent(room.members.filter(q=>q.id!=='host'&&!q.bot).map(q=>q.id));room.members=room.members.filter(q=>!gone.includes(q.id));if(room.members.length!==before)publish();
  }
  if(isHost&&m){
    const before=me()?.flight,previousIndex=m.index;
    let changed=updateMatch(m,now,{network:isOnline});
    if(before&&!me()?.flight&&previousIndex===m.index)finishCue(me());
    const dropped=isOnline?here.silent(room.members.filter(q=>q.id!=='host'&&!q.bot&&!q.left).map(q=>q.id),ROOM_TIMES.drop):[];
    if(isOnline&&m.phase==='play')for(const member of room.members){
      if(dropped.includes(member.id)){member.left=true;changed=abandon(m,member.id,now,{network:true})||changed;}
    }
    if(m.phase==='play')for(const q of m.players){
      if(!q.bot||!canShoot(m,q.id,now)){botAt.delete(q.id);continue;}
      if(!botAt.has(q.id)){botAt.set(q.id,now+650+(q.seq%3)*220);continue;}
      if(now>=botAt.get(q.id)){
        const shot=botShot(q,currentCourse(m),now-m.started,q.bot);
        const revision=m.revision;changed=takeShot(m,q.id,shot,m.index,q.seq+1,now)||m.revision!==revision||changed;botAt.delete(q.id);break;
      }
    }
    if(changed)publish();
  }
  if(m)showMatch();
},150);
showRecords();setupFields();drawCourse(cover.getContext('2d'),COURSES[2],createBall(COURSES[2]));
const invite=parseCode(new URLSearchParams(location.search).get('room'));if(invite)$('joinCode').value=invite;
showScreen();


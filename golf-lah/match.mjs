import { COURSES, JUMP_PENALTY } from './courses.mjs?v=2027010213';
import { createBall, simulate, validShot, DT, stepIdle, step, moverMayReach, MAX_TICKS, safeSettle, clearVisualLie } from './physics.mjs?v=2027010213';
import { releaseTime, MAX_SHOT_AGE } from './latency.mjs?v=2027010213';
import { simulateChaos } from './chaos.mjs?v=2027010213';

export const COLORS=['#ffca54','#ff8279','#74c9ff','#bd9dff','#f9faf1','#ffac65','#59e3a6','#e78ad9'];
export const MODES={quick:3,classic:9,full:18,race:3,office:3,chaos:3,daily:3,practice:1,sudden:3};
export const REACTIONS=['Nice shot!','Aduh!','Power lah!','Longkang!','GG'];
export const HOLE_PAUSE=3000;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const precise=v=>Math.round(v*1000)/1000;
const cleanName=s=>String(s??'').trim().slice(0,18)||'Golfer';
const seedFrom=s=>[...String(s)].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
export function dailyKey(now=Date.now()){
  // Fixed Malaysia day for a common challenge irrespective of device zone.
  return new Date(now+8*3600000).toISOString().slice(0,10);
}
export function courseOrder(mode,now=Date.now(),practice=0){
  if(mode==='practice')return [clamp(Number.isInteger(practice)?practice:0,0,COURSES.length-1)];
  if(mode==='daily'){
    const start=seedFrom(dailyKey(now))%COURSES.length;
    return [start,(start+7)%COURSES.length,(start+13)%COURSES.length];
  }
  // Sample without replacement; the host shares the resulting order.
  const pool=COURSES.map((_,i)=>i), count=Math.min(pool.length,MODES[mode]??3);
  for(let i=0;i<count;i++){const j=i+Math.floor(Math.random()*(pool.length-i));[pool[i],pool[j]]=[pool[j],pool[i]];}
  return pool.slice(0,count);
}
export function settings(raw={}){
  const mode=Object.hasOwn(MODES,raw.mode)?raw.mode:'quick';
  return {mode,cap:mode==='practice'?999:[8,10,12].includes(Number(raw.cap))?Number(raw.cap):10,
    timer:mode==='practice'?0:[15,30,60,0].includes(Number(raw.timer))?Number(raw.timer):(mode==='office'?0:30),
    practice:clamp(Number.isInteger(+raw.practice)?+raw.practice:0,0,COURSES.length-1)};
}
export function createMatch(seats,raw,now=Date.now(),id=String(now)){
  if(!Array.isArray(seats)||!seats.length||seats.length>8||new Set(seats.map(p=>p.id)).size!==seats.length)throw Error('Invalid seats');
  const config=settings(raw);
  const players=seats.map((p,i)=>({id:p.id,name:cleanName(p.name),bot:p.bot||null,color:COLORS[i],scores:[],holedHistory:[],points:0,done:false,strokes:0,ball:null,flight:null,seq:0,finish:null,left:false,active:true,aces:0}));
  const m={id,config,holes:courseOrder(config.mode,now,config.practice),index:0,phase:'play',players,revision:0,started:now,nextAt:null,turn:0,deadline:null,extra:0,daily:dailyKey(now),reactions:[]};
  openHole(m,now);
  return m;
}
export const currentCourse=m=>COURSES[m.holes[m.index]];
export const turnBased=m=>m.config.mode==='office'||m.config.mode==='chaos';
export function canShoot(m,id,now=Date.now()){
  const p=m.players.find(p=>p.id===id);
  return !!p&&m.phase==='play'&&p.active&&!p.left&&!p.done&&!p.flight&&
    (!turnBased(m)||(m.players[m.turn]?.id===id&&!m.players.some(q=>q.flight&&(!q.flight.ambient||m.config.mode==='chaos'))))&&
    (p.deadline===null||now<p.deadline);
}
function deadline(m,now){return m.config.timer?now+m.config.timer*1000:null;}
// Clear ground either side of the tee. Shaped fairways have cutouts inside the
// outer bounds, so a wide Chaos line-up must not start over a drop or water.
function teeSpan(c){
  const clear=x=>clearVisualLie({x,y:c.tee.y},c,0)&&![...c.water,...(c.voids||[])].some(r=>
    x>=r.x-7&&x<=r.x+r.w+7&&c.tee.y>=r.y&&c.tee.y<=r.y+r.h);
  let from=c.tee.x,to=c.tee.x;
  while(clear(from-1))from--;
  while(clear(to+1))to++;
  return {from,to};
}
function openHole(m,now){
  m.phase='play';m.started=now;m.nextAt=null;m.turn=0;m.ambientBlockedUntil=0;
  for(const p of m.players){
    p.ball=createBall(currentCourse(m));
    if(m.config.mode==='chaos'){
      const r=teeSpan(currentCourse(m)),span=(m.players.length-1)*17;
      p.ball.x=clamp(p.ball.x-span/2,r.from,Math.max(r.from,r.to-span))+m.players.indexOf(p)*17;
      p.ball.checkpoint={x:p.ball.x,y:p.ball.y};
    }
    p.strokes=0;p.flight=null;p.readyAt=now;p.lastShotId=null;p.done=p.left||!p.active;
    p.finish=null;p.seq=0;p.deadline=turnBased(m)?null:deadline(m,now);p.outcome=p.done?'DNF':'';
  }
  if(turnBased(m)){
    const i=m.players.findIndex(p=>!p.done);m.turn=i<0?0:i;
    if(i>=0)m.players[i].deadline=deadline(m,now);
  }
  m.revision++;
}
function nextTurn(m,now){
  if(!turnBased(m))return;
  for(let i=1;i<=m.players.length;i++){
    const j=(m.turn+i)%m.players.length,p=m.players[j];
    if(!p.done&&!p.left&&p.active){m.turn=j;p.readyAt=now;p.deadline=deadline(m,m.config.mode==='chaos'?Math.max(now,m.ambientBlockedUntil||now):now);return;}
  }
}
function endPlayer(p,now,outcome){
  p.done=true;p.finish=outcome==='holed'?now:null;p.deadline=null;p.outcome=outcome;
}
// Simulate the first contact between an idle ball and a live obstacle on
// the host clock. Send the same path format as a putt so every client sees
// the push, including spectators, without per-frame network messages.
function advanceIdle(m,p,now){
  if(p.done||p.left||p.flight||!p.active)return false;
  const c=currentCourse(m),target=Math.max(0,Math.floor((now-m.started)/(DT*1000)));
  const b=p.ball;
  if(b.tick>=target)return false;
  if(!moverMayReach(b,c)){b.tick=target;return false;}
  // A resumed host may have been asleep. Catch up at most two full sweeps;
  // older stationary time cannot be replayed indefinitely on a phone.
  const window=Math.max(1,...c.movers.map(q=>q.period))*2;
  b.tick=Math.max(b.tick,target-window);
  while(b.tick<target){
    const before={...b},first=stepIdle(b,c);
    if(!first.length&&b.status===before.status&&Math.hypot(b.x-before.x,b.y-before.y)<.001)continue;
    const tick=before.tick,from=m.started+tick*DT*1000;
    const points=[[before.x,before.y,0,before.z||0]],events=[];
    // Include the rest of a short push and continue through an actual roll.
    // Use whole clock ticks even if a slow gate nudges the ball repeatedly.
    const end=Math.max(target+18,tick+21);
    const record=hits=>{
      const t=b.tick-tick;
      for(const e of hits)events.push({...e,tick:t});
      const hazard=hits.find(e=>e.type==='water'||e.type==='recovered');
      if(hits.length||moverMayReach(b,c)||t%3===0||t===1)points.push([precise(hazard?.x??b.x),precise(hazard?.y??b.y),t,precise(hazard?.z??b.z??0)]);
    };
    record(first);
    while(!['holed','water','recovered'].includes(b.status)&&
          b.tick-tick<MAX_TICKS&&(b.status==='rolling'||b.tick<end)){
      const hits=b.status==='rolling'?step(b,c):stepIdle(b,c);
      record(hits);
    }
    if(b.status==='rolling')safeSettle(b,c);
    const result={...b},duration=(b.tick-tick)*DT*1000;
    const last=points.at(-1);
    if(last[2]!==b.tick-tick)points.push([b.x,b.y,b.tick-tick,b.z||0]);
    // Restore the original lie until the host settles the flight. Unlike a
    // putt, a push does not count a stroke, consume the turn, or reset a timer.
    p.ball=before;
    const remaining=p.deadline===null?null:Math.max(0,p.deadline-from);
    p.deadline=null;
    p.flight={from,phaseTick:tick,to:from+duration,points,result,events:events.slice(0,12),ambient:true,impacted:true,remaining};
    if(m.config.mode==='chaos'){
      const active=m.players[m.turn];
      if(active!==p&&active?.deadline!==null&&active?.deadline!==undefined){
        const already=Math.max(now,m.ambientBlockedUntil||now);
        active.deadline+=Math.max(0,p.flight.to-already);
      }
      m.ambientBlockedUntil=Math.max(m.ambientBlockedUntil||0,p.flight.to);
    }
    return true;
  }
  return false;
}

export function takeShot(m,id,shot,hole,seq,now=Date.now()){
  if(!validShot(shot)||hole!==m.index||!Number.isInteger(seq)||!canShoot(m,id,now))return false;
  const p=m.players.find(p=>p.id===id);if(seq!==p.seq+1)return false;
  // Reject a putt if a barrier reached the ball since the last host update.
  let pushed=false;
  for(const q of (m.config.mode==='chaos'?m.players:[p]))pushed=advanceIdle(m,q,now)||pushed;
  if(pushed){m.revision++;if(!canShoot(m,id,now))return false;}
  const c=currentCourse(m);
  // All players use the host's course clock for moving obstacle phase. Independent
  // balls cannot interfere in normal modes. Transmit a bounded path, not frame updates.
  const ball={...p.ball,tick:Math.max(0,Math.floor((now-m.started)/(DT*1000)))};
  if(m.config.mode==='chaos'){
    const r=simulateChaos(m.players,id,shot,c,ball.tick);
    if(!r)return false;
    p.strokes++;p.seq=seq;p.deadline=null;
    const to=now+Math.max(170,Math.ceil(r.ticks*DT*1000));
    for(const state of r.states){
      const q=m.players.find(x=>x.id===state.id);
      q.flight={from:now,phaseTick:ball.tick,to,points:state.points,result:state.b,events:state.events.slice(0,12),missed:missedJump(c,state.events),impacted:q.id!==id};
    }
    m.revision++;return true;
  }
  const result=simulate(ball,shot,c,{sampleEvery:5});
  if(!result)return false;
  p.strokes++;p.seq=seq;p.deadline=null;
  const duration=Math.max(170,Math.ceil(result.state.shotTicks*DT*1000));
  const points=result.points.map(q=>c.movers.length?[precise(q.x),precise(q.y),q.tick,precise(q.z)]:[Math.round(q.x*10)/10,Math.round(q.y*10)/10,q.tick,Math.round(q.z*10)/10]);
  p.flight={from:now,phaseTick:ball.tick,to:now+duration,points,result:result.state,events:result.events.slice(0,12),missed:missedJump(c,result.events),near:result.state.status==='ready'&&result.points.some(q=>Math.hypot(q.x-c.cup.x,q.y-c.cup.y)<18)};
  m.revision++;return true;
}
export function takeTimedShot(m,id,packet,received,maxAge=MAX_SHOT_AGE){
  const p=m.players.find(q=>q.id===id);
  if(!p||!packet||packet.match!==m.id||packet.hole!==m.index||
     typeof packet.request!=='string'||!packet.request||packet.request.length>80)return false;
  // Idempotent retransmission, including after the shot has already settled.
  if(p.seq===packet.seq&&p.lastShotId===packet.request)return true;
  const at=releaseTime(packet.release,received,maxAge);
  if(at===null||packet.readyAt!==p.readyAt||at<p.readyAt||at<m.started||
     Math.floor((at-m.started)/(DT*1000))<p.ball.tick||!canShoot(m,id,at))return false;
  if(m.config.mode==='chaos'&&m.players.some(q=>!q.done&&!q.left&&q.active&&
     q.ball.tick>Math.floor((at-m.started)/(DT*1000))))return false;
  if(!takeShot(m,id,packet.shot,packet.hole,packet.seq,at))return false;
  p.lastShotId=packet.request;
  return true;
}

// Cached public clients can still putt with server receipt time; they never
// receive the late-release allowance. Partial timed packets are rejected.
export function acceptRoomShot(m,id,packet,received,maxAge=MAX_SHOT_AGE,timedPeer=false){
  if(!packet||packet.match!==m.id)return false;
  if(timedPeer||'release' in packet||'request' in packet||'readyAt' in packet)
    return takeTimedShot(m,id,packet,received,maxAge);
  return takeShot(m,id,packet.shot,packet.hole,packet.seq,received);
}

// A guest can predict the same deterministic flight without mutating any
// authoritative state. Chaos uses the same shared collision simulation.
export function predictIdle(ball,c,target,previous=null){
  const b=previous?{...previous}:{...ball};
  if(b.tick>target||b.status==='holed')return b;
  // Skip very old idle time after a suspended tab, just as the host does.
  const window=Math.max(1,...c.movers.map(q=>q.period))*2;
  b.tick=Math.max(b.tick,target-window);
  while(b.tick<target){
    if(b.status!=='rolling'&&!moverMayReach(b,c)){b.tick=target;break;}
    const old=b.tick;
    if(b.status==='rolling')step(b,c);else stepIdle(b,c);
    if(b.tick===old||b.status==='holed')break;
  }
  return b;
}
export function predictShot(m,id,shot,at){
  const copy=structuredClone(m);
  if(!takeShot(copy,id,shot,copy.index,copy.players.find(q=>q.id===id)?.seq+1,at))return null;
  return copy.players.find(q=>q.id===id)?.flight||null;
}
// A hazard only counts as a missed jump when the ball really left the ramp.
function missedJump(c,events){
  const j=c.jump,i=j?events.findIndex(e=>e.type==='air'&&e.x>=j.x-6&&e.x<=j.x+j.w+6&&e.y>=j.y-12&&e.y<=j.y+j.h):-1;
  return i>=0&&events.slice(i).some(e=>e.type==='water'||e.type==='recovered');
}
function settle(m,p,now){
  const f=p.flight;p.ball=f.result;p.flight=null;p.readyAt=now;
  if(f.ambient){
    p.outcome=p.ball.status==='water'?'knocked-water':p.ball.status==='recovered'?'knocked-out':p.ball.status;
    if(p.ball.status==='holed'){
      if(p.strokes===1)p.aces++;
      endPlayer(p,f.to,'holed');
      if(turnBased(m)&&m.players[m.turn]===p)nextTurn(m,now);
    }else if(f.remaining!==null)p.deadline=(m.config.mode==='chaos'?Math.max(now,m.ambientBlockedUntil||now):now)+f.remaining;
    else if(turnBased(m)&&m.players[m.turn]===p&&p.deadline!==null)p.deadline=deadline(m,now);
    return;
  }
  if(p.ball.status==='water'||p.ball.status==='recovered'){if(!f.impacted)p.strokes=Math.min(m.config.cap,p.strokes+(f.missed?JUMP_PENALTY:1));p.outcome=f.missed&&!f.impacted?'missed-jump':p.ball.status==='water'?(f.impacted?'knocked-water':'water'):'recovered';}
  else p.outcome=f.near?'close':p.ball.status;
  if(p.ball.status==='holed'){p.strokes=Math.max(1,p.strokes);if(p.strokes===1&&!f.impacted)p.aces++;endPlayer(p,f.to,'holed');}
  else if(p.strokes>=m.config.cap)endPlayer(p,f.to,'DNF');
  else p.deadline=turnBased(m)?null:deadline(m,now);
  if(!m.players.some(q=>q.flight&&!q.flight.ambient))nextTurn(m,now);
}
function scoreHole(m,now){
  const finishers=m.players.filter(p=>p.finish!==null);
  for(const p of m.players){
    if(!p.active){p.scores.push(null);p.holedHistory.push(false);continue;}
    const n=p.finish===null?m.config.cap:p.strokes;
    p.scores.push(n);p.holedHistory.push(p.finish!==null);
    if(m.config.mode==='race'&&p.finish!==null)p.points+=m.players.filter(q=>q.active).length-finishers.filter(q=>q.finish<p.finish).length;
  }
  m.phase='summary';m.nextAt=now+HOLE_PAUSE;m.revision++;
}
export function standings(m){
  const total=p=>p.scores.reduce((s,n)=>s+(n??0),0);
  const compare=(a,b)=>(m.config.mode==='sudden'?Number(b.active)-Number(a.active):0)||(m.config.mode==='race'?b.points-a.points:0)||a.total-b.total;
  const sorted=m.players.map(p=>({id:p.id,name:p.name,color:p.color,total:total(p),points:p.points,scores:[...p.scores],left:p.left,aces:p.aces,active:p.active})).sort((a,b)=>compare(a,b)||a.name.localeCompare(b.name));
  let rank=0;
  return sorted.map((p,i)=>{if(i===0||compare(p,sorted[i-1])!==0)rank=i+1;return {...p,rank};});
}
function extraHole(m){
  if(m.config.mode!=='sudden'||m.extra>=3)return false;
  const ranking=standings(m),ties=ranking.filter(p=>p.rank===1&&!p.left&&p.active);
  if(ties.length<2)return false;
  const ids=new Set(ties.map(p=>p.id));for(const p of m.players)p.active=ids.has(p.id);
  const remaining=COURSES.map((_,i)=>i).filter(i=>!m.holes.includes(i));if(!remaining.length)return false;
  m.holes.push(remaining[Math.floor(Math.random()*remaining.length)]);m.extra++;return true;
}
export function updateMatch(m,now=Date.now(),{network=false}={}){
  const old=m.revision;
  if(m.phase==='play'){
    for(const p of m.players)if(p.flight&&now>=p.flight.to){settle(m,p,now);m.revision++;}
    // Chaos advances idle balls inside its shared shot simulation instead,
    // avoiding two independent simulations of the same ball.
    if(m.config.mode!=='chaos'||!m.players.some(p=>p.flight&&!p.flight.ambient)){
      for(const p of m.players){
        // Commit idle contact only after a remote shot could have arrived.
        // Local play remains immediate, and putts advance their own lie to release.
        const hold=network&&(m.config.mode==='chaos'||(!p.bot&&p.id!=='host'))?MAX_SHOT_AGE:0;
        if(advanceIdle(m,p,now-hold))m.revision++;
      }
    }
    for(const p of m.players){
      if(!p.done&&!p.flight&&p.deadline!==null&&now-(network&&!p.bot&&p.id!=='host'?MAX_SHOT_AGE:0)>=p.deadline){
        p.strokes++;p.outcome='timeout';p.deadline=null;p.readyAt=now;
        if(p.strokes>=m.config.cap)endPlayer(p,now,'DNF');
        else if(!turnBased(m))p.deadline=deadline(m,now);
        nextTurn(m,now);m.revision++;
      }
    }
    if(m.players.every(p=>p.done))scoreHole(m,now);
  }
  if(m.phase==='summary'&&now>=m.nextAt){
    if(m.index+1<m.holes.length||extraHole(m)){m.index++;openHole(m,now);}
    else{m.phase='finished';m.nextAt=null;m.revision++;}
  }
  return old!==m.revision;
}
export function abandon(m,id,now=Date.now(),{network=false}={}){
  const p=m.players.find(q=>q.id===id);
  if(!p||p.left)return false;
  p.left=true;
  if(m.phase==='play'&&!p.done){p.flight=null;p.strokes=m.config.cap;endPlayer(p,now,'DNF');if(m.players[m.turn]===p)nextTurn(m,now);}
  m.revision++;updateMatch(m,now,{network});return true;
}
export function addReaction(m,id,index,now=Date.now()){
  if(!m.players.some(p=>p.id===id&&!p.left)||!REACTIONS[index])return false;
  const recent=m.reactions.findLast(r=>r.id===id);
  if(recent&&now-recent.at<1600)return false;
  m.reactions=[...m.reactions.slice(-7),{id,text:REACTIONS[index],at:now}];m.revision++;return true;
}
export function sampleFlight(f,now,courseTick=null){
  if(!f)return null;
  const t=clamp(courseTick!==null&&Number.isFinite(f.phaseTick)?courseTick-f.phaseTick:(now-f.from)/1000/DT,0,Infinity),a=f.points;
  let i=1;while(i<a.length&&a[i][2]<t)i++;
  if(i>=a.length)return {x:a.at(-1)[0],y:a.at(-1)[1],z:a.at(-1)[3]||0};
  const left=a[i-1],right=a[i],k=clamp((t-left[2])/Math.max(1,right[2]-left[2]),0,1);
  return {x:left[0]+(right[0]-left[0])*k,y:left[1]+(right[1]-left[1])*k,z:(left[3]||0)+((right[3]||0)-(left[3]||0))*k};
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES,RADIUS} from './courses.mjs';
import {createBall,DT} from './physics.mjs';
import {createMatch,takeShot,takeTimedShot,updateMatch,predictShot,predictIdle,sampleFlight,canShoot} from './match.mjs';
import {createClock,releaseTime,MAX_SHOT_AGE,retryState,smoothPosition,shotAgeBudget} from './latency.mjs';
const seats=[{id:'g',name:'Guest'},{id:'host',name:'Host'}];
const shot={x:.12,y:-.82};
function fixture(mode,index){
 const m=createMatch(seats,{mode,timer:15},1000,'match');
 m.holes[0]=index;
 const c=COURSES[index];
 for(const [i,p] of m.players.entries()){
   p.ball=createBall(c);
   if(mode==='chaos'){p.ball.x+=(i?8.5:-8.5);p.ball.checkpoint={x:p.ball.x,y:p.ball.y,z:p.ball.z};}
 }
 return m;
}
const packet=(m,at,request='test')=>({match:m.id,hole:m.index,seq:m.players[0].seq+1,readyAt:m.players[0].readyAt,request,release:at,shot});
test('all 18 holes and seven online modes: same release, prediction, authoritative result with 50/100/200/300 ms plus jitter and dropped first packet',()=>{
 let cases=0;
 for(const mode of ['quick','classic','full','race','office','chaos','sudden']){
  for(let index=0;index<COURSES.length;index++){
   const base=fixture(mode,index),at=2400,expected=structuredClone(base);
   assert.ok(takeShot(expected,'g',shot,0,1,at));
   const preview=predictShot(base,'g',shot,at);
   assert.deepEqual(preview,expected.players[0].flight);
   assert.equal(base.players[0].strokes,0);
   for(const delay of [50,100,200,300]){
    const m=structuredClone(base),p=packet(m,at);
    // First transmission is lost. Retry preserves release time; alternate jitter.
    const received=at+delay+150+(index%2?25:-20);
    updateMatch(m,received-1,{network:true});
    assert.ok(takeTimedShot(m,'g',p,received,shotAgeBudget(delay*2)),mode+' '+index+' '+delay);
    assert.deepEqual(m.players.map(q=>q.flight),expected.players.map(q=>q.flight),mode+' '+index+' '+delay);
    assert.equal(m.players[0].strokes,1);
    // ACK loss: the same request arrives again, even outside the time window.
    assert.ok(takeTimedShot(m,'g',p,received+900));
    assert.equal(m.players[0].strokes,1);
    const a=m.players[0].flight;
    assert.deepEqual(sampleFlight(a,at+100),sampleFlight(preview,at+100));
    const end=Math.max(...m.players.filter(q=>q.flight).map(q=>q.flight.to));
    updateMatch(m,end+1,{network:true});
    const settled=structuredClone(expected);updateMatch(settled,end+1,{network:true});
    const score=q=>[q.strokes,q.outcome,q.done,q.finish,q.scores,q.ball.x,q.ball.y,q.ball.status];
    assert.deepEqual(m.players.map(score),settled.players.map(score));
    cases++;
   }
  }
 }
 assert.equal(cases,504);
});
test('release clock uses two-way samples despite device offset, processing time and jitter',()=>{
 for(const delay of [50,100,200,300]){
  const clock=createClock(),offset=12000,t0=100000;
  clock.seed(t0+offset+delay,t0+2*delay);
  assert.equal(clock.synced,false);
  assert.ok(clock.sample(t0,t0+offset+delay,t0+offset+delay+9,t0+2*delay+9));
  assert.equal(clock.now(t0+2*delay+10),t0+2*delay+10+offset);
  const next=t0+2000;
  clock.sample(next,next+offset+delay+100,next+offset+delay+100,next+2*delay+100);
  assert.ok(Math.abs(clock.now(next+2*delay+101)-(next+2*delay+101+offset))<=20);
  clock.seed(1,next+2*delay+102);
  assert.ok(clock.now(next+2*delay+102)>=clock.now(next+2*delay+101));
 }
});
test('host rejects old/future/duplicate-with-other-id/invalid/stale-turn shots and does not charge strokes',()=>{
 const m=fixture('office',0),at=3000,p=packet(m,at);
 for(const invalid of [{release:at-MAX_SHOT_AGE-1},{release:at+100},{release:NaN},{readyAt:0},{hole:1},{match:'wrong'},{shot:{x:2,y:0}},{seq:99}]){
  assert.equal(takeTimedShot(m,'g',{...p,...invalid},at),false);
  assert.equal(m.players[0].strokes,0);
 }
 assert.equal(takeTimedShot(m,'host',p,at),false);
 assert.ok(takeTimedShot(m,'g',p,at+300));
 assert.equal(takeTimedShot(m,'g',{...p,request:'another'},at+400),false);
 assert.equal(m.players[0].strokes,1);
});
test('a shot released before deadline is accepted during the grace window, timeout still charges once',()=>{
 const m=fixture('office',0),deadline=m.players[0].deadline;
 updateMatch(m,deadline+300,{network:true});
 assert.ok(takeTimedShot(m,'g',packet(m,deadline-20),deadline+300));
 const late=fixture('office',0);
 updateMatch(late,deadline+MAX_SHOT_AGE+1,{network:true});
 assert.equal(late.players[0].strokes,1);assert.equal(late.turn,1);
 assert.equal(takeTimedShot(late,'g',packet(late,deadline-20),deadline+MAX_SHOT_AGE+1),false);
});
test('sliding and rotating gate timing is identical at release, even when receipt phase changes',()=>{
 let differing=0,covered=0;
 for(let index=0;index<COURSES.length;index++){
  const c=COURSES[index];
  for(const mover of c.movers){
   // Place a stationary player outside the swept rectangle and shoot toward it.
   const m=fixture('full',index),p=m.players[0],x=mover.x+mover.w/2,y=mover.y+mover.h+RADIUS+45;
   p.ball={...createBall(c),x,y,z:0,checkpoint:{x,y,z:0}};
   for(let t=0;t<4;t++){
    const at=1000+t*150+25;
    const msg={...packet(m,at),shot:{x:0,y:-.68}};
    const direct=structuredClone(m),lagged=structuredClone(m),wrong=structuredClone(m);
    if(!takeShot(direct,'g',msg.shot,0,1,at))continue;
    updateMatch(lagged,at+299,{network:true});
    assert.ok(takeTimedShot(lagged,'g',msg,at+300));
    assert.deepEqual(lagged.players[0].flight,direct.players[0].flight);
    if(takeShot(wrong,'g',msg.shot,0,1,at+300)&&JSON.stringify(wrong.players[0].flight.points)!==JSON.stringify(direct.players[0].flight.points))differing++;
    covered++;
   }
  }
 }
 assert.ok(covered>=7);assert.ok(differing>0);
});
test('retries preserve packet, smooth corrections converge and clock bounds are enforced',()=>{
 const p={at:0,sent:0,packet:{release:100,request:'fixed'}};
 assert.equal(retryState(p,149),'wait');assert.equal(retryState(p,150),'retry');
 assert.equal(retryState(p,5001),'expired');assert.equal(p.packet.release,100);
 assert.equal(shotAgeBudget(100),300);assert.equal(releaseTime(100,401,shotAgeBudget(100)),null);assert.equal(releaseTime(100,851),null);assert.equal(releaseTime(110,100),100);
 const a=smoothPosition(null,{x:10,y:20,z:0},'predicted',0);
 const b=smoothPosition(a,{x:30,y:20,z:0},'confirmed',10);
 assert.equal(b.pos.x,10);
 const c=smoothPosition(b,{x:40,y:20,z:0},'confirmed',70);
 assert.equal(c.pos.x,30);
 const d=smoothPosition(c,{x:50,y:20,z:0},'confirmed',130);
 assert.equal(d.pos.x,50);
});
test('visual idle prediction is non-mutating and follows a stationary ball hit by a gate',()=>{
 const c=COURSES.find(c=>c.id==='kl-roof'),m=c.movers[0];
 const x=m.x+m.w+RADIUS+2,y=m.y+m.h/2,ball={...createBall(c),x,y,z:0,checkpoint:{x,y,z:0}};
 const before=structuredClone(ball);
 let predicted=null,displacement=0;
 for(let tick=1;tick<=m.period;tick++){
  predicted=predictIdle(ball,c,tick,predicted);
  displacement=Math.max(displacement,Math.hypot(predicted.x-x,predicted.y-y));
 }
 assert.deepEqual(ball,before);
 assert.ok(displacement>2);
});
test('local relay delivers a retried timestamped packet after loss and duplicate delivery without double scoring',async()=>{
 globalThis.window??={};
 const {openRoom}=await import('./rooms.mjs');
 const m=fixture('full',9),at=2400,msg=packet(m,at);
 let host,guest,ackCount=0,resolveAck;
 const acked=new Promise(resolve=>resolveAck=resolve);
 try{
  host=await openRoom(true,'','host',(from,p)=>{
   const accepted=takeTimedShot(m,from,p,at+275,shotAgeBudget(200));
   assert.ok(accepted);
   // Drop first acknowledgement. The retransmission must still be accepted.
   if(++ackCount===2)host.send(from,{accepted,seq:m.players[0].seq,strokes:m.players[0].strokes});
  },true);
  guest=await openRoom(false,host.code,'g',(from,p)=>resolveAck(p),true);
  // First shot dropped; send the original release/sequence twice on the relay.
  await new Promise(r=>setTimeout(r,150));await guest.send('host',msg);
  await new Promise(r=>setTimeout(r,150));await guest.send('host',msg);
  const reply=await Promise.race([acked,new Promise(r=>setTimeout(()=>r(null),800))]);
  assert.deepEqual(reply,{accepted:true,seq:1,strokes:1});
 }finally{guest?.close();host?.close();}
});

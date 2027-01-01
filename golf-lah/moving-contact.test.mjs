import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES,RADIUS} from './courses.mjs';
import {createBall,step,stepIdle,DT,obstacleAt,MAX_SPEED,clearVisualLie} from './physics.mjs';
import {heightAt} from './terrain.mjs';
import {createMatch,updateMatch,takeShot,canShoot,sampleFlight,predictIdle,MODES} from './match.mjs';

const at=(c,x,y)=>({...createBall(c),x,y,z:heightAt(c,{x,y}),checkpoint:{x,y,z:heightAt(c,{x,y})}});
const tick=(b,c)=>b.status==='rolling'?step(b,c):stepIdle(b,c);
const distance=(p,r)=>{
 const cx=r.x+r.w/2,cy=r.y+r.h/2,cs=Math.cos(r.angle||0),sn=Math.sin(r.angle||0);
 const dx=p.x-cx,dy=p.y-cy,x=dx*cs+dy*sn,y=-dx*sn+dy*cs;
 return Math.hypot(Math.max(0,Math.abs(x)-r.w/2),Math.max(0,Math.abs(y)-r.h/2));
};
const legal=(b,c)=>{
 assert.ok(Number.isFinite(b.x)&&Number.isFinite(b.y)&&Number.isFinite(b.z));
 assert.ok(b.x>=c.bounds.x+RADIUS-.002&&b.x<=c.bounds.x+c.bounds.w-RADIUS+.002);
 assert.ok(b.y>=c.bounds.y+RADIUS-.002&&b.y<=c.bounds.y+c.bounds.h-RADIUS+.002);
 assert.ok(Math.hypot(b.vx,b.vy)<=MAX_SPEED+.002);
 for(const r of [...c.walls,...c.movers.map(m=>obstacleAt(m,b.tick))])
   if(b.z<=heightAt(c,b)+.06)assert.ok(distance(b,r)>=RADIUS-.002,c.id+' overlaps barrier at '+b.tick);
};
const approach=m=>m.spin?{x:m.x+m.w-5,y:m.y+m.h+RADIUS+2}:{x:m.x+m.w+RADIUS+2,y:m.y+m.h/2};
test('each moving gate on the 18 courses pushes a ball sitting still, with no false penalties or overlap',()=>{
 let count=0;
 for(const c of COURSES){
   if(!c.movers.length){
     const b=createBall(c);for(let t=0;t<120;t++)stepIdle(b,c);
     assert.equal(b.x,c.tee.x);assert.equal(b.y,c.tee.y);continue;
   }
   for(const m of c.movers){
     count++;const p=approach(m),b=at(c,p.x,p.y);let max=0;
     legal(b,c);
     for(let t=0;t<m.period;t++){
       const old={...b},events=tick(b,c);
       assert.ok(!events.some(e=>e.type==='recovered'),c.id);
       if(!['water','holed'].includes(b.status))assert.ok(Math.hypot(b.x-old.x,b.y-old.y)<MAX_SPEED*DT+1,c.id+' teleported');
       max=Math.max(max,Math.hypot(b.x-p.x,b.y-p.y));
       if(b.status==='water'||b.status==='holed')break;
       legal(b,c);
     }
     assert.ok(max>2,c.id+' gate failed to move idle ball');
   }
 }
 assert.ok(count>=7);
});
const flat={...COURSES[0],id:'pinch',bounds:{x:0,y:0,w:160,h:160},tee:{x:20,y:140},cup:{x:20,y:20,r:11},walls:[],water:[],voids:[],surfaces:[],terrain:[],movers:[{x:50,y:60,w:30,h:20,axis:'x',travel:85,period:220}]};
test('closing gate pushes a ball along perimeter towards a free opening, not back to the tee',()=>{
 const b=at(flat,153,70);
 for(let i=0;i<220;i++){
   const before={...b};const hits=tick(b,flat);
   assert.ok(!hits.some(e=>e.type==='recovered'));
   assert.ok(Math.hypot(b.x-before.x,b.y-before.y)<29,'teleport');
   legal(b,flat);
 }
 assert.ok(Math.abs(b.y-70)>10);
 assert.ok(Math.hypot(b.x-flat.tee.x,b.y-flat.tee.y)>45);
});
test('host broadcasts a deterministic ambient flight with unchanged stroke and sequence, and pauses the existing timer',()=>{
 const idx=COURSES.findIndex(c=>c.id==='kl-roof'),c=COURSES[idx],p=approach(c.movers[0]);
 const m=createMatch([{id:'h',name:'Host'},{id:'g',name:'Guest'}],{mode:'practice',practice:idx},1000,'ambient');
 m.config.timer=15;m.players[0].deadline=16000;m.players[0].ball=at(c,p.x,p.y);m.players[0].strokes=2;m.players[0].seq=2;
 const clone=structuredClone(m);
 let now=1000;
 while(!m.players[0].flight&&now<4000){now+=25;updateMatch(m,now);updateMatch(clone,now);}
 assert.deepEqual(m,clone);
 const q=m.players[0],f=q.flight;
 assert.ok(f?.ambient);assert.ok(f.points.length>2);assert.equal(q.strokes,2);assert.equal(q.seq,2);
 assert.equal(q.deadline,null);assert.equal(canShoot(m,'h',now),false);assert.equal(canShoot(m,'g',now),true);
 const guest=structuredClone(f);assert.deepEqual(sampleFlight(guest,now),sampleFlight(f,now));
 assert.equal(takeShot(m,'h',{x:0,y:-.2},0,3,now),false);
 updateMatch(m,Math.ceil(f.to));assert.equal(q.strokes,2);assert.equal(q.seq,2);
 if(q.flight===null)assert.ok(q.deadline>=Math.ceil(f.to)+f.remaining);
});
test('barriers can push a stationary ball into the cup without a player shot',()=>{
 const c=COURSES.find(c=>c.id==='kl-roof'),mover=c.movers[0],p=approach(mover);
 const testCourse={...c,water:[],walls:[],voids:[],terrain:[],movers:[{...mover,period:1000}],cup:{x:p.x+15,y:p.y,r:11}};
 const b=at(testCourse,p.x,p.y);
 for(let t=0;t<1000&&b.status!=='holed';t++)tick(b,testCourse);
 assert.equal(b.status,'holed');
});
test('Office keeps the current player free to putt; Chaos waits without burning their clock',()=>{
 const idx=COURSES.findIndex(c=>c.id==='kl-roof'),c=COURSES[idx],p=approach(c.movers[0]);
 for(const mode of ['office','chaos']){
   const m=createMatch([{id:'h',name:'Host'},{id:'g',name:'Guest'}],{mode:'practice',practice:idx},1000,mode);
   m.config.mode=mode;m.config.timer=15;m.players[0].deadline=16000;m.players[1].deadline=null;
   m.players[1].ball=at(c,p.x,p.y);
   let now=1000;
   while(!m.players[1].flight&&now<4000){now+=25;updateMatch(m,now);}
   assert.ok(m.players[1].flight?.ambient);
   assert.equal(m.turn,0);assert.equal(m.players[1].strokes,0);
   assert.equal(canShoot(m,'h',now),mode==='office');
   if(mode==='chaos')assert.ok(m.players[0].deadline>16000);
   else assert.equal(m.players[0].deadline,16000);
 }
});

test('fast sweep and repeated impacts retain momentum and legal contact',()=>{
 for(const spin of [false,true]){
  const mover=spin?{x:45,y:74,w:70,h:12,spin:true,period:24}:{x:25,y:68,w:20,h:24,axis:'x',travel:105,period:24};
  const c={...flat,id:'fast-'+spin,movers:[mover]};
  const p=spin?{x:105,y:94}:{x:55,y:80},b=at(c,p.x,p.y);
  let contacts=0,maxSpeed=0;
  for(let i=0;i<240;i++){
   const hits=tick(b,c);
   contacts+=hits.filter(e=>e.type==='bounce').length;
   maxSpeed=Math.max(maxSpeed,Math.hypot(b.vx,b.vy));
   assert.ok(!hits.some(e=>e.type==='recovered'));
   legal(b,c);
  }
  assert.ok(contacts>1,'expected repeated impacts');
  assert.ok(maxSpeed>50,'expected momentum transfer');
 }
});


test('live course-clock ambient paths and late snapshots stay clear of every moving barrier in every mode',()=>{
 let cases=0;
 for(const [index,c] of COURSES.entries())for(const mover of c.movers){
  const p=approach(mover);
  for(const mode of Object.keys(MODES))for(const delay of [50,100,200,300]){
   const m=createMatch([{id:'host',name:'Host'},{id:'guest',name:'Guest'}],{mode,timer:0},1000,'contact');
   m.holes=[index];m.players[0].ball=at(c,c.tee.x,c.tee.y);
   const q=m.players[1];q.ball=at(c,p.x,p.y);q.strokes=2;q.seq=2;
   const original=structuredClone(q.ball),initial=structuredClone(m);
   let view=initial,queue=[],prediction=null,key=null,moved=false;
   for(let t=1;t<=mover.period+100;t++){
    const now=1000+t*DT*1000;
    if(t%18===0&&updateMatch(m,now,{network:true}))queue.push({at:now+delay,state:structuredClone(m)});
    while(queue.length&&queue[0].at<=now)view=queue.shift().state;
    const player=view.players[1],f=player.flight,after=f&&now>=f.to,lie=after?f.result:player.ball;
    let pos;
    if(f&&!after)pos=sampleFlight(f,now,t);
    else{
     const nextKey=[lie.x,lie.y,lie.tick,lie.status].join(':');
     prediction=predictIdle(lie,c,t,key===nextKey?prediction:null);key=nextKey;pos=prediction;
    }
    moved ||= Math.hypot(pos.x-original.x,pos.y-original.y)>2;
    assert.ok(clearVisualLie(pos,c,t)||pos.status==='holed',c.id+' '+mode+' '+delay+' tick '+t);
    assert.equal(q.strokes,2);assert.equal(q.seq,2);
   }
   assert.ok(moved,c.id+' must push on delayed client');
   cases++;
  }
 }
 assert.equal(cases,7*Object.keys(MODES).length*4);
});

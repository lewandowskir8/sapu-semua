import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from './courses.mjs';
import { createBall,startShot,step,simulate } from './physics.mjs';
import {heightAt} from './terrain.mjs';
import {aimGuide} from './guide.mjs';
import {viewPoint,worldPoint,lift} from './projection.mjs';
import {createMatch,takeShot,sampleFlight,updateMatch} from './match.mjs';

test('true uphill/downhill, predictable slope reversal and elevated cup height',()=>{
  const c={...COURSES[0],bounds:{x:0,y:0,w:300,h:600},tee:{x:150,y:380},cup:{x:280,y:25,r:10},walls:[],water:[],voids:[],surfaces:[],movers:[],
    terrain:[{x:0,y:0,w:300,h:200,from:80,to:80},{x:0,y:200,w:300,h:200,from:80,to:0}]};
  const ball=createBall(c);assert.equal(ball.z,8);assert.equal(heightAt(c,c.cup),80);
  const shot=startShot(ball,{x:0,y:-.16});let highest=shot.z,reverse=false;
  while(shot.status==='rolling'){step(shot,c);highest=Math.max(highest,shot.z);if(shot.vy>10)reverse=true;}
  assert.ok(highest>ball.z);assert.ok(reverse);assert.ok(shot.y>ball.y);
  const high={...c,tee:{x:150,y:100},cup:{x:150,y:60,r:11}};
  const r=simulate(createBall(high),{x:0,y:-.25},high);assert.equal(r.state.status,'holed');assert.equal(r.state.z,80);
});
test('real launch above ramp, landing and failed jump into ditch',()=>{
  const c=COURSES[16],b=createBall(c);
  const low=simulate(b,{x:0,y:-.4},c),high=simulate(b,{x:0,y:-.65},c);
  assert.equal(low.state.status,'water');assert.equal(low.state.y,b.y);
  assert.equal(high.state.status,'ready');assert.ok(high.events.some(e=>e.type==='air'));assert.ok(high.events.some(e=>e.type==='land'));
  assert.ok(high.points.some(p=>p.z>heightAt(c,p)+15));assert.ok(high.state.y<333);assert.equal(high.state.z,heightAt(c,high.state));
  assert.deepEqual(high,simulate(b,{x:0,y:-.65},c));
});
test('ground-relative flight height survives host trace and interpolation',()=>{
  const m=createMatch([{id:'h',name:'Host'}],{mode:'practice',practice:16},0,'height');
  assert.ok(takeShot(m,'h',{x:0,y:-.65},0,1,1000));
  const f=m.players[0].flight;assert.ok(f.points.some(p=>p[3]>60));
  const peak=f.points.reduce((a,b)=>a[3]>b[3]?a:b),sample=sampleFlight(f,f.from+peak[2]*1000/120);
  assert.ok(Math.abs(sample.z-peak[3])<.1);updateMatch(m,f.to);assert.equal(m.players[0].ball.z,0);
});
test('irregular course drop restores safe lie with recovery event',()=>{
  const c={...COURSES[0],walls:[],water:[],terrain:[],voids:[{x:85,y:300,w:310,h:24}]};
  const b=createBall(c),r=simulate(b,{x:0,y:-.9},c);
  assert.equal(r.state.status,'recovered');assert.equal(r.state.x,b.x);assert.equal(r.state.y,b.y);
});
test('guide length is power-dependent, matches simulation first bank and never reveals cup endpoint',()=>{
  const c={...COURSES[0],walls:[{x:85,y:480,w:310,h:20}],terrain:[],voids:[],water:[],movers:[]};
  const b=createBall(c),short=aimGuide(b,{x:0,y:-.3},c),long=aimGuide(b,{x:0,y:-.9},c);
  const length=g=>g.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-g.points[i].x,p.y-g.points[i].y),0);
  assert.ok(length(long)>length(short));assert.ok(long.bounce);
  const r=simulate(b,{x:0,y:-.9},c,{sampleEvery:3,limit:96});
  assert.deepEqual(long.bounce,r.points.find(p=>p.bounces));
  assert.ok(long.points.every(p=>Math.hypot(p.x-c.cup.x,p.y-c.cup.y)>c.cup.r+4));
});
test('elevation shifts vertical screen position while aim remains inverse on ground plane',()=>{
  const p={x:240,y:400},flat=viewPoint(p),raised=viewPoint({...p,z:60});
  assert.equal(flat.x,raised.x);assert.ok(raised.y<flat.y-40);
  assert.ok(Math.hypot(worldPoint(flat).x-p.x,worldPoint(flat).y-p.y)<1e-8);
  const shifted=viewPoint(lift(p,60));assert.ok(Math.hypot(shifted.x-raised.x,shifted.y-raised.y)<1e-8);
});

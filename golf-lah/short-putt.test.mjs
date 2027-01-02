import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, RADIUS } from './courses.mjs';
import { createBall, simulate, launchSpeed, MAX_SPEED, clearVisualLie } from './physics.mjs';
import { heightAt } from './terrain.mjs';
import { flatRoll, precisionShot } from './input.mjs';
import { createMatch, takeShot, takeTimedShot, predictShot, updateMatch, canShoot, MODES } from './match.mjs';

const at=(c,p)=>({...createBall(c),...p,z:heightAt(c,p),checkpoint:{...p,z:heightAt(c,p)}});
const inRect=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
// Find an unobstructed, level grass approach (not a sand or uphill test).
function approach(c,d){
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a);
  const point=t=>({x:c.cup.x+dx*t,y:c.cup.y+dy*t});
  if(Array.from({length:d+1},(_,j)=>point(j)).every(p=>
   clearVisualLie({...p,z:heightAt(c,p)},c,0)&&
   Math.abs(heightAt(c,p)-heightAt(c,c.cup))<.001&&
   ![...c.water,...c.voids,...c.surfaces].some(r=>inRect(p,r))))return {p:point(d),dir:{x:-dx,y:-dy}};
 }
 throw Error('No level approach '+c.id);
}
test('power curve is monotonic, 2% and 40–100% unchanged; short roll estimate agrees with physics',()=>{
 let prev=0;
 for(let i=1;i<=100;i++){
  const v=launchSpeed(i/100);
  assert.ok(v>prev);prev=v;
  if(i<=2||i>=40)assert.ok(Math.abs(v-MAX_SPEED*i/100)<1e-8);
 }
 const c={...COURSES[0],bounds:{x:0,y:0,w:1000,h:1000},terrain:[],walls:[],cup:{x:400,y:60,r:10.5}};
 for(const power of [.02,.1,.2,.5,1]){
  const b=at(c,{x:240,y:850}),s=simulate(b,{x:0,y:-power},c);
  assert.ok(Math.abs((b.y-s.state.y)/40-flatRoll(power))<.025);
 }
 assert.ok(flatRoll(.1)>.65);
 assert.ok(flatRoll(.2)>1.65);
});
test('10% from 25–35 units and 20% from 50–60 units sink clean grass putts on all 18 courses',()=>{
 for(const c of COURSES)for(const [d,power] of [[20,10],[25,10],[35,10],[35,20],[50,20],[60,20],[10,20]]){
  const {p,dir}=approach(c,d),b=at(c,p),shot=precisionShot(dir,power);
  const r=simulate(b,shot,c);
  assert.equal(r.state.status,'holed',c.id+' '+d+' '+power);
  assert.ok(r.state.shotTicks<120,c.id);
 }
});
test('slope-wall lies from Highland Switchback and Cable Car Drop settle and permit a sideways putt',()=>{
 for(const [id,x,y] of [['genting-switch',160,413-RADIUS],['genting-down',100,220-RADIUS]]){
  const c=COURSES.find(c=>c.id===id),b=at(c,{x,y});
  // A gentle putt into the wall must finish without chatter or penalty.
  const into=simulate(b,{x:0,y:.02},c);
  assert.equal(into.state.status,'ready',id);
  assert.ok(into.state.shotTicks<=2,id);
  assert.ok(Math.abs(into.state.y-y)<.01,id);
  const m=createMatch([{id:'host',name:'Host'}],{mode:'practice',practice:COURSES.indexOf(c)},1000,'slope');
  const p=m.players[0];p.ball=into.state;
  assert.ok(takeShot(m,p.id,{x:.1,y:0},0,1,2000));
  assert.ok(p.flight.events.every(e=>e.type!=='bounce'),id);
  assert.ok(p.flight.result.x-x>30,id);
  assert.ok(Math.abs(p.flight.result.y-y)<.01,id);
  updateMatch(m,p.flight.to+1);
  assert.ok(canShoot(m,p.id,3000),id);
  assert.equal(p.strokes,1);
  assert.equal(p.ball.status,'ready');
  assert.ok(clearVisualLie(p.ball,c,p.ball.tick));
 }
});
test('near-cup short putts agree in every mode at 50/100/200/300 ms latency',()=>{
 let checked=0;
 for(const [i,c] of COURSES.entries())for(const mode of Object.keys(MODES))for(const [d,power] of [[25,10],[60,20]]){
  const {p,dir}=approach(c,d),m=createMatch([{id:'guest',name:'Guest'},{id:'host',name:'Host'}],{mode,timer:0},1000,'putt');
  m.holes=[i];m.players[0].ball=at(c,p);m.players[1].ball=createBall(c);
  const shot=precisionShot(dir,power),release=2200;
  const expected=predictShot(m,'guest',shot,release);
  assert.equal(expected.result.status,'holed',c.id+' '+mode);
  for(const delay of [50,100,200,300]){
   const copy=structuredClone(m),q=copy.players[0];
   updateMatch(copy,release+delay-1,{network:true});
   assert.ok(takeTimedShot(copy,'guest',{match:copy.id,hole:0,seq:1,readyAt:q.readyAt,request:'short',release,shot},release+delay));
   assert.deepEqual(q.flight,expected);
   updateMatch(copy,Math.max(q.flight.to,release+delay)+1,{network:true});
   assert.equal(q.strokes,1);assert.equal(q.ball.status,'holed');checked++;
  }
 }
 assert.equal(checked,1296);
});

test('close cup capture remains directional: lip misses and overpowered shots do not magically sink',()=>{
 const c={...COURSES[0],bounds:{x:0,y:0,w:300,h:350},terrain:[],walls:[],water:[],voids:[],surfaces:[],movers:[],cup:{x:150,y:120,r:10.5}};
 const start=at(c,{x:150,y:150});
 for(const p of [10,20]){
  assert.equal(simulate(start,precisionShot({x:0,y:-1},p),c).state.status,'holed');
  const wrong=simulate(start,precisionShot({x:.65,y:-1},p),c);
  assert.notEqual(wrong.state.status,'holed');
 }
 const glancing=at(c,{x:160.5,y:150});
 assert.notEqual(simulate(glancing,{x:0,y:-.2},c).state.status,'holed');
 const blocked={...c,walls:[{x:125,y:132,w:50,h:3}]};
 assert.notEqual(simulate(at(blocked,{x:150,y:150}),{x:0,y:-.2},blocked).state.status,'holed');
 const fast={...start,vx:0,vy:0};
 const trace=simulate(fast,{x:0,y:-1},c);
 assert.ok(trace.points.some(p=>p.y<c.cup.y-10),'a fast shot crosses the cup before it can stop');
});
test('all compass approaches: perfectly aimed 20% putts from 50 and 60 units reach the cup',()=>{
 let tested=0;
 for(const c of COURSES)for(const d of [50,60])for(let i=0;i<16;i++){
   const a=i*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a),point=t=>({x:c.cup.x+dx*t,y:c.cup.y+dy*t});
   if(!Array.from({length:d+1},(_,j)=>point(j)).every(p=>clearVisualLie({...p,z:heightAt(c,p)},c,0)&&Math.abs(heightAt(c,p)-heightAt(c,c.cup))<.001&&![...c.water,...c.voids,...c.surfaces].some(r=>inRect(p,r))))continue;
   const result=simulate(at(c,point(d)),precisionShot({x:-dx,y:-dy},20),c);
   assert.equal(result.state.status,'holed',c.id+' '+d+' angle '+i);tested++;
 }
 assert.ok(tested>=360,'enough level and clear approaches: '+tested);
 console.log('Close-putt compass cases:',tested);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES,RADIUS } from './courses.mjs';
import { groundAt,heightAt,wallSections } from './terrain.mjs';
import { createBall,startShot,step,simulate,MAX_TICKS } from './physics.mjs';
import { createMatch,takeShot,updateMatch } from './match.mjs';
const near=(a,b,t=.002)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
const dist=(p,r)=>{
 const dx=p.x-r.x-r.w/2,dy=p.y-r.y-r.h/2,cs=Math.cos(r.angle||0),sn=Math.sin(r.angle||0);
 return Math.hypot(Math.max(0,Math.abs(dx*cs+dy*sn)-r.w/2),Math.max(0,Math.abs(-dx*sn+dy*cs)-r.h/2));
};
const legal=(p,c)=>p.x>=c.bounds.x+RADIUS-.001&&p.y>=c.bounds.y+RADIUS-.001&&p.x<=c.bounds.x+c.bounds.w-RADIUS+.001&&p.y<=c.bounds.y+c.bounds.h-RADIUS+.001&&
 ![...c.voids,...c.water].some(r=>inside(p,r))&&c.walls.every(w=>dist(p,w)>=RADIUS-.001);
const at=(c,p)=>({...createBall(c),...p,z:heightAt(c,p),checkpoint:{...p,z:heightAt(c,p)}});
test('all 18: stationary wall and corner lies, low power contact and max power impacts',()=>{
 for(const c of COURSES){
  const b=c.bounds,cases=[];
  for(const x of [b.x+RADIUS,b.x+b.w-RADIUS])for(const y of [b.y+RADIUS,b.y+b.h-RADIUS,b.y+b.h/4,b.y+b.h/2,b.y+b.h*3/4])cases.push([{x,y},{x:x<b.x+b.w/2?-1:1,y:0}]);
  for(const w of c.walls){
   const cs=Math.cos(w.angle||0),sn=Math.sin(w.angle||0),cx=w.x+w.w/2,cy=w.y+w.h/2;
   const face=(x,y,nx,ny)=>cases.push([{x:cx+x*cs-y*sn,y:cy+x*sn+y*cs},{x:nx*cs-ny*sn,y:nx*sn+ny*cs}]);
   for(const side of [-1,1]){
    face(0,side*(w.h/2+RADIUS),0,-side);
    face(side*(w.w/2+RADIUS),0,-side,0);
   }
  }
  let checked=0;
  for(const [p,d] of cases){
   if(!legal(p,c))continue;
   checked++;
   const ball=at(c,p);assert.deepEqual(step(ball,c),[]);near(ball.z,heightAt(c,ball));
   const soft=simulate(ball,{x:d.x*.02,y:d.y*.02},c);
   assert.notEqual(soft.state.status,'recovered',c.id+' '+JSON.stringify({p,d,events:soft.events}));
   if(soft.state.status==='ready'){
    near(soft.state.z,heightAt(c,soft.state));assert.ok(legal(soft.state,c),c.id);
    assert.ok(startShot(soft.state,{x:-d.x*.1,y:-d.y*.1}),c.id);
   }
   const fast=startShot(ball,{x:d.x*.999999999,y:d.y*.999999999}),events=step(fast,c);
   assert.ok(!events.some(e=>e.type==='recovered'),c.id);
   if(fast.status==='rolling'||fast.status==='ready')assert.ok(legal(fast,c),c.id);
  }
  assert.ok(checked>=2,c.id);
 }
});
test('Bukit Climb: ball rests against uphill barrier and next shot costs only one stroke',()=>{
 const c=COURSES.find(c=>c.id==='genting-rise'),w=c.walls[1];
 const p={x:w.x+w.w/2,y:w.y-RADIUS},ball=at(c,p);
 const result=simulate(ball,{x:0,y:.02},c);
 assert.equal(result.state.status,'ready');near(result.state.y,p.y,.15);near(result.state.z,heightAt(c,result.state));
 assert.ok(result.state.shotTicks<MAX_TICKS);
 const idx=COURSES.indexOf(c),m=createMatch([{id:'h',name:'Host'}],{mode:'practice',practice:idx},0,'wall');
 m.players[0].ball=ball;assert.ok(takeShot(m,'h',{x:0,y:.02},0,1,1000));updateMatch(m,m.players[0].flight.to);
 assert.equal(m.players[0].strokes,1);assert.equal(m.players[0].ball.status,'ready');
});
test('every elevated barrier segment meets its terrain plane with exact collision height',()=>{
 for(const c of COURSES)for(const r of c.walls){
  let area=0;
  for(const {base,top} of wallSections(c,r)){
   const x=base.reduce((s,p)=>s+p.x,0)/base.length,y=base.reduce((s,p)=>s+p.y,0)/base.length,g=groundAt(c,x,y);
   for(let i=0;i<base.length;i++){const p=base[i],q=base[(i+1)%base.length];near(p.z,g.z+g.gx*(p.x-x)+g.gy*(p.y-y));near(top[i].z-p.z,r.height||24);area+=(p.x*q.y-q.x*p.y)/2;}
  }
  near(area,r.w*r.h);
 }
});

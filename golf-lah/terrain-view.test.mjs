import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, WIDTH, HEIGHT } from './courses.mjs';
import { groundAt, heightAt } from './terrain.mjs';
import { terrainGeometry, downhill, terrainSummary, cameraDepth } from './terrain-view.mjs';
import { orbitView, viewPoint, worldPoint, blendCamera, DEFAULT_CAMERA, SIDE_CAMERA } from './projection.mjs';
import { shotFromDrag } from './input.mjs';

const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
test('all 18 terrain meshes cover only the playable footprint with exact physics gradients',()=>{
 for(const c of COURSES){
  const g=terrainGeometry(c),b=c.bounds;assert.equal(g,terrainGeometry(c));assert.ok(g.tops.length>0&&g.tops.length<1500,c.id);
  let area=0;
  for(const t of g.tops){area+=t.w*t.h;assert.ok(!c.voids.some(r=>inside(t.mid,r)),c.id);const h=groundAt(c,t.mid.x,t.mid.y);near(t.mid.z,h.z);near(t.gx,h.gx);near(t.gy,h.gy);
   for(const p of t.points)near(p.z,h.z+(p.x-t.mid.x)*h.gx+(p.y-t.mid.y)*h.gy);
   assert.equal(t.surface==='water',c.water.some(r=>inside(t.mid,r)),c.id);
  }
  const voidArea=c.voids.reduce((n,r)=>n+Math.max(0,Math.min(b.x+b.w,r.x+r.w)-Math.max(b.x,r.x))*Math.max(0,Math.min(b.y+b.h,r.y+r.h)-Math.max(b.y,r.y)),0);
  near(area,b.w*b.h-voidArea);
  for(const f of g.faces){assert.ok(f.points.every(p=>Number.isFinite(p.z)));assert.ok(f.points[0].z>=f.points[3].z&&f.points[1].z>=f.points[2].z);}
  for(const r of g.rails)assert.ok(r.a.x===b.x&&r.b.x===b.x||r.a.x===b.x+b.w&&r.b.x===b.x+b.w||r.a.y===b.y&&r.b.y===b.y||r.a.y===b.y+b.h&&r.b.y===b.y+b.h);
 }
});
test('continuous ramps have no internal fake cliff; narrow raised platforms and valley have exposed edges',()=>{
 for(const c of COURSES.filter(c=>['paddy-putt','genting-rise','genting-down','genting-switch'].includes(c.id))){
  const g=terrainGeometry(c);
  assert.equal(g.faces.filter(f=>!f.outer).length,0,c.id);
 }
 const c=COURSES.find(c=>c.id==='genting-down'),g=terrainGeometry(c);
 assert.ok(g.faces.some(f=>f.outer&&f.points[0].z>=70&&f.points[3].z===-62));
 const x=c.bounds.x+200;near(heightAt(c,{x,y:595}),70);near(heightAt(c,{x,y:310}),0);near(heightAt(c,{x,y:120}),42);
 const hump=COURSES.find(c=>c.id==='genting-switch');near(heightAt(hump,{x,y:275}),60);near(heightAt(hump,{x,y:450}),0);
});
test('downhill indicators point against physics gradient; flat grass stays unmarked',()=>{
 for(const c of COURSES)for(const t of terrainGeometry(c).tops){const d=downhill(t);
  if(!d){near(Math.hypot(t.gx,t.gy),0);continue;}
  near(Math.hypot(d.x,d.y),1);assert.ok(d.x*t.gx+d.y*t.gy<0);
 }
 assert.deepEqual(downhill({gx:1,gy:0}),{x:-1,y:-0,grade:1});
 for(const c of COURSES){const v=terrainSummary(c,c.tee);near(v.delta,heightAt(c,c.cup)-heightAt(c,c.tee));}
});
test('all 18 courses fit in iso, top, side and rotated views; world aim inverse is stable',()=>{
 for(const c of COURSES)for(const camera of [DEFAULT_CAMERA,SIDE_CAMERA,{yaw:0,pitch:Math.PI/2},{yaw:2.4,pitch:.45},{yaw:-2.4,pitch:1.1}]){
  const v=orbitView(c,camera);
  for(const p of terrainGeometry(c).tops.flatMap(t=>t.points).concat(terrainGeometry(c).faces.flatMap(f=>f.points),{...c.cup,z:heightAt(c,c.cup)+46})){
   const q=viewPoint(p,v);assert.ok(q.x>=0&&q.x<=WIDTH&&q.y>=0&&q.y<=HEIGHT,c.id);assert.ok(Number.isFinite(cameraDepth(p,v)));
  }
  const a={x:100,y:200},b={x:150,y:260},qa=worldPoint(viewPoint(a,v),v),qb=worldPoint(viewPoint(b,v),v);
  const one=shotFromDrag(a,b,80),two=shotFromDrag(qa,qb,80);near(one.x,two.x);near(one.y,two.y);
 }
});
test('preset interpolation follows shortest rotation and stays invertible',()=>{
 const a={yaw:Math.PI-.1,pitch:.83},b={yaw:-Math.PI+.1,pitch:.28},m=blendCamera(a,b,.5);near(m.yaw,Math.PI);near(m.pitch,.555);
 for(let i=0;i<=20;i++){const v=orbitView(COURSES[13],blendCamera(DEFAULT_CAMERA,SIDE_CAMERA,i/20));assert.ok(Math.abs(v.a*v.d-v.b*v.c)>.001);}
});

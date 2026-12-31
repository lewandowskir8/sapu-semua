import test from 'node:test';
import assert from 'node:assert/strict';
import { golferCamera, projectPoint, clipPolygon, groundMesh, NEAR } from './pov.mjs';
import { COURSES } from './courses.mjs';
import { createBall } from './physics.mjs';
import { heightAt } from './terrain.mjs';

test('golfer view has real perspective, ball near centre and distances shrink with depth',()=>{
 for(const c of COURSES){
  const ball=createBall(c),heading=Math.atan2(c.cup.y-ball.y,c.cup.x-ball.x),cam=golferCamera(ball,heading);
  const near=projectPoint({...ball,z:ball.z+7},cam),far=projectPoint({...c.cup,z:heightAt(c,c.cup)},cam);
  assert.ok(near&&far);assert.ok(Math.abs(near.x-240)<1e-8&&near.y>360&&near.y<720);
  assert.ok(near.scale>far.scale);
 }
});
test('near clipping stays finite when polygons cross or pass behind camera',()=>{
 const cam=golferCamera({x:0,y:0,z:0},0),point=(x,y,z)=>({x,y,z});
 const visible=clipPolygon([point(-110,-40,0),point(50,-40,0),point(50,40,0),point(-110,40,0)],cam);
 assert.ok(visible.length>=3&&visible.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.d>=NEAR-1e-7));
 assert.equal(clipPolygon([point(-500,-50,0),point(-500,50,0),point(-400,0,0)],cam).length,0);
});
test('perspective mesh preserves terrain gradients and excludes hazard cutouts across all holes',()=>{
 for(const c of COURSES){
  const parts=groundMesh(c);assert.ok(parts.length>0&&parts.length<5000);
  for(const part of parts){assert.ok(part.points.every(p=>Number.isFinite(p.z)));
   assert.ok(!c.voids.some(r=>part.mid.x>=r.x&&part.mid.x<=r.x+r.w&&part.mid.y>=r.y&&part.mid.y<=r.y+r.h));
  }
 }
 const cable=COURSES.find(c=>c.id==='genting-down');const vertices=groundMesh(cable).flatMap(p=>p.points);
 assert.ok(Math.max(...vertices.map(v=>v.z))>=70&&Math.min(...vertices.map(v=>v.z))===0);
});


test('golfer view renders independent direction marker beside every cup at low power',async()=>{
 const {drawGolfer}=await import('./pov.mjs');
 for(const c of COURSES)for(const width of [320,520]){
   const fills=[],ctx=new Proxy({},{get(target,key){if(key in target)return target[key];if(key==='fill')return ()=>fills.push(target.fillStyle);return ()=>{};}});
   const b={...createBall(c),x:c.cup.x,y:c.cup.y+15};b.z=heightAt(c,b);
   drawGolfer(ctx,c,b,-Math.PI/2,.23,[b],{x:0,y:-.02},b,{cssWidth:width,putter:true});
   assert.equal(fills.at(-1),'#ffdf88',c.id);
 }
});

test('near-camera cutaway preserves walls ahead and the compact putter clears the ball',async()=>{
 const {foregroundWall,putterPose}=await import('./pov.mjs');
 for(const c of COURSES)for(let i=0;i<8;i++)for(const pitch of [.1,.23,.48]){
   const b=createBall(c),heading=i*Math.PI/4,cam=golferCamera(b,heading,pitch);
   const quad=d=>[-8,8].flatMap(x=>[0,4].map(y=>({x:b.x+cam.fx*(d+y)+cam.rx*x,y:b.y+cam.fy*(d+y)+cam.ry*x})));
   assert.equal(foregroundWall(quad(-30),b,cam),true,c.id);
   assert.equal(foregroundWall(quad(25),b,cam),false,c.id);
   assert.equal(foregroundWall(quad(-2),b,cam),false,c.id);
   const pos=projectPoint({...b,z:b.z+7},cam),club=putterPose(pos);
   assert.ok(club.y-club.depth/2>pos.y+club.r,c.id);
 }
});

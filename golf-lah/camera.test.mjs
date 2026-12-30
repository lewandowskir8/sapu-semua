import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from './courses.mjs';
import { DEFAULT_CAMERA, moveCamera, orbitView, viewPoint, worldPoint } from './projection.mjs';
import { bindAimStick, stickDirection } from './aim-stick.mjs';
import { bindCamera, dragCamera, cameraVelocity } from './camera.mjs';
import { bindAim, powerFromPull, shotFromDrag, pullLimit } from './input.mjs';

test('orbit at every octant and all pitch extremes fits raised course; aim inverse exact',()=>{
  for(const c of COURSES)for(let yaw=-Math.PI;yaw<Math.PI;yaw+=Math.PI/8)for(const pitch of [.6,1.02,Math.PI/2]){
    const v=orbitView(c,{yaw,pitch}),b=c.bounds,z=Math.max(0,...(c.terrain||[]).flatMap(t=>[t.from,t.to]))+52;
    for(const x of [b.x,b.x+b.w])for(const y of [b.y,b.y+b.h]){
      for(const zz of [0,z]){const p=viewPoint({x,y,z:zz},v);assert.ok(p.x>=0&&p.x<=480&&p.y>=0&&p.y<=720);}
      const q=worldPoint(viewPoint({x,y},v),v);assert.ok(Math.hypot(q.x-x,q.y-y)<1e-7);
    }
  }
  assert.equal(moveCamera(DEFAULT_CAMERA,0,100).pitch,Math.PI/2);
  assert.equal(moveCamera(DEFAULT_CAMERA,0,-100).pitch,.28);
});
test('gentler low power, full power and forgiving return-to-origin cancel',()=>{
  assert.equal(powerFromPull(11),0);assert.ok(powerFromPull(24)<.08);
  assert.ok(powerFromPull(45)<.2);assert.ok(powerFromPull(90)<.5);
  assert.ok(powerFromPull(144)>.99);
  assert.equal(shotFromDrag({x:0,y:0},{x:90,y:90},10),null);
  for(const yaw of [-2,0,1.7]){const v=orbitView(COURSES[0],{yaw,pitch:.75}),a={x:140,y:200},b={x:140,y:290};
    const s=shotFromDrag(worldPoint(viewPoint(a,v),v),worldPoint(viewPoint(b,v),v),30,pullLimit(340));
    assert.ok(Math.abs(s.x)<1e-9&&s.y<0);}
});
test('direct camera drag is slow, stops immediately and never submits a shot',()=>{
  const w=globalThis.window,d=globalThis.document;
  function el(){let id=null;const handlers={};return {style:{},classList:{toggle(){}},setAttribute(){},addEventListener(t,f){(handlers[t]??=[]).push(f);},getBoundingClientRect(){return {left:0,top:0,width:480,height:720};},setPointerCapture(x){id=x;},hasPointerCapture(x){return id===x;},releasePointerCapture(){id=null;},fire(t,x=100,y=100,more={}){let stop=false;for(const f of handlers[t]||[]){f({clientX:x,clientY:y,pointerId:1,button:0,isPrimary:true,preventDefault(){},stopImmediatePropagation(){stop=true;},...more});if(stop)break;}}};}
  const canvas=el(),stick=el(),knob=el(),look=el(),reset=el(),top=el(),side=el(),viewStick=el(),viewKnob=el();let n=0,controller=true,locked=null,preview=null;
  globalThis.window=el();globalThis.document=el();
  try{
    const camera=bindCamera(canvas,viewStick,viewKnob,look,reset,top,{onLook(){},redraw(){},course:()=>COURSES[0],isVisible:()=>true,direct:()=>controller,side});
    bindAim(canvas,{getBall:()=>({status:'ready'}),getView:camera.view,canAim:()=>!controller&&!camera.blocked(),aim(){},cancel(){},shoot(){n++;}});
    bindAimStick(stick,knob,{canvas,getView:camera.view,canAim:()=>controller&&!camera.blocked(),preview(d){preview=d;},lock(d){locked=d;},cancel(){locked=null;}});
    const v=camera.view();
    canvas.fire('pointerdown',120,120);canvas.fire('pointermove',200,170);canvas.fire('pointerup',200,170);
    assert.equal(n,0);assert.notDeepEqual(camera.view(),v);
    const stopped=camera.view();canvas.fire('pointermove',400,400);assert.deepEqual(camera.view(),stopped);
    const cam=dragCamera(DEFAULT_CAMERA,100,50,360);assert.ok(Math.abs(cam.yaw-DEFAULT_CAMERA.yaw)<.4);
    stick.fire('pointerdown',240,360);stick.fire('pointermove',300,360);assert.ok(preview);stick.fire('pointerup',300,360);
    assert.ok(locked);assert.equal(n,0);const p=viewPoint(locked,stopped),o=viewPoint({x:0,y:0},stopped);assert.ok(p.x>o.x&&Math.abs(p.y-o.y)<1e-7);
    canvas.fire('pointerdown',100,120);canvas.fire('pointermove',160,120);canvas.fire('pointerup',160,120);assert.ok(locked);assert.equal(n,0);
    const lockedShot={...locked};side.onclick();assert.ok(camera.blocked());camera.tick(performance.now()+350);assert.ok(!camera.blocked());assert.deepEqual(locked,lockedShot);
    stick.fire('pointerdown',240,360);stick.fire('pointermove',300,360);stick.fire('pointerup',240,360);assert.equal(locked,null);
    controller=false;camera.refresh();
    const before=camera.view();viewStick.fire('pointerdown',450,360);camera.tick(100);camera.tick(133);assert.notDeepEqual(camera.view(),before);assert.ok(camera.blocked());
    viewStick.fire('pointerup',450,360);const after=camera.view();camera.tick(200);assert.deepEqual(camera.view(),after);assert.ok(!camera.blocked());assert.equal(n,0);
    canvas.fire('pointerdown',100,120);canvas.fire('pointerup',100,200);assert.equal(n,1);
    reset.onclick();assert.ok(camera.blocked());camera.tick(performance.now()+350);assert.ok(!camera.blocked());
    for(const key of Object.keys(v))assert.ok(Math.abs(camera.view()[key]-v[key])<1e-8);
    top.onclick();camera.tick(performance.now()+350);assert.ok(camera.view().zScale<1e-8);
  }finally{globalThis.window=w;globalThis.document=d;}
});
test('controller direction maps correctly under orbit and pitch at all angles',()=>{
 for(const yaw of [-3,-1,0,1,3])for(const pitch of [.6,1,Math.PI/2]){
  const v=orbitView(COURSES[0],{yaw,pitch}),d=stickDirection(30,-50,v,320,480);
  const a=viewPoint({x:0,y:0},v),b=viewPoint(d,v),dx=b.x-a.x,dy=b.y-a.y;
  assert.ok(Math.abs(dx/dy+0.6)<1e-9);assert.ok(Math.abs(Math.hypot(d.x,d.y)-1)<1e-9);
 }
 assert.equal(stickDirection(2,4,orbitView(COURSES[0]),320,480),null);
});

test('camera stick caps maximum sensitivity and softens near centre',()=>{
 assert.deepEqual(cameraVelocity(.1,.1),{x:0,y:0});
 assert.equal(cameraVelocity(1,0).x,.60);
 assert.equal(cameraVelocity(0,1).y,-.38);
 assert.ok(cameraVelocity(.5,0).x<.12);
 assert.ok(cameraVelocity(1,1).x<.60);
});


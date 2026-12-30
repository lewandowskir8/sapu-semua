import test from 'node:test';
import assert from 'node:assert/strict';
import { viewPoint, worldPoint } from './projection.mjs';
import { bindAim, powerFromPull, pullLimit } from './input.mjs';

test('anywhere drag uses displacement, taps and cancellation never shoot, rolling locks input', () => {
  const prevWindow=globalThis.window, prevDocument=globalThis.document;
  const listeners = new Map(), shots=[], aims=[];
  let captured=null, status='ready';
  const canvas={
    addEventListener(type,fn){listeners.set(type,fn)},
    getBoundingClientRect(){return {left:0,top:0,width:480,height:720}},
    setPointerCapture(id){captured=id},
    hasPointerCapture(id){return captured===id},
    releasePointerCapture(){captured=null}
  };
  globalThis.window={addEventListener(){}};
  globalThis.document={addEventListener(){}};
  const fire=(type,x,y,extra={})=>{const q=viewPoint({x,y});listeners.get(type)({pointerId:1,isPrimary:true,button:0,clientX:q.x,clientY:q.y,preventDefault(){},...extra});};
  try {
    bindAim(canvas,{getBall:()=>({x:180,y:419,status}),aim:(s)=>aims.push(s),shoot:(s)=>shots.push(s),cancel(){}});
    fire('pointerdown',30,90);fire('pointerup',30,90);
    assert.equal(shots.length,0);
    fire('pointerdown',30,90);fire('pointermove',30,148);fire('pointerup',30,148);
    assert.equal(shots.length,1);assert.ok(Math.abs(shots[0].y+powerFromPull(Math.hypot(viewPoint({x:30,y:148}).x-viewPoint({x:30,y:90}).x,viewPoint({x:30,y:148}).y-viewPoint({x:30,y:90}).y),pullLimit(480)))<1e-9);assert.ok(Math.abs(shots[0].x)<1e-9);
    fire('pointerdown',200,200);fire('pointermove',200,258);fire('pointercancel',200,258);fire('pointerup',200,258);
    assert.equal(shots.length,1);
    fire('pointerdown',30,90);fire('pointermove',30,180);fire('pointermove',30,92);fire('pointerup',30,92);assert.equal(shots.length,1);
    status='rolling';fire('pointerdown',30,90);fire('pointerup',30,148);assert.equal(shots.length,1);
  } finally {globalThis.window=prevWindow;globalThis.document=prevDocument;}
});

test('oblique view and pointer inverse align at every course corner',()=>{for(const p of [{x:0,y:0},{x:360,y:540},{x:180,y:419},{x:25,y:200}]){const q=worldPoint(viewPoint(p));assert.ok(Math.abs(q.x-p.x)<1e-9&&Math.abs(q.y-p.y)<1e-9);}});

test('precision direction and power are independent, and flat roll increases without predicting cup capture',async()=>{
 const {precisionShot,flatRoll}=await import('./input.mjs'),{validShot}=await import('./physics.mjs');
 for(const percent of [2,3,10,30,70,100]){
   const s=precisionShot({x:3,y:-4},percent);
   assert.ok(validShot(s));assert.ok(Math.abs(Math.hypot(s.x,s.y)-percent/100)<1e-8);
   assert.ok(Math.abs(s.x/s.y+.75)<1e-9);
 }
 for(const percent of [0,1,101,NaN])assert.equal(precisionShot({x:1,y:0},percent),null);
 assert.equal(precisionShot(null,30),null);
 assert.ok(flatRoll(.02)<flatRoll(.05)&&flatRoll(.05)<flatRoll(.3)&&flatRoll(.3)<flatRoll(1));
});

test('precision drag release locks direction without shooting; returning to origin does not lock',()=>{
 const prevWindow=globalThis.window,prevDocument=globalThis.document,events=new Map(),locks=[],shots=[];
 let capture=null;
 const canvas={addEventListener:(k,f)=>events.set(k,f),getBoundingClientRect:()=>({left:0,top:0,width:480,height:720}),setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,releasePointerCapture:()=>capture=null};
 globalThis.window={addEventListener(){}};globalThis.document={addEventListener(){}};
 const fire=(k,x,y)=>events.get(k)({pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){}});
 try{
  bindAim(canvas,{getBall:()=>({status:'ready'}),aim(){},cancel(){},shoot:s=>shots.push(s),lock:s=>locks.push(s)});
  fire('pointerdown',100,100);fire('pointermove',100,190);fire('pointerup',101,102);
  assert.equal(locks.length,0);assert.equal(shots.length,0);
  fire('pointerdown',100,100);fire('pointermove',100,190);fire('pointerup',100,190);
  assert.equal(locks.length,1);assert.equal(shots.length,0);
 }finally{globalThis.window=prevWindow;globalThis.document=prevDocument;}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { viewPoint, worldPoint } from './projection.mjs';
import { bindAim } from './input.mjs';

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
    assert.equal(shots.length,1);assert.ok(Math.abs(shots[0].y+.5)<1e-9);assert.ok(Math.abs(shots[0].x)<1e-9);
    fire('pointerdown',200,200);fire('pointermove',200,258);fire('pointercancel',200,258);fire('pointerup',200,258);
    assert.equal(shots.length,1);
    status='rolling';fire('pointerdown',30,90);fire('pointerup',30,148);assert.equal(shots.length,1);
  } finally {globalThis.window=prevWindow;globalThis.document=prevDocument;}
});

test('oblique view and pointer inverse align at every course corner',()=>{for(const p of [{x:0,y:0},{x:360,y:540},{x:180,y:419},{x:25,y:200}]){const q=worldPoint(viewPoint(p));assert.ok(Math.abs(q.x-p.x)<1e-9&&Math.abs(q.y-p.y)<1e-9);}});

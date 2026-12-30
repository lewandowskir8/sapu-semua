import test from 'node:test';
import assert from 'node:assert/strict';
import { bindAim } from './input.mjs';

test('anywhere drag uses displacement, taps and cancellation never shoot, rolling locks input', () => {
  const prevWindow=globalThis.window, prevDocument=globalThis.document;
  const listeners = new Map(), shots=[], aims=[];
  let captured=null, status='ready';
  const canvas={
    addEventListener(type,fn){listeners.set(type,fn)},
    getBoundingClientRect(){return {left:0,top:0,width:360,height:540}},
    setPointerCapture(id){captured=id},
    hasPointerCapture(id){return captured===id},
    releasePointerCapture(){captured=null}
  };
  globalThis.window={addEventListener(){}};
  globalThis.document={addEventListener(){}};
  const fire=(type,x,y,extra={})=>listeners.get(type)({pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){},...extra});
  try {
    bindAim(canvas,{getBall:()=>({x:180,y:419,status}),aim:(s)=>aims.push(s),shoot:(s)=>shots.push(s),cancel(){}});
    fire('pointerdown',30,90);fire('pointerup',30,90);
    assert.equal(shots.length,0);
    fire('pointerdown',30,90);fire('pointermove',30,131);fire('pointerup',30,131);
    assert.equal(shots.length,1);assert.equal(shots[0].y,-0.5);assert.equal(shots[0].x,0);
    fire('pointerdown',200,200);fire('pointermove',200,241);fire('pointercancel',200,241);fire('pointerup',200,241);
    assert.equal(shots.length,1);
    status='rolling';fire('pointerdown',30,90);fire('pointerup',30,131);assert.equal(shots.length,1);
  } finally {globalThis.window=prevWindow;globalThis.document=prevDocument;}
});

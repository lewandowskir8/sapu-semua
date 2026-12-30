import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from './courses.mjs';
import { aimGuide } from './guide.mjs';
import { createBall, simulate } from './physics.mjs';

const flat={...COURSES[0],bounds:{x:0,y:0,w:360,h:540},tee:{x:180,y:400},cup:{x:320,y:30,r:11},
  walls:[],surfaces:[],water:[],voids:[],movers:[],terrain:[]};
const shot={x:0,y:-1};
const gate={x:145,y:320,w:70,h:15,axis:'x',travel:20,period:240};

test('guide passes translating and rotating obstacles, real shots still collide',()=>{
  for(const mover of [gate,{...gate,spin:true,period:10000}]){
    const c={...flat,movers:[mover]},ball=createBall(c);
    const snapshot=JSON.stringify(c);
    for(const tick of [0,60,120,180]){
      const preview=aimGuide(ball,shot,c,tick);
      assert.deepEqual(preview,aimGuide(ball,shot,flat,tick));
      assert.equal(preview.bounce,null);
      assert.ok(preview.points.some(p=>p.y<gate.y-10));
    }
    assert.ok(simulate(ball,shot,c).events.some(e=>e.type==='bounce'));
    assert.equal(JSON.stringify(c),snapshot);
  }
});
test('static wall still predicts the bank beyond a moving obstacle',()=>{
  const walls=[{x:60,y:240,w:240,h:15}],c={...flat,walls,movers:[gate]},ball=createBall(c);
  const preview=aimGuide(ball,shot,c);
  assert.deepEqual(preview,aimGuide(ball,shot,{...c,movers:[]}));
  assert.ok(preview.bounce);
  assert.ok(preview.bounce.y>=255&&preview.bounce.y<270);
  assert.ok(preview.points.at(-1).y>preview.bounce.y);
  assert.ok(simulate(ball,shot,c).points.find(p=>p.bounces).y>preview.bounce.y);
});
test('all 18 courses: guide retains static course physics at different mover phases',()=>{
  assert.equal(COURSES.length,18);
  for(const c of COURSES){
    const ball=createBall(c),without={...c,movers:[]};
    for(const shot of [{x:0,y:-.25},{x:0,y:-1},{x:.4,y:-.8},{x:-.4,y:-.8}]){
      const expected=aimGuide(ball,shot,without,0);
      for(const tick of [0,61,137,239])assert.deepEqual(aimGuide(ball,shot,c,tick),expected,c.id);
    }
  }
});

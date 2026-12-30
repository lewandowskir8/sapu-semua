import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, RADIUS } from './courses.mjs';
import { createBall, startShot, step, simulate, MAX_SPEED, MAX_TICKS, validShot, obstacleAt } from './physics.mjs';
import { shotFromDrag } from './input.mjs';

const base = { ...COURSES[0], bounds: { x: 0, y: 0, w: 360, h: 540 },
  tee: { x: 180, y: 400 }, cup: { x: 320, y: 30, r: 11 } };
const roll = (c, shot, b = createBall(c)) => simulate(b, shot, c);
function close(a, b, tolerance = 0.001) { assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`); }

test('invalid and overpowered shots rejected; rolling and holed balls cannot shoot', () => {
  for (const shot of [null, {}, {x: NaN,y: 0},{x: Infinity,y: 0},{x: 1,y: 1},{x: 0,y: 0}]) assert.equal(validShot(shot), false);
  const b = startShot(createBall(base), { x: 0, y: -1 });
  assert.equal(startShot(b, { x: 0, y: -1 }), null);
  assert.equal(startShot({ ...b, status: 'holed' }, { x: 0, y: -1 }), null);
});

test('grass decelerates monotonically and stops with physically plausible distance', () => {
  const c = { ...base, tee: { x: 180, y: 430 } };
  const b = startShot(createBall(c), { x: 0, y: -0.5 });
  let last = MAX_SPEED / 2;
  while (b.status === 'rolling') {
    step(b, c); const v = Math.hypot(b.vx, b.vy); assert.ok(v <= last); last = v;
  }
  assert.equal(b.status, 'ready'); assert.equal(b.vx, 0); assert.equal(b.vy, 0);
  close(430 - b.y, (MAX_SPEED * 0.5) ** 2 / (2 * 315), 2);
});
test('sand/mud stop faster than grass; ice travels farther', () => {
  const c = { ...base, tee: { x: 180, y: 500 } };
  const lengths = ['grass', 'sand', 'mud', 'ice'].map(type => {
    const r = roll({ ...c, surfaces: [{ ...c.bounds, type }] }, { x: 0, y: -0.35 });
    return c.tee.y - r.state.y;
  });
  assert.ok(lengths[2] < lengths[1] && lengths[1] < lengths[0] && lengths[0] < lengths[3]);
});
test('fast and slow balls bounce off a one-unit wall without tunnelling', () => {
  const c = { ...base, tee: { x: 180, y: 310 }, walls: [{ x: 40, y: 270, w: 280, h: 1 }] };
  for (const power of [0.35, 0.65, 1]) {
    const b = startShot(createBall(c), { x: 0, y: -power });
    let bounced = false;
    while (b.status === 'rolling') {
      const hit = step(b,c); if (hit.some(e=>e.type==='bounce') && !bounced) {
        bounced = true; assert.ok(b.vy > 0);
      }
      assert.ok(b.y >= 271 + RADIUS - 0.01);
    }
    assert.ok(bounced);
  }
});
test('inside corner and rounded obstacle corner remain finite and in bounds', () => {
  const c = { ...base, tee: { x: 35, y: 35 }, walls: [{ x: 100,y: 100,w: 45,h: 45 }] };
  for (const shot of [{ x: -0.7, y:-0.7 }, {x:0.7,y:0.7}]) {
    const r = roll(c, shot);
    assert.ok(r.events.some(e => e.type === 'bounce'));
    assert.equal(r.state.status, 'ready'); assert.ok(r.state.x >= RADIUS && r.state.y >= RADIUS);
  }
});
test('cup captures a slow putt but a fast ball rolls over the centre', () => {
  const c = { ...base, tee: { x: 180, y: 295 }, cup: { x: 180, y: 270, r: 11 } };
  const slow = roll(c, {x:0,y:-0.21}); assert.equal(slow.state.status, 'holed');
  const fast = startShot(createBall(c), {x:0,y:-1});
  while (fast.y > 255 && fast.status === 'rolling') step(fast, c);
  assert.equal(fast.status,'rolling'); assert.ok(fast.y <= 255);
});
test('water restores the previous lie with a single terminal event', () => {
  const c = { ...base, water: [{x:100,y:300,w:160,h:20}] };
  const r = roll(c, {x:0,y:-0.7});
  assert.equal(r.state.status, 'water'); assert.deepEqual({x:r.state.x,y:r.state.y}, c.tee);
  assert.equal(r.events.filter(e=>e.type==='water').length,1);
  assert.deepEqual(step(r.state,c),[]);
  assert.ok(startShot(r.state,{x:0,y:-0.4}));
});
test('out-of-bounds, NaN, and timeout recover to safe lie', () => {
  for (const invalid of [{ x: -50 }, { vx: NaN }, { shotTicks: MAX_TICKS }]) {
    const b = { ...startShot(createBall(base),{x:0,y:-0.7}), ...invalid };
    assert.equal(step(b,base)[0].type,'recovered');
    assert.equal(b.status,'recovered'); assert.equal(b.x,base.tee.x); assert.equal(b.y,base.tee.y);
  }
});
test('moving obstacle triangle wave and relative collision repeat deterministically', () => {
  const m = { x: 130, y: 270, w: 80, h: 20, axis:'x',travel:20,period:240 };
  assert.equal(obstacleAt(m,0).x,130); assert.equal(obstacleAt(m,120).x,150); assert.equal(obstacleAt(m,240).x,130);
  const c = { ...base, movers: [m] };
  const r = roll(c,{x:0,y:-0.8});
  assert.ok(r.events.some(e=>e.type==='bounce')); assert.deepEqual(r,roll(c,{x:0,y:-0.8}));
});
test('preview and live simulation use identical state and first bounce', () => {
  for (const c of COURSES) {
    const b = createBall(c); const shot = { x: 0.4, y: -0.7 };
    const predicted = simulate(b, shot, c);
    const live = startShot(b,shot), events = [];
    while (live.status === 'rolling') {
      for (const e of step(live,c)) events.push({...e,tick: live.shotTicks});
    }
    assert.deepEqual(predicted.state,live); assert.deepEqual(predicted.events,events);
    assert.deepEqual(b,createBall(c)); assert.deepEqual(predicted,simulate(b,shot,c));
  }
});
test('drag uses inverse vector, dead zone and power clamp', () => {
  const p = {x:100,y:100};
  assert.equal(shotFromDrag(p,{x:101,y:101}),null);
  const shot = shotFromDrag(p,{x:100,y:141}); close(shot.y,-0.5);
  const max = shotFromDrag(p,{x:1000,y:1000}); assert.ok(validShot(max)); close(Math.hypot(max.x,max.y),1);
});
test('all prototype holes have a legal finishing route (bounded search)', () => {
  // Deterministic beam search of shot outcomes, using exact same engine; not a bot yet.
  for (const course of COURSES) {
    let frontier = [createBall(course)], solved = false;
    for (let depth = 0; depth < 5 && !solved; depth++) {
      const candidates = [];
      for (const b of frontier) {
        const direct = Math.atan2(course.cup.y-b.y,course.cup.x-b.x);
        for (let a = -8; a <= 8 && !solved; a++) for (let n = 1; n <= 20; n++) {
          const angle = direct + a * Math.PI / 16, power = n * 0.0499;
          const r = roll(course, {x:Math.cos(angle)*power,y:Math.sin(angle)*power}, b);
          if (r.state.status === 'holed') { solved=true; break; }
          if (r.state.status === 'ready') candidates.push(r.state);
        }
      }
      candidates.sort((a,b)=>Math.hypot(a.x-course.cup.x,a.y-course.cup.y)-Math.hypot(b.x-course.cup.x,b.y-course.cup.y));
      frontier = candidates.slice(0,8);
    }
    assert.ok(solved,course.id+' has no found route');
  }
});
test('seeded stress: 150 shots per course terminate, remain finite and preserve bounds', () => {
  let seed=739;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  for(const c of COURSES) for(let i=0;i<150;i++){
    const angle=rng()*Math.PI*2,power=0.02+rng()*0.979;
    const result=roll(c,{x:Math.cos(angle)*power,y:Math.sin(angle)*power});
    const b=result.state;
    assert.notEqual(b.status,'rolling');assert.ok(b.shotTicks<=MAX_TICKS+1);
    assert.ok([b.x,b.y,b.vx,b.vy].every(Number.isFinite));
    assert.ok(b.x>=c.bounds.x+RADIUS-0.01 && b.x<=c.bounds.x+c.bounds.w-RADIUS+0.01);
    assert.ok(b.y>=c.bounds.y+RADIUS-0.01 && b.y<=c.bounds.y+c.bounds.h-RADIUS+0.01);
  }
});

import { RADIUS, SURFACES } from './courses.mjs?v=2027010210';

import { groundAt, heightAt } from './terrain.mjs?v=2027010210';

export const GRAVITY = 760;
export const DT = 1 / 120;
export const MAX_SPEED = 620;
export const MAX_TICKS = 120 * 12;
export const STOP_SPEED = 5;
export const CUP_SPEED = 220;
export const PIPE_TICKS = 42;
// Below every height field: a ball travelling inside a pipe, never drawn or hit.
export const PIPE_Z = -99;
const REST_IMPACT_SPEED = 45;
const RESTITUTION = 0.72;
const EPS = 0.001;
const MAX_MOVED_PER_SUBSTEP = RADIUS / 3;
const moverSpeed = m => m.spin ? Math.PI * Math.hypot(m.w,m.h)/(m.period*DT) : 2*Math.abs(m.travel)/(m.period*DT);
const speed = b => Math.hypot(b.vx, b.vy);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

export function obstacleAt(m, tick) {
  // Triangle wave: deterministic and cheap; tick is simulation time, never wall-clock time.
  if (m.spin) return {...m, angle: tick / m.period * Math.PI * 2};
  const phase = ((tick % m.period) + m.period) % m.period / m.period;
  const offset = m.travel * (1 - Math.abs(2 * phase - 1));
  return { ...m, [m.axis]: m[m.axis] + offset };
}

export function createBall(course) {
  return { ...course.tee, z: heightAt(course,course.tee), vz:0, vx: 0, vy: 0, tick: 0, shotTicks: 0, status: 'ready',
    checkpoint: { ...course.tee, z:heightAt(course,course.tee) } };
}

export function validShot(shot) {
  return !!shot && Number.isFinite(shot.x) && Number.isFinite(shot.y) &&
    Math.hypot(shot.x, shot.y) >= 0.015 && Math.hypot(shot.x, shot.y) <= 1;
}

// Keep very delicate taps and full shots unchanged. Give the short-putt
// range more useful travel without changing the shot packet or max speed.
export function launchSpeed(power) {
  const p = clamp(power, 0, 1);
  // 10% now travels roughly 27 units on flat grass, 20% roughly 68.
  // Preserve truly soft taps and the entire 40-100% range.
  const scaled = p <= .02 || p >= .4 ? p :
    p <= .1 ? .02 + (p-.02)*2.375 :
    p <= .2 ? .21 + (p-.1)*1.25 : .335 + (p-.2)*.325;
  return scaled * MAX_SPEED;
}

export function startShot(ball, shot) {
  if (!['ready', 'water', 'recovered'].includes(ball.status) || !validShot(shot)) return null;
  const power = Math.hypot(shot.x, shot.y), scale = launchSpeed(power) / power;
  return { ...ball, vx: shot.x * scale, vy: shot.y * scale,
    shotTicks: 0, status: 'rolling', checkpoint: { x: ball.x, y: ball.y, z:ball.z||0 }, vz:0 };
}

// A centred ball can enter faster than a glancing lip shot: a longer chord
// over the opening gives gravity more time to drop it. No proximity magnet,
// heading correction or capture through walls/airborne terrain.
function cupCanCapture(b,c){
  if(Math.abs(b.z-heightAt(c,c.cup))>=2)return false;
  const dx=b.x-c.cup.x,dy=b.y-c.cup.y,r=c.cup.r-.75;
  if(Math.hypot(dx,dy)>r)return false;
  const v=speed(b);
  if(v<=65)return true;
  const miss=Math.abs(dx*b.vy-dy*b.vx)/v;
  const chord=Math.sqrt(Math.max(0,1-(miss/r)**2));
  return v<=CUP_SPEED*chord;
}
// Risky shortcut: a slow, grounded ball drops into the raised mouth, travels
// unseen for a fixed time and rolls out towards the cup. Each mouth has
// a sweet spot; entering to one side of it turns the exit the same way. No luck involved.
function pipeStep(b,c){
  const p=c.pipe;b.tick++;b.shotTicks++;
  if(--b.pipe>0)return [];
  const a=Math.atan2(c.cup.y-p.exit.y,c.cup.x-p.exit.x)+((b.pipeSide??p.sweet)-p.sweet)*p.fan;
  delete b.pipe;delete b.pipeSide;
  b.x=p.exit.x;b.y=p.exit.y;b.z=heightAt(c,b);b.vz=0;
  b.vx=Math.cos(a)*p.speed;b.vy=Math.sin(a)*p.speed;
  return [{type:'pipe-out',x:b.x,y:b.y,z:b.z}];
}
function enterPipe(b,c,events){
  const p=c.pipe;
  if(!p||Math.hypot(b.x-p.x,b.y-p.y)>p.r||speed(b)>p.max)return false;
  events.push({type:'pipe',x:p.x,y:p.y,z:b.z});
  b.pipeSide=(b.x-p.x)/p.r;
  b.x=p.x;b.y=p.y;b.z=PIPE_Z;b.vx=b.vy=b.vz=0;b.pipe=PIPE_TICKS;
  return true;
}
function stop(b, status) {
  b.vx = b.vy = b.vz = 0;
  b.status = status;
}
function recover(b, c, status) {
  const p = b.checkpoint;
  const safe = p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
    withinBounds(p, c.bounds) && !c.water.some(r => inside(p, r)) && !(c.voids||[]).some(r=>inside(p,r)) &&
    !c.walls.some(r => contact(p, r)) &&
    !c.movers.some(m => contact(p, obstacleAt(m, b.tick)));
  Object.assign(b, safe ? p : c.tee);
  b.z=heightAt(c,b);
  if (!Number.isFinite(b.tick)) b.tick = 0;
  stop(b, status);
}
function withinBounds(b, r) {
  return b.x >= r.x + RADIUS - EPS && b.x <= r.x + r.w - RADIUS + EPS &&
    b.y >= r.y + RADIUS - EPS && b.y <= r.y + r.h - RADIUS + EPS;
}

// Circle vs rectangle. Closest-point normal handles rounded corners; inside fallback
// pushes to the nearest face, preserving a valid normal even for exact overlap.
function contact(b, r, margin = -EPS) {
  if (r.angle !== undefined) {
    const cx=r.x+r.w/2, cy=r.y+r.h/2, cs=Math.cos(r.angle), sn=Math.sin(r.angle);
    const dx=b.x-cx,dy=b.y-cy;
    const hit=contact({x:cx+dx*cs+dy*sn,y:cy-dx*sn+dy*cs},{x:r.x,y:r.y,w:r.w,h:r.h},margin);
    return hit ? {nx:hit.nx*cs-hit.ny*sn,ny:hit.nx*sn+hit.ny*cs,depth:hit.depth}:null;
  }
  const dx = b.x - clamp(b.x, r.x, r.x + r.w);
  const dy = b.y - clamp(b.y, r.y, r.y + r.h);
  const d = Math.hypot(dx, dy);
  if (d > RADIUS + margin) return null;
  if (d > EPS) return { nx: dx / d, ny: dy / d, depth: RADIUS - d };
  const faces = [
    [b.x - r.x, -1, 0], [r.x + r.w - b.x, 1, 0],
    [b.y - r.y, 0, -1], [r.y + r.h - b.y, 0, 1],
  ];
  const [dist, nx, ny] = faces.reduce((a, f) => f[0] < a[0] ? f : a);
  return { nx, ny, depth: RADIUS + Math.max(0, dist) };
}

function resolve(b, hit, events, vx = 0, vy = 0, moving = false) {
  b.x += hit.nx * (Math.max(0, hit.depth));
  b.y += hit.ny * (Math.max(0, hit.depth));
  const vn = (b.vx - vx) * hit.nx + (b.vy - vy) * hit.ny;
  if (vn < 0) {
    // Low-speed static impacts are supporting contacts, not endless tiny
    // uphill bounces. Keep tangential motion and all live-gate impulses.
    const bounce = moving || -vn > REST_IMPACT_SPEED;
    const impulse = (1 + (bounce ? RESTITUTION : 0)) * vn;
    b.vx -= impulse * hit.nx;
    b.vy -= impulse * hit.ny;
    if (bounce) events.push({ type: 'bounce', x: b.x, y: b.y,z:b.z });
  }
}

function boundaryContacts(b, r, events) {
  const sides = [
    { nx: 1, ny: 0, depth: r.x + RADIUS - b.x },
    { nx: -1, ny: 0, depth: b.x - (r.x + r.w - RADIUS) },
    { nx: 0, ny: 1, depth: r.y + RADIUS - b.y },
    { nx: 0, ny: -1, depth: b.y - (r.y + r.h - RADIUS) },
  ];
  for (const hit of sides) if (hit.depth > 0) resolve(b, hit, events);
}

function applySurface(b, c, dt, ground) {
  // Constant rolling resistance gives a predictable finite stopping distance.
  const zone = c.surfaces.find(r => inside(b, r));
  const gradient=1+ground.gx*ground.gx+ground.gy*ground.gy;
  let ax=-GRAVITY*ground.gx/gradient+(zone?.ax||0),ay=-GRAVITY*ground.gy/gradient+(zone?.ay||0);
  // At a resting rail/wall, cancel only inward acceleration. This avoids
  // grinding against the wall and wasting tangential putt momentum.
  if(ax||ay)for(const n of supportNormals(b,c)){
    const vn=b.vx*n.nx+b.vy*n.ny,an=ax*n.nx+ay*n.ny;
    if(Math.abs(vn)<=STOP_SPEED&&an<0){ax-=an*n.nx;ay-=an*n.ny;}
  }
  b.vx+=ax*dt;b.vy+=ay*dt;
  const drag = Math.hypot(ground.gx,ground.gy)>.001 ? 135 : SURFACES[zone?.type || 'grass'].drag;
  const v = speed(b);
  const next = Math.max(0, Math.min(MAX_SPEED, v - drag * dt));
  const scale = v ? next / v : 0;
  b.vx *= scale; b.vy *= scale;
}

function overWall(b,c,r){
  // Sample the contacted wall, not the ball's side of a terrace edge.
  const cx=r.x+r.w/2,cy=r.y+r.h/2,cs=Math.cos(r.angle||0),sn=Math.sin(r.angle||0);
  const dx=b.x-cx,dy=b.y-cy;
  const x=clamp(dx*cs+dy*sn,-r.w/2+EPS,r.w/2-EPS);
  const y=clamp(-dx*sn+dy*cs,-r.h/2+EPS,r.h/2-EPS);
  return b.z>heightAt(c,{x:cx+x*cs-y*sn,y:cy+x*sn+y*cs})+(r.height||24)+1;
}
function blocked(b,c,moving){
  return !withinBounds(b,c.bounds)||c.walls.some(r=>!overWall(b,c,r)&&contact(b,r))||
    moving.some(r=>!overWall(b,c,r)&&contact(b,r));
}
// Presentation may interpolate, but must not draw a ball through live geometry.
export function clearVisualLie(b,c,tick){
  const p={...b,z:b.z??heightAt(c,b)};
  return !blocked(p,c,c.movers.map(m=>obstacleAt(m,tick)));
}
function dryLie(b,c,moving){
  return !blocked(b,c,moving)&&!c.water.some(r=>inside(b,r))&&!(c.voids||[]).some(r=>inside(b,r));
}
function settle(b,c,lie){
  Object.assign(b,lie);
  b.z=heightAt(c,b);
  stop(b,'ready');
}
export function safeSettle(b,c,moving=c.movers.map(m=>obstacleAt(m,b.tick))){
  const onFloor=p=>({...p,z:heightAt(c,p)});
  if(dryLie(onFloor(b),c,moving)){settle(b,c,{x:b.x,y:b.y});return;}
  // A numerical pinch is not a hazard. Fall back to a legal lie without a stroke.
  const p=b.checkpoint;
  if(p&&dryLie(onFloor(p),c,moving)){settle(b,c,p);return;}
  settle(b,c,c.tee);
}
// A closing gate can squeeze a ball against another wall. Look for the nearest
// reachable opening around its current lie before considering a checkpoint.
function escapePinch(b,c,old,moving){
  const staticClear=p=>withinBounds(p,c.bounds)&&!c.walls.some(r=>!overWall(p,c,r)&&contact(p,r));
  const clearPath=p=>{
    const count=Math.max(1,Math.ceil(Math.hypot(p.x-old.x,p.y-old.y)/(RADIUS/2)));
    for(let i=1;i<=count;i++){
      const q={x:old.x+(p.x-old.x)*i/count,y:old.y+(p.y-old.y)*i/count};
      q.z=heightAt(c,q);
      if(!staticClear(q))return false;
    }
    return true;
  };
  // Search locally, not across a wall or to the tee. This fallback is only
  // for contradictory contact normals, not ordinary rolling collisions.
  for(let d=0;d<=RADIUS*4;d+=.5){
    for(let i=0;i<(d?32:1);i++){
      const a=i*Math.PI/16,p={x:old.x+Math.cos(a)*d,y:old.y+Math.sin(a)*d};
      p.z=heightAt(c,p);
      if(!blocked(p,c,moving)&&clearPath(p)){
        Object.assign(b,p);
        b.vx=b.vy=b.vz=0;
        return true;
      }
    }
  }
  return false;
}

function supportNormals(b,c,moving=[]){
  const r=c.bounds,margin=.025,normals=[];
  if(b.x<=r.x+RADIUS+margin)normals.push({nx:1,ny:0});
  if(b.x>=r.x+r.w-RADIUS-margin)normals.push({nx:-1,ny:0});
  if(b.y<=r.y+RADIUS+margin)normals.push({nx:0,ny:1});
  if(b.y>=r.y+r.h-RADIUS-margin)normals.push({nx:0,ny:-1});
  for(const wall of [...c.walls,...moving]){
    const hit=!overWall(b,c,wall)&&contact(b,wall,margin);
    if(hit)normals.push(hit);
  }
  return normals;
}
function canRest(b,c,floor,moving){
  const gradient=1+floor.gx**2+floor.gy**2;
  const zone=c.surfaces.find(r=>inside(b,r));
  let ax=-GRAVITY*floor.gx/gradient+(zone?.ax||0),ay=-GRAVITY*floor.gy/gradient+(zone?.ay||0);
  const normals=supportNormals(b,c,moving);
  // A resting wall supplies the normal force; only unopposed downhill force rolls.
  for(let i=0;i<4;i++)for(const n of normals){
    const inward=ax*n.nx+ay*n.ny;
    if(inward<0){ax-=inward*n.nx;ay-=inward*n.ny;}
  }
  return Math.hypot(ax,ay)<=(Math.hypot(floor.gx,floor.gy)>.001?135:SURFACES[zone?.type||'grass'].drag);
}
function advanceHeight(b,c,old,dt,ground,wasGrounded,events){
  const next=groundAt(c,b.x,b.y);
  // A step too high to roll onto acts as a solid vertical face.
  if(next.z>b.z+Math.max(3,Math.hypot(b.x-old.x,b.y-old.y)*.8)&&!wasGrounded){
    b.x=old.x;b.y=old.y;b.vx*=-.62;b.vy*=-.62;events.push({type:'bounce',x:b.x,y:b.y,z:b.z});return;
  }
  const tangent=ground.gx*b.vx+ground.gy*b.vy;
  if(wasGrounded){
    if(next.z>b.z+Math.max(3,Math.hypot(b.x-old.x,b.y-old.y)*.8)){
      b.x=old.x;b.y=old.y;b.vx*=-.62;b.vy*=-.62;b.z=ground.z;b.vz=0;events.push({type:'bounce',x:b.x,y:b.y,z:b.z});return;
    }
    const projected=b.z+tangent*dt-GRAVITY*dt*dt/2;
    if(projected>next.z+.025&&tangent>next.gx*b.vx+next.gy*b.vy+8){b.z=projected;b.vz=tangent-GRAVITY*dt;events.push({type:'air',x:b.x,y:b.y,z:b.z});}
    else if(ground.z-next.z>3){b.z=Math.max(next.z,projected);b.vz=tangent-GRAVITY*dt;}
    else{b.z=next.z;b.vz=next.gx*b.vx+next.gy*b.vy;}
  }else{
    b.vz-=GRAVITY*dt;b.z+=b.vz*dt;
    if(b.z<=next.z){const impact=Math.abs(b.vz-(next.gx*b.vx+next.gy*b.vy));b.z=next.z;b.vz=0;if(impact>35){b.vx*=.92;b.vy*=.92;events.push({type:'land',x:b.x,y:b.y,z:b.z});}}
  }
}
function validState(b, c) {
  return [b.x, b.y, b.z,b.vz, b.vx, b.vy, b.tick, b.shotTicks].every(Number.isFinite) &&
    withinBounds(b, c.bounds) && speed(b) <= MAX_SPEED + EPS;
}

// Mutates only the ball state supplied by the caller. A fixed tick, with bounded
// relative movement per substep, prevents a fast ball from skipping a thin wall.
// Rectangular hazards use centre-entry; walls use the entire ball radius.
// Advance a stationary lie on the same clock as the moving barriers. Broad
// phase includes the maximum sweep during this tick so thin/rotating gates
// cannot pass through a sleeping ball between samples.
export function stepIdle(b,c){
  if(!['ready','water','recovered'].includes(b.status))return [];
  const tick=b.tick,previous=b.status,old={x:b.x,y:b.y,z:b.z};
  if(!c.movers.some(m=>contact(b,obstacleAt(m,tick+1),moverSpeed(m)*DT+EPS))){
    b.tick++;return [];
  }
  const checkpoint=b.checkpoint;
  b.checkpoint={...old,z:heightAt(c,old)};
  b.shotTicks=0;b.status='rolling';
  const events=step(b,c);
  if(b.status==='ready'&&Math.hypot(b.x-old.x,b.y-old.y)<EPS&&!events.length){
    b.status=previous;b.checkpoint=checkpoint;
  }
  return events;
}

// Fast-forward idle time when the entire sweep is outside the ball's lie.
export function moverMayReach(b,c){
  return c.movers.some(m=>{
    if(m.spin)return Math.hypot(b.x-m.x-m.w/2,b.y-m.y-m.h/2)<=Math.hypot(m.w,m.h)/2+RADIUS;
    const offset=Math.min(0,m.travel),travel=Math.abs(m.travel);
    const r={...m,x:m.x+(m.axis==='x'?offset:0),y:m.y+(m.axis==='y'?offset:0),
      w:m.w+(m.axis==='x'?travel:0),h:m.h+(m.axis==='y'?travel:0)};
    return !!contact(b,r,EPS);
  });
}

export function step(ball, c) {
  const b = ball, events = [];
  if (b.status !== 'rolling') return events;
  if(b.pipe)return pipeStep(b,c);
  if(b.z===undefined)b.z=heightAt(c,b);if(b.vz===undefined)b.vz=0;
  if (!validState(b, c)) {
    recover(b, c, 'recovered'); return [{ type: 'recovered' }];
  }
  if(b.shotTicks>=MAX_TICKS){
    safeSettle(b,c,c.movers.map(m=>obstacleAt(m,b.tick)));
    return [];
  }
  const maxMoverSpeed = Math.max(0, ...c.movers.map(moverSpeed));
  const parts = Math.max(1, Math.ceil((MAX_SPEED + maxMoverSpeed) * DT / MAX_MOVED_PER_SUBSTEP));
  const dt = DT / parts;
  for (let i = 0; i < parts; i++) {
    const t = b.tick + (i + 1) / parts;
    const ground=groundAt(c,b.x,b.y),wasGrounded=b.z<=ground.z+.04,old={x:b.x,y:b.y,z:b.z};
    if(wasGrounded)applySurface(b,c,dt,ground);
    b.x += b.vx * dt; b.y += b.vy * dt;
    advanceHeight(b,c,old,dt,ground,wasGrounded,events);
    const advanced={x:b.x,y:b.y,z:b.z};
    const moving = c.movers.map(m => {
      const now = obstacleAt(m, t), before = obstacleAt(m, t - 1 / parts);
      if(m.spin) {
        const omega=2*Math.PI/(m.period*DT);
        return {rect:now,vx:-omega*(b.y-now.y-now.h/2),vy:omega*(b.x-now.x-now.w/2)};
      }
      return { rect: now, vx: (now.x - before.x) / dt, vy: (now.y - before.y) / dt };
    });
    for (let pass = 0; pass < 12; pass++) {
      boundaryContacts(b, c.bounds, events);
      for (const r of c.walls) {
        const hit = !overWall(b,c,r)&&contact(b, r); if (hit) resolve(b, hit, events);
      }
      for (const m of moving) {
        const hit = !overWall(b,c,m.rect)&&contact(b,m.rect,EPS);
        if (hit) resolve(b,hit,events,m.vx,m.vy,true);
      }
    }
    const velocity = speed(b);
    if (velocity > MAX_SPEED) { b.vx *= MAX_SPEED / velocity; b.vy *= MAX_SPEED / velocity; }
    const movingRects=moving.map(m=>m.rect);
    if(blocked(b,c,movingRects)){
      // A wall/perimeter pinch can make iterative projection disagree. Restore
      // the previous legal substep rather than charge an out-of-bounds stroke.
      if(!escapePinch(b,c,old,movingRects)){
        if(dryLie(old,c,movingRects))settle(b,c,old);
        else safeSettle(b,c,movingRects);
        break;
      }
    }
    if(!validState(b,c)){recover(b,c,'recovered');events.push({type:'recovered'});break;}
    const floor=groundAt(c,b.x,b.y);
    // Collision projection changed x/y after height integration. A grounded
    // ball must follow its corrected lie, not the height of the penetrated wall.
    if(wasGrounded&&advanced.z<=heightAt(c,advanced)+.06&&
       Math.hypot(b.x-advanced.x,b.y-advanced.y)>EPS){
      b.z=floor.z;b.vz=0;
    }
    const grounded=b.z<=floor.z+.06;
    if(grounded)b.z=floor.z;
    if(grounded&&(c.voids||[]).some(r=>inside(b,r))){events.push({type:'recovered',x:b.x,y:b.y,z:b.z});recover(b,c,'recovered');break;}
    if (grounded&&c.water.some(r => inside(b, r))) {
      events.push({ type: 'water', x: b.x, y: b.y,z:b.z });
      recover(b, c, 'water'); break;
    }
    if(grounded&&enterPipe(b,c,events))break;
    if (grounded&&cupCanCapture(b,c)) {
      b.x = c.cup.x; b.y = c.cup.y;b.z=heightAt(c,c.cup); stop(b, 'holed');
      events.push({ type: 'holed' }); break;
    }
    if (grounded&&speed(b)<=STOP_SPEED&&canRest(b,c,floor,movingRects)) {
      if(i===parts-1||!c.movers.length){stop(b,'ready');break;}
      b.vx=b.vy=b.vz=0;
    }
  }
  b.tick++; b.shotTicks++;
  // The renderer uses the same integral obstacle tick. If a stopped ball would
  // overlap a moving object at the end of the tick, settle on a legal lie, without a hazard penalty.
  if (b.status === 'ready' &&
      c.movers.some(m => contact(b, obstacleAt(m, b.tick)))) {
    const moving=c.movers.map(m=>obstacleAt(m,b.tick)),old={x:b.x,y:b.y};
    if(!escapePinch(b,c,old,moving))safeSettle(b,c,moving);
  }
  return events;
}

export function simulate(ball, shot, course, { sampleEvery = 5, limit = MAX_TICKS + 1 } = {}) {
  const state = startShot(ball, shot);
  if (!state) return null;
  const points = [{ x: state.x, y: state.y,z:state.z, tick: 0 }], events = [];
  while (state.status === 'rolling' && state.shotTicks < limit) {
    const nearMoverBefore=moverMayReach(state,course);
    const hits = step(state, course);
    for (const hit of hits) events.push({ ...hit, tick: state.shotTicks });
    if (nearMoverBefore||moverMayReach(state,course)||hits.some(h => h.type === 'bounce' || h.type === 'water' || h.type.startsWith('pipe')) || state.shotTicks % sampleEvery === 0 || state.status !== 'rolling') {
      const water = hits.find(h => h.type === 'water');
      points.push({ x: water?.x ?? state.x, y: water?.y ?? state.y,z:water?.z??state.z, tick: state.shotTicks, bounces: hits.filter(h => h.type === 'bounce').length });
    }
  }
  return { state, points, events };
}

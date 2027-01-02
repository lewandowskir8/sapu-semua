import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES, RADIUS, COURSE_REVISION} from './courses.mjs';
import {clearVisualLie,createBall,simulate,obstacleAt,startShot} from './physics.mjs';
import {createMatch,takeShot,updateMatch} from './match.mjs';
import {heightAt,archSections} from './terrain.mjs';
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
test('18 distinct original layouts have clear tees, cups and a navigable dry route',()=>{
 assert.equal(COURSE_REVISION,9);assert.equal(COURSES.length,18);
 for(const source of COURSES){
   const c={...source,movers:[]},b=c.bounds,g=8;
   const legal=p=>clearVisualLie({...p,z:heightAt(c,p)},c,0)&&![...c.water,...c.voids].some(r=>inside(p,r));
   assert.ok(legal(c.tee)&&legal(c.cup),c.id+' invalid tee/cup');
   const nodes=new Map();
   for(let x=b.x+RADIUS+1,i=0;x<=b.x+b.w-RADIUS;x+=g,i++)
     for(let y=b.y+RADIUS+1,j=0;y<=b.y+b.h-RADIUS;y+=g,j++)if(legal({x,y}))nodes.set(i+','+j,{x,y,i,j});
   const clear=(a,b)=>[.25,.5,.75,1].every(t=>legal({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}));
   const nearest=p=>[...nodes.values()].filter(n=>Math.hypot(n.x-p.x,n.y-p.y)<g*2&&clear(p,n)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
   const start=nearest(c.tee),end=nearest(c.cup);
   assert.ok(start&&end,c.id+' missing access');
   const seen=new Set([start.i+','+start.j]),queue=[start];
   for(let k=0;k<queue.length;k++){
    const q=queue[k];if(q===end)break;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
     const key=(q.i+dx)+','+(q.j+dy),n=nodes.get(key);
     if(n&&!seen.has(key)&&clear(q,n)){seen.add(key);queue.push(n);}
    }
   }
   assert.ok(seen.has(end.i+','+end.j),c.id+' no usable dry path around permanent geometry');
 }
});
test('rotated permanent bank changes trajectory; clear shot without it is distinct',()=>{
 const c={...COURSES[0],bounds:{x:0,y:0,w:350,h:500},tee:{x:175,y:380},cup:{x:175,y:60,r:10.5},walls:[{x:120,y:255,w:110,h:14,angle:.55}],terrain:[],water:[],voids:[],surfaces:[],movers:[]};
 const b=createBall(c),withBank=simulate(b,{x:0,y:-.75},c),without=simulate(b,{x:0,y:-.75},{...c,walls:[]});
 assert.ok(withBank.events.some(e=>e.type==='bounce'));
 assert.ok(Math.abs(withBank.state.x-without.state.x)>20);
});

// Separating-axis test for actual rotated footprints, not their bounding boxes.
// Edge-to-edge contact is allowed only when attached to the perimeter.
function corners(r){
 const a=r.angle||0,cs=Math.cos(a),sn=Math.sin(a);
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>({
   x:r.x+r.w/2+u*r.w/2*cs-v*r.h/2*sn,
   y:r.y+r.h/2+u*r.w/2*sn+v*r.h/2*cs
 }));
}
function overlaps(a,b){
 const p=corners(a),q=corners(b);
 for(const r of [a,b])for(const t of [r.angle||0,(r.angle||0)+Math.PI/2]){
   const axis=v=>v.x*Math.cos(t)+v.y*Math.sin(t);
   const x=p.map(axis),y=q.map(axis);
   if(Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))<1e-6)return false;
 }
 return true;
}
test('all authored obstacles are inside playable ground, disjoint, and moving sweeps remain clear',()=>{
 for(const c of COURSES){
   const validate=r=>{
     assert.ok(corners(r).every(p=>p.x>=c.bounds.x-1e-6&&p.y>=c.bounds.y-1e-6&&p.x<=c.bounds.x+c.bounds.w+1e-6&&p.y<=c.bounds.y+c.bounds.h+1e-6),c.id+' obstacle outside board');
     assert.ok([...c.voids,...c.water].every(q=>!overlaps(r,q)),c.id+' obstacle intersects hazard');
   };
   c.walls.forEach(validate);
   c.walls.forEach((a,i)=>c.walls.slice(i+1).forEach(b=>assert.ok(!overlaps(a,b),c.id+' overlapping walls')));
   for(const m of c.movers){
     for(let t=0;t<=m.period;t++){
       const r=obstacleAt(m,t);validate(r);
       assert.ok(c.walls.every(w=>!overlaps(r,w)),c.id+' moving rail overlaps wall');
       for(const n of c.movers.filter(n=>n!==m)){
         for(let u=0;u<=n.period;u+=4)assert.ok(!overlaps(r,obstacleAt(n,u)),c.id+' moving rails intersect');
       }
     }
   }
 }
});
test('covered passage has a collision-free entrance and roof supported by both physical piers',()=>{
 const c=COURSES.find(c=>c.id==='pasar-lane'),roof=c.arches[0];
 assert.ok(roof.clearance>2*RADIUS);
 assert.equal(c.walls.filter(w=>overlaps(w,roof)&&w.height===roof.clearance).length,2);
 assert.ok(archSections(c,roof).every(s=>s.base.every(p=>p.z>=roof.clearance)));
 const b={...createBall(c),x:240,y:380,checkpoint:{x:240,y:380,z:0}};
 const r=simulate(b,{x:0,y:-.5},{...c,movers:[]});
 assert.ok(r.points.some(p=>p.y<270),'ball passes below roof');
 assert.ok(!r.events.some(e=>e.type==='bounce'&&e.y>262),'passage itself is clear; the post sits beyond it');
});

test('Skybridge cannot be aced by aiming straight at the cup; the jump pad lines up with its ramp',()=>{
 const c=COURSES.find(c=>c.id==='kl-sky'),a=Math.atan2(c.cup.y-c.tee.y,c.cup.x-c.tee.x);
 for(let p=.1;p<1;p+=.02)assert.notEqual(simulate(createBall(c),{x:Math.cos(a)*p,y:Math.sin(a)*p},c).state.status,'holed');
 const d=COURSES.find(c=>c.id==='pasar-booster'),pad=d.surfaces[0],ramp=d.terrain[0];
 assert.deepEqual([pad.x,pad.w],[ramp.x,ramp.w]);assert.ok(pad.y<=ramp.y+ramp.h);
});

test('no hole can be aced by aiming straight at the cup, whatever the power or gate timing',()=>{
 for(const c of COURSES){
  const a=Math.atan2(c.cup.y-c.tee.y,c.cup.x-c.tee.x),per=Math.max(1,...c.movers.map(m=>m.period));
  for(let p=.3;p<1;p+=.04)for(let t=0;t<(c.movers.length?6:1);t++)
   assert.notEqual(simulate({...createBall(c),tick:Math.round(per*t/6)},{x:Math.cos(a)*p,y:Math.sin(a)*p},c,{sampleEvery:9999}).state.status,'holed',c.id+' at '+p);
 }
});

// Expected strokes for a decent human (about 1 degree of aim and 2.5% of power error) who tries the
// jump, against what the long way round usually costs. Jumps must tempt, punish and still pay.
const LONG_WAY={'padi-bank':4,'island-hop':4.3,'pasar-final':3.9};
function gamble(c,par,from=c.tee,low=.5){
 const j=c.jump,a0=Math.atan2(j.y+j.h/2-from.y,j.x+j.w/2-from.x),rows=[],b={...createBall(c),...from,z:0,checkpoint:{...from,z:0}},far=j.y-60,top=Math.round((1-low)/.025);
 for(let i=0;i<=34;i++){rows.push([]);for(let k=0;k<=top;k++){
  const a=a0+(i-17)*.0175,p=Math.min(.999,low+k*.025),r=simulate(b,{x:Math.cos(a)*p,y:Math.sin(a)*p},{...c,movers:[]},{sampleEvery:9999}),s=r.state,air=r.events.some(e=>e.type==='air'&&e.y<=j.y+4); // left over the lip, not off the side
  const d=Math.hypot(s.x-c.cup.x,s.y-c.cup.y),miss=s.status==='water'||s.status==='recovered',across=air&&!miss&&s.y<far;
  rows[i].push([s.status==='holed'?1:miss?3+par:across?2+Math.max(0,(d-60)/150):1+par,across?1:0,miss?1:0,s.status==='holed'?1:0]);
 }}
 let best=[99];for(let i=0;i<rows.length;i++)for(let k=0;k<=top;k++){const t=[0,0,0,0];let n=0;
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const m=rows[i+u]?.[Math.min(top,k+v)],w=Math.exp(-(u*u+v*v)/2);if(m){n+=w;m.forEach((x,q)=>t[q]+=x*w);}}
  if(t[1]/n>.15&&t[0]/n<best[0])best=t.map(x=>x/n);}
 return best;
}
const j=c=>({x:c.jump.x+c.jump.w/2,y:c.jump.y+c.jump.h+12});
test('jumps beat the long way only slightly, and a real share of tries is punished',()=>{
 const jumps=COURSES.filter(c=>c.jump);assert.deepEqual(jumps.map(c=>c.id).sort(),Object.keys(LONG_WAY).sort());
 for(const c of jumps){const par=LONG_WAY[c.id],[strokes,across,missed]=gamble(c,par);
  assert.ok(strokes<par&&strokes>par*.5,c.id+' gamble costs '+strokes+' against '+par);
  assert.ok(across>.45&&across<.85,c.id+' lands '+across);assert.ok(missed>.12,c.id+' has no real risk: '+missed);
  // Spending a stroke to stop at the foot of the ramp must not beat jumping from the tee.
  // The estimate ignores walls between landing and cup, so allow half a stroke of error.
  const foot={x:j(c).x,y:j(c).y};if(foot.y<c.tee.y-20)assert.ok(1+gamble(c,par,foot,.25)[0]>strokes-.5,c.id+' rewards parking beside the ramp');}
});
test('missing a jump costs two extra strokes; other hazards still cost one',()=>{
 const index=COURSES.findIndex(c=>c.id==='island-hop'),c=COURSES[index],j=c.jump,a=Math.atan2(j.y+j.h/2-c.tee.y,j.x+j.w/2-c.tee.x);
 const play=(shot)=>{const m=createMatch([{id:'a',name:'A'}],{mode:'full',cap:10,timer:30},0,'sim');m.holes[0]=index;m.players[0].ball=createBall(c);
  assert.ok(takeShot(m,'a',shot,0,1,1000));updateMatch(m,m.players[0].flight.to+1);return m.players[0];};
 let jumped,rolled;
 for(let p=.5;p<1&&!(jumped&&rolled);p+=.01)for(let d=-.7;d<=.3;d+=.02){const s={x:Math.cos(a+d)*p,y:Math.sin(a+d)*p},r=simulate(createBall(c),s,c);
  if(r.state.status!=='water')continue;if(r.events.some(e=>e.type==='air'&&e.y<=j.y+4))jumped??=s;else if(!r.events.some(e=>e.type==='air'))rolled??=s;}
 assert.ok(jumped&&rolled);
 assert.deepEqual([play(jumped).strokes,play(jumped).outcome],[3,'missed-jump']);assert.deepEqual([play(rolled).strokes,play(rolled).outcome],[2,'water']);
});

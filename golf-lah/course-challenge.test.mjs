import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES, RADIUS, COURSE_REVISION} from './courses.mjs';
import {clearVisualLie,createBall,simulate,obstacleAt,startShot,step,PIPE_Z} from './physics.mjs';
import {aimGuide} from './guide.mjs';
import {heightAt,archSections} from './terrain.mjs';
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
test('18 distinct original layouts have clear tees, cups and a navigable dry route',()=>{
 assert.equal(COURSE_REVISION,7);assert.equal(COURSES.length,18);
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

// A decent human attempt: about 1 degree of aim and 2.5% of power error.
function pipeChance(c){
 const rad=Math.PI/180,a0=Math.atan2(c.pipe.y-c.tee.y,c.pipe.x-c.tee.x),da=.3*rad,dp=.01,b=createBall(c),hit=[],wet=[],won=[];
 for(let i=0;i<=36;i++){hit.push([]);wet.push([]);won.push([]);for(let j=0;j<=44;j++){
  const a=a0+(i-18)*da,p=.45+j*dp,r=simulate(b,{x:Math.cos(a)*p,y:Math.sin(a)*p},{...c,movers:[]},{sampleEvery:9999});
  const through=r.events.some(e=>e.type==='pipe');hit[i].push(through?1:0);wet[i].push(!through&&r.state.status==='water'?1:0);
  const holed=r.state.status==='holed';won[i].push(through&&holed?1:0);
  if(through)assert.ok(holed||r.state.status==='ready'&&Math.hypot(r.state.x-c.cup.x,r.state.y-c.cup.y)<50,c.id+' pipe must leave a makeable putt');
 }}
 let best=[0,0,0];for(let i=0;i<37;i++)for(let j=0;j<45;j++){let n=0,h=0,w=0,z=0;for(let u=-8;u<=8;u++)for(let v=-6;v<=6;v++){
  const k=Math.exp(-.5*((u*.3)**2+(v*dp/.025)**2));n+=k;h+=k*(hit[i+u]?.[j+v]||0);w+=k*(wet[i+u]?.[j+v]||0);z+=k*(won[i+u]?.[j+v]||0);}if(h/n>best[0])best=[h/n,w/n,z/n];}
 return best;
}
test('eight risky pipes: one in three attempts get through to a distant exit, about one in ten drop in, misses can find water',()=>{
 const pipes=COURSES.filter(c=>c.pipe);assert.equal(pipes.length,8);
 for(const c of pipes){const [chance,water,drop]=pipeChance(c);
  assert.ok(Math.hypot(c.pipe.exit.x-c.cup.x,c.pipe.exit.y-c.cup.y)>=100,c.id+' exit too near the cup');
  assert.ok(drop>=.06&&drop<=.16,c.id+' drop-in chance '+drop);
  assert.ok(chance>=.24&&chance<=.43,c.id+' chance '+chance);assert.ok(water>=.1,c.id+' has no real risk: '+water);}
});
test('pipe travel hides the ball, keeps prediction and live play identical, and the guide never reveals it',()=>{
 const c=COURSES.find(c=>c.id==='mamak-zigzag'),a=Math.atan2(c.pipe.y-c.tee.y,c.pipe.x-c.tee.x);let shot;
 for(let p=.45;p<.65&&!shot;p+=.005)for(let d=-.05;d<=.05;d+=.01){const s={x:Math.cos(a+d)*p,y:Math.sin(a+d)*p};if(simulate(createBall(c),s,c).state.status==='holed'){shot=s;break;}}
 assert.ok(shot);const r=simulate(createBall(c),shot,c),live=startShot(createBall(c),shot);
 while(live.status==='rolling')step(live,c);
 assert.deepEqual(live,r.state);assert.equal(live.pipe,undefined);
 assert.ok(r.points.some(p=>p.z===PIPE_Z));assert.deepEqual(r.events.filter(e=>e.type.startsWith('pipe')).map(e=>e.type),['pipe','pipe-out']);
 assert.ok(aimGuide(createBall(c),shot,c).points.every(p=>p.z>=0&&p.y>c.pipe.y-c.pipe.r-1));
});

test('Sawah Bend launch ramp: a full-power jump lands about one in three, drops in about one in ten, and soft launches fall short',()=>{
 const c=COURSES.find(c=>c.id==='padi-bank');let n=0,land=0,holed=0;
 // Human error around the intended line: full power, 1.387 rad.
 for(let i=-15;i<=15;i++)for(let j=-15;j<=0;j++){
  const u=i/6,v=j/6,k=Math.exp(-(u*u+v*v)/2)*(j?1:3.6),a=-1.387+u*.0155,p=Math.min(.999,1+v*.0225),r=simulate(createBall(c),{x:Math.cos(a)*p,y:Math.sin(a)*p},c,{sampleEvery:9999}),s=r.state;n+=k;
  if(!r.events.some(e=>e.type==='air'))continue;if(s.status==='holed'){land+=k;holed+=k;}else if(s.status==='ready'&&s.y<262)land+=k;
 }
 assert.ok(land/n>.24&&land/n<.45,'landing share '+land/n);assert.ok(holed/n>.05&&holed/n<.17,'drop-in share '+holed/n);
 const soft=simulate(createBall(c),{x:Math.cos(-1.387)*.6,y:Math.sin(-1.387)*.6},c);assert.equal(soft.state.status,'recovered');
});

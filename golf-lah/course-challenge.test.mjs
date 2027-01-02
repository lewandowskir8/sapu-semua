import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES, RADIUS, COURSE_REVISION} from './courses.mjs';
import {clearVisualLie,createBall,simulate} from './physics.mjs';
import {heightAt} from './terrain.mjs';
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
test('18 distinct original layouts have clear tees, cups and a navigable dry route',()=>{
 assert.equal(COURSE_REVISION,2);assert.equal(COURSES.length,18);
 for(const source of COURSES){
   const c={...source,movers:[]},b=c.bounds,g=8;
   assert.ok(c.walls.some(w=>Number.isFinite(w.angle)&&w.angle!==0),c.id+' angled bank');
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

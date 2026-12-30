import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatch,canShoot,takeShot,updateMatch,currentCourse,standings} from './match.mjs';
import {botShot} from './bots.mjs';
test('three bots complete all 18 holes within stroke cap, no invalid actions',()=>{
 const m=createMatch([{id:'a',name:'Hard',bot:'hard'},{id:'b',name:'Normal',bot:'normal'},{id:'c',name:'Easy',bot:'easy'}],{mode:'full',cap:10,timer:30},0,'sim');
 let now=0,steps=0;
 while(m.phase!=='finished'&&steps++<1500){
   if(m.phase==='summary'){now=m.nextAt;updateMatch(m,now);continue;}
   for(const p of m.players)if(canShoot(m,p.id,now))assert.ok(takeShot(m,p.id,botShot(p,currentCourse(m),now-m.started,p.bot),m.index,p.seq+1,now));
   const next=m.players.map(p=>p.flight?.to).filter(Number.isFinite);assert.ok(next.length,'match must not stall');
   now=Math.min(...next);updateMatch(m,now);
 }
 assert.equal(m.phase,'finished');
 for(const p of m.players){assert.equal(p.scores.length,18);assert.ok(p.scores.every(n=>n>=1&&n<=10));}
 assert.equal(m.players[0].holedHistory.filter(Boolean).length,18,'Hard bot must have a finishing route on all 18');
 console.log(standings(m).map(p=>({name:p.name,total:p.total,completed:m.players.find(x=>x.id===p.id).holedHistory.filter(Boolean).length})));
});

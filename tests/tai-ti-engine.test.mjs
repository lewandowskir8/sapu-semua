import assert from 'node:assert/strict';
import {deal,ready,act,validate,botMove,classify,beats,view} from '../tai-ti/engine.mjs';
let seed=4;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32);
const seats=n=>Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i,bot:i>=2}));
assert.equal(classify([0,1,2]),null);
assert.equal(classify([0,1,2],true).name,'Triple');
assert.equal(classify([0,5,10,15,16]).name,'Straight');
assert.equal(classify([48,0,5,10,15]).name,'Straight');
assert.equal(classify([44,49,2,7,8]).name,'Straight');
assert.equal(classify([32,36,40,44,48]).name,'Flush');
assert.equal(classify([0,0]),null);
assert(beats(classify([3]),classify([2])));
assert(!beats(classify([2,3]),classify([1])));
assert(beats(classify([0,1,2,3,4]),classify([0,4,8,12,16]))===false);
let turns=0;
for(const n of [3,4])for(const triples of [false,true])for(let i=0;i<75;i++){
 const s=deal(seats(n),triples,random);
 assert(s.hands[s.turn].includes(0));assert.equal(s.hands[s.turn].length,n===3?18:13);
 assert.equal(Object.values(s.hands).flat().length,52);
 assert(!Object.hasOwn(view(s,'p0'),'hands'));assert.equal(view(s,'p0').hand.length,s.hands.p0.length);
 assert.equal(s.phase,'arrange');ready(s,'p0');assert.equal(s.phase,'arrange');ready(s,'p1');assert.equal(s.phase,'play');
 assert(validate(s,s.turn,[]));assert(validate(s,s.turn,[52]));assert(validate(s,s.turn,[0,0]));
 let moves=0;
 while(s.phase==='play'){
  const id=s.turn,cards=botMove(s.hands[id],s.table,s.opening,triples);
  assert.equal(act(s,id,cards),'');assert.equal(new Set([...Object.values(s.hands).flat(),...s.played]).size,52);
  assert.equal(Object.values(s.hands).flat().length+s.played.length,52);
  assert(++moves<500);
 }
 assert.equal(s.hands[s.winner].length,0);turns+=moves;
}
console.log('PASS 300 complete seeded matches, '+turns+' turns; conservation, private views, valid combos, readiness and opening rules');

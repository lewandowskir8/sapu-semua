import assert from 'node:assert/strict';
import {deal,ready,act,validate,botMove,classify,beats,view,displayPlay,sortHand,groupHand} from '../tai-ti/engine.mjs';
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
// Display order and deciding card agree with the existing comparison key.
assert.deepEqual(displayPlay([0,5,15,49,8]),{cards:[49,0,5,8,15],deciders:[49],caption:'Highest: 2♣'});
assert.deepEqual(displayPlay([44,49,2,7,8]).cards,[44,49,2,7,8]);
assert.deepEqual(displayPlay([16,0,15,5,10]).cards,[0,5,10,15,16]);
assert.deepEqual(displayPlay([3,9,0,8,1]).deciders,[0,1,3]);
assert.deepEqual(displayPlay([3,9,0,8,1]).cards,[8,9,0,1,3]);
assert.deepEqual(displayPlay([18,16,17],true).deciders,[18]);
assert.deepEqual(displayPlay([3,4,12,24,40]).deciders,[]);
// Sorting is explicitly requested and does not mutate the original hand.
const unsorted=[49,2,45,3,16,50];
assert.deepEqual(sortHand(unsorted,'rank'),[50,49,45,16,3,2]);
assert.deepEqual(sortHand(unsorted,'suit'),[16,49,45,50,2,3]);
assert.deepEqual(sortHand(unsorted,'manual'),unsorted);
assert.deepEqual(unsorted,[49,2,45,3,16,50]);
assert.deepEqual(groupHand(unsorted,[45,16]),[49,2,45,16,3,50]);
assert.deepEqual(groupHand(unsorted,[45,16],2),[49,45,16,2,3,50]);
assert.deepEqual(groupHand(unsorted,[45,16],-1),[49,2,3,50,45,16]);
for(const n of [3,4]){
 const solo=deal(seats(n).map((p,i)=>({...p,bot:i!==0})),true,random);
 assert.equal(solo.ready.length,n-1);
 assert.equal(solo.phase,'arrange');
 assert(ready(solo,'p0'));
 assert.equal(solo.phase,'play');
 let moves=0;
 while(solo.phase==='play'){
  assert.equal(act(solo,solo.turn,botMove(solo.hands[solo.turn],solo.table,solo.opening,true)),'');
  assert.equal(new Set([...Object.values(solo.hands).flat(),...solo.played]).size,52);
  assert(++moves<500);
 }
}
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

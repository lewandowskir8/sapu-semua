import assert from 'node:assert/strict';
import {deal,ready,act,validate,botMove,view} from '../tai-ti/engine.mjs';
import {nextRoundNoFinishTwos} from '../tai-ti/session-guards.mjs';
import {ensureTurnClock,expireTurn} from '../tai-ti/turn-clock.mjs';
const seats=n=>Array.from({length:n},(_,i)=>({id:'p'+i,bot:i>0}));
function fixture(hand,other=[8,12],third=[16,20]){
 return {players:seats(3),hands:{p0:hand,p1:other,p2:third},triples:true,noFinishTwos:true,blocked:[],phase:'play',ready:[],turn:'p0',opening:false,table:[],leader:null,passes:0,history:[],played:[],winner:null,finishOrder:[],version:0};
}
for(const hand of [[48],[49],[50],[51],[48,49],[48,49,50]]){
 const s=fixture(hand);
 assert.match(validate(s,'p0',hand),/Cannot finish/);
 assert.match(act(s,'p0',hand),/Cannot finish/);
 assert.deepEqual(s.hands.p0,hand);
 s.noFinishTwos=false;assert.equal(act(s,'p0',hand),'');assert.equal(s.winner,'p0');
}
const legacyRoom={players:seats(3),triples:true};
const oldRound=fixture([49]);delete oldRound.noFinishTwos;
assert.equal(nextRoundNoFinishTwos(legacyRoom),true);
assert.equal(nextRoundNoFinishTwos({...legacyRoom,noFinishTwos:false}),false);
assert.equal(nextRoundNoFinishTwos({...legacyRoom,noFinishTwos:true}),true);
assert.equal(deal(legacyRoom.players,true,Math.random,nextRoundNoFinishTwos(legacyRoom)).noFinishTwos,true);
assert.equal(validate(oldRound,'p0',[49]),'','Active legacy rounds are preserved');
const nextRound=fixture([49]);nextRound.noFinishTwos=nextRoundNoFinishTwos(legacyRoom);
assert.match(act(nextRound,'p0',[49]),/Cannot finish/);
const combo=fixture([48,49,50,0,1]);assert.equal(act(combo,'p0',combo.hands.p0),'');assert.equal(combo.winner,'p0');
const stuck=fixture([4,48],[8,49],[16,20]);
assert.deepEqual(botMove(stuck.hands.p0,[],false,true,true),[48]);
assert.equal(act(stuck,'p0',[4]),'');assert.deepEqual(stuck.blocked,['p0']);assert.equal(stuck.turn,'p1');
assert.equal(act(stuck,'p1',[8]),'');assert.equal(stuck.phase,'end');assert.equal(stuck.winner,'p2');assert.deepEqual(stuck.finishOrder,['p2','p1','p0']);assert.deepEqual(stuck.hands.p0,[48]);
assert.deepEqual(view(stuck,'p1').blocked,['p0','p1']);
const reset=fixture([4,48],[8,12],[16,20]);
act(reset,'p0',[4]);act(reset,'p1',[]);act(reset,'p2',[]);
assert.equal(reset.turn,'p1');assert.deepEqual(reset.table,[]);
const timed=fixture([4,48]);
ensureTurnClock(timed,15,1000);assert(expireTurn(timed,0,16000));assert.deepEqual(timed.hands.p0,[4]);assert.deepEqual(timed.blocked,[]);
let seed=53;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32);
let turns=0;
for(const n of [3,4])for(const triples of [false,true])for(let i=0;i<30;i++){
 const s=deal(seats(n),triples,random,true);ready(s,'p0');let moves=0;
 while(s.phase==='play'){
  const id=s.turn,hand=s.hands[id],cards=botMove(hand,s.table,s.opening,triples,true);
  assert(!s.blocked.includes(id));assert.equal(act(s,id,cards),'');
  assert.equal(new Set([...Object.values(s.hands).flat(),...s.played]).size,52);
  assert.equal(Object.values(s.hands).flat().length+s.played.length,52);
  assert(++moves<500);
 }
 assert.equal(s.finishOrder.length,n);assert.equal(new Set(s.finishOrder).size,n);assert(!s.blocked.includes(s.winner));turns+=moves;
}
console.log('PASS no-2 finishes, five-card exception, default winner, trick reset, timeout, 120 seeded matches ('+turns+' turns)');

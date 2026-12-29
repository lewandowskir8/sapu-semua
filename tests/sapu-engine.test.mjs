import assert from 'node:assert/strict'
import {act,bot,cur,makeDeck,newGame,viewFor,okRule,score,insertPlace} from '../sapu/engine.mjs'

assert.deepEqual(okRule(),{k:'regions',n:3,ev:false});
assert.deepEqual(okRule({k:'stars',n:8,ev:true}),{k:'stars',n:8,ev:true});
assert.deepEqual(okRule({k:'stars'}),{k:'stars',n:8,ev:false});
assert.deepEqual(okRule({k:'regions',n:2}),{k:'regions',n:2,ev:false});
const defaultState=newGame([{id:'a',name:'A'},{id:'b',name:'B'}]);
assert.deepEqual(defaultState.rule,{k:'regions',n:3,ev:false});
const defaultPlayer=defaultState.players[0];insertPlace(defaultPlayer,'sw',{t:'place',k:'mulu',r:'sw'});insertPlace(defaultPlayer,'sw',{t:'place',k:'kuching',r:'sw'});
assert.equal(score(defaultState,defaultPlayer),1);

// Seeded bot games exercise the extracted engine without loading the browser.
let seed=207
const random=Math.random
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const expected=makeDeck().map(c=>c.id).sort()
function checkCards(state){
 const cards=[...state.deck,...state.disc,...state.players.flatMap(p=>[
  ...p.hand,...p.bank,...Object.values(p.reg).flat(),...Object.values(p.mkt)
 ])]
 assert.deepEqual(cards.map(c=>c.id).sort(),expected,'Every card must exist in exactly one location')
}
let moves=0
try{
 for(let match=0;match<100;match++){
  const size=2+match%4
  const state=newGame(Array.from({length:size},(_,i)=>({id:'p'+i,name:'Bot '+i,ava:i,bot:true})),{k:'stars',n:8,ev:match%2===0})
  checkCards(state)
  assert.equal(viewFor(state,'p0').players[1].hand,null)
  const notTurn=state.players.find(p=>p!==cur(state))
  assert.equal(act(state,notTurn.id,{t:'end'}),'Not your turn')
  let steps=0
  while(!state.win&&steps++<2000){
   const id=state.pend?Object.keys(state.pend.w)[0]:cur(state).id
   const move=bot(state,id)
   assert.equal(act(state,id,move),undefined,JSON.stringify({match,id,move}))
   checkCards(state)
   moves++
  }
  assert(state.win,'Bot match did not finish')
 }
}finally{Math.random=random}
console.log('PASS 100 seeded Sapu matches, '+moves+' moves, card conservation, private hands and turn validation')

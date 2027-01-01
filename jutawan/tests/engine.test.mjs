import test from 'node:test'
import assert from 'node:assert/strict'
import {start,apply,intent,expire} from '../engine.mjs'
import {rules,tiles,finances,rent,settings,resale,groups} from '../economy.mjs'
import {tick} from '../bots.mjs'
const roster=[0,1,2,3].map(id=>({name:'P'+id,id,ava:4+id}))
const game=(n=2)=>start(roster.slice(0,n),{mode:'Standard'},0,()=>0)
const roll=(s,die=1)=>apply(s,s.active,intent(s,'roll',{die:6}),s.ready,()=>(die-.5)/6)
const move=(s,type,p=s.active,args={})=>apply(s,p,intent(s,type,args),s.ready,()=>0)
const lot=(s,i,owner,level=0)=>Object.assign(s.lots[i],{owner,level})
const total=s=>s.players.reduce((sum,_,k)=>sum+finances(s,k).total,0)
test('28-tile board, 19 city deeds, mixed regions, default unlimited',()=>{
  assert.equal(tiles.length,28);assert.equal(tiles.filter(t=>t.price).length,22)
  assert.equal(groups.Public.length,3)
  assert.deepEqual(Object.entries(groups).filter(([g])=>g!=='Public').map(([,ids])=>ids.length),[2,3,3,3,3,3,2])
  assert.equal(game().ends,900000);assert.equal(settings().minutes,null);assert.equal(start(roster.slice(0,2),{},0,()=>0).ends,null)
  assert.throws(()=>game(1));assert.throws(()=>settings('Long'))
})
test('authority, stale revision and exactly one bonus roll on six',()=>{
  const s=game(),a=intent(s,'roll',{die:1})
  assert(!apply(s,1,a,0));assert(!apply(s,0,a,s.deadline))
  assert(apply(s,0,a,0,()=>.99));assert.equal(s.die,6)
  assert.equal(s.active,0);assert.equal(s.phase,'buy');assert(s.rolled);assert(move(s,'pass'));assert.equal(s.phase,'roll')
  assert(!apply(s,0,a,s.ready))
  assert(roll(s,1));assert.notEqual(s.phase,'buy');assert.equal(s.active,1)
})
test('only complete region, multiple before rolling, no turn consumed, no post-roll upgrades',()=>{
  const s=game();lot(s,1,0)
  assert(!move(s,'upgrade',0,{lot:1,stamp:0}))
  lot(s,2,0);const before=total(s)
  for(let k=0;k<3;k++){assert(move(s,'upgrade',0,{lot:1,stamp:k}));assert.equal(s.active,0);assert.equal(s.turn,1)}
  assert.equal(total(s),before);assert(!move(s,'upgrade',0,{lot:1,stamp:3}))
  assert.equal(rent(s,1),Math.round(tiles[1].base*rules.setBonus*rules.rents[3]))
  assert(roll(s,6));assert(!move(s,'upgrade',0,{lot:2,stamp:0}))
})
test('public portfolio scaling and no public development',()=>{
  const s=game();for(const i of groups.Public)lot(s,i,0)
  assert.equal(rent(s,3),tiles[3].base*3)
  assert(!move(s,'upgrade',0,{lot:3,stamp:0}));assert(move(s,'sell',0,{lot:groups.Public[1],stamp:0}))
  assert.equal(rent(s,3),tiles[3].base*2)
})
test('buy/sell, stale stamps, cash shortage',()=>{
  const s=game();assert(roll(s));const before=total(s)
  assert(move(s,'buy'));assert.equal(total(s),before)
  s.active=0;s.rolled=false
  assert(!move(s,'sell',0,{lot:1,stamp:0}))
  const amount=resale(s,1),cash=s.players[0].cash
  assert(move(s,'sell',0,{lot:1,stamp:1}));assert.equal(s.players[0].cash,cash+amount)
})
test('rent liquidation and bankruptcy remove player, skip seat, last standing',()=>{
  const s=game(3);lot(s,1,1,3);lot(s,2,1,3);lot(s,4,0)
  s.players[0].cash=5;s.players[0].pos=0
  const amount=5+resale(s,4)
  assert(roll(s));assert(s.players[0].out);assert.equal(s.players[0].cash,0)
  assert.equal(s.lots[4].owner,null);assert.equal(s.players[1].earned,amount);assert.equal(s.phase,'rent');assert(tick(s,s.deadline));assert.equal(s.active,1)
  s.active=2;s.players[2].cash=1;assert(roll(s));assert(tick(s,s.deadline));assert.equal(s.winner,1)
  assert(!move(s,'roll',1))
})
test('jail skip or bail, never repeat on roll six',()=>{
  const s=game();s.players[0].pos=tiles.findIndex(t=>t.name==='Jail')-6;assert(roll(s,6));assert.equal(s.players[0].jail,2);assert.equal(s.active,1)
  s.active=0;s.rolled=false;assert(!roll(s));assert(move(s,'pass'));assert.equal(s.players[0].jail,1)
  s.active=0;const cash=s.players[0].cash;assert(move(s,'bail'));assert.equal(s.players[0].cash,cash-rules.bail);assert.equal(s.players[0].jail,0)
})
const enterTrade=s=>{s.players[s.active].pos=tiles.findIndex(t=>t.name==='Trade')-1;assert(roll(s));assert.equal(s.phase,'trade')}
test('trade round tied to landing player; expires with no pending transfers',()=>{
  const s=game(3);lot(s,1,0);lot(s,2,1);enterTrade(s)
  const side=(lot,cash=0)=>({lot,cash,stamp:0})
  assert(!move(s,'offer',1,{to:2,give:side(2),take:side(1)}))
  assert(move(s,'offer',1,{to:0,give:side(2),take:side(1,20)}))
  assert(!move(s,'endTrade',1))
  assert(!apply(s,0,intent(s,'accept',{id:s.offers[0].id}),s.deadline))
  assert(tick(s,s.deadline));assert.equal(s.phase,'roll');assert.equal(s.offers.length,0);assert.equal(s.lots[1].owner,0)
})
test('receipt is authoritative, four seconds after movement, then next turn',()=>{
  const s=game(3);lot(s,1,1);assert(roll(s))
  assert.equal(s.phase,'rent');assert.equal(s.deadline-s.ready,4000)
  assert.equal(s.log[0],s.players[0].name+' paid '+s.players[1].name+' RM'+rent(s,1)+' for landing on Kangar.')
  assert.deepEqual(s.receipt,{from:0,to:1,lot:1,amount:rent(s,1),paid:rent(s,1),fromCash:s.players[0].cash,toCash:s.players[1].cash,bankrupt:false})
  assert(!move(s,'roll',0));assert(!tick(s,s.deadline-1));assert(tick(s,s.deadline));assert.equal(s.active,1);assert.equal(s.receipt,null)
})
test('three missed turns kicks AFK and resets owned/developed deeds, genuine move resets count',()=>{
  const s=start(roster.slice(0,3),{},0,()=>0)
  lot(s,1,0,2);lot(s,2,0,1)
  const missed=()=>{assert(tick(s,s.deadline));s.active=0;s.rolled=false;s.acted=false}
  missed();assert.equal(s.players[0].afk,1)
  missed();assert.match(s.log[0],/One more/);assert.equal(s.players[0].afk,2)
  assert(move(s,'upgrade',0,{lot:1,stamp:0}));assert.equal(s.players[0].afk,0);assert(s.acted)
  assert(tick(s,s.deadline));assert.equal(s.players[0].afk,0)
  s.active=0;missed();missed();assert(tick(s,s.deadline))
  assert.equal(s.players[0].outReason,'afk');assert.equal(s.players[0].cash,0)
  for(const i of [1,2]){assert.equal(s.lots[i].owner,null);assert.equal(s.lots[i].level,0)}
  assert.notEqual(s.active,0);assert(!move(s,'roll',0))
})
test('jail and post-roll decision timeouts do not count against AFK; unlimited survives timed horizon',()=>{
  const s=start(roster.slice(0,3),{},0,()=>0)
  assert.equal(s.ends,null);assert(!expire(s,1e12))
  s.players[0].jail=1;s.players[0].afk=2;assert(tick(s,s.deadline));assert.equal(s.players[0].afk,2)
  s.active=0;s.rolled=false;assert(roll(s));assert.equal(s.players[0].afk,0)
  assert(tick(s,s.deadline));assert.equal(s.players[0].afk,0)
})
test('expiry chooses remaining net worth, freezes state and denies late intents',()=>{
  const s=game(3);lot(s,1,0);s.players[2].out=true;s.players[2].cash=0
  assert(!expire(s,s.ends-1));assert(!apply(s,0,intent(s,'roll'),s.ends))
  assert(tick(s,s.ends));assert.equal(s.winner,0);assert.equal(s.reason,'time');assert(!tick(s,s.ends+1))
})
test('trade is round-only, atomic, stamp pinned, eliminated parties excluded',()=>{
  const s=game(3),side=(lot,cash=0,stamp=0)=>({lot,cash,stamp})
  lot(s,1,0);lot(s,2,1);const before=total(s);assert(!move(s,'offer',0,{to:1,give:side(1,20),take:side(2)}));enterTrade(s)
  assert(move(s,'offer',0,{to:1,give:side(1,20),take:side(2)}))
  const accept=intent(s,'accept',{id:s.offers[0].id})
  assert(!apply(s,2,accept,s.ready));assert(apply(s,1,accept,s.ready));assert(!apply(s,1,accept,s.ready))
  assert.equal(s.lots[1].owner,1);assert.equal(s.lots[2].owner,0);assert.equal(total(s),before)
  s.players[1].out=true
  assert(!move(s,'offer',0,{to:1,give:side(2,0,1),take:side(1,0,1)}))
})

test('counteroffer replaces the initial offer and only the other party can confirm',()=>{
 const s=game(3);lot(s,1,0);lot(s,2,1);enterTrade(s);const side=(lot,cash=0)=>({lot,cash,stamp:0})
 assert(move(s,'offer',1,{to:0,give:side(2),take:side(1,20)}))
 const id=s.offers[0].id
 assert(move(s,'counter',0,{id,to:1,give:side(1,10),take:side(2)}))
 assert.equal(s.offers.length,1);assert(!move(s,'accept',0,{id:s.offers[0].id}))
 assert(move(s,'accept',1,{id:s.offers[0].id}));assert.equal(s.lots[1].owner,1)
})

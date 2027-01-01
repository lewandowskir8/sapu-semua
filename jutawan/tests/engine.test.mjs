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
test('original 24-tile board, 19 tradable deeds, balanced pair regions and hard 15m',()=>{
  assert.equal(tiles.length,24);assert.equal(tiles.filter(t=>t.price).length,19)
  assert.equal(groups.Public.length,3)
  for(const [g,ids] of Object.entries(groups))if(g!=='Public')assert.equal(ids.length,2)
  assert.equal(game().ends,900000);assert.equal(settings().minutes,12)
  assert.throws(()=>game(1));assert.throws(()=>settings('Long'))
})
test('authority, stale revision and exactly one bonus roll on six',()=>{
  const s=game(),a=intent(s,'roll',{die:1})
  assert(!apply(s,1,a,0));assert(!apply(s,0,a,s.deadline))
  assert(apply(s,0,a,0,()=>.99));assert.equal(s.die,6)
  assert.equal(s.active,0);assert.equal(s.phase,'roll');assert(s.rolled)
  assert(!apply(s,0,a,s.ready))
  assert(roll(s,1));assert.equal(s.phase,'buy');assert(move(s,'pass'));assert.equal(s.active,1)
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
  assert(!move(s,'upgrade',0,{lot:3,stamp:0}));assert(move(s,'sell',0,{lot:11,stamp:0}))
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
  assert.equal(s.lots[4].owner,null);assert.equal(s.players[1].earned,amount);assert.equal(s.active,1)
  s.active=2;s.players[2].cash=1;assert(roll(s));assert.equal(s.winner,1)
  assert(!move(s,'roll',1))
})
test('jail skip or bail, never repeat on roll six',()=>{
  const s=game();s.players[0].pos=12;assert(roll(s,6));assert.equal(s.players[0].jail,2);assert.equal(s.active,1)
  s.active=0;s.rolled=false;assert(!roll(s));assert(move(s,'pass'));assert.equal(s.players[0].jail,1)
  s.active=0;const cash=s.players[0].cash;assert(move(s,'bail'));assert.equal(s.players[0].cash,cash-rules.bail);assert.equal(s.players[0].jail,0)
})
test('auction bids affordable, stale/low bids rejected, one winner and no duplicate debit',()=>{
  const s=game(3);s.players[0].pos=11;assert(roll(s));assert.equal(s.phase,'auction')
  const q=s.auction,i=q.lot,opening=q.bid,cash=s.players[1].cash
  assert(!move(s,'bid',1,{amount:opening-1}));assert(!move(s,'bid',1,{amount:1e6}))
  assert(move(s,'bid',1,{amount:opening}));assert(!move(s,'bid',1,{amount:opening+10}))
  assert(move(s,'auctionPass',0));assert(move(s,'auctionPass',2))
  assert.equal(s.lots[i].owner,1);assert.equal(s.players[1].cash,cash-opening);assert.equal(s.auction,null)
})
test('auction closes automatically, no late bid, no unconfirmed sale on match expiry',()=>{
  const s=game();s.players[0].pos=11;roll(s)
  const q=s.auction;assert(move(s,'bid',1,{amount:q.bid}))
  assert(!apply(s,0,intent(s,'bid',{amount:q.bid+10}),s.deadline))
  assert(tick(s,s.deadline,()=>0));assert.equal(s.lots[q.lot].owner,1)
  const z=game();z.players[0].pos=11;roll(z);assert(expire(z,z.ends));assert.equal(z.phase,'over');assert.equal(z.auction,null)
})
test('expiry chooses remaining net worth, freezes state and denies late intents',()=>{
  const s=game(3);lot(s,1,0);s.players[2].out=true;s.players[2].cash=0
  assert(!expire(s,s.ends-1));assert(!apply(s,0,intent(s,'roll'),s.ends))
  assert(tick(s,s.ends));assert.equal(s.winner,0);assert.equal(s.reason,'time');assert(!tick(s,s.ends+1))
})
test('trade is pre-roll, atomic, stamp pinned, bankrupt parties excluded',()=>{
  const s=game(3),side=(lot,cash=0,stamp=0)=>({lot,cash,stamp})
  lot(s,1,0);lot(s,2,1);const before=total(s)
  assert(move(s,'offer',0,{to:1,give:side(1,20),take:side(2)}))
  const accept=intent(s,'accept',{id:1})
  assert(!apply(s,2,accept,s.ready));assert(apply(s,1,accept,s.ready));assert(!apply(s,1,accept,s.ready))
  assert.equal(s.lots[1].owner,1);assert.equal(s.lots[2].owner,0);assert.equal(total(s),before)
  s.players[1].out=true
  assert(!move(s,'offer',0,{to:1,give:side(2,0,1),take:side(1,0,1)}))
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {start,apply,intent} from '../engine.mjs'
import {rules,tiles,finances,rent,settings,resale} from '../economy.mjs'
import {quote} from '../trades.mjs'
import {tick} from '../bots.mjs'
const roster=[0,1,2,3].map(id=>({name:'P'+id,id,ava:4+id}))
const game=(n=2)=>start(roster.slice(0,n),{},0,()=>0)
const land=(s,p,die=1)=>apply(s,p,intent(s,'roll',{die:6}),s.ready,()=>(die-1)/6)
const move=(s,type,p=s.active,args={})=>apply(s,p,intent(s,type,args),s.ready)
const lot=(s,i,owner,level=0)=>Object.assign(s.lots[i],{owner,level})
const total=s=>s.players.reduce((sum,_,k)=>sum+finances(s,k).total,0)
const side=(lot=null,cash=0,stamp=0)=>({lot,cash,stamp})
test('24 tiles, 2 to 4 seats and custom limits',()=>{
  assert.equal(tiles.length,24)
  for(const n of [2,3,4])assert.equal(game(n).players.length,n)
  assert.throws(()=>game(1))
  assert.throws(()=>settings('Custom',{cash:500,target:999}))
  assert.equal(settings('Custom',{timer:5}).timer,5)
})
test('roll is authoritative, duplicate and late actions fail, timeout uses same rules',()=>{
  const s=game(),a=intent(s,'roll',{die:6,cash:1e6})
  assert(!apply(s,1,a,0))
  assert(!apply(s,0,a,s.deadline))
  assert(apply(s,0,a,0,()=>0))
  assert.equal(s.die,1)
  assert(!apply(s,0,a,0))
  assert.equal(s.players[0].cash,1000)
  assert(tick(s,s.deadline))
  assert.equal(s.lots[1].owner,0)
  assert(tick(s,s.deadline))
})
test('buys and three builds conserve wealth, full districts and network sets increase rent',()=>{
  const s=game()
  assert(land(s,0))
  const cost=total(s)
  assert(move(s,'buy'))
  assert.equal(total(s),cost)
  for(let k=1;k<=3;k++){
    s.active=0;s.players[0].pos=0
    land(s,0)
    assert(move(s,'upgrade'))
    assert.equal(s.lots[1].level,k)
    assert.equal(total(s),cost)
  }
  s.active=0;s.players[0].pos=0
  land(s,0)
  assert(!move(s,'upgrade',0))
  const r=rent(s,1)
  lot(s,2,0);lot(s,4,0)
  assert.equal(rent(s,1),Math.round(r*rules.setBonus))
  for(const [i,j] of [[5,17],[11,23]]){
    lot(s,i,0)
    const base=rent(s,i)
    lot(s,j,0)
    assert(rent(s,i)>base)
  }
  assert(rent(s,11,6)>rent(s,11,1))
})
test('rent paid once, sale discount and partial rent never manufacture cash',()=>{
  const s=game()
  s.players[0].cash=1
  lot(s,1,1);lot(s,2,0)
  const sale=resale(s,2),a=intent(s,'roll')
  assert(apply(s,0,a,0,()=>0))
  assert(!apply(s,0,a,0,()=>0))
  assert.equal(s.players[0].cash,1+sale-rent(s,1))
  assert.equal(s.players[1].earned,rent(s,1))
  assert.equal(s.lots[2].owner,null)
  s.active=0;s.players[0].pos=0;s.players[0].cash=2
  land(s,0)
  assert.equal(s.players[0].cash,0)
  assert.equal(s.players[1].earned,rent(s,1)+2)
  assert.equal(s.winner,null)
})
test('insufficient cash cannot buy, sell only own property once',()=>{
  const s=game()
  s.players[0].cash=10
  lot(s,2,0);land(s,0)
  assert(!move(s,'buy'))
  assert(!move(s,'sell',1,{lot:2,stamp:0}))
  assert(move(s,'sell',0,{lot:2,stamp:0}))
  assert(!move(s,'sell',0,{lot:2,stamp:0}))
  assert(move(s,'buy'))
})
test('swap plus cash is atomic and first simultaneous answer wins',()=>{
  const s=game(3)
  lot(s,1,0);lot(s,2,1)
  const before=total(s)
  assert(move(s,'offer',0,{to:1,give:side(1,20),take:side(2)}))
  const a=intent(s,'accept',{id:1}),cancel=intent(s,'reject',{id:1})
  assert(!apply(s,2,a,1))
  assert(apply(s,1,a,1))
  assert(!apply(s,0,cancel,1))
  assert(!apply(s,1,a,1))
  assert.equal(total(s),before)
  assert.equal(s.lots[1].owner,1)
  assert.equal(s.lots[2].owner,0)
})
test('reject, expire, no cash-only gifts, no forged stamp, no stale or negative trades',()=>{
  const s=game()
  lot(s,1,0)
  const offer={to:1,give:side(1),take:side(null,105)}
  for(const x of [-1,0,2.5,NaN,1e9,Infinity,'105'])assert(!quote(s,0,1,offer.give,side(null,x)))
  assert(!quote(s,0,1,side(null,105),offer.take))
  assert(!quote(s,0,1,side(1,0,9),offer.take))
  assert(move(s,'offer',0,offer))
  assert(!apply(s,1,intent(s,'accept',{id:1}),rules.offerMs))
  assert(tick(s,rules.offerMs))
  assert(!s.offers.length)
  const z=game()
  lot(z,1,0)
  assert(move(z,'offer',0,offer))
  assert(move(z,'reject',1,{id:1}))
  assert(move(z,'offer',0,offer))
  z.players[1].cash=1
  assert(!move(z,'accept',1,{id:3}))
  z.players[1].cash=120
  assert(move(z,'sell',0,{lot:1,stamp:0}))
  assert(!z.offers.length)
})
test('rent win, frozen result and clean rematch reject previous match intents',()=>{
  const s=game()
  lot(s,1,1)
  s.players[1].cash=s.cfg.target-tiles[1].price-10
  const old=intent(s,'roll')
  land(s,0)
  assert.equal(s.winner,1)
  assert(!move(s,'roll'))
  const again=start(s.players,s.cfg,0,()=>0,s.match+1)
  assert(!apply(again,0,old,0))
  assert.equal(again.lots[1].owner,null)
  assert.equal(again.players[1].earned,0)
})
test('START and tax settle before victory',()=>{
  const s=game()
  s.players[0].pos=23
  land(s,0)
  assert.equal(s.players[0].cash,1200)
  s.players[1].pos=14
  const before=s.players[1].cash
  land(s,1)
  assert.equal(s.players[1].cash,before-rules.tax)
})
test('a trade during an upgrade decision cannot strand the active player',()=>{
  const s=game()
  lot(s,1,0)
  land(s,0)
  assert.equal(s.phase,'upgrade')
  assert(move(s,'offer',1,{to:0,give:side(null,105),take:side(1)}))
  assert(move(s,'accept',0,{id:2}))
  assert.equal(s.phase,'roll')
  assert.equal(s.active,1)
  assert.equal(s.lots[1].owner,1)
})
test('property swap and resale invalidate competing offers',()=>{
  const s=game(3)
  lot(s,1,0);lot(s,2,1)
  assert(move(s,'offer',0,{to:1,give:side(1),take:side(2)}))
  assert(move(s,'offer',2,{to:1,give:side(null,125),take:side(2)}))
  assert(move(s,'accept',1,{id:1}))
  assert(!s.offers.length)
  assert(!move(s,'accept',1,{id:2}))
  assert.equal(s.lots[2].owner,0)
})
test('cash sale to bot, rejected unfair proposal and expiry',()=>{
  const s=game()
  s.players[1].bot=true
  lot(s,1,0)
  assert(move(s,'offer',0,{to:1,give:side(1),take:side(null,100)}))
  assert(tick(s,1600))
  assert.equal(s.lots[1].owner,1)
  assert.equal(s.players[0].cash,1100)
  assert(move(s,'offer',0,{to:1,give:side(null,90),take:side(1,0,1)}))
  assert(tick(s,1800))
  assert.equal(s.lots[1].owner,1)
  assert(!s.offers.length)
})

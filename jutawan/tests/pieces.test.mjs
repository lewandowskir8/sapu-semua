import test from 'node:test'
import assert from 'node:assert/strict'
import {chip,route,hopFrame} from '../pieces.mjs'
import {start,apply,intent} from '../engine.mjs'
import {rules,tiles} from '../economy.mjs'
const roster=[{id:'host',name:'A',ava:9},{id:'guest',name:'B',ava:5}]
let reduced=false
globalThis.matchMedia=()=>({matches:reduced})
test('all platform avatars render on a single chip with the source artwork',()=>{
  for(let i=0;i<10;i++)assert.match(chip(i),i<4?/<svg/:new RegExp('ava-'+i+'[.]webp'))
})
test('each possible roll hops once per pip around every corner within the host delay',()=>{
  for(let i=0;i<tiles.length;i++)for(let d=1;d<=6;d++){
    const s=start(roster,{},0,()=>0)
    s.players[0].pos=i
    const old=structuredClone(s)
    assert(apply(s,0,intent(s,'roll'),0,()=>(d-.5)/6))
    const r=route(old,s,s.ready)
    assert.deepEqual(r.path,Array.from({length:d+1},(_,k)=>(i+k)%tiles.length))
    assert.equal(r.k,0)
    assert(r.arrival+220<=s.ready&&r.step>=340&&s.ready<=rules.animation)
    for(let j=1;j<=d;j++){
      const land=r.delay+j*r.step
      assert.equal(hopFrame(r,land-1).index,j-1)
      assert.equal(hopFrame(r,land).index,j)
      assert.equal(hopFrame(r,land).ring,j-1)
      assert.equal(hopFrame(r,land+65).ring,j)
    }
    for(let elapsed=0;elapsed<=s.ready;elapsed+=37){
      const f=hopFrame(r,elapsed)
      assert(f.ring<=f.index&&f.index-f.ring<=1)
      assert(f.progress>=0&&f.progress<1)
    }
    assert(hopFrame(r,r.arrival+65).done)
  }
})
test('do not replay stale, duplicate, late or reduced-motion rolls',()=>{
  const s=start(roster,{},0,()=>0)
  const old=structuredClone(s)
  apply(s,0,intent(s,'roll'),0,()=>0)
  assert(!route(s,s,1150))
  assert(!route(old,s,300))
  assert(!route(old,{...s,rev:10},1150))
  reduced=true
  assert(!route(old,s,1150))
})


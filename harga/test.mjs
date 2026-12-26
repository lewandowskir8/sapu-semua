import assert from 'node:assert/strict'
import fs from 'node:fs'
import {parse,points,grade,day,life,rank,bot,select,view,accept,tier} from './core.mjs'
const pool=JSON.parse(fs.readFileSync(new URL('products.json',import.meta.url))).products.filter(p=>!p.retired)
const catalog=new Map(pool.map(x=>[x.id,x]))
for(let [n,p] of [[0,1000],[1,950],[3,900],[5,850],[10,750],[15,650],[20,550],[30,400],[40,250],[50,100],[51,0]]){
 for(let sign of [-1,1]){
 assert.equal(points(10000+sign*100*n,10000),p)
 if(p)assert(points(10000+sign*(100*n+1),10000)<p)
 }
}
for(let n of ['-1','0','0.00','3e3','1.001','x','Infinity','','1000000000'])assert.equal(parse(n),null)
assert.equal(parse('999999999.99'),99999999999)
assert.equal(parse(123),null)
assert.equal(points(100,0),0)
assert.equal(bot(99999999999,0,()=>.99),99999999998)
assert.equal(parse('0.01'),1);assert.equal(parse('3.4'),340)
assert.deepEqual(grade([{guess:90},{guess:110},{}],100).map(x=>x.score),[850,850,0])
assert.equal(grade([{guess:1},{}],100)[0].score,0)
assert.equal(grade([{}],100)[0].error,100)
for(let [g,l,end] of [[100,3,3],[100,1,2],[120,2,2],[121,1,0],[null,1,0]])assert.equal(life(l,grade([{guess:g}],100)[0]),end)
let w={total:500,exact:1,error:50}
assert(rank(w,{...w,total:499})<0&&rank(w,{...w,exact:0})<0&&rank(w,{...w,error:51})<0&&!rank(w,w))
let s={deck:['x','y'],match:'m',phase:'play',num:1,until:500,players:[{id:'a'},{id:'b'}]}
let msg={match:'m',num:1,value:123}
assert(!accept(s,'a',null,499))
assert(!accept(s,'a',msg,500)&&!accept(s,'a',{...msg,num:2},499)&&!accept(s,'a',{...msg,value:0},499))
assert(accept(s,'a',msg,499)&&!accept(s,'a',msg,499))
assert(!('deck' in view(s,'b'))&&!('guess' in view(s,'b').players[0]))
assert.equal(view(JSON.parse(JSON.stringify(s)),'a').players[0].guess,123)
let d=Date.parse('2026-12-25T16:00Z')
assert.notEqual(day(d-1),day(d))
const daily=t=>select(pool,{count:5},[],day(t))
assert.deepEqual(daily(d),daily(d+1));assert.notDeepEqual(daily(d),daily(d-1))
assert.equal(select(pool,{count:10,categories:[]}).length,0)
let single=select(pool,{count:30,categories:['Drinks'],level:'Easy',range:0})
assert(single.length&&single.every(id=>catalog.get(id).category==='Drinks'&&tier(catalog.get(id).sen)===0))
assert.equal(select([pool[0],{...pool[0],id:'new'}],{count:2}).length,1)
let ids=pool.slice(0,5).map(x=>x.id)
assert.deepEqual(select(pool.slice(0,5),{count:2},ids.slice(0,4)),[ids[4],ids[0]])
let seed=53,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let sums=[0,0,0],rounds=0
for(let i=0;i<10000;i++){
 let n=[5,10,15,20,30][i%5],deck=select(pool,{count:n},[],String(i))
 assert.equal(new Set(deck).size,n)
 assert.equal(new Set(deck.map(id=>catalog.get(id).family)).size,n)
 for(let id of deck){
 let a=catalog.get(id).sen
 let players=sums.map((_,id)=>({id,guess:bot(a,id,random)}))
 for(let r of grade(players,a)){
 assert(r.guess!==a)
 let bonus=r.score&&r.diff===Math.min(...players.map(p=>Math.abs(p.guess-a)))?100:0
 assert.equal(r.score,points(r.guess,a)+bonus)
 sums[r.id]+=r.score
 }
 rounds++
 }
}
assert(sums[0]<sums[1]&&sums[1]<sums[2])
console.log({matches:10000,rounds,meanPoints:sums.map(n=>Math.round(n/rounds))})

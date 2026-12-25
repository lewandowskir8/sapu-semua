import assert from 'node:assert/strict'
import {evidence,file,names,people,ending} from '../kes/case.mjs'
import {interviews} from '../kes/dialogue.mjs'
import {solve,validate} from '../kes/validator.mjs'
import {equals,verdict,wording,cycle,crosses,blank} from '../kes/engine.mjs'
assert.equal(solve([]).length,648)
assert.equal(new Set(names).size,3)
assert.equal(new Set(people.map(p=>p.art)).size,3)
assert.equal(interviews.length,people.length)
assert.equal(file.expected[0],file.culprit)
assert(ending.some(row=>row[3].includes(file.motive)))
assert(ending.every((row,i)=>!i||row[1]>ending[i-1][1]))
for(const otai of [false,true]){
  const d=evidence(otai)
  const w=validate(d,file.expected)
  assert.deepEqual(w,{people:[2,0,1],jugs:[0,1,2],order:[1,2,0],sample:1})
  const entryTitles=d.toSorted((a,b)=>a.at.localeCompare(b.at)).map(x=>x.title)
  assert.deepEqual(entryTitles,['Mamak CCTV','Apit’s full video',otai?'Two notes':'Crew note','Photo of two jugs','Tasting slip','Lab report'])
  assert.deepEqual(d.map(x=>wording(x.rule)),[
    'Only glass 2 contained the poison that killed Pak Din.',
    'Glass 1  ·  Middle table\nGlass 2  ·  Right table\nGlass 3  ·  Left table',
    'The red jug was immediately to the left of the blue jug.',
    otai?'① The blue jug was on the left table.\n② The yellow jug was not on the left table.':'The yellow jug was not on the left table.',
    'Apit was at the middle table.','The yellow tag was still hanging there after Ravi took his tag.'
  ])
  const valid=verdict(w)
  for(let i=0;i<27;i++)assert.equal(equals(valid,[Math.floor(i/9),Math.floor(i/3)%3,i%3]),i===17)
  for(let mask=0;mask<63;mask++){
    const partial=solve(d.filter((_,i)=>mask>>i&1))
    assert(new Set(partial.map(w=>verdict(w).join())).size>=2)
  }
  assert.throws(()=>validate([...d,{rule:['sample',0]}],file.expected))
  assert.throws(()=>validate(d,[0,0,0]))
}
for(let i=0;i<27;i++){
  const a=cycle(blank(),i,true),b=cycle(a,i,true)
  assert.equal(a[i],1);assert.equal(b[i],2)
  assert.equal(b.filter((v,j)=>crosses(b,j)).length,4)
  assert.deepEqual(cycle(b,i,true),blank())
}
console.log('PASS both variants, 648 worlds, 27 accusations, 63 incomplete clue sets each, timeline, Manglish clues and board')

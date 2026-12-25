import {matches,verdict,equals} from './engine.mjs'
export function permutations(items){
  return items.length?items.flatMap(x=>permutations(items.filter(y=>y!==x)).map(rest=>[x,...rest])):[[]]
}
const perm=permutations([0,1,2])
export function solve(docs){
  const worlds=[]
  for(const people of perm)for(const jugs of perm)for(const order of perm)for(let sample=0;sample<3;sample++){
    const world={people,jugs,order,sample}
    if(docs.every(d=>matches(world,d.rule)))worlds.push(world)
  }
  return worlds
}
export function validate(docs,expected){
  const worlds=solve(docs)
  if(worlds.length!==1||!equals(verdict(worlds[0]),expected))throw Error('Invalid case')
  return worlds[0]
}

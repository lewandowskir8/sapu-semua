import {places,jugs,names} from './case.mjs'
export const pairs=[[names,places],[places,jugs],[names,jugs]]
export function wording([op,a,b]){
  switch(op){
    case 'sample': return 'Only glass '+(a+1)+' contained the poison that killed Pak Din.'
    case 'order': return a.map((p,i)=>'Glass '+(i+1)+'  ·  '+places[p]+' table').join('\n')
    case 'adjacent': return 'The '+jugs[a].toLowerCase()+' jug was immediately to the left of the '+jugs[b].toLowerCase()+' jug.'
    case 'notAt': case 'jugAt': return 'The '+jugs[a].toLowerCase()+' jug was'+(op==='notAt'?' not':'')+' on the '+places[b].toLowerCase()+' table.'
    case 'personAt':return names[a]+' was at the '+places[b].toLowerCase()+' table.'
    case 'remaining':return 'The '+jugs[b].toLowerCase()+' tag was still hanging there after '+names[a]+' took his tag.'
    case 'xor': return '① '+wording(a)+'\n② '+wording(b)
    default: throw Error('Unknown evidence')
  }
}
// World = person at each station, jug at each station, station for each cup,
// poisoned sample. No dialogue, player marks or intended answer enter this test.
export function matches(w,[op,a,b]){
  switch(op){
    case 'sample':return w.sample===a
    case 'order':return a.every((v,i)=>w.order[i]===v)
    case 'adjacent':return w.jugs.indexOf(a)+1===w.jugs.indexOf(b)
    case 'notAt':return w.jugs[b]!==a
    case 'jugAt':return w.jugs[b]===a
    case 'personAt':return w.people[b]===a
    case 'remaining':return w.jugs[w.people.indexOf(a)]!==b
    case 'xor':return matches(w,a)!==matches(w,b)
    default:throw Error('Unknown constraint')
  }
}
export function verdict(w){
  const at=w.order[w.sample]
  return [w.people[at],at,w.jugs[at]]
}
export const equals=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
export const blank=()=>Array(27).fill(0)
// 0 unknown, 1 ruled out, 2 confirmed. Recompute derived crosses each time
// so undoing a check doesn't erase any hand-written crosses.
export function crosses(board,i){
  const start=i-i%9
  return board.slice(start,start+9).some((v,k)=>v===2&&k!==i%9&&
    (k%3===i%3||Math.floor(k/3)===Math.floor(i%9/3)))
}
export function cycle(board,i,auto){
  const out=board.slice()
  if(auto&&crosses(board,i))return board
  out[i]=(board[i]+1)%3
  return out
}

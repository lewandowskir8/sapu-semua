import {tiles,groups,rent,set,finances,rules} from './economy.mjs'
import {intent,apply} from './engine.mjs'

export function choose(s){
  if(s.phase==='roll')return 'roll'
  const p=s.active,a=s.players[p],i=a.pos,t=tiles[i],buy=s.phase==='buy'
  const price=buy?t.price:t.build
  const complete=groups[t.group].every(k=>k===i||s.lots[k].owner===p)
  let risk=0
  for(let d=1;d<=6;d++){
    const k=(i+d)%tiles.length,owner=s.lots[k]?.owner
    if(owner!=null&&owner!==p)risk=Math.max(risk,rent(s,k,d))
  }
  const leader=Math.max(...s.players.map((_,k)=>finances(s,k).total))
  const behind=leader-finances(s,p).total>rules.reliefGap
  const gain=buy?rent(s,i):rent(s,i,3.5,s.lots[i].level+1)-rent(s,i)
  const reserve=(complete?0.35:behind?0.65:1)*Math.max(65,risk)
  return gain/price>=0.14&&a.cash-price>=reserve?s.phase:'pass'
}
export function reply(s,o){
  const p=o.to, i=o.give.lot, j=o.take.lot
  const completes=i!==null&&groups[tiles[i].group].every(k=>k===i||(k!==j&&s.lots[k].owner===p))
  const broken=j!==null&&set(s,p,j)
  const losingCash=s.players[p].cash-o.take.cash+o.give.cash<80
  const wins=finances(s,p).total-o.delta>=s.cfg.target
  return wins||(!broken&&!losingCash&&o.delta<=0&&(completes||o.delta<0||
    (i!==null&&j!==null&&rent(s,i)>rent(s,j))))?'accept':'reject'
}
export function tick(s,now=Date.now()){
  if(s.winner!==null)return false
  const bot=s.players[s.active].bot
  if(now>=s.deadline||(bot&&now>=s.ready+(s.phase==='roll'?1050:900))){
    return apply(s,s.active,intent(s,choose(s)),now,Math.random,true)
  }
  const o=s.offers.find(x=>s.players[x.to].bot&&now>=x.until-rules.offerMs+1300&&now<x.until)
  if(o)return apply(s,o.to,intent(s,reply(s,o),{id:o.id}),now)
  if(s.offers.some(x=>x.until<=now)){
    s.offers=s.offers.filter(x=>x.until>now)
    s.rev++
    return true
  }
  return false
}

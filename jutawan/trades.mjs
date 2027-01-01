import {rules,value,tiles} from './economy.mjs'

// A swap requires one deed from each player. No cash and no price gate.
export function quote(s,from,to,give,take){
  if(s.phase!=='trade'||(s.active!==from&&s.active!==to)||!Number.isInteger(to)||!s.players[to]||from===to||!s.players[from]||s.players[from].out||s.players[to].out)return
  function side(p,x){
    if(!x||(x.cash!==undefined&&x.cash!==0))return
    const i=x.lot
    if(!Number.isInteger(i)||s.lots[i]?.owner!==p||s.lots[i].stamp!==x.stamp)return
    return {lot:i,stamp:x.stamp,cash:0,sum:value(s,i)}
  }
  const a=side(from,give),b=side(to,take)
  if(!a||!b)return
  const delta=b.sum-a.sum
  return {from,to,give:a,take:b,delta}
}
export const fresh=(s,o,now)=>o.until>now&&quote(s,o.from,o.to,o.give,o.take)
export function trade(s,p,a,now){
  if(a.type==='offer'||a.type==='counter'){
    const q=quote(s,p,a.to,a.give,a.take)
    const old=a.type==='counter'?s.offers.find(o=>o.id===a.id&&o.to===p&&o.from===a.to&&fresh(s,o,now)):null
    if(!q||a.type==='counter'&&!old||s.offers.some(o=>o.from===p&&o.to===a.to))return false
    if(old)s.offers=s.offers.filter(o=>o!==old)
    s.offers.push({...q,id:s.rev+1,created:now,until:Math.min(s.deadline,now+rules.offerMs)})
    return true
  }
  const o=s.offers.find(x=>x.id===a.id)
  if(!o||!fresh(s,o,now))return false
  if(a.type==='reject'&&(o.to===p||o.from===p)){
    s.offers=s.offers.filter(x=>x!==o)
    s.log.unshift(s.players[p].name+(p===o.to?' declined '+s.players[o.from].name+"'s swap.":' withdrew their swap offer.'))
    return true
  }
  if(a.type!=='accept'||o.to!==p)return false
  // Validate both sides before writing either. No cash reward for exchanging.
  for(const [buyer,seller,x] of [[o.to,o.from,o.give],[o.from,o.to,o.take]]){
    const l=s.lots[x.lot]
    l.owner=buyer
    l.stamp++
    s.players[buyer].big=Math.max(s.players[buyer].big,x.sum)
  }
  s.offers=s.offers.filter(x=>x!==o)
  s.log.unshift(s.players[o.from].name+' traded '+tiles[o.give.lot].name+' to '+s.players[p].name+' for '+tiles[o.take.lot].name+'.')
  return true
}


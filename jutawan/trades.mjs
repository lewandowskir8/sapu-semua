import {rules,value,tiles,money} from './economy.mjs'

// A side contains at most one deed and a cash top-up. Pin the deed generation.
export function quote(s,from,to,give,take){
  if(s.phase!=='trade'||(s.active!==from&&s.active!==to)||!Number.isInteger(to)||!s.players[to]||from===to||!s.players[from]||s.players[from].out||s.players[to].out)return
  function side(p,x){
    if(!x||!Number.isSafeInteger(x.cash)||x.cash<0||x.cash>s.players[p].cash)return
    const i=x.lot
    if(i!==null&&(!Number.isInteger(i)||s.lots[i]?.owner!==p||s.lots[i].stamp!==x.stamp))return
    return {lot:i,stamp:i===null?0:x.stamp,cash:x.cash,sum:x.cash+(i===null?0:value(s,i))}
  }
  const a=side(from,give),b=side(to,take)
  if(!a?.sum||!b?.sum||(a.cash&&b.cash)||(a.lot===null&&b.lot===null))return
  const delta=b.sum-a.sum
  if(Math.abs(delta)>Math.min(a.sum,b.sum)*rules.maxSpread)return
  return {from,to,give:a,take:b,delta}
}
export const fresh=(s,o,now)=>o.until>now&&quote(s,o.from,o.to,o.give,o.take)
export function trade(s,p,a,now){
  if(a.type==='offer'||a.type==='counter'){
    const q=quote(s,p,a.to,a.give,a.take)
    const old=a.type==='counter'?s.offers.find(o=>o.id===a.id&&o.to===p&&o.from===a.to&&fresh(s,o,now)):null
    if(!q||a.type==='counter'&&!old||s.offers.some(o=>o.from===p&&o.to===a.to))return false
    if(old)s.offers=s.offers.filter(o=>o!==old)
    s.offers.push({...q,id:s.rev+1,until:Math.min(s.deadline,now+rules.offerMs)})
    return true
  }
  const o=s.offers.find(x=>x.id===a.id)
  if(!o||!fresh(s,o,now))return false
  if(a.type==='reject'&&(o.to===p||o.from===p)){
    s.offers=s.offers.filter(x=>x!==o)
    return true
  }
  if(a.type!=='accept'||o.to!==p)return false
  // Validate both sides before writing either. No cash reward for exchanging.
  for(const [buyer,seller,x] of [[o.to,o.from,o.give],[o.from,o.to,o.take]]){
    s.players[buyer].cash+=x.cash
    s.players[seller].cash-=x.cash
    if(x.lot!==null){
      const l=s.lots[x.lot]
      l.owner=buyer
      l.stamp++
    }
    s.players[buyer].big=Math.max(s.players[buyer].big,x.sum)
  }
  s.offers=s.offers.filter(x=>x!==o)
  const describe=x=>[x.lot===null?'':tiles[x.lot].name,x.cash?money(x.cash):''].filter(Boolean).join(' and ')
  s.log.unshift(s.players[o.from].name+' traded '+describe(o.give)+' to '+s.players[p].name+' for '+describe(o.take)+'.')
  return true
}


import {tiles,groups,rent,set,finances,rules,owns,canBuild,publicProperty} from './economy.mjs'
import {intent,apply,expire} from './engine.mjs'
const risk=(s,p)=>Math.max(70,...Array.from({length:6},(_,j)=>{const i=(s.players[p].pos+j+1)%tiles.length,l=s.lots[i];return l?.owner!=null&&l.owner!==p?rent(s,i):0}))
const reserve=(s,p,strategy)=>risk(s,p)*({aggressive:.3,balanced:.65,cautious:1.15,collector:.45}[strategy]??.65)
export function choose(s,strategy='balanced',p=s.active){
  const a=s.players[p],i=a.pos,t=tiles[i],cash=a.cash,min=reserve(s,p,strategy)
  if(s.phase==='auction'){
    const q=s.auction,lot=tiles[q.lot],need=q.high===null?q.bid:q.bid+rules.bidStep
    const completes=groups[lot.group].some(k=>s.lots[k].owner===p)
    const ceiling=lot.price*(completes?1.35:strategy==='collector'?1.15:1)
    return need<=ceiling&&cash-need>=min?{type:'bid',amount:need}:{type:'auctionPass'}
  }
  if(s.phase==='roll'){
    if(a.jail)return {type:cash-rules.bail>=min?'bail':'pass'}
    if(!s.rolled&&strategy!=='collector'){
      const candidates=owns(s,p).filter(k=>canBuild(s,p,k)&&cash-tiles[k].build>=min)
      const k=candidates.sort((x,y)=>(rent(s,y,0,s.lots[y].level+1)-rent(s,y))/tiles[y].build-(rent(s,x,0,s.lots[x].level+1)-rent(s,x))/tiles[x].build)[0]
      if(k!==undefined)return {type:'upgrade',lot:k,stamp:s.lots[k].stamp}
    }
    return {type:'roll'}
  }
  const complete=groups[t.group].every(k=>k===i||s.lots[k].owner===p)
  return {type:cash>=t.price&&(cash-t.price>=min||complete&&cash-t.price>=min*.2)?'buy':'pass'}
}
export function reply(s,o){
  const p=o.to,i=o.give.lot,j=o.take.lot
  const completes=i!==null&&!publicProperty(i)&&groups[tiles[i].group].every(k=>k===i||(k!==j&&s.lots[k].owner===p))
  const broken=j!==null&&set(s,p,j)
  return !broken&&s.players[p].cash-o.take.cash+o.give.cash>=60&&(completes||o.delta<=0)?'accept':'reject'
}
export function tick(s,now=Date.now(),random=Math.random){
  if(expire(s,now))return true
  if(s.winner!==null||now<s.ready)return false
  if(s.phase==='auction'){
    if(now>=s.deadline)return apply(s,s.active,intent(s,'auctionClose'),now,random,true)
    const q=s.auction,p=Array.from({length:s.players.length},(_,j)=>((q.high??s.active)+j+1)%s.players.length).find(k=>s.players[k].bot&&!s.players[k].out&&k!==q.high&&!q.passed.includes(k))??-1
    if(p>=0&&now>=s.ready+900){const a=choose(s,'balanced',p);return apply(s,p,intent(s,a.type,a),now,random,true)}
    return false
  }
  const o=s.offers.find(x=>s.players[x.to].bot&&now>=x.until-rules.offerMs+1300&&now<x.until)
  if(o)return apply(s,o.to,intent(s,reply(s,o),{id:o.id}),now,random,true)
  const bot=s.players[s.active].bot
  if(now>=s.deadline||(bot&&now>=s.ready+(s.phase==='roll'?1050:900))){
    const action=now>=s.deadline?(s.phase==='buy'?{type:'pass'}:s.players[s.active].jail?{type:'pass'}:{type:'roll'}):choose(s)
    return apply(s,s.active,intent(s,action.type,action),now,random,true)
  }
  if(s.offers.some(x=>x.until<=now)){s.offers=s.offers.filter(x=>x.until>now);s.rev++;return true}
  return false
}

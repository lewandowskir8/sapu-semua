import {tiles,groups,rent,set,finances,rules,owns,canBuild,publicProperty} from './economy.mjs'
import {quote} from './trades.mjs'
import {intent,apply,expire} from './engine.mjs'
const risk=(s,p)=>Math.max(70,...Array.from({length:6},(_,j)=>{const i=(s.players[p].pos+j+1)%tiles.length,l=s.lots[i];return l?.owner!=null&&l.owner!==p?rent(s,i):0}))
const reserve=(s,p,strategy)=>risk(s,p)*({aggressive:.3,balanced:.65,cautious:1.15,collector:.45}[strategy]??.65)
export function choose(s,strategy='balanced',p=s.active){
  const a=s.players[p],i=a.pos,t=tiles[i],cash=a.cash,min=reserve(s,p,strategy)
  if(s.phase==='rent')return {type:'rentDone'}
  if(s.phase==='trade')return {type:'endTrade'}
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
// A bot submits at most one initial proposal per trading round. It seeks
// missing region deeds without giving away a complete region.
export function proposal(s,p){
  if(s.phase!=='trade'||s.tradeRound.participated.includes(p))return null
  const others=s.active===p?s.players.flatMap((a,k)=>k!==p&&!a.out?[k]:[]):[s.active]
  for(const to of others)for(const want of owns(s,to)){
    if(publicProperty(want)||set(s,to,want)||!groups[tiles[want].group].some(i=>s.lots[i].owner===p))continue
    const side=(lot,cash=0)=>({lot,cash,stamp:s.lots[lot]?.stamp??0})
    for(const offer of [...owns(s,p).filter(i=>!set(s,p,i)&&tiles[i].group!==tiles[want].group),null]){
      const diff=tiles[want].price-(offer===null?0:tiles[offer].price)
      const q=quote(s,p,to,side(offer,Math.max(0,diff)),side(want,Math.max(0,-diff)))
      if(q&&s.players[p].cash-q.give.cash>=reserve(s,p,'balanced'))return {type:'offer',...q}
    }
  }
  return null
}
export function tick(s,now=Date.now(),random=Math.random){
  if(expire(s,now))return true
  if(s.winner!==null||now<s.ready)return false
  const perform=(p,a)=>apply(s,p,intent(s,a.type,a),now,random,true)
  if(s.phase==='rent')return now>=s.deadline&&perform(s.active,{type:'rentDone'})
  if(s.phase==='trade'){
    if(now>=s.deadline)return perform(s.active,{type:'endTrade'})
    const o=s.offers.find(x=>s.players[x.to].bot&&now>=s.ready+1500&&now<x.until)
    if(o)return perform(o.to,{type:reply(s,o),id:o.id})
    if(now>=s.ready+2000){
      for(let p=0;p<s.players.length;p++)if(s.players[p].bot&&!s.players[p].out){
        const q=proposal(s,p)
        if(q&&perform(p,q))return true
      }
    }
    const allBots=s.players.every(a=>a.bot||a.out)
    if(s.players[s.active].bot&&!s.offers.length&&now>=s.ready+(allBots?3500:18000))return perform(s.active,{type:'endTrade'})
    return false
  }
  const bot=s.players[s.active].bot
  if(now>=s.deadline||(bot&&now>=s.ready+(s.phase==='roll'?1050:900))){
    const a=now>=s.deadline&&!bot?(s.phase==='buy'||s.players[s.active].jail?{type:'pass'}:{type:'timeout'}):choose(s)
    return perform(s.active,a)
  }
  return false
}

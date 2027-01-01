import {tiles,groups,rent,set,finances,rules,owns,canBuild,publicProperty,value} from './economy.mjs'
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
// Rate the two affected regions, including actual developed rent, public
// portfolio bonuses, missing deeds and upgrades the player could afford.
// Values are utility estimates, not changes to the game's economy.
function regionScore(s,p,g,remove=-1,add=-1){
  const ids=groups[g],held=ids.filter(i=>i===add||(i!==remove&&s.lots[i].owner===p))
  const count=held.length
  if(!count)return 0
  const full=count===ids.length,publicGroup=g==='Public'
  const horizon=s.ends===null?1:Math.max(0,Math.min(1,(s.ends-s.ready)/180000))
  const buildBudget=Math.max(0,s.players[p].cash-100)*.6
  const buildTotal=held.reduce((sum,i)=>sum+tiles[i].build,0)
  const affordable=buildTotal?Math.min(2,buildBudget/buildTotal):0
  let land=0,income=0,development=0
  for(const i of held){
    const t=tiles[i],level=s.lots[i].level
    land+=value(s,i)
    const base=publicGroup?t.base*count:t.base*rules.rents[level]*(full?rules.setBonus:1)
    income+=base
    if(full&&!publicGroup){
      const target=Math.min(rules.levels,level+affordable)
      const lo=Math.floor(target),fraction=target-lo
      const projected=rules.rents[lo]+fraction*((rules.rents[Math.min(rules.levels,lo+1)])-rules.rents[lo])
      development+=t.base*projected*rules.setBonus-base
    }
  }
  // A near-complete region has future leverage even before it can be built.
  const missing=ids.filter(i=>!held.includes(i))
  const progress=!full&&!publicGroup?income*(count/(ids.length-1))*(missing.every(i=>s.lots[i].owner===null||i===remove)?.65:.4):0
  return land+horizon*(income*2+development*2.2+progress+(full&&!publicGroup?30:0))
}
function gain(s,p,give,take){
  const affected=tiles[give].group===tiles[take].group?[tiles[give].group]:[tiles[give].group,tiles[take].group]
  return affected.reduce((sum,g)=>sum+regionScore(s,p,g,give,take)-regionScore(s,p,g),0)
}
const rating=(own,rival,threat)=>({own,rival,score:own-Math.max(0,rival)*threat})
const threat=(s,p,other)=>(s.players.filter(a=>!a.out).length===2?.7:.5)+(finances(s,other).total>finances(s,p).total?.12:0)
export function assessSwap(s,p,other,give,take){
  return rating(gain(s,p,give,take),gain(s,other,take,give),threat(s,p,other))
}
const worthwhile=x=>x.own>=8&&x.score>=6
export function reply(s,o){
  const q=quote(s,o.from,o.to,o.give,o.take)
  if(!q)return 'reject'
  return worthwhile(assessSwap(s,o.to,o.from,o.take.lot,o.give.lot))?'accept':'reject'
}
// Compare every possible one-for-one swap, and offer the strongest deal
// that is strategically beneficial to us and reasonably attractive to them.
export function proposal(s,p){
  if(s.phase!=='trade'||!s.tradeRound||s.tradeRound.participated.includes(p)||s.players[p].out)return null
  const others=s.active===p?s.players.flatMap((a,k)=>k!==p&&!a.out?[k]:[]):[s.active]
  const side=lot=>({lot,stamp:s.lots[lot].stamp,cash:0})
  let best=null,bestScore=-Infinity
  const held=owns(s,p)
  for(const to of others){
    if(s.offers.some(o=>o.from===p&&o.to===to))continue
    const targets=owns(s,to),myThreat=threat(s,p,to),theirThreat=threat(s,to,p)
    for(const give of held)for(const take of targets){
      const mine=rating(gain(s,p,give,take),gain(s,to,take,give),myThreat)
      if(!worthwhile(mine))continue
      const theirs=rating(mine.rival,mine.own,theirThreat)
      // Bots do not spam impossible deals; humans may agree to a less
      // favourable deal for their own plans, but not a huge giveaway.
      if(s.players[to].bot?!worthwhile(theirs):theirs.own< -Math.max(30,value(s,take)*.15))continue
      const score=mine.score+Math.max(0,theirs.score)*.18
      if(score<=bestScore)continue
      const q=quote(s,p,to,side(give),side(take))
      if(q){best={type:'offer',...q};bestScore=score}
    }
  }
  return best
}
const searched=new WeakMap()
export function tick(s,now=Date.now(),random=Math.random){
  if(expire(s,now))return true
  if(s.winner!==null||now<s.ready)return false
  const perform=(p,a)=>apply(s,p,intent(s,a.type,a),now,random,true)
  if(s.phase==='rent')return now>=s.deadline&&perform(s.active,{type:'rentDone'})
  if(s.phase==='trade'){
    if(now>=s.deadline)return perform(s.active,{type:'endTrade'})
    const o=s.offers.find(x=>s.players[x.to].bot&&now>=Math.min((x.created??s.ready)+1200,x.until-100)&&now<x.until)
    if(o)return perform(o.to,{type:reply(s,o),id:o.id})
    if(now>=s.ready+2000&&searched.get(s)!==s.rev){
      searched.set(s,s.rev)
      for(let p=0;p<s.players.length;p++)if(s.players[p].bot&&!s.players[p].out){
        const q=proposal(s,p)
        if(q&&perform(p,q))return true
      }
    }
    const allBots=s.players.every(a=>a.bot||a.out)
    const possible=owns(s,s.active).length&&s.players.some((a,k)=>k!==s.active&&!a.out&&owns(s,k).length)
    if(s.players[s.active].bot&&!s.offers.length&&(allBots||!possible)&&now>=s.ready+3500)return perform(s.active,{type:'endTrade'})
    return false
  }
  const bot=s.players[s.active].bot
  if(now>=s.deadline||(bot&&now>=s.ready+(s.phase==='roll'?1050:900))){
    const a=now>=s.deadline&&!bot?(s.phase==='buy'||s.players[s.active].jail?{type:'pass'}:{type:'timeout'}):choose(s)
    return perform(s.active,a)
  }
  return false
}

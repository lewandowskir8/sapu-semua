import {deadlineAfter} from '../shared/timers.mjs'
import {rules,tiles,settings,owns,set,rent,resale,finances} from './economy.mjs'
import {fresh,trade} from './trades.mjs'

export function start(roster,config={},now=Date.now(),random=Math.random,match=1){
  if(roster.length<2||roster.length>4||new Set(roster.map(p=>p.id)).size!==roster.length)throw Error('Need 2 to 4 players')
  const cfg=settings(config.mode,config)
  const players=roster.map(({id,name,ava,bot})=>({id,name,ava,bot:!!bot,cash:cfg.cash,pos:0,
    earned:0,paid:0,upgrades:0,big:0,income:{}}))
  const first=Math.floor(random()*players.length)
  if(cfg.mode!=="Custom")players.forEach((a,i)=>{a.cash+=rules.seatBonus*((i-first+players.length)%players.length)})
  return {players,cfg,first,active:first,match,rev:0,turn:1,phase:'roll',ready:now,
    deadline:deadlineAfter(cfg.timer,now),die:0,winner:null,offers:[],log:['Beli. Sewa. Kaya.'],
    lots:tiles.map(t=>t.price?{owner:null,stamp:0,level:0}:null)}
}
function next(s,now){
  s.active=(s.active+1)%s.players.length
  s.turn++
  s.phase='roll'
  s.ready=now
  s.deadline=deadlineAfter(s.cfg.timer,now)
}
function sale(s,p,i){
  const l=s.lots[i], amount=resale(s,i)
  s.players[p].cash+=amount
  s.players[p].big=Math.max(s.players[p].big,amount)
  l.owner=null
  l.level=0
  l.stamp++
  s.log.unshift(s.players[p].name+' sold '+tiles[i].name+' +RM'+amount)
}
// Sell the smallest non-set holdings first. Uncovered balances are waived, never minted.
function pay(s,p,amount,to,i,label){
  const a=s.players[p]
  const score=k=>resale(s,k)+(set(s,p,k)?1000:0)
  const sold=[]
  while(a.cash<amount){
    const [k]=owns(s,p).sort((x,y)=>score(x)-score(y))
    if(k===undefined)break
    sold.push(tiles[k].short)
    sale(s,p,k)
  }
  const paid=Math.min(amount,a.cash)
  a.cash-=paid
  a.big=Math.max(a.big,paid)
  if(to!==null){
    const b=s.players[to]
    a.paid+=paid
    b.earned+=paid
    b.cash+=paid
    b.income[i]=(b.income[i]||0)+paid
    b.big=Math.max(b.big,paid)
    label+=' → '+b.name
  }
  s.log.unshift((sold.length?'Sold '+sold.join(', ')+' · ':'')+a.name+' · '+label+' −RM'+paid+(paid<amount?' · balance waived':''))
}
function upgrade(s,p,i,free=false){
  const a=s.players[p],l=s.lots[i],cost=free?0:tiles[i].build
  a.cash-=cost
  a.big=Math.max(a.big,cost)
  a.upgrades++
  l.level++
  l.stamp++
  s.log.unshift(a.name+' · '+tiles[i].name+' L'+l.level+(free?' · Free upgrade!':' −RM'+cost))
}
function land(s,p,now,random){
  const a=s.players[p],die=s.die=1+Math.floor(random()*6)
  const add=(label,x)=>{
    a.cash+=x
    a.big=Math.max(a.big,x)
    s.log.unshift(a.name+' · '+label+' +RM'+x)
  }
  const passed=a.pos+die>=tiles.length
  const i=a.pos=(a.pos+die)%tiles.length
  const t=tiles[i],l=s.lots[i]
  if(passed){
    const gap=Math.max(...s.players.map((_,k)=>finances(s,k).total))-finances(s,p).total
    add('START',s.cfg.lap)
    if(gap>=rules.reliefGap)add('Catch-up grant',rules.relief)
  }
  const ready=now+Math.min(rules.animation,850+die*270)
  if(l){
    if(l.owner!==null&&l.owner!==p)pay(s,p,rent(s,i,die),l.owner,i,t.name)
    else if(l.owner===null||l.level<rules.levels){
      s.phase=l.owner===null?'buy':'upgrade'
      s.ready=ready
      s.deadline=deadlineAfter(s.cfg.timer,ready)
      s.log.unshift(a.name+' · '+t.name)
      return
    }else s.log.unshift(t.name+' · Max level!')
  }else if(t.name==='Bonus')add('Bonus',rules.bonus)
  else if(t.name==='Tax')pay(s,p,rules.tax,null,i,'Tax')
  else if(t.name!=='START'){
    const good=t.name==='Rezeki',deck=good?rules.good:rules.bad
    const [label,x]=deck[Math.floor(random()*deck.length)]
    const eligible=owns(s,p).filter(k=>s.lots[k].level<rules.levels)
    if(!good)pay(s,p,x,null,i,label)
    else if(label==='Free upgrade'&&eligible.length)upgrade(s,p,eligible[0],true)
    else add(label==='Free upgrade'?'Upgrade rebate':label,x)
  }
  next(s,ready)
}
// Serialized host boundary. Clients send intent and the observed match + revision only.
export function apply(s,p,a,now=Date.now(),random=Math.random,automatic=false){
  if(!a||a.match!==s.match||a.rev!==s.rev||s.winner!==null||!Number.isInteger(p)||!s.players[p])return false
  const who=s.players[p],i=who.pos,t=tiles[i],l=s.lots[i]
  if(['offer','accept','reject'].includes(a.type)){
    if(!trade(s,p,a,now))return false
    if(s.phase==="upgrade"&&s.lots[s.players[s.active].pos].owner!==s.active)next(s,Math.max(now,s.ready))
  }else{
    if(s.active!==p||now<s.ready||(!automatic&&now>=s.deadline))return false
    if(a.type==='sell'&&Number.isInteger(a.lot)&&s.lots[a.lot]?.owner===p&&s.lots[a.lot].stamp===a.stamp&&!(a.lot===i&&s.phase==='upgrade')){
      sale(s,p,a.lot)
    }else if(s.phase==='roll'&&a.type==='roll')land(s,p,now,random)
    else if(s.phase!=='roll'){
      if(a.type==='buy'&&s.phase==='buy'&&l.owner===null&&who.cash>=t.price){
        who.cash-=t.price
        who.big=Math.max(who.big,t.price)
        l.owner=p
        l.stamp++
        s.log.unshift(who.name+' bought '+t.name+' · RM'+t.price)
      }else if(a.type==='upgrade'&&s.phase==='upgrade'&&l.owner===p&&l.level<rules.levels&&who.cash>=t.build){
        upgrade(s,p,i)
      }else if(a.type!=='pass')return false
      next(s,now)
    }else return false
  }
  s.rev++
  s.log.length=Math.min(12,s.log.length)
  s.offers=s.offers.filter(o=>fresh(s,o,now))
  const won=s.players.findIndex((_,k)=>finances(s,k).total>=s.cfg.target)
  if(won>=0){s.winner=won;s.phase='over';s.offers=[]}
  return true
}
export const intent=(s,type,data={})=>({...data,type,match:s.match,rev:s.rev})

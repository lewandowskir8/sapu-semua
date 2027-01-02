import {deadlineAfter} from '../shared/timers.mjs'
import {money,rules,tiles,settings,owns,set,rent,resale,finances,canBuild} from './economy.mjs'
import {fresh,trade} from './trades.mjs'
const end=s=>s.ends??Infinity
const live=s=>s.players.flatMap((a,i)=>a.out?[]:[i])
export function start(roster,config={},now=Date.now(),random=Math.random,match=1){
  if(roster.length<2||roster.length>4||new Set(roster.map(p=>p.id)).size!==roster.length)throw Error('Need 2 to 4 players')
  const cfg=settings(config.mode)
  const players=roster.map(({id,name,ava,bot})=>({id,name,ava,bot:!!bot,cash:cfg.cash,pos:0,jail:0,out:false,
    afk:0,earned:0,paid:0,upgrades:0,big:0,income:{}}))
  const first=Math.floor(random()*players.length)
  players.forEach((a,i)=>{a.cash+=rules.seatBonus*((i-first+players.length)%players.length)})
  return {players,cfg,first,active:first,match,rev:0,turn:1,phase:'roll',ready:now,rolled:false,
    ends:cfg.minutes===null?null:now+Math.min(rules.matchMs,cfg.minutes*60000),deadline:deadlineAfter(cfg.timer,now),die:0,winner:null,acted:false,offers:[],tradeRound:null,receipt:null,
    log:['Match started.'],lots:tiles.map(t=>t.price?{owner:null,stamp:0,level:0}:null)}
}
function finish(s,why,now){
  const remaining=live(s)
  // Net worth, then liquid cash, then original seat order for exact ties.
  s.winner=(remaining.length?remaining:s.players.map((_,i)=>i)).sort((a,b)=>finances(s,b).total-finances(s,a).total||s.players[b].cash-s.players[a].cash||((a-s.first+s.players.length)%s.players.length)-((b-s.first+s.players.length)%s.players.length))[0]
  s.phase='over';s.ready=now;s.deadline=now;s.reason=why;s.offers=[];s.tradeRound=null;s.receipt=null
}
export function expire(s,now=Date.now()){
  if(s.winner!==null||now<end(s))return false
  finish(s,'time',s.ends);s.rev++;return true
}
function phase(s,name,now,seconds=s.cfg.timer){
  s.phase=name;s.ready=now;s.deadline=Math.min(end(s),deadlineAfter(seconds,now))
}
function next(s,now,again=false){
  s.receipt=null;s.tradeRound=null;s.offers=[]
  if(live(s).length<=1){finish(s,'bankruptcy',now);return}
  const p=s.active
  if(again&&!s.players[p].out&&!s.players[p].jail){phase(s,'roll',now);return}
  do{s.active=(s.active+1)%s.players.length}while(s.players[s.active].out)
  s.turn++;s.rolled=false;s.acted=false;phase(s,'roll',now)
}
function release(s,i){
  const l=s.lots[i];l.owner=null;l.level=0;l.stamp++
}
function sale(s,p,i){
  const amount=resale(s,i);s.players[p].cash+=amount
  s.players[p].big=Math.max(s.players[p].big,amount)
  release(s,i);s.log.unshift(s.players[p].name+' sold '+tiles[i].name+' for '+money(amount)+'.')
}
function eliminate(s,p,reason='bankruptcy'){
  const a=s.players[p];a.cash=0;a.out=true;a.jail=0;a.outReason=reason
  owns(s,p).forEach(i=>release(s,i))
  s.offers=s.offers.filter(o=>o.from!==p&&o.to!==p)
  s.log.unshift(reason==='afk'?a.name+' was kicked for inactivity. Properties are back on the market.':a.name+' is bankrupt!')
}
function pay(s,p,amount,to,i,label){
  const a=s.players[p],score=k=>resale(s,k)+(set(s,p,k)?1000:0)
  while(a.cash<amount){
    const [k]=owns(s,p).sort((x,y)=>score(x)-score(y))
    if(k===undefined)break
    sale(s,p,k)
  }
  const paid=Math.min(amount,a.cash);a.cash-=paid;a.big=Math.max(a.big,paid)
  if(to!==null){
    const b=s.players[to];a.paid+=paid;b.earned+=paid;b.cash+=paid
    b.income[i]=(b.income[i]||0)+paid;b.big=Math.max(b.big,paid)

  }
  const payment=money(paid)+(paid<amount?' of '+money(amount):'')
  s.log.unshift(to!==null?a.name+' paid '+s.players[to].name+' '+payment+' for landing on '+label+'.':a.name+' paid '+payment+' for '+label.toLowerCase()+'.')
  if(paid<amount||finances(s,p).total===0)eliminate(s,p)
  if(to!==null)s.receipt={from:p,to,lot:i,amount,paid,fromCash:a.cash,toCash:s.players[to].cash,bankrupt:a.out}
}
function upgrade(s,p,i){
  const a=s.players[p],l=s.lots[i],cost=tiles[i].build
  a.cash-=cost;a.big=Math.max(a.big,cost);a.upgrades++;l.level++;l.stamp++
  s.log.unshift(a.name+' built a '+['','house','condo','villa'][l.level]+' on '+tiles[i].name+' for '+money(cost)+'.')
}
function buy(s,p,i,price){
  const a=s.players[p],l=s.lots[i];a.cash-=price;a.big=Math.max(a.big,price)
  l.owner=p;l.stamp++;s.log.unshift(a.name+' bought '+tiles[i].name+' for '+money(price)+'.')
}
function land(s,p,now,random){
  const a=s.players[p],die=s.die=1+Math.floor(random()*6)
  s.rolled=true;s.offers=[]
  const add=(label,x)=>{a.cash+=x;a.big=Math.max(a.big,x);s.log.unshift(a.name+' collected '+money(x)+(label==='START'?' for passing START':' from a '+label.toLowerCase())+'.')}
  if(a.pos+die>=tiles.length)add('START',s.cfg.lap)
  const i=a.pos=(a.pos+die)%tiles.length,t=tiles[i],l=s.lots[i]
  const ready=now+Math.min(rules.animation,700+die*440)
  if(l){
    if(l.owner!==null&&l.owner!==p){
      pay(s,p,rent(s,i),l.owner,i,t.name);phase(s,'rent',ready,rules.rentMs/1000);return
    }
    else if(l.owner===null){phase(s,'buy',ready);s.log.unshift(a.name+' landed on '+t.name+'.');return}
  }else if(t.name==='Trade'){
    s.tradeRound={host:p,participated:[]}
    phase(s,'trade',ready,rules.tradeMs/1000)
    s.log.unshift(a.name+' opened a trading round.');return
  }else if(t.name==='Jail'){
    a.jail=rules.jailTurns;s.log.unshift(a.name+' went to jail.')
    next(s,ready);return
  }else if(t.name==='Lucky Card'){
    const [label,x]=rules.lucky[Math.floor(random()*rules.lucky.length)]
    if(x<0)pay(s,p,-x,null,i,label);else add(label,x)
  }
  next(s,ready,die===6)
}
// Host validates actor, match, revision, deadline and deed stamp.
export function apply(s,p,a,now=Date.now(),random=Math.random,automatic=false){
  if(!a||a.match!==s.match||a.rev!==s.rev||s.winner!==null||now>=end(s)||!Number.isInteger(p)||!s.players[p]||s.players[p].out&&!(automatic&&s.phase==='rent'&&a.type==='rentDone'))return false
  const who=s.players[p],i=who.pos,t=tiles[i],l=s.lots[i]
  if(now<s.ready||(!automatic&&now>=s.deadline))return false
  if(s.phase==='rent'){
    if(!automatic||a.type!=='rentDone'||p!==s.active||now<s.deadline)return false
    next(s,now,s.die===6)
  }else if(s.phase==='trade'){
    if(a.type==='endTrade'&&p===s.active){next(s,now,s.die===6)}
    else if(['offer','accept','reject','counter'].includes(a.type)){
      if(now>=s.deadline||!trade(s,p,a,now))return false
      if(!automatic){who.afk=0;if(p===s.active)s.acted=true}
      if(who.bot&&!s.tradeRound.participated.includes(p))s.tradeRound.participated.push(p)
    }else return false
  }else{
    if(s.active!==p)return false
    const actingTurn=s.turn
    if(a.type==='timeout'&&automatic&&s.phase==='roll'&&!who.jail&&now>=s.deadline){
      if(!who.bot&&!s.acted&&!s.rolled){
        who.afk++
        if(who.afk>=rules.afkLimit)eliminate(s,p,'afk')
        else s.log.unshift(who.name+' missed a turn. AFK ('+who.afk+'/'+rules.afkLimit+')'+(who.afk===rules.afkLimit-1?'. One more missed turn and you are kicked.':''))
      }
      next(s,now)
    }else if(a.type==='sell'&&s.phase==='roll'&&!s.rolled&&Number.isInteger(a.lot)&&s.lots[a.lot]?.owner===p&&s.lots[a.lot].stamp===a.stamp)sale(s,p,a.lot)
    else if(a.type==='upgrade'&&Number.isInteger(a.lot)&&s.lots[a.lot]?.stamp===a.stamp&&canBuild(s,p,a.lot))upgrade(s,p,a.lot)
    else if(s.phase==='roll'&&who.jail){
      if(a.type==='bail'&&who.cash>=rules.bail){who.cash-=rules.bail;who.jail=0;s.log.unshift(who.name+' paid '+money(rules.bail)+' in bail.')}
      else if(a.type==='pass'){who.jail--;s.log.unshift(who.name+' skipped a turn in jail.');next(s,now)}
      else return false
    }else if(s.phase==='roll'&&a.type==='roll')land(s,p,now,random)
    else if(s.phase==='buy'){
      if(a.type==='buy'&&l.owner===null&&who.cash>=t.price)buy(s,p,i,t.price)
      else if(a.type!=='pass')return false
      next(s,now,s.die===6)
    }else return false
    if(!automatic){who.afk=0;if(s.turn===actingTurn)s.acted=true}
  }
  s.rev++;s.log.length=Math.min(12,s.log.length);s.offers=s.offers.filter(o=>fresh(s,o,now))
  return true
}
export const intent=(s,type,data={})=>({...data,type,match:s.match,rev:s.rev})

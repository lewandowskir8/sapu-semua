import {deadlineAfter} from '../shared/timers.mjs'
import {rules,tiles,settings,owns,set,rent,resale,finances,canBuild} from './economy.mjs'
import {fresh,trade} from './trades.mjs'
const live=s=>s.players.flatMap((a,i)=>a.out?[]:[i])
export function start(roster,config={},now=Date.now(),random=Math.random,match=1){
  if(roster.length<2||roster.length>4||new Set(roster.map(p=>p.id)).size!==roster.length)throw Error('Need 2 to 4 players')
  const cfg=settings(config.mode)
  const players=roster.map(({id,name,ava,bot})=>({id,name,ava,bot:!!bot,cash:cfg.cash,pos:0,jail:0,out:false,
    earned:0,paid:0,upgrades:0,big:0,income:{}}))
  const first=Math.floor(random()*players.length)
  players.forEach((a,i)=>{a.cash+=rules.seatBonus*((i-first+players.length)%players.length)})
  return {players,cfg,first,active:first,match,rev:0,turn:1,phase:'roll',ready:now,rolled:false,
    ends:now+Math.min(rules.matchMs,cfg.minutes*60000),deadline:deadlineAfter(cfg.timer,now),die:0,winner:null,offers:[],auction:null,
    log:['Beli. Sewa. Kaya.'],lots:tiles.map(t=>t.price?{owner:null,stamp:0,level:0}:null)}
}
function finish(s,why,now){
  const remaining=live(s)
  // Net worth, then liquid cash, then original seat order for exact ties.
  s.winner=(remaining.length?remaining:s.players.map((_,i)=>i)).sort((a,b)=>finances(s,b).total-finances(s,a).total||s.players[b].cash-s.players[a].cash||((a-s.first+s.players.length)%s.players.length)-((b-s.first+s.players.length)%s.players.length))[0]
  s.phase='over';s.ready=now;s.deadline=now;s.reason=why;s.offers=[];s.auction=null
}
export function expire(s,now=Date.now()){
  if(s.winner!==null||now<s.ends)return false
  finish(s,'time',s.ends);s.rev++;return true
}
function phase(s,name,now,seconds=s.cfg.timer){
  s.phase=name;s.ready=now;s.deadline=Math.min(s.ends,deadlineAfter(seconds,now))
}
function next(s,now,again=false){
  if(live(s).length<=1){finish(s,'bankruptcy',now);return}
  const p=s.active
  if(again&&!s.players[p].out&&!s.players[p].jail){phase(s,'roll',now);return}
  do{s.active=(s.active+1)%s.players.length}while(s.players[s.active].out)
  s.turn++;s.rolled=false;s.offers=[];phase(s,'roll',now)
}
function release(s,i){
  const l=s.lots[i];l.owner=null;l.level=0;l.stamp++
}
function sale(s,p,i){
  const amount=resale(s,i);s.players[p].cash+=amount
  s.players[p].big=Math.max(s.players[p].big,amount)
  release(s,i);s.log.unshift(s.players[p].name+' sold '+tiles[i].name+' +RM'+amount)
}
function bankrupt(s,p){
  const a=s.players[p];a.cash=0;a.out=true;a.jail=0
  owns(s,p).forEach(i=>release(s,i))
  s.offers=s.offers.filter(o=>o.from!==p&&o.to!==p)
  s.log.unshift(a.name+' bankrupt!')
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
    label+=' → '+b.name
  }
  s.log.unshift(a.name+' · '+label+' −RM'+paid)
  if(paid<amount||finances(s,p).total===0)bankrupt(s,p)
}
function upgrade(s,p,i){
  const a=s.players[p],l=s.lots[i],cost=tiles[i].build
  a.cash-=cost;a.big=Math.max(a.big,cost);a.upgrades++;l.level++;l.stamp++
  s.log.unshift(a.name+' · '+tiles[i].name+' L'+l.level+' −RM'+cost)
}
function buy(s,p,i,price){
  const a=s.players[p],l=s.lots[i];a.cash-=price;a.big=Math.max(a.big,price)
  l.owner=p;l.stamp++;s.log.unshift(a.name+' bought '+tiles[i].name+' · RM'+price)
}
function closeAuction(s,now){
  const a=s.auction
  if(a.high!==null&&s.lots[a.lot].owner===null&&!s.players[a.high].out&&s.players[a.high].cash>=a.bid){
    buy(s,a.high,a.lot,a.bid);s.log.unshift(s.players[a.high].name+' won auction · '+tiles[a.lot].name+' RM'+a.bid)
  }else s.log.unshift('Auction closed without a sale')
  s.auction=null;next(s,now,s.die===6)
}
function land(s,p,now,random){
  const a=s.players[p],die=s.die=1+Math.floor(random()*6)
  s.rolled=true;s.offers=[]
  const add=(label,x)=>{a.cash+=x;a.big=Math.max(a.big,x);s.log.unshift(a.name+' · '+label+' +RM'+x)}
  if(a.pos+die>=tiles.length)add('START',s.cfg.lap)
  const i=a.pos=(a.pos+die)%tiles.length,t=tiles[i],l=s.lots[i]
  const ready=now+Math.min(rules.animation,700+die*440)
  if(l){
    if(l.owner!==null&&l.owner!==p)pay(s,p,rent(s,i),l.owner,i,t.name)
    else if(l.owner===null){phase(s,'buy',ready);s.log.unshift(a.name+' · '+t.name);return}
  }else if(t.name==='Auction'){
    const available=s.lots.flatMap((x,k)=>x&&x.owner===null?[k]:[])
    if(available.length){
      const lot=available[Math.floor(random()*available.length)]
      s.auction={lot,bid:Math.ceil(tiles[lot].price*.8/rules.bidStep)*rules.bidStep,high:null,passed:[],cap:Math.min(s.ends,ready+18000)}
      phase(s,'auction',ready,rules.auctionMs/1000)
      s.log.unshift('Auction · '+tiles[lot].name);return
    }
    s.log.unshift('Auction · all deeds owned')
  }else if(t.name==='Jail'){
    a.jail=rules.jailTurns;s.log.unshift(a.name+' · Jail')
    next(s,ready);return
  }else if(t.name==='Lucky Card'){
    const [label,x]=rules.lucky[Math.floor(random()*rules.lucky.length)]
    if(x<0)pay(s,p,-x,null,i,label);else add(label,x)
  }
  next(s,ready,die===6)
}
// Host validates actor, match, revision, deadline and deed stamp.
export function apply(s,p,a,now=Date.now(),random=Math.random,automatic=false){
  if(!a||a.match!==s.match||a.rev!==s.rev||s.winner!==null||now>=s.ends||!Number.isInteger(p)||!s.players[p]||s.players[p].out)return false
  const who=s.players[p],i=who.pos,t=tiles[i],l=s.lots[i]
  if(now<s.ready||(!automatic&&now>=s.deadline))return false
  if(s.phase==='auction'){
    const q=s.auction
    if(a.type==='auctionClose'&&automatic&&now>=s.deadline)closeAuction(s,now)
    else if(a.type==='bid'&&!q.passed.includes(p)&&q.high!==p){
      const min=q.high===null?q.bid:q.bid+rules.bidStep
      if(!Number.isSafeInteger(a.amount)||a.amount<min||a.amount>who.cash)return false
      q.bid=a.amount;q.high=p;s.deadline=Math.min(q.cap,Math.max(s.deadline,now+3000));s.log.unshift(who.name+' bid RM'+a.amount)
    }else if(a.type==='auctionPass'&&q.high!==p&&!q.passed.includes(p)){q.passed.push(p)}
    else return false
    if(s.phase==='auction'&&live(s).every(k=>k===q.high||q.passed.includes(k)))closeAuction(s,now)
  }else if(['offer','accept','reject'].includes(a.type)){
    // Deals are restricted to the pre-roll phase, but the other seat can reply.
    if(s.phase!=='roll'||s.rolled||a.type==='offer'&&s.active!==p||!trade(s,p,a,now))return false
  }else{
    if(s.active!==p)return false
    if(a.type==='sell'&&s.phase==='roll'&&!s.rolled&&Number.isInteger(a.lot)&&s.lots[a.lot]?.owner===p&&s.lots[a.lot].stamp===a.stamp)sale(s,p,a.lot)
    else if(a.type==='upgrade'&&Number.isInteger(a.lot)&&s.lots[a.lot]?.stamp===a.stamp&&canBuild(s,p,a.lot))upgrade(s,p,a.lot)
    else if(s.phase==='roll'&&who.jail){
      if(a.type==='bail'&&who.cash>=rules.bail){who.cash-=rules.bail;who.jail=0;s.log.unshift(who.name+' paid bail RM'+rules.bail)}
      else if(a.type==='pass'){who.jail--;s.log.unshift(who.name+' · Jail turn skipped');next(s,now)}
      else return false
    }else if(s.phase==='roll'&&a.type==='roll')land(s,p,now,random)
    else if(s.phase==='buy'){
      if(a.type==='buy'&&l.owner===null&&who.cash>=t.price)buy(s,p,i,t.price)
      else if(a.type!=='pass')return false
      next(s,now,s.die===6)
    }else return false
  }
  s.rev++;s.log.length=Math.min(12,s.log.length);s.offers=s.offers.filter(o=>fresh(s,o,now))
  return true
}
export const intent=(s,type,data={})=>({...data,type,match:s.match,rev:s.rev})

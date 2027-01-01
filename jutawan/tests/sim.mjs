import {start,apply,intent,expire} from '../engine.mjs'
import {choose} from '../bots.mjs'
import {tiles,groups,finances,rules,owns} from '../economy.mjs'
import assert from 'node:assert/strict'
const count=Number(process.argv[2]||2000), strategies=['balanced','aggressive','cautious','collector']
const round=n=>Math.round(n*100)/100
const aggregate=[]
for(const mode of ['Quick','Standard'])for(const n of [2,3,4]){
  let seed=1701+n+(mode==='Quick'?0:300)
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
  let rolls=0,sets=0,upgrades=0,bankrupt=0,early=0,auctions=0,bids=0,sold=0,first=0,seatWins=Array(n).fill(0),times=[],peakRent=0,actions=0,tradeCount=0
  const wins={},uses={},regionIncome={},regionExposure={},regionCompletions={},auctionWins=Array(n).fill(0)
  for(let j=0;j<count;j++){
    const roster=Array.from({length:n},(_,id)=>({id,bot:true,name:'P'+id}))
    const strat=roster.map((_,k)=>strategies[(j+k)%strategies.length])
    strat.forEach(x=>uses[x]=(uses[x]||0)+1)
    const s=start(roster,{mode},0,random)
    let time=0,hadSet=false,previousAuction=null,steps=0
    const completion=new Set()
    while(s.winner===null){
      if(time>=s.ends){assert(expire(s,time));break}
      assert(++steps<1200,'stalled game')
      let p=s.active,action
      if(s.phase==='auction'){
        const q=s.auction,seat=Array.from({length:n},(_,j)=>((q.high??s.active)+j+1)%n).find(k=>!s.players[k].out&&k!==q.high&&!q.passed.includes(k))??-1
        if(seat===-1||time+1200>=s.deadline){p=s.active;time=s.deadline;action={type:'auctionClose'}}
        else{p=seat;time=Math.max(s.ready,time)+1200;action=choose(s,strat[p],p)}
        if(action.type==='bid')bids++
      }else{
        const delay=s.phase==='roll'?2200:2600
        time=Math.max(s.ready,time)+delay
        action=choose(s,strat[p],p)
        if(action.type==='roll'){
          rolls++
          for(const [g,ids] of Object.entries(groups))for(const i of ids)if(s.lots[i].owner!==null)regionExposure[g]=(regionExposure[g]||0)+tiles[i].price+tiles[i].build*s.lots[i].level
        }
      }
      if(time>=s.ends){assert(expire(s,time));break}
      const before=s.auction&&{...s.auction};const oldEarn=s.players.map(a=>a.earned)
      assert(apply(s,p,intent(s,action.type,action),time,random,true), 'invalid strategy action '+JSON.stringify({p,action,phase:s.phase}))
      actions++
      if(s.auction&&!before)auctions++
      if(before&&!s.auction&&s.lots[before.lot].owner!==null){sold++;auctionWins[s.lots[before.lot].owner]++}
      for(const [k,a] of s.players.entries()){
        assert(a.cash>=0&&Number.isSafeInteger(a.cash))
        if(a.out)assert.equal(owns(s,k).length,0)
        const diff=a.earned-oldEarn[k];peakRent=Math.max(peakRent,diff)
        for(const [g,ids] of Object.entries(groups))if(ids.every(i=>s.lots[i].owner===k)&&!a.out){hadSet=true;completion.add(g)}
      }
      for(const l of s.lots)if(l){assert(l.level>=0&&l.level<=rules.levels);assert(l.owner===null||!s.players[l.owner].out)}
    }
    assert(s.winner!==null&&!s.players[s.winner].out&&time<=s.ends+10000)
    assert(s.ready<=s.ends||s.reason==='bankruptcy')
    if(s.reason==='time')assert.equal(finances(s,s.winner).total,Math.max(...s.players.filter(a=>!a.out).map(a=>finances(s,s.players.indexOf(a)).total)))
    times.push(Math.min(time,s.ends)/60000);early+=s.reason==='bankruptcy';first+=s.winner===s.first;seatWins[s.winner]++;sets+=hadSet;wins[strat[s.winner]]=(wins[strat[s.winner]]||0)+1
    completion.forEach(g=>regionCompletions[g]=(regionCompletions[g]||0)+1)
    for(const a of s.players){bankrupt+=a.out;upgrades+=a.upgrades;for(const [i,v] of Object.entries(a.income)){const g=tiles[i].group;regionIncome[g]=(regionIncome[g]||0)+v}}
  }
  times.sort((a,b)=>a-b)
  const pct=x=>round(x*100/count)
  const result={mode,seats:n,matches:count,actions,meanMin:round(times.reduce((a,b)=>a+b,0)/count),p50:round(times[Math.floor(count*.5)]),p90:round(times[Math.floor(count*.9)]),max:round(times.at(-1)),earlyPct:pct(early),eliminations:bankrupt,firstPct:pct(first),seatPct:seatWins.map(pct),setPct:pct(sets),avgUpgrades:round(upgrades/count),peakRent,auctions,bids,sold,auctionWins,strategies:Object.fromEntries(strategies.map(k=>[k,round((wins[k]||0)*100/uses[k])])),roi:Object.fromEntries(Object.keys(groups).map(g=>[g,round(100*(regionIncome[g]||0)/(regionExposure[g]||1))])),regionCompletionPct:Object.fromEntries(Object.keys(groups).map(g=>[g,pct(regionCompletions[g]||0)]))}
  aggregate.push(result);console.log(JSON.stringify(result))
}
console.log('PASS '+aggregate.reduce((s,x)=>s+x.matches,0)+' seeded matches')

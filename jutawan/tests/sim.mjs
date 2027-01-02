import {start,apply,intent,expire} from '../engine.mjs'
import {choose,proposal,reply} from '../bots.mjs'
import {tiles,groups,finances,rules,owns} from '../economy.mjs'
import assert from 'node:assert/strict'
const count=Number(process.argv[2]||2000), strategies=['balanced','aggressive','cautious','collector']
const round=n=>Math.round(n*100)/100
const aggregate=[]
for(const mode of ['Unlimited','Quick','Standard'])for(const n of [2,3,4]){
  let seed=1701+n+(mode==='Quick'?0:300)
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
  let rolls=0,sets=0,upgrades=0,bankrupt=0,early=0,rounds=0,offers=0,completedTrades=0,censored=0,first=0,seatWins=Array(n).fill(0),times=[],peakRent=0,actions=0
  const wins={},uses={},regionIncome={},regionExposure={},regionCompletions={}
  for(let j=0;j<count;j++){
    const roster=Array.from({length:n},(_,id)=>({id,bot:true,name:'P'+id}))
    const strat=roster.map((_,k)=>strategies[(j+k)%strategies.length])
    strat.forEach(x=>uses[x]=(uses[x]||0)+1)
    const s=start(roster,{mode},0,random)
    let time=0,hadSet=false,steps=0
    const completion=new Set()
    const horizon=s.ends??60*60000
    while(s.winner===null&&time<horizon){
      assert(++steps<4000,'stalled game')
      let p=s.active,action
      if(s.phase==='rent'){time=s.deadline;action={type:'rentDone'}}
      else if(s.phase==='trade'){
        const o=s.offers[0]
        const candidate=!o&&s.players.flatMap((a,id)=>a.out?[]:[{id,q:proposal(s,id)}]).find(x=>x.q)
        if(o){p=o.to;time=Math.max(s.ready,time)+1500;action={type:reply(s,o),id:o.id}}
        else if(candidate){p=candidate.id;time=Math.max(s.ready,time)+1500;action=candidate.q}
        else{time=Math.max(s.ready+3500,time+100);action={type:'endTrade'}}
        if(time>=s.deadline){p=s.active;time=s.deadline;action={type:'endTrade'}}
      }else{
        time=Math.max(s.ready,time)+(s.phase==='roll'?2200:2600)
        action=choose(s,strat[p],p)
        if(action.type==='roll'){
          rolls++
          for(const [g,ids] of Object.entries(groups))for(const i of ids)if(s.lots[i].owner!==null)regionExposure[g]=(regionExposure[g]||0)+tiles[i].price+tiles[i].build*s.lots[i].level
        }
      }
      if(time>=horizon){time=horizon;if(s.ends!==null)assert(expire(s,time));break}
      const before=s.phase;const oldEarn=s.players.map(a=>a.earned),oldCash=s.players.map(a=>a.cash)
      assert(apply(s,p,intent(s,action.type,action),time,random,true), 'invalid strategy action '+JSON.stringify({p,action,phase:s.phase}))
      actions++
      if(s.phase==='trade'&&before!=='trade')rounds++
      if(action.type==='offer')offers++
      if(action.type==='accept'){completedTrades++;assert.deepEqual(s.players.map(a=>a.cash),oldCash,'No swap cash transfer')}
      for(const [k,a] of s.players.entries()){
        assert(a.cash>=0&&Number.isSafeInteger(a.cash))
        if(a.out)assert.equal(owns(s,k).length,0)
        const diff=a.earned-oldEarn[k];peakRent=Math.max(peakRent,diff)
        for(const [g,ids] of Object.entries(groups))if(ids.every(i=>s.lots[i].owner===k)&&!a.out){hadSet=true;completion.add(g)}
      }
      for(const l of s.lots)if(l){assert(l.level>=0&&l.level<=rules.levels);assert(l.owner===null||!s.players[l.owner].out)}
    }
    assert(time<=horizon)
    if(s.winner===null){assert.equal(s.ends,null);censored++}
    else{
      assert(!s.players[s.winner].out)
      if(s.reason==='time')assert.equal(finances(s,s.winner).total,Math.max(...s.players.filter(a=>!a.out).map(a=>finances(s,s.players.indexOf(a)).total)))
      early+=s.reason==='bankruptcy';first+=s.winner===s.first;seatWins[s.winner]++;wins[strat[s.winner]]=(wins[strat[s.winner]]||0)+1
    }
    times.push(time/60000);sets+=hadSet
    completion.forEach(g=>regionCompletions[g]=(regionCompletions[g]||0)+1)
    for(const a of s.players){bankrupt+=a.out;upgrades+=a.upgrades;for(const [i,v] of Object.entries(a.income)){const g=tiles[i].group;regionIncome[g]=(regionIncome[g]||0)+v}}
  }
  times.sort((a,b)=>a-b)
  const pct=x=>round(x*100/count)
  const result={mode,seats:n,matches:count,actions,meanMin:round(times.reduce((a,b)=>a+b,0)/count),p50:round(times[Math.floor(count*.5)]),p90:round(times[Math.floor(count*.9)]),max:round(times.at(-1)),earlyPct:pct(early),eliminations:bankrupt,firstPct:pct(first),seatPct:seatWins.map(pct),setPct:pct(sets),avgUpgrades:round(upgrades/count),peakRent,rounds,offers,completedTrades,censored,strategies:Object.fromEntries(strategies.map(k=>[k,round((wins[k]||0)*100/uses[k])])),roi:Object.fromEntries(Object.keys(groups).map(g=>[g,round(100*(regionIncome[g]||0)/(regionExposure[g]||1))])),regionCompletionPct:Object.fromEntries(Object.keys(groups).map(g=>[g,pct(regionCompletions[g]||0)]))}
  aggregate.push(result);console.log(JSON.stringify(result))
}
console.log('PASS '+aggregate.reduce((s,x)=>s+x.matches,0)+' seeded matches')

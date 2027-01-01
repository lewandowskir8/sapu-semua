import {start,apply,intent} from '../engine.mjs'
import {choose} from '../bots.mjs'
import {tiles,groups,finances,rules} from '../economy.mjs'
import assert from 'node:assert/strict'
const count=Number(process.argv[2]||500)
let seed=1701
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
const round=n=>Math.round(n*100)/100
for(const mode of (process.argv[3]?[process.argv[3]]:['Quick','Standard','Long']))for(const n of [2,3,4]){
  const roster=Array.from({length:n},(_,id)=>({id,bot:true,name:'P'+id}))
  let motion=0,seat0=0,rolls=0,decisions=0,first=0,sets=0,comebacks=0,stalls=0,upgrades=0,peak=0
  const income=tiles.map(()=>0),basis=tiles.map(()=>0),times=[]
  for(let j=0;j<count;j++){
    const s=start(roster,{mode},0,random)
    let full=false,elapsed=0,mid
    while(s.winner===null&&s.turn<1200){
      const p=s.active,choice=choose(s),action=choice==="upgrade"&&process.argv[4]==="skip"&&p===0?"pass":choice,roll=action==='roll'
      if(roll){
        rolls++
        for(let k=0;k<tiles.length;k++){
          const l=s.lots[k]
          if(l?.owner!=null)basis[k]+=tiles[k].price+l.level*tiles[k].build
        }
      }else decisions++
      elapsed+=roll?2.5:3.5
      const at=s.ready
      assert(apply(s,p,intent(s,action),s.ready,random))
      if(roll){elapsed+=(s.ready-at)/1000;motion+=(s.ready-at)/1000}
      if(!full&&action==='buy')full=Object.values(groups).some(g=>g.length===3&&g.every(k=>s.lots[k].owner===p))
      for(const a of s.players)assert(a.cash>=0&&Number.isSafeInteger(a.cash))
      if(!mid){
        const values=s.players.map((_,k)=>finances(s,k).total)
        if(Math.max(...values)>=(s.cfg.cash+s.cfg.target)/2)mid=values
      }
    }
    if(s.winner===null){stalls++;continue}
    seat0+=s.winner===0;first+=s.winner===s.first
    sets+=full
    comebacks+=mid[s.winner]<Math.max(...mid)
    peak=Math.max(peak,s.turn)
    times.push(elapsed/60)
    for(const a of s.players){
      upgrades+=a.upgrades
      for(const [k,v] of Object.entries(a.income))income[k]+=v
    }
  }
  const roi=income.flatMap((v,i)=>basis[i]?[[tiles[i].name,round(100*v/basis[i])]]:[]).sort((x,y)=>y[1]-x[1])
  const pct=x=>round(x*100/count)
  console.log(mode,n,{rolls:round(rolls/count),minutes:round(times.reduce((x,y)=>x+y,0)/count),botMin:round((rolls*1.05+motion+decisions*.9)/count/60),seat0:pct(seat0),first:pct(first),sets:pct(sets),comeback:pct(comebacks),upgrades:round(upgrades/count),stalls,peak,best:roi[0],worst:roi.at(-1)})
}

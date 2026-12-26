const MAX_SEN=99_999_999_999
const SCORE_BANDS=[[0,1000],[1,950],[3,900],[5,850],[10,750],[15,650],[20,550],[30,400],[40,250],[50,100]]
export const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=MAX_SEN
export function parse(s){
 if(typeof s!=='string'||!/^\d{1,9}(\.\d{0,2})?$/.test(s))return null
 let [a,b='']=s.split('.'),n=Number(a+b.padEnd(2,'0'))
 return valid(n)?n:null
}
export const day=(now=Date.now())=>new Date(now+28800000).toISOString().slice(0,10)
export const tier=n=>[1000,5000,20000,100000,Infinity].findIndex(v=>n<v)
export function points(n,a){
 if(!valid(n)||!valid(a))return 0
 // Compare integer sen rather than a rounded percentage.
 const error=Math.abs(n-a)*100
 for(const [limit,score] of SCORE_BANDS)if(error<=limit*a)return score
 return 0
}
export function grade(players,actual){
 let rows=players.map(({id,name,guess})=>{
  let diff=valid(guess)?Math.abs(guess-actual):null
  return {id,name,guess,diff,error:diff===null?100:diff*100/actual,score:points(guess,actual)}
 }).sort((a,b)=>(a.diff??Infinity)-(b.diff??Infinity))
 for(let r of rows)if(r.score&&r.diff===rows[0].diff){
  r.closest=true
  if(rows.length>1)r.score+=100
 }
 return rows
}
export const rank=(a,b)=>b.total-a.total||b.exact-a.exact||Math.round(a.error*1e8)-Math.round(b.error*1e8)
export const life=(l,r)=>Math.min(3,l+(r.diff===0?1:r.score>=550?0:-1))
export function bot(a,level,rand=Math.random){
 let n=Math.round(a*Math.exp((rand()+rand()+rand()-1.5)*[1.25,.64,.28][level]))
 let unit=a<1000?10:a<10000?50:100
 n=Math.max(1,Math.round(n/unit)*unit-(rand()<.35?1:0))
 n=Math.min(MAX_SEN,n)
 return n===a?(a===MAX_SEN?a-1:a+1):n
}
export function select(pool,opt,history=[],seed=''){
 let h=17
 for(let c of seed)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0
 const rand=seed?()=>((h=(Math.imul(1664525,h)+1013904223)>>>0)/4294967296):Math.random
 let recent=new Map(history.map((v,i)=>[v,i+1])),out=[],counts=new Map()
 let left=pool.filter(p=>!p.retired&&(!opt.categories||opt.categories.includes(p.category))&&
 (!opt.level||p.difficulty===opt.level)&&(opt.range==null||tier(p.sen)===opt.range))
 while(left.length&&out.length<opt.count){
  let best=Infinity,pick
  for(let p of left){
   let cost=(recent.get(p.id)||0)*1e5+((counts.get(p.brand)||0)>=2?1000:0)+
    (counts.get(p.category)||0)*4+(counts.get(tier(p.sen))||0)+rand()*3
   if(cost<best){best=cost;pick=p}
  }
  for(let k of [pick.brand,pick.category,tier(pick.sen)])counts.set(k,1+(counts.get(k)||0))
  out.push(pick.id);left=left.filter(p=>p.family!==pick.family)
 }
 return out
}
export function accept(s,id,msg,now){
 let p=s.players.find(x=>x.id===id)
 if(!p||!msg||s.phase!=='play'||s.match!==msg.match||s.num!==msg.num||p.guess!=null||
 (s.until&&now>=s.until)||!valid(msg.value))return false
 p.guess=msg.value
 return true
}
export function view(s,id){
 const {deck,...snapshot}=s
 return {...snapshot,players:s.players.map(({guess,...p})=>({...p,answered:guess!=null,...(p.id===id?{guess}:{})}))}
}

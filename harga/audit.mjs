import fs from 'node:fs'
import {valid,day} from './core.mjs'
const {products,excluded}=JSON.parse(fs.readFileSync(new URL('products.json',import.meta.url)))
const active=products.filter(p=>!p.retired)
const counts=k=>Object.fromEntries([...new Set(active.map(p=>p[k]))].map(v=>[v,active.filter(p=>p[k]===v).length]))
let report={verified:active.length,categories:counts('category'),retailers:counts('retailer'),missingImages:0,missingSources:[],duplicates:[],brokenImages:[],invalid:[],stale:[],excluded}
const seen=new Set()
for(let p of products){
 for(let k of ['id','name','url']){
  let v=k+':'+String(p[k]).toLowerCase().trim()
  if(seen.has(v))report.duplicates.push(p.id)
  seen.add(v)
 }
 if(p.retired)continue
 if(!/^https:\/\/(?:[\w-]+\.jayagrocer\.com|www\.ikea\.com|www\.apple\.com|store\.sony\.com\.my)\//.test(p.url))report.missingSources.push(p.id)
 if(!p.image)report.missingImages++
 else if(!fs.existsSync(new URL(p.image,import.meta.url)))report.brokenImages.push(p.id)
 if(!valid(p.sen)||p.currency!=='MYR'||!['Easy','Medium','Hard'].includes(p.difficulty)||!Number.isFinite(Date.parse(p.verified))||p.verified>day()||['id','name','size','family','type','region','brand','category','rights','retailer'].some(k=>!p[k]))report.invalid.push(p.id)
 if((Date.parse(day())-Date.parse(p.verified))/86400000>(['Pantry','Snacks','Drinks','Childhood','Restaurants'].includes(p.category)?90:180))report.stale.push(p.id)
}
console.log(JSON.stringify(report,null,2))
if(report.missingSources.length+report.duplicates.length+report.invalid.length+report.brokenImages.length)process.exitCode=1

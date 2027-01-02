// Keep the entry-point cache keys in sync without changing game protocols.
import fs from 'node:fs'
const root=new URL('../',import.meta.url)
const files=['index.html','sapu/shell.html','tai-ti/index.html','golf-lah/index.html','jutawan/index.html',...['shared','sapu','tai-ti','golf-lah','jutawan'].flatMap(dir=>
 fs.readdirSync(new URL(dir+'/',root)).filter(name=>name.endsWith('.mjs')).map(name=>dir+'/'+name)
)]
const read=file=>fs.readFileSync(new URL(file,root),'utf8')
const current=read('index.html').match(/const BUILD=(\d{10});/)?.[1]
if(!current)throw new Error('Missing build marker in index.html')
const target=process.argv[2]
if(!target||target==='--check'){
 for(const file of files){
  for(const match of read(file).matchAll(/\?v=(\d{10})/g)){
   if(match[1]!==current)throw new Error(file+' has stale cache key '+match[1])
  }
 }
 console.log('Build '+current+' cache keys match')
}else{
 if(!/^\d{10}$/.test(target)||Number(target)<=Number(current))throw new Error('Supply a newer 10-digit BUILD')
 for(const file of files){
  const content=read(file)
  const updated=content.replace(/\?v=\d{10}/g,'?v='+target)
   .replace(/const BUILD=\d{10};/g,'const BUILD='+target+';')
  if(updated!==content)fs.writeFileSync(new URL(file,root),updated)
 }
 console.log('BUILD '+current+' → '+target)
}

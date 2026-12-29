// Exercise the real modular Sapu UI with a local relay; no public brokers.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const relay=fs.readFileSync(path.join(root,'shared/network.mjs'),'utf8').replace(
 'async function relay(code,mine,onmsg){',
 `async function relay(code,mine,onmsg){
 const channel=new BroadcastChannel(code);
 channel.onmessage=({data})=>{if(data.to===mine)onmsg(data.from,data.msg)};
 return {ready:Promise.resolve(),send(to,msg){channel.postMessage({to,from:mine,msg})},close(){channel.close()}};
 `
);
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/shared/network.mjs')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(relay);
 const file=path.join(root,pathname==='/'?'index.html':pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:375,height:812}});
  await context.addInitScript(()=>{
   window.JK_FAST=20;
   const {getItem,setItem,removeItem}=Storage.prototype;
   const target=(storage,key)=>storage===localStorage&&key.startsWith('jk-')?sessionStorage:storage;
   Storage.prototype.getItem=function(key){return getItem.call(target(this,key),key)};
   Storage.prototype.setItem=function(key,value){return setItem.call(target(this,key),key,value)};
   Storage.prototype.removeItem=function(key){return removeItem.call(target(this,key),key)};
  });
  await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
  const host=await context.newPage(),guest=await context.newPage(),errors=[],requests=[];
  for(const page of [host,guest])page.on('pageerror',error=>errors.push(error.message));
  host.on('request',req=>requests.push(req.url()));
  await host.goto(url);
  await host.locator('#lepak').waitFor({state:'visible'});
  assert(!requests.some(u=>u.includes('/sapu/engine.mjs')),'Hub should not load card engine');
  await host.locator('#lepak nav .ll-audio-button').click();
  const audio=host.locator('dialog.ll-audio');
  await audio.locator('input[type=checkbox]').check();
  await audio.locator('input[type=range]').fill('35');
  assert.deepEqual(await host.evaluate(()=>JSON.parse(localStorage.getItem('ll-audio-v1'))),{muted:true,volume:.35});
  await audio.getByText('Close',{exact:true}).click();
  await host.reload();
  await host.locator('#lepak nav .ll-audio-button').click();
  assert(await audio.locator('input[type=checkbox]').isChecked());
  assert.equal(await audio.locator('input[type=range]').inputValue(),'35');
  await audio.getByText('Close',{exact:true}).click();
  await host.locator('#llMode').click();
  assert(await host.evaluate(()=>document.documentElement.classList.contains('night')));
  await host.locator('#llMode').click();
  await host.locator('a[href="?game=sapu"]').click();
  await host.locator('#nick').fill('Kir');
  await host.locator('#solo [data-n="1"]').click();
  await host.locator('#game').waitFor({state:'visible'});
  const saved=await host.evaluate(()=>JSON.parse(localStorage.getItem('jk-save')));
  assert.equal(saved.G.players.length,2);
  assert(await host.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await host.reload();
  await host.locator('#resume').click();
  await host.locator('#game').waitFor({state:'visible'});
  await host.goto(url+'?game=sapu');
  await host.locator('#nick').fill('Kir');
  await host.locator('#host').click();
  await host.locator('#lobby .code').waitFor({state:'visible'});
  const code=(await host.locator('#lobby .code').innerText()).replace(/\s/g,'');
  await guest.goto(url+'#'+code);
  await guest.locator('#nick').fill('Member');
  await guest.locator('#join').click();
  await guest.locator('#lobby .code').waitFor({state:'visible'});
  await guest.locator('#quick').getByText('GG weh',{exact:true}).click();
  await host.locator('#chatlog').getByText('GG weh',{exact:false}).waitFor();
  assert(await host.locator('#chatlog time').innerText());
  await host.locator('#start').click();
  await Promise.all([host.locator('#game').waitFor({state:'visible'}),guest.locator('#game').waitFor({state:'visible'})]);
  await guest.reload();
  await guest.locator('#join').click();
  await guest.locator('#game').waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
  console.log('PASS modular hub lazy loading, theme, solo resume, 375px layout, host/guest start and rejoin');
 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});

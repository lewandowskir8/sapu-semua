// Browser integration with a local BroadcastChannel relay, not the public relays.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const mock=fs.readFileSync(path.join(root,'shared/network.mjs'),'utf8').replace(
 'async function relay(code,mine,onmsg){',
 `async function relay(code,mine,onmsg){
  const channel=new BroadcastChannel(code);
  channel.onmessage=event=>{const {to,from,msg}=event.data;if(to===mine)onmsg(from,msg)};
  return {ready:Promise.resolve(),send(to,msg){channel.postMessage({to,from:mine,msg})},close(){channel.close()}};
 `
);
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/shared/network.mjs')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(mock);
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
   // Model two separate browsers' Harga records while sharing the local relay.
   const {getItem,setItem}=Storage.prototype;
   Storage.prototype.getItem=function(key){return getItem.call(this===localStorage&&key.startsWith('harga.')?sessionStorage:this,key)};
   Storage.prototype.setItem=function(key,value){return setItem.call(this===localStorage&&key.startsWith('harga.')?sessionStorage:this,key,value)};
   localStorage.setItem('lepak-analytics','no');
  });
  await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
  const host=await context.newPage(),guest=await context.newPage(),errors=[];
  for(const page of [host,guest])page.on('pageerror',error=>errors.push(error.message));
  await host.goto(url+'?game=harga');
  await host.locator('[data-action=multi]').click();
  await host.locator('#hbname').fill('Kir');
  await host.locator('[data-action=host]').click();
  const invite=await host.locator('[data-action=invite]').innerText();
  const code=invite.split(' · ')[1];
  await guest.goto(url+'?game=harga&room='+code);
  await guest.locator('#hbname').fill('Member');
  await guest.locator('[data-action=join]').click();
  await host.getByText('Kir · Member',{exact:true}).waitFor();
  await require('./chat-browser.cjs')(host,guest);
  await host.locator('#hbcount').selectOption('5');
  await host.locator('#hbtime').selectOption('0');
  await host.locator('[data-action=start]').click();
  await guest.locator('#hbamount').waitFor();
  await host.locator('[data-digit="1"]').click();
  await host.locator('[data-action=submit]').click();
  assert.equal(await guest.locator('.price').count(),0);
  await guest.locator('[data-digit="2"]').click();
  await guest.locator('[data-action=submit]').click();
  await host.locator('.price').waitFor();
  await guest.locator('.price').waitFor();
  await guest.reload();
  await guest.locator('.price').waitFor();
  await host.locator('[data-action=next]').click();
  await guest.locator('#hbamount').waitFor();
  assert(await guest.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('PASS Harga two tabs, private guesses, reveal, guest reconnect, next round and 375px layout');
 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});

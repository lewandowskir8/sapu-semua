// Run CHROMIUM=/usr/bin/chromium node tests/design-system-browser.test.cjs sapu|golf
// Uses loopback test transport; production networking and game protocols are unchanged.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const game=process.argv[2]||'sapu',root=path.resolve(__dirname,'..');
const isGolf=game==='golf',route=isGolf?'golf-lah/?localRelay=1':'?game=sapu';
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const source=fs.readFileSync(path.join(root,'shared/network.mjs'),'utf8');
const relay=source.replace('async function relay(code,mine,onmsg){',`async function relay(code,mine,onmsg){
 const channel=new BroadcastChannel(code);
 channel.onmessage=({data})=>{if(data.to===mine)onmsg(data.from,data.msg)};
 return {ready:Promise.resolve(),send(to,msg){channel.postMessage({to,from:mine,msg})},close(){channel.close()}};
`);
const server=http.createServer((req,res)=>{
 let name=new URL(req.url,'http://localhost').pathname;
 if(name==='/shared/network.mjs'&&!isGolf)return res.writeHead(200,{'Content-Type':'text/javascript'}).end(relay);
 if(name.endsWith('/'))name+='index.html';
 const file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:375,height:812}});
  // Isolate seat identity and names across simulated players, keep theme/audio global.
  await context.addInitScript(()=>{
   const {getItem,setItem,removeItem}=Storage.prototype;
   const target=(storage,key)=>storage===localStorage&&key.startsWith('jk-')?sessionStorage:storage;
   Storage.prototype.getItem=function(key){return getItem.call(target(this,key),key)};
   Storage.prototype.setItem=function(key,value){return setItem.call(target(this,key),value)};
   Storage.prototype.removeItem=function(key){return removeItem.call(target(this,key),key)};
   window.JK_FAST=20;
  });
  await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const host=await context.newPage(),guest=await context.newPage(),errors=[];
  for(const page of [host,guest])page.on('pageerror',e=>errors.push(e.message));
  await host.goto(url+route);await host.locator('.ll-profile').waitFor({state:'visible'});
  assert.equal(await host.locator('.ll-avatars [data-av]').count(),6);
  assert(await host.locator('.ll-game-title').evaluate(e=>getComputedStyle(e).fontFamily.includes('Lilita One')));
  assert(await host.locator('.ll-game-title').evaluate(e=>getComputedStyle(e).fontWeight==='400'));
  const title=host.locator('.ll-game-title'),avatar=host.locator('.ll-avatars [data-av="7"]');
  await avatar.click();assert.equal(await avatar.getAttribute('aria-pressed'),'true');
  const nick=host.locator(isGolf?'#name':'#nick');await nick.fill('Kir');await nick.press('Tab');
  await host.locator('[data-ll-theme]:visible').click();
  const mode=await host.evaluate(()=>document.documentElement.classList.contains('night'));
  await host.locator('[data-ll-sound]:visible').click();
  const audio=host.locator('dialog.ll-audio');
  await audio.locator('input[type=checkbox]').check();await audio.locator('input[type=range]').fill('35');await audio.getByText('Close',{exact:true}).click();
  await host.reload();await host.locator('.ll-profile').waitFor({state:'visible'});
  assert.equal(await nick.inputValue(),'Kir');assert.equal(await avatar.getAttribute('aria-pressed'),'true');
  assert.equal(await host.evaluate(()=>document.documentElement.classList.contains('night')),mode);
  assert.deepEqual(await host.evaluate(()=>JSON.parse(localStorage.getItem('ll-audio-v1'))),{muted:true,volume:.35});
  for(const [width,height] of [[320,568],[375,812],[932,430],[1280,800]]){
   await host.setViewportSize({width,height});
   for(const dark of [false,true]){
    await host.evaluate(d=>document.documentElement.classList.toggle('night',d),dark);
    assert(await host.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow '+width);
    for(const selector of ['.ll-header:visible','.ll-game-title','.ll-profile','#host','#join']){
     const box=await host.locator(selector).boundingBox();assert(box&&box.x>=-2&&box.x+box.width<=width+2,selector+' clips at '+width);
    }
    if(process.env.SCREENSHOT_DIR&&width===375)await host.screenshot({path:process.env.SCREENSHOT_DIR+'/'+game+(dark?'-dark':'-light')+'.png',fullPage:true});
   }
  }
  await host.setViewportSize({width:375,height:812});
  await host.locator('.ll-settings').first().locator('summary').click();
  assert(await host.locator('.ll-settings').first().evaluate(e=>e.open));
  await host.locator('.ll-settings').first().locator('summary').click();
  await host.locator('.ll-brand:visible').click();assert.equal(new URL(host.url()).pathname,'/');assert.equal(new URL(host.url()).search,'');
  await host.goto(url+route);await host.locator('.ll-profile').waitFor({state:'visible'});
  const solo=isGolf?'#solo':'#solo [data-n="1"]';await host.locator(solo).click();await host.locator('#game').waitFor({state:'visible'});
  await host.goto(url+route);await host.locator('.ll-profile').waitFor({state:'visible'});
  await host.locator('#host').click();
  const codeLocator=host.locator(isGolf?'#roomCode':'#lobby .ll-room-code');
  await codeLocator.waitFor({state:'visible'});const code=(await codeLocator.innerText()).replace(/\s/g,'');assert.match(code,/^[A-Z]{4}$/);
  await guest.goto(url+route);await guest.locator('.ll-profile').waitFor({state:'visible'});
  await guest.locator(isGolf?'#name':'#nick').fill('Member');
  await guest.locator(isGolf?'#joinCode':'#code').fill(code);await guest.locator('#join').click();
  await guest.locator('#lobby').waitFor({state:'visible'});
  await host.locator('#start').waitFor({state:'visible'});
  await host.waitForFunction(()=>!document.getElementById('start').disabled);
  await host.locator('#start').click();
  await Promise.all([host.locator('#game').waitFor({state:'visible'}),guest.locator('#game').waitFor({state:'visible'})]);
  assert.deepEqual(errors,[]);
  console.log('PASS '+game+' title, profile, themes/sound, 320/375/932/1280 layouts, settings, navigation, solo and two-player local room.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

/* Browser integration using BroadcastChannel transport stub; not a public relay test. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const real=fs.readFileSync(path.join(root,'shared/network.mjs'),'utf8');
const mock=real.replace('async function relay(code,mine,onmsg){',`async function relay(code,mine,onmsg){
 if(window.__betulTestRelay){const bc=new BroadcastChannel(code);bc.onmessage=e=>{if(e.data.to===mine)onmsg(e.data.from,e.data.msg)};return {ready:Promise.resolve(),send(to,msg){bc.postMessage({to,from:mine,msg})},close(){bc.close()}}}
`);
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/shared/network.mjs'){res.setHeader('Content-Type','text/javascript');return res.end(mock)}const f=path.join(root,p==='/'?'index.html':p);if(fs.existsSync(f)&&fs.statSync(f).isFile()){if(p.endsWith('.js')||p.endsWith('.mjs'))res.setHeader('Content-Type','text/javascript');if(p==='/'||p==='/index.html')res.setHeader('Content-Type','text/html');if(p.endsWith('.css'))res.setHeader('Content-Type','text/css');return fs.createReadStream(f).pipe(res)}res.statusCode=404;res.end()});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({viewport:{width:375,height:812}});await ctx.addInitScript(()=>{window.__betulTestRelay=true;localStorage.setItem('lepak-analytics','no')});await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const host=await ctx.newPage(),guest=await ctx.newPage(),errors=[];for(const p of [host,guest])p.on('pageerror',e=>errors.push(e.message));
 await host.goto(url);await host.locator('a[href="?game=betul"]').click();await host.locator('#bqName').fill('Kir');await host.locator('[data-bq=create]').click();await host.locator('.bq-room strong').waitFor();
 const code=await host.locator('.bq-room strong').innerText();
 await guest.setViewportSize({width:1280,height:900});await guest.goto(url+'?game=betul#'+code);await guest.locator('#bqName').fill('Member');await guest.locator('[data-bq=join]').click();await require('./chat-browser.cjs')(host,guest);
  await guest.locator('[data-bq=ready]').click();await host.waitForFunction(()=>!document.querySelector('[data-bq=start]')?.disabled);await host.locator('#bqCount').selectOption('10');await host.locator('[data-bq=start]').click();
 await Promise.all([host.locator('[data-answer]').first().waitFor(),guest.locator('[data-answer]').first().waitFor()]);
 assert(await host.locator('#bqProgress').count());assert(await host.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await host.locator('[data-answer]').first().click();await guest.getByText('1 / 2 answered').waitFor();assert.equal(await guest.locator('.bq-explain').count(),0);
 await guest.reload();await guest.locator('[data-answer]').first().click();await guest.locator('.bq-explain').waitFor();await host.locator('.bq-explain').waitFor();
 await host.reload();await host.locator('.bq-explain').waitFor();await host.locator('[data-bq=next]').click();await guest.getByText('QUESTION 2 / 10').waitFor();
 assert(await guest.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('PASS hub navigation, 2 browser tabs, ready lobby, private answers, mobile and desktop width, guest and host refresh, next round (stubbed relay)');
 await host.close();await guest.close();
 const solo=await ctx.newPage();solo.on('pageerror',e=>errors.push(e.message));await solo.goto(url+'?game=betul');await solo.locator('#bqName').fill('Solo');await solo.locator('[data-bq=practice]').click();await solo.locator('#bqCount').selectOption('10');await solo.locator('[data-bq=start]').click();
 for(let i=0;i<10;i++){await solo.locator('[data-answer]').first().click();await solo.locator('[data-bq=next]').click()}
 await solo.locator('.bq-win').waitFor();assert(await solo.getByText('Personal best for these settings:').count());await solo.locator('[data-bq=replay]').click();await solo.getByText('QUESTION 1 / 10').waitFor();console.log('PASS solo 10-question match, final result, local best and replay');
 const hub=await ctx.newPage();hub.on('pageerror',e=>errors.push(e.message));await hub.goto(url+'?game=sus');await hub.locator('#susName').waitFor();
 await hub.locator('#susName').fill('Kir');await hub.locator('[data-sus=host]').click();
 await hub.locator('#guests').waitFor();
 const friend=await ctx.newPage();friend.on('pageerror',e=>errors.push(e.message));
 await friend.goto(hub.url());await friend.locator('#susName').fill('Friend');
 await friend.locator('[data-sus=join]').click();
 await require('./chat-browser.cjs')(hub,friend);
 await friend.close();
 await hub.goto(url+'?game=sapu');await hub.locator('#nick').waitFor();console.log('PASS existing Sapu and Siapa Sus entry screens load');
 assert.deepEqual(errors,[]);console.log('PASS no JavaScript page errors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

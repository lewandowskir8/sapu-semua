// Every game over the real sealed relay, with each player in a separate browser profile. No public brokers.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';
 const file=path.join(root,p);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const games={
 sapu:{url:'?game=sapu',name:'#nick',code:'#code',host:'#host',join:'#join'},
 sus:{url:'?game=sus',name:'#susName',code:'#susCode',host:'[data-sus=host]',join:'[data-sus=join]'},
 betul:{url:'?game=betul',name:'#bqName',code:'#bqCode',host:'[data-bq=create]',join:'[data-bq=join]'},
 harga:{url:'?game=harga',name:'#hbname',code:'#hbcode',host:'[data-action=host]',join:'[data-action=join]'},
 tai:{url:'tai-ti/',name:'#name',code:'#code',host:'[data-action=create]',join:'[data-action=join]'},
 golf:{url:'golf-lah/',name:'#name',code:'#joinCode',host:'#host',join:'#join'},
 jutawan:{url:'jutawan/',name:'.ll-name',code:'#code',host:'#host',join:'#join'}
};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 const pages=new Set(),errors=[];
 const device=async()=>{
  const context=await browser.newContext({viewport:{width:375,height:812}});
  await context.exposeBinding('wirePublish',(_,topic,data)=>{for(const p of pages)if(!p.isClosed())p.evaluate(([t,d])=>window.wireDeliver?.(t,d),[topic,data]).catch(()=>{})});
  await context.addInitScript(()=>{
   const clients=new Set();
   window.wireDeliver=(topic,data)=>{const b=Uint8Array.from(atob(data),c=>c.charCodeAt(0));for(const c of clients)if(c.topic===topic)c.on_.message?.(topic,b)};
   window.SS_RELAYS=['local'];window.SS_BACKUP=[];
   window.mqtt={connect(){
    const c={connected:true,on_:{},on(n,f){c.on_[n]=f},subscribe(t,_,done){c.topic=t;done()},end(){clients.delete(c)},
     publish(t,b){let s='';for(const x of b)s+=String.fromCharCode(x);window.wirePublish(t,btoa(s))}};
    clients.add(c);setTimeout(()=>c.on_.connect?.(),5);return c;
   }};
  });
  await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await context.newPage();pages.add(page);page.on('pageerror',e=>errors.push(e.message));
  return page;
 };
 const only=process.argv[2];
 try{
  for(const [id,g] of Object.entries(games)){
   if(only&&only!==id)continue;
   const host=await device(),guest=await device();
   const enter=async(p,name)=>{await p.goto(base+g.url);if(g.multi)await p.locator(g.multi).first().click();await p.locator(g.name).first().fill(name)};
   await enter(host,'Kir');await host.locator(g.host).first().click();
   await host.locator('.ll-room-code').first().waitFor();
   let code;for(let i=0;i<60&&!(code=(await host.locator('.ll-room-code').first().innerText()).trim().match(/\b[A-Z]{4}$/)?.[0]);i++)await host.waitForTimeout(100);assert(code,'room code');
   await enter(guest,'Mei');await guest.locator(g.code).first().fill(code);await guest.locator(g.join).first().click();
   const sees=(p,name)=>p.getByText(name,{exact:false}).filter({visible:true}).first().waitFor({timeout:15000});
   await sees(host,'Mei');await sees(guest,'Kir');
   if(id==='golf'){
    // Someone with the code and the victim's seat id, on another device.
    const thief=await device();await thief.goto(base+'design-system.html');
    const victim=await guest.evaluate(()=>JSON.parse(sessionStorage.getItem('golf-lah-seat-v3')).id);
    await thief.evaluate(async([room,seat])=>{
     const {relay}=await import('/shared/network.mjs');const r=await relay('golf-lah-v3/'+room,seat,()=>{});await r.ready;
     for(let i=0;i<3;i++){await r.send('host',{type:'leave'});await r.send('host',{t:'leave'});await new Promise(f=>setTimeout(f,300))}
    },[code,victim]);
    await sees(host,'Mei');assert(!/\bLeft\b|Away/i.test(await host.locator('body').innerText()));
    await thief.context().close();pages.delete(thief);
   }
   // Both sides keep trusting each other after a refresh.
   await guest.reload();if(await guest.locator('#resume').isVisible().catch(()=>false))await guest.locator('#resume').click();
   if(id!=='sapu')await sees(guest,'Kir');
   if(['tai','golf','jutawan'].includes(id)){
    await host.reload();if(await host.locator('#resume').isVisible().catch(()=>false))await host.locator('#resume').click();
    await sees(host,'Mei');await guest.reload();if(await guest.locator('#resume').isVisible().catch(()=>false))await guest.locator('#resume').click();await sees(guest,'Kir');
   }
   console.log('PASS '+id+' host and guest joined over sealed messages');
   for(const p of [host,guest]){pages.delete(p);await p.context().close()}
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

// Players who vanish without saying goodbye, in every game, with the shared waits shortened. No public brokers.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';
 const file=path.join(root,p);
 if(p==='/shared/rooms-ui.mjs')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(file,'utf8').replace('beat:2500','beat:500').replace('quiet:15000','quiet:2000').replace('away:45000','away:3000'));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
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
 try{
  const open=async(id,n)=>{const g=games[id],ps=[];for(let i=0;i<n;i++){const p=await device();ps.push(p);await p.goto(base+g.url);await p.locator(g.name).first().fill('Pemain'+'ABC'[i]);
    if(!i){await p.locator(g.host).first().click();await p.locator('.ll-room-code').first().waitFor();let c;for(let k=0;k<60&&!(c=(await p.locator('.ll-room-code').first().innerText()).trim().match(/\b[A-Z]{4}$/)?.[0]);k++)await p.waitForTimeout(100);ps.code=c}
    else{await p.locator(g.code).first().fill(ps.code);await p.locator(g.join).first().click();await ps[0].getByText('Pemain'+'ABC'[i]).first().waitFor()}}return ps};
  const vanish=async p=>{pages.delete(p);await p.context().close()};
  { // Tai Ti with no timer: a guest who disappears while arranging must not freeze the table
   const [h,a]=await open('tai',2);await h.locator('#room-timer').selectOption('0');
   await h.locator('[data-action=start]').first().click();await h.locator('[data-action=ready]').first().waitFor({timeout:20000});
   await vanish(a);await h.waitForTimeout(3500);await h.locator('[data-action=ready]').first().click();
   const seat=()=>h.evaluate(()=>{const s=JSON.parse(sessionStorage.getItem('tai-ti-session-v1')),b=s.state.players.find(p=>p.name==='PemainB').id;return{phase:s.state.phase,mine:s.state.turn===s.id,played:s.state.history.some(x=>x.id===b)}});
   let st;for(let i=0;i<60&&!(st=await seat()).played;i++){if(st.mine){const pass=h.locator('[data-action=pass]').first();if(await pass.isVisible()&&await pass.isEnabled())await pass.click();else{const play=h.locator('[data-action=play]').first(),low=h.locator('#hand [data-card="0"]');if(await play.isEnabled().catch(()=>false))await play.click();else await(await low.count()?low:h.locator('#hand [data-card]')).first().press('Enter')}}await h.waitForTimeout(700)}
   assert(st.played,'The missing seat was never played: '+JSON.stringify(st));
   console.log('PASS Tai Ti goes on without a guest who vanished, timer off');await vanish(h);
  }
  { // a lobby frees the seat of a guest who vanished, in every game
   for(const id of Object.keys(games)){const [h,a]=await open(id,2);await vanish(a);await h.getByText('PemainB').first().waitFor({state:'detached',timeout:20000});console.log('PASS '+id+' lobby frees a silent seat');await vanish(h)}
  }
  { // Siapa Sus: host can go on without a silent player at the card check
   const [h,a,b]=await open('sus',3);await h.locator('[data-sus=deal]').click();
   await h.locator('[data-sus=ready]').click();await a.locator('[data-sus=ready]').click();await vanish(b);
   const go=h.locator('[data-sus=without]');await go.waitFor({timeout:20000});assert.match(await go.innerText(),/PemainC/);await go.click();
   await h.waitForFunction(()=>/clue/i.test(document.body.innerText));console.log('PASS Siapa Sus host continues without a silent player');for(const p of [h,a])await vanish(p);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

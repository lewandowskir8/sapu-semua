// Run on the platform design branch. No public relay requests or publication.
// CHROMIUM=/path/to/chromium node tests/platform-brand-browser.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 let pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname.endsWith('/'))pathname+='index.html';
 const file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:375,height:812}});
  await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const games=[['?game=sapu','SAPU SEMUA!','#nick'],['?game=betul','BETUL KE?','#bqName'],['?game=sus','SIAPA SUS?','#susName'],['?game=harga','HARGA BERAPA?','#hbname'],['tai-ti/','TAI TI!','#name']];
  for(const [i,[route,title,nickname]] of games.entries()){
   await page.goto(url+route);
   const heading=page.locator('.ll-game-title:visible'),profile=page.locator('.ll-profile:visible');
   await profile.waitFor();assert.equal((await heading.innerText()).toUpperCase(),title);
   assert(await heading.evaluate(e=>getComputedStyle(e).fontFamily.includes('Lilita One')));
   assert.equal(await heading.evaluate(e=>getComputedStyle(e).fontWeight),'400');
   const name=page.locator(nickname),avatar=profile.locator('[data-av="8"]');
   if(i===0){await name.fill('Kir');await name.press('Tab');await avatar.click();await page.locator('[data-ll-theme]:visible').click();}
   else{assert.equal(await name.inputValue(),'Kir');assert.equal(await avatar.getAttribute('aria-pressed'),'true')}
   const theme=await page.evaluate(()=>localStorage.getItem('ssTheme'));
   assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('night')),theme==='dark');
   for(const [width,height] of [[320,568],[375,812],[932,430],[1280,800]]){
    await page.setViewportSize({width,height});
    for(const dark of [false,true]){
     await page.evaluate(dark=>document.documentElement.classList.toggle('night',dark),dark);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),title+' overflows '+width);
     for(const element of [heading,profile,page.locator('.ll-header:visible')]){
      const box=await element.boundingBox();assert(box&&box.x>=-2&&box.x+box.width<=width+2,title+' clips at '+width);
     }
    }
   }
   await page.locator('.ll-brand:visible').click();assert.equal(new URL(page.url()).pathname,'/');assert.equal(new URL(page.url()).search,'');
  }
  assert.deepEqual(errors,[]);console.log('PASS five platform routes, shared profile and theme, branding, home navigation and eight viewport/theme combinations per game');
 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});

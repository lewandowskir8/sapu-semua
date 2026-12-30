// Optional isolated real WebGL browser gate. Serve repository root first.
const test=require('node:test'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
test('3D browser smoke: three holes, mobile viewport, aim and putt',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
 try{for(const viewport of [{width:390,height:844},{width:360,height:800},{width:1280,height:800}]){
 const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.GOLF_URL||'http://127.0.0.1:8000/golf-lah/3d/'));await page.waitForFunction(()=>document.querySelector('#score').textContent.includes('putts'));
 for(const hole of ['0','5','13']){await page.selectOption('#hole',hole);await page.locator('#wide').click();await page.locator('#wide').click();await page.locator('#fine').check();assert.equal(await page.locator('#power').getAttribute('max'),'35');await page.locator('#minus').click();await page.locator('#right').click();await page.locator('#putt').click();await page.waitForFunction(()=>document.querySelector('#score').textContent.includes('1 putt'));await page.locator('#restart').click();}
 assert.equal(errors.length,0,errors.join('; '));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.close();
 }}finally{await browser.close();}
});

// Requires Playwright and Chromium. Serve the repository root from a local, temporary server.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css' };
let server, browser, base;
test.before(async () => {
  server = http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
    if(!file.startsWith(root+path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file,(err,buf)=>{if(err)res.writeHead(404).end();else res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/plain'}).end(buf)});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  base='http://127.0.0.1:'+server.address().port+'/golf-lah/';
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
});
test.after(async ()=>{await browser?.close(); if(server)await new Promise(resolve=>server.close(resolve));});

async function open(options) {
  const context=await browser.newContext(options), page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base); await page.waitForFunction(()=>document.querySelector('#holes').options.length===3);
  const b=await page.locator('canvas').boundingBox();
  const coords=(x,y)=>({x:b.x+x*b.width/360,y:b.y+y*b.height/540});
  return {context,page,errors,b,coords};
}
async function assertFits(page,b) {
  const v=page.viewportSize();
  assert.ok(b.x>=0 && b.y>=0 && b.x+b.width<=v.width+1 && b.y+b.height<=v.height+1,'full board visible');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'no horizontal overflow');
}
async function mouseDrag(page,start,end,release=true) {
  await page.mouse.move(start.x,start.y); await page.mouse.down();
  await page.mouse.move(end.x,end.y,{steps:5}); if(release)await page.mouse.up();
}
test('desktop actual mouse drag, aiming cancellation, hole-in-one, navigation and theme',async()=>{
  const {context,page,errors,b,coords}=await open({viewport:{width:1280,height:800}});
  try {
    await assertFits(page,b);
    const tap=coords(25,100); await page.mouse.click(tap.x,tap.y); // a tap must not shoot
    assert.equal(await page.locator('#strokes').textContent(),'0');
    await mouseDrag(page,coords(90,300),coords(90,360),false);
    assert.notEqual(await page.locator('#powerText').textContent(),'0%');
    await page.keyboard.press('Escape'); await page.mouse.up();
    assert.equal(await page.locator('#strokes').textContent(),'0');
    // 0.716 power: near the cup only after deceleration.
    await mouseDrag(page,coords(90,300),coords(90,359));
    assert.equal(await page.locator('#strokes').textContent(),'1');
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Hole-in-one'),{},{timeout:5000});
    await page.locator('#next').click(); assert.equal(await page.locator('#holeName').textContent(),'Roti Corner');
    await page.locator('#holes').selectOption('2'); assert.equal(await page.locator('#holeName').textContent(),'Longkang Crossing');
    await page.locator('#reset').click(); assert.equal(await page.locator('#strokes').textContent(),'0');
    await page.locator('#theme').click(); assert.ok(await page.locator('html').evaluate(el=>el.classList.contains('night')));
    await page.reload(); assert.ok(await page.locator('html').evaluate(el=>el.classList.contains('night')));
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
});
for (const [name,options] of [
  ['iPhone-sized Chromium', {...devices['iPhone 13'],defaultBrowserType:'chromium'}],
  ['Android-sized Chromium', {...devices['Pixel 7'],defaultBrowserType:'chromium'}],
  ['mobile landscape Chromium',{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}],
]) test(name+' real touch events and course fit',async()=>{
  const {context,page,errors,b,coords}=await open(options);
  try {
    await assertFits(page,b);
    const cdp=await context.newCDPSession(page);
    const start=coords(90,300),end=coords(90,359);
    const fire=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    const point=p=>[{x:p.x,y:p.y,id:1}];
    await fire('touchStart',point(start)); await fire('touchMove',point(end));
    assert.notEqual(await page.locator('#powerText').textContent(),'0%');
    await fire('touchCancel',[]); assert.equal(await page.locator('#strokes').textContent(),'0');
    await fire('touchStart',point(start)); await fire('touchMove',point(end)); await fire('touchEnd',[]);
    assert.equal(await page.locator('#strokes').textContent(),'1');
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Hole-in-one'),{},{timeout:5000});
    assert.deepEqual(errors,[]);
    if(process.env.GOLF_SCREENSHOT)await page.screenshot({path:process.env.GOLF_SCREENSHOT+'-'+name.split(' ')[0]+'.png',fullPage:true});
  } finally { await context.close(); }
});

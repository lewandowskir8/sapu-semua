// Requires Playwright and a working Chromium installation (CHROMIUM override supported).
const { test }=require('node:test');
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css'};
let server,browser,base,viewPoint,orbitView,COURSES,pullLimit;
test.before(async()=>{
  server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    fs.readFile(file,(err,buf)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/plain'}).end(buf));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base='http://127.0.0.1:'+server.address().port+'/golf-lah/';
  ({viewPoint,orbitView}=await import('./projection.mjs'));({COURSES}=await import('./courses.mjs'));({pullLimit}=await import('./input.mjs'));
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
});
test.after(async()=>{await browser?.close();if(server)await new Promise(r=>server.close(r));});
async function load(page,local=false){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('golf-aim-mode','classic'));
 await page.goto(base+(local?'?localRelay=1':''));
 await page.waitForFunction(()=>document.querySelector('#holes').options.length===18);
 return errors;
}
// Matches shuffle their holes. Pin the draw to course order for a known opener.
async function startOrdered(page,id){
 await page.evaluate(id=>{const random=Math.random;Math.random=()=>0;try{document.getElementById(id).click();}finally{Math.random=random;}},id);
}
async function coords(page,x,y){
 await page.locator('#course').scrollIntoViewIfNeeded();
 const b=await page.locator('#course').boundingBox(),q=viewPoint({x,y},orbitView(COURSES[0]));
 const v=page.viewportSize();
 assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1,'whole course visible');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow');
 return{x:b.x+q.x*b.width/480,y:b.y+q.y*b.height/720};
}
async function shotCoords(page){
 // A direct 86% putt through Paddy Putt's hourglass holes out from the tee.
 const {tee,cup}=COURSES[0],n=Math.hypot(cup.x-tee.x,cup.y-tee.y);
 const a=await coords(page,210,300),direction=await coords(page,210-(cup.x-tee.x)/n*99,300-(cup.y-tee.y)/n*99);
 const board=await page.locator('#course').boundingBox(),dx=direction.x-a.x,dy=direction.y-a.y,l=Math.hypot(dx,dy);
 const power=.86,pull=12+(pullLimit(board.width)-12)*((power-.05)/.95)**(1/1.55);
 return [a,{x:a.x+dx/l*pull,y:a.y+dy/l*pull}];
}
async function drag(page,release=true){
 const [a,b]=await shotCoords(page);
 await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:6});if(release)await page.mouse.up();
}
test('desktop solo, off-ball aiming, cancellation and automatic next hole',async()=>{
 const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage();
 try{
  const errors=await load(page);await startOrdered(page,'solo');await page.locator('#game').waitFor({state:'visible'});
  await page.locator('#lookCamera').click();const a=await coords(page,180,300),b=await coords(page,220,340);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y);await page.mouse.up();assert.match(await page.locator('#players').innerText(),/0 putts/);await page.locator('#resetCamera').click();await page.waitForTimeout(350);
  await drag(page,false);assert.notEqual(await page.locator('#powerText').textContent(),'0%');await page.keyboard.press('Escape');await page.mouse.up();
  await drag(page);await page.waitForFunction(()=>document.querySelector('#summaryTitle').textContent==='Hole-in-one!',{},{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('#holeCount').textContent.includes('Hole 2'),{},{timeout:6000});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
for(const [name,options] of [['iPhone viewport',{...devices['iPhone 13'],defaultBrowserType:'chromium'}],['Android viewport',{...devices['Pixel 7'],defaultBrowserType:'chromium'}],['landscape',{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}]])test(name+' touch and full board',async()=>{
 const context=await browser.newContext(options),page=await context.newPage();
 try{
  const errors=await load(page);await startOrdered(page,'solo');
  const [a,b]=await shotCoords(page),cdp=await context.newCDPSession(page);
  const fire=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,id:1}]:[]});
  await fire('touchStart',a);await fire('touchMove',b);assert.notEqual(await page.locator('#powerText').textContent(),'0%');await fire('touchCancel');
  await fire('touchStart',a);await fire('touchMove',b);await fire('touchEnd');
  await page.waitForFunction(()=>document.querySelector('#summaryTitle').textContent==='Hole-in-one!',{},{timeout:6000});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test('two pages share local room, simultaneous putts, guest reload, automatic round progression',async()=>{
 const context=await browser.newContext({viewport:{width:1000,height:800}}),host=await context.newPage(),guest=await context.newPage();
 try{
  const he=await load(host,true),ge=await load(guest,true);
  await host.locator('#name').fill('Host');await host.locator('#host').click();await host.locator('#lobby').waitFor({state:'visible'});
  const code=await host.locator('#roomCode').textContent();assert.match(code,/^[A-Z]{4}$/);
  await guest.locator('#name').fill('Guest');await guest.locator('#joinCode').fill(code);await guest.locator('#join').click();
  await host.waitForFunction(()=>document.querySelectorAll('#lobbyPlayers .lobby-seat').length===2);
  await startOrdered(host,'start');await guest.locator('#game').waitFor({state:'visible'});
  await guest.reload();await guest.waitForFunction(()=>!document.querySelector('#resume').hidden);await guest.locator('#resume').click();await guest.locator('#game').waitFor({state:'visible'});
  await Promise.all([drag(host),drag(guest)]);
  await host.waitForFunction(()=>document.querySelector('#summaryKicker').textContent==='HOLE 1 COMPLETE',{},{timeout:7000});
  await guest.waitForFunction(()=>document.querySelector('#holeCount').textContent.includes('Hole 2'),{},{timeout:10000});
  assert.deepEqual(he,[]);assert.deepEqual(ge,[]);
 }finally{await context.close();}
});

test('precision mode locks direction on release; slider changes power, explicit putt submits once',async()=>{
 const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage();
 try{
  const errors=await load(page);await startOrdered(page,'solo');
  await page.locator('#aimMode').selectOption('precision');await drag(page);
  assert.match(await page.locator('#players').innerText(),/0 putts/);
  assert.equal(await page.locator('#putt').isEnabled(),true);
  await page.locator('#powerSlider').fill('5');
  assert.equal(await page.locator('#precisionText').textContent(),'5%');
  await page.locator('#cancel').click();assert.equal(await page.locator('#putt').isEnabled(),false);
  await drag(page);await page.locator('#putt').click();
  await page.waitForFunction(()=>document.querySelector('#players').textContent.includes('1 putt'));
  assert.equal(await page.locator('#putt').isEnabled(),false);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('controller mode on portrait: swipe look, lock aim from stick, adjust and putt',async()=>{
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:'chromium'}),page=await context.newPage();
 try{
  const errors=await load(page);await page.locator('#mode').selectOption('practice');await page.locator('#solo').click();
  await page.locator('#aimMode').selectOption('aim-controller');
  const cdp=await context.newCDPSession(page);
  const fire=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,id:1}]:[]});
  const swipe=async(a,b)=>{await fire('touchStart',a);await fire('touchMove',b);await fire('touchEnd');};
  const board=await page.locator('#course').boundingBox();
  const center={x:board.x+board.width*.45,y:board.y+board.height*.5};
  await swipe(center,{x:center.x+40,y:center.y+15});
  assert.match(await page.locator('#players').innerText(),/0 putts/);
  assert.equal(await page.locator('#putt').isEnabled(),false);
  await page.locator('#aimStick').scrollIntoViewIfNeeded();
  const stick=await page.locator('#aimStick').boundingBox(),a={x:stick.x+stick.width/2,y:stick.y+stick.height/2};
  await swipe(a,{x:a.x-20,y:a.y-45});assert.equal(await page.locator('#putt').isEnabled(),true);
  await page.locator('#course').scrollIntoViewIfNeeded();
  const nextBoard=await page.locator('#course').boundingBox(),nextCenter={x:nextBoard.x+nextBoard.width*.45,y:nextBoard.y+nextBoard.height*.5};
  await swipe(nextCenter,{x:nextCenter.x-20,y:nextCenter.y});
  assert.equal(await page.locator('#putt').isEnabled(),true);
  assert.match(await page.locator('#players').innerText(),/0 putts/);
  await page.locator('#powerSlider').fill('5');await page.locator('#putt').click();
  await page.waitForFunction(()=>document.querySelector('#players').textContent.includes('1 putt'));
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('golfer perspective toggles without a stroke, then puts using existing power control',async()=>{
 const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage();
 try{
  const errors=await load(page);await page.locator('#mode').selectOption('practice');await page.locator('#solo').click();await page.locator('#aimMode').selectOption('precision');
  await page.locator('#povCamera').click();
  assert.match(await page.locator('#povCamera').textContent(),/Wide view/);
  assert.match(await page.locator('#players').innerText(),/0 putts/);
  assert.ok(await page.locator('#putt').isEnabled());
  await page.locator('#powerSlider').fill('15');await page.locator('#putt').click();
  await page.waitForFunction(()=>document.querySelector('#players').textContent.includes('1 putt'));
  await page.locator('#povCamera').click();assert.match(await page.locator('#povCamera').textContent(),/Golfer POV/);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});


test('terrain views preserve locked aim and expose slope controls',async()=>{
 const page=await browser.newPage();try{
  await page.goto(base);
  await page.locator('#mode').selectOption('practice');
  await page.locator('#holes').selectOption('13');
  await page.locator('#solo').click();
  await page.locator('#course').waitFor({state:'visible'});
  await page.locator('#aimMode').selectOption('precision');
  const a=await coords(page,210,300),b=await coords(page,210,380);
  await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y);await page.mouse.up();
  assert.equal(await page.locator('#putt').isEnabled(),true);
  for(const id of ['sideCamera','topCamera','resetCamera']){
   await page.locator('#'+id).click();await page.waitForTimeout(350);
   assert.equal(await page.locator('#putt').isEnabled(),true);
   assert.match(await page.locator('#players').innerText(),/0 putts/);
  }
  assert.match(await page.locator('#terrainInfo').innerText(),/Cup ↓/);
  await page.locator('#terrainToggle').click();assert.equal(await page.locator('#terrainInfo').isVisible(),false);
  await page.locator('#putt').click();assert.match(await page.locator('#players').innerText(),/1 putt/);
 }finally{await page.close();}
});

test('camera toolbar and joystick do not cover the course at desktop or phone sizes',async()=>{
 for(const viewport of [{width:1280,height:800},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  const page=await browser.newPage({viewport});try{
   await page.goto(base);await page.locator('#solo').click();await page.locator('#course').waitFor({state:'visible'});
   assert.equal(await page.locator('#povCamera').getAttribute('aria-pressed'),'false');
   const board=await page.locator('#course').boundingBox(),tools=await page.locator('.camera-controls').boundingBox();
   assert.ok(board.x+board.width<=tools.x+1||tools.x+tools.width<=board.x+1||board.y+board.height<=tools.y+1||tools.y+tools.height<=board.y+1);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.locator('#aimMode').selectOption('precision');await page.locator('#powerSlider').scrollIntoViewIfNeeded();await page.locator('#powerSlider').fill('2');
   assert.equal(await page.locator('#precisionText').innerText(),'2%');
  }finally{await page.close();}
 }
});

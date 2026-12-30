const {chromium}=require('playwright');const assert=require('node:assert/strict');const {spawn}=require('node:child_process');
async function assertTableGeometry(page){
 const layout=await page.evaluate(()=>{
  const scene=document.querySelector('.table-scene'),centre=scene.querySelector('.centre-play');
  const box=el=>el.getBoundingClientRect(),table=box(scene),content=box(centre);
  const opponents=[...scene.querySelectorAll('.seat')].map(box);
  const cards=[...centre.querySelectorAll('.card')].map(box);
  return {clear:opponents.every(seat=>seat.bottom+2<=content.top),contained:[content,...cards].every(rect=>rect.top>=table.top&&rect.bottom+4<=table.bottom&&rect.left>=table.left&&rect.right<=table.right)};
 });
 assert(layout.clear,'Turn text must sit below opponent labels');
 assert(layout.contained,'Turn text and played cards must stay inside the table');
}
async function assertTableLayout(page,positions){
 await assertTableGeometry(page);
 await page.evaluate(()=>window.scrollTo(0,0));
 const result=await page.evaluate(()=>{
  const scene=document.querySelector('.table-scene'),hand=document.querySelector('#hand'),controls=document.querySelector('.controls');
  const inside=el=>{const r=el.getBoundingClientRect();return r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1};
  const seats=[...scene.querySelectorAll('.seat')];
  return {positions:seats.map(el=>el.dataset.seat),visible:[scene,...seats,...hand.querySelectorAll('[data-card]'),controls].every(inside),width:document.documentElement.scrollWidth,viewport:innerWidth,columns:Number(hand.style.getPropertyValue('--columns'))};
 });
 assert.deepEqual(result.positions,positions);
 assert(result.visible,'Table, opponents, entire hand and actions should fit the portrait viewport');
 assert(result.width<=result.viewport);assert(result.columns<=9);
}
(async()=>{
 const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
 let browser;
 try{
  await new Promise(r=>setTimeout(r,350));browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844}}),host=await context.newPage(),guest=await context.newPage();
  const errors=[];for(const p of [host,guest])p.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:8765/tai-ti/?local=1';
  await host.goto(url);await host.locator('#name').fill('Kir');await host.getByText('Create room',{exact:true}).click();
  await host.getByText('Room lobby').waitFor();const code=(await host.locator('.roomtag').textContent()).split(' ')[1];
  assert(await host.getByText('Start game',{exact:true}).isDisabled());
  await guest.goto(url);await guest.locator('#name').fill('Friend');await guest.locator('#code').fill(code);await guest.getByText('Join room',{exact:true}).click();
  await guest.getByText('Room lobby').waitFor();await require('./chat-browser.cjs')(host,guest);
  assert.equal(await host.locator('#room-finish-twos').inputValue(),'1');
  await guest.getByText('No finishing with 2: On').waitFor();
  await host.locator('#room-finish-twos').selectOption('0');
  await guest.getByText('No finishing with 2: Off').waitFor();
  await host.locator('#room-finish-twos').selectOption('1');
  await guest.getByText('No finishing with 2: On').waitFor();
  await host.getByText('Change rule').click();await host.getByText('Triples allowed').waitFor();
  await host.getByText('Start game',{exact:true}).click();
  await Promise.all([host,guest].map(p=>p.getByText('Susun your cards').waitFor()));
  for(const p of [host,guest])await assertTableLayout(p,['far-left','far-right']);
  assert.match(await host.locator('[data-seat="far-left"] strong').textContent(),/Friend/);
  assert.match(await guest.locator('[data-seat="far-right"] strong').textContent(),/Kir/);
  const hand=host.locator('#hand [data-card]');assert([17,18].includes(await hand.count()));
  assert.equal(await host.getByText('Bot Ah Huat').count(),1);
  const before=await hand.evaluateAll(els=>els.map(x=>x.dataset.card));
  const a=await hand.nth(0).boundingBox(),b=await hand.nth(2).boundingBox();
  await host.mouse.move(a.x+a.width/2,a.y+a.height/2);await host.mouse.down();await host.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await host.mouse.up();
  const after=await hand.evaluateAll(els=>els.map(x=>x.dataset.card));assert.notDeepEqual(after,before);
  await host.reload();await host.getByText('Susun your cards').waitFor();
  assert.deepEqual(await hand.evaluateAll(els=>els.map(x=>x.dataset.card)),after);
  await Promise.all([host,guest].map(p=>p.getByRole('button',{name:'Ready',exact:true}).click()));
  await host.locator('.table').waitFor();await guest.locator('.table').waitFor();
  // Reload preserves seat and private hand, including during a round.
  const guestCards=await guest.locator('#hand [data-card]').evaluateAll(els=>els.map(x=>x.dataset.card));
  await guest.reload();await guest.locator('.table').waitFor();
  assert.deepEqual(await guest.locator('#hand [data-card]').evaluateAll(els=>els.map(x=>x.dataset.card)),guestCards);
  for(const p of [host,guest])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const solo=await context.newPage();solo.on('pageerror',e=>errors.push(e.message));
  await solo.goto(url);
  await solo.getByRole('button',{name:'Llama',exact:true}).click();
  assert.equal(await solo.getByRole('button',{name:'Llama',exact:true}).getAttribute('aria-pressed'),'true');
  assert.equal(await solo.locator('#solo-finish-twos').inputValue(),'1');
  await solo.locator('#solo-seats').selectOption('4');await solo.getByRole('button',{name:'Play solo'}).click();
  await solo.getByText('Susun your cards').waitFor();assert.equal(await solo.locator('.seat').count(),4);
  assert.equal(await solo.locator('#hand [data-card]').count(),13);
  assert.match(await solo.locator('[data-seat="self"] img').getAttribute('src'),/ava-6\.webp/);
  for(const vp of [{width:360,height:640},{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1100,height:800}]){
   await solo.setViewportSize(vp);await assertTableLayout(solo,['left','opposite','right']);
  }
  await solo.setViewportSize({width:390,height:844});
  const wasNight=await solo.evaluate(()=>document.documentElement.classList.contains('night'));
  await solo.getByRole('button',{name:'Toggle light or dark theme'}).click();
  assert.equal(await solo.evaluate(()=>document.documentElement.classList.contains('night')),!wasNight);
  await solo.getByRole('button',{name:'Toggle light or dark theme'}).click();
  // The building tray moves cards without changing the private hand's order.
  const soloHand=solo.locator('#hand [data-card]'), baseOrder=await soloHand.evaluateAll(els=>els.map(el=>el.dataset.card));
  for(let i=0;i<5;i++)await soloHand.first().click();
  assert.equal(await solo.locator('#builder [data-card]').count(),5);
  assert.equal(await soloHand.count(),8);
  assert((await solo.locator('.combo-check').textContent()).includes('Valid')||(await solo.locator('.combo-check').textContent()).includes('Not a valid'));
  await solo.getByRole('button',{name:'Return cards'}).click();
  assert.deepEqual(await soloHand.evaluateAll(els=>els.map(el=>el.dataset.card)),baseOrder);
  const card=await soloHand.first().boundingBox(), tray=await solo.locator('#builder .empty-slot').first().boundingBox();
  await solo.mouse.move(card.x+card.width/2,card.y+card.height/2);await solo.mouse.down();await solo.mouse.move(tray.x+tray.width/2,tray.y+tray.height/2,{steps:12});await solo.mouse.up();
  assert.equal(await solo.locator('#builder [data-card]').count(),1);
  await solo.getByRole('button',{name:'Return cards'}).click();
  await solo.getByRole('button',{name:'Rank ↓'}).click();
  const rankOrder=await soloHand.evaluateAll(els=>els.map(el=>Number(el.dataset.card)));
  assert.deepEqual(rankOrder,[...rankOrder].sort((a,b)=>b-a));
  await solo.getByRole('button',{name:'Suit',exact:true}).click();
  const suitOrder=await soloHand.evaluateAll(els=>els.map(el=>Number(el.dataset.card)));
  assert.deepEqual(suitOrder,[...suitOrder].sort((a,b)=>a%4-b%4||(b>>2)-(a>>2)));
  await solo.getByRole('button',{name:'Undo',exact:true}).click();
  assert.deepEqual(await soloHand.evaluateAll(els=>els.map(el=>Number(el.dataset.card))),rankOrder);
  await solo.getByRole('button',{name:'Manual',exact:true}).click();
  assert.deepEqual(await soloHand.evaluateAll(els=>els.map(el=>el.dataset.card)),baseOrder);
  await soloHand.first().click();await soloHand.nth(2).click();
  await solo.getByRole('button',{name:'Group selected cards together'}).click();
  assert.equal(await solo.locator('#builder [data-card]').count(),0);
  const groupedOrder=await soloHand.evaluateAll(els=>els.map(el=>el.dataset.card));
  assert.equal(groupedOrder[0],baseOrder[0]);assert.equal(groupedOrder[1],baseOrder[3]);
  await solo.getByRole('button',{name:'Ready',exact:true}).click();await solo.locator('.table').waitFor();
  for(const vp of [{width:1024,height:488},{width:1366,height:768},{width:360,height:640},{width:390,height:844},{width:412,height:915}]){
   await solo.setViewportSize(vp);await assertTableGeometry(solo);
  }
  await solo.reload();await solo.locator('.table').waitFor();
  assert.equal(await solo.locator('.seat').count(),4);
  assert.deepEqual(errors,[]);
  console.log('PASS two-tab relay, relative seats, five viewport sizes, avatar choice, night mode, drag/selection/grouping, readiness and reload');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});

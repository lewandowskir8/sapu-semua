const {chromium}=require('playwright');const assert=require('node:assert/strict');const {spawn}=require('node:child_process');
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
  await guest.getByText('Room lobby').waitFor();await host.getByText('Change rule').click();await host.getByText('Triples allowed').waitFor();
  await host.getByText('Start game',{exact:true}).click();
  await Promise.all([host,guest].map(p=>p.getByText('Susun your cards').waitFor()));
  const hand=host.locator('#hand [data-card]');assert([17,18].includes(await hand.count()));
  assert.equal(await host.getByText('Bot Ah Huat').count(),1);
  const before=await hand.evaluateAll(els=>els.map(x=>x.dataset.card));
  const a=await hand.nth(0).boundingBox(),b=await hand.nth(2).boundingBox();
  await host.mouse.move(a.x+a.width/2,a.y+a.height/2);await host.mouse.down();await host.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await host.mouse.up();
  const after=await hand.evaluateAll(els=>els.map(x=>x.dataset.card));assert.notDeepEqual(after,before);
  await host.reload();await host.getByText('Susun your cards').waitFor();
  assert.deepEqual(await hand.evaluateAll(els=>els.map(x=>x.dataset.card)),after);
  await host.getByRole('button',{name:'Ready',exact:true}).click();await host.getByText('Ready ✓').waitFor();
  await guest.getByRole('button',{name:'Ready',exact:true}).click();
  await host.locator('.table').waitFor();await guest.locator('.table').waitFor();
  // Reload preserves seat and private hand, including during a round.
  const guestCards=await guest.locator('#hand [data-card]').evaluateAll(els=>els.map(x=>x.dataset.card));
  await guest.reload();await guest.locator('.table').waitFor();
  assert.deepEqual(await guest.locator('#hand [data-card]').evaluateAll(els=>els.map(x=>x.dataset.card)),guestCards);
  for(const p of [host,guest])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const solo=await context.newPage();solo.on('pageerror',e=>errors.push(e.message));
  await solo.goto(url);await solo.locator('#solo-seats').selectOption('4');await solo.getByRole('button',{name:'Play solo'}).click();
  await solo.getByText('Susun your cards').waitFor();assert.equal(await solo.locator('.seat').count(),4);
  assert.equal(await solo.locator('#hand [data-card]').count(),13);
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
  await solo.getByRole('button',{name:'Ready',exact:true}).click();await solo.locator('.table').waitFor();
  await solo.reload();await solo.locator('.table').waitFor();
  assert.equal(await solo.locator('.seat').count(),4);
  assert.deepEqual(errors,[]);
  console.log('PASS two-tab local relay, two humans + bot, mobile width, drag reordering, readiness, host/guest reload');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});

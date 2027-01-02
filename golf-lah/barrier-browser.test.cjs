// Actual canvas gameplay; only the fixture is injected by the test server.
// No test hooks are shipped to players.
const {test}=require('node:test'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
let browser,server,base,COURSES,RADIUS,obstacleAt;
const harness=`
import {heightAt as testHeight} from './terrain.mjs';
window.golfFixture=(index,positions,start)=>{
 const m=match();m.id='fixture-'+start;m.holes=[index];m.index=0;m.started=start;m.phase='play';m.revision++;
 const c=currentCourse(m);
 for(const [i,p] of m.players.entries()){
  const pos=positions[i]||c.tee;
  p.ball={...createBall(c),...pos,z:testHeight(c,pos),checkpoint:{...pos,z:testHeight(c,pos)}};
  p.strokes=2;p.seq=2;p.flight=null;p.done=false;p.readyAt=start;p.deadline=null;
 }
 publish();
};
window.golfState=()=>({match:structuredClone(match()),synced:clockSync.synced,seat});
window.golfFrames=[];
window.golfShoot=s=>commitShot(s);
`;
test.before(async()=>{
 ({COURSES,RADIUS}=await import('./courses.mjs'));({obstacleAt}=await import('./physics.mjs'));
 server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,buf)=>{
   if(err){res.writeHead(404).end();return;}
   const type={'.html':'text/html','.mjs':'text/javascript','.css':'text/css'}[path.extname(file)]||'text/plain';
   if(file.endsWith('/golf-lah/prototype.mjs')){
    buf=buf.toString().replace('if(toastUntil && performance.now()>=toastUntil)',"window.golfFrames.push({tick,balls:structuredClone(balls),now}); if(toastUntil && performance.now()>=toastUntil)")+harness;
   }
   res.writeHead(200,{'Content-Type':type}).end(buf);
  });
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 base='http://127.0.0.1:'+server.address().port+'/golf-lah/';
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-background-timer-throttling']});
});
test.after(async()=>{await browser?.close();if(server)await new Promise(r=>server.close(r));});
const dist=(p,r)=>{
 const cx=r.x+r.w/2,cy=r.y+r.h/2,cs=Math.cos(r.angle||0),sn=Math.sin(r.angle||0);
 const x=(p.x-cx)*cs+(p.y-cy)*sn,y=-(p.x-cx)*sn+(p.y-cy)*cs;
 return Math.hypot(Math.max(0,Math.abs(x)-r.w/2),Math.max(0,Math.abs(y)-r.h/2));
};
const approach=m=>m.spin?{x:m.x+m.w-5,y:m.y+m.h+RADIUS+2}:{x:m.x+m.w+RADIUS+2,y:m.y+m.h/2};
async function runFixture(host,pages,index,mover,delay=0){
 const p=approach(mover),start=Date.now()+Math.max(350,delay*2+150);
 for(const page of pages)await page.evaluate(()=>window.golfFrames=[]);
 await host.evaluate(([index,p,start])=>golfFixture(index,[p,p],start),[index,p,start]);
 // The first two seconds cover the initial impact and settling; canvas stays live.
 await host.waitForTimeout(start-Date.now()+1400);
 for(const page of pages){
  const {frames,state}=await page.evaluate(()=>({frames:golfFrames,state:golfState()}));
  const samples=frames.filter(f=>f.now>=state.match.started&&f.tick>0);
  const ball=samples.map(f=>({tick:f.tick,b:f.balls.find(b=>b.id===state.seat)})).filter(f=>f.b);
  assert.ok(ball.length>=6,'not enough rendered gameplay frames');
  const displacement=Math.max(...ball.map(({b})=>Math.hypot(b.x-p.x,b.y-p.y)));
  const gap=Math.min(...ball.filter(({b})=>b.status!=='holed').map(({tick,b})=>Math.min(...COURSES[index].movers.map(m=>dist(b,obstacleAt(m,tick))))));
  console.log(COURSES[index].id,delay,state.seat,'frames',ball.length,'displacement',displacement.toFixed(2),'min gap',gap.toFixed(3));
  assert.ok(displacement>2,'barrier did not visibly push ball');
  assert.ok(gap>=RADIUS-.15,'rendered barrier penetrated ball: '+gap);
  assert.ok(state.match.players.every(q=>q.strokes===2&&q.seq===2),'ambient push charged stroke');
 }
}
test('solo rendered contact with every sliding and rotating barrier, across all courses',async()=>{
 const page=await browser.newPage({viewport:{width:1000,height:800}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base);await page.locator('#mode').selectOption('practice');await page.locator('#solo').click();
  for(const [index,c] of COURSES.entries()){
   if(!c.movers.length){
    await page.evaluate(([index,start])=>golfFixture(index,[],start),[index,Date.now()]);
    await page.waitForFunction(i=>golfState().match.holes[0]===i,index);
    assert.ok(await page.locator('#course').isVisible());continue;
   }
   for(const mover of c.movers)await runFixture(page,[page],index,mover);
  }
  assert.deepEqual(errors,[]);
 }finally{await page.close();}
});
test('host and guest render barrier contact over actual local room transport with 50/100/200/300 ms one-way delay',async()=>{
 const context=await browser.newContext({viewport:{width:1000,height:800}});
 try{
  await context.addInitScript(()=>{
   window.golfDelay=0;
   const send=BroadcastChannel.prototype.postMessage;
   BroadcastChannel.prototype.postMessage=function(packet){
    if(!window.golfDelay)return send.call(this,packet);
    const copy=structuredClone(packet);setTimeout(()=>{try{send.call(this,copy);}catch{}},window.golfDelay);
   };
  });
  const host=await context.newPage(),guest=await context.newPage(),errors=[];
  for(const page of [host,guest]){page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'?localRelay=1');}
  await host.locator('#mode').selectOption('full');await host.locator('.golf-settings summary').click();await host.locator('#timer').selectOption('0');
  await host.locator('#host').click();await host.locator('#lobby').waitFor({state:'visible'});
  await guest.locator('#joinCode').fill(await host.locator('#roomCode').textContent());await guest.locator('#join').click();
  await host.waitForFunction(()=>document.querySelectorAll('#lobbyPlayers .lobby-seat').length===2);
  await host.locator('#start').click();await guest.locator('#game').waitFor({state:'visible'});
  await guest.waitForFunction(()=>golfState().synced);
  for(const delay of [50,100,200,300]){
   for(const page of [host,guest])await page.evaluate(d=>window.golfDelay=d,delay);
   for(const spin of [false,true]){
    const index=COURSES.findIndex(c=>c.movers.some(m=>!!m.spin===spin));
    await runFixture(host,[host,guest],index,COURSES[index].movers.find(m=>!!m.spin===spin),delay);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test('live 10% and 20% putts through the real controls drop on all 18 greens',async()=>{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base);await page.locator('#mode').selectOption('practice');await page.locator('#solo').click();
  await page.locator('#aimMode').selectOption('precision');
  for(const [index,c] of COURSES.entries())for(const [power,distance] of [['10',25],['20',50]]){
   await page.evaluate(([i,p])=>golfFixture(i,[p],Date.now()),[index,{x:c.cup.x,y:c.cup.y+distance}]);
   await page.waitForFunction(()=>!document.querySelector('#povCamera').disabled);
   // Golfer POV addresses the cup without spending a stroke.
   if(await page.locator('#povCamera').getAttribute('aria-pressed')==='true')await page.locator('#povCamera').click();
   await page.locator('#povCamera').click();
   await page.locator('#powerSlider').fill(power);await page.locator('#putt').click();
   await page.waitForFunction(()=>golfState().match.players[0].seq===3&&!golfState().match.players[0].flight,undefined,{timeout:8000});
   const p=await page.evaluate(()=>golfState().match.players[0]);
   assert.ok(p.holedHistory.at(-1)||p.ball.status==='holed',c.id+' '+power+'% missed from '+distance+': '+JSON.stringify(p.ball));
   assert.equal(p.strokes,3,c.id+' charged an extra stroke');
  }
  assert.deepEqual(errors,[]);
 }finally{await page.close();}
});
test('live pipe shot: ball vanishes, pops out at the cup, and host and guest agree',async()=>{
 const {createBall,simulate}=await import('./physics.mjs');
 const index=COURSES.findIndex(c=>c.id==='mamak-zigzag'),c=COURSES[index],a=Math.atan2(c.pipe.y-c.tee.y,c.pipe.x-c.tee.x);let shot;
 for(let p=.52;p<.62&&!shot;p+=.005)for(let d=-.04;d<=.04;d+=.01){const s={x:Math.cos(a+d)*p,y:Math.sin(a+d)*p};if(simulate(createBall(c),s,c).state.status==='holed'){shot=s;break;}}
 assert.ok(shot);
 const context=await browser.newContext({viewport:{width:1000,height:800}}),errors=[];
 try{
  const host=await context.newPage(),guest=await context.newPage();
  for(const page of [host,guest]){page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'?localRelay=1');}
  await host.locator('#mode').selectOption('full');await host.locator('#host').click();await host.locator('#lobby').waitFor({state:'visible'});
  await guest.locator('#joinCode').fill(await host.locator('#roomCode').textContent());await guest.locator('#join').click();
  await host.waitForFunction(()=>document.querySelectorAll('#lobbyPlayers .lobby-seat').length===2);
  await host.locator('#start').click();await guest.locator('#game').waitFor({state:'visible'});await guest.waitForFunction(()=>golfState().synced);
  await host.evaluate(i=>golfFixture(i,[],Date.now()),index);
  await guest.waitForFunction(i=>golfState().match.holes[0]===i,index);
  for(const page of [host,guest])await page.evaluate(()=>{window.golfFrames=[];});
  await host.evaluate(s=>golfShoot(s),shot);
  await guest.waitForFunction(()=>golfState().match.players[0].done,undefined,{timeout:8000});
  for(const page of [host,guest]){
   const {state,hidden,seen}=await page.evaluate(()=>{const s=golfState(),id=s.match.players[0].id,f=golfFrames;
    return {state:s.match.players[0],hidden:f.filter(x=>!x.balls.some(b=>b.id===id)).length,seen:f.some(x=>x.balls.some(b=>b.id===id&&b.z<-.5))};});
   assert.equal(state.strokes,3);assert.equal(state.outcome,'holed');assert.ok(hidden>0,'ball hidden in pipe');assert.equal(seen,false,'never drawn below ground');
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

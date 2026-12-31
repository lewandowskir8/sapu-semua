import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import * as engine from '../tai-ti/engine.mjs';
import * as timers from '../shared/timers.mjs';
import * as roomsUI from '../shared/rooms-ui.mjs';
import * as turnClock from '../tai-ti/turn-clock.mjs';
import * as motion from '../shared/card-motion.mjs';
import * as tableMotion from '../tai-ti/card-motion.mjs';
import * as table from '../tai-ti/tabletop.mjs';
import {AVN} from '../shared/illustrations.mjs';
import {headerMarkup} from '../shared/components/header.mjs';
import {profileMarkup} from '../shared/components/profile.mjs';

for(const n of [3,4]){
 const players=Array.from({length:n},(_,i)=>({id:'p'+i,name:'Player '+i,ava:4+i,bot:false}));
 const originals=JSON.stringify(players);
 for(let i=0;i<n;i++){
  const seats=table.seatLayout(players,players[i].id);
  assert.deepEqual(seats.map(s=>s.player.id),Array.from({length:n},(_,j)=>'p'+(i+j)%n));
  assert.deepEqual(seats.map(s=>s.position),n===3?['self','far-left','far-right']:['self','left','opposite','right']);
 }
 assert.equal(JSON.stringify(players),originals);
}
assert.equal(table.avatarIndex({bot:true,id:'bot-3'}),2);
assert.equal(table.avatarIndex({ava:-1}),4);
assert.equal(table.avatarIndex({ava:999}),4);
assert.match(table.avatarHTML({ava:4}),/src="\.\.\/img\/ava-4\.webp"/);
assert.match(table.avatarHTML({bot:true,id:'bot-1'}),/<svg/);
for(let count=1;count<=18;count++){
 const cols=table.handColumns(count);
 assert(cols<=9);assert(Math.ceil(count/cols)<=2);
 for(let i=0;i<count;i++){
  const {tilt,lift}=table.fanPosition(i,count);
  assert(Math.abs(tilt)<=4&&lift>=0&&lift<=3);
 }
}

// Render the real controller against a tiny DOM stub. This verifies markup/state,
// not browser geometry (the Playwright test covers the latter).
const storage=new Map(),classes=new Set();
const fakeElement=()=>({classList:{add(){},toggle(){}},style:{setProperty(){}},querySelectorAll:()=>[],querySelector:()=>null});
const app={...fakeElement(),innerHTML:'',classList:{toggle(n,on){if(on)classes.add(n);else classes.delete(n)}},addEventListener(){},querySelector(){return fakeElement()}};
let mountedProfile;
const ctx={...roomsUI,headerMarkup,profileMarkup,bindHeader(){},bindLobbyProfile(root,options){mountedProfile=options.profile},toggleTheme(){},installRoomUI(){},Element:function(){},...motion,...tableMotion,...engine,...timers,...turnClock,...table,AVN,document:{querySelector:()=>app,documentElement:fakeElement()},location:{search:'',href:'https://example.test/tai-ti/'},URL,URLSearchParams,crypto:webcrypto,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},localStorage:{getItem:()=>null},matchMedia:()=>({matches:false}),me:{name:'Kir',ava:6},store:{set(){}},sound:{button(){},cue(){},countdown:()=>()=>{}},roomCode:()=>'',setInterval(){},clearTimeout(){},console};
const source=fs.readFileSync(new URL('../tai-ti/game.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
vm.runInNewContext(source+'\nglobalThis.render=(v,local,chosen=[])=>{snapshot=v;id=local;order=[...v.hand];selected=new Set(chosen);host=true;online=true;show();return app.innerHTML}',ctx);
assert.match(app.innerHTML,/data-ll-avatars/);assert.match(app.innerHTML,/ll-game-title ll-wordmark/);assert.equal(mountedProfile.ava,6);
for(const count of [3,4]){
 const players=Array.from({length:count},(_,i)=>({id:'p'+i,name:'Player '+i,ava:4+i,bot:false}));
 const s=engine.deal(players,false,()=>.37);
 for(const p of players){
  const v={...engine.view(s,p.id),round:'round',solo:true,deadline:0};
  const html=ctx.render(v,p.id);
  assert(classes.has('at-table'));assert(!classes.has('playing'));
  assert.match(html,/Susun your cards/);
  assert.equal((html.match(/data-seat="/g)||[]).length,count);
  assert.match(html,/data-seat="self"[^>]*>[\s\S]*?Player .*You/);
  assert.equal((html.match(/data-card="/g)||[]).length,v.hand.length,'Only local face-up hand');
  assert(!html.includes('id="tai-clock"'),'Arrangement remains untimed');
  assert.match(html,/data-action="ready"/);
  assert.match(html,/id="builder"/);
 }
 for(const p of players)engine.ready(s,p.id);
 const starter=s.turn;
 const html=ctx.render({...engine.view(s,starter),round:'round',solo:true,deadline:123000},starter,[0]);
 assert(classes.has('playing'));assert.match(html,/id="tai-clock"/);assert.match(html,/Turn kau!/);
 assert.match(html,/data-action="play" >Play 1/);
 assert.match(html,/data-action="pass" disabled/);
 assert.equal(engine.act(s,starter,[0]),'');
 const next=s.turn,played=ctx.render({...engine.view(s,next),round:'round',solo:true,deadline:123000},next);
 assert.match(played,/Single · Player/);assert.match(played,/data-action="pass" >/);
 assert.match(played,/class="cards centre-cards"><button disabled/);
}
console.log('PASS relative seating, avatar catalogue, 1–18-card fan, real arrange/play markup, private hands, timer and legal controls');
const publicBefore={round:'r',version:3,phase:'play',turn:'a',finishOrder:[],history:[]};
assert.equal(table.avatarMotion(publicBefore,{id:'a'},null).pose,'thinking');
assert.equal(table.avatarMotion({...publicBefore,version:4,turn:'b',history:[{id:'a',cards:[]}]},{id:'a'},publicBefore).reaction,'pass');
const publicAfter={...publicBefore,version:4,turn:'b',history:[{id:'a',cards:[0]}],finishOrder:['a']};
assert.equal(table.avatarMotion(publicAfter,{id:'a'},publicBefore).reaction,'win');
assert.equal(table.avatarMotion(publicAfter,{id:'a'},publicAfter).reaction,'');
assert.equal(table.avatarMotion(publicAfter,{id:'a'},publicAfter).pose,'spectating');
assert.equal(table.avatarMotion({...publicAfter,hand:[51]},{id:'b'},publicBefore).pose,table.avatarMotion({...publicAfter,hand:[0]},{id:'b'},publicBefore).pose);

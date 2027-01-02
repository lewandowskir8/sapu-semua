import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from './courses.mjs';
import { createMatch, takeShot, updateMatch, canShoot, standings, abandon, courseOrder, dailyKey, sampleFlight } from './match.mjs';
import { botShot } from './bots.mjs';
import { validShot, clearVisualLie } from './physics.mjs';

const seats=[{id:'h',name:'Host'},{id:'g',name:'Guest'}];
// Paddy Putt bank shot: off the right wall, around the centre block and in.
const BANK_ACE={x:0.5115424579316304,y:-0.7945749264438603};
test('simultaneous shots, duplicate/stale rejection, no waiting during flight, auto next in three seconds',t=>{
 // These known hole-in-one shots require the first authored hole.
 t.mock.method(Math,'random',()=>0);
 const m=createMatch(seats,{mode:'quick',cap:8,timer:15},1000,'m');
 assert.ok(takeShot(m,'h',BANK_ACE,0,1,1100));assert.ok(takeShot(m,'g',BANK_ACE,0,1,1200));
 assert.equal(takeShot(m,'h',BANK_ACE,0,1,1100),false);
 assert.equal(takeShot(m,'h',{x:5,y:1},0,2,1100),false);
 assert.equal(canShoot(m,'h',1200),false);
 const f=m.players[0].flight;assert.ok(Number.isFinite(sampleFlight(f,1400).x));
 const end=Math.max(...m.players.map(p=>p.flight.to));updateMatch(m,end);
 assert.equal(m.phase,'summary');assert.deepEqual(m.players.map(p=>p.scores),[[1],[1]]);
 updateMatch(m,end+2999);assert.equal(m.index,0);updateMatch(m,end+3000);
 assert.equal(m.index,1);assert.equal(m.phase,'play');assert.equal(takeShot(m,'g',BANK_ACE,0,1,end+3100),false);
});
test('office uses one turn, timeout is paused during ball flight, next player receives full timer',()=>{
 const m=createMatch(seats,{mode:'office',timer:15},0,'office');
 assert.equal(canShoot(m,'g',0),false);assert.ok(takeShot(m,'h',{x:.01,y:-.25},0,1,14900));
 assert.equal(m.players[0].deadline,null);updateMatch(m,15001);
 updateMatch(m,m.players[0].flight?.to??15500);
 assert.equal(m.turn,1);assert.ok(canShoot(m,'g',15500));assert.ok(m.players[1].deadline>15000);
});
test('stroke cap and leave do not strand round',t=>{
 // These known hole-in-one shots require the first authored hole.
 t.mock.method(Math,'random',()=>0);
 let m=createMatch(seats,{mode:'quick',cap:8,timer:15},0);
 for(let n=1;n<=8;n++)updateMatch(m,n*15000);
 assert.equal(m.phase,'summary');assert.equal(m.players[0].scores[0],8);
 m=createMatch(seats,{mode:'quick'},0);abandon(m,'g',0);takeShot(m,'h',BANK_ACE,0,1,100);
 updateMatch(m,m.players[0].flight.to);assert.equal(m.phase,'summary');assert.deepEqual(m.players.map(p=>p.scores[0]),[1,10]);
});
test('race awards sooner finish more points and common daily course selection',t=>{
 // These known hole-in-one shots require the first authored hole.
 t.mock.method(Math,'random',()=>0);
 const m=createMatch(seats,{mode:'race'},1000);
 takeShot(m,'h',BANK_ACE,0,1,1100);takeShot(m,'g',BANK_ACE,0,1,2100);
 updateMatch(m,6000);assert.deepEqual(m.players.map(p=>p.points),[2,1]);assert.equal(standings(m)[0].id,'h');
 m.players[0].points=1;m.players[0].scores=[2];m.players[1].scores=[1];assert.equal(standings(m)[0].id,'g');assert.equal(standings(m)[1].rank,2);
 assert.equal(dailyKey(Date.parse('2026-12-30T16:05:00Z')),'2026-12-31');
 assert.deepEqual(courseOrder('daily',Date.parse('2026-12-30T16:05:00Z')),courseOrder('daily',Date.parse('2026-12-31T05:00:00Z')));
});
test('all 18 courses represented and legal bot shots',()=>{
 assert.equal(new Set(courseOrder('full')).size,18);
 for(const [i,c] of COURSES.entries()){
  const m=createMatch([{id:'h',name:'Bot'}],{mode:'practice',practice:i},1000);
  for(const d of ['easy','normal','hard'])assert.ok(validShot(botShot(m.players[0],c,0,d)));
 }
});
test('host rejects unknown seat, malformed shot, replay, and ended game',()=>{
 const m=createMatch(seats,{mode:'quick'},1000);
 assert.equal(takeShot(m,'intruder',BANK_ACE,0,1,1000),false);
 assert.equal(takeShot(m,'h',{x:NaN,y:0},0,1,1000),false);
 assert.equal(takeShot(m,'h',BANK_ACE,0,2,1000),false);
 assert.ok(takeShot(m,'h',BANK_ACE,0,1,1000));
 assert.equal(takeShot(m,'h',BANK_ACE,0,1,1100),false);
});
test('chaos transfers momentum to another ball and advances once all flights stop',t=>{
 t.mock.method(Math,'random',()=>0);
 const m=createMatch(seats,{mode:'chaos',timer:30},1000);
 const a=m.players[0],b=m.players[1];a.ball.x=b.ball.x=180;a.ball.y=405;b.ball.y=374;
 assert.equal(canShoot(m,'g',1000),false);
 assert.ok(takeShot(m,'h',{x:0,y:-.55},0,1,1000));
 assert.ok(b.flight,'opponent was knocked');
 assert.ok(b.flight.result.y<374);assert.equal(b.strokes,0);
 assert.equal(canShoot(m,'g',1001),false);
 const to=a.flight.to;updateMatch(m,to);
 assert.equal(m.turn,1);assert.equal(canShoot(m,'g',to),true);
});

test('cached untimed guest packets retain receipt-time validation; no timing downgrade',async()=>{
 const {acceptRoomShot}=await import('./match.mjs');
 const m=createMatch(seats,{mode:'quick',timer:15},1000,'old');
 const packet={match:m.id,hole:0,seq:1,shot:{x:0,y:-.2}};
 assert.equal(acceptRoomShot(m,'g',packet,1100,750,true),false);
 assert.equal(acceptRoomShot(m,'g',{...packet,release:1000},1100),false);
 assert.equal(acceptRoomShot(m,'g',packet,16001),false);
 assert.equal(acceptRoomShot(m,'g',packet,1100),true);
 assert.equal(acceptRoomShot(m,'g',packet,1101),false);
});

test('Chaos line-ups of 2 to 8 players start on solid ground on all 18 holes',()=>{
  const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h,random=Math.random;
  try{
    for(let i=0;i<COURSES.length;i++)for(let n=2;n<=8;n++){
      Math.random=()=>(i+.5)/COURSES.length;
      const m=createMatch(Array.from({length:n},(_,k)=>({id:'p'+k,name:'P'+k})),{mode:'chaos'},0),c=COURSES[m.holes[0]];
      assert.equal(m.holes[0],i);
      for(const p of m.players){
        assert.ok(clearVisualLie(p.ball,c,0),c.id+' starts in a wall');
        assert.ok(![...c.voids,...c.water].some(r=>inside(p.ball,r)),`${c.id} ${n} players: starts over a hazard`);
      }
      m.players.slice(1).forEach((p,k)=>assert.ok(p.ball.x-m.players[k].ball.x>=14,c.id+' overlapping starts'));
    }
  }finally{Math.random=random;}
});

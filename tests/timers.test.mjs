import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import * as timers from '../shared/timers.mjs';
import {deal,ready,validate,act} from '../tai-ti/engine.mjs';
import {ensureTurnClock,expireTurn} from '../tai-ti/turn-clock.mjs';
import * as sapu from '../sapu/engine.mjs';
import {accept} from '../harga/core.mjs';
const require=createRequire(import.meta.url),E=require('../betul/engine.js'),bank=require('../betul/questions.js');
const clone=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(timers.timerChoices(),[0,15,30,60]);
assert.deepEqual(timers.timerChoices([10,20],false),[10,15,20,30,60]);
assert.equal(timers.deadlineAfter(30,1000,1500),32500);
assert.equal(timers.deadlineAfter(0,1000),0);
const c=timers.createClock();
assert.equal(c.sample('a',31000,1000,5000),35000);
assert.equal(c.sample('a',31000,11000,16000),35000,'Delayed resync cannot extend deadline');
assert.equal(c.sample('a',31000,21000,24500),34500);
assert.equal(c.left(34500),0);
assert.equal(c.sample('b',61000,31000,34500),64500);
assert.equal(c.sample('untimed',0,61000,64500),0);

const people=[{id:'a'},{id:'b'},{id:'c'}],s=deal(people);
assert.equal(ensureTurnClock(s,30,1000),0);
assert(!expireTurn(s,s.version,100000));
for(const p of people)ready(s,p.id);
const starter=s.turn,version=s.version;
assert.equal(ensureTurnClock(s,30,1000),31000);
assert.equal(ensureTurnClock(s,30,20000),31000);
const resumed=clone(s);
assert.equal(ensureTurnClock(resumed,60,50000),31000);
assert(!expireTurn(resumed,version,30999));
assert(expireTurn(resumed,version,31000));
assert.deepEqual(resumed.history.at(-1),{id:starter,cards:[0]});
assert(!expireTurn(resumed,version,100000));
assert.equal(ensureTurnClock(resumed,15,31000),46000);
const passer=resumed.turn;
assert.equal(validate(resumed,passer,[]),'');
assert(expireTurn(resumed,resumed.version,46000));
assert.deepEqual(resumed.history.at(-1),{id:passer,cards:[]});
ensureTurnClock(resumed,15,46000);
assert(expireTurn(resumed,resumed.version,61000));
assert.equal(resumed.table.length,0);
const freeLead=resumed.turn,lowest=Math.min(...resumed.hands[freeLead]);
ensureTurnClock(resumed,15,61000);
assert(expireTurn(resumed,resumed.version,76000));
assert.deepEqual(resumed.history.at(-1),{id:freeLead,cards:[lowest]});
const bot=resumed.players.find(p=>p.id===resumed.turn);
bot.bot=true;ensureTurnClock(resumed,15,76000);
assert(!expireTurn(resumed,resumed.version,200000),'Human expiry never plays a bot');
bot.bot=false;assert.equal(act(resumed,resumed.turn,[]),'');
assert.equal(ensureTurnClock(resumed,0,200000),0);
assert(!expireTurn(resumed,resumed.version,1000000));

// Exercise actual Sapu host methods without a DOM, with the real engine.
let now=1000,token=0,saved;
const source=fs.readFileSync(new URL('../sapu/game.mjs',import.meta.url),'utf8');
const net=vm.runInNewContext(source.slice(source.indexOf('const NET={'),source.indexOf('const addBot='))+'\nNET',{
 ...sapu,TIMES:[0,15,30,60],window:{JK_FAST:true},store:{get(){},set(_,v){saved=clone(v)},del(){}},
 limiter:()=>()=>true,Date:{now:()=>now},rid:()=>String(++token),clearTimeout(){},setTimeout(){},
 calm:{matches:true}
});
net.G=sapu.newGame([{id:'p0',name:'A'},{id:'p1',name:'B'}],{k:'stars',n:8,ev:false});
net.limit=30000;net.nextClock(1500);net.push=()=>net.save();net.give=()=>{};let moveId=net.moveId;
assert.equal(net.due,32500);now=32499;assert(!net.expire(moveId));
net.save();Object.assign(net,clone(saved));assert.equal(net.due,32500);
now=50000;assert(net.expire(moveId),'Slept or reloaded host must not restart overdue timer');
assert.notEqual(net.moveId,moveId);assert(!net.expire(moveId));
const snapshot=clone(net.G);net.apply(sapu.cur(net.G).id,{t:'end'},moveId);assert.deepEqual(clone(net.G),snapshot);
now=net.due;for(const p of net.G.players)p.off=true;assert(!net.expire(net.moveId));
for(const p of net.G.players)p.off=false;assert(net.expire(net.moveId),'Reconnect does not grant extra time');

// Exercise the actual Sus phase/advance functions with a fake host clock.
const sus=fs.readFileSync(new URL('../sus-v7-analytics.js',import.meta.url),'utf8');
const advance=vm.runInNewContext(sus.slice(sus.indexOf('function phase('),sus.indexOf('function finishVote('))+'\nadvance',{
 timers,Date:{now:()=>now},clean:x=>String(x??''),oneWord:x=>/^\w+$/.test(x)
});
now=30000;
const clue={phase:'clues',step:1,pos:0,players:[{}, {}, {}],out:[],order:[0,1,2],options:{seconds:30,online:true},until:30000,log:[]};
assert(!advance(clue,0,{step:1,kind:'clue',text:'food'}));
assert(advance(clue,0,{step:1,kind:'clue',skip:true},true));
assert.equal(clue.until,60000);assert(!advance(clue,0,{step:1,kind:'clue',skip:true},true));
now=59999;assert(advance(clue,1,{step:2,kind:'clue',text:'rice'}));

const quiz=E.create('host','Host',4,true);
assert(E.start(quiz,'host',{...E.defaults,count:10,seconds:60},bank,1000));
assert.equal(quiz.deadline-quiz.started,60000);
const q=quiz.sequence[quiz.round];
assert(!E.answer(quiz,'host',{match:quiz.match,round:quiz.round,option:q.correctId},quiz.deadline));
assert(E.advance(quiz,quiz.deadline));
assert(!E.answer(quiz,'host',{match:quiz.match,round:quiz.round,option:q.correctId},quiz.deadline));
const harga={phase:'play',match:'m',num:1,until:61000,players:[{id:'a',guess:null}]};
const guess={match:'m',num:1,value:100};
assert(!accept(harga,'a',guess,61000));assert(accept(harga,'a',guess,60999));assert(!accept(harga,'a',guess,60999));
console.log('PASS shared timers, Tai Ti legal expiry/reload/bots, Sapu expiry/reconnect/stale moves, Sus late clues, quiz and price deadlines');

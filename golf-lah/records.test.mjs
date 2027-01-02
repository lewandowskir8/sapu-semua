import test from 'node:test';
import assert from 'node:assert/strict';
import {readRecords,recordResult,unlocked} from './records.mjs';
import {createMatch,takeShot,updateMatch} from './match.mjs';
import {COURSES} from './courses.mjs';
test('personal records count actual holes and do not double count after reload',()=>{
 const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
 try{
  const r=readRecords(),m=createMatch([{id:'p',name:'Player'}],{mode:'practice',practice:0},0,'unique');
  takeShot(m,'p',{x:0.09504483418766632,y:-0.8497008176377372},0,1,100);updateMatch(m,m.players[0].flight.to);updateMatch(m,m.nextAt);
  assert.ok(recordResult(r,m,'p',COURSES.map(c=>c.id)));assert.equal(r.best['paddy-putt'],1);assert.equal(r.aces,1);
  assert.ok(unlocked(r).star);assert.equal(recordResult(readRecords(),m,'p',COURSES.map(c=>c.id)),false);
 }finally{delete globalThis.localStorage;}
});

test('legacy records retain lifetime statistics and archive course bests separately',()=>{
 const legacy={rounds:8,aces:3,wins:2,best:{'paddy-putt':1},daily:{'2027-01-01':5},seen:['old']};
 globalThis.localStorage={getItem:()=>JSON.stringify(legacy)};
 try{const r=readRecords();assert.equal(r.rounds,8);assert.equal(r.aces,3);assert.deepEqual(r.best,{});assert.deepEqual(r.daily,{});assert.deepEqual(r.previousCourses[1].best,legacy.best);assert.ok(unlocked(r).star);}
 finally{delete globalThis.localStorage;}
});

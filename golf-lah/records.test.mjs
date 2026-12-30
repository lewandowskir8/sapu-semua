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

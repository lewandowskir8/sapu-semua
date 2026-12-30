import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window={};
const {openRoom,parseCode}=await import('./rooms.mjs');
test('four-letter room codes and local transport directed messages',async()=>{
 assert.equal(parseCode('abcd'),'ABCD');assert.equal(parseCode('1ABC'),'');
 const seen=[];const host=await openRoom(true,'','host',(from,msg)=>seen.push([from,msg]),true);
 let guest,reply;
 try{
   guest=await openRoom(false,host.code,'guest',(from,msg)=>reply=[from,msg],true);
   assert.match(host.code,/^[A-Z]{4}$/);
   await guest.send('host',{type:'hello'});
   await new Promise(r=>setTimeout(r,25));assert.deepEqual(seen,[['guest',{type:'hello'}]]);
   await host.send('guest',{type:'snapshot'});
   await new Promise(r=>setTimeout(r,25));assert.deepEqual(reply,['host',{type:'snapshot'}]);
 }finally{guest?.close();host.close();}
});

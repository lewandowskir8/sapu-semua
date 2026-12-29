import assert from 'node:assert/strict';
import {channel,cleanChat,chatTime,QUICK} from '../shared/chat.mjs';

assert.equal(cleanChat('  A\u202eB  '),'A B');
assert.equal(cleanChat('a'.repeat(150)).length,140);
assert.equal(chatTime(undefined),'');
for(const reaction of ['Aiyo!','GG weh','Sabar lah','Nasib je tu'])assert(QUICK.includes(reaction));

function room(){
 const players=[{id:'owner',name:'Host',ava:4},{id:'p',name:'Guest',ava:6,hand:['secret']},{seat:'q',name:'Friend',ava:8}];
 const queue=[],messages={},errors=[],clients={};
 let history=[],enabled=true;
 function connect(id){
  clients[id]=channel({host:id==='owner',self:id,players:()=>players,history,enabled:()=>enabled,
   link:{send(to,m){queue.push([id,to==='host'?'owner':to,structuredClone(m)])}},
   save(rows){history=structuredClone(rows)},
   update(rows,error){messages[id]=rows;if(error)errors.push(error)}
  });
 }
 const flush=()=>{while(queue.length){
  const [from,to,m]=queue.shift();
  assert(!JSON.stringify(m).includes('secret'));
  clients[to].receive(from==='owner'?'host':from,m);
 }};
 const heartbeat=id=>{clients.owner.receive(id,{chatSince:clients[id].cursor()});flush()};
 connect('owner');connect('p');connect('q');heartbeat('p');heartbeat('q');
 return {players,queue,messages,errors,clients,connect,flush,heartbeat,enable:v=>enabled=v};
}
const a=room(),b=room();
assert(a.clients.p.send('Aiyo!'));
a.queue.push(structuredClone(a.queue[0]));
a.flush();
for(const id of ['owner','p','q']){
 const rows=a.messages[id];
 assert.equal(rows.length,1);
 assert.equal(rows[0].name,'Guest');assert.equal(rows[0].ava,6);
 assert.equal(rows[0].mine,id==='p');assert(chatTime(rows[0].at));
 assert.equal(b.messages[id].length,0);
}
a.clients.owner.receive('stranger',{llChat:{i:crypto.randomUUID(),x:'fake'}});
a.clients.p.receive('q',{llChat:{rev:2,list:[{x:'fake',n:2}]}});
assert.equal(a.messages.owner.length,1);assert.equal(a.messages.p.length,1);
a.clients.owner.send('second');a.clients.owner.send('third');
a.queue.reverse();a.flush();a.heartbeat('p');
assert.deepEqual(a.messages.p.map(m=>m.x),['Aiyo!','second','third']);
a.clients.q.send('retry');a.queue.length=0;a.heartbeat('q');
assert.equal(a.messages.owner.at(-1).x,'retry');
a.connect('owner');a.connect('p');a.heartbeat('p');a.heartbeat('q');
assert.deepEqual(a.messages.p.map(m=>m.x),['Aiyo!','second','third','retry']);
a.enable(false);a.clients.p.send('restricted');a.flush();
assert.equal(a.messages.owner.length,4);
a.enable(true);
a.players.pop();a.clients.q.send('removed');a.flush();
assert.equal(a.messages.owner.length,4);
for(let i=0;i<9;i++){b.clients.p.send(String(i));b.flush()}
assert.equal(b.messages.owner.length,8);assert.equal(b.errors.length,1);
assert.equal(a.messages.owner.length,4);
console.log('PASS room isolation, sender attribution, timestamps, duplicates, reordered packets, retry, refresh, permissions and spam limits');

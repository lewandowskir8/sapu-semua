// Actual encrypted relay transport over an in-memory MQTT broker.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const {EventEmitter}=require('node:events');

const source=fs.readFileSync(require('node:path').join(__dirname,'../shared/network.mjs'),'utf8').replace(/^export .*$/m,'');
const clients=new Set();
const mqtt={
 connect(){
  const client=new EventEmitter();
  client.connected=true;
  client.subscribe=(topic,_options,done)=>{client.topic=topic;done()};
  client.publish=(topic,bytes)=>{
   // QoS can redeliver a packet; the relay should process it once.
   for(const peer of clients)if(peer.topic===topic&&peer.connected){
    peer.emit('message',topic,bytes);
    peer.emit('message',topic,bytes);
   }
  };
  client.end=()=>{client.connected=false;clients.delete(client)};
  clients.add(client);
  setImmediate(()=>client.emit('connect'));
  return client;
 }
};
const context={
 window:{SS_RELAYS:['mock'],SS_BACKUP:[],mqtt},mqtt,
 document:{createElement(){return {remove(){}}},head:{append(script){script.onerror()}}},
 crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,console,setTimeout,clearTimeout
};
const {relay,wait,hostRoom,roomCode,newCode}=vm.runInNewContext(source+'\n;({relay,wait,hostRoom,roomCode,newCode})',context);
(async()=>{
 assert.equal(await wait(Promise.resolve('ok'),100,'timeout'),'ok');
 await assert.rejects(wait(new Promise(()=>{}),5,'timeout'),/timeout/);
 let received=[];
 const host=await relay('test','host',(from,msg)=>received.push([from,msg]));
 const guest=await relay('test','guest',()=>{});
 await wait(Promise.all([host.ready,guest.ready]),1000,'mock readiness');
 await guest.send('host',{type:'hello'});
 await new Promise(resolve=>setTimeout(resolve,30));
 assert.equal(received.length,1);
 assert.equal(received[0][0],'guest');
 assert.equal(received[0][1].type,'hello');
 host.close();guest.close();
 assert.equal(clients.size,0);
 for(let i=0;i<500;i++)assert.match(newCode(),/^[A-Z]{4}$/);
 const games=[
  ['sapu','','h','ABCDE'],['betul','betul1-','host','ABCDEF'],
  ['sus','sus1-','host','ABCDEF'],['harga','harga-','host','AF1234'],
  ['tai','tai-ti-v2/','host','A2BCDE']
 ];
 const rooms=await Promise.all(games.map(async([game,prefix,seat,legacy])=>{
  for(const bad of ['','ABC','A1BC','AB-C','A BC','AßC','ABCDEF!'])assert.equal(roomCode(bad,game),'');
  const invite=new URL(prefix==='harga-'||game==='tai'?'https://example.org/?room=ioaz':'https://example.org/#ioaz');
  const code=roomCode(invite.searchParams.get('room')||invite.hash.slice(1),game);
  assert.equal(code,'IOAZ');
  assert.equal(roomCode(legacy.toLowerCase(),game),legacy);
  const messages=[];
  const server=await hostRoom(prefix,seat,(_,m)=>messages.push(m.game),'',relay,()=>code);
  const client=await relay(prefix+code,'guest',()=>{});
  await client.ready;
  await client.send(seat,{game});
  return {server,client,messages,game};
 }));
 const candidates=['IOAZ','NEXT'];
 const replacement=await hostRoom('','h',()=>{},'',relay,()=>candidates.shift());
 assert.equal(replacement.code,'NEXT');
 replacement.close();
 for(const {server,client,messages,game} of rooms){
  assert.deepEqual(messages,[game]);
  server.close();client.close();
 }
 const race=await Promise.all(['AAAA','BBBB'].map(next=>{
  const choices=['RACE',next];
  return hostRoom('sus1-','host',()=>{},'',relay,()=>choices.shift());
 }));
 assert.equal(race.filter(r=>r.code==='RACE').length,1);
 assert.equal(new Set(race.map(r=>r.code)).size,2);
 race.forEach(r=>r.close());
 assert.equal(clients.size,0);
 console.log('PASS five game namespaces, lowercase invites, legacy codes, invalid input, active and simultaneous collisions');
 console.log('PASS shared relay encryption, duplicate delivery, readiness, timeout and close');
})().catch(error=>{console.error(error);process.exitCode=1});

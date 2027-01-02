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
   wire.push([topic,bytes]);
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
const wire=[];
const store=new Map();
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
const context={
 btoa,atob,localStorage,
 window:{SS_RELAYS:['mock'],SS_BACKUP:[],mqtt},mqtt,
 document:{createElement(){return {remove(){}}},head:{append(script){script.onerror()}}},
 crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,console,setTimeout,clearTimeout
};
const {relay,wait,hostRoom,roomCode,newCode}=vm.runInNewContext(source+'\n;({relay,wait,hostRoom,roomCode,newCode})',context);
const pause=()=>new Promise(resolve=>setTimeout(resolve,60));
// The attacker knows the room code, both seat ids and the whole transport, but not another seat's private key.
async function security(){
 const code='golf/EVIL',heard=[],secrets=[],stolen=[],topicOf=seat=>[...clients].find(c=>c.seat===seat).topic;
 const join=async(seat,f)=>{const before=new Set(clients),r=await relay(code,seat,f);await r.ready;for(const c of clients)if(!before.has(c))c.seat=seat;return r};
 let host=await join('host',(f,m)=>heard.push([f,m]));
 const victim=await join('victim',(f,m)=>secrets.push([f,m]));
 await victim.send('host',{hello:1});await pause();
 await host.send('victim',{hand:'ROYAL'});await pause();
 assert.deepEqual(JSON.parse(JSON.stringify([heard,secrets])),[[['victim',{hello:1}]],[['host',{hand:'ROYAL'}]]]);
 // Everything on the wire, opened with the room key everyone has.
 const enc=new TextEncoder(),key=await webcrypto.subtle.importKey('raw',await webcrypto.subtle.digest('SHA-256',enc.encode('key:'+code)),'AES-GCM',false,['encrypt','decrypt']);
 for(const [,b] of wire){const t=new TextDecoder().decode(await webcrypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12)));stolen.push(t)}
 assert(stolen.length>=4&&stolen.every(t=>!t.includes('ROYAL')&&!t.includes('hello')));
 const recorded=wire.filter(([t])=>t===topicOf('host')).at(-1);
 // A different device claims the victim's seat, then the host's seat.
 const mine=store.get('ll-room-keys');store.clear();
 const fakeVictim=await join('victim',()=>{});await fakeVictim.send('host',{type:'leave'});await pause();await fakeVictim.send('host',{type:'leave'});await pause();
 const fakeHost=await join('host',()=>{});await fakeHost.send('victim',{hand:'FAKE'});await pause();await fakeHost.send('victim',{hand:'FAKE'});await pause();
 assert.equal(heard.length,1);assert.equal(secrets.length,1);
 // Unsealed packets in either name are ignored.
 const raw=async(to,packet)=>{const iv=webcrypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await webcrypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(packet)))),b=new Uint8Array(12+x.length);b.set(iv);b.set(x,12);for(const c of [...clients])if(c.topic===to)c.emit('message',to,b)};
 await raw(topicOf('host'),{f:'victim',i:'x1',m:{type:'leave'}});
 await raw(topicOf('victim'),{f:'host',i:'x2',m:{hand:'FAKE'}});
 await raw(topicOf('host'),{f:'host',i:'x3',m:{type:'leave',claimRoom:5}});await pause();
 assert.equal(heard.length,1);assert.equal(secrets.length,1);
 fakeVictim.close();fakeHost.close();
 // A replayed recording is ignored; a refreshed host keeps trusting the same players and nobody else.
 for(const c of [...clients])if(c.seat==='host')c.emit('message',...recorded);await pause();assert.equal(heard.length,1);
 store.set('ll-room-keys',mine);host.close();
 host=await join('host',(f,m)=>heard.push([f,m]));
 store.clear();const again=await join('victim',()=>{});await again.send('host',{type:'leave'});await pause();assert.equal(heard.length,1);again.close();
 await victim.send('host',{back:1});await pause();assert.equal(heard.length,2);
 host.close();victim.close();store.clear();wire.length=0;
 console.log('PASS private hands, forged players, forged hosts, unsealed packets, replay and host refresh');
}
(async()=>{
 assert.equal(await wait(Promise.resolve('ok'),100,'timeout'),'ok');
 await assert.rejects(wait(new Promise(()=>{}),5,'timeout'),/timeout/);
 await security();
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
  await pause();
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

// Actual encrypted relay transport over an in-memory MQTT broker.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const {EventEmitter}=require('node:events');

const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const start=html.indexOf('const RELAYS='),end=html.indexOf('const NORELAY=',start);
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
const {relay,wait}=vm.runInNewContext(html.slice(start,end)+'\n;({relay,wait})',context);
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
 console.log('PASS shared relay encryption, duplicate delivery, readiness, timeout and close');
})().catch(error=>{console.error(error);process.exitCode=1});

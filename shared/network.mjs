// ===== Networking: the host's browser runs the game. Messages travel through public relay servers,
// so no direct connection between players is needed. They are encrypted with a key made from the room code, then sealed again for the one player they are meant for. =====
const RELAYS=window.SS_RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
// backup route on port 443, the port every website uses, for Wi-Fi that blocks the relays above
const BACKUP=window.SS_BACKUP||['wss://nos.lol','wss://relay.primal.net','wss://nostr.mom'],KIND=25050; // a kind relays pass on but do not store
function lib(ok,src){
 if(ok())return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const fail=()=>{
   clearTimeout(timer);script.onload=script.onerror=null;script.remove();
   reject(new Error('Could not load the online library. Check your connection.'));
  };
  const timer=setTimeout(fail,15000);
  script.src='https://cdn.jsdelivr.net/npm/'+src;
  script.onload=()=>{clearTimeout(timer);if(ok())resolve();else fail()};
  script.onerror=fail;
  document.head.append(script);
 });
}
const rid=()=>Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,6);
// Each seat owns a key pair. Messages are sealed between one player and the host, so another player
// who knows the room code can neither read them nor send them in someone else's name.
const KEYS='ll-room-keys',B64={to:b=>{let t='';for(const x of new Uint8Array(b))t+=String.fromCharCode(x);return btoa(t)},from:t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0))},EC={name:'ECDH',namedCurve:'P-256'};
const keyring=()=>{try{const all=JSON.parse(localStorage.getItem(KEYS));return all&&typeof all==='object'?all:{}}catch{return{}}};
async function identity(name){
 let saved=keyring()[name],pair;
 try{if(saved)pair={privateKey:await crypto.subtle.importKey('jwk',saved.key,EC,true,['deriveKey']),pub:saved.pub}}catch{}
 if(!pair){
  const made=await crypto.subtle.generateKey(EC,true,['deriveKey']);
  pair={privateKey:made.privateKey,pub:B64.to(await crypto.subtle.exportKey('raw',made.publicKey))};
  saved={key:await crypto.subtle.exportKey('jwk',made.privateKey),pub:pair.pub,peers:{}};
 }
 // The first key heard from a seat is the only one accepted for it, including after a refresh.
 const peers=new Map(Object.entries(saved.peers||{}));
 const save=()=>{try{
  const all=keyring();all[name]={...saved,peers:Object.fromEntries(peers),at:Date.now()};
  const keep=Object.entries(all).sort((x,y)=>y[1].at-x[1].at).slice(0,12);
  localStorage.setItem(KEYS,JSON.stringify(Object.fromEntries(keep)));
 }catch{}};
 save();
 return{...pair,peers,pin(id,pub){if(peers.has(id))return peers.get(id)===pub;if(peers.size>=600)return false;peers.set(id,pub);save();return true}};
}
async function relay(code,mine,onmsg){
 const T=new TextEncoder(),hash=t=>crypto.subtle.digest('SHA-256',T.encode(t+code)),top='sapusemua3/'+[...new Uint8Array(await hash('room:'))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('')+'/';
 const key=await crypto.subtle.importKey('raw',await hash('key:'),'AES-GCM',false,['encrypt','decrypt']);
 const self=await identity(top+mine),shared=new Map(),heard=new Map(),waiting=new Map(),asked=new Map();
 const seenIds=new Set(),route=new Map(),chan={};
 let out=Promise.resolve(),inn=Promise.resolve(),up,dead=false,stamp=0;
 const ready=new Promise(resolve=>up=resolve);
 const secret=async pub=>{
  if(shared.has(pub))return shared.get(pub);
  const other=await crypto.subtle.importKey('raw',B64.from(pub),EC,false,[]);
  return crypto.subtle.deriveKey({name:'ECDH',public:other},self.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 };
 const lock=async(k,value,about)=>{
  const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:T.encode(about)},k,T.encode(JSON.stringify(value)))),b=new Uint8Array(12+x.length);
  b.set(iv);b.set(x,12);return b;
 };
 const open=async(k,bytes,about)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:T.encode(about)},k,bytes.slice(12))));
 const about=(from,to,id)=>JSON.stringify([from,to,id]);
 const once=(set,id)=>{if(set.has(id))return false;set.add(id);if(set.size>600)set.delete(set.values().next().value);return true};
 const post=async(to,packet)=>{
  const b=await lock(key,packet,'');if(dead)return;
  const r=route.get(to),good=r&&Date.now()-r.at<13000&&chan[r.via].up(); // reply the way they were last heard; if unsure, use every route
  for(const c of good?[chan[r.via]]:Object.values(chan))if(c.up())c.pub(to,b);
 };
 const seal=async(to,pub,body)=>{
  const i=rid();stamp=Math.max(stamp+1,Date.now());
  await post(to,{f:mine,i,k:self.pub,s:B64.to(await lock(await secret(pub),{...body,n:stamp},about(mine,to,i)))});
 };
 const greet=async to=>{const nonce=crypto.randomUUID();const list=asked.get(to)||[];list.push(nonce);asked.set(to,list.slice(-8));await post(to,{f:mine,i:rid(),k:self.pub,q:nonce})};
 const got=(via,bytes)=>{
  inn=inn.then(async()=>{
   if(dead)return;
   try{
    const packet=await open(key,bytes,'');
    if(dead||!packet||typeof packet.f!=='string'||typeof packet.i!=='string')return;
    const from=packet.f;
    if(from===mine){ // two hosts asking for the same new room code; nothing else travels unsealed
     const m=packet.m;if(!m||typeof m!=='object'||!once(seenIds,packet.i))return;
     if(typeof m.claimRoom==='string')onmsg(from,{claimRoom:m.claimRoom});
     else if(typeof m.rejectRoom==='string')onmsg(from,{rejectRoom:m.rejectRoom});
     return;
    }
    if(typeof packet.k!=='string'||packet.k.length>100)return;
    const pinned=self.peers.get(from);if(pinned&&pinned!==packet.k)return;
    if(typeof packet.q==='string'){if(once(seenIds,packet.i))await seal(from,packet.k,{a:packet.q.slice(0,40)});return}
    if(typeof packet.s!=='string')return;
    const k=await secret(packet.k),body=await open(k,B64.from(packet.s),about(from,mine,packet.i));
    if(dead||!body||typeof body.n!=='number')return;
    if(body.a!==undefined){ // proof that the other side holds the key it announced
     if(!asked.get(from)?.includes(body.a)||!self.pin(from,packet.k))return;
     asked.delete(from);shared.set(packet.k,k);
     const queued=waiting.get(from)||[];waiting.delete(from);
     for(const m of queued)await seal(from,packet.k,{m});
     return;
    }
    if(!body.m||typeof body.m!=='object'||!self.pin(from,packet.k))return;
    shared.set(packet.k,k);
    // Refuse old recordings as well as duplicate deliveries.
    let h=heard.get(from);if(!h)heard.set(from,h={n:0,ids:new Set()});
    if(body.n<h.n-60000||!once(h.ids,packet.i))return;
    h.n=Math.max(h.n,body.n);
    route.set(from,{via,at:Date.now()});
    onmsg(from,body.m);
   }catch(error){
    if(!['OperationError','DataError','InvalidCharacterError','SyntaxError'].includes(error.name))console.error(error);
   }
  });
 };
 const viaMqtt=async()=>{await lib(()=>window.mqtt,'mqtt@5.10.1/dist/mqtt.min.js');if(dead)return;
  const cs=RELAYS.map(u=>{const c=mqtt.connect(u,{clientId:'ss'+rid(),reconnectPeriod:3000,connectTimeout:10000,keepalive:30});
   c.on('connect',()=>c.subscribe(top+mine,{qos:1},e=>{if(!e)up()}));c.on('error',()=>{});c.on('message',(_,b)=>got('m',new Uint8Array(b)));return c});
  chan.m={up:()=>cs.some(c=>c.connected),pub(to,b){for(const c of cs)if(c.connected)c.publish(top+to,mqtt.Buffer?mqtt.Buffer.from(b):b,{qos:1})},close(){cs.forEach(c=>c.end(true))}}};
 const viaBackup=async()=>{await lib(()=>window.NostrTools,'nostr-tools@2.10.4/lib/nostr.bundle.js');if(dead)return;const sk=NostrTools.generateSecretKey(),ws=new Map();
  const open=u=>{if(dead)return;const w=new WebSocket(u);ws.set(u,w);const ask=()=>{if(w.readyState==1)w.send(JSON.stringify(['REQ','s',{kinds:[KIND],'#t':[top+mine]}]))};
   w.onopen=ask;w.onclose=()=>setTimeout(()=>open(u),4000);w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
    if(m[0]=='EOSE')up();else if(m[0]=='CLOSED')setTimeout(ask,3000);else if(m[0]=='EVENT'&&m[2])try{got('b',Uint8Array.from(atob(m[2].content),c=>c.charCodeAt(0)))}catch{}}};
  BACKUP.forEach(open);
  chan.b={up:()=>[...ws.values()].some(w=>w.readyState==1),pub(to,b){let t='';for(const x of b)t+=String.fromCharCode(x);const ev=JSON.stringify(['EVENT',NostrTools.finalizeEvent({kind:KIND,created_at:Date.now()/1000|0,tags:[['t',top+to]],content:btoa(t)},sk)]);for(const w of ws.values())if(w.readyState==1)w.send(ev)},close(){ws.forEach(w=>{w.onclose=null;w.close()})}}};
 const a=viaMqtt(),b=viaBackup();a.catch(()=>{});b.catch(()=>{});await Promise.any([a,b]).catch(()=>{throw new Error('Could not load the online library. Check your connection.')});
 return{ready,send(to,m){out=out.then(async()=>{
   if(dead)return;
   if(to===mine)return post(to,{f:mine,i:rid(),m});
   const pub=self.peers.get(to);if(pub)return seal(to,pub,{m});
   waiting.set(to,[...(waiting.get(to)||[]),m].slice(-8));
   return greet(to);
  }).catch(console.error);return out},
  close(){dead=true;Object.values(chan).forEach(c=>c.close())}};
}
function wait(promise,ms,message){
 let timer;
 const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms)});
 return Promise.race([promise,timeout]).finally(()=>clearTimeout(timer));
}

// New rooms use A-Z. Keep the original join formats for existing links and saved seats.
const legacyCodes={sapu:/^[A-Z]{5}$/,sus:/^[A-Z]{6}$/,betul:/^[A-Z]{6}$/,harga:/^[A-F0-9]{6}$/,tai:/^[A-HJ-NP-Z2-9]{6}$/};
function roomCode(raw,game){
 const code=String(raw??'').trim().replace(/[a-z]/g,c=>c.toUpperCase());
 return /^[A-Z]{4}$/.test(code)||legacyCodes[game]?.test(code)?code:'';
}
function newCode(){
 let code='';
 while(code.length<4){
  const n=crypto.getRandomValues(new Uint8Array(1))[0];
  if(n<234)code+=String.fromCharCode(65+n%26);
 }
 return code;
}

// Probe the actual game host topic before showing an invite. Existing hosts
// win, simultaneous candidates break ties by token. Requires a shared route.
async function hostRoom(prefix,seat,receive,resume='',open=relay,generate=newCode){
 for(let attempt=0;attempt<5;attempt++){
  const code=resume||generate(),token=crypto.randomUUID();
  let active=!!resume,lost=false,pipe;
  pipe=await open(prefix+code,seat,(from,msg)=>{
   if(from!==seat){if(active)receive(from,msg);return}
   if(!active&&msg.rejectRoom===token)lost=true;
   const other=msg.claimRoom;
   if(typeof other!=='string'||other===token||lost)return;
   if(active||token<other)pipe.send(seat,{rejectRoom:other});
   else lost=true;
  });
  if(resume)return Object.assign(pipe,{code});
  try{
   await wait(pipe.ready,15000,'Relay unavailable. Try again.');
   for(let i=0;i<3&&!lost;i++){
    await pipe.send(seat,{claimRoom:token});
    await new Promise(resolve=>setTimeout(resolve,400));
   }
   if(!lost){active=true;return Object.assign(pipe,{code})}
  }finally{if(!active)pipe.close()}
 }
 throw new Error('Room codes busy. Please try again.');
}

export {relay, wait, rid, roomCode, hostRoom}

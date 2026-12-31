// Run the real UI's connection lifecycle with controlled transport readiness.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import * as timers from '../shared/timers.mjs'
import * as roomsUI from '../shared/rooms-ui.mjs'
import * as core from '../harga/core.mjs'

const source=fs.readFileSync(new URL('../harga/game.mjs',import.meta.url),'utf8')
const storage=new Map(),transports=[],intervals=[]
let time=1000
const warning={textContent:'',insertAdjacentHTML(){}}
const field={value:'Kir',addEventListener(){}}
const root={innerHTML:'',querySelector(selector){return selector==='#hbwarn'?warning:selector==='#hbname'?field:null}}
const relay=async (_namespace,_seat,receive)=>{
 let ready,fail
 const transport={
  receive,ready:new Promise((resolve,reject)=>{ready=resolve;fail=reject}),
  sent:[],closed:false,close(){this.closed=true},
  send(to,packet){assert(!this.closed);this.sent.push({to,packet})}
 }
 transport.resolve=ready;transport.reject=fail
 transports.push(transport)
 return transport
}
const context={
 ...core,URLSearchParams,Date:{now:()=>time},
 crypto:{randomUUID:()=> 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'},
 location:{origin:'https://test.invalid',pathname:'/',search:''},history:{replaceState(){}},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 fetch:async()=>({ok:true,json:async()=>({products:[]})}),
 document:{querySelector:()=>root},
 window:{hargaHub:{roomsUI,timers,sound:{cue(){},countdown:()=>()=>{}},roomChat:()=>({destroy(){},receive(){},cursor(){return 0},mount(){}}),relay,roomCode:()=>"",wait:p=>p,build:1,esc:String,ava:()=>'',me:{name:'Kir'},profileMarkup:()=>'<input id="hbname">',bindLobbyProfile(){},saveProfile(){}},addEventListener(){},scrollTo(){}},
 setInterval:fn=>intervals.push(fn)
}
await vm.runInNewContext('(async()=>{'+source.replace(/^import .*\n/,'')+'\nglobalThis.game={connect,leave,setCode(value){code=value}}})()',context)
const game=context.game
const flush=()=>new Promise(resolve=>setImmediate(resolve))

game.setCode('ABCDEF')
const cancelled=game.connect()
await flush()
assert.equal(transports[0].sent.length,0,'No hello before readiness')
game.leave()
assert(transports[0].closed,'Cancel closes the opening transport')
transports[0].resolve();await cancelled
assert.equal(transports[0].sent.length,0,'Late readiness cannot send')

game.setCode('ABCDEF')
const failed=game.connect()
await flush()
transports[1].reject(new Error('Relay unavailable'))
await failed
assert(transports[1].closed)
assert.match(root.innerHTML,/ABCDEF/,'Retain the code after failure')
assert.match(root.innerHTML,/Relay unavailable/)

game.setCode('ABCDEF')
const joined=game.connect()
await flush()
time+=50_000;intervals[0]()
assert(!transports[2].closed,'Join deadline must start after readiness')
transports[2].resolve();await joined
assert.equal(transports[2].sent.length,1)
assert.equal(transports[2].sent[0].packet.type,'hello')
transports[0].receive('host',{error:'Stale callback'})
assert(!/Stale callback/.test(root.innerHTML))
time+=19_999;intervals[0]()
assert(!transports[2].closed)
time+=2;intervals[0]()
assert(transports[2].closed)
assert.match(root.innerHTML,/No answer from the host/)
assert.match(root.innerHTML,/ABCDEF/)
console.log('PASS Harga cancellation, failed readiness, stale callbacks, join timeout and retry code')

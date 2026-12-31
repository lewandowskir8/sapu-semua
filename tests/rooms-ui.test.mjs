import assert from 'node:assert/strict';
import {ROOM_GAMES,ROOM_TEXT,roomEntry,roomHeader,waitingRoom,lobbyStatus,inviteURL,inviteCode,sendInvite,installRoomUI} from '../shared/rooms-ui.mjs';
// The network tests exercise the real roomCode validator. Use its exact accepted formats here.
const legacy={sapu:/^[A-Z]{5}$/,sus:/^[A-Z]{6}$/,betul:/^[A-Z]{6}$/,harga:/^[A-F0-9]{6}$/,tai:/^[A-HJ-NP-Z2-9]{6}$/};
const parse=(raw,game)=>{const code=String(raw??'').trim().toUpperCase();return /^[A-Z]{4}$/.test(code)||legacy[game]?.test(code)?code:''};
for(const [game,info] of Object.entries(ROOM_GAMES)){
 const path=info.route==='query'?'':'/'+info.route;
 const current='https://example.test/sapu-semua'+(path||'/')+'?refresh=42#OLD';
 const url=inviteURL(game,'ABCD',current),u=new URL(url);
 assert(!u.searchParams.has('refresh'));
 assert.equal(inviteCode(url,game,parse,current),'ABCD',game);
 assert.equal(inviteCode(' abcd ',game,parse,current),'ABCD',game);
 assert.equal(inviteCode(url.replace('example.test','other.test'),game,parse,current),'');
 assert.equal(inviteCode('A2BC',game,parse,current),'');
 if(info.route==='query')assert.equal(u.searchParams.get('game'),game);
 const html=roomHeader(game,'ABCD',1,true);
 assert.match(html,/ROOM CODE/);assert.match(html,/Copy invite/);assert.match(html,/Share invite/);
 assert.match(html,new RegExp('1 / '+info.max+' players'));assert.match(html,/Waiting for players/);
 assert.equal(lobbyStatus(game,info.min,true),'Ready to start. Keep this tab open while hosting.');
 assert.equal(lobbyStatus(game,info.min,false),'Waiting for the host to start.');
 assert.match(waitingRoom(game,'ABCD','<button>Cancel</button>'),/Looking for the host/);
 assert.match(roomEntry(game,'code','<button>Host a room</button>','<button>Join room</button>','ABCD'),/data-room-input/);
}
assert.equal(inviteCode('https://example.test/sapu-semua/?game=betul#ABCD','sus',parse,'https://example.test/sapu-semua/?game=sus'),'');
assert.equal(inviteCode('https://example.test/sapu-semua/#ABCDE','sapu',parse,'https://example.test/sapu-semua/?game=sapu'),'ABCDE');
assert.match(inviteURL('tai','ABCD','http://localhost:8000/tai-ti/?local=1'),/local=1/);
assert(!inviteURL('tai','ABCD','https://example.test/tai-ti/?local=1').includes('local='));
assert.match(inviteURL('golf','ABCD','http://localhost:8000/golf-lah/?localRelay=1'),/localRelay=1/);
let copied,shared;
const env={location:{href:'https://example.test/sapu-semua/?game=sus'},navigator:{clipboard:{async writeText(t){copied=t}},async share(data){shared=data}}};
assert.equal(await sendInvite('sus','ABCD','copy',env),'Invite copied!');
assert.equal(copied,'https://example.test/sapu-semua/?game=sus#ABCD');
assert.equal(await sendInvite('sus','ABCD','share',env),'Invite shared.');
assert.equal(shared.url,copied);
env.navigator.share=async()=>{throw {name:'AbortError'}};
assert.equal(await sendInvite('sus','ABCD','share',env),'');
env.navigator.clipboard=undefined;
assert.equal(await sendInvite('sus','ABCD','copy',env),copied);
// The installer binds once and handles Enter without submitting any game settings.
const handlers={},doc={documentElement:{dataset:{}},addEventListener(type,fn){assert(!handlers[type]);handlers[type]=fn}};
installRoomUI(parse,doc,env);installRoomUI(parse,doc,env);
let clicked=0,prevented=0;
const button={click(){clicked++}},input={closest(){return {querySelector(){return button}}}};
handlers.keydown({key:'Enter',target:{closest(){return input}},preventDefault(){prevented++}});
assert.equal(clicked,1);assert.equal(prevented,1);
assert.equal(ROOM_TEXT.invalid,'Enter a 4-letter room code.');
console.log('PASS six game routes, legacy invites, wrong-game links, local-only flags, shared lobby states, copy/share/fallback, Enter and one-time install');

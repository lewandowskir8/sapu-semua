import {bindHeader} from './components/header.mjs?v=2027010205'
import {profileMarkup,bindLobbyProfile} from './components/profile.mjs?v=2027010205'
import * as roomsUI from './rooms-ui.mjs?v=2027010205'
import * as timers from './timers.mjs?v=2027010205'
import {sound} from './audio.mjs?v=2027010205'
import {roomChat,limiter} from './chat.mjs?v=2027010205'
import {$, esc, store, me, BUILD} from './platform.mjs?v=2027010205'
import {ava} from './illustrations.mjs?v=2027010205'
import {shuffle} from './random.mjs?v=2027010205'
import {relay, wait, roomCode, hostRoom} from './network.mjs?v=2027010205'
roomsUI.installRoomUI(roomCode);

bindHeader(document.querySelector('#lepak nav'),sound);
const launchParams=new URLSearchParams(location.search);
const susMode=launchParams.get('game')==='sus';
const hargaMode=launchParams.get('game')==='harga',betulMode=hargaMode||launchParams.get('game')==='betul';
const cardsMode=!susMode&&!betulMode&&(launchParams.get('game')==='sapu'||location.hash||launchParams.has('launch')||launchParams.has('release'));
$('lepak').hidden=!!cardsMode;
$('llHome').onclick=event=>{event.preventDefault();location.assign(location.pathname)};
const selected=susMode?'sus':hargaMode?'harga':betulMode?'betul':'';
if(selected){$('lepak').classList.add('ll-design');$('lepak').dataset.llGame=selected;}
$('refreshHub').hidden=susMode||betulMode||cardsMode;
$('refreshHub').onclick=()=>{
 const url=new URL(location.href);
 url.searchParams.set('refresh',String(Date.now()));
 location.replace(url.href);
};
if(cardsMode){
 document.title='Sapu Semua';
 $('lepak').hidden=false;$('desk').textContent='Loading Sapu Semua…';$('llHome').hidden=false;$('llTag').hidden=true;
 // Lazy-load only the selected game's markup and styles. Existing invite URLs stay unchanged.
 (async()=>{
  const response=await fetch('sapu/shell.html?v='+BUILD);
  if(!response.ok)throw new Error('Sapu shell unavailable');
  document.body.insertAdjacentHTML('beforeend',await response.text());
  $('llBack').onclick=event=>{event.preventDefault();location.assign(location.pathname)};
  bindHeader(document.querySelector('#home .ll-header'),sound);
  await new Promise((resolve,reject)=>{
   const style=document.createElement('link');style.rel='stylesheet';style.href='sapu/style.css?v='+BUILD;
   style.onload=resolve;style.onerror=reject;document.head.append(style);
  });
  await new Promise((resolve,reject)=>{const style=document.createElement('link');style.rel='stylesheet';style.href='sapu/lobby.css?v=2027010205';style.onload=resolve;style.onerror=reject;document.head.append(style)});
  $('lepak').hidden=true;await import('../sapu/game.mjs?v=2027010205');
 })().catch(error=>{
  console.error(error);if($('home'))$('home').hidden=true;$('lepak').hidden=false;
  $('desk').textContent='Could not load Sapu Semua. Refresh to try again.';
 });
}
if(susMode){
 document.title='Siapa Sus? | Lepak Lah!';
 $('llHome').hidden=false;$('llTag').hidden=true;
 $('desk').textContent='Opening case…';
 const module=document.createElement('script');
 module.src='sus/game.js?v='+BUILD;
 module.onerror=()=>{$('desk').textContent='Could not load Siapa Sus? Refresh to try again.'};
 window.lepakGame={roomsUI,sound,timers,relay,wait,roomCode,hostRoom,roomChat,limiter,esc,shuffle,ava,profileMarkup,bindLobbyProfile,profile:{me,save:()=>store.set('me',me)}};
 document.head.append(module);
}
if(hargaMode){
 document.title='Harga Berapa? | Lepak Lah!';
 $('llHome').hidden=false;$('llTag').hidden=true;$('desk').textContent='Loading prices…';
 window.hargaHub={roomsUI,sound,timers,relay,wait,roomCode,hostRoom,roomChat,limiter,esc,ava,build:BUILD,roomBuild:2027010202,me,profileMarkup,bindLobbyProfile,saveProfile:()=>store.set('me',me)};
 const style=document.createElement('link');style.rel='stylesheet';style.href='harga/style.css?v='+BUILD;document.head.append(style);
 import('../harga/game.mjs?v='+BUILD).catch(e=>{console.error(e);$('desk').textContent='Could not load prices. Refresh to retry.'});
}else if(betulMode){
 document.title='Betul Ke? | Lepak Lah!';
 $('llHome').hidden=false;$('llTag').hidden=true;
 $('desk').textContent='Loading quiz…';
 window.lepakGame={roomsUI,sound,timers,relay,wait,roomCode,hostRoom,roomChat,limiter,esc,shuffle,ava,build:BUILD,profileMarkup,bindLobbyProfile,profile:{me,save:()=>store.set('me',me)}};
 (async()=>{for(const file of ['engine','review','packs/sports','packs/world','packs/facts','packs/mixed','questions','game']){
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='betul/'+file+'.js?v='+BUILD;script.onload=resolve;script.onerror=reject;document.head.append(script)});
 }})().catch(()=>{$('desk').textContent='Could not load Betul Ke? Refresh to try again.'});
}

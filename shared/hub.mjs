import * as timers from './timers.mjs?v=2026123007'
import {sound} from './audio.mjs?v=2026123007'
import {roomChat,limiter} from './chat.mjs?v=2026123007'
import {$, esc, store, me, BUILD} from './platform.mjs?v=2026123007'
import {ava} from './illustrations.mjs?v=2026123007'
import {shuffle} from './random.mjs?v=2026123007'
import {relay, wait, roomCode, hostRoom} from './network.mjs?v=2026123007'

(()=>{
const theme=document.getElementById('theme'),root=document.documentElement,join=document.getElementById('openJoin'),row=document.getElementById('joinRow');
function paint(){const dark=root.classList.contains('night');theme.textContent=dark?'☀ Light mode':'☾ Dark mode';document.querySelector('meta[name=color-scheme]').content=dark?'dark':'light'}
sound.button(document.querySelector('#lepak nav'));sound.button(theme.parentElement);
theme.onclick=()=>{let dark=root.classList.toggle('night');paint();try{localStorage.setItem('ssTheme',dark?'dark':'light')}catch{}};paint();
join.onclick=()=>{row.hidden=!row.hidden;join.setAttribute('aria-expanded',String(!row.hidden));if(!row.hidden)document.getElementById('code').focus()};
})();

const launchParams=new URLSearchParams(location.search);
const susMode=launchParams.get('game')==='sus';
const hargaMode=launchParams.get('game')==='harga',betulMode=hargaMode||launchParams.get('game')==='betul';
const cardsMode=!susMode&&!betulMode&&(launchParams.get('game')==='sapu'||location.hash||launchParams.has('launch')||launchParams.has('release'));
$('home').hidden=true;
$('lepak').hidden=!!cardsMode;
$('llHome').onclick=$('llBack').onclick=()=>location.assign(location.pathname);
$('llMode').textContent=$('theme').textContent;
$('llMode').onclick=()=>{$('theme').click();$('llMode').textContent=$('theme').textContent};
$('refreshHub').hidden=susMode||betulMode||cardsMode;
$('refreshHub').onclick=()=>{
 const url=new URL(location.href);
 url.searchParams.set('refresh',String(Date.now()));
 location.replace(url.href);
};
if(cardsMode){
 document.title='Sapu Semua';
 import('../sapu/game.mjs?v=2026123007').catch(error=>{
  console.error(error);$('home').hidden=true;$('lepak').hidden=false;
  $('notice').textContent='Could not load Sapu Semua. Refresh to try again.';
 });
}
if(susMode){
 document.title='Siapa Sus? | Lepak Lah!';
 $('llHome').hidden=false;$('llTag').hidden=true;
 const logo=$('sleuth').outerHTML;
 $('desk').textContent='Opening case…';
 const module=document.createElement('script');
 module.src='sus-v7-analytics.js?v='+BUILD;
 module.onerror=()=>{$('desk').textContent='Could not load Siapa Sus? Refresh to try again.'};
 window.lepakGame={sound,timers,relay,wait,roomCode,hostRoom,roomChat,limiter,esc,shuffle,ava,logo,profile:{me,save:()=>store.set('me',me)}};
 document.head.append(module);
}
if(hargaMode){
 document.title='Harga Berapa? | Lepak Lah!';
 $('llHome').hidden=false;$('llTag').hidden=true;$('desk').textContent='Loading prices…';
 window.hargaHub={sound,timers,relay,wait,roomCode,hostRoom,roomChat,limiter,esc,ava,build:BUILD,roomBuild:2026122606,me};
 const style=document.createElement('link');style.rel='stylesheet';style.href='harga/style.css?v='+BUILD;document.head.append(style);
 import('../harga/game.mjs?v='+BUILD).catch(e=>{console.error(e);$('desk').textContent='Could not load prices. Refresh to retry.'});
}else if(betulMode){
 document.title='Betul Ke? | Lepak Lah!';
 $('llHome').hidden=false;$('llTag').hidden=true;
 $('desk').textContent='Loading quiz…';
 window.lepakGame={sound,timers,relay,wait,roomCode,hostRoom,roomChat,limiter,esc,shuffle,ava,build:BUILD,profile:{me,save:()=>store.set('me',me)}};
 (async()=>{for(const file of ['engine','questions','game']){
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='betul/'+file+'.js?v='+BUILD;script.onload=resolve;script.onerror=reject;document.head.append(script)});
 }})().catch(()=>{$('desk').textContent='Could not load Betul Ke? Refresh to try again.'});
}

// Reuses Sapu's original synthesized percussion and short notification effects.
const g=globalThis;
const KEY='ll-audio-v1';
const defaults={muted:false,volume:.55};
function preferences(){
 try{
  const value=JSON.parse(g.localStorage.getItem(KEY));
  if(value&&typeof value.muted==='boolean'&&Number.isFinite(value.volume))
   return {muted:value.muted,volume:Math.min(1,Math.max(0,value.volume))};
  return {...defaults,muted:!!JSON.parse(g.localStorage.getItem('jk-mute'))};
 }catch{return {...defaults}}
}
let prefs=preferences(),ac,nb,master,stuck=false,activated=false,lastWake=-Infinity;
const hidden=()=>!!g.document?.hidden;
function apply(){
 if(master)master.gain.value=prefs.muted?0:prefs.volume*.65;
}
function fresh(){
 const C=g.AudioContext||g.webkitAudioContext;
 if(!C)return false;
 ac=new C();nb=null;stuck=false;master=ac.createGain();master.connect(ac.destination);apply();
 return true;
}
function wake(){
 activated=true;
 if(prefs.muted||prefs.volume===0||hidden())return;
 try{
  if(!ac||ac.state==='closed'){if(!fresh())return}
  else if(stuck&&ac.state!=='running'){
   const old=ac;if(!fresh())return;old.close().catch(()=>{});
  }
  if(ac.state==='running'){stuck=false;return}
  if(Date.now()-lastWake<300)return;lastWake=Date.now();
  const a=ac,b=a.createBufferSource();b.buffer=a.createBuffer(1,1,a.sampleRate);b.connect(master);b.start();
  a.resume().catch(()=>{});setTimeout(()=>{if(a===ac&&!hidden())stuck=a.state!=='running'},600);
 }catch{}
}
function play(f){
 if(!activated||prefs.muted||!prefs.volume||hidden()||!ac)return;
 try{
  if(ac.state==='running')f();
  else {
   const a=ac,t=Date.now();
   a.resume().then(()=>{if(a===ac&&a.state==='running'&&!prefs.muted&&!hidden()&&Date.now()-t<250)f()}).catch(()=>{});
  }
 }catch{}
}
export const beep=(...ns)=>play(()=>ns.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(master);o.start(t);o.stop(t+.2)}));

// card sounds are made from short bursts of filtered noise: a flick, a riffle shuffle, and coins
const hush=(at,dur,freq,vol)=>{const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;if(!nb){nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 b.buffer=nb;f.type='bandpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(freq*.45,t+dur);f.Q.value=.9;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.18);g.gain.exponentialRampToValueAtTime(.0001,t+dur);b.connect(f).connect(g).connect(master);b.start(t,Math.random()*.15,dur+.02)};
export const flick=(at=0)=>at<5&&play(()=>{hush(at,.11,3200,.5);hush(at+.07,.035,1500,.35)});
export const riffle=(at=0,k=1)=>play(()=>{for(let i=0;i<22;i++)hush(at+i*.027*k,.03,2200+Math.random()*1800,.12+.2*Math.sin(i/22*3.1));hush(at+.74*k,.16,1800,.4)});
// time is running out: a short buzz each second from 5, getting sharper, and one long buzzer at zero
export const buzz=n=>play(()=>{const end=n<1,len=end?.75:.17,t=ac.currentTime,g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=end?900:1500;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(end?.2:.1+(5-n)*.015,t+.012);g.gain.setValueAtTime(end?.2:.1+(5-n)*.015,t+len-.05);g.gain.linearRampToValueAtTime(.0001,t+len);
 (end?[110,116]:[196+(5-n)*18,200+(5-n)*18]).forEach(h=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start(t);o.stop(t+len+.02)});f.connect(g).connect(master)});
export const coins=()=>play(()=>{[2400,3100,2750].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.15+i*.07;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0005,t+.16);o.connect(g).connect(master);o.start(t);o.stop(t+.18)})});


const last=new Map();
const tones={
 click:[440],select:[660],pass:[320,220],turn:[587,784],chat:[720,960],
 correct:[660,880],incorrect:[330,220],win:[523,659,784,1047],lose:[392,294],complete:[523,784]
};
function cue(name){
 const now=Date.now(),gap=name==='click'||name==='select'?70:180;
 if(now-(last.get(name)??-Infinity)<gap)return;
 last.set(name,now);
 if(name==='click'||name==='select')play(()=>{const t=ac.currentTime,o=ac.createOscillator(),gain=ac.createGain();o.type='triangle';o.frequency.value=name==='select'?660:440;gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.045);o.connect(gain).connect(master);o.start(t);o.stop(t+.05)});
 else if(name==='place'||name==='deal')flick();
 else if(name==='shuffle')riffle();
 else if(tones[name])beep(...tones[name]);
}
export function countdown(){
 let previous='',lowest=6;
 return (key,left,active=true)=>{
  if(key!==previous){previous=key;lowest=6}
  if(!active||!Number.isFinite(left)||left>5||left<0||left>=lowest)return;
  lowest=left;buzz(left);
 };
}
let dialog;
function paintButton(button){
 if(!button)return;
 const muted=prefs.muted||prefs.volume===0;
 const label='Sound settings · '+(muted?'muted':'on');
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9v6h4l5 4V5L7 9z"/>'+(muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>')+'</svg>';
 button.setAttribute('aria-label',label);
 button.setAttribute('title',label);
 button.setAttribute('aria-haspopup','dialog');
}
function refresh(){
 apply();
 g.document?.documentElement?.classList.toggle('ll-muted',prefs.muted);
 for(const b of g.document?.querySelectorAll?.('[data-audio-state]')||[])paintButton(b);
 if(!dialog)return;
 dialog.querySelector('input[type=checkbox]').checked=prefs.muted;
 dialog.querySelector('input[type=range]').value=Math.round(prefs.volume*100);
 dialog.querySelector('output').textContent=Math.round(prefs.volume*100)+'%';
}
function set(value){
 prefs={muted:typeof value.muted==='boolean'?value.muted:prefs.muted,
  volume:Number.isFinite(value.volume)?Math.min(1,Math.max(0,value.volume)):prefs.volume};
 try{g.localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}
 refresh();
}
function open(){
 if(!dialog){
  dialog=g.document.createElement('dialog');dialog.className='ll-audio';dialog.setAttribute('aria-label','Sound settings');
  dialog.innerHTML='<header><strong>Sound</strong><button type="button" autofocus>Close</button></header><label><input type="checkbox"> Mute all games</label><label>Volume <output></output><input type="range" min="0" max="100" step="5" aria-label="Sound volume"></label>';
  const mute=dialog.querySelector('input[type=checkbox]'),range=dialog.querySelector('input[type=range]');
  dialog.querySelector('button').onclick=()=>dialog.close();
  mute.onchange=()=>{set({muted:mute.checked});if(!mute.checked){wake();cue('click')}};
  range.oninput=()=>set({volume:Number(range.value)/100});
  range.onchange=()=>{wake();cue('click')};
  g.document.body.append(dialog);
 }
 refresh();if(!dialog.open)dialog.showModal();
}
function button(parent){
 if(!parent||parent.querySelector('.ll-audio-button'))return;
 const b=g.document.createElement('button');b.type='button';b.className='ll-audio-button secondary';b.setAttribute('data-audio-state','');paintButton(b);b.onclick=open;parent.append(b);
}
export const sound={cue,open,button,paintButton,set,countdown,get preferences(){return {...prefs}}};
if(g.document&&g.addEventListener){
 refresh();
 for(const n of ['pointerup','touchend','keydown','click'])g.addEventListener(n,e=>{if(e.isTrusted)wake()},{capture:true,passive:true});
 for(const n of ['pageshow','focus'])g.addEventListener(n,()=>{if(activated)wake()});
 g.document.addEventListener('visibilitychange',()=>{if(activated&&!hidden())wake()});
 g.addEventListener('storage',e=>{if(e.key===KEY){prefs=preferences();refresh()}});
 g.document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');
  if(b&&!b.disabled&&!b.closest('.ll-audio')&&!b.matches('.ll-audio-button,[data-do=mute]'))
   cue(b.matches('[data-card]')?'select':b.matches('[data-do=end]')?'pass':'click');
 },true);
}

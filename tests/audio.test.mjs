import assert from 'node:assert/strict';
const storage=new Map([['jk-mute','true']]),handlers={},events={};
globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const control={attributes:{},setAttribute(k,v){this.attributes[k]=v}};
globalThis.document={hidden:false,querySelectorAll:()=>[control],addEventListener:(k,f)=>events[k]=f};
globalThis.addEventListener=(k,f)=>handlers[k]=f;
let ctxs=0,notes=0,buffers=0,time=1000,current;
Date.now=()=>time;
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
class Audio {
 constructor(){current=this;ctxs++;this.state='running';this.destination={};this.sampleRate=22050;this.currentTime=0}
 createGain(){const obj={gain:param(),connect:t=>t};if(!this.master)this.master=obj;return obj}
 createOscillator(){return {frequency:param(),connect:t=>t,start(){notes++},stop(){}}}
 createBiquadFilter(){return {frequency:param(),Q:param(),connect:t=>t}}
 createBuffer(_,length){buffers++;return {getChannelData:()=>new Float32Array(length)}}
 createBufferSource(){return {connect:t=>t,start(){}}}
 resume(){return Promise.resolve()}
 close(){return Promise.resolve()}
}
globalThis.AudioContext=Audio;
const {sound,beep,flick,riffle,buzz,countdown}=await import('../shared/audio.mjs');
assert(sound.preferences.muted);assert.match(control.innerHTML,/m16 9 6 6/);assert.equal(control.attributes['aria-label'],'Sound settings · muted');
beep(440);assert.equal(ctxs,0);
sound.set({muted:false,volume:.5});assert.match(control.innerHTML,/M16 8/);assert.equal(control.attributes['aria-label'],'Sound settings · on');
beep(440);assert.equal(ctxs,0,'No audio before trusted gesture');
handlers.pointerup({isTrusted:false});assert.equal(ctxs,0);
handlers.pointerup({isTrusted:true});assert.equal(ctxs,1);assert.equal(current.master.gain.value,.5*.65);
beep(440);assert.equal(notes,1);
sound.cue('click');sound.cue('click');assert.equal(notes,2);
time+=100;sound.cue('click');assert.equal(notes,3);
flick();riffle();assert.equal(buffers,1,'reuse noise buffer');
let n=notes;const warn=countdown();warn('turn1',7);warn('turn1',5);warn('turn1',5);warn('turn1',4);warn('turn1',5);assert.equal(notes,n+4);
warn('turn2',5,false);assert.equal(notes,n+4);warn('turn2',5,true);assert.equal(notes,n+6);
n=notes;sound.set({muted:true});assert.equal(current.master.gain.value,0);beep(440);buzz(0);assert.equal(notes,n);
sound.set({muted:false,volume:0});assert.match(control.innerHTML,/m16 9 6 6/);beep(440);assert.equal(notes,n);
sound.set({volume:.35});assert.equal(current.master.gain.value,.35*.65);document.hidden=true;beep(440);assert.equal(notes,n);
document.hidden=false;beep(440);assert.equal(notes,n+1);
assert.deepEqual(JSON.parse(storage.get('ll-audio-v1')),{muted:false,volume:.35});
storage.set('ll-audio-v1','{"muted":true,"volume":0.9}');handlers.storage({key:'ll-audio-v1'});assert.equal(sound.preferences.volume,.9);assert(sound.preferences.muted);
console.log('PASS audio gesture gating, legacy preference migration, mute, volume, storage sync, noise reuse, throttling and countdown deduplication');

import {ACT, DUO, EVENT, LAST, LIMIT, PLACE, P_, REG, TOLL, act, activeCount, anchored, assets, bot, canRepair, cardName, cur, feeOf, full, gain, insertPlace, laid, legal, mainSet, newGame, okRule, playableWildRegs, previewBoard, pullReg, room, ruleTxt, score, stake, stars, sum, timeUp, tollCount, tollRegs, undo, viewFor, whereReg, wildLast} from './engine.mjs?v=2026122607'
import {ART, CASH, PHOTO, artURL, paint, pic} from './artwork.mjs?v=2026122607'
import {AVC, AVN, DEFS, ava} from '../shared/illustrations.mjs?v=2026122607'
import {$, esc, store, INAPP, me, BUILD} from '../shared/platform.mjs?v=2026122607'
import {relay, rid, wait} from '../shared/network.mjs?v=2026122607'

// Sapu Semua screens, host state and event wiring. Rules live in engine.mjs.
let V=null,seen=0,had=new Set(),sel=null,picks=new Set(),info=null,mute=!!store.get('mute'),shownWin=false;
$('home').insertAdjacentHTML('beforebegin',DEFS);
document.addEventListener('error',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k){PHOTO.delete(k);e.target.outerHTML=paint({k})}},true);
const keep=[];setTimeout(()=>[...PHOTO,...AVN.map((_,i)=>'ava-'+i).slice(4)].forEach(k=>{const i=new Image();i.src=artURL(k);keep.push(i)}),400); // load ahead so cards never pop in
// --- sound: tiny synth notes, off with the speaker button
// Phones pause a page's sound after a call, a locked screen or an app switch. Every tap checks it, and rebuilds it if it will not restart.
let ac,nb,stuck=false;const fresh_ac=()=>{ac=new(window.AudioContext||window.webkitAudioContext)();nb=null;stuck=false};
const wake=()=>{if(mute)return;try{
 if(!ac||ac.state=='closed')fresh_ac();else if(stuck&&ac.state!='running'){const old=ac;fresh_ac();old.close().catch(()=>{})}
 if(ac.state=='running'){stuck=false;return}const a=ac,b=a.createBufferSource();b.buffer=a.createBuffer(1,1,22050);b.connect(a.destination);b.start();a.resume().catch(()=>{});setTimeout(()=>{if(a===ac&&!document.hidden)stuck=a.state!='running'},600)}catch{}};
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,wake,{capture:true,passive:true});
for(const n of['pageshow','focus'])addEventListener(n,()=>ac&&wake());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac)wake()});
const play=f=>{if(mute||document.hidden)return;try{if(!ac)fresh_ac();if(ac.state=='running')return f();const a=ac,t=Date.now();a.resume().then(()=>{if(a===ac&&a.state=='running'&&Date.now()-t<500)f()}).catch(()=>{})}catch{}};
const beep=(...ns)=>play(()=>ns.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)}));

// card sounds are made from short bursts of filtered noise: a flick, a riffle shuffle, and coins
const hush=(at,dur,freq,vol)=>{const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;if(!nb){nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 b.buffer=nb;f.type='bandpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(freq*.45,t+dur);f.Q.value=.9;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.18);g.gain.exponentialRampToValueAtTime(.0001,t+dur);b.connect(f).connect(g).connect(ac.destination);b.start(t,Math.random()*.2,dur+.02)};
const flick=(at=0)=>play(()=>{hush(at,.11,3200,.5);hush(at+.07,.035,1500,.35)});
const riffle=(at=0,k=1)=>play(()=>{for(let i=0;i<22;i++)hush(at+i*.027*k,.03,2200+Math.random()*1800,.12+.2*Math.sin(i/22*3.1));hush(at+.74*k,.16,1800,.4)});
// time is running out: a short buzz each second from 5, getting sharper, and one long buzzer at zero
const buzz=n=>play(()=>{const end=n<1,len=end?.75:.17,t=ac.currentTime,g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=end?900:1500;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(end?.2:.1+(5-n)*.015,t+.012);g.gain.setValueAtTime(end?.2:.1+(5-n)*.015,t+len-.05);g.gain.linearRampToValueAtTime(.0001,t+len);
 (end?[110,116]:[196+(5-n)*18,200+(5-n)*18]).forEach(h=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start(t);o.stop(t+len+.02)});f.connect(g).connect(ac.destination)});let buzzed=9;
const coins=()=>play(()=>{[2400,3100,2750].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.15+i*.07;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0005,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.18)})});

// --- moving cards: compare the table before and after each move, then fly cards between the two spots
// one pace for everything that moves. Each player sets it for their own screen; the host's choice also sets how fast bots play
const PACES={slow:['Slow',1.5],normal:['Normal',1],fast:['Fast',.55]};let pace=PACES[store.get('pace')]?store.get('pace'):'normal';const S_=ms=>ms*PACES[pace][1];
let prev=null;const calm=matchMedia('(prefers-reduced-motion:reduce)');
const spots=()=>{const m={},q=(s,f)=>document.querySelectorAll(s).forEach(e=>{const r=e.getBoundingClientRect();if(r.width)m[f(e)]={x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,e}});
 q('#hand .card',e=>e.dataset.card);q('#mine .slot[data-see]',e=>e.dataset.see);q('.opp',e=>'@'+e.dataset.opp);q('.opp .av',e=>'@'+e.closest('.opp').dataset.opp);q('[data-prop]',e=>e.dataset.prop);q('#deckp',()=>'deck');q('#usedp',()=>'used');q('#bankp',()=>'bank');return m};
const CW=88,SPRING='cubic-bezier(.34,1.56,.64,1)',BACK='<span class="cb"></span>';
const bump=(e,s=1.08)=>e&&e.isConnected&&e.animate([{transform:`scale(${s})`},{transform:'scale(1)'}],{duration:S_(420),easing:SPRING});
// one card in flight: a curved path, a slight tilt, an optional flip, then a soft landing. kind says what it lands on.
function fly(a,b,html,at,o={}){
 if(!a||!b)return;const d=document.createElement('div');d.className='fly';d.innerHTML=`<div class="in">${html?`<div class="fr0">${html}</div>`:''}${!html||o.flip?`<div class="bk">${BACK}</div>`:''}</div>`;$('air').append(d);
 const size=(p,k)=>k=='seat'?.34:k=='bank'?.3:Math.min(1.35,p.w/CW),s0=size(a,o.from),s1=size(b,o.to),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),lift=Math.min(110,30+len*.2),dur=S_(Math.min(1300,800+len*.8)),side=dx<0?-1:1,F=[],I=[],N=16;
 for(let i=0;i<=N;i++){const t=i/N,e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,h=Math.sin(Math.PI*e),x=a.x+dx*e,y=a.y+dy*e-lift*h,s=(s0+(s1-s0)*e)*(1+.1*h);
  F.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${(side*7*h).toFixed(1)}deg) scale(${s.toFixed(3)})`,opacity:o.to&&t>.85?Math.max(0,(1-t)/.15):1});
  const f=Math.min(1,Math.max(0,(e-.2)/.6));I.push({transform:`rotateY(${o.flip?(180-180*f).toFixed(0):0}deg)`})}
 if(o.put){
 const palm=document.createElement('div');palm.className='placeHand '+o.put;
 palm.innerHTML='<svg viewBox="0 0 170 235"><g stroke="#43283c" stroke-width="2.8" stroke-linejoin="round"><path fill="#bd7454" d="M60 79Q43 74 38 59L15 26Q9 12 19 9Q25 7 31 15L52 35L45 19Q42 8 51 8Q56 8 61 17Q66 6 75 15L82 24Q90 19 96 30L111 62L120 96L152 155L95 179Z"/><path fill="#f5b883" d="M84 115L63 85Q46 74 43 60L15 26Q10 16 17 12Q23 9 30 18L53 42L46 20Q44 10 51 10Q57 10 62 21L71 39L62 19Q68 9 76 20L86 37L83 26Q92 21 97 37L108 68L110 90L117 102"/><path fill="#ffdbb8" stroke="none" d="M17 19Q22 12 27 19L32 25Q30 31 23 28Z"/><path fill="#fff4d2" d="M72 117L125 89L139 113L87 146Z"/><path fill="#464580" d="M74 139L139 102L170 162V235H128Z"/><path stroke="#9494c9" d="M86 144L144 111"/></g></svg>';
 d.append(palm);palm.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.78},{opacity:0,transform:'translate(38px,50px)'}],{duration:dur,delay:at,fill:'both'})}
 const hide=o.hide;if(hide)hide.style.visibility='hidden';let over=0;const done=()=>{if(over)return;over=1;d.remove();if(hide)hide.style.visibility='';bump(hide||(o.to=='bank'||o.to=='seat'||o.pile?b.e:null),o.to=='seat'?1.12:1.06)};
 const m=d.animate(F,{duration:dur,delay:at,fill:'backwards'});if(o.flip)d.firstChild.animate(I,{duration:dur,delay:at,fill:'both'});d.style.visibility='hidden';setTimeout(()=>d.style.visibility='',at);
 m.onfinish=m.oncancel=done;setTimeout(done,at+dur+300);flick(at/1000+.04)}
// a riffle shuffle: split the deck, drop the halves together one card at a time, square up, slide to the pile
function shuffleShow(x,y,scale,home,wait=0){
 const w=document.createElement('div');w.className='shuf';w.innerHTML=BACK.repeat(14);$('air').append(w);const T=S_(1800),at=s=>`translate(${x}px,${y}px) scale(${s})`;w.style.transform=at(scale);
 [...w.children].forEach((c,i)=>{const s=i%2?1:-1,z=-i*.9,p=(X,Y,r)=>`translate(-50%,-50%) translate(${X}px,${Y}px) rotate(${r}deg)`,t=.26+i*.036;c.style.transform=p(0,z,0);
  c.animate([{transform:p(0,z,0),offset:0,easing:'cubic-bezier(.3,0,.2,1)'},{transform:p(s*58,z,s*5),offset:.2},{transform:p(s*58,z-3,s*7),offset:t,easing:'cubic-bezier(.4,0,.7,1)'},{transform:p(s*17,z,s*1.5),offset:Math.min(.86,t+.1)},{transform:p(s*17,z,s*1.5),offset:.87,easing:SPRING},{transform:p(0,z,0),offset:1}],{duration:T,delay:wait,fill:'backwards'})});
 w.animate([{opacity:0,transform:at(scale*.9)},{opacity:1,transform:at(scale)}],{duration:160,delay:wait,fill:'backwards',easing:'ease-out'});
 const h=home&&home.e;if(h)h.style.visibility='hidden';const go=w.animate([{transform:at(scale),opacity:1},{transform:`translate(${home.x}px,${home.y}px) scale(${home.w/CW})`,opacity:1}],{duration:S_(500),delay:wait+T+60,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
 let over=0;const end=()=>{if(over)return;over=1;w.remove();if(h)h.style.visibility='';bump($('deckp'))};go.onfinish=go.oncancel=end;setTimeout(end,wait+T+S_(500)+400);riffle(wait/1000+T*.00026,T/1150);return wait+T+S_(560)}
const DEAL=130;
function moveCards(was,old,lead=0){
 const v=V,me_=v.you;prev=v;if(old&&(old.round>v.round||old.win&&!v.win||old.you!=me_))old=null;const mixed=old&&v.deck>old.deck;
 if(calm.matches||document.hidden||v.win){if(!old||mixed)riffle();else if(!v.win&&v.log.length&&v.log[v.log.length-1].n!=(old.log[old.log.length-1]||{}).n)flick();return}
 const now=spots(),map=s=>{const m={};if(s)for(const p of s.players){(p.id==me_?p.hand:[]).forEach(c=>m[c.id]=[c,'hand',p.id]);p.bank.forEach(c=>m[c.id]=[c,'bank',p.id]);Object.values(p.reg).flat().forEach(c=>m[c.id]=[c,'reg',p.id])}return m};
 const A=map(old),B=map(v),hc=(s,id)=>s?P_(s,id).hc:0,at=(m,id,l)=>l[1]=='reg'&&m[id]?m[id]:l[2]!=me_?m['@'+l[2]]:l[1]=='bank'?m.bank:m[id],kind=l=>l[1]=='reg'?0:l[2]!=me_?'seat':l[1]=='bank'?'bank':0;let n=0,base=lead;const t=()=>base+Math.min(n++,12)*S_(260);
 if(!old&&now.deck){ // new game: shuffle in the middle of the table, then deal round the table one card at a time
  base=shuffleShow(innerWidth/2,innerHeight*.42,1.25,now.deck);const i=v.players.findIndex(p=>p.id==me_),order=[...v.players.slice(i+1),...v.players.slice(0,i+1)],mine=v.players[i].hand;
  for(let k=0;k<Math.max(...v.players.map(p=>p.hc));k++)for(const p of order){if(k>=p.hc)continue;const when=base+n++*S_(DEAL);if(p.id==me_)fly(now.deck,now[mine[k].id],card(mine[k],'','',p),when,{flip:1,hide:now[mine[k].id]&&now[mine[k].id].e});else fly(now.deck,now['@'+p.id],'',when,{to:'seat'})}
  return}
 // cards still in your hand glide over to close the gap
 for(const id in B)if(B[id][1]=='hand'&&A[id]&&A[id][1]=='hand'&&was[id]&&now[id]){const g=was[id].x-now[id].x;if(Math.abs(g)>1)now[id].e.animate([{transform:`translateX(${g}px)`},{transform:'none'}],{duration:S_(600),easing:'cubic-bezier(.2,.8,.2,1)'})}
 const lost=v.players.find(p=>p.id!=me_&&hc(v,p.id)<hc(old,p.id)),given=v.players.find(p=>p.id!=me_&&hc(v,p.id)>hc(old,p.id)),drew=v.deck!=old.deck,gone=[];
 for(const id in A)if(!B[id])gone.push(id);
 for(const id of gone){const a=A[id],to=a[1]=='hand'&&given&&v.disc.length<=old.disc.length&&!mixed?'@'+given.id:'used';fly(at(was,id,a),now[to],card(a[0]),t(),{from:kind(a),to:to=='used'?0:'seat',pile:1})}
 const top=v.disc[v.disc.length-1];if(v.disc.length>old.disc.length&&lost&&top)fly(now['@'+lost.id],now.used,card(top),t(),{from:'seat',pile:1});
 if(mixed&&now.deck&&now.used){base=t()+S_(200);n=0;for(let i=0;i<6;i++)fly(now.used,now.deck,'',base+i*S_(110),{pile:1});base=shuffleShow(now.deck.x+70,now.deck.y+20,.62,now.deck,base+S_(1300));n=0}
 for(const id in B){const b=B[id],a=A[id];if(a&&a[1]==b[1]&&a[2]==b[2])continue;const to=at(now,id,b),k=kind(b),hide=!k&&to?to.e:null;
  if(a)fly(at(was,id,a),to,card(a[0]),t(),{from:kind(a),to:k,hide,put:b[1]=='reg'&&a[1]=='hand'?'near':''});
  else if(b[1]=='reg'&&b[2]!=me_)fly(now['@'+b[2]],to,card(b[0]),t(),{from:'seat',hide,put:'far'});
  else if(b[1]=='hand')drew||!lost?fly(now.deck,to,card(b[0],'','',my()),t(),{flip:1,hide}):fly(now['@'+lost.id],to,card(b[0],'','',my()),t(),{from:'seat',flip:1,hide});
  else if(b[2]!=me_)fly(now['@'+b[2]],now.used&&{...now.used,x:now.used.x+90},card(b[0]),t(),{from:'seat',to:'seat'})}
 for(const p of v.players)if(p.id!=me_&&drew){const g=Math.min(hc(v,p.id)-hc(old,p.id),5);for(let i=0;i<g;i++)fly(now.deck,now['@'+p.id],'',t(),{to:'seat'})}
}

// --- pieces
const tag=c=>c.t=='place'?[REG[c.r].n,REG[c.r].c]:c.t=='wild'?['Any region','#0b7f80']:c.t=='cash'?['Money',CASH[c.v]]:c.k=='taknak'?['Defence','#d92f4b']:c.k=='tone'?['One player','#a3425f']:['Action','#6d4a86'];
const frac=t=>`<span class="fr">${t.replace(/(\d+)\/(\d+)/g,'<b>$1</b><i>/$2</i>')}</span>`; // 1/2 with a light second half
const card=(c,at='',cls='',own)=>{const[t,k]=tag(c);
 if(c.t!='place')return`<button class="card ${cls}" ${at}>${pic(c)}<span class="v">${c.t=='wild'?'<small>RM</small>':''}${c.v}</span><span class="nm">${cardName(c)}</span>${DUO[c.k]||TOLL[c.k]?`<span class="two">${(DUO[c.k]||TOLL[c.k]).map(r=>`<span style="background:${REG[r].c}">${REG[r].n}</span>`).join('')}</span>`:`<span class="tag" style="background:${k}">${t}</span>`}</button>`;
 // place cards look like a plain bus ticket: photo, name, tear line, coloured stub with the tolls
 const h=own||V&&V.players.find(p=>whereReg(p,c.id)),z=REG[c.r].size,n=h?activeCount(h,c.r):0;
 return`<button class="card tk ${cls}" ${at} style="--rc:${k}">${pic(c)}<span class="v"><small>RM</small>${c.v}</span><span class="nm">${cardName(c)}</span><span class="stub"><span class="rg"><span>${REG[c.r].sh&&own?REG[c.r].sh:t}</span>${own?frac(`${n}/${z}`):''}</span><span class="tl"><small>RM</small>${REG[c.r].fee.map((f,i)=>`<span class="${i+1==n?'on':''}">${f}</span>`).join('')}</span></span></button>`};
// what a region charges with 1, 2, 3 or 4 places, the price right now lit up. Includes a Pasar Malam and the round's event
const ladder=(p,r)=>{const z=REG[r].size,n=tollCount(p,r),x=V.event=='cuti'?2:0;return`<span class="ld" style="--rc:${REG[r].c}" aria-label="Toll now RM${feeOf(V,p,r)}"><small>Toll RM</small>${REG[r].fee.map((f,i)=>`<i class="${i+1==n?'on':''}">${f+x+(p.mkt[r]&&i+1==z?3:0)}</i>`).join('')}</span>${p.mkt[r]?' Pasar Malam +RM3':''}`};
const spareLabel=(p,r)=>{const n=p.reg[r].filter(c=>c.sp).length;return n?' + '+n+' spare'+(n>1?'s':''):''};
const regs=p=>Object.keys(REG).filter(r=>p.reg[r].length).map(r=>{
 const main=mainSet(p,r),spares=p.reg[r].filter(c=>c.sp);
 return `<div class="reg ${full(p,r)?'f':''}"><h3 style="background:${REG[r].c}"><span>${REG[r].n}</span>${frac(count(p,r))}</h3><div class="slots">${main.map(c=>`<button class="slot" data-see="${c.id}" aria-label="${cardName(c)}">${pic(c)}${c.t=='wild'?'<span class="wl">Wild</span>':''}</button>`).join('')+'<span class="slot"></span>'.repeat(Math.max(0,REG[r].size-main.length))}</div><p>${ladder(p,r)}${!anchored(p,r)?' (real place needed for stars)':''}</p>${spares.length?`<p>Spare ${spares.length}/${REG[r].size}</p><div class="slots extra">${spares.map(c=>`<button class="slot" data-see="${c.id}" aria-label="Spare ${cardName(c)}">${pic(c)}<span class="wl">Spare</span></button>`).join('')}</div>`:''}</div>`;
}).join('');
const my=()=>P_(V,V.you),nm=p=>p?(p.id==V.you?'You':esc(p.name)):'';
const line=l=>{const p=V.players.find(p=>p.id==l.p);return(p?`<b>${esc(p.name)}</b> `:'')+esc(l.txt)};
const backs=n=>`<span class="backs" aria-hidden="true">${'<i></i>'.repeat(Math.min(n,7))}</span>`;
let PICS={};const okPic=x=>typeof x=='string'&&x.length<30000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(x)?x:null;
const head=o=>okPic(PICS[o.id])?`<img src="${PICS[o.id]}" alt="" style="background:${AVC[(o.ava|0)%AVN.length]}">`:ava(o.ava);
const badge=p=>V.rule.k=='stars'?`★ ${stars(p)}/${V.rule.n}`:`✓ ${score(V,p)}/${V.rule.n}`;
const ruleBox=()=>{const r=NET.rule,[a,b]=LIMIT[r.k];return`<div class="rule"><span>First to</span><button class="b2" data-rule="-" aria-label="Lower target" ${r.n<=a?'disabled':''}>-</button><b>${r.n}</b><button class="b2" data-rule="+" aria-label="Higher target" ${r.n>=b?'disabled':''}>+</button><button class="b2 kd" data-rule="k" aria-label="Switch between stars and finished regions">${r.k=='stars'?'★ Stars':'✓ Regions'}</button></div>`};
const TIMES=[0,10,15,20,30,45,60,90,120],timeTxt=l=>l?l/1000+'s':'Off';
const timeBox=()=>{const i=TIMES.indexOf(NET.limit/1000);return`<div class="rule"><span>Timer</span><button class="b2" data-time="-1" aria-label="Shorter timer" ${i<1?'disabled':''}>-</button><b>${timeTxt(NET.limit)}</b><button class="b2" data-time="1" aria-label="Longer timer" ${i==TIMES.length-1?'disabled':''}>+</button><button class="b2 kd" data-time="0">${NET.limit?'Turn off':'Turn on'}</button></div>`},evBox=()=>`<div class="rule"><span>Round events</span><b>${NET.rule.ev?'On':'Off'}</b><button class="b2 kd" data-rule="ev">${NET.rule.ev?'Turn off':'Turn on'}</button></div>`,setBox=()=>ruleBox()+timeBox()+evBox();
const show=id=>{['home','lobby','game'].forEach(x=>$(x).hidden=x!=id);const on=id=='game',m=document.querySelector('meta[name=viewport]'),w='width=device-width,initial-scale=1'+(on?',maximum-scale=1':'');document.documentElement.classList.toggle('in',on);if(m.content!=w)m.content=w;level()};
// Let mobile browsers pan to an input without competing with their scroll animation.
let viewportFrame=0,settleChat=0;
function level(){
 if(viewportFrame)return;
 viewportFrame=requestAnimationFrame(()=>{
  viewportFrame=0;
  const z=window.visualViewport,root=document.documentElement,h=Math.round(z?.height||innerHeight);
  const typing=document.activeElement?.matches('input,textarea,[contenteditable=true]');
  const keyboard=h<innerHeight-80;
  root.style.setProperty('--visible-h',h+'px');
  root.style.setProperty('--visible-top',Math.max(0,Math.round(z?.offsetTop||0))+'px');
  root.classList.toggle('kbd',h<300);
  if(!root.classList.contains('in')||typing||!$('chat').hidden||keyboard||settleChat)return;
  if(scrollX||scrollY)scrollTo(0,0)
 })
}
for(const t of [window,window.visualViewport])if(t)for(const n of ['scroll','resize'])t.addEventListener(n,level,{passive:true});
function settleAfterInput(){
 clearTimeout(settleChat);
 settleChat=setTimeout(()=>{settleChat=0;level()},450)
}
$('chatin').addEventListener('blur',settleAfterInput);
$('chatin').addEventListener('focus',level);
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>{if(document.documentElement.classList.contains('in'))e.preventDefault()},{passive:false}); // iPhone pinch, table only

function ssFeedback(old,v){
 if(!old||RW.on||calm.matches||document.hidden||!Element.prototype.animate)return;
 const recent=v.log.filter(l=>l.n>(old.log[old.log.length-1]?.n||0));
 const won=v.win&&!old.win, complete=v.players.some(p=>{const o=old.players.find(x=>x.id===p.id);return o&&Object.keys(p.reg).some(r=>full(p,r)&&!full(o,r))});
 const msg=recent.some(l=>l.k==='taknak')?'TAK NAK!':recent.some(l=>l.txt.startsWith('takes the completed set of '))?'🧹 SAPU SEMUA!':complete?'★ Set complete!':recent.some(l=>l.txt.startsWith('is broke'))?'Pokai dah!':'';
 if(msg&&!won){const el=document.createElement('div');el.className='flashSS';el.textContent=msg;if(msg==='TAK NAK!'){el.style.background='#cc1945';el.style.color='white'}document.body.append(el);el.animate([{opacity:0,marginLeft:msg.includes('🧹')?'-35vw':'0',scale:1.3},{opacity:1,scale:1,marginLeft:'0',offset:.2},{opacity:1,offset:.75},{opacity:0,marginTop:'-24px'}],{duration:950}).onfinish=()=>el.remove()}
 if(won||complete)for(let i=0;i<(won?56:16);i++){const bit=document.createElement('i');bit.style.cssText='position:fixed;pointer-events:none;z-index:21;top:'+(won?0:40)+'%;left:'+Math.random()*100+'%;color:'+['#ffce34','#ff4264','#39dfcf'][i%3];bit.textContent='★';document.body.append(bit);bit.animate([{transform:'translateY(-30px)'},{transform:'translateY('+(won?105:22)+'vh) rotate(480deg)',opacity:0}],{duration:800+Math.random()*950,delay:i*8,fill:'backwards'}).onfinish=()=>bit.remove()}
}
function mamakSeat(o){
 const n=Math.min(7,o.hc),fan=Array.from({length:n},(_,j)=>'<i style="--deg:'+((j-(n-1)/2)*8)+'deg"></i>').join('');
 const lots=Object.keys(REG).filter(r=>o.reg[r].length).map(r=>'<span class="lot '+(full(o,r)?'done':'')+'" data-count="'+o.reg[r].length+'" style="--band:'+REG[r].c+';--cards:'+o.reg[r].length+'" title="'+REG[r].n+'">'+laid(o,r).map(c=>'<i data-prop="'+c.id+'" aria-label="'+esc(cardName(c))+'">'+pic(c)+'</i>').join('')+'</span>').join('');
 return (n?'<span class="backFan" aria-hidden="true">'+fan+'</span>':'')+'<span class="lots" style="--cols:'+Math.min(4,Object.values(o.reg).filter(a=>a.length).length||1)+'">'+lots+'</span>'
}
function render(){
 if(!V)return;if(RW.on&&V!==RW.v){if(V.win){RW.full=V;V=RW.v}else RW.stop(false)}show('game');if(V.clock!=null&&V.at!==1){endAt=Date.now()+V.clock;V={...V,at:1}}const was=spots(),before=prev,p=my(),c=cur(V),mine=c===p,w=V.pend&&V.pend.w[V.you],ev=EVENT[V.event];
 $('top').innerHTML=`<div>${V.rule.ev?`<b>${ev[0]}</b><p>Round ${V.round} of ${LAST}. ${ev[1]}</p>`:`<b>Round ${V.round}</b><p>of ${LAST}</p>`}</div><button class="b2 spk" data-do="mute" aria-label="${mute?'Sound is off. Turn on':'Sound is on. Turn off'}">${SPK(mute)}</button>${NET.code?`<button class="b2" data-do="chat">${chatLbl()}</button>`:''}<button class="b2" data-do="menu">Menu</button>`;CHAT.paint();
$('game').classList.toggle('mine',mine);try{ssFeedback(before,V)}catch(err){console.warn(err)}
const last=V.log[V.log.length-1];
 $('opps').innerHTML=V.players.filter(o=>o!==p).map(o=>`<button class="opp ${o===c?'on':''}" data-opp="${o.id}"><div><span class="av">${head(o)}</span><b>${esc(o.name)}</b><small><span>${o.off?'away</span> <span>':''}${o.hc} card${o.hc==1?'':'s'}</span> <span>RM${sum(o.bank)}</span></small><span class="st">${badge(o)}</span></div>${mamakSeat(o)}</button>`).join('');
 const top=V.disc[V.disc.length-1];$('piles').innerHTML=`<span class="pl"><span class="cb" id="deckp"><b>${V.deck}</b></span>Draw pile</span><span class="pl"><span class="up" id="usedp">${top?pic(top):''}</span>Used</span>`;
 $('news').innerHTML=RW.on?`<span>${RW.say()}</span>`:last?`<span>${line(last)}</span><span class="lk"><button class="link" data-do="log">History</button></span>`:'<span>Game on.</span>';
 $('mine').innerHTML=regs(p);
 const wait=V.pend?Object.keys(V.pend.w).map(i=>nm(P_(V,i))).join(', '):'';
 const T=V.clock!=null?' <span class="sec"></span>':'';
 $('bar').innerHTML=`<div><b>${mine?(V.pend?'Waiting for '+wait+T:V.left?`Your turn: ${V.left} move${V.left>1?'s':''} left`+T:'No moves left.<span id="cd"></span>'):esc(c.name)+"'s turn"+T}</b></div><div class="mychips"><span class="st">${badge(p)}</span><button id="bankp" data-opp="${p.id}">My bank <b>RM${sum(p.bank)}</b></button></div>${mine?`<button data-do="end" ${V.pend?'disabled':''}>End turn</button>`:''}`;
 const x=$('hand').scrollLeft;$('hand').innerHTML=p.hand.map(c=>card(c,`data-card="${c.id}"`,'',p)).join('');Array.from($('hand').children).forEach((el,i)=>{const f=(i-(p.hand.length-1)/2)/Math.max(1,(p.hand.length-1)/2);el.style.setProperty('--fan',f*5+'deg');el.style.setProperty('--drop',f*f*8+'px')});$('hand').scrollLeft=x;had=new Set(p.hand.map(c=>c.id));
 // announce what just happened
 const fresh=V.log.filter(l=>l.n>seen);let lead=0;if(fresh.length){if(before&&!w&&!sel&&!info&&!V.win)lead=announce(fresh);
  if(fresh.some(l=>l.k=='taknak'))beep(300,200);else if(fresh.some(l=>l.k=='cash'))coins();seen=V.log[V.log.length-1].n}
 if(RW.on){RW.bar();return}
 if(before!==V)try{moveCards(was,before,lead)}catch(e){prev=V;console.error(e)} // an animation must never stop the game
 if(w){if(!sel||sel.k!='w'||sel.n!=w.need){sel={k:'w',n:w.need};picks=new Set();info=null}}
 else if(sel&&(sel.k=='w'||sel.id&&!p.hand.some(c=>c.id==sel.id)))sel=null;
 if(V.win&&!shownWin){shownWin=true;info='win';sel=null;beep(523,659,784,1047)}
 sheet();turnPop(before);if(before&&V.left>0&&!V.pend&&mine&&fresh.some(l=>l.p==V.you&&/loses a move$/.test(l.txt)))slowPop();if(!$('veil').hidden){said=[];$('toast').hidden=true}
}
// both tables as they would be after a trade
function afterSwap(o, id, p, mine) {
  const a = previewBoard(o),
    b = previewBoard(p),
    x = pullReg(a, id),
    y = mine && pullReg(b, mine);
  if (x) gain(b, x);
  if (y) gain(a, y);
  return { them: a, me: b, x, y };
}
function swapBrief(o,t,initiator){
 const n=esc(o.name),goal=V.rule.n;
 const wins=score(V,t.them)>=goal&&(!initiator||score(V,t.me)<goal);
 const finished=Object.keys(REG).find(r=>!full(o,r)&&full(t.them,r));
 const warning=wins?n+' would win!':finished?n+' completes '+REG[finished].n+'!':'';
 const item=(label,c,owner)=>{
  const r=whereReg(owner,c.id);
  return `<div><small>${label}</small><b>${esc(cardName(c))}</b><span>${REG[r].n} ${count(owner,r)}</span></div>`;
 };
 return `<h3>Swap with ${n}</h3><div class="swapBrief">${item('You give',t.y,t.them)}${item('You get',t.x,t.me)}</div>${warning?'<p class="wrn hot">'+warning+'</p>':''}`;
}
// the choice screen when someone comes for you: what you lose, what it does for them, then give it up or say Tak Nak!
function attack(p,src,no){
 if(V.pend.k==='swap'){
  const {card,mine}=V.pend.d;
  return swapBrief(src,afterSwap(src,mine,p,card),false)+
   `<div class="ask"><button class="teal" data-do="nope" ${no?'':'disabled'}>${no?'Tak Nak!':'No Tak Nak! card'}</button><button data-do="ok">Accept</button></div>`;
 }
 const k=V.pend.k,d=V.pend.d,x=stake(V,p),N=V.rule.n,name=esc(src.name),unit=V.rule.k=='stars'?'★ ':'✓ ',L=x.lose,step=(a,b,u='')=>`${u}${a}${a==b?'':` <i>to</i> ${u}${b}`}`;
 const big=Math.max(0,...p.bank.map(b=>b.v)),T={rempit:[`${name} wants your ${esc(cardName(L[0]||{t:'wild'}))}`,'Give it'],gajah:[`${name}'s Gajah is about to sit`,'Let it sit'],sapu:[`${name} wants all of ${d.r?REG[d.r].n:''}`,'Give it all'],
  monyet:[`${name}'s Monyet wants your RM${big}`,`Give RM${big}`],bawang:[`${name} wants to see your hand`,'Show my hand']}[k];
 const cards=l=>`<div class="grid">${l.map(c=>card(c)).join('')}</div>`,left=N-x.them[1];
 const row=(o,q)=>`<div class="sr${q.done?' dn':q.broke?' br':''}"><span class="av">${head(o)}</span><span class="sn"><b>${o===p?'You':esc(o.name)}</b> <em style="background:${REG[q.r].c}">${REG[q.r].n}</em></span><span class="sv">${step(q.was+'/'+q.size,q.now+'/'+q.size)}</span></div>`;
 const st=(o,v)=>`<div class="sr"><span class="av">${head(o)}</span><span class="sn"><b>${o===p?'You':esc(o.name)}</b></span><span class="sv">${step(v[0],v[1],unit)}<small>/${N}</small></span></div>`;
 const fin=x.rows.find(q=>q.done&&q.who==src.id),brk=x.rows.find(q=>q.broke&&q.who==p.id),goal=V.rule.k=='stars'?`star${left==1?'':'s'}`:`region${left==1?'':'s'}`;
 const warn=left<=0?`${name} wins the game with this!`:[fin&&k!='sapu'?`This finishes ${REG[fin.r].n} for ${name}.`:'',brk&&k!='sapu'?`Your ${REG[brk.r].n} will be broken${p.mkt[brk.r]?', and its Pasar Malam goes too':''}.`:'',`${name} ${x.them[0]==x.them[1]?'needs':'will need'} ${left} more ${goal} to win.`].filter(Boolean).join(' ');
 const note=k=='bawang'?'Then they take one card. ':k=='monyet'?'It is your biggest card. ':'';
 return`<div class="atk"><span class="ap">${pic({k})}</span><div><small>${ACT[k][0]}</small><h2>${T[0]}</h2></div></div><p class="wrn${left<=0||fin?' hot':''}">${note}${warn}</p>${L.length?`<div class="lg"><div><h3>${x.get.length?'You give':'You lose'}</h3>${cards(L)}</div>${x.get.length?`<div><h3>You get</h3>${cards(x.get)}</div>`:''}</div>`:''}<div class="stk">${x.rows.map(q=>row(q.who==p.id?p:src,q)).join('')}${st(src,x.them)}${x.me[0]!=x.me[1]?st(p,x.me):''}</div><div class="ask"><button class="teal" data-do="nope" ${no?'':'disabled'}>${no?'Tak Nak!':'No Tak Nak! card'}</button><button data-do="ok">${T[1]}</button></div>`}
// a short banner and tone when the turn passes on: bright for you, small and soft for the others
let turnAt='',turnT=0,turnW=0;
function turnPop(before){const k=V.win?'':V.round+':'+V.turn;if(k==turnAt)return;turnAt=k;clearTimeout(turnW);document.title='Sapu Semua';if(!k){$('turn').hidden=true;return}
 const c=cur(V),me_=c.id==V.you,deal=!before&&!V.log.length&&!calm.matches&&!window.JK_FAST?S_(3400+DEAL*V.players.reduce((n,p)=>n+p.hc,0)):0;
 turnW=setTimeout(()=>{if(turnAt!=k||!V||V.win)return;const t=$('turn');clearTimeout(turnT);t.hidden=true;void t.offsetWidth;t.className=me_?'me':'';t.innerHTML=`<span class="av">${head(c)}</span><b>${me_?'Turn Kau!':esc(c.name)+"'s turn"}</b>`;t.hidden=false;turnT=setTimeout(()=>t.hidden=true,S_(me_?1700:1100));
  if(me_){beep(587,784,1047);if(document.hidden)document.title='Your turn! - Sapu Semua';else try{navigator.vibrate&&navigator.vibrate(90)}catch{}}else beep(392)},deal)}
const slowPop=()=>{const t=$('turn');clearTimeout(turnT);t.hidden=true;void t.offsetWidth;t.className='slow';t.innerHTML=`<b>Too slow! ${V.left} move${V.left>1?'s':''} left</b>`;t.hidden=false;turnT=setTimeout(()=>t.hidden=true,S_(1800))};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.title='Sapu Semua'});
// say what a rival just did, one thing at a time: the card and who played it, then what came of it. Returns how long the cards wait before moving
let tt,said=[];
function announce(fresh){const L=[];for(const l of fresh){const art=l.k=='event'||(ART[l.k]||DUO[l.k])&&l.k!='cash';if(!art&&l.p==V.you&&!L.length)continue;if(art&&l.p==V.you&&l.k!='taknak')continue;if(art||!L.length)L.push({l,art,sub:[]});else L[L.length-1].sub.push(l)}
 if(!L.length)return 0;const busy=!$('toast').hidden;said.push(...L);while(said.length>3)said.shift();if(!busy)speak();return calm.matches?0:S_(700)}
function speak(){const t=$('toast'),x=said.shift();clearTimeout(tt);t.hidden=true;if(!x)return;void t.offsetWidth;t.className=x.art?'':'txt';
 t.innerHTML=(x.art?(x.l.k!='event'?pic({k:x.l.k}):ACTICON()):'')+`<b>${line(x.l).replace(/<\/?b>/g,'')}</b>`+x.sub.map(l=>`<p>${line(l)}</p>`).join('');t.hidden=false;
 tt=setTimeout(speak,S_((x.art?2300:1500)+x.sub.length*500)*(said.length?.7:1))}
const EVART={cerah:'tioman',cuti:'sky',banjir:'sipadan',durian:'cameron',jem:'toll',gaji:'monyet'};
const ACTICON=()=>pic({k:EVART[V.event]});

function targets(c){ // what the player may choose for an action card: [html, move]
 const p=my(),o=V.players.filter(x=>x!==p),k=c.k,base={t:'play',id:c.id},who=(x,extra)=>`<span class="av">${head(x)}</span><span>${esc(x.name)}<br><span class="sm">${extra}</span></span>`;
 if(k=='tone'){const r=tollRegs(V,p,k)[0];return o.map(x=>[who(x,`RM${feeOf(V,p,r)} for ${REG[r].n}`),{...base,to:x.id}])}
 if(k in TOLL)return tollRegs(V,p,k).map(r=>[`${REG[r].n}: RM${feeOf(V,p,r)}`,{...base,r}]);
 if(k=='pasar')return Object.keys(REG).filter(r=>full(p,r)&&!p.mkt[r]).map(r=>[REG[r].n,{...base,r}]);
 if(k=='saman')return o.map(x=>[who(x,'Bank RM'+sum(x.bank)),{...base,to:x.id}]);
 if(k=='sapu')return o.flatMap(x=>Object.keys(REG).filter(r=>full(x,r)&&!full(p,r)).map(r=>[who(x,`${REG[r].n}, ★ ${REG[r].size}`),{...base,to:x.id,card:x.reg[r][0].id}]));
 if(k=='bawang')return o.filter(x=>x.hc).map(x=>[who(x,x.hc+' cards in hand'),{...base,to:x.id}]);
 if(k=='monyet')return o.filter(x=>x.bank.length).map(x=>[who(x,'Biggest card: RM'+Math.max(...x.bank.map(b=>b.v))),{...base,to:x.id}]);
 return null;
}
// out of moves: the turn ends by itself after 3 seconds. Opening any card or menu pauses it.
let endAt=0;
function secs(){const on=V&&!V.win&&V.clock!=null,ms=Math.max(0,endAt-Date.now()),s=Math.min(V?V.lim/1000:0,Math.ceil(ms/1000));$('clock').hidden=!on;
 const mineToAct=on&&(V.pend?!!V.pend.w[V.you]:cur(V).id==V.you&&V.left>0),hot=mineToAct&&ms<=5000;$('low').hidden=!hot;if(hot)$('low').style.opacity=Math.min(1,.46+(5000-ms)/5000*.6);if(!hot)buzzed=9;else if(s<buzzed){buzzed=s;buzz(s)} // red edges and a buzzer in the last 5 seconds
 if(!on)return;
 $('clock').style.width=Math.min(100,ms/V.lim*100)+'%';$('clock').className=s<=5?'low':'';document.querySelectorAll('.sec').forEach(x=>x.textContent=s+'s')}
setInterval(secs,250);
let ae=0;const cd=n=>{const c=$('cd');if(c)c.textContent=n?' Ending turn in '+n:''};
function autoEnd(){
 const due=()=>V&&!V.win&&!V.pend&&cur(V).id==V.you&&V.left<1&&$('veil').hidden;
 if(!due()){clearInterval(ae);ae=0;cd(0);return}
 if(ae){cd(autoEnd.n);return}
 autoEnd.n=3;cd(3);ae=setInterval(()=>{autoEnd.n--;cd(autoEnd.n);if(autoEnd.n>0)return;clearInterval(ae);ae=0;if(due()){send({t:'end'});setTimeout(autoEnd,2500)}},1000);
}
const CROWN='<svg class="crown" viewBox="0 0 40 28" role="img" aria-label="Winner"><path d="M4 25L2 7L12 14L20 2L28 14L38 7L36 25Z" fill="#ffc928" stroke="#2b1a2b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="20" cy="19" r="2.8" fill="#d92f4b"/><circle cx="11" cy="20" r="2" fill="#0b7f80"/><circle cx="29" cy="20" r="2" fill="#0b7f80"/></svg>';
function matchNotes(v){
 if(!v.summary||!v.players.every(p=>v.summary[p.id]))return '';
 const rows=v.players.map(p=>({...v.summary[p.id],id:p.id,name:esc(p.name),bank:sum(p.bank),wins:v.series?.[p.id]||0}));
 const games=rows.reduce((n,r)=>n+r.wins,0),money=rows.reduce((n,r)=>n+r.got,0);
 const awards=[],used=new Set();
 function add(key,title,phrase){
  const high=Math.max(...rows.map(r=>r[key])),leaders=rows.filter(r=>r[key]===high);
  if(!high||leaders.length===rows.length)return;
  const names=leaders.map(r=>r.name).join(' & ');
  awards.push({fresh:!leaders.some(r=>used.has(r.id)),text:'<li><b>'+title+'</b><span>'+names+': '+phrase(high)+(leaders.length>1?' each':'')+'</span></li>'});
  leaders.forEach(r=>used.add(r.id))
 }
 add('sets','🧹 Sapu Licin',n=>n+' full set'+(n===1?'':'s')+' stolen');
 add('tolls','🛣️ Raja Tol',n=>'RM'+n+' in tolls collected');
 add('blocked','✋ Tak Nak Lah',n=>n+' attack'+(n===1?'':'s')+' blocked');
 add('broken','🐘 Gajah Masuk',n=>n+' set'+(n===1?'':'s')+' broken');
 add('tea','☕ Lepak Mamak',n=>n+' Teh Tarik played');
 add('bank','💰 Bank Negara',n=>'RM'+n+' left in the bank');
 add('stolen','🥷 Kaki Rompak',n=>n+' card'+(n===1?'':'s')+' stolen');
 const pairs=rows.flatMap(r=>rows.filter(x=>r.rivals[x.id]).map(x=>({a:r.name,b:x.name,n:r.rivals[x.id]}))).sort((a,b)=>b.n-a.n),best=pairs[0];
 const grudge=best&&best.n>=2&&best.n!==pairs[1]?.n?'<p class="grudge">Personal ke? '+best.a+' stole '+best.n+' cards from '+best.b+'.</p>':'';
 const show=awards.sort((a,b)=>Number(b.fresh)-Number(a.fresh)).map(x=>x.text);
 const detail=rows.map(r=>'<div class="ledger"><strong>'+r.name+'</strong><span>RM'+r.got+' received, RM'+r.paid+' paid, RM'+r.bank+' banked at finish</span><span>'+r.stolen+' stolen, '+r.lost+' lost to theft, '+r.blocked+' blocked</span></div>').join('');
 return '<section class="recap"><h3>Table talk</h3><p>Game '+games+' lasted '+v.round+' round'+(v.round===1?'':'s')+'. RM'+money+' paid in tolls and fines</p>'+(v.sunset?'<p>Round limit reached. Ties go to stars, then total asset value, then seat order.</p>':'')+(games>1?'<p class="series">Room wins: '+rows.map(r=>r.name+' '+r.wins).join(' / ')+'</p>':'')+grudge+'<ul>'+show.slice(0,3).join('')+'</ul><details><summary>Everyone’s stats &amp; awards</summary><ul>'+show.slice(3).join('')+'</ul>'+detail+'<small>Payments include the value of places handed over. Steals exclude trades and payments.</small></details></section>'
}
let lessonIndex=0,lessonFull=false,lessonTouch=null;
function lesson(rule){
 const regions=rule.k==='regions',goal=rule.n+' '+(regions?'regions':'stars');
 const steps=[
 ['Get '+goal+' to win!', 'Collect places and fill every slot in a region. Only finished regions count.',regions?'All 3 Sabah cards count as 1 finished region.':rule.n===8?'Sabah gives 3 stars, Sarawak gives 2 and Penang gives 3. That’s 8 stars!':'Finish Sabah for 3 stars. Extra cards in Sabah give no extra stars.',[['kinabalu','Sabah','#36549b'],['mulu','Sarawak','#733e95'],['bridge','Penang','#b34811']]],
 ['Remember 2, 3, 7','Everyone starts with 5 cards. Draw 2 each turn. In 1v1 only, whoever goes first skips their first draw. Make up to 3 moves, then tap End turn. Keep up to 7 cards in your hand.','Empty hand? You draw 5 instead.'+(rule.ev?' Round events can change the rules.':''),[[2,'Draw'],[3,'Moves'],[7,'Keep']]],
 ['Match the colours','Play a place on your table. Put places with the same region name together. Play a matching Wildcard anytime and collect its toll. Add a real place to score stars.','Got Kinabalu and Sipadan? Add Sepilok to finish Sabah!',[['kinabalu','Kinabalu','#36549b'],['sipadan','Sipadan','#36549b'],['sepilok','Sepilok','#36549b']]],
 ['Save money. Charge tolls.','Each move lets you play a place, use an action or bank a money or action card. Play Tol! to collect money from your friends.','Owe RM3? Pay from your bank or give up places. Pay RM5 and you get no change!',[[3,'RM'],['toll','Tol!'],[5,'RM']]],
 ['Kacau your friends!','Rompak steals one place from an unfinished region. Sapu Semua! takes a whole finished region.','Someone coming for your cards? Play Tak Nak! to stop the attack.',[['rempit','Rompak'],['sapu','Sapu Semua!'],['taknak','Tak Nak!']]]
 ];
 const [title,body,tip,cards]=steps[lessonIndex];
 return `<section class="lesson" aria-label="How to play"><div class="learnTop"><b>HOW TO PLAY　${lessonIndex+1} / 5</b><button class="plain" data-do="close">Close</button></div>
 <div class="learnArt">${cards.map(([k,label,col])=>`<div class="learnCard" style="--stripe:${col||'#a22539'}">${typeof k=='number'?'<em>'+k+'</em>':pic({k})}<strong>${label}</strong></div>`).join('')}</div>
 <div class="learnText" aria-live="polite"><h2>${title}</h2><p>${body}</p><p class="learnTip">${tip}</p></div>
 <div class="learnNav"><button class="b2" data-learn="-1" ${lessonIndex?'':'disabled'}>Back</button>${lessonIndex===4?'<button data-do="close">Faham dah, jom main!</button>':'<button data-learn="1">Next →</button>'}</div>
 <div class="learnFoot"><div class="learnProgress" aria-hidden="true">${steps.map((_,i)=>'<i class="'+(i===lessonIndex?'current':'')+'"></i>').join('')}</div><button class="plain" data-learn="all">Full rules</button></div></section>`
}
function helpScreen(rule){
 return lessonFull?'<div class="learnTop"><button class="b2" data-learn="guide">← Tutorial</button><button data-do="close">Close</button></div>'+RULES(rule)+'<button class="b2" data-do="close">Close</button>':lesson(rule)
}
function learnStep(step){
 if(step=='all'||step=='guide')lessonFull=step=='all';
 else lessonIndex=Math.max(0,Math.min(4,lessonIndex+Number(step)));
 const box=$('sheet');box.innerHTML=helpScreen(V?V.rule:NET.rule);box.scrollTop=0;
}
$('sheet').addEventListener('touchstart',e=>{lessonTouch=e.touches.length===1&&e.target.closest('.lesson')?e.touches[0]:null},{passive:true});
$('sheet').addEventListener('touchend',e=>{
 const start=lessonTouch;lessonTouch=null;if(!start||!$('sheet').querySelector('.lesson'))return;
 const end=e.changedTouches[0],dx=end.clientX-start.clientX;
 if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY))learnStep(dx<0?1:-1)
},{passive:true});
document.addEventListener('keydown',e=>{if(!$('veil').hidden&&$('sheet').querySelector('.lesson')&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();learnStep(e.key==='ArrowRight'?1:-1)}});
function sheet(){
 if(V.win&&shownWin&&!info)info='win';const on=!!(sel||info);$('veil').hidden=!on;autoEnd();if(!on)return;said=[];$('toast').hidden=true;const p=my(),X=$('sheet'),top=X.scrollTop,mine=cur(V)===p&&!V.pend&&V.left>0&&!V.win,close='<button class="b2" data-do="close">Close</button>';let h='';
 if(info){
  if(info=='rules')h=helpScreen(V.rule);
  if(info=='log')h=`<h2>History</h2><div id="log">${[...V.log].reverse().map(l=>`<p>${line(l)}</p>`).join('')}</div>${close}`;
  if(info=='menu')h=`<h2>Menu</h2><h3>Speed</h3><div class="pace">${Object.keys(PACES).map(k=>`<button class="b2" data-pace="${k}" aria-pressed="${k==pace}">${PACES[k][0]}</button>`).join('')}</div>${NET.host?'<p class="sm">You are the host, so this also sets how fast bots play.</p>':''}<button class="teal" data-do="rules">How to play</button>${FB.all().length?`<button class="b2" data-do="fblist">Feedback (${FB.all().length})</button>`:''}<button data-do="quit">Leave game</button>${close}${VTXT}`;
  if(info=='win'){const a=[...V.players].sort((a,b)=>(b.id==V.win)-(a.id==V.win)||score(V,b)-score(V,a));h=`<h2>${V.win==V.you?'🏆 Sapu habis! You win!':esc(a[0].name)+' wins! 🏆'}</h2>${a.map(x=>{const won=x.id==V.win,none=!won&&!Object.values(x.reg).flat().length;return`<div class="seat${won?' king':none?' lose':''}"><span class="avw">${won?CROWN:''}<span class="av">${head(x)}</span></span><b>${esc(x.name)}</b><span class="st">${badge(x)}</span></div>`}).join('')}${NET.host?'<button data-do="again">Play again</button>':''}${matchNotes(V)}${RW.can()?'<button class="link" data-do="rewind" >\u23EA Replay the finish</button>':''}${NET.host?setBox():'<p>The host can start another game.</p>'}<button class="b2" data-do="fb">Leave feedback</button><button class="b2" data-do="quit">Leave</button>`}
  if(info.opp){const o=P_(V,info.opp),own=o===p,pl=Object.values(o.reg).flat();h=`<div class="row"><span class="av">${head(o)}</span><h2 style="flex:1">${own?'Your table':esc(o.name)}</h2><span class="st">${badge(o)}</span></div>${own?'':`<div class="row">${backs(o.hc)}<span>${o.hc} card${o.hc==1?'':'s'} in hand, face down</span></div>`}${o.bank.length?`<div class="pgs">${group('',`RM${sum(o.bank)}`,'',[...o.bank].sort((a,b)=>b.v-a.v).map(c=>card(c,`data-see="${c.id}"`)).join(''))}</div>`:'<p>Bank is empty.</p>'}${pl.length?byReg(o,pl,c=>card(c,`data-see="${c.id}"`)):'<p>No places yet.</p>'}${NET.host&&!o.bot&&!own?`<button class="b2" data-do="sub">${o.off?'Give the seat back':'Let a bot play for them'}</button>`:''}${close}`}
  if(info.see){const c=V.players.flatMap(assets).find(c=>c.id==info.see);if(!c){info=null;return sheet()}const own=whereReg(p,c.id);h=`<div class="big">${card(c)}<div><h2>${cardName(c)}</h2><p>${desc(c)}</p></div></div>${own&&c.sp?(cur(V)===p&&!V.pend&&V.left>0&&canRepair(p,own,c)?`<button data-act='${JSON.stringify({t:'repair',id:c.id})}'>Use spare in ${REG[own].n} (1 move)</button>`:'<p>Spare. Tap on your turn to fill a gap for 1 move. Wildcards need a real place to count towards a set.</p>'):''}${own&&c.t=='wild'&&cur(V)===p&&!V.pend&&room(p,c).some(r=>r!=own)?`<h3>Move for free to</h3><div class="opts">${room(p,c).filter(r=>r!=own).map(r=>`<button class="teal" data-act='${JSON.stringify({t:'move',id:c.id,r})}'>${REG[r].n} (${count(p,r)})</button>`).join('')}</div>`:''}${close}`}
 }else if(sel.k=='w'){
  const w=V.pend.w[V.you],src=P_(V,V.pend.src),no=p.hand.some(c=>c.k=='taknak'),nope=no&&w.need!='pick'&&w.need!='discard'?'<button class="teal" data-do="nope">Tak Nak!</button>':'',head=V.pend.k!='discard'?`<div class="big">${card({t:'act',k:V.pend.k,v:ACT[V.pend.k][1]})}<div>`:'';
  if(w.need=='pay'){const all=assets(p),got=sum(all.filter(c=>picks.has(c.id))),ok=got>=w.due||picks.size==all.length,{sim,win,key}=paymentPreview(p,src),confirmed=sel.confirm===key;
   h=`${head}<h2>Pay ${esc(src.name)} RM${w.due}</h2></div></div><div class="paySticky"><div class="paid"><b>RM${got} of RM${w.due}</b><span>${got>w.due?`RM${got-w.due} over`:got==w.due?'Exact':all.length==picks.size?'All in':`RM${w.due-got} short`}</span></div><button class="reviewToggle" data-review="1" aria-expanded="${!!sel.review}">${sel.review?'Hide':'View'} boards (${esc(src.name)}) ${badge(src)}${score(V,src)!=score(V,sim)?' → '+badge(sim):''}</button>${win?`<div role="alert" class="winAlert">${esc(src.name)} wins if you pay this way!</div>`:''}</div>
 ${sel.review?reviewBoard(src,sim)+V.players.filter(q=>q!==src&&q!==p).map(q=>reviewBoard(q,q)).join(''):''}
 ${payGroups(p,src,sim)}<button data-do="pay" ${ok?'':'disabled'}>${win&&confirmed?'Confirm winning payment':all.length?`Pay RM${got}`:'I have nothing'}</button>${nope}`}
  if(w.need=='ok')h=attack(p,src,no);
  if(w.need=='pick')h=`<h2>${esc(P_(V,w.from).name)}'s secrets</h2><div class="grid">${P_(V,w.from).hand.map(c=>card(c,`data-take="${c.id}"`)).join('')}</div>`;
  if(w.need=='discard')h=`<h2>Discard ${w.n}</h2><div class="grid">${p.hand.map(c=>card(c,`data-pick="${c.id}" aria-pressed="${picks.has(c.id)}"`,picks.has(c.id)?'pick':'')).join('')}</div><button data-do="discard" ${picks.size==w.n?'':'disabled'}>Throw away ${picks.size}/${w.n}</button>`;
 }else{
  const c=p.hand.find(c=>c.id==sel.id);let b='';
  const opt=(t,a,k='')=>`<button class="${k}" data-act='${JSON.stringify(a)}'>${t}</button>`;
  if(mine){
   if(c.t=='place')b+=full(p,c.r)?opt('Keep as a spare',{t:'place',id:c.id})+'<p class="why">'+REG[c.r].n+' is finished, so no extra star.</p>':opt('Visit '+cardName(c),{t:'place',id:c.id});
   if(c.t=='wild')b+=`<div class="opts">${playableWildRegs(p,c).map(r=>opt(!anchored(p,r)?`${REG[r].n} (Tol only)` : full(p,r)?`Keep as a spare in ${REG[r].n}`:`${REG[r].n} (${count(p,r)})`,{t:'place',id:c.id,r},'teal')).join('')}</div>`;
   if(c.t=='act'&&c.k!='taknak'){
    if(!legal(V,p,c))b+=`<p class="why">${whyNot(c)}</p>`;
    else if(['rempit','swap','gajah'].includes(c.k)){
     const them=V.players.filter(x=>x!==p).map(x=>[x,Object.keys(REG).filter(r=>x.reg[r].length&&full(x,r)==(c.k=='gajah')).flatMap(r=>c.k=='gajah'?mainSet(x,r):x.reg[r])]).filter(x=>x[1].length);
     if(c.k=='swap'&&!sel.card)b+='<h3>Pick a place to take</h3>';b+=sel.card?trade(p,c)
     :them.map(([x,cs])=>`<h3>${esc(x.name)}</h3>${byReg(x,cs,q=>card(q,c.k=='swap'?`data-first="${q.id}" data-to="${x.id}"`:`data-act='${JSON.stringify({t:'play',id:c.id,to:x.id,card:q.id})}'`))}`).join('');
    }else{const t=targets(c);b+=t?`<div class="opts">${t.map(([l,a])=>opt(l,a)).join('')}</div>`:opt('Play it',{t:'play',id:c.id})}
   }
   if(['cash','act'].includes(c.t)&&!sel.card)b+=opt(`Bank RM${c.v}`,{t:'bank',id:c.id},c.t=='cash'?'':'b2');
  }
  else if(!V.win)b+=`<p class="why">${cur(V)!==p?`It is ${esc(cur(V).name)}'s turn.`:V.pend?'Waiting for a reply.':'No moves left.'}</p>`;
  h=c.k==="swap"&&mine&&legal(V,p,c)?b+close:`<div class="big">${card(c)}<div><h2>${cardName(c)}</h2><p>${desc(c)}</p></div></div>${b}${close}`;
 }
 if(sel&&sel.k=='w'&&V.clock!=null)h=`<p class="why"><b class="sec"></b></p>`+h;
 X.innerHTML=h;secs();X.scrollTop=top;
}
// a region's cards under one header showing how complete it is
const count=(p,r)=>`${tollCount(p,r)}/${REG[r].size}`;
const group=(r,num,note,cards,cls='')=>`<div class="pg ${cls}"><h3 style="background:${r?REG[r].c:'#0b7f80'}"><span>${r?REG[r].n:'Bank'}</span><span class="num">${frac(num)}</span></h3>${note?`<p>${note}</p>`:''}<div class="grid">${cards}</div></div>`;
const byReg=(x,cs,f)=>`<div class="pgs">${Object.keys(REG).filter(r=>cs.some(c=>x.reg[r].includes(c))).map(r=>group(r,count(x,r)+(full(x,r)?' ★':'')+spareLabel(x,r),`${ladder(x,r)}${x.id!=V.you?` You have ${count(my(),r)}.`:''}`,cs.filter(c=>x.reg[r].includes(c)).map(f).join(''))).join('')}</div>`;
function trade(p,c){
 const o=P_(V,sel.to),back='<button class="b2" data-do="back">Back</button>';
 if(!sel.mine){
  const take=assets(o).find(x=>x.id===sel.card);
  const choices=Object.keys(REG).filter(r=>!full(p,r)).flatMap(r=>p.reg[r]);
  return `<h3>Get ${esc(cardName(take))} from ${esc(o.name)}</h3><p>Pick one to give</p>${byReg(p,choices,m=>card(m,`data-mine="${m.id}"`))}${back}`;
 }
 const action={t:'play',id:c.id,to:o.id,card:sel.card,mine:sel.mine};
 return swapBrief(o,afterSwap(o,sel.card,p,sel.mine),true)+`<div class="ask">${back}<button data-act='${JSON.stringify(action)}'>Swap</button></div>`;
}
function bankStacks(bank){
 const groups=new Map();
 for(const c of bank){if(!groups.has(c.v))groups.set(c.v,[]);groups.get(c.v).push(c)}
 return `<section class="paybank"><h3>Bank <span>RM${sum(bank)}</span></h3>${[...groups].sort(([a],[b])=>a-b).map(([v,cards])=>{
  const n=cards.filter(c=>picks.has(c.id)).length,max=cards.length;
  return `<div class="cashrow ${n?'chosen':''}" style="--note:${CASH[v]||'#df9d42'}">
   <button class="note" data-plus="${v}" aria-label="Add RM${v}" ${n===max?'disabled':''}><span class="pile${max>1?' multi':''}">RM${v}</span></button>
   <button data-minus="${v}" aria-label="Remove one RM${v} card" ${n?'':'disabled'}>−</button>
   <span class="qty" aria-label="${n} of ${max} selected">${n} / ${max}</span>
   <button data-plus="${v}" aria-label="Add one RM${v} card" ${n===max?'disabled':''}>+</button></div>`
 }).join('')}</section>`
}
function previewPayment(cards, to, chosen) {
  const sim = previewBoard(to);
  for (const c of wildLast(cards.filter((c) => chosen.has(c.id)))) gain(sim, c);
  return sim;
}

function paymentPreview(p, to) {
  const sim = previewPayment(assets(p), to, picks);
  const key = JSON.stringify([V.pend.src, V.rule, [...picks], sim.reg]);
  return { sim, win: score(V, sim) >= V.rule.n, key };
}
function reviewBoard(to, sim) {
  const list = Object.keys(REG).filter((r) => sim.reg[r].length);
  return `<div class="reviewBoard"><b>${esc(to.name)} bank: RM${sum(to.bank)}${sum(sim.bank) != sum(to.bank) ? ' → RM' + sum(sim.bank) : ''}</b>
 ${
   list
     .map(
       (r) =>
         `<div style="--region:${REG[r].c}"><b>${REG[r].n} ${count(to, r)}${count(to, r) != count(sim, r) ? ' → ' + count(sim, r) : ''}${spareLabel(sim, r)}${full(sim, r) ? ' ★' : !anchored(sim, r) ? ' (Tol only)' : ''}</b><br>${laid(
           sim,
           r,
         )
           .map((c) => `${picks.has(c.id) ? '+ ' : ''}${esc(cardName(c))}${c.sp ? ' (spare)' : ''}`)
           .join(', ')}${sim.mkt[r] ? ' + Pasar Malam' : ''}</div>`,
     )
     .join('') || '<p>No places yet.</p>'
 }</div>`;
}
function payGroups(p, to, sim) {
  const cards = assets(p);
  const reward = r => V.rule.k === 'regions' ? '+1 set' : '+' + REG[r].size + '★';
  const f = (c) => {
      // Compare the same payment with and without this card. Wildcards can change destinations.
      const selected = picks.has(c.id);
      const alternate = new Set(picks);
      if (selected) alternate.delete(c.id);
      else alternate.add(c.id);
      const other = previewPayment(cards, to, alternate);
      const before = selected ? other : sim;
      const after = selected ? sim : other;
      const wins = score(V, before) < V.rule.n && score(V, after) >= V.rule.n;
      const gains = Object.keys(REG).filter(r => full(after,r) && !full(before,r));
      const note = wins ? 'Opponent wins!' : gains.length
        ? gains.map(r => (REG[r].sh || REG[r].n) + ' ' + reward(r)).join(', ')
        : c.sp ? 'Spare' : '';
      return card(c, `data-pick="${c.id}" aria-pressed="${selected}"`, selected ? 'pick' : '').replace(
        '</button>',
        note ? `<span class="giveRisk">${note}</span></button>` : '</button>',
      );
    },
    out = p.bank.length ? [bankStacks(p.bank)] : [];
  const ends = Object.keys(REG)
    .filter((r) => full(sim, r) && !full(to, r))
    .map(r => REG[r].n + " " + reward(r));
  if (ends.length)
    out.unshift(
      `<p class="wrn hot" style="grid-column:1/-1">${esc(to.name)} gets ${ends.join(' and ')}.</p>`,
    );
  for (const r in REG) {
    const a = p.reg[r];
    if (!a.length) continue;
    const n = tollCount(p, r),
      z = REG[r].size,
      give = a.filter((c) => picks.has(c.id)),
      rest = a.filter((c) => !picks.has(c.id)),
      was = full(p, r),
      remaining = tollCount({ ...p, reg: { [r]: rest } }, r),
      still = full({ ...p, reg: { [r]: rest } }, r),
      tn = tollCount(sim, r),
      fin = give.length && !full(to, r) && full(sim, r);
    out.push(
      group(
        r,
        give.length ? `${n}/${z} → ${remaining}/${z}` : `${n}/${z}${was ? ' ★' : ''}`,
        `${esc(to.name)} ${tn}/${z}`,
        a.map(f).join(''),
        (was && !still) || fin ? 'bad' : was ? 'ful' : '',
      ),
    );
  }
  return `<div class="pgs">${out.join('')}</div>`;
}
const whyNot=c=>c.k in TOLL?(V.event=='banjir'?'Toll roads closed this round.':TOLL[c.k]?`You have no places in ${TOLL[c.k].map(r=>REG[r].n).join(' or ')}.`:'You have no places yet.'):({rempit:V.event=='jem'?'Blocked by the jam this round.':'Nothing to steal.',swap:V.event=='jem'?'Blocked by the jam this round.':'You both need a place in an unfinished region.',
 bawang:'All rival hands are empty.',monyet:'All rival banks are empty.',gajah:'No rival has a finished region.',sapu:'No finished region to take.',pasar:'No finished region.'})[c.k]||'No target.';
const desc=c=>c.t=='place'?`${REG[c.r].n}. ${REG[c.r].size} places, ${REG[c.r].size} stars. Toll: ${REG[c.r].fee.map(f=>'RM'+f).join(', ')}.`:c.t=='wild'?(DUO[c.k]?`Counts for ${DUO[c.k].map(r=>REG[r].n).join(' or ')}.`:'Counts for any region.')+' Worth RM'+c.v+' for payments. Play anytime and collect tolls; needs a real place to earn stars. Move to another matching active region for free.':c.t=='cash'?'Money.':ACT[c.k][3];
const RULES=rule=>`<h2>How to play</h2><p><b>Goal:</b> first to ${ruleTxt(rule)}. The host can change this before the game. A finished region gives one star per place it needs. Extra places can go down as spares: no star, no extra toll, but you can pay with them. Pasar Malam raises a toll but gives no stars.</p><ul><li>Everyone is dealt 5 cards. Draw 2 each turn, or 5 if your hand is empty. In 1v1 only, the starting player skips the opening draw and still gets 3 moves.</li><li>Make up to 3 moves, every turn: visit a place, play an action, or bank a money or action card.</li><li>Places and Wildcards can never go in the bank. They only go on the table.</li><li>Two-region Wildcards count for either region shown. The other Wildcards count for any region. Play Wildcards even without a matching place; each is worth RM2 for payments. Wildcards alone can collect tolls, but a matching real place is needed to earn stars. Move a Wildcard to another eligible region for free. After Gajah, tap a spare on your turn to repair the main set for one move. Only one set per colour scores.</li><li>Payments come from your bank or your places. No change is given. If you are broke, you pay what you have.</li><li>Places and Wildcards that change hands go straight onto the new owner's table. A received Wildcard without a matching real place still earns tolls and can be used for payments. Add a real place to score stars.</li><li>End your turn with at most 7 cards.</li><li>When the draw pile runs out, the used pile is shuffled and becomes the new draw pile.</li><li>The host can set a timer, or turn it off. If time runs out, you lose one move and the clock starts again. If you were asked something, the game answers for you, and it never spends your Tak Nak! card.</li><li>When you run out of moves, your turn ends by itself after 3 seconds. Opening a card pauses the countdown.</li>${rule.ev?`<li>Every round after the first brings new conditions, such as a flood that closes the toll roads. Each one comes up once before any repeats.</li>`:''}<li>If nobody reaches the target by the end of round ${LAST}, whoever is closest wins.</li></ul><h3>Action cards</h3><ul><li><b>Tol! x8</b> Every rival pays the toll for one region. Each card names the two regions it works for.</li>${Object.entries(ACT).filter(([k,a])=>a[2]&&(!(k in TOLL)||k==='tone')).map(([,a])=>`<li><b>${a[0]} x${a[2]}</b> ${a[3]}</li>`).join('')}</ul>`;

function reSet(q){ // redraw the settings wherever they are showing
 $('ruleHome').innerHTML=setBox();const at=info=='win'?'sheet':$('lobby').hidden?'ruleHome':'lobby';if(at=='sheet')sheet();else if(at=='lobby'&&NET.host)NET.lobby();const f=document.querySelector(`#${at} ${q}`);if(f)f.focus()}
function send(a){if(NET.host)NET.apply(V.you,a);else NET.send({t:'do',a})}
document.addEventListener('click',e=>{
 if(e.target==$('veil')&&info=='win')return RW.start();
 if(e.target==$('veil')&&(!sel||sel.k!='w')){sel=info=null;if(V)sheet();else $('veil').hidden=true;return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.review){sel.review=!sel.review;sel.confirm=null;sheet();$('sheet').scrollTop=0;return}
 if(sel?.n=='pay'&&(d.pick||d.plus||d.minus))sel.confirm=null;
 if(d.learn)return learnStep(d.learn);if(d.rule){const r={...NET.rule};if(d.rule=='ev')r.ev=!r.ev;else if(d.rule=='k'){r.k=r.k=='stars'?'regions':'stars';r.n=r.k=='stars'?8:3}else r.n+=d.rule=='+'?1:-1;NET.rule=okRule(r);store.set('rule',NET.rule);
  reSet(`[data-rule="${d.rule}"]`)}
 if(d.time!=null){const i=TIMES.indexOf(NET.limit/1000),n=d.time=='0'?(NET.limit?0:30):TIMES[Math.max(0,Math.min(TIMES.length-1,i+ +d.time))];NET.limit=n*1000;store.set('clock',n);reSet(`[data-time="${d.time}"]`)}
 else if(d.card){sel={id:d.card};sheet()}
 else if(d.see){info={see:d.see};sheet()}
 else if(d.opp){info={opp:d.opp};sheet()}
 else if(d.first){sel={...sel,card:d.first,to:d.to};sheet();$('sheet').scrollTop=0}
 else if(d.mine){sel={...sel,mine:d.mine};sheet();$('sheet').scrollTop=0}
 else if(d.do=='back'){if(sel.mine)delete sel.mine;else delete sel.card;sheet();$('sheet').scrollTop=0}
 else if(d.plus||d.minus){
  if(V?.pend?.w[V.you]?.need!='pay')return;
  const cards=my().bank.filter(c=>c.v===Number(d.plus||d.minus));
  const c=d.plus?cards.find(x=>!picks.has(x.id)):cards.reverse().find(x=>picks.has(x.id));
  if(c){if(d.plus)picks.add(c.id);else picks.delete(c.id);sheet()}
 }
 else if(d.pick){const w=V.pend&&V.pend.w[V.you];if(!picks.delete(d.pick)){if(w&&w.need=='discard'&&picks.size>=w.n)picks.delete([...picks][0]);picks.add(d.pick)}sheet()}
 else if(d.take)send({t:'reply',pick:d.take});
 else if(d.act){sel=info=null;sheet();send(JSON.parse(d.act))}
 else if(d.pace){pace=d.pace;store.set('pace',pace);sheet()}
 else if(d.do){const k=d.do;
  if(k=='close'){sel=info=null;if(V)sheet();else $('veil').hidden=true}
  if(k=='rules'){lessonIndex=0;lessonFull=false;$('sheet').scrollTop=0}if(['menu','log','rules'].includes(k)){info=k;sheet()}
  if(k=='rewind')RW.start();
  if(k=='mute'){mute=!mute;store.set('mute',mute);if(!mute){wake();beep(660,880)}render()}if(k=='chat')CHAT.toggle(!CHAT.open);if(k=='fb')FB.ask();if(k=='fblist')FB.show()
  if(k=='end')send({t:'end'});if(k=='ok')send({t:'reply',ok:1});if(k=='nope')send({t:'reply',nope:1});
  if(k=='pay'&&V.pend?.w[V.you]?.need=='pay'){
   const {win,key}=paymentPreview(my(),P_(V,V.pend.src));
   if(win&&sel.confirm!==key){sel.confirm=key;sheet();return}
   send({t:'reply',pay:[...picks]})
  }if(k=='discard')send({t:'reply',discard:[...picks]});
  if(k=='quit'){store.del('save');store.del('seat');NET.close();history.replaceState(null,'',location.pathname);setTimeout(()=>location.reload(),350)}
  if(k=='again')NET.start();
  if(k=='sub'){NET.sub(info.opp);info=null;sheet()}
 }
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&(!sel||sel.k!='w')&&info!='win'){sel=info=null;if(V)sheet();else $('veil').hidden=true}});

const NORELAY='Cannot reach the game servers. Check your internet, turn off any VPN or ad blocker, or try mobile data.',AWAY=45000;
// Only bump VER for incompatible multiplayer changes.
const VER=7,OLDME='You have an old version of the game. Refresh the page, then join again.',OLDHOST='The host has an old version of the game. Ask them to refresh and open a new room, then try again.',VTXT=`<p class="ver">Version ${VER}</p>`;
const NET={limit:window.JK_CLOCK||1000*(TIMES.includes(store.get('clock'))?store.get('clock'):30),due:0,clk:0,host:false,code:'',seats:[],rule:okRule(store.get('rule')),G:null,link:null,conns:{},timer:0,beat:0,ver:0,
 save(){if(this.G&&!this.G.win)store.set('save',{code:this.code,seats:this.seats,limit:this.limit,talk:this.talk,talkN:this.talkN,G:this.G});else store.del('save')},
 talk:[],talkN:0,rate:{},
 // a chat message from a player: check it, slow down spam, then pass it to everyone
 talkIn(id,m){const s=this.seats.find(s=>s.id==id),x=cleanChat(m.x),now=Date.now(),q=(this.rate[id]||[]).filter(t=>now-t<8000);if(!s||!x||q.length>7)return;const i=String(m.i).slice(0,20);if(this.talk.some(t=>t.i==i))return;q.push(now);this.rate[id]=q;
  const o={n:++this.talkN,i,p:id,name:s.name,ava:s.ava,x};this.talk.push(o);this.talk=this.talk.slice(-40);for(const c in this.conns)this.to(c,{t:'chat',m:o});CHAT.add(o)},
 talkTo(id){if(this.talkN)this.to(id,{t:'talk',l:this.talk,n:this.talkN})},
 begin(code){this.talk=[];this.talkN=0;this.rate={};CHAT.reset();this.host=true;this.code=code||'';this.seats=[{id:'p0',name:me.name,ava:me.ava,pic:me.pic,token:me.token}]},
 bump(){this.ver=Math.max(this.ver+1,Date.now())},
 to(id,m){const c=this.conns[id];if(c)this.link.send(c.cid,m)},
 lobbyMsg(){return{t:'lobby',ver:VER,n:this.ver,code:this.code,rule:this.rule,limit:this.limit,seats:this.seats.map(({id,name,ava,bot})=>({id,name,ava,bot}))}},
 view(id){return{...viewFor(this.G,id),lim:this.limit,clock:this.limit&&this.humans().length?Math.max(0,this.due-Date.now()):null}},
 humans(){const G=this.G,on=i=>{const p=P_(G,i);return!p.bot&&!p.off};return G.win?[]:(G.pend?Object.keys(G.pend.w):[cur(G).id]).filter(on)},
 tick(){clearTimeout(this.clk);if(!this.limit||!this.humans().length)return;this.clk=setTimeout(()=>{const late=Date.now()-this.due;if(late>10000||late<0)this.due=Date.now()+NET.limit;else{timeUp(this.G,this.humans());this.due=Date.now()+NET.limit}this.push()},Math.max(0,this.due-Date.now())+700)},
 give(id){this.to(id,this.G?{t:'state',ver:VER,n:this.ver,v:this.view(id)}:{...this.lobbyMsg(),you:id})},
 async open(){ // host side
  this.link=await relay(this.code,'h',(cid,m)=>{
   if(!m||typeof m!='object'||!/^[a-z0-9]{6,20}$/.test(cid))return;const id=Object.keys(this.conns).find(i=>this.conns[i].cid==cid);
   if(id){this.conns[id].seen=Date.now();
    if(m.t=='join'){this.give(id);this.talkTo(id)}else if(m.t=='chat')this.talkIn(id,m);else if(m.t=='fb')FB.from(id,m);else if(m.t=='bye'){delete this.conns[id];this.gone(id)}
    else if(m.t=='do'&&this.G&&!P_(this.G,id).off)this.apply(id,m.a);return}
   if(m.t!='join'){if(m.t!='bye')this.link.send(cid,{t:'who'});return}
   const no=msg=>this.link.send(cid,{t:'no',msg,ver:VER});if(m.ver!=VER)return no((m.ver|0)>VER?OLDHOST:OLDME);const tok=String(m.token).slice(0,60);let s=this.seats.find(s=>s.id!='p0'&&s.token&&s.token==tok);
   if(!s){if(this.G)return no('That game has already started.');if(this.seats.length>4)return no('That room is full.');
    let n=0;while(this.seats.some(s=>s.id=='p'+n))n++;s={id:'p'+n,token:tok,name:String(m.name||'Friend').slice(0,14),ava:(m.ava|0)%AVN.length};this.seats.push(s)}
   s.pic=okPic(m.pic);
   this.conns[s.id]={cid,seen:Date.now()};this.faces();this.away(s.id,false);this.G?this.push():this.lobby();this.talkTo(s.id);
  });
  await wait(this.link.ready,20000,NORELAY).catch(e=>{if(this.G)return;this.link.close();throw e});
  if(!this.G)this.lobby();let tick=Date.now();clearInterval(this.beat);
  this.beat=setInterval(()=>{const now=Date.now(),slept=now-tick>12000;tick=now;for(const id in this.conns){const c=this.conns[id];if(slept)c.seen=now;if(now-c.seen>AWAY){delete this.conns[id];this.gone(id)}else this.to(id,{t:'hb',n:this.ver,c:this.talkN})}},4000);
 },
 faces(){PICS=Object.fromEntries(this.seats.filter(s=>s.pic).map(s=>[s.id,s.pic]));for(const id in this.conns)this.to(id,{t:'pics',p:PICS})}, // sent once per change, not with every move
 gone(id){if(this.G)this.away(id,true,1);else{this.seats=this.seats.filter(s=>s.id!=id);this.faces();this.lobby()}},
 away(id,off,go){const p=this.G&&P_(this.G,id);if(p&&!!p.off!=off){p.off=off;if(go)this.push()}},
 sub(id){const p=P_(this.G,id);p.off=!p.off;this.push()},
 lobby(){this.bump();for(const id in this.conns)this.give(id);lobbyView(this.lobbyMsg(),true)},
 start(){const series=this.G?.win?this.G.series:null;this.faces();seen=0;had.clear();shownWin=false;sel=info=null;const live=s=>s.bot||s.id=='p0'||this.conns[s.id];this.G=newGame(this.seats.map(s=>({...s,off:!live(s)})),this.rule);if(series)this.G.series={...series};const show=calm.matches||window.JK_FAST?0:S_(3700+DEAL*this.G.players.reduce((n,p)=>n+p.hand.length,0));this.hold=Date.now()+show;this.due=this.hold+NET.limit;this.push()},
 apply(id,a){let e;const was=this.G.deck.length;try{e=act(this.G,id,a)}catch(x){e='That move did not work';console.error(x)}if(!e){const more=this.G.deck.length>was&&!calm.matches&&!window.JK_FAST?S_(4600):0;this.hold=Date.now()+more;this.due=this.hold+(window.JK_FAST?0:1500)+NET.limit;this.push()}else if(id=='p0')render();else this.give(id)},
 push(){const G=this.G;if(G.win)this.bump();this.save();for(const id in this.conns)this.give(id);V=JSON.parse(JSON.stringify(this.view('p0')));this.tick();render();
  clearTimeout(this.timer);if(G.win)return;const auto=i=>{const p=P_(G,i);return p.bot||p.off},id=G.pend?Object.keys(G.pend.w).find(auto):auto(cur(G).id)?cur(G).id:null;
  if(id){const a=bot(G,id);this.timer=setTimeout(()=>this.apply(id,a),window.JK_FAST||S_(G.pend?2200:a.t=='end'?2300:3000)+Math.max(0,(this.hold||0)-Date.now()))}},
 async join(code){ // guest side
  this.host=false;this.code=code;this.ver=0;CHAT.reset();const cid=rid(),hello=()=>this.link.send('h',{t:'join',ver:VER,name:me.name,ava:me.ava,pic:me.pic,token:me.token});let last=0,got,bad;const first=new Promise((y,n)=>{got=y;bad=n});first.catch(()=>{});
  this.link=await relay(code,cid,(f,m)=>{
   if(f!='h'||!m)return;last=Date.now();
   if(m.t=='no'){this.close();if((m.ver|0)<VER&&/was updated|old version/.test(m.msg))m.msg=OLDHOST;const old=/old version/.test(m.msg);if(!old)store.del('seat');V=null;bad(new Error(m.msg));fail(m.msg);return}
   if(m.t=='who'||m.t=='hb'&&(m.n>this.ver||(m.c|0)>CHAT.n))return hello();
   if(m.t=='chat')return CHAT.add(m.m);if(m.t=='fbok')return FB.sent(m.i);if(m.t=='talk')return CHAT.all(m.l,m.n);
   if(m.t=='pics'){PICS=m.p&&typeof m.p=='object'?m.p:{};if(V)render();else if(this.L)lobbyView(this.L,false);return}
   if(!['lobby','state'].includes(m.t)||m.n<this.ver)return;
   if(m.ver!=VER){const msg=(m.ver|0)>VER?OLDME:OLDHOST;this.close();V=null;bad(new Error(msg));fail(msg);return}
   this.ver=m.n;got();
   if(m.t=='lobby'){store.set('seat',code);this.L=m;lobbyView(m,false)}
   else{store.set('seat',code);if(V&&V.win&&!m.v.win){seen=0;had.clear();shownWin=false;sel=info=null}V=m.v;render()}
  });
  try{await wait(this.link.ready,20000,NORELAY);$('netmsg').textContent='Knocking on room '+code+'...';hello();const k=setInterval(hello,3000);
   await wait(first,20000,'No answer from room '+code+'. Check the code, and ask the host to keep the game open on screen. Everyone should refresh to get the newest version.').finally(()=>clearInterval(k))}
  catch(e){this.close();throw e}
  clearInterval(this.beat);this.beat=setInterval(()=>{this.link.send('h',{t:'hb'});if(V&&Date.now()-last>15000)$('news').innerHTML='<span>Line buat hal. The host has gone quiet. Waiting for them to come back...</span>'},4000);
 },
 send(m){this.link.send('h',m)},close(){clearInterval(this.beat);if(this.link){const l=this.link;if(!this.host)l.send('h',{t:'bye'});setTimeout(()=>l.close(),250)}}
};
const mk=()=>[...Array(5)].map(()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');
const addBot=()=>{const used=NET.seats.map(s=>s.ava),a=[1,2,3,0,5,6,4].find(i=>!used.includes(i))??1;let n=0;while(NET.seats.some(s=>s.id=='p'+n))n++;NET.seats.push({id:'p'+n,name:AVN[a]+' bot',ava:a,bot:true})};
// ===== Rewind: from the winner screen, the last lap of turns is undone on the real table, newest move first. Each player watches on their own screen =====
const RW={on:false,full:null,v:null,x:null,i:0,t:0,run:false,
 can(){return!!(V&&V.win&&Array.isArray(V.un)&&V.un.length)},
 start(){
  if(!this.on){if(!this.can())return;this.full=V}
  const moves=this.full.un;this.frames=[this.full];
  for(let i=moves.length-1;i>=0;i--)this.frames.unshift(undo(this.frames[0],moves[i]));
  this.on=true;this.run=true;info=sel=null;$('veil').hidden=true;$('rw').hidden=false;$('game').classList.add('rw');
  this.seek(0);this.wait(900)
 },
 wait(ms){clearTimeout(this.t);this.t=setTimeout(()=>this.step(),S_(ms))},
 step(){if(!this.on||!this.run)return;this.seek(this.i+1,true);
  if(this.run)this.wait(1750+Math.min(this.x.d.length,8)*120+Math.max(0,this.x.l.length-1)*600)},
 seek(index,animate=false){
  clearTimeout(this.t);const was=spots(),n=this.frames.length-1;
  this.i=Math.max(0,Math.min(n,index));if(this.i===n)this.run=false;
  const x=this.x=this.full.un[this.i-1]||null;
  this.v=V=this.frames[this.i];render();$('mid').scrollTop=0;
  if(!x)return;
  const moved=new Set(x.d.filter(m=>m[3][0]=='r').map(m=>m[0].id));
  document.querySelectorAll('[data-prop],#mine [data-see]').forEach(el=>{if(moved.has(el.dataset.prop||el.dataset.see))el.closest('.lot,.reg')?.classList.add('arrival')});
  if(animate)try{this.fly(x,was)}catch(e){console.error(e)}
 },
 fly(x,was){if(calm.matches||document.hidden)return;
  const now=spots(),me_=V.you,at=(m,w,id)=>w=='d'?m.deck:w=='u'?m.used:w[0]=='r'?m[id]:w.slice(1)!=me_?m['@'+w.slice(1)]:w[0]=='b'?m.bank:m[id],kind=w=>w=='d'||w=='u'||w[0]=='r'?0:w.slice(1)!=me_?'seat':w[0]=='b'?'bank':0;let n=0;
  for(const[c,fr,,to]of x.d){if(n>7)break;if(fr[0]=='m'||to[0]=='m')continue;
   const shut=w=>w=='d'||w[0]=='h'&&w.slice(1)!=me_,b=at(now,to,c.id),own=!kind(to)&&to!='d'&&to!='u';
   fly(at(was,fr,c.id),b,shut(fr)&&shut(to)?'':card(c),S_(100)*n++,{from:kind(fr),to:kind(to),hide:own&&b?b.e:null,pile:!own})}},
 say(){const x=this.x;return x?x.l.map(([p,t])=>line({p,txt:t})).join('<br>')||('<b>'+esc(P_(V,x.p).name)+'</b> ends the turn'):'Start of replay'},
 bar(){const n=this.frames.length-1;$('rwt').textContent='Round '+(this.x?.round||V.round)+'    '+this.i+'/'+n;
  $('rwprev').disabled=!this.i;$('rwnext').disabled=this.i===n;
  $('rwp').textContent=this.run?'Pause':this.i===n?'Again':'Play'},
 // keep=false: a new game has arrived, so leave the table to it
 stop(keep=true){if(!this.on)return;this.on=this.run=false;clearTimeout(this.t);$('rw').hidden=true;$('game').classList.remove('rw');if(keep){V=prev=this.full;info='win';render()}this.frames=null;this.full=this.v=this.x=null}};
$('rwx').onclick=()=>RW.stop();
$('rwprev').onclick=()=>{RW.run=false;RW.seek(RW.i-1)};
$('rwnext').onclick=()=>{RW.run=false;RW.seek(RW.i+1)};
$('rwp').onclick=()=>{if(RW.i===RW.frames.length-1)return RW.start();RW.run=!RW.run;clearTimeout(RW.t);RW.bar();if(RW.run)RW.step()};
addEventListener('keydown',e=>{if(RW.on&&e.key=='Escape'){e.stopPropagation();RW.stop()}},true);

// ===== Chat: rooms only. The host passes messages on, so everyone sees them in the same order =====
const QUICK=['😂','😭','😡','👏','GG','Awal lah!'],cleanChat=x=>String(x??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').trim().slice(0,140);
const CHAT={list:[],wait:[],open:false,unread:0,n:0,
 reset(){this.list=[];this.wait=[];this.open=false;this.unread=0;this.n=0;this.paint()},
 mine(){return NET.host?'p0':V?V.you:NET.L&&NET.L.you},
 ok(m){return m&&typeof m=='object'&&typeof m.x=='string'?{n:m.n|0,i:String(m.i).slice(0,20),p:String(m.p).slice(0,4),name:String(m.name).slice(0,14),ava:(m.ava|0)%AVN.length,x:cleanChat(m.x)}:null},
 all(l,n){this.list=(Array.isArray(l)?l:[]).map(m=>this.ok(m)).filter(Boolean).slice(-40);this.n=n|0;this.wait=this.wait.filter(w=>!this.list.some(m=>m.i==w.i));this.paint()},
 add(m){m=this.ok(m);if(!m||m.n<=this.n)return;this.n=m.n;const own=this.wait.some(w=>w.i==m.i)||m.p==this.mine();this.wait=this.wait.filter(w=>w.i!=m.i);this.list.push(m);this.list=this.list.slice(-40);
  if(!own){beep(720,960);if(!this.shown()){this.unread++;this.pop(m)}}this.paint()},
 shown(){return this.open||$('game').hidden},
 say(x){x=cleanChat(x);if(!x)return;const i=rid();if(NET.host)return NET.talkIn('p0',{x,i});const w={i,x};this.wait.push(w);NET.send({t:'chat',x,i});setTimeout(()=>{if(this.wait.includes(w)){w.bad=true;this.paint()}},9000);this.paint()},
 pop(m){const s=$('say');clearTimeout(this.t);s.innerHTML=`<span class="av">${head({id:m.p,ava:m.ava})}</span><span><b>${esc(m.name)}</b> ${esc(m.x)}</span>`;s.hidden=true;void s.offsetWidth;s.hidden=false;this.t=setTimeout(()=>s.hidden=true,5000)},
 toggle(on){this.open=on;if(on){this.unread=0;$('say').hidden=true}this.paint();if(!on){settleAfterInput();$('chatin').blur()}level()},
 paint(){const room=!!NET.code&&$('home').hidden,game=!$('game').hidden,on=room&&(!game||this.open);document.documentElement.classList.toggle('room',room);$('chat').hidden=!on;if(!room||on)$('say').hidden=true;
  const b=document.querySelector('[data-do=chat]');if(b)b.innerHTML=chatLbl();if(!on)return;const L=$('chatlog'),end=L.scrollHeight-L.scrollTop-L.clientHeight<60||!L.childElementCount,me_=this.mine();
  L.innerHTML=this.list.map(m=>`<div class="cm${m.p==me_?' my':''}"><span class="av">${head({id:m.p,ava:m.ava})}</span><p><b>${esc(m.name)}</b>${esc(m.x)}</p></div>`).join('')+this.wait.map(w=>`<div class="cm my wt"><p>${esc(w.x)}${w.bad?`<button class="link" data-resend="${w.i}">Not sent. Try again</button>`:''}</p></div>`).join('')||'<p class="none">No messages yet.</p>';
  if(end||this.wait.length)L.scrollTop=L.scrollHeight}};
// feedback after a game. The site has no server, so it goes to the host's device and is kept there. Anyone can also share theirs as text
const MOOD=[['😍','Loved it'],['🙂','It was OK'],['😴','Boring']],FB={r:-1,x:'',i:'',w:0,last:{},
 all(){const l=store.get('feedback');return Array.isArray(l)?l:[]},
 keep(e){const l=this.all();if(!l.some(o=>o.i==e.i)){l.push(e);store.set('feedback',l.slice(-200))}this.count()},
 count(){const n=this.all().length;$('fbHome').hidden=!n;$('fbHome').textContent=`Feedback (${n})`},
 clean:x=>String(x??'').replace(/[\u0000-\u0009\u000b-\u001f]/g,'').trim().slice(0,400),
 make(name,m){return{i:String(m.i).slice(0,20),name:String(name).slice(0,14),r:MOOD[m.r]?m.r|0:-1,x:this.clean(m.x),v:VER,at:Date.now()}},
 from(id,m){const s=NET.seats.find(s=>s.id==id),now=Date.now();if(!s||!m.i||!(MOOD[m.r]||this.clean(m.x)))return; // a guest's feedback arrives at the host
  if(!this.all().some(o=>o.i==String(m.i).slice(0,20))){if(now-(this.last[id]||0)<3000)return;this.last[id]=now;this.keep(this.make(s.name,m))}NET.to(id,{t:'fbok',i:m.i})},
 text(e){return`${e.name}: ${MOOD[e.r]?MOOD[e.r].join(' ')+'. ':''}${e.x} (version ${e.v}, ${new Date(e.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})})`},
 open(h){$('fbx').innerHTML=h;$('fb').hidden=false},close(){clearInterval(this.w);$('fb').hidden=true},
 ask(){this.r=-1;this.i=rid();this.open(`<h2>How was the game?</h2><div class="md">${MOOD.map(([e,t],i)=>`<button class="b2" data-mood="${i}" aria-pressed="false"><span>${e}</span>${t}</button>`).join('')}</div><textarea id="fbt" maxlength="400" rows="4" placeholder="Bugs, ideas, anything" aria-label="Your feedback"></textarea><p class="sm" id="fbm" role="status"></p><button data-fb="send">Send</button><button class="b2" data-fb="close">Close</button>`)},
 send(){const m={t:'fb',i:this.i,r:this.r,x:this.clean($('fbt').value)};if(this.r<0&&!m.x){$('fbm').textContent='Pick a face or write something first.';return}
  this.mine=this.make(me.name||'Me',m);if(NET.host){this.keep(this.mine);return this.done(NET.code?'Saved with the feedback on this device.':'Saved on this device. Share it if you want someone else to read it.',!NET.code)}
  document.querySelector('[data-fb=send]').disabled=true;$('fbm').textContent='Sending...';clearInterval(this.w);let n=0;const go=()=>{if(n++>=4){clearInterval(this.w);return this.done('The host did not answer. They may have left. You can share your feedback instead.',true)}NET.send(m)};go();this.w=setInterval(go,window.JK_FAST?400:2500)},
 sent(i){if(i==this.i&&!$('fb').hidden){clearInterval(this.w);this.done('Sent to the host. Thank you!')}},
 done(t,share){this.open(`<h2>${share?'Your feedback':'Thank you!'}</h2><p>${t}</p>${share?'<button class="teal" data-fb="share">Share</button>':''}<button class="b2" data-fb="close">Close</button><p class="sm" id="fbm" role="status"></p>`)},
 async share(t){try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);$('fbm').textContent='Copied. Paste it anywhere.'}}catch(e){if(e.name!='AbortError')$('fbm').innerHTML=`<textarea rows="5" readonly>${esc(t)}</textarea>`}},
 show(){const l=this.all().reverse();this.open(`<h2>Feedback (${l.length})</h2>${l.length?`<div class="fl">${l.map(e=>`<div><b>${esc(e.name)}</b> ${MOOD[e.r]?MOOD[e.r].join(' '):''}${e.x?`<p>${esc(e.x)}</p>`:''}<small>Version ${e.v|0}, ${new Date(e.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div>`).join('')}</div><button class="teal" data-fb="all">Share or copy all</button><button class="b2" data-fb="del">Delete all</button>`:'<p>Nothing yet. It appears here when players in a room you host leave feedback.</p>'}<button class="b2" data-fb="close">Close</button><p class="sm" id="fbm" role="status"></p>`)}};
$('fb').onclick=e=>{if(e.target==$('fb')&&!$('fbt'))return FB.close();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.mood){FB.r=+d.mood;document.querySelectorAll('[data-mood]').forEach(x=>x.setAttribute('aria-pressed',x==b))}
 if(d.fb=='send')FB.send();if(d.fb=='close')FB.close();if(d.fb=='share')FB.share(FB.text(FB.mine));if(d.fb=='all')FB.share(FB.all().map(e=>FB.text(e)).join('\n'));
 if(d.fb=='del'){if(b.dataset.sure){store.del('feedback');FB.count();FB.show()}else{b.dataset.sure=1;b.textContent='Tap again to delete all'}}};
$('fbHome').onclick=()=>FB.show();FB.count();
const SPK=off=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${off?'<path d="M16 9.5l5 5M21 9.5l-5 5"/>':'<path d="M15.5 9a4 4 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>'}</svg>`;
const chatLbl=()=>`Chat${CHAT.unread?`<i class="un" aria-label="${CHAT.unread} new">${CHAT.unread>9?'9+':CHAT.unread}</i>`:''}`;
$('quick').innerHTML=QUICK.map(q=>`<button type="button" class="b2">${q}</button>`).join('');
$('quick').onclick=e=>{const b=e.target.closest('button');if(b)CHAT.say(b.textContent)};
// Do not dismiss the keyboard and move the button between pointer-down and click.
for(const btn of [$('chatform').querySelector('button'),$('quick')])btn.addEventListener('mousedown',e=>{if(document.activeElement===$('chatin')&&e.target.closest('button'))e.preventDefault()});
$('chatform').onsubmit=e=>{e.preventDefault();CHAT.say($('chatin').value);$('chatin').value=''};
$('chatlog').onclick=e=>{const b=e.target.closest('[data-resend]'),w=b&&CHAT.wait.find(w=>w.i==b.dataset.resend);if(w){CHAT.wait=CHAT.wait.filter(x=>x!=w);CHAT.say(w.x)}};
$('chatx').onclick=()=>CHAT.toggle(false);$('say').onclick=()=>CHAT.toggle(true);

function lobbyView(L,host){
 show('lobby');CHAT.paint();const link=location.protocol.startsWith('http')?location.origin+location.pathname+'#'+L.code:'';
 $('lobby').innerHTML=`<div><h2>${host?'Your room is open':'You are in'}</h2><div class="code" aria-label="Room code ${esc(L.code.split('').join(' '))}">${[...L.code].map(c=>'<span>'+esc(c)+'</span>').join('')}</div>${host&&link?'<button class="b2" id="copy">Copy invite link</button>':''}${L.seats.map(s=>`<div class="seat"><span class="av">${head(s)}</span><b>${esc(s.name)}</b>${host&&s.id!='p0'?`<button class="b2" data-kick="${esc(s.id)}">Remove</button>`:''}</div>`).join('')}${host?setBox():`<p>First to ${ruleTxt(okRule(L.rule))} wins. Timer: ${timeTxt(L.limit|0).toLowerCase()}. Round events: ${okRule(L.rule).ev?'on':'off'}.</p>`}${host?`<div class="row"><button class="teal" id="addbot" ${L.seats.length>4?'disabled':''}>Add a bot</button><button id="start" style="flex:1" ${L.seats.length<2?'disabled':''}>${L.seats.length<2?'Member tengah parking…':'Start the trip'}</button></div><p>Keep this page open.</p>`:'<p>Waiting for the host to start.</p>'}<button class="link" data-do="quit">Leave room</button>${VTXT}</div>`;
 if(!host)return;
 if($('copy'))$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('copy').textContent='Link copied'}catch{$('copy').textContent=link}};
 $('addbot').onclick=()=>{addBot();NET.lobby()};$('start').onclick=()=>NET.start();
 $('lobby').querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>{const id=b.dataset.kick,c=NET.conns[id];delete NET.conns[id];if(c)NET.link.send(c.cid,{t:'no',msg:'The host removed you.'});NET.seats=NET.seats.filter(s=>s.id!=id);NET.faces();NET.lobby()});
}

// ===== Home =====
const fail=m=>{show('home');NET.code='';CHAT.reset();$('netmsg').textContent=m;$('upd').hidden=m!=OLDME;$('host').disabled=$('join').disabled=false};
$('upd').onclick=()=>{const c=$('code').value.trim().toUpperCase();location.replace(location.pathname+'?game=sapu&v='+Date.now()+(/^[A-Z]{5}$/.test(c)?'#'+c:''))}; // a new address skips any saved copy of the page
$('verHome').textContent='Version '+VER;
const ready=()=>{me.name=$('nick').value.trim().slice(0,14)||AVN[me.ava];store.set('me',me)};
const avs=()=>{$('avs').innerHTML=AVN.map((n,i)=>i<4?'':`<button data-av="${i}" aria-label="${n}" aria-pressed="${!me.pic&&i==me.ava}">${ava(i)}</button>`).join('')+`<button id="own" aria-label="Use my own picture" aria-pressed="${!!me.pic}">${me.pic?`<img src="${me.pic}" alt="" style="background:${AVC[me.ava]}">`:'<span>+</span>'}</button>`;
 $('avs').querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{me.ava=+b.dataset.av;delete me.pic;avs()});$('own').onclick=()=>$('ownfile').click()};
$('ownfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const b=await createImageBitmap(f),q=document.createElement('canvas'),x=q.getContext('2d'),m=Math.min(b.width,b.height);q.width=q.height=112;
  const put=()=>x.drawImage(b,(b.width-m)/2,b.height>b.width?0:(b.height-m)/2,m,m,0,0,112,112);put();let u=q.toDataURL('image/webp',.8);if(!okPic(u)){x.fillStyle=AVC[me.ava];x.fillRect(0,0,112,112);put();u=q.toDataURL('image/jpeg',.8)}
  me.pic=okPic(u);avs()}catch{$('netmsg').textContent='Could not read that picture. Try a JPG or PNG.'}};
$('ruleHome').innerHTML=setBox();avs();$('nick').value=me.name;
$('solo').innerHTML=[1,2,3,4].map(n=>`<button class="teal" data-n="${n}" aria-label="Play against ${n} bot${n>1?'s':''}" style="flex:1;padding:6px">${n}</button>`).join('');
$('solo').querySelectorAll('button').forEach(b=>b.onclick=()=>{ready();NET.begin();for(let i=0;i<+b.dataset.n;i++)addBot();NET.start()});
$('how').onclick=()=>{lessonIndex=0;lessonFull=false;$('veil').hidden=false;learnStep(0)};
// Only check on an explicit new room request. Never poll during play or rematches.
async function checkRelease(code){
 if(!/^https?:$/.test(location.protocol)||INAPP||V||NET.code||(code&&store.get('seat')===code))return false;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),2400);
 try{
  const url=new URL(location.pathname,location.origin);url.searchParams.set('release',Date.now());
  const res=await fetch(url,{cache:'no-store',signal:ctl.signal});
  if(!res.ok)return false;
  const page=await res.text(),next=Number(page.match(/const BUILD=(\d+);/)?.[1]);
  if(!(next>BUILD)||V||NET.code||$('home').hidden)return false;
  // Preserve the exact request across one cache-busting reload.
  const key=String(Date.now())+'-'+rid();
  sessionStorage.setItem('ssLaunch',JSON.stringify({key,code,at:Date.now()}));
  url.searchParams.set('launch',key);url.hash=code;
  location.replace(url.href);return true
 }catch{return false}finally{clearTimeout(timer)}
}
let checking=false;
const guard=(f,code='')=>async()=>{if(checking)return;ready();$('host').disabled=$('join').disabled=true;$('upd').hidden=true;$('netmsg').textContent='Connecting...';
 checking=true;
 try{
  if(!resumeLaunch&&await checkRelease(code))return;
  if($('home').hidden||V)return;
  await f()
 }catch(e){fail(e.message)}finally{checking=false;resumeLaunch=false}
};
$('host').onclick=guard(()=>{NET.begin(mk());return NET.open()});
$('join').onclick=()=>{const c=$('code').value.trim().toUpperCase();if(!/^[A-Z]{5}$/.test(c))return $('netmsg').textContent='Room codes are 5 letters.';guard(()=>NET.join(c),c)()};
$('code').onkeydown=e=>{if(e.key=='Enter')$('join').click()};
const old=store.get('save');if(old?.G?.players)for(const p of old.G.players)for(const r in p.reg)if(REG[r]&&p.reg[r].some(c=>c.sp===undefined)&&p.reg[r].length>REG[r].size){const oldCards=p.reg[r];p.reg[r]=[];for(const c of oldCards)insertPlace(p,r,c)}
if(old&&old.G&&old.G.players.every(p=>REG.kn&&p.reg.kn)&&[...old.G.deck,...old.G.disc,...old.G.players.flatMap(p=>[...p.hand,...assets(p)])].every(c=>c.t=='cash'||c.t=='wild'&&(c.k=='wild'||DUO[c.k])||PLACE[c.k]&&REG[c.r]||ACT[c.k])){$('resume').hidden=false;$('resume').onclick=()=>{NET.host=true;Object.assign(NET,old);NET.talk=NET.talk||[];NET.talkN|=0;CHAT.all(NET.talk,NET.talkN);NET.faces();me.name=old.seats[0].name;for(const p of NET.G.players)if(!p.bot&&p.id!='p0')p.off=true;seen=NET.G.seq;NET.hold=Date.now()+(calm.matches||window.JK_FAST?0:S_(3700+DEAL*NET.G.players.reduce((n,p)=>n+p.hand.length,0)));NET.due=NET.hold+NET.limit;NET.push();if(NET.code&&!INAPP)NET.open().catch(()=>{})}}
if(INAPP){$('host').disabled=$('join').disabled=$('code').disabled=true;$('netmsg').textContent='Online rooms work once this game is on its own web address. Bots work here now.'}
else{const h=location.hash.slice(1).toUpperCase()||store.get('seat')||'';if(/^[A-Z]{5}$/.test(h)){$('code').value=h;$('joinRow').hidden=false;$('openJoin').setAttribute('aria-expanded','true');}}
$('home').hidden=false;
let resumeLaunch=false;
try{
 const key=new URL(location.href).searchParams.get('launch');
 if(key){
  const req=JSON.parse(sessionStorage.getItem('ssLaunch'));
  if(req&&req.key===key){
   sessionStorage.removeItem('ssLaunch');
   history.replaceState(null,'',location.pathname+location.hash);
   if(!INAPP&&Date.now()-req.at<30000&&BUILD&&(!req.code||/^[A-Z]{5}$/.test(req.code))){
    resumeLaunch=true;
    if(req.code)$('code').value=req.code;
    $(req.code?'join':'host').click()
   }
  }
 }
}catch{}

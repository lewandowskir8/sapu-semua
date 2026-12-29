import {motionEnabled,flightFrames,dealSchedule} from '../shared/card-motion.mjs?v=2026122905';
import {label} from './engine.mjs?v=5';
import {seatLayout} from './tabletop.mjs?v=2';
let layer;
export function cancelTableMotion(){layer?.remove();layer=null}
const point=el=>{if(!el)return null;const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
export function publicMotion(before,after){
 if(after.phase==='arrange'&&before?.round!==after.round)return {kind:'deal',ids:dealSchedule(after.players)};
 if(!before||before.round!==after.round||after.version<=before.version)return null;
 const last=after.history?.at(-1),old=before.history?.at(-1);
 if(last&&JSON.stringify(last)!==JSON.stringify(old)&&last.cards.length)return {kind:'play',id:last.id,cards:last.cards};
 if(before.table?.length&&!after.table?.length)return {kind:'clear',cards:before.table};
 return null;
}
export function animateTable(app,before,after,self){
 const event=publicMotion(before,after);
 if(!event)return;
 cancelTableMotion();
 if(!motionEnabled()||globalThis.document?.hidden||!globalThis.document?.body||!globalThis.Element?.prototype.animate)return;
 const centre=point(app.querySelector('.centre-play'));if(!centre)return;
 const loc=id=>{const role=seatLayout(after.players,self).find(s=>s.player.id===id)?.position;return point(app.querySelector(role==='self'?'#builder':'[data-seat="'+role+'"] .character-body'))||centre};
 layer=document.createElement('div');layer.className='tai-motion-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer);
 const current=layer;
 function fly(from,to,text,delay,duration,fade=false){
  const card=document.createElement('div');card.className='tai-flight '+(text?'face':'back');card.textContent=text||'';if(text&&/[♦♥]/.test(text))card.classList.add('red');current.append(card);
  const a=card.animate(flightFrames(from,to,.77,1,fade),{delay,duration,fill:'none',easing:'linear'});
  card.style.opacity='0';a.onfinish=a.oncancel=()=>card.remove();setTimeout(()=>card.remove(),delay+duration+100);
 }
 if(event.kind==='deal'){
  // Shuffle two face-down stacks, then deal individual backs. Hands are usable immediately.
  for(let n=0;n<8;n++)fly({x:centre.x+(n%2?45:-45),y:centre.y-10},{x:centre.x,y:centre.y},'',n*26,280);
  event.ids.forEach((id,i)=>fly(centre,loc(id),'',320+i*19,270));
 }else if(event.kind==='play'){
  const targets=[...app.querySelectorAll('.centre-cards .card')];
  event.cards.forEach((c,i)=>fly(loc(event.id),point(targets[i])||centre,label(c),i*35,300));
 }else event.cards.forEach((c,i)=>fly(centre,{x:centre.x-28,y:centre.y-25},label(c),i*20,210,true));
 setTimeout(()=>{current.remove();if(layer===current)layer=null},event.kind==='deal'?1800:650);
}

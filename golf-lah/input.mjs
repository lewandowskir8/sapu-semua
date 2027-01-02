import { WIDTH, HEIGHT, SURFACES } from './courses.mjs?v=2027010210';
import { worldPoint } from './projection.mjs?v=2027010210';
import { validShot, launchSpeed, STOP_SPEED } from './physics.mjs?v=2027010210';

export const MAX_PULL = 144;
export const CANCEL_RADIUS = 12; // CSS pixels, usable on small touchscreens
export const pullLimit=width=>Math.min(155,Math.max(100,width*.43));
export function powerFromPull(distance,maxPull=MAX_PULL,deadZone=CANCEL_RADIUS){
  if(distance<=deadZone)return 0;
  const t=Math.min(1,(distance-deadZone)/(maxPull-deadZone));
  // More finger travel for delicate putts; smooth acceleration toward full power.
  return Math.min(.999999999,.05+.95*t**1.55);
}
export function coursePoint(canvas,event,view){
  const r=canvas.getBoundingClientRect();
  return worldPoint({x:(event.clientX-r.left)*WIDTH/r.width,y:(event.clientY-r.top)*HEIGHT/r.height},view);
}
export function shotFromDrag(origin,point,pull,maxPull=MAX_PULL,deadZone=CANCEL_RADIUS){
  const x=origin.x-point.x,y=origin.y-point.y,d=Math.hypot(x,y);
  const power=powerFromPull(pull??d,maxPull,deadZone);
  if(!power||d<1e-9)return null;
  return{x:x/d*power,y:y/d*power};
}
// Display-only scale for the fictional course. Roll estimate is flat grass,
 // not a prediction of cup capture, hazards, slopes or banks.
export const UNITS_PER_METRE=40;
export function flatRoll(power){
  return Math.max(0,(launchSpeed(power)**2-STOP_SPEED**2)/(2*SURFACES.grass.drag))/UNITS_PER_METRE;
}
export function precisionShot(direction,percent){
  const length=Math.hypot(direction?.x,direction?.y);
  if(!Number.isFinite(length)||length<1e-9||!Number.isFinite(percent)||percent<2||percent>100)return null;
  const power=Math.min(.999999999,percent/100);
  return {x:direction.x/length*power,y:direction.y/length*power};
}
export function bindAim(canvas,{getBall,aim,shoot,cancel,lock=null,getView=()=>undefined,canAim=()=>true}){
  let active=null;
  function clear(){
    if(!active)return;const id=active.id;active=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);cancel();
  }
  const distance=e=>Math.hypot(e.clientX-active.screenX,e.clientY-active.screenY);
  const shot=e=>shotFromDrag(active.origin,coursePoint(canvas,e,active.view),distance(e),active.maxPull);
  const marker=e=>({x:active.localX,y:active.localY,cancelling:distance(e)<=CANCEL_RADIUS});
  canvas.addEventListener('pointerdown',e=>{
    if(active||!e.isPrimary||e.button!==0||!canAim())return;
    const b=getBall();if(!['ready','water','recovered'].includes(b.status))return;
    e.preventDefault();
    const view=getView(),r=canvas.getBoundingClientRect();
    active={id:e.pointerId,origin:coursePoint(canvas,e,view),view,screenX:e.clientX,screenY:e.clientY,localX:e.clientX-r.left,localY:e.clientY-r.top,maxPull:pullLimit(r.width)};
    canvas.setPointerCapture(e.pointerId);aim(null,true,marker(e));
  });
  canvas.addEventListener('pointermove',e=>{
    if(active?.id!==e.pointerId)return;e.preventDefault();aim(shot(e),true,marker(e));
  });
  canvas.addEventListener('pointerup',e=>{
    if(active?.id!==e.pointerId)return;const s=shot(e);clear();if(validShot(s)){if(lock)lock(s);else shoot(s);}
  });
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(active?.id===e.pointerId)clear();});
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')clear();});
  return clear;
}


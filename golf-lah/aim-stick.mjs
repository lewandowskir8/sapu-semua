import { worldPoint } from './projection.mjs?v=2027010213';
import { WIDTH, HEIGHT } from './courses.mjs?v=2027010213';

// Stick points where the ball will travel, independent of shot power.
// Transform screen direction into the fixed world coordinates used by host physics.
export function stickDirection(dx,dy,view,width,height){
  if(Math.hypot(dx,dy)<9)return null;
  const a=worldPoint({x:0,y:0},view),b=worldPoint({x:dx*WIDTH/width,y:dy*HEIGHT/height},view);
  const x=b.x-a.x,y=b.y-a.y,n=Math.hypot(x,y);
  return n>0?{x:x/n,y:y/n}:null;
}
export function bindAimStick(stick,knob,{canvas,getView,canAim,preview,lock,cancel}){
  let active=null;
  const center=()=>{knob.style.transform='translate(-50%,-50%)';};
  function release(){
    if(!active)return;const id=active.id;active=null;center();
    if(stick.hasPointerCapture(id))stick.releasePointerCapture(id);
  }
  function clear(){if(!active)return;release();cancel();}
  function direction(e){
    const dx=e.clientX-active.x,dy=e.clientY-active.y,r=active.radius;
    const k=Math.max(1,Math.hypot(dx,dy)/r);
    knob.style.transform=`translate(calc(-50% + ${dx/k}px),calc(-50% + ${dy/k}px))`;
    return stickDirection(dx,dy,active.view,active.width,active.height);
  }
  stick.addEventListener('pointerdown',e=>{
    if(active||e.button!==0||!canAim())return;e.preventDefault();
    const r=stick.getBoundingClientRect(),b=canvas.getBoundingClientRect();
    active={id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2,radius:r.width*.34,width:b.width,height:b.height,view:getView()};
    stick.setPointerCapture(e.pointerId);preview(direction(e));
  });
  stick.addEventListener('pointermove',e=>{if(active?.id===e.pointerId){e.preventDefault();preview(direction(e));}});
  stick.addEventListener('pointerup',e=>{if(active?.id!==e.pointerId)return;const d=direction(e);release();if(d&&canAim())lock(d);else cancel();});
  for(const type of ['pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(active?.id===e.pointerId)clear();});
  stick.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];
    if(!d||!canAim()||active)return;e.preventDefault();
    const b=canvas.getBoundingClientRect(),s=stickDirection(...d,getView(),b.width,b.height);if(s)lock(s);
  });
  window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  return clear;
}


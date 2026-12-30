import { DEFAULT_CAMERA, moveCamera, orbitView } from './projection.mjs?v=2026123007';

// Direct camera drag: no velocity/inertia. A long swipe turns gradually.
export function dragCamera(camera,dx,dy,width){
  const scale=360/Math.max(280,width);
  return moveCamera(camera,dx*.0038*scale,-dy*.0028*scale);
}
export function bindCamera(canvas,look,reset,top,{onLook,redraw,course,isVisible,direct,canLook=()=>true}){
  let camera={...DEFAULT_CAMERA},lookMode=false,drag=null;
  const blocked=()=>lookMode||!!drag;
  const showMode=()=>{look.hidden=direct();look.setAttribute('aria-pressed',String(lookMode));look.textContent=lookMode?'Done looking':'Look';canvas.classList.toggle('looking',lookMode);canvas.classList.toggle('camera-direct',direct());};
  function halt(){
    const id=drag?.id;drag=null;
    if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  // Runs before legacy aiming. In controller mode the whole board is camera-only.
  canvas.addEventListener('pointerdown',e=>{
    if(!isVisible()||drag||!canLook()||!(e.button===2||((direct()||lookMode)&&e.button===0)))return;
    e.preventDefault();e.stopImmediatePropagation();onLook();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);redraw();
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    camera=dragCamera(camera,dx,dy,canvas.getBoundingClientRect().width);redraw();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(drag?.id===e.pointerId){e.stopImmediatePropagation();halt();redraw();}
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  look.onclick=()=>{onLook();halt();lookMode=!lookMode;showMode();redraw();};
  reset.onclick=()=>{onLook();halt();camera={...DEFAULT_CAMERA};lookMode=false;showMode();redraw();};
  top.onclick=()=>{onLook();halt();camera={yaw:0,pitch:Math.PI/2};lookMode=false;showMode();redraw();};
  window.addEventListener('blur',halt);document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&lookMode){halt();lookMode=false;showMode();redraw();}});
  return {blocked,view:()=>orbitView(course(),camera),halt,
    refresh(){halt();lookMode=false;showMode();redraw();},
    reset(){halt();lookMode=false;showMode();camera={...DEFAULT_CAMERA};}
  };
}

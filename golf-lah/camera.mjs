import { DEFAULT_CAMERA, moveCamera, orbitView } from './projection.mjs?v=2026123006';

// A velocity-based virtual right stick and optional direct look drag.
// Neither sends packets nor invokes a putt. Rotation stops on release/blur.
export function bindCamera(canvas,stick,knob,look,reset,top,{cancelAim,redraw,course,isVisible}){
  let camera={...DEFAULT_CAMERA},lookMode=false,stickId=null,drag=null,axis={x:0,y:0},last=0;
  const blocked=()=>lookMode||stickId!==null||!!drag;
  const showMode=()=>{look.setAttribute('aria-pressed',String(lookMode));look.textContent=lookMode?'Done looking':'Look';canvas.classList.toggle('looking',lookMode);};
  const turn=(dx,dy)=>{camera=moveCamera(camera,dx,dy);redraw();};
  function stopStick(){
    const id=stickId;stickId=null;axis={x:0,y:0};last=0;knob.style.transform='translate(-50%,-50%)';
    if(id!==null&&stick.hasPointerCapture(id))stick.releasePointerCapture(id);
  }
  function stopDrag(){
    const id=drag?.id;drag=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  function halt(){stopStick();stopDrag();}
  function setAxis(e){
    const r=stick.getBoundingClientRect(),radius=r.width*.34,dx=(e.clientX-r.left-r.width/2)/radius,dy=(e.clientY-r.top-r.height/2)/radius;
    const n=Math.max(1,Math.hypot(dx,dy));axis={x:dx/n,y:dy/n};knob.style.transform=`translate(calc(-50% + ${axis.x*radius}px),calc(-50% + ${axis.y*radius}px))`;
    redraw();
  }
  stick.addEventListener('pointerdown',e=>{
    if(stickId!==null||e.button!==0||!isVisible())return;e.preventDefault();cancelAim();stopDrag();stickId=e.pointerId;last=0;stick.setPointerCapture(stickId);setAxis(e);
  });
  stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId){e.preventDefault();setAxis(e);}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId===stickId)stopStick();});
  stick.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-.17,0],ArrowRight:[.17,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]}[e.key];if(!d)return;e.preventDefault();cancelAim();turn(...d);
  });
  // Camera listener runs before the aim listener. Looking consumes the
  // pointer until it is released; no shot can leak through.
  canvas.addEventListener('pointerdown',e=>{
    if(!isVisible()||drag||stickId!==null||!(e.button===2||(lookMode&&e.button===0)))return;
    e.preventDefault();e.stopImmediatePropagation();cancelAim();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;turn(dx*.009,-dy*.007);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(drag?.id===e.pointerId){e.stopImmediatePropagation();stopDrag();}});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  look.onclick=()=>{cancelAim();halt();lookMode=!lookMode;showMode();redraw();};
  reset.onclick=()=>{cancelAim();halt();camera={...DEFAULT_CAMERA};lookMode=false;showMode();redraw();};
  top.onclick=()=>{cancelAim();halt();camera={yaw:0,pitch:Math.PI/2};lookMode=false;showMode();redraw();};
  window.addEventListener('blur',halt);document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&lookMode){halt();lookMode=false;showMode();redraw();}});
  return {
    blocked,active:()=>stickId!==null,
    view:()=>orbitView(course(),camera),
    tick(now){if(!isVisible()){halt();return;}if(stickId===null)return;const dt=last?Math.min(.045,(now-last)/1000):1/60;last=now;camera=moveCamera(camera,axis.x*1.8*dt,-axis.y*1.1*dt);},
    halt,
    reset(){halt();lookMode=false;showMode();camera={...DEFAULT_CAMERA};}
  };
}

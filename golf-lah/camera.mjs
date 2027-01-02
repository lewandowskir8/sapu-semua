import { DEFAULT_CAMERA, SIDE_CAMERA, blendCamera, moveCamera, orbitView } from './projection.mjs?v=2027010203';

// Direct camera drag: no velocity/inertia. A long swipe turns gradually.
export function dragCamera(camera,dx,dy,width){
  const scale=360/Math.max(280,width);
  return moveCamera(camera,dx*.0025*scale,-dy*.0018*scale);
}
// 16% centre dead zone and soft response for precise, slow camera corrections.
export function cameraVelocity(x,y){
  const n=Math.hypot(x,y);
  if(n<=.16)return {x:0,y:0};
  const t=(Math.min(1,n)-.16)/.84, strength=t*t;
  return {x:x/n*strength*.60,y:-y/n*strength*.38};
}
export function bindCamera(canvas,stick,knob,look,reset,top,{onLook,redraw,course,isVisible,direct,canLook=()=>true,alwaysLook=()=>false,onRotate=()=>false,onPreset=()=>{},side=null,reduced=()=>false}){
  let camera={...DEFAULT_CAMERA},lookMode=false,drag=null,stickId=null,axis={x:0,y:0},last=0,transition=null;
  const blocked=()=>lookMode||!!drag||stickId!==null||!!transition;
  const turn=(dx,dy)=>{transition=null;if(!onRotate(dx,dy))camera=moveCamera(camera,dx,dy);};
  const showMode=()=>{look.hidden=direct()||alwaysLook();stick.hidden=direct();look.setAttribute('aria-pressed',String(lookMode));look.textContent=lookMode?'Done looking':'Look';canvas.classList.toggle('looking',lookMode);canvas.classList.toggle('camera-direct',direct());};
  function halt(){
    const id=drag?.id;drag=null;
    if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    const sid=stickId;stickId=null;axis={x:0,y:0};last=0;
    knob.style.transform='translate(-50%,-50%)';
    if(sid!==null&&stick.hasPointerCapture(sid))stick.releasePointerCapture(sid);
  }
  function setAxis(e){
    const r=stick.getBoundingClientRect(),radius=r.width*.34;
    const x=(e.clientX-r.left-r.width/2)/radius,y=(e.clientY-r.top-r.height/2)/radius,n=Math.max(1,Math.hypot(x,y));
    axis={x:x/n,y:y/n};
    knob.style.transform=`translate(calc(-50% + ${axis.x*radius}px),calc(-50% + ${axis.y*radius}px))`;
    redraw();
  }
  stick.addEventListener('pointerdown',e=>{
    if(transition||direct()||stickId!==null||drag||e.button!==0||!isVisible()||!canLook())return;
    e.preventDefault();onLook();stickId=e.pointerId;last=0;stick.setPointerCapture(stickId);setAxis(e);
  });
  stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId){e.preventDefault();setAxis(e);}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId===stickId){halt();redraw();}});
  stick.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-.035,0],ArrowRight:[.035,0],ArrowUp:[0,.025],ArrowDown:[0,-.025]}[e.key];
    if(!d||direct()||drag||!canLook()||!isVisible())return;e.preventDefault();onLook();turn(...d);redraw();
  });
  // Runs before legacy aiming. In controller mode the whole board is camera-only.
  canvas.addEventListener('pointerdown',e=>{
    if(transition||!isVisible()||drag||stickId!==null||!canLook()||!(e.button===2||((direct()||lookMode||alwaysLook())&&e.button===0)))return;
    e.preventDefault();e.stopImmediatePropagation();onLook();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);redraw();
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    const scale=360/Math.max(280,canvas.getBoundingClientRect().width);turn(dx*.0025*scale,-dy*.0018*scale);redraw();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(drag?.id===e.pointerId){e.stopImmediatePropagation();halt();redraw();}
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  look.onclick=()=>{onLook();halt();lookMode=!lookMode;showMode();redraw();};
  function preset(target){
    onPreset();onLook();halt();lookMode=false;
    if(reduced()){camera={...target};transition=null;}
    else transition={from:{...camera},to:target,start:performance.now()};
    showMode();redraw();
  }
  reset.onclick=()=>preset(DEFAULT_CAMERA);
  top.onclick=()=>preset({yaw:0,pitch:Math.PI/2});
  if(side)side.onclick=()=>preset(SIDE_CAMERA);
  window.addEventListener('blur',halt);document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&lookMode){halt();lookMode=false;showMode();redraw();}});
  return {blocked,view:()=>orbitView(course(),camera),halt,active:()=>stickId!==null||!!transition,
    tick(now){
      if(!isVisible()){halt();transition=null;return;}
      if(transition){const t=Math.max(0,Math.min(1,(now-transition.start)/300));camera=blendCamera(transition.from,transition.to,t*t*(3-2*t));if(t===1)transition=null;redraw();}
      if(stickId===null)return;
      const dt=last?Math.min(.045,(now-last)/1000):1/60;last=now;
      const v=cameraVelocity(axis.x,axis.y);if(v.x||v.y)turn(v.x*dt,v.y*dt);
    },
    refresh(){halt();transition=null;lookMode=false;showMode();redraw();},
    reset(){halt();transition=null;lookMode=false;showMode();camera={...DEFAULT_CAMERA};}
  };
}


import {COURSES} from '../courses.mjs?v=2026123009';
import {createMatch,currentCourse,canShoot,takeShot,updateMatch,sampleFlight} from '../match.mjs?v=idlecontact1';
import {flatRoll,UNITS_PER_METRE} from '../input.mjs?v=idlecontact1';
import {DT} from '../physics.mjs?v=idlecontact1';
import {HOLES,clamp,guide,shotFor} from './model.mjs?v=idlecontact1';
import {createRenderer} from './renderer.mjs?v=idlecontact1';
const $=id=>document.getElementById(id),canvas=$('view'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{renderer=createRenderer(canvas);}catch{ $('notice').textContent='3D needs WebGL 2. Return to Golf Lah to play the regular version.';for(const b of document.querySelectorAll('button,input,select'))b.disabled=true;throw Error('WebGL unavailable');}
let match,course,heading,initialHeading,power=30,zoom=1,wide=false,raf=0,last=0,shotTime=0,preview=[],previewKey='',noticeUntil=0,drag=new Map(),lastPinch=0,settled=true;
const player=()=>match.players[0],ready=()=>canShoot(match,'local'),label=d=>d<1?Math.round(d*100)+' cm':d.toFixed(1)+' m';
function start(index){
 match=createMatch([{id:'local',name:'You'}],{mode:'practice',practice:index});course=currentCourse(match);heading=initialHeading=Math.atan2(course.cup.y-player().ball.y,course.cup.x-player().ball.x);wide=false;zoom=1;power=30;$('fine').checked=false;$('power').max=100;shotTime=0;settled=true;previewKey='';$('hole').value=index;$('power').value=30;$('notice').textContent='';noticeUntil=0;renderer.reset(course);sync();queue();
}
function sync(){
 const p=player(),enabled=ready()&&!drag.size;
 $('score').textContent='Par '+course.par+' · '+p.strokes+' putt'+(p.strokes===1?'':'s');$('distance').textContent='Cup '+label(Math.hypot(course.cup.x-p.ball.x,course.cup.y-p.ball.y)/UNITS_PER_METRE);$('estimate').textContent='Flat roll ≈ '+label(flatRoll(power/100));$('percent').textContent=power+'%';$('power').value=power;
 for(const id of ['power','fine','minus','plus','left','right','cancel','putt'])$(id).disabled=!enabled;
 $('minus').disabled||=power<=2;$('plus').disabled||=power>=+$("power").max;
 $('wide').textContent=wide?'Golfer view':'Overview';$('wide').setAttribute('aria-pressed',String(wide));$('hint').textContent=p.done?'Nice one lah! Pick another hole or restart.':p.flight?.ambient?'Barrier pushed your ball!':p.flight?'Rolling…':course.hint;$('next').hidden=!p.done;
}
function queue(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw);}
function announce(text){$('notice').textContent=text;noticeUntil=performance.now()+1900;}
function draw(t){
 raf=0;const now=Date.now(),dt=Math.min(.05,(t-(last||t))/1000);last=t;const p=player();if(updateMatch(match,now)){if(p.flight?.ambient)settled=false;if(!p.flight&&!settled){settled=true;initialHeading=heading;previewKey='';if(p.outcome==='water'||p.outcome==='recovered')announce('Aduh! +1 penalty');if(p.outcome==='knocked-water'||p.outcome==='knocked-out')announce('Barrier pushed you out. No penalty.');if(p.done)announce(p.strokes===1?'HOLE-IN-ONE!':'Holed!');}sync();}
 const f=p.flight,pos=f?sampleFlight(f,now):p.ball,tick=Math.max(0,Math.floor((now-match.started)/(DT*1000)));
 const key=ready()?[p.ball.x,p.ball.y,heading,power,course.movers.length?Math.floor(tick/12):0].join(':'):'';
 if(key!==previewKey){previewKey=key;preview=key?guide(course,p.ball,heading,power,tick):[];}
 if(noticeUntil&&t>=noticeUntil){$('notice').textContent='';noticeUntil=0;}
 renderer.draw({position:pos,heading,zoom,wide,guide:preview,tick,swing:!reduced.matches&&f&&now-shotTime<250?(now-shotTime)/250:-1,rolling:!!f,dt:dt||1/60,reduced:reduced.matches});
 // Render only while motion, an animated obstacle, or a camera transition needs it.
 if(f||(course.movers.length&&match.phase==='play')||noticeUntil||t-motionAt<450||match.phase==='summary')queue();
}
let motionAt=0;
function redraw(){motionAt=performance.now();sync();queue();}
function aim(d){if(!ready())return;heading+=d;redraw();}
function setPower(n){power=clamp(Math.round(n),2,+$("power").max);redraw();}
$('hole').onchange=()=>start(+$('hole').value);$('restart').onclick=()=>start(+$('hole').value);$('next').onclick=()=>start(HOLES[(HOLES.indexOf(+$('hole').value)+1)%HOLES.length]);
$('wide').onclick=()=>{wide=!wide;redraw();};$('zoomIn').onclick=()=>{zoom=clamp(zoom-.1,.72,1.55);redraw();};$('zoomOut').onclick=()=>{zoom=clamp(zoom+.1,.72,1.55);redraw();};
$('left').onclick=()=>aim(-Math.PI/180);$('right').onclick=()=>aim(Math.PI/180);$('cancel').onclick=()=>{heading=initialHeading;redraw();};
$('fine').onchange=()=>{$('power').max=$('fine').checked?35:100;setPower(power);};$('power').oninput=e=>setPower(+e.target.value);$('minus').onclick=()=>setPower(power-1);$('plus').onclick=()=>setPower(power+1);
$('putt').onclick=()=>{if(drag.size||!ready())return;const now=Date.now();if(takeShot(match,'local',shotFor(heading,power),match.index,player().seq+1,now)){shotTime=now;settled=false;sync();queue();}};
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const pinch=drag.size===1;drag.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);if(pinch){const a=[...drag.values()];lastPinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}sync();});
canvas.addEventListener('pointermove',e=>{const old=drag.get(e.pointerId);if(!old)return;e.preventDefault();drag.set(e.pointerId,{x:e.clientX,y:e.clientY});if(drag.size===2){const a=[...drag.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(lastPinch>5&&d>5)zoom=clamp(zoom*lastPinch/d,.72,1.55);lastPinch=d;}else if(drag.size===1&&ready()&&!wide)heading+=(e.clientX-old.x)*.0025;redraw();});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{drag.delete(e.pointerId);lastPinch=0;redraw();});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom+Math.sign(e.deltaY)*.07,.72,1.55);redraw();},{passive:false});
window.addEventListener('blur',()=>{drag.clear();lastPinch=0;sync();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;drag.clear();lastPinch=0;}else{sync();queue();}});
new ResizeObserver(queue).observe(canvas);start(0);

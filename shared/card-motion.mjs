// Cosmetic helpers shared by Sapu and Tai Ti. No game state or hidden data.
const key='ll-card-motion';
export function motionEnabled(){
 try{return !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&globalThis.localStorage?.getItem(key)!=='off'}catch{return true}
}
export function setMotion(enabled){try{globalThis.localStorage?.setItem(key,enabled?'on':'off')}catch{}}
export function fitFlight(duration,delay,budget=Infinity){return Math.max(0,Math.min(duration,budget-delay))}
export function flightFrames(a,b,s0=1,s1=1,fade=false){
 const dx=b.x-a.x,dy=b.y-a.y,lift=Math.min(110,30+Math.hypot(dx,dy)*.2),side=dx<0?-1:1;
 return Array.from({length:17},(_,i)=>{
  const t=i/16,e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,h=Math.sin(Math.PI*e),x=a.x+dx*e,y=a.y+dy*e-lift*h,s=(s0+(s1-s0)*e)*(1+.1*h);
  return {transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${(side*7*h).toFixed(1)}deg) scale(${s.toFixed(3)})`,opacity:fade&&t>.85?Math.max(0,(1-t)/.15):1};
 });
}
export function dealSchedule(players,count=p=>p.count){
 const order=[];for(let i=0;i<Math.max(0,...players.map(count));i++)for(const p of players)if(i<count(p))order.push(p.id);return order;
}

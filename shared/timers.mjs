// Host owns absolute deadlines; clients only display an estimate.
export const MOVE_SECONDS=Object.freeze([15,30,60]);
export const DEFAULT_SECONDS=30;
export const timerChoices=(legacy=[],unlimited=true)=>[...new Set([...MOVE_SECONDS,...legacy,...(unlimited?[0]:[])])].sort((a,b)=>a-b);
export const deadlineAfter=(seconds,now=Date.now(),grace=0)=>seconds>0?now+grace+seconds*1000:0;
export const remainingMs=(deadline,now=Date.now())=>Math.max(0,deadline-now);
export const secondsLeft=(deadline,now=Date.now())=>Math.ceil(remainingMs(deadline,now)/1000);
export function createClock(){
 let key,local=0;
 return {
  sample(next,deadline,hostNow,received=Date.now()){
   const estimate=deadline>0&&Number.isFinite(hostNow)?received+Math.max(0,deadline-hostNow):0;
   local=next===key&&local&&estimate?Math.min(local,estimate):estimate;
   key=next;return local;
  },
  reset(){key=undefined;local=0},
  remaining(now=Date.now()){return remainingMs(local,now)},
  left(now=Date.now()){return secondsLeft(local,now)}
 };
}
export function warnClock(el,left,active=true){el?.classList.toggle('timer-hot',active&&left<=5)}

// Network timing is separate from the authoritative golf rules.
export const MAX_SHOT_AGE=750;
export const FUTURE_TOLERANCE=35;
export const RETRY_MS=150;
export const ACK_TIMEOUT=5000;
export const localTime=()=>performance.timeOrigin+performance.now();
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

// Four timestamps remove host processing time from the RTT. Prefer the
// lowest-delay recent samples to avoid shifting the barrier phase on jitter.
export function createClock(){
  let samples=[],offset=null,last=null,initial=null;
  return {
    reset(){samples=[];offset=last=initial=null;},
    seed(hostAt,received){if(initial===null&&Number.isFinite(hostAt))initial=hostAt-received;},
    sample(t0,t1,t2,t3){
      if(![t0,t1,t2,t3].every(Number.isFinite)||t3<t0||t2<t1)return false;
      const rtt=t3-t0-(t2-t1);
      if(rtt<0||rtt>2000)return false;
      samples.push({rtt,delta:((t1-t0)+(t2-t3))/2,at:t3});
      samples=samples.filter(s=>t3-s.at<=30000).slice(-16);
      const best=[...samples].sort((a,b)=>a.rtt-b.rtt).slice(0,Math.min(3,samples.length));
      const target=best.map(s=>s.delta).sort((a,b)=>a-b)[Math.floor(best.length/2)];
      if(offset===null){offset=target;last=null;}
      else offset+=clamp(target-offset,-20,20);
      return true;
    },
    now(local){const value=local+(offset??initial??0);last=last===null?value:Math.max(last,value);return last;},
    get synced(){return offset!==null;},
    get rtt(){return samples.length?Math.min(...samples.map(s=>s.rtt)):null;}
  };
}

// Do not clamp stale packets into a different phase. The retry carries the
// original release time. A small future allowance covers clock uncertainty.
export function shotAgeBudget(rtt){return Number.isFinite(rtt)?clamp(rtt/2+250,250,MAX_SHOT_AGE):MAX_SHOT_AGE;}
export function releaseTime(at,received,maxAge=MAX_SHOT_AGE){
  if(!Number.isFinite(at)||!Number.isFinite(received)||at<received-clamp(maxAge,0,MAX_SHOT_AGE)||at>received+FUTURE_TOLERANCE)return null;
  return Math.min(at,received);
}
export function retryState(pending,now){
  if(!pending)return 'idle';
  if(now-pending.at>ACK_TIMEOUT)return 'expired';
  const interval=pending.acked?300:RETRY_MS*Math.min(4,2**(pending.retries||0));
  return now-pending.sent>=interval?(pending.acked?'sync':'retry'):'wait';
}

// Presentation correction only: blend the first displaced frame into the
// authoritative path. The host's physics and settled scores never change.
export function smoothPosition(previous,target,key,now,instant=false){
  const current={x:target.x,y:target.y,z:target.z||0};
  if(!previous||instant)return {key,at:now-120,delta:{x:0,y:0,z:0},pos:current};
  let {at,delta}=previous;
  if(key!==previous.key){
    at=now;
    delta={x:previous.pos.x-current.x,y:previous.pos.y-current.y,z:previous.pos.z-current.z};
    if(Math.hypot(delta.x,delta.y,delta.z)<.001)at=now-120;
  }
  const k=1-clamp((now-at)/120,0,1);
  return {key,at,delta,pos:{x:current.x+delta.x*k,y:current.y+delta.y*k,z:current.z+delta.z*k}};
}

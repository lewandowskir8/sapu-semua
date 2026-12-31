import { RADIUS } from './courses.mjs?v=2026123009';
import { DT, MAX_SPEED, MAX_TICKS, STOP_SPEED, startShot, step, stepIdle, safeSettle, moverMayReach } from './physics.mjs?v=livecontact2';

// Shared, deterministic turn-based collision simulation. The host owns all balls.
export function simulateChaos(players,id,shot,course,tick){
  const states=players.filter(p=>!p.done&&!p.left&&p.active).map(p=>{
    const b={...p.ball,tick,shotTicks:0,vx:0,vy:0,status:'ready',checkpoint:{x:p.ball.x,y:p.ball.y,z:p.ball.z||0}};
    return {id:p.id,b,changed:p.id===id,points:[[b.x,b.y,0,b.z||0]],events:[]};
  });
  const shooter=states.find(s=>s.id===id);if(!shooter)return null;
  shooter.b=startShot(shooter.b,shot);if(!shooter.b)return null;
  const active=s=>s.b.status==='ready'||s.b.status==='rolling';
  const precise=v=>Math.round(v*1000)/1000;
  const record=(s,t)=>s.points.push(course.movers.length?[precise(s.b.x),precise(s.b.y),t,precise(s.b.z||0)]:[Math.round(s.b.x*10)/10,Math.round(s.b.y*10)/10,t,Math.round((s.b.z||0)*10)/10]);
  let t=0;
  while(t<MAX_TICKS&&states.some(s=>s.b.status==='rolling')){
    t++;
    for(const s of states){
      if(active(s)){
        const x=s.b.x,y=s.b.y,status=s.b.status;
        s.b.tick=tick+t-1;
        const hits=status==='rolling'?step(s.b,course):stepIdle(s.b,course);
        if(hits.length||s.b.status!==status||Math.hypot(s.b.x-x,s.b.y-y)>.001)s.changed=true;
        for(const e of hits){s.events.push({...e,tick:t});if(e.type==='water')s.points.push([e.x,e.y,t,e.z||0]);}
      }
    }
    // Iterative collision resolution; fixed iteration count and seat order.
    for(let pass=0;pass<2;pass++)for(let i=0;i<states.length;i++)for(let j=i+1;j<states.length;j++){
      const a=states[i],b=states[j];if(!active(a)||!active(b)||(a.b.status!=='rolling'&&b.b.status!=='rolling'))continue;
      let dx=b.b.x-a.b.x,dy=b.b.y-a.b.y,d=Math.hypot(dx,dy);
      if(d>=RADIUS*2||Math.abs((a.b.z||0)-(b.b.z||0))>=RADIUS*2)continue;
      if(d<.001){dx=1;dy=0;d=1;}
      const nx=dx/d,ny=dy/d,closing=(a.b.vx-b.b.vx)*nx+(a.b.vy-b.b.vy)*ny;
      const overlap=(RADIUS*2-d+.01)/2;
      a.b.x-=nx*overlap;a.b.y-=ny*overlap;b.b.x+=nx*overlap;b.b.y+=ny*overlap;
      for(const s of [a,b]){
        const r=course.bounds;s.b.x=Math.max(r.x+RADIUS,Math.min(r.x+r.w-RADIUS,s.b.x));s.b.y=Math.max(r.y+RADIUS,Math.min(r.y+r.h-RADIUS,s.b.y));
        s.changed=true;
      }
      if(closing<=0)continue;
      const impulse=closing*.86;
      a.b.vx-=impulse*nx;a.b.vy-=impulse*ny;b.b.vx+=impulse*nx;b.b.vy+=impulse*ny;
      for(const s of [a,b]){
        const speed=Math.hypot(s.b.vx,s.b.vy);
        if(speed>MAX_SPEED){s.b.vx*=MAX_SPEED/speed;s.b.vy*=MAX_SPEED/speed;}
        if(speed>STOP_SPEED||Math.abs(s.b.vz||0)>STOP_SPEED)s.b.status='rolling';else{s.b.status='rolling';s.b.vx=s.b.vy=0;}
        s.events.push({type:'bounce',x:s.b.x,y:s.b.y,tick:t});
      }
    }
    for(const s of states)if((t%7===0||moverMayReach(s.b,course))&&s.changed&&s.b.status!=='water')record(s,t);
  }
  for(const s of states)if(s.b.status==='rolling')safeSettle(s.b,course);
  for(const s of states)if(s.changed){if(s.b.status!=='water')record(s,t);s.b.tick=tick+t;}
  return {ticks:t,states:states.filter(s=>s.changed)};
}

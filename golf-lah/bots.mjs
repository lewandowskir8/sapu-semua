import { RADIUS } from './courses.mjs?v=2027010214';
import { simulate, DT, launchSpeed } from './physics.mjs?v=2027010214';
// Navigation field is geometry-only, cached per authored hole. It helps bots
// choose a route around walls instead of repeatedly aiming at a blocked cup.
const fields=new Map(),G=18;
function field(c){
  if(fields.has(c.id))return fields.get(c.id);
  const b=c.bounds,blocked=(x,y)=>x<b.x+RADIUS||x>b.x+b.w-RADIUS||y<b.y+RADIUS||y>b.y+b.h-RADIUS||
    c.walls.some(r=>{const cx=r.x+r.w/2,cy=r.y+r.h/2,cs=Math.cos(r.angle||0),sn=Math.sin(r.angle||0),dx=x-cx,dy=y-cy;const u=dx*cs+dy*sn,v=-dx*sn+dy*cs;return Math.hypot(Math.max(0,Math.abs(u)-r.w/2),Math.max(0,Math.abs(v)-r.h/2))<RADIUS+1;})||
    [...c.water,...(c.voids||[])].some(r=>x>=r.x-2&&x<=r.x+r.w+2&&y>=r.y-2&&y<=r.y+r.h+2);
  const nodes=new Map();
  for(let x=b.x+RADIUS+2,i=0;x<=b.x+b.w-RADIUS;x+=G,i++)for(let y=b.y+RADIUS+2,j=0;y<=b.y+b.h-RADIUS;y+=G,j++)if(!blocked(x,y))nodes.set(i+','+j,{x,y,i,j,d:Infinity});
  const near=[...nodes.values()].sort((a,b)=>Math.hypot(a.x-c.cup.x,a.y-c.cup.y)-Math.hypot(b.x-c.cup.x,b.y-c.cup.y))[0];
  const clear=(a,b)=>!Array.from({length:5},(_,i)=>i/4).some(t=>blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t));
  if(near){near.d=0;const queue=[near];for(let n=0;n<queue.length;n++){const q=queue[n];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const r=nodes.get((q.i+dx)+','+(q.j+dy));if(!r||r.d!==Infinity||!clear(q,r))continue;r.d=q.d+G;queue.push(r);}}}
  const list=[...nodes.values()].filter(n=>Number.isFinite(n.d));
  const lookup=p=>{
    let best=null,v=Infinity;
    for(const n of list){
      const d=Math.hypot(n.x-p.x,n.y-p.y);
      if(d>G*2.5||n.d+d>=v||!clear(p,n))continue;
      best=n;v=n.d+d;
    }
    return {value:best?v:Math.hypot(p.x-c.cup.x,p.y-c.cup.y)+180,node:best};
  };
  const result={lookup,clear};fields.set(c.id,result);return result;
}
export function botShot(p,c,elapsed,difficulty='normal'){
  const b={...p.ball,tick:Math.max(0,Math.floor(elapsed/(DT*1000)))};
  const a=Math.atan2(c.cup.y-b.y,c.cup.x-b.x),nav=field(c);
  const levels=difficulty==='hard'?{n:4,step:.22,p:[.18,.32,.46,.60,.74,.88,.99]}:difficulty==='easy'?{n:2,step:.38,p:[.30,.53,.78,.96]}:{n:3,step:.27,p:[.22,.40,.58,.76,.96]};
  let best={shot:{x:Math.cos(a)*.5,y:Math.sin(a)*.5},value:Infinity};
  const dist=Math.hypot(c.cup.x-b.x,c.cup.y-b.y),node=nav.lookup(b).node;
  const heading=node&&Math.hypot(node.x-b.x,node.y-b.y)>2?Math.atan2(node.y-b.y,node.x-b.x):a;
  const powerForDistance=d=>{let lo=.015,hi=.999;const v=Math.sqrt(630*Math.max(0,d)+25);for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(launchSpeed(mid)<v)lo=mid;else hi=mid;}return (lo+hi)/2;};
  const powers=[...levels.p,powerForDistance(dist),...(difficulty==='easy'||!node?[]:[powerForDistance(Math.hypot(node.x-b.x,node.y-b.y)),powerForDistance(Math.hypot(node.x-b.x,node.y-b.y)+18)])];
  const angles=new Set();
  for(const base of difficulty==='easy'?[a]:[a,heading])for(let i=-levels.n;i<=levels.n;i++)angles.add(Math.round((base+i*levels.step)*1000)/1000);
  if(difficulty==='hard'&&p.seq>=2)for(let i=0;i<12;i++)angles.add(i*Math.PI/6);
  for(const angle of angles)for(const power of powers){
    const shot={x:Math.cos(angle)*power,y:Math.sin(angle)*power};
    const result=simulate(b,shot,c,{sampleEvery:1000});if(!result)continue;
    const s=result.state;
    let value=s.status==='holed'?-100:(difficulty==='easy'?Math.hypot(s.x-c.cup.x,s.y-c.cup.y):nav.lookup(s).value)+(s.status==='water'?210:0)+(s.status==='recovered'?160:0);
    if(p.seq>=2&&s.status==='ready'&&Math.hypot(s.x-b.x,s.y-b.y)<12)value+=200; // never settle for staying put
    if(difficulty==='easy')value+=Math.sin(angle*9.1+power*19+p.seq*8)*55;
    if(value<best.value)best={shot,value};
  }
  return best.shot;
}

// Elevation in world units. Regions are axis-aligned linear height fields.
// Adjacent regions with matching endpoints make continuous ramps.
export function groundAt(c,x,y){
  const r=(c.terrain||[]).find(r=>x>=r.x-1e-7&&x<=r.x+r.w+1e-7&&y>=r.y-1e-7&&y<=r.y+r.h+1e-7);
  if(!r)return {z:0,gx:0,gy:0};
  const axis=r.axis||'y',length=axis==='x'?r.w:r.h,t=Math.max(0,Math.min(1,((axis==='x'?x:y)-r[axis])/length)),s=(r.to-r.from)/length;
  return {z:r.from+(r.to-r.from)*t,gx:axis==='x'?s:0,gy:axis==='y'?s:0};
}
export const heightAt=(c,p)=>groundAt(c,p.x,p.y).z;

// Shared wall footprint tessellation. Terrain boundaries are split before
// sampling, so a barrier crossing a ramp seam cannot bridge over the ground.
export function wallSections(c,r){
  const angle=r.angle||0,cx=r.x+r.w/2,cy=r.y+r.h/2,cs=Math.cos(angle),sn=Math.sin(angle);
  const corners=[[-r.w/2,-r.h/2],[r.w/2,-r.h/2],[r.w/2,r.h/2],[-r.w/2,r.h/2]]
    .map(([x,y])=>({x:cx+x*cs-y*sn,y:cy+x*sn+y*cs}));
  const clip=(pts,axis,value,sign)=>{
    const out=[];
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length],da=(a[axis]-value)*sign,db=(b[axis]-value)*sign;
      if(da>=0)out.push(a);
      if((da>=0)!==(db>=0)){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
    }
    return out;
  };
  const xs=[Math.min(...corners.map(p=>p.x)),Math.max(...corners.map(p=>p.x))],ys=[Math.min(...corners.map(p=>p.y)),Math.max(...corners.map(p=>p.y))];
  // Only ground under this wall matters; a distant ramp must not split it.
  const under=(c.terrain||[]).filter(t=>t.x<xs[1]&&t.x+t.w>xs[0]&&t.y<ys[1]&&t.y+t.h>ys[0]);
  const cuts=(limits,axis,size)=>[...new Set([ ...limits,...under.flatMap(t=>[t[axis],t[axis]+t[size]]).filter(v=>v>limits[0]&&v<limits[1])])].sort((a,b)=>a-b);
  const xx=cuts(xs,'x','w'),yy=cuts(ys,'y','h'),sections=[];
  for(let i=0;i<xx.length-1;i++)for(let j=0;j<yy.length-1;j++){
    let pts=corners;
    for(const [axis,value,sign] of [['x',xx[i],1],['x',xx[i+1],-1],['y',yy[j],1],['y',yy[j+1],-1]])pts=clip(pts,axis,value,sign);
    if(pts.length<3)continue;
    const area=pts.reduce((sum,p,k)=>{const q=pts[(k+1)%pts.length];return sum+p.x*q.y-q.x*p.y;},0);
    if(area<1e-7)continue;
    const x=pts.reduce((s,p)=>s+p.x,0)/pts.length,y=pts.reduce((s,p)=>s+p.y,0)/pts.length,g=groundAt(c,x,y);
    const base=pts.map(p=>({...p,z:g.z+g.gx*(p.x-x)+g.gy*(p.y-y)}));
    sections.push({base,top:base.map(p=>({...p,z:p.z+(r.height||24)}))});
  }
  return sections;
}

// Horizontal lintel above the flat passage. The two side piers are real
// collision walls; the roof stays above the diameter of a rolling ball.
export function archSections(c,r){
  return wallSections(c,{...r,height:r.thickness}).map(({base,top})=>({
    base:base.map(p=>({...p,z:p.z+r.clearance})),
    top:top.map(p=>({...p,z:p.z+r.clearance}))
  }));
}

// Drawing geometry only. All heights and gradients come from the gameplay height field.
import { groundAt } from './terrain.mjs?v=idlecontact1';
const cache=new WeakMap();
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
const point=(x,y,z)=>({x,y,z});
const mid=pts=>({x:pts.reduce((s,p)=>s+p.x,0)/pts.length,y:pts.reduce((s,p)=>s+p.y,0)/pts.length,z:pts.reduce((s,p)=>s+p.z,0)/pts.length});
function edgeKey(a,b){return [a.x,a.y,b.x,b.y].join(',');}
export function terrainGeometry(c){
 if(cache.has(c))return cache.get(c);
 const b=c.bounds,base=c.theme==='Genting Adventure'?-62:-22;
 const xs=new Set([b.x,b.x+b.w]),ys=new Set([b.y,b.y+b.h]);
 // Subdivide at every material, cutout and height-field boundary. The extra
 // mowing-strip subdivisions also make far-to-near drawing robust at low angles.
 for(let x=b.x+44;x<b.x+b.w;x+=44)xs.add(x);
 for(let y=b.y+22;y<b.y+b.h;y+=22)ys.add(y);
 for(const r of [...c.terrain,...c.surfaces,...c.water,...c.voids]){
  for(const x of [r.x,r.x+r.w])if(x>b.x&&x<b.x+b.w)xs.add(x);
  for(const y of [r.y,r.y+r.h])if(y>b.y&&y<b.y+b.h)ys.add(y);
 }
 const xx=[...xs].sort((a,b)=>a-b),yy=[...ys].sort((a,b)=>a-b),tops=[],edges=new Map(),faces=[],rails=[];
 for(let i=0;i<xx.length-1;i++)for(let j=0;j<yy.length-1;j++){
  const x=xx[i],y=yy[j],w=xx[i+1]-x,h=yy[j+1]-y,m={x:x+w/2,y:y+h/2};
  if(c.voids.some(r=>inside(m,r)))continue;
  const g=groundAt(c,m.x,m.y),z=(x,y)=>g.z+g.gx*(x-m.x)+g.gy*(y-m.y);
  const points=[point(x,y,z(x,y)),point(x+w,y,z(x+w,y)),point(x+w,y+h,z(x+w,y+h)),point(x,y+h,z(x,y+h))];
  const surface=c.water.some(r=>inside(m,r))?'water':c.surfaces.find(r=>inside(m,r))?.type||'grass';
  const bridge=surface==='grass'&&c.water.some(l=>c.water.some(r=>l.y===r.y&&l.x+l.w<=m.x&&r.x>=m.x&&r.x-l.x-l.w<=140&&m.y>=l.y&&m.y<=l.y+Math.min(l.h,r.h)));
  const tile={points,mid:mid(points),gx:g.gx,gy:g.gy,surface:bridge?'bridge':surface,stripe:Math.floor((y-b.y)/22)%2,w,h};
  tops.push(tile);for(let k=0;k<4;k++){const a=points[k],d=points[(k+1)%4];edges.set(edgeKey(a,d),{a,b:d});}
 }
 for(const {a,b:d} of edges.values()){
  const neighbor=edges.get(edgeKey(d,a)),lowA=neighbor?.b.z??base,lowB=neighbor?.a.z??base;
  if(a.z<=lowA+1e-6&&d.z<=lowB+1e-6)continue;
  // If two planes cross along an edge, split where their elevations match.
  let p=a,q=d,za=lowA,zb=lowB;
  if((a.z-lowA)*(d.z-lowB)<0){
   const t=(a.z-lowA)/((a.z-lowA)-(d.z-lowB)),cross=point(a.x+(d.x-a.x)*t,a.y+(d.y-a.y)*t,a.z+(d.z-a.z)*t);
   if(a.z<lowA){p=cross;za=cross.z;}else{q=cross;zb=cross.z;}
  }
  const points=[p,q,point(q.x,q.y,Math.min(q.z,zb)),point(p.x,p.y,Math.min(p.z,za))];
  const dx=d.x-a.x,dy=d.y-a.y;
  faces.push({points,mid:mid(points),dx,dy,outer:!neighbor});
  // Only the physical outer boundary has a rail. A void has an exposed drop.
  const outside=(a.x===b.x&&d.x===b.x)||(a.x===b.x+b.w&&d.x===b.x+b.w)||(a.y===b.y&&d.y===b.y)||(a.y===b.y+b.h&&d.y===b.y+b.h);
  if(outside&&!neighbor)rails.push({a,b:d,dx,dy});
 }
 const result={tops,faces,rails,base};cache.set(c,result);return result;
}
export function downhill(g){const n=Math.hypot(g.gx,g.gy);return n>1e-5?{x:-g.gx/n,y:-g.gy/n,grade:n}:null;}
export function terrainSummary(c,ball){
 const g=groundAt(c,ball.x,ball.y),cup=groundAt(c,c.cup.x,c.cup.y),delta=cup.z-g.z;
 return {delta,grade:Math.hypot(g.gx,g.gy),slopes:c.terrain.some(t=>t.from!==t.to)};
}
// Near-to-viewer world depth for orthographic rotation. Use the same camera
// coefficients for all geometry, including the raised top and profile faces.
export function cameraDepth(p,v){
 const s=Math.hypot(v.a,v.c)||1,sp=Math.hypot(v.b,v.d)/s,exaggeration=v.heightScale||1,cp=v.zScale/(s*exaggeration);
 return (v.b*p.x+v.d*p.y)*cp/Math.max(.001,sp)+(p.z||0)*exaggeration*s*sp;
}

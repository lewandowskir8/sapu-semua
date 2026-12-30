// Elevation in world units. Regions are axis-aligned linear height fields.
// Adjacent regions with matching endpoints make continuous ramps.
export function groundAt(c,x,y){
  const r=(c.terrain||[]).find(r=>x>=r.x-1e-7&&x<=r.x+r.w+1e-7&&y>=r.y-1e-7&&y<=r.y+r.h+1e-7);
  if(!r)return {z:0,gx:0,gy:0};
  const axis=r.axis||'y',length=axis==='x'?r.w:r.h,t=Math.max(0,Math.min(1,((axis==='x'?x:y)-r[axis])/length)),s=(r.to-r.from)/length;
  return {z:r.from+(r.to-r.from)*t,gx:axis==='x'?s:0,gy:axis==='y'?s:0};
}
export const heightAt=(c,p)=>groundAt(c,p.x,p.y).z;

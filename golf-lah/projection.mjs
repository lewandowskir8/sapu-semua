// Orthographic orbit. Camera is local presentation only; shots always use
// the same world x/y coordinates and the same host physics.
export const VIEW=Object.freeze({a:.77,b:-.14,c:.15,d:.78,e:8,f:114,zScale:.83});
export const DEFAULT_CAMERA=Object.freeze({yaw:-.24,pitch:.77});
export const SIDE_CAMERA=Object.freeze({yaw:-Math.PI/2,pitch:.42});
const TAU=2*Math.PI;
// A modest vertical display exaggeration makes real height changes readable.
// The entire scene (ball, cup, terrain and walls) uses the same scale.
const HEIGHT_SCALE=1.28;
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
export function moveCamera(camera,dx,dy){
  return {yaw:((camera.yaw+dx+Math.PI)%TAU+TAU)%TAU-Math.PI,pitch:limit(camera.pitch+dy,.28,Math.PI/2)};
}
export function orbitView(course,camera=DEFAULT_CAMERA,width=480,height=720){
  const b=course.bounds,co=Math.cos(camera.yaw),si=Math.sin(camera.yaw),
    sin=Math.sin(camera.pitch),cos=Math.cos(camera.pitch),elevation=cos*HEIGHT_SCALE;
  // Fit the complete playable footprint and highest raised green/flag,
  // including at ninety degrees, so rotating never loses the cup.
  const top=Math.max(0,...(course.terrain||[]).flatMap(t=>[t.from,t.to]))+52;
  const pts=[];
  for(const x of [b.x-10,b.x+b.w+10])for(const y of [b.y-10,b.y+b.h+10])for(const z of [course.theme==='Genting Adventure'?-62:-22,top])
    pts.push({x:co*x-si*y,y:(si*x+co*y)*sin-z*elevation});
  const l=Math.min(...pts.map(p=>p.x)),r=Math.max(...pts.map(p=>p.x)),t=Math.min(...pts.map(p=>p.y)),bot=Math.max(...pts.map(p=>p.y));
  const s=Math.min((width-30)/(r-l),(height-70)/(bot-t),1.35);
  return {a:s*co,b:s*si*sin,c:-s*si,d:s*co*sin,e:width/2-s*(l+r)/2,f:height/2-s*(t+bot)/2,zScale:s*elevation,heightScale:HEIGHT_SCALE};
}
export function viewPoint(p,view=VIEW){const {a,b,c,d,e,f,zScale}=view;return {x:a*p.x+c*p.y+e,y:b*p.x+d*p.y+f-(p.z||0)*zScale};}
export function worldPoint(p,view=VIEW){const {a,b,c,d,e,f}=view,det=a*d-b*c;const x=p.x-e,y=p.y-f;return {x:(d*x-c*y)/det,y:(a*y-b*x)/det};}
export function lift(p,z=p.z||0,view=VIEW){return worldPoint(viewPoint({...p,z},view),view);}


// Interpolate along the shortest yaw arc; do not interpolate a shot vector.
export function blendCamera(from,to,t){const d=((to.yaw-from.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;return {yaw:from.yaw+d*t,pitch:from.pitch+(to.pitch-from.pitch)*t};}

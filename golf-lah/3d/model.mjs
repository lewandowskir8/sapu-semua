import {COURSES,RADIUS} from '../courses.mjs?v=2026123009';
import {heightAt,groundAt} from '../terrain.mjs?v=wallcontact1';
import {simulate,validShot,DT} from '../physics.mjs?v=wallcontact1';
export const HOLES=[0,5,13];
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const inside=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
// Sample inside a cell to select the correct linear terrain patch at discontinuities.
export function terrainCells(c){
 const b=c.bounds,xs=new Set([b.x,b.x+b.w]),ys=new Set([b.y,b.y+b.h]);
 for(const r of [...c.terrain,...c.voids,...c.water,...c.surfaces]){xs.add(clamp(r.x,b.x,b.x+b.w));xs.add(clamp(r.x+r.w,b.x,b.x+b.w));ys.add(clamp(r.y,b.y,b.y+b.h));ys.add(clamp(r.y+r.h,b.y,b.y+b.h));}
 for(let x=b.x;x<b.x+b.w;x+=24)xs.add(x);for(let y=b.y;y<b.y+b.h;y+=24)ys.add(y);
 const xx=[...xs].sort((a,b)=>a-b),yy=[...ys].sort((a,b)=>a-b),cells=[];
 for(let i=0;i<xx.length-1;i++)for(let j=0;j<yy.length-1;j++){const x=xx[i],y=yy[j],w=xx[i+1]-x,h=yy[j+1]-y,cx=x+w/2,cy=y+h/2;if(c.voids.some(r=>inside(cx,cy,r)))continue;const t=groundAt(c,cx,cy);const z=(a,b)=>t.z+t.gx*(a-cx)+t.gy*(b-cy);cells.push({x,y,w,h,z:[z(x,y),z(x+w,y),z(x+w,y+h),z(x,y+h)],water:c.water.some(r=>inside(cx,cy,r)),surface:c.surfaces.find(r=>inside(cx,cy,r))?.type||'grass'});}
 return cells;
}
export function shotFor(heading,power){const p=clamp(power,2,100)/100*.999999999;return {x:Math.cos(heading)*p,y:Math.sin(heading)*p};}
export function guide(c,ball,heading,power,tick){
 const shot=shotFor(heading,power);if(!validShot(shot))return [];
 const result=simulate({...ball,tick},shot,c,{sampleEvery:3});if(!result)return [];
 let previous=result.points[0],total=0,bounces=0,next=12,out=[];
 for(const p of result.points.slice(1)){bounces+=p.bounces||0;if(bounces>1)break;const d=Math.hypot(p.x-previous.x,p.y-previous.y);if(d>110)break;total+=d;if(total>=next){out.push({...p,z:Math.max(p.z??0,heightAt(c,p))+RADIUS+2});next=total+15;}previous=p;if(total>=165)break;}return out;
}
export function cameraPose(c,ball,heading,zoom,wide,aspect){
 const b=c.bounds;if(wide){const cx=b.x+b.w/2,cy=b.y+b.h/2;return {eye:[cx,Math.max(b.w/Math.max(.5,aspect),b.h)*1.12*zoom,cy+1],target:[cx,0,cy]};}
 const z=ball.z??heightAt(c,ball),distance=125*zoom,dx=Math.cos(heading),dy=Math.sin(heading);
 return {eye:[ball.x-dx*distance,z+95*zoom,ball.y-dy*distance],target:[ball.x+dx*67,z+4,ball.y+dy*67]};
}

import { HEIGHT, WIDTH, RADIUS } from './courses.mjs?v=2027010208';
import { VIEW, orbitView, lift as projectLift, viewPoint, worldPoint } from './projection.mjs?v=2027010208';
import { obstacleAt, validShot } from './physics.mjs?v=2027010208';
import { heightAt, wallSections, archSections } from './terrain.mjs?v=2027010208';
import { aimGuide } from './guide.mjs?v=2027010208';
import { screenDirectionMarker, paintDirectionArrow } from './aim-marker.mjs?v=2027010208';
import { terrainGeometry, downhill, cameraDepth } from './terrain-view.mjs?v=2027010208';

// Synchronous drawing only: each draw explicitly selects its projection.
let view=VIEW;
const lift=(p,z=p.z||0)=>projectLift(p,z,view);
const offset=(p,x,y)=>{const q=viewPoint(p,view);return worldPoint({x:q.x+x,y:q.y+y},view);};
function exposed(pts,i){const a=pts[i],b=pts[(i+1)%pts.length];return (b.y-a.y)*view.b-(b.x-a.x)*view.d>1e-6;}
const C = {
  kampung: { ground: '#c0ca83', grass: '#69a762', stripe: '#77b36a', rail: '#896b46', side: '#654e36' },
  mamak: { ground: '#e1bd91', grass: '#619d73', stripe: '#70a77d', rail: '#b75340', side: '#783e36' },
  langkawi: { ground: '#e1cc98', grass: '#70a86a', stripe: '#81b576', rail: '#b88b55', side: '#76553a' },
  kl: { ground:'#26344c',grass:'#387f79',stripe:'#438c82',rail:'#629ba0',side:'#254b5d' },
  genting: {ground:'#9ba6a0',grass:'#7ca776',stripe:'#8db984',rail:'#b5b7a4',side:'#67746c'},
  pasar: {ground:'#d6b28c',grass:'#548d72',stripe:'#639c7d',rail:'#ad6350',side:'#734738'},
};
const palette = c => ({'Mamak Madness':C.mamak,'Langkawi Escape':C.langkawi,'KL After Dark':C.kl,'Genting Adventure':C.genting,'Pasar Malam':C.pasar}[c.theme]||C.kampung);
function rect(ctx, r, color) { ctx.fillStyle = color; ctx.fillRect(r.x, r.y, r.w, r.h); }
function line(ctx, x, y, x2, y2, color, width = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function corners(r){
  const pts=[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h}];
  if(!r.angle)return pts;
  const cx=r.x+r.w/2,cy=r.y+r.h/2,co=Math.cos(r.angle),si=Math.sin(r.angle);
  return pts.map(q=>({x:cx+(q.x-cx)*co-(q.y-cy)*si,y:cy+(q.x-cx)*si+(q.y-cy)*co}));
}
const xy=p=>[p.x,p.y];
function wallGeometry(r,c){
  return wallSections(c,r).map(({base,top})=>({footprint:base,base:base.map(q=>lift(q,q.z)),top:top.map(q=>lift(q,q.z))}));
}
// Project each real wall face and compare its depth at the ball's screen
// position. This avoids the false "ball on top of a wall" painter's-order
// illusion without moving the ball or changing collision rules.
function faceDepthAt(p,face,v){
  const a=face[0],b=face[1],c=face[2];
  const A=viewPoint(a,v),B=viewPoint(b,v),C=viewPoint(c,v);
  const dx=B.x-A.x,dy=B.y-A.y,ex=C.x-A.x,ey=C.y-A.y;
  const det=dx*ey-dy*ex;
  if(Math.abs(det)<1e-7)return -Infinity;
  const u=((p.x-A.x)*ey-(p.y-A.y)*ex)/det;
  const w=(dx*(p.y-A.y)-dy*(p.x-A.x))/det;
  if(u<0||w<0||u+w>1)return -Infinity;
  return (1-u-w)*cameraDepth(a,v)+u*cameraDepth(b,v)+w*cameraDepth(c,v);
}
function wallFaces(base,top){
  const n=base.length;
  return [top,...base.map((p,i)=>[p,base[(i+1)%n],top[(i+1)%n],top[i]])];
}
function occlusionFaces(c,tick){
  const faces=[];
  for(const r of [...c.walls,...c.movers.map(m=>obstacleAt(m,tick))]){
    for(const {base,top} of wallSections(c,r))faces.push(...wallFaces(base,top));
  }
  for(const a of c.arches||[])for(const {base,top} of archSections(c,a))faces.push(...wallFaces(base,top));
  for(const {a,b,dx,dy} of terrainGeometry(c).rails){
    const n=Math.hypot(dx,dy),x=dy/n*5,y=-dx/n*5;
    const base=[a,b,{...b,x:b.x+x,y:b.y+y},{...a,x:a.x+x,y:a.y+y}];
    faces.push(...wallFaces(base,base.map(p=>({...p,z:p.z+14}))));
  }
  return faces;
}
export function ballBehindWall(ball,c,v,tick=0,faces=occlusionFaces(c,tick)){
  const floor=heightAt(c,ball),s=Math.hypot(v.a,v.c);
  const p={...ball,z:floor+Math.max(0,(ball.z??floor)-floor)+Math.min(RADIUS*(ball.scale??1)*s/Math.max(v.zScale,1e-8),RADIUS)};
  const q=viewPoint(p,v),depth=cameraDepth(p,v);
  return faces.some(f=>f.slice(2).some((next,i)=>faceDepthAt(q,[f[0],f[i+1],next],v)>depth+.1));
}
function wall3d(ctx,{footprint,base,top},p){
  const n=footprint.length;
  for(let i=0;i<n;i++)if(exposed(footprint,i)){
    const j=(i+1)%n,face=[base[i],base[j],top[j],top[i]].map(xy);
    poly(ctx,face,p.side);
    const a=footprint[i],b=footprint[j],len=Math.hypot(b.x-a.x,b.y-a.y)||1;
    const light=((b.y-a.y)*-.6+(b.x-a.x)*.8)/len;
    poly(ctx,face,light>0?'#fff5dd22':'#10241f32');
    line(ctx,base[i].x,base[i].y,base[j].x,base[j].y,'#152d2860',1.5);
  }
  poly(ctx,top.map(xy),p.rail);
  for(let i=0;i<n;i++){
    const a=top[i],b=top[(i+1)%n];line(ctx,a.x,a.y,b.x,b.y,i<2?'#fff8e6a0':'#253d3466',1.35);
  }
}
// Small per-tile shading adjustments preserve the original palette and read
// as a solid hill, rather than a green rectangle with an arrow on it.
function tint(hex,n){
  const v=parseInt(hex.slice(1),16),clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
  return '#'+[v>>16,(v>>8)&255,v&255].map(x=>clamp(x+n).toString(16).padStart(2,'0')).join('');
}
function surfaceFace(ctx,pts,color){
  // A narrow same-colour stroke eliminates antialias seams between contiguous cells.
  poly(ctx,pts,color);ctx.strokeStyle=color;ctx.lineWidth=.65;ctx.stroke();
}
const onGround=(cell,x,y)=>({x,y,z:cell.mid.z+(x-cell.mid.x)*cell.gx+(y-cell.mid.y)*cell.gy});
function terrain3d(ctx,c,p,options){
  const mesh=terrainGeometry(c),queue=[],solids=[],shadows=[];
  const add=(pos,draw,layer=queue)=>layer.push({d:cameraDepth(pos,view),draw});
  const project=pts=>pts.map(q=>xy(lift(q,q.z)));
  const isVisible=f=>f.dy*view.b-f.dx*view.d>1e-6;
  const maxZ=Math.max(1,...c.terrain.map(r=>Math.max(r.from,r.to)));
  for(const t of mesh.tops)add(t.mid,()=>{
    const slope=downhill(t),surface=t.surface;
    const colors={water:'#399ab1',sand:'#deb87d',mud:'#987358',ice:'#a5dcea',boost:'#cbb855',slope:'#a2b790',bridge:'#b58c59'};
    let col=colors[surface]||(t.stripe?p.stripe:p.grass);
    if(surface==='grass'||surface==='slope')
      col=tint(col,Math.round(t.mid.z/maxZ*19-(t.gx*.65+t.gy*.45)*48));
    const pts=project(t.points);surfaceFace(ctx,pts,col);
    if(surface==='water'&&t.w>12&&t.h>10){
      const y=t.mid.y,x=t.mid.x+Math.sin((options.time||0)/900+t.mid.y)*Math.min(4,t.w*.12);
      const a=onGround(t,x-t.w*.23,y),b=onGround(t,x+t.w*.23,y);
      const q=lift(a,a.z+.4),r=lift(b,b.z+.4);line(ctx,q.x,q.y,r.x,r.y,'#a9e7eb99',1.6);
    }else if(surface==='bridge'&&t.h>6){
      for(let y=t.points[0].y+5;y<t.points[2].y;y+=9){const a=onGround(t,t.points[0].x,y),b=onGround(t,t.points[1].x,y);const q=lift(a,a.z+.2),r=lift(b,b.z+.2);line(ctx,q.x,q.y,r.x,r.y,'#77583e75',1);}
    }else if(surface==='grass'&&t.w>12&&t.h>10){
      const q=onGround(t,t.mid.x-4,t.mid.y+3),a=lift(q,q.z+.25);circle(ctx,a.x,a.y,.7,'#ffffff24');
    }
    if(slope&&surface!=='water'&&surface!=='bridge'){
      // Contours are perpendicular to gravity, even on a future x-axis ramp.
      // They remain visible in the true overhead view.
      const a=onGround(t,t.mid.x-slope.y*Math.min(t.w,t.h)*.44,t.mid.y+slope.x*Math.min(t.w,t.h)*.44);
      const b=onGround(t,t.mid.x+slope.y*Math.min(t.w,t.h)*.44,t.mid.y-slope.x*Math.min(t.w,t.h)*.44);
      const q=lift(a,a.z+.5),r=lift(b,b.z+.5);line(ctx,q.x,q.y,r.x,r.y,'#eaf4ce99',1.5);
      if(options.slopes!==false&&t.stripe&&t.w>23&&t.h>12){
        const d=8,wing=5,tail={x:t.mid.x-slope.x*d*.4,y:t.mid.y-slope.y*d*.4},tip={x:t.mid.x+slope.x*d,y:t.mid.y+slope.y*d};
        const pts=[{x:tail.x-slope.y*wing,y:tail.y+slope.x*wing},tip,{x:tail.x+slope.y*wing,y:tail.y-slope.x*wing}].map(v=>{const a=onGround(t,v.x,v.y);return lift(a,a.z+1);});
        line(ctx,pts[0].x,pts[0].y,pts[1].x,pts[1].y,'#183e34ce',4);line(ctx,pts[1].x,pts[1].y,pts[2].x,pts[2].y,'#183e34ce',4);
        line(ctx,pts[0].x,pts[0].y,pts[1].x,pts[1].y,'#fff5cb',2);line(ctx,pts[1].x,pts[1].y,pts[2].x,pts[2].y,'#fff5cb',2);
      }
    }
    // Boost force is a surface effect, not a fictional gradient.
    if(surface==='boost'&&t.w>20&&t.h>12){
      const r=c.surfaces.find(r=>t.mid.x>=r.x&&t.mid.x<=r.x+r.w&&t.mid.y>=r.y&&t.mid.y<=r.y+r.h);const n=Math.hypot(r?.ax||0,r?.ay||0)||1,dx=(r?.ax||0)/n,dy=(r?.ay||0)/n;const q=[{x:t.mid.x-dy*5-dx*4,y:t.mid.y+dx*5-dy*4},{x:t.mid.x+dx*6,y:t.mid.y+dy*6},{x:t.mid.x+dy*5-dx*4,y:t.mid.y-dx*5-dy*4}].map(v=>lift(v,t.mid.z+.5));line(ctx,q[0].x,q[0].y,q[1].x,q[1].y,'#fffbd8',2);line(ctx,q[1].x,q[1].y,q[2].x,q[2].y,'#fffbd8',2);
    }
  });
  for(const f of mesh.faces)if(isVisible(f))add(f.mid,()=>{
    const n=Math.hypot(f.dx,f.dy)||1,light=(f.dy*-.6+f.dx*.8)/n;
    const color=tint(p.side,Math.round(light*17-8));
    surfaceFace(ctx,project(f.points),color);
    // Rock/soil strata follow the true profile (not the screen's horizontal).
    const [a,b,d,e]=f.points;
    for(const k of [.38,.72]){
      const q={...a,z:a.z+(e.z-a.z)*k},r={...b,z:b.z+(d.z-b.z)*k};
      const u=lift(q,q.z),v=lift(r,r.z);line(ctx,u.x,u.y,v.x,v.y,k===.38?'#ffffff26':'#142b3055',1.7);
    }
  });
  // Border strips share the same endpoints as the surface, including ramps.
  // Void cutouts have a bare cliff, not a pretend collision rail.
  for(const r of mesh.rails){
    const {a,b,dx,dy}=r,n=Math.hypot(dx,dy),ix=dy/n*5,iy=-dx/n*5,h=14;
    const c0={x:a.x+ix,y:a.y+iy,z:a.z},c1={x:b.x+ix,y:b.y+iy,z:b.z};
    const high=q=>({...q,z:q.z+h}),points=[high(a),high(b),high(c1),high(c0)],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2+h/2};
    add(mid,()=>{
      if(isVisible(r))surfaceFace(ctx,project([c0,c1,high(c1),high(c0)]),p.side);
      else surfaceFace(ctx,project([a,b,high(b),high(a)]),tint(p.side,8));
      surfaceFace(ctx,project(points),p.rail);
      const [u,v]=points.map(q=>lift(q,q.z));line(ctx,u.x,u.y,v.x,v.y,'#ffffff55',1.2);
    },solids);
  }
  // Terrain tiles have large projected footprints: a centre-depth sort can
  // incorrectly paint them over a raised wall. Keep playable barriers above
  // the terrain, and draw all ground shadows before any barrier faces.
  const obstacle=(r,colors,spin=false)=>{
    const q={x:r.x+r.w/2,y:r.y+r.h/2},g=wallGeometry(r,c);
    // Shadow lies on the terrain, not at the wall's elevated screen-space base.
    const shadow=wallSections(c,{...r,x:r.x+3,y:r.y+4});
    shadows.push(()=>{
      ctx.beginPath();
      for(const {base} of shadow){
        const pts=base.map(v=>lift(v,v.z+.08));ctx.moveTo(pts[0].x,pts[0].y);
        for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();
      }
      ctx.fillStyle='#162c3850';ctx.fill();
    });
    add({...q,z:heightAt(c,q)+12},()=>{
      for(const section of g)wall3d(ctx,section,colors);
      if(spin){const v=lift(q,heightAt(c,q)+27);circle(ctx,v.x,v.y,10,'#8b5f38');circle(ctx,v.x,v.y,5,'#f9dc90');}
    },solids);
  };
  for(const w of c.walls)obstacle(w,p);
  for(const m of c.movers)obstacle(obstacleAt(m,options.tick??0),{rail:'#f1bd68',side:'#8c5c37'},m.spin);
  queue.sort((a,b)=>a.d-b.d);for(const item of queue)item.draw();
  for(const shadow of shadows)shadow();
  solids.sort((a,b)=>a.d-b.d);for(const item of solids)item.draw();
  // Supported lintels are drawn after their piers, never as intersecting
  // ground-level walls. The occlusion pass still shows the ball locator.
  for(const a of c.arches||[])for(const {base,top} of archSections(c,a))
    wall3d(ctx,{footprint:base,base:base.map(q=>lift(q,q.z)),top:top.map(q=>lift(q,q.z))},{rail:'#d9a277',side:p.side});
}
function palm(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  circle(ctx, 3, 5, 16, '#254e3d25');
  circle(ctx, 0, 0, 4, '#83613d');
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 3);
    ctx.fillStyle = i % 2 ? '#3c7654' : '#4a9160';
    ctx.beginPath(); ctx.ellipse(10, 0, 12, 4, 0, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
// Upright scenery block in the 360 x 540 scenery plane. Solid faces follow the
// orbit camera, so props stand on the ground instead of lying flat on it.
function block(ctx,x,y,w,h,z,{side,top,windows=false}){
  const at=(px,py,pz)=>{const q=lift({x:px*4/3,y:py*4/3},pz);return [q.x*.75,q.y*.75];};
  const pts=[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
  poly(ctx,pts.map(p=>at(p.x+3,p.y+4,0)),'#293d3740');
  for(let i=0;i<4;i++)if(exposed(pts,i)){
    const a=pts[i],b=pts[(i+1)%4];
    poly(ctx,[at(a.x,a.y,0),at(b.x,b.y,0),at(b.x,b.y,z),at(a.x,a.y,z)],tint(side,i%2?-14:0));
    if(windows)for(let k=.16;k<.9;k+=.17)for(const u of [.18,.58]){
      const p=(t,v)=>at(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,z*v);
      poly(ctx,[p(u,k),p(u+.22,k),p(u+.22,k+.08),p(u,k+.08)],Math.round(k*100+y+u*50)%3?'#f5d88b':'#5e91ad');
    }
  }
  return {at,pts};
}
function tower(ctx,x,y,w,h,z){
  const {at,pts}=block(ctx,x,y,w,h,z,{side:'#39465f',windows:true});
  poly(ctx,pts.map(p=>at(p.x,p.y,z)),'#69748f');
}
function roof(ctx,x,y,w,h,color='#ad6941') {
  const {at,pts}=block(ctx,x,y,w,h,15,{side:'#8a6450'});
  const eave=[{x:x-2,y:y-2},{x:x+w+2,y:y-2},{x:x+w+2,y:y+h+2},{x:x-2,y:y+h+2}],apex=at(x+w/2,y+h/2,31);
  for(const front of [false,true])for(let i=0;i<4;i++)if(exposed(pts,i)===front){
    const a=eave[i],b=eave[(i+1)%4];
    poly(ctx,[at(a.x,a.y,15),at(b.x,b.y,15),apex],tint(color,[30,8,-6,18][i]));
  }
}
function scenery(ctx, p, c, time) {
  const WIDTH=360,HEIGHT=540;
  const b={x:c.bounds.x*.75,y:c.bounds.y*.75,w:c.bounds.w*.75,h:c.bounds.h*.75};
  if(c.theme==='KL After Dark'){
    for(let side=0;side<2;side++)for(let y=12;y<HEIGHT;y+=73){
      tower(ctx,side?334:3,y,22,22,58+(y%3)*12);
    }
    line(ctx,b.x,20,b.x+b.w,20,'#8ce1e2',2);
  }else if(c.theme==='Genting Adventure'){
    for(let y=0;y<HEIGHT;y+=58){
      poly(ctx,[[0,y+70],[0,y],[29,y+26],[18,y+43]],'#697e79');
      poly(ctx,[[360,y+68],[360,y],[332,y+28],[345,y+44]],'#758d84');
      circle(ctx,15,y+39,8,'#476e62');circle(ctx,346,y+12,7,'#567b6b');
    }
    roof(ctx,105,6,55,23,'#a6684a');roof(ctx,210,6,45,23,'#98583f');
  }else if(c.theme==='Kampung Classic'){
    for(let y=8;y<HEIGHT;y+=15){line(ctx,5,y,b.x-9,y+6,'#799b58',2);line(ctx,b.x+b.w+9,y+6,355,y,'#799b58',2);}
    roof(ctx,14,12,30,29);roof(ctx,316,474,29,28);palm(ctx,18,100,.7);palm(ctx,343,391,.7);
  }else if(c.theme==='Langkawi Escape'){
    rect(ctx,{x:0,y:0,w:18,h:HEIGHT},'#72b9bc');rect(ctx,{x:342,y:0,w:18,h:HEIGHT},'#72b9bc');
    for(let y=14;y<HEIGHT;y+=27){line(ctx,3,y,15,y+2,'#dbf5e7aa',2);line(ctx,345,y+8,357,y+11,'#dbf5e7aa',2);}
    palm(ctx,19,110,.7);palm(ctx,340,450,.7);roof(ctx,110,4,50,25,'#c3a45f');
  }else{
    for(let y=0;y<HEIGHT;y+=24)line(ctx,0,y,WIDTH,y,'#b08f6848');
    for(let y=35;y<HEIGHT-20;y+=88){
      const x=4;
      if(c.theme==='Pasar Malam'){
        roof(ctx,x,y,24,36,y%3?'#b65d47':'#e3ab55');roof(ctx,332,y+32,24,36,'#ad6853');
      }else{
        circle(ctx,17,y+4,12,'#63483c55');circle(ctx,17,y,11,'#dfd0a5');circle(ctx,17,y,6,'#b7784d');
        circle(ctx,344,y+38,11,'#d49c69');circle(ctx,344,y+38,6,'#6a4934');
      }
    }
    if(c.theme==='Pasar Malam')for(let x=40;x<330;x+=19){line(ctx,x,14,x+19,14,'#795c48');circle(ctx,x,15,3,x%2?'#f6d77d':'#fc8e78');}
  }
}
// Matching gold rims connect the risky pipe mouth with its exit near the cup.
const PIPE={rim:'#ffc93c',edge:'#8a5a12',dark:'#1d1a14'};
function drawPipe(ctx,c){
  const ring=(p,r,fill)=>poly(ctx,Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12,q={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};return xy(lift(q,heightAt(c,p)+.3));}),fill);
  for(const [p,r] of [[c.pipe.exit,6],[c.pipe,c.pipe.r]]){ring(p,r+4,PIPE.edge);ring(p,r+2.8,PIPE.rim);ring(p,r,PIPE.dark);}
  goldFlag(ctx,c,{x:c.pipe.x,y:c.pipe.y-c.pipe.r});
}
// Marks a gamble: a pipe mouth or the lip of a launch ramp.
function goldFlag(ctx,c,p){
  const z=heightAt(c,p),foot=lift(p,z),top=lift(p,z+34);
  const a=viewPoint(foot,view),b=viewPoint(top,view),pole=b.y>a.y-10?offset(foot,0,-10):top;
  line(ctx,foot.x,foot.y,pole.x,pole.y,'#fff9e5',2);
  poly(ctx,[pole,offset(pole,17,5),offset(pole,0,11)].map(xy),PIPE.rim);
}
// Background scenery stays behind the course regardless of yaw. These are
// quiet silhouettes, never interactive or capable of covering the playfield.
function themeBackdrop(ctx,p,c,time){
  if(c.theme==='Genting Adventure'){mountainBackdrop(ctx,c,time);return;}
  rect(ctx,{x:0,y:0,w:WIDTH,h:HEIGHT},p.ground);
  if(c.theme==='KL After Dark'){
    for(let i=0;i<12;i++){
      const x=i*44-12,h=35+(i*39%82),y=142-h;
      rect(ctx,{x,y,w:39,h},i%2?'#35435b':'#303e54');
      for(let j=11;j<h-7;j+=14)for(let k=7;k<35;k+=10)
        rect(ctx,{x:x+k,y:y+j,w:3,h:5},'#77818a');
    }
    line(ctx,0,143,WIDTH,143,'#425469',2);
  }else if(c.theme==='Langkawi Escape'){
    poly(ctx,[[0,0],[WIDTH,0],[WIDTH,64],[320,76],[215,60],[90,79],[0,58]],'#a7ceca');
    line(ctx,0,51,WIDTH,56,'#c4e1d6',2);
  }else if(c.theme==='Kampung Classic'){
    for(let i=0;i<5;i++)line(ctx,0,15+i*13,WIDTH,36+i*13,'#a4b875',1.3);
  }else{
    for(let y=18;y<HEIGHT;y+=46)line(ctx,0,y,WIDTH,y,'#a67d5830',1);
  }
}
function mountainBackdrop(ctx,c,time=0){
  rect(ctx,{x:0,y:0,w:WIDTH,h:HEIGHT},'#b3c9c4');
  for(let j=0;j<4;j++){
    const pts=[[-80,HEIGHT]];
    for(let i=-1;i<=10;i++)pts.push([i*65,94+j*132-(Math.sin(i*1.63+j*.7)*.5+.5)*(90-j*16)]);
    pts.push([WIDTH+80,HEIGHT]);poly(ctx,pts,['#a1b8b3','#829e95','#64897b','#477263'][j]);
  }
  // Cable gondolas and their cables are scenery only; never collide with the ball.
  if(c.id==='genting-down'){
    line(ctx,-20,86,WIDTH+20,16,'#344f4e',2);line(ctx,-20,94,WIDTH+20,24,'#758b86',1);
    for(const x of [37,430].map(x=>((x+time/95+40)%560+560)%560-40)){
      const y=86-(x+20)*70/(WIDTH+40);
      line(ctx,x,y,x,y+13,'#374c48',2);rect(ctx,{x:x-12,y:y+13,w:24,h:19},'#c46b4c');
      rect(ctx,{x:x-9,y:y+16,w:18,h:9},'#dce8df');rect(ctx,{x:x-12,y:y+30,w:24,h:3},'#744b39');
    }
  }
}
function drawBall(ctx,ball,color,skin='classic',scale=1){
  const r=RADIUS*Math.max(.16,scale);
  circle(ctx,ball.x,ball.y,r,'#263b35');
  const g=ctx.createRadialGradient(ball.x-r*.4,ball.y-r*.5,1,ball.x,ball.y,r);
  g.addColorStop(0,'#fffef1');g.addColorStop(.28,color);g.addColorStop(1,color);
  circle(ctx,ball.x,ball.y,r-0.8,g);
  if(skin==='striped')line(ctx,ball.x-r*.65,ball.y+r*.25,ball.x+r*.65,ball.y-r*.25,'#fffdf0',2);
  if(skin==='star')circle(ctx,ball.x,ball.y,2.2,'#fff6ca');
  circle(ctx,ball.x-r*.35,ball.y-r*.35,1.7,'#ffffffb0');
}
let terrainLayer=null;
function drawTerrainLayer(ctx,c,p,options){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  // One bounded offscreen layer, at actual board resolution. Static courses
  // reuse it while the ball rolls. Dynamic water and barriers need depth sorting.
  if(typeof document==='undefined'||c.movers.length||c.water.length){
    ctx.save();ctx.transform(view.a,view.b,view.c,view.d,view.e,view.f);terrain3d(ctx,c,p,options);ctx.restore();return;
  }
  const key=[c.id,w,h,view.a,view.b,view.c,view.d,view.e,view.f,view.zScale,options.slopes!==false].join('/');
  if(terrainLayer?.key!==key){
    const canvas=terrainLayer?.canvas||document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const layer=canvas.getContext('2d');layer.setTransform(w/WIDTH,0,0,h/HEIGHT,0,0);layer.transform(view.a,view.b,view.c,view.d,view.e,view.f);
    terrain3d(layer,c,p,options);terrainLayer={key,canvas};
  }
  ctx.drawImage(terrainLayer.canvas,0,0,WIDTH,HEIGHT);
}
export function drawCourse(ctx, c, ball, shot = null, trail = [], options = {}) {
  view=options.view||orbitView(c);
  const p = palette(c), b = c.bounds;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  themeBackdrop(ctx,p,c,options.time||0);
  ctx.save();ctx.transform(view.a,view.b,view.c,view.d,view.e,view.f);
  ctx.save();ctx.scale(4/3,4/3);scenery(ctx,p,c,options.time||0);ctx.restore();
  if(c.theme!=='Genting Adventure'){
    // One compound silhouette follows the actual fairway, not its bounding box.
    ctx.beginPath();for(const tile of terrainGeometry(c).tops){
      const pts=tile.points.map(q=>offset(lift(q,-22),7,10));
      ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();
    }ctx.fillStyle='#1d312b25';ctx.fill();
  }
  ctx.restore();
  drawTerrainLayer(ctx,c,p,{...options,tick:options.tick??ball.tick});
  ctx.save();ctx.transform(view.a,view.b,view.c,view.d,view.e,view.f);
  // Cup, tee and flag sit on the real terrain, including elevated greens.
  const tee=lift(c.tee,heightAt(c,c.tee)),cup=lift(c.cup,heightAt(c,c.cup)),flag=lift(c.cup,heightAt(c,c.cup)+46);
  circle(ctx,tee.x,tee.y,13,'#ffffff25');
  circle(ctx,cup.x,cup.y,c.cup.r+3,'#b2d89a');circle(ctx,cup.x,cup.y,c.cup.r,'#193c30');circle(ctx,cup.x+1,cup.y+1,c.cup.r-3,'#0b241e');
  if(c.pipe)drawPipe(ctx,c);
  if(c.launch)goldFlag(ctx,c,c.launch);
  // The flag is a marker, not an obstacle. Fade it around close putts.
  const nearCup=shot&&Math.hypot(ball.x-c.cup.x,ball.y-c.cup.y)<65;
  ctx.save();if(nearCup)ctx.globalAlpha=.42;
  const cupScreen=viewPoint(cup,view),flagScreen=viewPoint(flag,view);
  const pole=flagScreen.y>cupScreen.y-12?offset(cup,0,-12):flag;
  line(ctx,cup.x,cup.y,pole.x,pole.y,'#fff9e5',2.5);
  poly(ctx,[pole,offset(pole,23,7),offset(pole,0,15)].map(xy),'#ee644d');
  ctx.restore();
  trail.forEach((pt,i)=>{const q=lift(pt,pt.z??heightAt(c,pt));circle(ctx,q.x,q.y,RADIUS*(i+1)/(trail.length+2),'#f9f9ea55');});
  if(shot)drawGuide(ctx,c,ball,shot,options.tick??ball.tick);
  const balls=options.balls||[{...ball,color:'#fffef3'}];
  const faces=balls.length?occlusionFaces(c,options.tick??ball.tick):[];
  for(const b of balls)if(b.status!=='holed'){
    const floor=heightAt(c,b),altitude=Math.max(0,(b.z??floor)-floor),size=b.scale??1;
    const ground=viewPoint({...b,z:floor},view),s=Math.hypot(view.a,view.c);
    // Render the sphere with the same screen radius as collision geometry.
    // Its grounded lower silhouette must never hover above the contact point.
    const screen={x:ground.x,y:ground.y-Math.min(RADIUS*size*s,RADIUS*view.zScale)-altitude*view.zScale};
    const shadow=Array.from({length:24},(_,i)=>{
      const a=i*Math.PI/12,p={x:b.x+Math.cos(a)*RADIUS*.85*size,y:b.y+Math.sin(a)*RADIUS*.85*size};
      return xy(lift(p,heightAt(c,p)+.08));
    });
    const hidden=ballBehindWall(b,c,view,options.tick??ball.tick,faces);
    if(!hidden)poly(ctx,shadow,altitude>1?'#102f3b45':'#102f3b88');
    const det=view.a*view.d-view.b*view.c;
    ctx.save();ctx.transform(view.d/det,-view.b/det,-view.c/det,view.a/det,-(view.d*view.e-view.c*view.f)/det,(view.b*view.e-view.a*view.f)/det);
    const scale=(b.scale??1)*Math.hypot(view.a,view.c);
    if(hidden){
      // A dotted locator stays readable behind a solid obstacle, distinct
      // from a lit ball resting on the obstacle's top.
      const r=Math.max(5,RADIUS*scale);ctx.beginPath();ctx.arc(screen.x,screen.y,r,0,Math.PI*2);
      ctx.strokeStyle='#20382e';ctx.lineWidth=3;ctx.stroke();
      ctx.setLineDash([3,2]);ctx.strokeStyle=b.color||'#fffef3';ctx.lineWidth=1.8;ctx.stroke();
      ctx.setLineDash([]);circle(ctx,screen.x,screen.y,1.6,'#fffef3');
    }else drawBall(ctx,{...b,...screen},b.color||'#fffef3',b.skin,scale);
    ctx.restore();
  }
  for(const e of options.effects||[]){
    ctx.save();ctx.globalAlpha=1-e.progress;ctx.strokeStyle=e.color||'#fffde8';ctx.lineWidth=2;
    const q=lift(e,e.z??heightAt(c,e));ctx.beginPath();ctx.arc(q.x,q.y,7+e.progress*20,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  ctx.restore();
  if(shot)paintDirectionArrow(ctx,directionMarker(ball,shot,c,view,options.cssWidth??WIDTH));
}

// A reticle expresses the initial world-plane direction only; the dotted
// simulation remains the source of power, slope and fixed-wall bank feedback.
// The arrow stays at least 26 CSS pixels long on small devices and is never
// suppressed by cup capture, a short simulated path, the flag or other balls.
export function directionMarker(ball,shot,c,v,cssWidth=WIDTH){
  if(!validShot(shot))return null;
  const floor=heightAt(c,ball),origin=viewPoint({...ball,z:Math.max(floor,ball.z??floor)},v);
  origin.y-=Math.min(RADIUS*Math.hypot(v.a,v.c),RADIUS*v.zScale);
  return screenDirectionMarker(origin,v.a*shot.x+v.c*shot.y,v.b*shot.x+v.d*shot.y,
    RADIUS*Math.hypot(v.a,v.c),cssWidth);
}

let lastGuide=null;
function drawGuide(ctx,c,ball,shot,tick){
  const key=[c.id,ball.x,ball.y,ball.z,shot.x,shot.y].join('/');
  if(lastGuide?.key!==key)lastGuide={key,...aimGuide(ball,shot,c,tick)};
  const pts=lastGuide.points.map(p=>lift(p,(p.z??heightAt(c,p))+RADIUS*.55)),power=Math.hypot(shot.x,shot.y);
  if(pts.length<2)return;
  let walked=0,next=5;
  const color=power>.8?'#ffd084':'#fffef3';
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],len=Math.hypot(b.x-a.x,b.y-a.y);
    while(walked+len>=next&&len>0){const k=(next-walked)/len,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;
      circle(ctx,x,y,4.3,'#193e3ab9');circle(ctx,x,y,2.7,color);next+=14;}
    walked+=len;
  }
  if(lastGuide.bounce){const b=lift(lastGuide.bounce,(lastGuide.bounce.z??heightAt(c,lastGuide.bounce))+RADIUS*.55);ctx.beginPath();ctx.arc(b.x,b.y,8,0,Math.PI*2);ctx.strokeStyle='#ffe29c';ctx.lineWidth=2;ctx.stroke();}
}

import { WIDTH, HEIGHT, RADIUS } from './courses.mjs?v=2027010209';
import { heightAt, wallSections, archSections } from './terrain.mjs?v=2027010209';
import { obstacleAt, validShot } from './physics.mjs?v=2027010209';
import { terrainGeometry } from './terrain-view.mjs?v=2027010209';
import { aimGuide } from './guide.mjs?v=2027010209';
import { screenDirectionMarker, paintDirectionArrow } from './aim-marker.mjs?v=2027010209';

// A lightweight perspective camera, independent of the authoritative simulation.
// Canvas polygons are clipped to the near plane and painted far to near.
export const NEAR=12;
export function golferCamera(ball,heading,pitch=.23){
  const fx=Math.cos(heading),fy=Math.sin(heading),z=ball.z||0;
  return {x:ball.x-fx*92,y:ball.y-fy*92,z:z+50,fx,fy,rx:-fy,ry:fx,sp:Math.sin(pitch),cp:Math.cos(pitch),focal:395,cx:WIDTH/2,cy:HEIGHT*.51};
}
export function cameraPoint(p,c){
  const dx=p.x-c.x,dy=p.y-c.y,dz=(p.z||0)-c.z,f=dx*c.fx+dy*c.fy;
  return {x:dx*c.rx+dy*c.ry,y:f*c.sp+dz*c.cp,d:f*c.cp-dz*c.sp};
}
export function projectPoint(p,c){
  const q=cameraPoint(p,c);if(q.d<NEAR)return null;
  return {x:c.cx+c.focal*q.x/q.d,y:c.cy-c.focal*q.y/q.d,d:q.d,scale:c.focal/q.d};
}
export function clipPolygon(points,c){
  const a=points.map(p=>cameraPoint(p,c)),out=[];
  for(let i=0;i<a.length;i++){
    const p=a[i],q=a[(i+1)%a.length],inside=p.d>=NEAR,next=q.d>=NEAR;
    if(inside)out.push(p);
    if(inside!==next){const t=(NEAR-p.d)/(q.d-p.d);out.push({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,d:NEAR});}
  }
  return out.map(p=>({x:c.cx+c.focal*p.x/p.d,y:c.cy-c.focal*p.y/p.d,d:p.d}));
}
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
const point=(x,y,z)=>({x,y,z});
function face(ctx,pts,color){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(const p of pts.slice(1))ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fillStyle=color;ctx.fill();}
function circle(ctx,x,y,r,fill){ctx.beginPath();ctx.arc(x,y,Math.max(.1,r),0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
function ring(x,y,z,r,n=16){return Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return point(x+r*Math.cos(a),y+r*Math.sin(a),z);});}
function boxPoints(r){
  const p=[point(r.x,r.y,0),point(r.x+r.w,r.y,0),point(r.x+r.w,r.y+r.h,0),point(r.x,r.y+r.h,0)];
  if(!r.angle)return p;const cx=r.x+r.w/2,cy=r.y+r.h/2,co=Math.cos(r.angle),si=Math.sin(r.angle);
  return p.map(q=>point(cx+(q.x-cx)*co-(q.y-cy)*si,cy+(q.x-cx)*si+(q.y-cy)*co,0));
}
// Near-camera cutaway: walls behind the addressed ball may cover the
// entire view when the camera sits outside the green. Never cut away an
// obstacle extending forward into the intended shot.
export function foregroundWall(points,anchor,camera){
  const forward=p=>(p.x-anchor.x)*camera.fx+(p.y-anchor.y)*camera.fy;
  return points.every(p=>forward(p)<=1)&&points.some(p=>forward(p)>-135);
}
export function putterPose(pos,swing=-1){
  const r=Math.min(40,RADIUS*pos.scale);
  const width=r*1.85,depth=Math.max(6,r*.35);
  const movement=swing<0?0:Math.sin(swing*2*Math.PI)*r*.66;
  return {x:pos.x,y:pos.y+r+depth/2+5+movement,width,depth,r};
}
const themes={'Genting Adventure':['#9db7b6','#81a86e','#99b77c','#b1b5a1','#627568'],'KL After Dark':['#263b53','#3f8f80','#50a092','#719da3','#2b505d'],'Langkawi Escape':['#a9d9db','#76ac6c','#8dbb7d','#b78b56','#755939'],'Mamak Madness':['#efd5bd','#619b72','#73aa80','#be7359','#824737'],'Pasar Malam':['#dbc2a1','#609879','#77af8d','#ba7455','#765141']};
function backdrop(ctx,c,colors,heading){
  const mountain=c.theme==='Genting Adventure';
  ctx.fillStyle=colors[0];ctx.fillRect(0,0,WIDTH,HEIGHT);
  // Draw layered landscape silhouettes rather than a flat muddy void.
  if(mountain){
    for(let j=0;j<3;j++){
      const pts=[{x:-80,y:HEIGHT}];for(let i=-1;i<=9;i++)pts.push({x:i*72,y:HEIGHT*.32+j*65-(Math.sin(i*1.8+heading+j)*.5+.5)*(75-j*13)});
      pts.push({x:WIDTH+80,y:HEIGHT});face(ctx,pts,['#8fa7a7','#708e89','#496d63'][j]);
    }
    if(c.id==='genting-down'){
      ctx.strokeStyle='#496464';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-20,105);ctx.lineTo(WIDTH+20,26);ctx.stroke();
      for(const x of [75,390]){const y=105-(x+20)*79/(WIDTH+40);
        ctx.strokeStyle='#3d544c';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+13);ctx.stroke();
        ctx.fillStyle='#bd6f52';ctx.fillRect(x-11,y+13,22,18);ctx.fillStyle='#d4e3d9';ctx.fillRect(x-8,y+16,16,9);}
    }
  }else {
    // Low hills or city silhouettes give the horizon a sense of depth.
    const city=c.theme==='KL After Dark';
    if(city){for(let i=0;i<10;i++){const h=45+(i*47%92);ctx.fillStyle=i%2?'#45566d':'#37485e';ctx.fillRect(i*49,302-h,43,h);for(let y=316-h;y<290;y+=16)for(let x=i*49+8;x<i*49+38;x+=12){ctx.fillStyle='#d5ba77';ctx.fillRect(x,y,4,6);}}}
    else {const pts=[{x:0,y:360}];for(let i=0;i<9;i++)pts.push({x:i*60,y:292-Math.sin(i*1.2+heading)*30});pts.push({x:WIDTH,y:360});face(ctx,pts,'#8ca688');}
    ctx.fillStyle=city?'#425c64':'#9bab7e';ctx.fillRect(0,350,WIDTH,370);
  }
}
function heightOn(r,x,y){
  if(!r)return 0;const a=r.axis||'y',t=Math.max(0,Math.min(1,((a==='x'?x:y)-r[a])/(a==='x'?r.w:r.h)));return r.from+(r.to-r.from)*t;
}
let meshCache=new WeakMap();
export function groundMesh(c){
  if(meshCache.has(c))return meshCache.get(c);
  const b=c.bounds,xs=new Set([b.x,b.x+b.w]),ys=new Set([b.y,b.y+b.h]);
  for(let x=b.x+44;x<b.x+b.w;x+=44)xs.add(x);
  for(let y=b.y+44;y<b.y+b.h;y+=44)ys.add(y);
  for(const r of [...c.terrain,...c.voids,...c.water,...c.surfaces]){
    for(const x of [r.x,r.x+r.w])if(x>b.x&&x<b.x+b.w)xs.add(x);
    for(const y of [r.y,r.y+r.h])if(y>b.y&&y<b.y+b.h)ys.add(y);
  }
  const xx=[...xs].sort((a,b)=>a-b),yy=[...ys].sort((a,b)=>a-b),cells=[];
  for(let j=0;j<yy.length-1;j++)for(let i=0;i<xx.length-1;i++){
    const x=xx[i],y=yy[j],w=xx[i+1]-x,h=yy[j+1]-y,mid={x:x+w/2,y:y+h/2};
    if(c.voids.some(r=>inside(mid,r)))continue;
    const terrain=c.terrain.find(r=>inside(mid,r)),surface=c.water.some(r=>inside(mid,r))?'water':c.surfaces.find(r=>inside(mid,r))?.type;
    const points=boxPoints({x,y,w,h}).map(p=>({...p,z:heightOn(terrain,p.x,p.y)}));
    cells.push({points,surface,stripe:Math.floor((y-b.y)/44)%2,mid});
  }
  meshCache.set(c,cells);return cells;
}
let cachedGuide=null;
export function drawGolfer(ctx,c,anchor,heading,pitch,balls,shot,ball,options={}){
  const camera=golferCamera(anchor,heading,pitch), colors=themes[c.theme]||['#c7dbb5','#6ba262','#80b775','#99764c','#6f5035'],queue=[];
  ctx.clearRect(0,0,WIDTH,HEIGHT);backdrop(ctx,c,colors,heading);
  const add=(pts,color,bias=0)=>{
    const clipped=clipPolygon(pts,camera);if(clipped.length<3)return;
    const depth=pts.reduce((s,p)=>s+cameraPoint(p,camera).d,0)/pts.length;
    queue.push({d:depth+bias,draw:()=>face(ctx,clipped,color)});
  };
  const marker=(p,draw,bias=0)=>{const q=projectPoint(p,camera);if(q)queue.push({d:q.d+bias,draw:()=>draw(q)});};
  const surf={sand:'#d9b579',mud:'#987358',ice:'#a8dae8',water:'#368da6',boost:'#c9b65c',slope:'#a1b98c'};
  // Rock/soil sides, well below the playable greens, make the mountain drop visible.
  for(const cell of groundMesh(c)){
    const pts=cell.points,base=c.theme==='Genting Adventure'?-68:-12;
    for(let i=0;i<4;i++){
      const a=pts[i],b=pts[(i+1)%4],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;
      const out={x:mid.x+dy/n*.5,y:mid.y-dx/n*.5};
      if(!inside(out,c.bounds)||c.voids.some(r=>inside(out,r)))add([a,b,{...b,z:base},{...a,z:base}],colors[4]);
    }
    add(pts,surf[cell.surface]||colors[1+cell.stripe],.04);
  }
  const wall=(r,height=r.height||24)=>{
    for(const {base,top} of wallSections(c,{...r,height})){
      if(foregroundWall(base,anchor,camera))continue;
      for(let i=0;i<base.length;i++){const j=(i+1)%base.length;add([base[i],base[j],top[j],top[i]],i%2?colors[4]:'#52665a');}
      add(top,colors[3],-.05);
    }
  };
  for(const r of c.walls)wall(r);
  for(const a of c.arches||[])for(const {base,top} of archSections(c,a)){
    if(foregroundWall(base,anchor,camera))continue;
    for(let i=0;i<base.length;i++){const j=(i+1)%base.length;add([base[i],base[j],top[j],top[i]],colors[4]);}
    add(top,'#d9a277',-.05);
  }
  for(const m of c.movers)wall(obstacleAt(m,options.tick??ball.tick));
  for(const {a,b,dx,dy} of terrainGeometry(c).rails){
    const n=Math.hypot(dx,dy),offset=p=>({...p,x:p.x+dy/n*5,y:p.y-dx/n*5}),high=p=>({...p,z:p.z+14});
    const outerA=offset(a),outerB=offset(b);
    add([a,b,high(b),high(a)],colors[4]);
    add([outerA,outerB,high(outerB),high(outerA)],colors[4]);
    add([high(a),high(b),high(outerB),high(outerA)],colors[3]);
  }
  const z=heightAt(c,c.cup),cup=point(c.cup.x,c.cup.y,z+1);
  add(ring(cup.x,cup.y,cup.z,c.cup.r+2),'#b4d99b',-.3);add(ring(cup.x,cup.y,cup.z+.1,c.cup.r),'#182d26',-.4);
  if(c.pipe)for(const [p,r] of [[c.pipe.exit,6],[c.pipe,c.pipe.r]]){
    const pz=heightAt(c,p)+1;add(ring(p.x,p.y,pz,r+4),'#ffc93c',-.3);add(ring(p.x,p.y,pz+.1,r),'#1d1a14',-.4);
  }
  const flag=point(cup.x,cup.y,z+46);
  const f=projectPoint(flag,camera),g=projectPoint(cup,camera);
  if(f&&g)queue.push({d:g.d-.8,draw:()=>{ctx.strokeStyle='#fff9e5';ctx.lineWidth=Math.max(1,2*g.scale);ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(f.x,f.y);ctx.stroke();face(ctx,[f,{x:f.x+24*f.scale,y:f.y+7*f.scale},{x:f.x,y:f.y+17*f.scale}],'#ef614c');}});
  if(shot){
    const tick=options.tick??ball.tick,key=[c.id,ball.x,ball.y,ball.z,shot.x,shot.y].join('/');
    if(cachedGuide?.key!==key)cachedGuide={key,guide:aimGuide(ball,shot,c,tick)};const guide=cachedGuide.guide;
    for(let i=0;i<guide.points.length;i+=3){const pt=guide.points[i];marker({...pt,z:(pt.z||0)+1.5},q=>circle(ctx,q.x,q.y,Math.max(1.2,Math.min(5,2*q.scale)),'#fff8d7'),-.5);}
  }
  const foreground=[];
  for(const b of balls)if(b.status!=='holed'){
    add(ring(b.x,b.y,0,RADIUS*.85).map(p=>({...p,z:heightAt(c,p)+.08})),'#18372b77',-.1);
    const p={x:b.x,y:b.y,z:(b.z??heightAt(c,b))+RADIUS};
    const draw=q=>{
      const r=Math.max(1.5,Math.min(40,RADIUS*q.scale*(b.scale??1)));
      circle(ctx,q.x,q.y,r,'#25352d');circle(ctx,q.x,q.y,r*.86,b.color||'#f7f8ef');circle(ctx,q.x-r*.28,q.y-r*.32,r*.22,'#fffef4');
    };
    // The addressed ball must not be clipped by a ground tile's average depth.
    if(options.putter&&Math.hypot(b.x-anchor.x,b.y-anchor.y)<.01){const q=projectPoint(p,camera);if(q)foreground.push(()=>draw(q));}
    else marker(p,draw,-.75);
  }
  queue.sort((a,b)=>b.d-a.d);for(const p of queue)p.draw();
  for(const draw of foreground)draw();
  // Visible original putter, animated through the ball only upon accepted shot.
  if(options.putter){
    const pos=projectPoint({x:anchor.x,y:anchor.y,z:(anchor.z||0)+RADIUS},camera);
    if(pos){
      const {x,y,width,depth}=putterPose(pos,options.swing);
      const end=x+width*.39,shaftX=Math.min(WIDTH-10,end+74),shaftY=Math.min(HEIGHT+12,y+100);
      ctx.save();ctx.lineCap='round';
      ctx.strokeStyle='#303b43';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(shaftX,shaftY);ctx.lineTo(end,y);ctx.stroke();
      ctx.strokeStyle='#c7d2d2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(shaftX-1,shaftY);ctx.lineTo(end-1,y);ctx.stroke();
      ctx.fillStyle='#273a3c';ctx.fillRect(x-width/2,y-depth/2,width,depth);
      ctx.fillStyle='#adbac1';ctx.fillRect(x-width/2+2,y-depth/2,width-4,Math.max(2,depth*.28));ctx.restore();
    }
  }
  // Independent heading indicator for close putts, even when no path dots
  // survive cup clipping. It does not extend the predicted roll distance.
  if(validShot(shot)){
    const z=(ball.z??heightAt(c,ball))+RADIUS,n=Math.hypot(shot.x,shot.y);
    const a=projectPoint({...ball,z},camera),b=projectPoint({x:ball.x+shot.x/n*30,y:ball.y+shot.y/n*30,z},camera);
    if(a&&b)paintDirectionArrow(ctx,screenDirectionMarker(a,b.x-a.x,b.y-a.y,RADIUS*a.scale,options.cssWidth));
  }
}

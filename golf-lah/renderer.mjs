import { HEIGHT, WIDTH, RADIUS } from './courses.mjs?v=2026123009';
import { VIEW, lift as projectLift, viewPoint, worldPoint } from './projection.mjs?v=2026123009';
import { obstacleAt } from './physics.mjs?v=2026123009';
import { heightAt } from './terrain.mjs?v=2026123009';
import { aimGuide } from './guide.mjs?v=2026123009';

// Synchronous drawing only: each draw explicitly selects its projection.
let view=VIEW;
const lift=(p,z=p.z||0)=>projectLift(p,z,view);
const offset=(p,x,y)=>{const q=viewPoint(p,view);return worldPoint({x:q.x+x,y:q.y+y},view);};
const depth=p=>view.b*p.x+view.d*p.y;
function exposed(pts,i){const a=pts[i],b=pts[(i+1)%4];return (b.y-a.y)*view.b-(b.x-a.x)*view.d>1e-6;}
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
function wall3d(ctx,r,p,c,height=24){
  const footprint=corners(r),base=footprint.map(q=>lift(q,heightAt(c,q)));
  const top=footprint.map(q=>lift(q,heightAt(c,q)+height));
  poly(ctx,base.map(q=>xy(offset(q,4,5))),'#162c3850');
  for(let i=0;i<4;i++)if(exposed(footprint,i)){
    const j=(i+1)%4,face=[base[i],base[j],top[j],top[i]].map(xy);
    poly(ctx,face,p.side);if(i%2===0)poly(ctx,face,'#00000028');
  }
  poly(ctx,top.map(xy),p.rail);
  line(ctx,top[0].x,top[0].y,top[1].x,top[1].y,'#ffffff7b',1.8);
  line(ctx,top[0].x,top[0].y,top[3].x,top[3].y,'#ffffff42',1.4);
}
function terrain3d(ctx,c,p){
  const areas=c.terrain||[];
  for(const r of [...areas].sort((a,b)=>depth({x:a.x+a.w/2,y:a.y+a.h/2})-depth({x:b.x+b.w/2,y:b.y+b.h/2}))){
    const base=corners(r),top=base.map(q=>lift(q,heightAt(c,q)));
    // Show only the soil faces that face the current local camera.
    for(let i=0;i<4;i++)if(exposed(base,i)){
      const j=(i+1)%4,a=base[i],b=base[j],dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;
      const sample=q=>heightAt(c,{x:q.x+dy/n*.1,y:q.y-dx/n*.1});
      const za=sample(a),zb=sample(b),ta=heightAt(c,a),tb=heightAt(c,b);
      if(ta>za+.1||tb>zb+.1)poly(ctx,[lift(a,Math.min(za,ta)),lift(b,Math.min(zb,tb)),top[j],top[i]].map(xy),i%2?'#52675b':'#4a6357');
    }
    poly(ctx,top.map(xy),r.from===r.to?p.grass:'#739b65');
    for(let y=r.y+12;y<r.y+r.h;y+=24){
      const y2=Math.min(r.y+r.h,y+12);
      poly(ctx,[{x:r.x,y},{x:r.x+r.w,y},{x:r.x+r.w,y:y2},{x:r.x,y:y2}].map(q=>xy(lift(q,heightAt(c,q)))),p.stripe);
    }
    if(r.from!==r.to)for(let x=r.x+36;x<r.x+r.w-20;x+=66){
      const y=r.y+r.h/2,dir=r.from>r.to?-1:1;
      const a=lift({x:x-7,y:y-dir*5},heightAt(c,{x:x-7,y:y-dir*5})),b=lift({x,y:y+dir*7},heightAt(c,{x,y:y+dir*7})),d=lift({x:x+7,y:y-dir*5},heightAt(c,{x:x+7,y:y-dir*5}));
      line(ctx,a.x,a.y,b.x,b.y,'#e4f3c0ab',2);line(ctx,b.x,b.y,d.x,d.y,'#e4f3c0ab',2);
    }
  }
}
function sideRails(ctx,c,p){
  const b=c.bounds,cuts=[b.y,b.y+b.h,...[...(c.terrain||[]),...(c.voids||[])].flatMap(t=>[t.y,t.y+t.h])].filter(y=>y>=b.y&&y<=b.y+b.h).sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){const y=cuts[i-1],h=cuts[i]-y;if(h<.01)continue;
    // Sample the height just inside the playing area, not outside its edge.
    const absent=x=>(c.voids||[]).some(v=>x>=v.x-1&&x<=v.x+v.w+1&&y+h/2>=v.y&&y+h/2<=v.y+v.h);if(!absent(b.x))wall3d(ctx,{x:b.x,y,w:5,h},p,c,18);if(!absent(b.x+b.w))wall3d(ctx,{x:b.x+b.w-5,y,w:5,h},p,c,18);
  }
  const xs=[b.x,b.x+b.w,...(c.voids||[]).flatMap(v=>[v.x,v.x+v.w])].filter(x=>x>=b.x&&x<=b.x+b.w).sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++){const x=xs[i-1],w=xs[i]-x;if(w<.01)continue;for(const y of [b.y,b.y+b.h-5]){
    if(!(c.voids||[]).some(v=>x+w/2>=v.x&&x+w/2<=v.x+v.w&&y>=v.y-5&&y<=v.y+v.h+5))wall3d(ctx,{x,y,w,h:5},p,c,18);
  }}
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
function roof(ctx,x,y,w,h,color='#ad6941') {
  rect(ctx,{x:x+3,y:y+6,w,h},'#293d3740');
  rect(ctx,{x,y:y+5,w,h},'#755344');rect(ctx,{x,y,w,h},color);
  poly(ctx,[[x,y],[x+w/2,y-7],[x+w,y],[x+w/2,y+h/2]],'#f0b77d');
  for(let k=7;k<w;k+=8)line(ctx,x+k,y+4,x+k,y+h-2,'#684b3435');
}
function scenery(ctx, p, c, time) {
  const WIDTH=360,HEIGHT=540;
  if(c.theme!=='Genting Adventure')rect(ctx, { x: 0, y: 0, w: WIDTH, h: HEIGHT }, p.ground);
  const b={x:c.bounds.x*.75,y:c.bounds.y*.75,w:c.bounds.w*.75,h:c.bounds.h*.75};
  if(c.theme==='KL After Dark'){
    for(let side=0;side<2;side++)for(let y=12;y<HEIGHT;y+=73){
      let x=side?333:2,w=24,h=48+(y%3)*5;
      rect(ctx,{x:x+3,y:y+6,w,h},'#101b2d');rect(ctx,{x,y,w,h},'#39465f');
      rect(ctx,{x:x+3,y:y+3,w:w-6,h:7},'#69748f');
      for(let j=15;j<h-5;j+=9)for(let i=4;i<w-3;i+=8)rect(ctx,{x:x+i,y:y+j,w:3,h:4},(i+j+y)%3?'#f5d88b':'#5e91ad');
    }
    for(let x=b.x;x<b.x+b.w;x+=28)circle(ctx,x,20,3,'#8ce1e2');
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
  // Tiny seeded details remain outside the playable field.
  for(let i=0;i<34;i++){
    const y=(i*67+53)%HEIGHT,x=i%2?b.x-12:b.x+b.w+12;
    circle(ctx,x,y,1.5,p===C.kl?'#9aafb8':'#f5e6b255');
  }
}
function mountainBackdrop(ctx,c){
  rect(ctx,{x:0,y:0,w:WIDTH,h:HEIGHT},'#b3c9c4');
  for(let j=0;j<3;j++){
    const pts=[[-80,HEIGHT]];
    for(let i=-1;i<=10;i++)pts.push([i*65,110+j*130-(Math.sin(i*1.63+j*.7)*.5+.5)*(90-j*16)]);
    pts.push([WIDTH+80,HEIGHT]);poly(ctx,pts,['#91aaa4','#6f9286','#477263'][j]);
  }
  // Cable gondolas and their cables are scenery only; never collide with the ball.
  if(c.id==='genting-down'){
    line(ctx,-20,86,WIDTH+20,16,'#344f4e',2);line(ctx,-20,94,WIDTH+20,24,'#758b86',1);
    for(const x of [37,430]){
      const y=86-(x+20)*70/(WIDTH+40);
      line(ctx,x,y,x,y+13,'#374c48',2);rect(ctx,{x:x-12,y:y+13,w:24,h:19},'#c46b4c');
      rect(ctx,{x:x-9,y:y+16,w:18,h:9},'#dce8df');rect(ctx,{x:x-12,y:y+30,w:24,h:3},'#744b39');
    }
  }
}
function mountainPlatform(ctx,c){
  const b=c.bounds,pts=corners(b),top=pts.map(q=>lift(q,0)),bottom=pts.map(q=>lift(q,-62));
  for(let i=0;i<4;i++)if(exposed(pts,i)){
    const j=(i+1)%4;
    poly(ctx,[top[i],top[j],bottom[j],bottom[i]].map(xy),i%2?'#5e7169':'#425f55');
    const mid=pts[i],end=pts[j];
    for(let k=.16;k<.95;k+=.2){const q={x:mid.x+(end.x-mid.x)*k,y:mid.y+(end.y-mid.y)*k};
      const a=lift(q,-3),b=lift(q,-55);line(ctx,a.x,a.y,b.x,b.y,'#2f514b66',3);}
  }
}
function drawBall(ctx,ball,color,skin='classic',scale=1){
  const r=RADIUS*Math.max(.16,scale);
  circle(ctx,ball.x+2,ball.y+4,r+2,'#173a2d65');
  circle(ctx,ball.x,ball.y,r,'#263b35');
  const g=ctx.createRadialGradient(ball.x-r*.4,ball.y-r*.5,1,ball.x,ball.y,r);
  g.addColorStop(0,'#fffef1');g.addColorStop(.28,color);g.addColorStop(1,color);
  circle(ctx,ball.x,ball.y,r-0.8,g);
  if(skin==='striped')line(ctx,ball.x-r*.65,ball.y+r*.25,ball.x+r*.65,ball.y-r*.25,'#fffdf0',2);
  if(skin==='star')circle(ctx,ball.x,ball.y,2.2,'#fff6ca');
  circle(ctx,ball.x-r*.35,ball.y-r*.35,1.7,'#ffffffb0');
}
export function drawCourse(ctx, c, ball, shot = null, trail = [], options = {}) {
  view=options.view||VIEW;
  const p = palette(c), b = c.bounds;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  if(c.theme==='Genting Adventure')mountainBackdrop(ctx,c);else rect(ctx,{x:0,y:0,w:WIDTH,h:HEIGHT},p.side);
  ctx.save();ctx.transform(view.a,view.b,view.c,view.d,view.e,view.f);
  ctx.save();ctx.scale(4/3,4/3);scenery(ctx,p,c,options.time||0);ctx.restore();
  if(c.theme==='Genting Adventure')mountainPlatform(ctx,c);
  rect(ctx,{x:b.x-10,y:b.y+9,w:b.w+23,h:b.h+14},'#17253042');
  rect(ctx,{x:b.x-7,y:b.y+4,w:b.w+14,h:b.h+12},p.side);
  rect(ctx, { x: b.x - 8, y: b.y - 5, w: b.w + 16, h: b.h + 18 }, '#27452d32');
  rect(ctx, b, p.grass);
  ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
  for (let y = b.y; y < b.y + b.h; y += 44) rect(ctx, { x: b.x, y, w: b.w, h: 22 }, p.stripe);
  for(let i=0;i<150;i++)circle(ctx,b.x+((i*73+19)%b.w),b.y+((i*103+11)%b.h),.6,'#ffffff18');
  for (const s of c.surfaces) {
    const color = { sand: '#deb87d', mud: '#987358', ice: '#a5dcea', slope:'#a2b790', boost:'#cbb855' }[s.type] || p.grass;
    rect(ctx, s, color);
    if(s.type==='slope'||s.type==='boost'){
      for(let x=s.x+17;x<s.x+s.w-8;x+=36){
        const y=s.y+s.h/2, d=s.ay<0?-1:1;
        line(ctx,x-5,y-d*3,x,y+d*4,'#fff9d5',2);line(ctx,x,y+d*4,x+5,y-d*3,'#fff9d5',2);
      }
    }
    for (let y = s.y + 8; y < s.y + s.h; y += 12) {
      for (let x = s.x + 7; x < s.x + s.w; x += 13) circle(ctx, x, y, 0.8, '#ffffff55');
    }
  }
  for (const w of c.water) {
    rect(ctx, w, '#246f88');
    rect(ctx,{...w,y:w.y+3,h:Math.max(0,w.h-3)},'#399ab1');
    for (let y = w.y + 11; y < w.y + w.h; y += 15) {
      for (let x = w.x + 5; x < w.x + w.w - 14; x += 28) line(ctx, x+((options.time||0)/1300)%5, y, x + 15+((options.time||0)/1300)%5, y, '#99deebaa', 2);
    }
  }
  for(const a of c.water)for(const w of c.water){
    if(a.y!==w.y||a.x+a.w>=w.x||w.x-(a.x+a.w)>140)continue;
    const x=a.x+a.w, width=w.x-x;
    rect(ctx,{x,y:a.y,w:width,h:Math.min(a.h,w.h)},'#b58c59');
    for(let y=a.y+7;y<a.y+Math.min(a.h,w.h);y+=9)line(ctx,x,y,w.x,y,'#77583e75',1);
  }
  ctx.restore();
  terrain3d(ctx,c,p);
  for(const s of c.surfaces)if(s.type==='ice')for(const t of c.terrain||[]){
    const x=Math.max(s.x,t.x),y=Math.max(s.y,t.y),w=Math.min(s.x+s.w,t.x+t.w)-x,h=Math.min(s.y+s.h,t.y+t.h)-y;
    if(w>0&&h>0){poly(ctx,corners({x,y,w,h}).map(q=>xy(lift(q,heightAt(c,q)))),'#9bd0e5');
      for(let yy=y+8;yy<y+h;yy+=15){const a=lift({x:x+4,y:yy},heightAt(c,{x:x+4,y:yy})),b=lift({x:x+w-4,y:yy},heightAt(c,{x:x+w-4,y:yy}));line(ctx,a.x,a.y,b.x,b.y,'#e4f6fa88',1.5);}
    }
  }
  for(const v of c.voids||[]){
    rect(ctx,v,c.theme==='Genting Adventure'?'#385a50':p.ground);
    const xs=[v.x,v.x+v.w],ys=[v.y,v.y+v.h];
    for(let y=v.y+8;y<v.y+v.h;y+=22)for(let x=v.x+8;x<v.x+v.w;x+=22)circle(ctx,x,y,3,'#172b3030');
    // Exposed vertical turf/soil edge. Disconnected perimeter is a penalty.
    for(const x of xs)if(x>c.bounds.x+1&&x<c.bounds.x+c.bounds.w-1)line(ctx,x,v.y,x,v.y+v.h,'#324b3d',7);
    for(const y of ys)if(y>c.bounds.y+1&&y<c.bounds.y+c.bounds.h-1)line(ctx,v.x,y,v.x+v.w,y,'#324b3d',7);
  }
  sideRails(ctx,c,p);
  for (const w of [...c.walls].sort((a,b)=>depth({x:a.x+a.w/2,y:a.y+a.h/2})-depth({x:b.x+b.w/2,y:b.y+b.h/2}))) wall3d(ctx,w,p,c);
  for (const m of c.movers) {
    const r=obstacleAt(m,options.tick??ball.tick);
    wall3d(ctx,r,{rail:'#f1bd68',side:'#8c5c37'},c,24);
    if(m.spin){const q={x:r.x+r.w/2,y:r.y+r.h/2},v=lift(q,heightAt(c,q)+27);circle(ctx,v.x,v.y,10,'#8b5f38');circle(ctx,v.x,v.y,5,'#f9dc90');}
  }

  // Cup, tee and flag sit on the real terrain, including elevated greens.
  const tee=lift(c.tee,heightAt(c,c.tee)),cup=lift(c.cup,heightAt(c,c.cup)),flag=lift(c.cup,heightAt(c,c.cup)+46);
  circle(ctx,tee.x,tee.y,13,'#ffffff25');
  circle(ctx,cup.x,cup.y,c.cup.r+3,'#b2d89a');circle(ctx,cup.x,cup.y,c.cup.r,'#193c30');circle(ctx,cup.x+1,cup.y+1,c.cup.r-3,'#0b241e');
  line(ctx,cup.x,cup.y,flag.x,flag.y,'#fff9e5',2.5);
  poly(ctx,[flag,offset(flag,25,8),offset(flag,0,17)].map(xy),'#ee644d');
  trail.forEach((pt,i)=>{const q=lift(pt,pt.z??heightAt(c,pt));circle(ctx,q.x,q.y,RADIUS*(i+1)/(trail.length+2),'#f9f9ea55');});
  if(shot)drawGuide(ctx,c,ball,shot,options.tick??ball.tick);
  const balls=options.balls||[{...ball,color:'#fffef3'}];
  for(const b of balls)if(b.status!=='holed'){
    const ground=lift(b,heightAt(c,b)),q=lift(b,b.z??heightAt(c,b));
    circle(ctx,ground.x+3,ground.y+5,RADIUS+2,'#102f3b66');
    const screen=viewPoint(q,view),det=view.a*view.d-view.b*view.c;
    ctx.save();ctx.transform(view.d/det,-view.b/det,-view.c/det,view.a/det,-(view.d*view.e-view.c*view.f)/det,(view.b*view.e-view.a*view.f)/det);
    drawBall(ctx,{...b,...screen},b.color||'#fffef3',b.skin,(b.scale??1)*Math.hypot(view.a,view.c));ctx.restore();
  }
  for(const e of options.effects||[]){
    ctx.save();ctx.globalAlpha=1-e.progress;ctx.strokeStyle=e.color||'#fffde8';ctx.lineWidth=2;
    const q=lift(e,e.z??heightAt(c,e));ctx.beginPath();ctx.arc(q.x,q.y,7+e.progress*20,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  ctx.restore();
}

let lastGuide=null;
function drawGuide(ctx,c,ball,shot,tick){
  const phase=c.movers.length?Math.floor(tick/12)*12:0;
  const key=[c.id,ball.x,ball.y,ball.z,shot.x,shot.y,phase].join('/');
  if(lastGuide?.key!==key)lastGuide={key,...aimGuide(ball,shot,c,phase)};
  const pts=lastGuide.points.map(p=>lift(p,p.z)),power=Math.hypot(shot.x,shot.y);
  if(pts.length<2)return;
  let walked=0,next=12;
  const color=power>.8?'#ffd084':'#fffef3';
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],len=Math.hypot(b.x-a.x,b.y-a.y);
    while(walked+len>=next&&len>0){const k=(next-walked)/len,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;
      circle(ctx,x,y,4.3,'#193e3ab9');circle(ctx,x,y,2.7,color);next+=14;}
    walked+=len;
  }
  if(lastGuide.bounce){const b=lift(lastGuide.bounce,lastGuide.bounce.z);ctx.beginPath();ctx.arc(b.x,b.y,8,0,Math.PI*2);ctx.strokeStyle='#ffe29c';ctx.lineWidth=2;ctx.stroke();}
  const bank=lastGuide.bounce?lastGuide.points.indexOf(lastGuide.bounce):pts.length-1;
  const tip=Math.max(1,bank),end=pts[tip],prev=pts[Math.max(0,tip-2)],d=Math.hypot(end.x-prev.x,end.y-prev.y);
  // The arrowhead moves with power on the first leg; dots keep the rebound
  // visible without pretending a moving barrier is a guaranteed collision.
  if(d>3){const dx=(end.x-prev.x)/d,dy=(end.y-prev.y)/d,x=end.x,y=end.y;
    poly(ctx,[[x+dx*6,y+dy*6],[x-dx*7-dy*6,y-dy*7+dx*6],[x-dx*7+dy*6,y-dy*7-dx*6]],color);
  }
}

import { HEIGHT, WIDTH, RADIUS } from './courses.mjs?v=2026123004';
import { VIEW } from './projection.mjs?v=2026123004';
import { obstacleAt } from './physics.mjs?v=2026123004';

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
function rail(ctx, r, p) {
  rect(ctx, { ...r, x:r.x+3, y:r.y+7 }, '#172c3040');
  rect(ctx, { ...r, y: r.y + 8 }, p.side);
  rect(ctx, r, p.rail);
  if(r.w>35 && r.h<35) for(let x=r.x+18;x<r.x+r.w-3;x+=19)line(ctx,x,r.y+2,x,r.y+r.h-1,'#ffffff22',1);
  line(ctx, r.x + 1, r.y + 1, r.x + r.w - 1, r.y + 1, '#ffffff70', 2);
  line(ctx,r.x+2,r.y+r.h-1,r.x+r.w-2,r.y+r.h-1,'#172b333d',1);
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
  rect(ctx, { x: 0, y: 0, w: WIDTH, h: HEIGHT }, p.ground);
  const b=c.bounds;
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
  const p = palette(c), b = c.bounds;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  rect(ctx,{x:0,y:0,w:WIDTH,h:HEIGHT},p.side);
  ctx.save();ctx.transform(VIEW.a,VIEW.b,VIEW.c,VIEW.d,VIEW.e,VIEW.f);
  scenery(ctx, p, c, options.time||0);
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
  for (const r of [
    { x: b.x - 7, y: b.y - 7, w: b.w + 14, h: 7 },
    { x: b.x - 7, y: b.y + b.h, w: b.w + 14, h: 7 },
    { x: b.x - 7, y: b.y, w: 7, h: b.h },
    { x: b.x + b.w, y: b.y, w: 7, h: b.h },
  ]) rail(ctx, r, p);
  for (const w of c.walls) rail(ctx, w, p);
  for (const m of c.movers) {
    const r=obstacleAt(m,options.tick??ball.tick);
    if(m.spin){
      const cx=r.x+r.w/2,cy=r.y+r.h/2;
      circle(ctx,cx+3,cy+4,13,'#284a3866');ctx.save();ctx.translate(cx,cy);ctx.rotate(r.angle);
      rail(ctx,{x:-r.w/2,y:-r.h/2,w:r.w,h:r.h},{rail:'#ebbc65',side:'#a46c37'});
      ctx.restore();circle(ctx,cx,cy,9,'#7a5b3d');circle(ctx,cx,cy-1,5,'#f4d59c');
    }else rail(ctx,r,{rail:'#e4a43c',side:'#926629'});
  }

  // Tee marker and cup.
  circle(ctx, c.tee.x, c.tee.y, 14, '#ffffff24');
  circle(ctx, c.cup.x, c.cup.y, c.cup.r + 3, '#90c381');
  circle(ctx, c.cup.x, c.cup.y, c.cup.r, '#193c30');
  circle(ctx, c.cup.x + 1, c.cup.y + 2, c.cup.r - 3, '#10281f');
  line(ctx, c.cup.x, c.cup.y - 6, c.cup.x, c.cup.y - 39, '#f8f4d9', 2);
  ctx.fillStyle = '#ef6950'; ctx.beginPath(); ctx.moveTo(c.cup.x, c.cup.y - 39);
  ctx.lineTo(c.cup.x + 23, c.cup.y - 32); ctx.lineTo(c.cup.x, c.cup.y - 24); ctx.fill();

  trail.forEach((pt, i) => circle(ctx, pt.x, pt.y, RADIUS * (i + 1) / (trail.length + 2), '#f9f9ea50'));
  if (shot) {
    // Direction only. No simulation path, bounce marker or predicted endpoint.
    const length = Math.hypot(shot.x, shot.y);
    if (length > 0) {
      const dx = shot.x / length, dy = shot.y / length;
      const tipX = ball.x + dx * 48, tipY = ball.y + dy * 48;
      const startX = ball.x + dx * (RADIUS + 5), startY = ball.y + dy * (RADIUS + 5);
      ctx.save();
      ctx.lineCap = 'round';
      line(ctx, startX, startY, tipX, tipY, '#173a2ab0', 7);
      line(ctx, startX, startY, tipX, tipY, '#fffde8', 4);
      ctx.beginPath();
      ctx.moveTo(tipX + dx * 6, tipY + dy * 6);
      ctx.lineTo(tipX - dx * 9 - dy * 7, tipY - dy * 9 + dx * 7);
      ctx.lineTo(tipX - dx * 9 + dy * 7, tipY - dy * 9 - dx * 7);
      ctx.closePath();
      ctx.fillStyle = '#fffde8'; ctx.fill();
      ctx.restore();
    }
  }
  const balls=options.balls||[{...ball,color:'#fffef3'}];
  for(const b of balls)if(b.status!=='holed')drawBall(ctx,b,b.color||'#fffef3',b.skin,b.scale??1);
  for(const e of options.effects||[]){
    ctx.save();ctx.globalAlpha=1-e.progress;ctx.strokeStyle=e.color||'#fffde8';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(e.x,e.y,7+e.progress*20,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  ctx.restore();
}

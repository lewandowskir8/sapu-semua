import { HEIGHT, WIDTH, RADIUS } from './courses.mjs?v=2026123003';
import { obstacleAt } from './physics.mjs?v=2026123003';

const C = {
  kampung: { ground: '#c0ca83', grass: '#69a762', stripe: '#77b36a', rail: '#896b46', side: '#654e36' },
  mamak: { ground: '#e1bd91', grass: '#619d73', stripe: '#70a77d', rail: '#b75340', side: '#783e36' },
  langkawi: { ground: '#b2dcd2', grass: '#70a86a', stripe: '#81b576', rail: '#9f7949', side: '#71563d' },
};
const palette = c => c.theme === 'Mamak Madness' ? C.mamak : c.theme === 'Langkawi Escape' ? C.langkawi : C.kampung;
function rect(ctx, r, color) { ctx.fillStyle = color; ctx.fillRect(r.x, r.y, r.w, r.h); }
function line(ctx, x, y, x2, y2, color, width = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function rail(ctx, r, p) {
  rect(ctx, { ...r, y: r.y + 4 }, p.side);
  rect(ctx, r, p.rail);
  line(ctx, r.x + 1, r.y + 1, r.x + r.w - 1, r.y + 1, '#ffffff55', 2);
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
function scenery(ctx, p, c) {
  rect(ctx, { x: 0, y: 0, w: WIDTH, h: HEIGHT }, p.ground);
  if (c.theme === 'Kampung Classic') {
    for (let y = 8; y < HEIGHT; y += 14) {
      line(ctx, 6, y, 54, y + 5, '#80965c', 2);
      line(ctx, 306, y + 5, 354, y, '#80965c', 2);
    }
    palm(ctx, 35, 56, 0.9); palm(ctx, 323, 475, 1.1);
  } else if (c.theme === 'Langkawi Escape') {
    for (let y = 14; y < HEIGHT; y += 27) line(ctx, 4, y, 29, y + 2, '#e7f3e7aa', 2);
    palm(ctx, 17, 128, 0.7); palm(ctx, 342, 450, 0.7);
  } else {
    for (let y = 0; y < HEIGHT; y += 24) {
      line(ctx, 0, y, WIDTH, y, '#b08f6835');
      for (let x = (y / 24 % 2) * 12; x < WIDTH; x += 24) line(ctx, x, y, x, y + 24, '#b08f6835');
    }
    for (const y of [83, 365]) {
      rect(ctx, { x: 5, y, w: 24, h: 38 }, '#ce493b');
      rect(ctx, { x: 331, y: y + 54, w: 24, h: 38 }, '#387b8e');
    }
  }
}
export function drawCourse(ctx, c, ball, shot = null, trail = []) {
  const p = palette(c), b = c.bounds;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  scenery(ctx, p, c);
  rect(ctx, { x: b.x - 8, y: b.y - 5, w: b.w + 16, h: b.h + 18 }, '#27452d32');
  rect(ctx, b, p.grass);
  ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
  for (let y = b.y; y < b.y + b.h; y += 44) rect(ctx, { x: b.x, y, w: b.w, h: 22 }, p.stripe);
  for (const s of c.surfaces) {
    const color = { sand: '#deb87d', mud: '#987358', ice: '#a5dcea' }[s.type] || p.grass;
    rect(ctx, s, color);
    for (let y = s.y + 8; y < s.y + s.h; y += 12) {
      for (let x = s.x + 7; x < s.x + s.w; x += 13) circle(ctx, x, y, 0.8, '#ffffff55');
    }
  }
  for (const w of c.water) {
    rect(ctx, w, '#287e9a');
    for (let y = w.y + 11; y < w.y + w.h; y += 15) {
      for (let x = w.x + 5; x < w.x + w.w - 14; x += 28) line(ctx, x, y, x + 15, y, '#99deebaa', 2);
    }
  }
  if (c.water.length) {
    // Decorative bridge planks across the dry corridor, not additional collision shapes.
    for (let y = 239; y < 312; y += 9) line(ctx, 132, y, 228, y, '#815f413b', 1);
  }
  ctx.restore();
  for (const r of [
    { x: b.x - 7, y: b.y - 7, w: b.w + 14, h: 7 },
    { x: b.x - 7, y: b.y + b.h, w: b.w + 14, h: 7 },
    { x: b.x - 7, y: b.y, w: 7, h: b.h },
    { x: b.x + b.w, y: b.y, w: 7, h: b.h },
  ]) rail(ctx, r, p);
  for (const w of c.walls) rail(ctx, w, p);
  for (const m of c.movers) rail(ctx, obstacleAt(m, ball.tick), { rail: '#e4a43c', side: '#926629' });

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
  if (ball.status !== 'holed') {
    circle(ctx, ball.x + 2, ball.y + 3, RADIUS + 1, '#163e354d');
    circle(ctx, ball.x, ball.y, RADIUS, '#fffef3');
    circle(ctx, ball.x - 2, ball.y - 2, 2, '#ffffff');
    circle(ctx, ball.x + 2, ball.y + 2, 2, '#c7d8c7');
  }
}

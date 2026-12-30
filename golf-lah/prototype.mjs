import { COURSES, WIDTH, HEIGHT } from './courses.mjs?v=2026123002';
import { createBall, DT, startShot, step, simulate } from './physics.mjs?v=2026123002';
import { bindAim } from './input.mjs?v=2026123002';
import { drawCourse } from './renderer.mjs?v=2026123002';

const $ = id => document.getElementById(id);
const canvas = $('course'), ctx = canvas.getContext('2d');
let courseIndex = 0, course = COURSES[0], ball = createBall(course), strokes = 0;
let guide = null, aiming = false, pendingShot = null, trail = [], frame = 0, last = null, accumulator = 0;
let dirtyGuide = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateStatus(text) { $('status').textContent = text; }
function setPower(shot) {
  const power = shot ? Math.round(Math.hypot(shot.x, shot.y) * 100) : 0;
  $('power').value = power; $('powerText').textContent = power + '%';
}
function queue() { if (!frame && !document.hidden) frame = requestAnimationFrame(render); }
function render(now) {
  frame = 0;
  if (dirtyGuide) {
    guide = pendingShot ? simulate(ball, pendingShot, course, { sampleEvery: 5 }) : null;
    dirtyGuide = false;
  }
  if (ball.status === 'rolling') {
    accumulator += last === null ? 0 : Math.min(0.1, (now - last) / 1000);
    while (accumulator >= DT && ball.status === 'rolling') {
      accumulator -= DT;
      if (!reducedMotion.matches && ball.tick % 4 === 0) { trail.push({ x: ball.x, y: ball.y }); if (trail.length > 7) trail.shift(); }
      step(ball, course);
    }
    if (ball.status !== 'rolling') {
      trail = []; accumulator = 0;
      if (ball.status === 'holed') updateStatus(strokes === 1 ? 'Hole-in-one! Gila lah!' : 'Nice putt weh!');
      else if (ball.status === 'water') updateStatus('Pergi mandi ke? Back to your last spot.');
      else if (ball.status === 'recovered') updateStatus('Ball reset to a safe spot. Try again.');
      else updateStatus('Your next putt.');
    }
  }
  drawCourse(ctx, course, ball, guide, trail);
  last = now;
  if (ball.status === 'rolling') queue(); else { last = null; accumulator = 0; }
  $('cancel').disabled = !aiming;
}
function cancelAim() {
  aiming = false; pendingShot = guide = null; dirtyGuide = false;
  setPower(null); $('cancel').disabled = true; queue();
}
const cancelPointer = bindAim(canvas, {
  getBall: () => ball,
  aim(shot, active) {
    pendingShot = shot; dirtyGuide = true; aiming = active;
    $('cancel').disabled = !active; setPower(shot); queue();
  },
  shoot(shot) {
    const next = startShot(ball, shot); if (!next) return;
    ball = next; strokes++; $('strokes').textContent = strokes;
    last = null; accumulator = 0; updateStatus('Rolling…'); queue();
  },
  cancel: cancelAim,
});
$('cancel').addEventListener('pointerdown', e => { e.preventDefault(); cancelPointer(); });
$('cancel').addEventListener('click', cancelPointer);
function loadHole(index) {
  cancelPointer(); cancelAim();
  courseIndex = index; course = COURSES[index]; ball = createBall(course);
  strokes = 0; trail = []; last = null; accumulator = 0;
  $('themeName').textContent = course.theme; $('holeName').textContent = course.name;
  $('par').textContent = course.par; $('holeCount').textContent = (index + 1) + ' / ' + COURSES.length;
  $('strokes').textContent = '0'; $('hint').textContent = course.hint;
  $('holes').value = String(index); updateStatus('Touch the ball to aim.'); queue();
}
COURSES.forEach((c, i) => { const opt = document.createElement('option'); opt.value = String(i); opt.textContent = c.name; $('holes').append(opt); });
$('holes').addEventListener('change', e => loadHole(Number(e.target.value)));
$('reset').addEventListener('click', () => loadHole(courseIndex));
$('next').addEventListener('click', () => loadHole((courseIndex + 1) % COURSES.length));

function resize() {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0); queue();
}
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (frame) cancelAnimationFrame(frame); frame = 0; last = null; accumulator = 0; }
  else queue();
});
let night = false;
try { night = localStorage.getItem('ssTheme') === 'dark' || (!localStorage.getItem('ssTheme') && matchMedia('(prefers-color-scheme: dark)').matches); } catch {}
function paintTheme() {
  document.documentElement.classList.toggle('night', night);
  $('theme').textContent = night ? 'Light mode' : 'Dark mode'; queue();
}
$('theme').addEventListener('click', () => {
  night = !night; try { localStorage.setItem('ssTheme', night ? 'dark' : 'light'); } catch {}
  paintTheme();
});
paintTheme(); loadHole(0); resize();

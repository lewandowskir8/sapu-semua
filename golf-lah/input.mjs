import { RADIUS, WIDTH, HEIGHT } from './courses.mjs?v=2026123002';
import { validShot } from './physics.mjs?v=2026123002';

export const MAX_PULL = 82;
export function coursePoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return { x: (event.clientX - r.left) * WIDTH / r.width, y: (event.clientY - r.top) * HEIGHT / r.height };
}
export function shotFromDrag(origin, point) {
  const x = origin.x - point.x, y = origin.y - point.y;
  const d = Math.hypot(x, y);
  if (d < 3) return null;
  const power = Math.min(0.999999999, d / MAX_PULL);
  return { x: x / d * power, y: y / d * power };
}
export function bindAim(canvas, { getBall, aim, shoot, cancel }) {
  let active = null;
  function clear() {
    if (!active) return;
    const id = active.id;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    cancel();
  }
  canvas.addEventListener('pointerdown', e => {
    if (active || !e.isPrimary || e.button !== 0) return;
    const b = getBall(), pt = coursePoint(canvas, e);
    const hitRadius = Math.max(RADIUS + 6, 21 * WIDTH / canvas.getBoundingClientRect().width);
    if (!['ready', 'water', 'recovered'].includes(b.status) || Math.hypot(pt.x - b.x, pt.y - b.y) > hitRadius) return;
    e.preventDefault();
    active = { id: e.pointerId, origin: pt };
    canvas.setPointerCapture(e.pointerId);
    aim(null, true);
  });
  canvas.addEventListener('pointermove', e => {
    if (active?.id !== e.pointerId) return;
    e.preventDefault();
    aim(shotFromDrag(active.origin, coursePoint(canvas, e)), true);
  });
  canvas.addEventListener('pointerup', e => {
    if (active?.id !== e.pointerId) return;
    const shot = shotFromDrag(active.origin, coursePoint(canvas, e));
    clear();
    if (validShot(shot)) shoot(shot);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, e => { if (active?.id === e.pointerId) clear(); });
  }
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
  return clear;
}

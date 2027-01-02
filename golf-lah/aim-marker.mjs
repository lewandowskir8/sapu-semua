import { WIDTH, HEIGHT } from './courses.mjs?v=2027010211';

// Direction only, never a range estimate. Size is in CSS pixels rather than
// world units, so a near-cup putt or a steep camera angle cannot erase it.
export function screenDirectionMarker(origin,dx,dy,ballRadius,cssWidth=WIDTH){
  const n=Math.hypot(dx,dy);if(!Number.isFinite(n)||n<1e-9)return null;
  const u={x:dx/n,y:dy/n},unit=WIDTH/(cssWidth||WIDTH),length=26*unit,margin=10*unit;
  const start=ballRadius+4*unit;
  const max=Math.min(u.x>0?(WIDTH-margin-origin.x)/u.x:u.x<0?(margin-origin.x)/u.x:Infinity,
    u.y>0?(HEIGHT-margin-origin.y)/u.y:u.y<0?(margin-origin.y)/u.y:Infinity);
  // Near the canvas edge, slide the arrow backwards along its own ray.
  const tip=Math.min(start+length,max),tail=tip-length;
  const point=t=>({x:origin.x+u.x*t,y:origin.y+u.y*t});
  return {origin,tail:point(tail),tip:point(tip),u,unit};
}
export function paintDirectionArrow(ctx,m){
  if(!m)return;
  const {tail,tip,u,unit}=m,back={x:tip.x-u.x*9*unit,y:tip.y-u.y*9*unit};
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(back.x,back.y);
  ctx.strokeStyle='#18332e';ctx.lineWidth=6*unit;ctx.stroke();
  ctx.strokeStyle='#ffdf88';ctx.lineWidth=2.8*unit;ctx.stroke();
  ctx.beginPath();ctx.moveTo(tip.x,tip.y);ctx.lineTo(back.x-u.y*5*unit,back.y+u.x*5*unit);
  ctx.lineTo(back.x+u.y*5*unit,back.y-u.x*5*unit);ctx.closePath();
  ctx.fillStyle='#ffdf88';ctx.fill();ctx.strokeStyle='#18332e';ctx.lineWidth=1.8*unit;ctx.stroke();
  ctx.restore();
}

import { simulate, validShot } from './physics.mjs?v=2027010209';

// Short power-sensitive, physically simulated preview. Never shows the complete
// long-range result, or the exact stopping/holed point. At most one bank.
export function aimGuide(ball,shot,course,tick=ball.tick){
  if(!validShot(shot))return {points:[],bounce:null};
  // A timing obstacle may move before release. Preview the unobstructed
  // line against permanent geometry only; real shots still use the full course.
  const previewCourse=course.movers.length?{...course,movers:[]}:course;
  const sim=simulate({...ball,tick},shot,previewCourse,{sampleEvery:3,limit:96});
  if(!sim)return {points:[],bounce:null};
  let total=0,bounce=null,after=0;
  const max=Math.min(255,35+245*Math.hypot(shot.x,shot.y));
  const points=[sim.points[0]];
  for(let i=1;i<sim.points.length;i++){
    if(sim.points[i].z<-.5)break; // Never preview the far end of a pipe.
    const a=sim.points[i-1],p=sim.points[i],len=Math.hypot(p.x-a.x,p.y-a.y,(p.z||0)-(a.z||0));
    total+=len;if(bounce)after+=len;
    if(total>max||after>90||(p.bounces&&bounce))break;
    if(Math.hypot(p.x-course.cup.x,p.y-course.cup.y)<course.cup.r+5)break;
    if(i===sim.points.length-1&&sim.state.status!=='rolling'&&!p.bounces)break;
    points.push(p);
    if(p.bounces)bounce=p;
  }
  return {points,bounce};
}

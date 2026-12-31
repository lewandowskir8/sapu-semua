import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, WIDTH, HEIGHT } from './courses.mjs';
import { orbitView } from './projection.mjs';
import { createBall } from './physics.mjs';
import { drawCourse } from './renderer.mjs';

// Record actual Canvas paint operations without a browser dependency.
function recorder(){
  const fills=[];
  const ctx=new Proxy({canvas:{width:WIDTH,height:HEIGHT},fills},{
    get(target,key){
      if(key in target)return target[key];
      if(key==='fill'||key==='fillRect')return ()=>fills.push(target.fillStyle);
      if(key==='createRadialGradient')return ()=>({addColorStop(){}});
      return ()=>{};
    }
  });
  return ctx;
}
const rail={'Kampung Classic':'#896b46','Mamak Madness':'#b75340','Langkawi Escape':'#b88b55',
  'KL After Dark':'#629ba0','Genting Adventure':'#b5b7a4','Pasar Malam':'#ad6350'};
const shadow='#162c3850',moverTop='#f1bd68',moverSide='#8c5c37';
const clearGrassColors=new Set(['#399ab1','#deb87d','#987358','#a5dcea','#cbb855','#b58c59']);
test('every course: ground, obstacle shadows, then opaque barriers across full camera rotation',()=>{
  let frames=0;
  for(const c of COURSES)for(const pitch of [.28,.83,Math.PI/2])for(let i=0;i<12;i++){
    const view=orbitView(c,{yaw:i*Math.PI/6,pitch});
    for(const tick of c.movers.length?[0,61,137]:[0]){
      const ctx=recorder();
      drawCourse(ctx,c,createBall(c),null,[],{view,tick,balls:[]});
      const f=ctx.fills,first=f.indexOf(shadow),last=f.lastIndexOf(shadow);
      assert.ok(f.includes(rail[c.theme]),c.id);
      assert.equal(f.filter(x=>x===shadow).length,c.walls.length+c.movers.length,c.id);
      if(first!==-1){
        // No solid wall or rail top painted until every obstacle's shadow is done.
        assert.ok(f.indexOf(rail[c.theme])>last,c.id);
        assert.ok(!f.slice(first,last+1).some(x=>x===moverTop||x===moverSide),c.id);
        assert.ok(!f.slice(last+1).some(x=>clearGrassColors.has(x)),c.id);
      }
      if(c.movers.length){
        assert.equal(f.filter(x=>x===moverTop).length,c.movers.length,c.id);
        assert.ok(f.indexOf(moverTop)>last,c.id);
        // A low/iso view has at least one visible opaque moving obstacle face.
        if(pitch<1.5)assert.ok(f.indexOf(moverSide)>last,c.id);
      }
      frames++;
    }
  }
  assert.equal(frames,18*36+COURSES.filter(c=>c.movers.length).length*72);
});
test('aim marker is painted over moving obstacle, not concealed by its face or shadow',()=>{
  const c={...COURSES[0],bounds:{x:0,y:0,w:360,h:540},tee:{x:180,y:400},cup:{x:320,y:30,r:11},
    walls:[],terrain:[],water:[],surfaces:[],voids:[],movers:[{x:145,y:320,w:70,h:15,axis:'x',travel:20,period:240}]};
  for(const yaw of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
    const ctx=recorder();
    drawCourse(ctx,c,createBall(c),{x:0,y:-1},[],{view:orbitView(c,{yaw,pitch:.83}),tick:0,balls:[]});
    const guide=ctx.fills.indexOf('#ffd084');
    assert.ok(guide>ctx.fills.lastIndexOf(moverTop));
    assert.ok(guide>ctx.fills.lastIndexOf(shadow));
  }
});

test('short-putt gold direction arrow remains legible and accurate at every cup, pitch and mobile size',async()=>{
 const {directionMarker}=await import('./renderer.mjs');
 const {heightAt}=await import('./terrain.mjs');
 for(const c of COURSES)for(const width of [280,320,390,520])for(const pitch of [.28,.77,Math.PI/2])for(let i=0;i<12;i++){
   const view=orbitView(c,{yaw:i*Math.PI/6,pitch});
   const ball={...createBall(c),x:c.cup.x,y:c.cup.y+15};ball.z=heightAt(c,ball);
   for(const shot of [{x:0,y:-.02},{x:.1,y:-.1},{x:0,y:.02},{x:.02,y:0}]){
     const m=directionMarker(ball,shot,c,view,width);
     const dx=m.tip.x-m.tail.x,dy=m.tip.y-m.tail.y,n=Math.hypot(dx,dy);
     assert.ok(n*width/WIDTH>=26-1e-8,c.id);
     const vx=view.a*shot.x+view.c*shot.y,vy=view.b*shot.x+view.d*shot.y;
     assert.ok(Math.abs(dx*vy-dy*vx)<1e-7&&dx*vx+dy*vy>0,c.id);
     for(const p of [m.tip,m.tail])assert.ok(p.x>=0&&p.x<=WIDTH&&p.y>=0&&p.y<=HEIGHT,c.id);
   }
 }
 // The near-cup path can have no visible dots at all. The direction marker
 // still renders after every cup, flag and ball paint.
 for(const c of COURSES){
   const ball={...createBall(c),x:c.cup.x,y:c.cup.y+15};ball.z=heightAt(c,ball);
   const ctx=recorder();
   drawCourse(ctx,c,ball,{x:0,y:-.02},[],{cssWidth:320});
   assert.equal(ctx.fills.at(-1),'#ffdf88',c.id);
 }
});

test('wall-depth locator distinguishes an occluded ball, a visible ball and an airborne ball',async()=>{
 const {ballBehindWall}=await import('./renderer.mjs');
 const c={...COURSES[0],bounds:{x:0,y:0,w:360,h:540},terrain:[],voids:[],water:[],surfaces:[],
   walls:[{x:100,y:240,w:160,h:16}],movers:[]};
 for(const yaw of [0,Math.PI]){
   const v=orbitView(c,{yaw,pitch:.42}),side=yaw===0?1:-1;
   const hidden={x:180,y:248-side*16,z:0},visible={x:180,y:248+side*16,z:0};
   assert.equal(ballBehindWall(hidden,c,v),true);
   assert.equal(ballBehindWall(visible,c,v),false);
   assert.equal(ballBehindWall({...hidden,z:50},c,v),false);
   assert.equal(ballBehindWall(hidden,c,orbitView(c,{yaw,pitch:Math.PI/2})),false);
 }
});
test('all 18 holes render actual balls across rotations, elevations and obstacle ticks',()=>{
 for(const c of COURSES)for(const pitch of [.28,.77,Math.PI/2])for(let i=0;i<8;i++){
   const b=createBall(c),ctx=recorder();
   drawCourse(ctx,c,b,{x:0,y:-.08},[],{view:orbitView(c,{yaw:i*Math.PI/4,pitch}),tick:71});
   assert.equal(ctx.fills.at(-1),'#ffdf88',c.id);
 }
});

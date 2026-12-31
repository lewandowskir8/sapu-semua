import * as T from './vendor/three.module.min.js';
import {RADIUS} from '../courses.mjs?v=2026123009';
import {heightAt,groundAt,wallSections} from '../terrain.mjs?v=wallcontact1';
import {obstacleAt} from '../physics.mjs?v=wallcontact1';
import {terrainGeometry} from '../terrain-view.mjs?v=wallcontact1';
import {terrainCells,cameraPose} from './model.mjs?v=wallcontact1';
const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.9,...extra});
export function createRenderer(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,1,2500);
 scene.add(new T.HemisphereLight(0xfff7db,0x587b68,2.3));const sun=new T.DirectionalLight(0xfff0d9,2.2);sun.position.set(-240,500,180);scene.add(sun);
 let world,ball,shadow,flag,club,dots=[],movers=[],course,snap=true;
 function mesh(geo,mat,x=0,y=0,z=0,parent=world){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;}
 function box(w,h,d,mat,x,y,z,parent){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent);}
 function reset(c){
  if(world){scene.remove(world);const geos=new Set(),mats=new Set();world.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());}
  course=c;world=new T.Group();scene.add(world);dots=[];movers=[];snap=true;
  const mountain=c.id==='genting-down',mamak=c.id==='mamak-spin',b=c.bounds;
  scene.background=new T.Color(mountain?0xb4d1df:0xc3e2d4);scene.fog=new T.FogExp2(scene.background,.0008);
  const grass=new T.BufferGeometry(),positions=[],colors=[];const palette={grass:0x65a754,sand:0xdcc187,mud:0x9d7556,ice:0xa1dff3,boost:0xe5b449};
  const soil=material(mountain?0x69756a:0x856849,{side:T.DoubleSide}),rail=material(mamak?0xbe6c43:0xbba785),wallMat=material(mamak?0x9d6849:0x99866b);
  const cells=terrainCells(c);
  for(const q of cells){const {x,y,w,h,z}=q,pts=[[x,z[0],y],[x+w,z[1],y],[x+w,z[2],y+h],[x,z[3],y+h]],color=new T.Color(q.water?0x58b5c1:palette[q.surface]??palette.grass);color.multiplyScalar(0.94+0.075*((Math.floor(x/24)+Math.floor(y/24))%2));for(const n of [0,2,1,0,3,2]){positions.push(...pts[n]);colors.push(color.r,color.g,color.b);}
   for(const [a,d] of [[0,1],[1,2],[2,3],[3,0]]){const p=pts[a],r=pts[d],mx=(p[0]+r[0])/2,my=(p[2]+r[2])/2,nx=(r[2]-p[2]),ny=-(r[0]-p[0]),l=Math.hypot(nx,ny);const ox=mx+nx/l*.08,oy=my+ny/l*.08;
    if(ox>=b.x&&ox<=b.x+b.w&&oy>=b.y&&oy<=b.y+b.h&&!c.voids.some(v=>ox>=v.x&&ox<=v.x+v.w&&oy>=v.y&&oy<=v.y+v.h))continue;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...p,...r,p[0],-36,p[2],...r,r[0],-36,r[2],p[0],-36,p[2]],3));g.computeVertexNormals();mesh(g,soil);
   }
  }
  grass.setAttribute('position',new T.Float32BufferAttribute(positions,3));grass.setAttribute('color',new T.Float32BufferAttribute(colors,3));grass.computeVertexNormals();mesh(grass,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));
  // Shared height-field geometry for static walls and outer rail contact faces.
  const solid=(base,top,mat)=>{
    const vertices=[],push=p=>vertices.push(p.x,p.z,p.y);
    for(let i=1;i<top.length-1;i++)for(const p of [top[0],top[i+1],top[i]])push(p);
    for(let i=0;i<base.length;i++){const j=(i+1)%base.length;for(const p of [base[i],base[j],top[j],base[i],top[j],top[i]])push(p);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();mesh(geo,mat);
  };
  rail.side=wallMat.side=T.DoubleSide;
  for(const {a,b,dx,dy} of terrainGeometry(c).rails){
    const n=Math.hypot(dx,dy),offset=p=>({...p,x:p.x+dy/n*5,y:p.y-dx/n*5}),base=[a,b,offset(b),offset(a)];
    solid(base,base.map(p=>({...p,z:p.z+14})),rail);
  }
  for(const r of c.walls)for(const {base,top} of wallSections(c,r))solid(base,top,wallMat);
  for(const r of c.movers){const h=r.height||24,obj=box(r.w,h,r.h,material(0xd68d43),0,0,0);movers.push([r,obj]);}
  // The black cup is a shallow inset-looking disk; the physics capture radius is unchanged.
  const cup=c.cup,cz=heightAt(c,cup);mesh(new T.CylinderGeometry(cup.r,cup.r,.5,32),material(0x193429),cup.x,cz+.42,cup.y);mesh(new T.TorusGeometry(cup.r,.9,6,32),material(0xf7f3da),cup.x,cz+.65,cup.y).rotation.x=-Math.PI/2;
  mesh(new T.CylinderGeometry(.85,.85,57,8),material(0xfaf5dc),cup.x,cz+29,cup.y);flag=box(25,15,1.5,material(0xe94c41),cup.x+12,cz+49,cup.y);
  const ground=material(mountain?0x577b6d:mamak?0xbea78b:0x759b54);box(2000,8,2000,ground,240,-49,360);
  // Stylised original scenery lives outside the playable boundary.
  const trunk=material(0x866547),leaf=material(0x387e53),roof=material(0xb95942),house=material(0xecc993);
  for(let i=0;i<12;i++){const side=i%2?1:-1,x=side<0?b.x-42-(i%3)*19:b.x+b.w+42+(i%3)*19,y=b.y+20+i*49;
   if(mountain){const h=110+(i*53)%170;mesh(new T.ConeGeometry(75+(i%3)*35,h,5),material(i%2?0x7f9d99:0x698c87),x+side*92,h/2-45,y);}
   else if(mamak&&i%3===0){box(47,38,55,house,x,-21,y);box(55,5,62,roof,x,0,y);for(let k=0;k<3;k++)box(9,15,9,material(0xc74f42),x+side*30,-34,y-19+k*19);}
   else{mesh(new T.CylinderGeometry(3,5,40,6),trunk,x,-22,y);mesh(new T.ConeGeometry(22,45,7),leaf,x,6,y);}
  }
  if(mountain){const cable=material(0x40575c),car=material(0xe44f3b);for(let i=0;i<3;i++){const x=b.x-65+i*75,y=b.y-70;box(31,25,22,car,x,64+i*12,y);box(26,12,23,material(0x8cc8d5),x,69+i*12,y);box(2,25,2,cable,x,88+i*12,y);}const a=new T.Vector3(b.x-100,100,b.y-70),d=new T.Vector3(b.x+190,146,b.y-70),g=new T.BufferGeometry().setFromPoints([a,d]);world.add(new T.Line(g,new T.LineBasicMaterial({color:0x40575c})));}
  ball=mesh(new T.SphereGeometry(RADIUS,24,16),material(0xfffef4,{roughness:.3}));shadow=mesh(new T.CircleGeometry(RADIUS*1.25,24),new T.MeshBasicMaterial({color:0x25472c,transparent:true,opacity:.29,depthWrite:false}));shadow.rotation.x=-Math.PI/2;
  const dotGeo=new T.SphereGeometry(1.85,8,6),dotMat=new T.MeshBasicMaterial({color:0xfff3b5});for(let i=0;i<16;i++)dots.push(mesh(dotGeo,dotMat));
  club=new T.Group();world.add(club);const shaft=mesh(new T.CylinderGeometry(.75,.75,32,8),material(0x8798a0),-9,18,0,club);shaft.rotation.z=-.2;box(21,5,8,material(0x394a50),0,3,0,club);
 }
 function draw({position,heading,zoom,wide,guide,tick,swing,rolling,dt,reduced}){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const size=renderer.getSize(new T.Vector2());if(size.x!==w||size.y!==h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();snap=true;}
  const floor=groundAt(course,position.x,position.y),z=Math.max(floor.z,position.z??floor.z);ball.visible=position.status!=='holed';ball.position.set(position.x,z+RADIUS,position.y);shadow.visible=ball.visible;shadow.position.set(position.x,floor.z+.08,position.y);shadow.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-floor.gx,1,-floor.gy).normalize());
  for(const [r,m] of movers){const o=obstacleAt(r,tick);m.position.set(o.x+o.w/2,heightAt(course,{x:o.x+o.w/2,y:o.y+o.h/2})+(o.height||24)/2,o.y+o.h/2);m.rotation.y=-(o.angle||0);}
  for(let i=0;i<dots.length;i++){const p=guide[i];dots[i].visible=!!p;if(p)dots[i].position.set(p.x,p.z,p.y);}
  const offset=19+(swing>=0?Math.sin(swing*Math.PI)*13:0);club.visible=!wide&&(!rolling||swing>=0)&&ball.visible;club.position.set(position.x-Math.cos(heading)*offset,z+1,position.y-Math.sin(heading)*offset);club.rotation.y=-heading-Math.PI/2;
  const pose=cameraPose(course,position,heading,zoom,wide,w/h),eye=new T.Vector3(...pose.eye),target=new T.Vector3(...pose.target);const alpha=snap||reduced?1:1-Math.exp(-dt*10);camera.position.lerp(eye,alpha);if(snap||!camera.userData.target)camera.userData.target=target;else camera.userData.target.lerp(target,alpha);camera.lookAt(camera.userData.target);snap=false;renderer.render(scene,camera);
 }
 return {reset,draw};
}

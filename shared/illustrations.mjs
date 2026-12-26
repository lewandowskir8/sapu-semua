// ===== Artwork. Every picture is drawn here from simple shapes (card scene = 120 x 90). =====
const R=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`;
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const D=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const L=(d,c,w=1.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const G=(x,y,s,i)=>`<g transform="translate(${x} ${y}) scale(${s})">${i}</g>`;
const face=(x,y,s=1,c='#3a2333')=>G(x,y,s,C(-4,0,1.5,c)+C(4,0,1.5,c)+C(-3.5,-.5,.5,'#fff')+C(4.5,-.5,.5,'#fff')+L('M-1.8 1.6Q0 3.6 1.8 1.6',c,1)+E(-6.6,2.4,1.7,1,'#ff8fa3')+E(6.6,2.4,1.7,1,'#ff8fa3'));
const cloud=(x,y,s=1,o=.9)=>`<g opacity="${o}">`+G(x,y,s,E(0,0,11,4.5,'#fff')+C(-4,-3,4.5,'#fff')+C(3,-4,5.5,'#fff'))+'</g>';
const palm=(x,y,s=1)=>G(x,y,s,L('M0 0Q3-12 1-24','#9a6a3f',2.6)+['M1-24Q-8-32-14-22Q-6-25 1-24','M1-24Q9-33 16-23Q8-26 1-24','M1-24Q-4-36-13-32Q-5-29 1-24','M1-24Q7-37 14-33Q6-30 1-24'].map((d,i)=>D(d,i%2?'#3fae62':'#2c9150')).join('')+C(-1,-22,1.8,'#7a4a28')+C(3,-22,1.8,'#7a4a28'));
const SKY={kl:['#ffb8a6','#ffe6b8'],pg:['#ffc37a','#fff0c4'],kn:['#ff9fa8','#ffe3c9'],pk:['#bfe3d2','#fff3cf'],is:['#7fdcf0','#e2fbf2'],sb:['#9db8ff','#ffe1ea'],sw:['#c3a5f0','#ffdfe6'],hl:['#a9e4ef','#f1fbd9'],x:['#ffd76e','#fff1bd'],n:['#3b3f8f','#a765b8'],w:['#1a9fc4','#0b6a9b']};
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(SKY).map(([k,[a,b]])=>`<linearGradient id="s-${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs></svg>`;
const sky=(k,sun=1)=>R(0,0,120,90,`url(#s-${k})`)+(sun?C(98,18,9,'#fff7d1'):'')+(k=='n'?[[12,10],[30,20],[70,8],[108,30],[52,16],[90,12]].map(q=>C(...q,.9,'#fff')).join(''):'');
const S={
 tower:(x,y,s=1)=>G(x,y,s,L('M0-78V-66','#8fa3b8',1.6)+D('M-3-60L0-69L3-60Z','#aebfd0')+R(-5,-61,10,8,'#cfdbe6',1.5)+R(-7,-54,14,12,'#dfe8f0',1.5)+R(-9,-43,18,43,'#eef4f8',2)+R(4,-43,5,43,'#c6d4e2')+[-14,-9,-4,-49].map(v=>R(-7,v,14,1.6,'#9db2c7')).join('')+face(0,-32,.95)),
 kltower:(x,y,s=1)=>G(x,y,s,L('M0-74V-58','#e8344e',1.8)+D('M-3 0L-2-46H2L3 0Z','#f3efe6')+D('M0-46H2L3 0H0Z','#d8d0c0')+D('M-12-52Q0-66 12-52L7-42H-7Z','#fff')+R(-12.5,-54,25,3,'#e8344e',1.5)+face(0,-48,.75)),
 shop:(x,y,c,d,f)=>R(x,y-30,18,30,c)+D(`M${x-1} ${y-30}L${x+9} ${y-39}L${x+19} ${y-30}Z`,'#b5533c')+[2,11].map(i=>R(x+i,y-26,5,8,d,2)).join('')+R(x+2,y-10,14,10,'#6b4032',1)+R(x-1,y-14,20,4,d,1)+(f?face(x+9,y-15.5,.8):''),
 kinabalu:(x,y,s=1)=>G(x,y,s,D('M-60 0L-34-26L-24-40L-19-34L-12-50L-6-43L0-54L6-44L13-49L19-34L26-38L38-22L62 0Z','#6f82c4')+D('M0-54L6-44L13-49L19-34L26-38L38-22L62 0H14Q20-24 0-54Z','#5568ad')+D('M-24-40L-19-34L-12-50L-6-43L0-54L6-44L4-36L-3-39L-9-33L-15-37L-20-29Z','#eef1ff')+face(-2,-22,1.5)),
 boat:(x,y,s=1)=>G(x,y,s,R(-7,-13,1.6,10,'#7a4a28')+R(7,-13,1.6,10,'#7a4a28')+D('M-11-13Q0-20 13-13Z','#ffcf3f')+D('M-20-4Q0 0 21-6Q16 6 8 6H-10Q-17 5-20-4Z','#e8344e')+D('M-19-1Q0 3 19-2L18 0Q0 5-18 1Z','#fff')+face(0,2.6,.7)),
 tapir:(x,y,s=1,arms='')=>G(x,y,s,E(-8,16,4,4,'#35313f')+E(8,16,4,4,'#35313f')+E(0,6,13,12,'#fff')+D('M-13 5Q-12-5 0-6Q12-5 13 5Q0 0-13 5Z','#35313f')+arms+E(-9,-21,3.6,4.4,'#35313f')+E(9,-21,3.6,4.4,'#35313f')+E(-9,-20.5,1.7,2.4,'#fff')+E(9,-20.5,1.7,2.4,'#fff')+E(0,-12,13,11,'#35313f')+E(0,-5,5,6,'#4c4759')+C(-1.6,-1.4,.8,'#22202a')+C(1.6,-1.4,.8,'#22202a')+C(-6,-13,2.7,'#fff')+C(6,-13,2.7,'#fff')+C(-5.6,-12.7,1.6,'#22202a')+C(5.6,-12.7,1.6,'#22202a')+C(-5,-13.4,.6,'#fff')+C(6.2,-13.4,.6,'#fff')+E(-9.6,-8.6,2.1,1.3,'#ff8fa3')+E(9.6,-8.6,2.1,1.3,'#ff8fa3')),
 turtle:(x,y,s=1)=>G(x,y,s,E(-13,7,7,3,'#6cc48b')+E(12,8,6,3,'#6cc48b')+D('M-17 5Q-15-13 1-13Q16-12 18 5Q0 10-17 5Z','#2f9d72')+[[-7,-3],[2,-6],[9,-1],[0,2]].map(q=>C(...q,3,'#57c793')).join('')+C(23,-2,7,'#86d9a4')+face(24,-2,.75)),
 monkey:(x,y,s=1)=>G(x,y,s,L('M9 14Q22 14 18 1','#8a5a3b',2.6)+E(0,10,8,9,'#8a5a3b')+E(0,12,5,6,'#eac49c')+C(-11,-6,4,'#8a5a3b')+C(11,-6,4,'#8a5a3b')+C(-11,-6,2,'#eac49c')+C(11,-6,2,'#eac49c')+C(0,-7,11,'#8a5a3b')+D('M-8-6Q-8-13 0-10Q8-13 8-6Q8 2 0 2Q-8 2-8-6Z','#f3d3ae')+face(0,-5,.95)),
 orang:(x,y,s=1)=>G(x,y,s,E(0,14,14,12,'#d9662b')+L('M-11 8Q-24 4-20-14M11 8Q24 4 20-14','#d9662b',6)+C(0,-5,13,'#d9662b')+E(0,-3,10,8.5,'#a85a3d')+E(0,0,6.5,5,'#dba183')+face(0,-3,1)+L('M-3-18Q0-23 1-17','#d9662b',3)),
 cat:(x,y,s=1)=>G(x,y,s,L('M10 14Q22 12 17 0','#fff',4)+E(0,10,12,11,'#fff')+D('M-11-10L-12-24L-3-17Z','#fff')+D('M11-10L12-24L3-17Z','#fff')+D('M-9.5-14L-10-20L-6-16.5Z','#ff9fb0')+D('M9.5-14L10-20L6-16.5Z','#ff9fb0')+E(0,-9,13,10.5,'#fff')+D('M3-19Q12-18 12.6-10Q6-10 3-19Z','#f2a65a')+face(0,-9,1.2)+L('M-16-8L-10-7M-16-4L-10-5M16-8L10-7M16-4L10-5','#c9b8b8',.7)+D('M-8 2Q0 6 8 2L7 5Q0 9-7 5Z','#e8344e')+C(0,7,1.9,'#ffcf3f')),
 tiger:(x,y,s=1)=>G(x,y,s,C(-10,-18,4.5,'#f29a2e')+C(10,-18,4.5,'#f29a2e')+C(-10,-18,2,'#fff')+C(10,-18,2,'#fff')+E(0,6,11,12,'#f29a2e')+E(0,-9,14,12,'#f29a2e')+E(0,-4,7,5,'#fff')+L('M0-20V-15M-4-20L-3-16M4-20L3-16M-14-9H-10M14-9H10M-13-5L-10-6M13-5L10-6','#4a2c1c',1.6)+face(0,-9,1.2)),
 bird:(x,y,s=1)=>G(x,y,s,E(0,7,10,12,'#2d2a3a')+E(0,11,6,7,'#fff')+C(0,-9,11,'#2d2a3a')+E(0,-7,7,6,'#fff')+D('M-3-7Q0-14 3-7Q3 2 0 4Q-3 2-3-7Z','#ffb52e')+D('M-7-17Q0-25 8-17Q0-14-7-17Z','#f0592a')+C(-5,-9,1.7,'#2d2a3a')+C(5,-9,1.7,'#2d2a3a'))
};
// PLAYER ICONS. To add one: upload img/ava-10.webp (then ava-11, ava-12...), then add its name at the end of AVN and a background colour at the end of AVC
const AVA=['tapir','tiger','bird','orang','cat','monkey','turtle'],AVN=['Tapir','Tiger','Hornbill','Orangutan','Smiley Cat','Milk Kitten','Llama','Penguin','Doll','Frog'],AVC=['#ffd35c','#8fd6c4','#ffb0a0','#bfe3a0','#ffd35c','#8fd6c4','#ffc3d4','#8fd0f0','#bfe3a0','#ffd35c'];
const ava=i=>{i=(i|0)%AVN.length;if(i>3)return`<img src="img/ava-${i}.webp" alt="" style="background:${AVC[i]}">`;return`<svg viewBox="-20 -28 40 40" aria-hidden="true">${R(-20,-28,40,40,AVC[i])}${i==3?S[AVA[i]](0,-4,1):S[AVA[i]](0,3,1)}</svg>`};

export {R, C, E, D, L, G, face, cloud, palm, DEFS, sky, S, AVN, AVC, ava}

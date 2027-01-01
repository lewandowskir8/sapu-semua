import {tiles,districts} from './economy.mjs'
const svg=(box,content)=>'<svg aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
const at=(x,y,k,body)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+body+'</g>'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const ink='#203941',cream='#fff5cf',gold='#ffc23c'
const tree=rect(-1,0,2,8,ink)+circle(0,-3,6,'#128661')+circle(-1,-5,5,'#9adc57')
const coin=circle(0,2,10,'#b76525')+circle(0,0,10,gold)+circle(0,0,8,'#ffed85')+circle(0,0,6,gold)+path('M0 -5L3 0L0 5L-3 0Z','#c77c17')
const spark=path('M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9',cream)
function block(h,c,style=0){
  let b=rect(-13,-h,20,h,cream)+path('M7 '+(-h)+'l9 -5v'+h+'l-9 5Z',c)
  b+=at(0,-h,1,path('M-15 0L-6 -6H18L8 0Z',c)+rect(-15,0,23,3,c)+path('M8 0L18 -6V-3L8 3Z',ink))
  for(let y=-h+5;y<-5;y+=7){
    b+=rect(-11,y,style===1?16:4,4,'#287682')
    if(style!==1)b+=rect(-5,y,4,4,'#4bb1bc')+rect(1,y,4,4,ink)
    b+=path('M9 '+y+'l5 -3v4l-5 3Z','#163e53')
  }
  b+=rect(-6,-7,6,7,ink)
  if(style===2){
    for(let i=0;i<6;i++)b+=rect(-15+i*4,-12,4,6,i%2?cream:'#f35042',1)
  }else if(style===3)b+=at(0,-h,1,path('M-16 0L-5 -12L9 0Z',c)+path('M-5 -12L5 -16L18 -6L9 0Z','#ac443f'))
  else if(style===4)b+=at(0,-h,1,rect(-6,-10,10,7,ink)+rect(-2,-20,2,12,cream))
  return b
}
export function skyline(){
  let b=circle(192,76,57,'#ffda62')+circle(192,76,48,'#ffe780')
  const cloud=circle(0,0,8,cream)+circle(10,-5,11,cream)+rect(-8,-3,39,11,cream,6)
  b+=at(97,54,1,cloud)+at(265,42,.8,cloud)+at(304,79,.6,cloud)
  for(let i=0;i<16;i++){
    const h=20+(i*37)%58
    b+=rect(39+i*19,120-h,18,h,'#379f8b',3)
  }
  b+=path('M0 117Q35 76 102 111T260 101Q317 82 380 116V148H0Z','#0e7257')
  b+=at(122,121,1.45,block(42,'#52c9d6',1))+at(251,122,1.4,block(51,'#ff9371',0))
  for(const x of [161,207]){
    b+=at(x,119,1.25,block(63,'#72c6cc',1)+at(0,-66,.66,block(22,'#71b3d3',4)))
  }
  b+=rect(168,64,31,6,cream)+rect(168,70,31,3,ink)
  b+=path('M12 123L192 88L366 123L192 159Z','#b5e264')
  for(const x of [40,58,108,226,278,322,336])b+=at(x,114,1.45,tree)
  b+=at(80,125,1.3,block(24,'#ff8054',3))+at(137,132,1.35,block(26,gold,2))
  b+=at(189,137,1.4,block(31,'#fa7256',2))+at(257,128,1.2,block(25,'#9d7ce0',3))
  b+=at(101,125,1.6,tree)+at(218,130,1.5,tree)+at(289,118,1.7,tree)
  for(let i=0;i<4;i++)b+=at(303,131-i*5,1.25,coin)
  return svg('0 0 380 160',b+at(62,86,1.2,coin)+at(321,91,.7,spark)+at(128,23,.7,spark)+at(236,23,.75,spark))
}
const icons={
  START:path('M-18 -5H1V-14L19 0L1 14V5H-18Z','#07815d'),
  Bonus:at(-6,3,1,coin)+at(6,-3,1,coin)+at(-7,-12,.6,spark),
  Rezeki:rect(-14,-7,28,20,'#f55449',3)+rect(-17,-9,34,7,'#ff8060',2)+rect(-3,-9,6,22,gold)+path('M0 -8Q-20 -12 -9 -18Q-3 -19 0 -9Q4 -21 10 -17Q19 -12 0 -8',gold),
  Nasib:path('M-3 -19L-16 4H-2L-6 19L16 -5H3L9 -19Z','#ff9640'),
  Tax:rect(-12,-16,24,32,'#426d86',3)+rect(-8,-12,16,6,cream)+[0,7].map(y=>rect(-8,y,6,4,'#f5795e')+rect(2,y,6,4,cream)).join(''),
  Water:path('M0 -19Q-28 15 0 17Q28 15 0 -19','#2093cf')+circle(-5,6,4,'#aff4ff'),
  Power:circle(0,-4,13,gold)+rect(-6,8,12,8,ink,3)+circle(-4,-7,5,cream),
  train:rect(-14,-16,28,30,ink,6)+rect(-12,-14,24,21,'#4bd2c7',5)+rect(-10,-10,20,10,ink,2)+circle(-7,6,3,cream)+circle(7,6,3,cream)
}
// Landmark-inspired miniatures in the original comic style. Not photographs.
// Each silhouette is authored for JUTAWAN, preserving the skyline and palette.
const roof=(w,h,c)=>path('M-'+w+' 0L0 -'+h+'L'+w+' 0Z',c)
const landmark=(kind,c)=>{
  const arch=path('M-7 0V-14Q0 -24 7 -14V0Z',ink)
  if(kind==='twins')return at(-10,0,.62,block(57,c,1))+at(10,0,.62,block(57,c,1))+rect(-12,-23,24,3,cream)+rect(-10,-43,1,9,ink)+rect(10,-43,1,9,ink)
  if(kind==='tower')return rect(-3,-32,6,32,cream)+circle(0,-31,9,c)+rect(-9,-30,18,4,ink)+rect(-1,-47,2,9,ink)+rect(-10,-3,20,3,ink)
  if(kind==='mosque')return rect(-14,-20,28,20,cream)+at(0,-20,1,path('M-14 0Q-14 -10 0 -19Q14 -10 14 0Z',c))+arch+[-19,19].map(x=>rect(x-2,-35,4,35,cream)+at(x,-35,.45,roof(8,11,c))).join('')
  if(kind==='mountain')return path('M-24 0L-4 -40L6 -27L14 -35L24 0Z','#748b9a')+path('M-10 -29L-4 -40L6 -27L14 -35L19 -21L11 -25L4 -21L-2 -30Z',cream)+at(-15,0,.7,tree)
  if(kind==='lake')return '<ellipse cx="0" cy="-1" rx="24" ry="8" fill="#5cbdcf"/>'+at(-15,-7,1.35,tree)+at(12,-7,1.2,tree)+path('M-12 -4Q0 -12 12 -4V0Q0 -7 -12 0Z','#a96f37')
  if(kind==='beach')return path('M-25 -3L25 -3L25 5L-25 5Z','#5bc8d7')+path('M-25 -4Q-10 -9 25 -9L25 -2H-25Z','#fbd38e')+rect(-7,-32,2,28,ink)+path('M-18 -28Q-5 -46 10 -25L-4 -29Z','#25916b')+at(16,-16,.65,coin)
  if(kind==='fort')return rect(-16,-24,32,24,'#d79969')+arch+[-15,-6,4,13].map(x=>rect(x,-29,4,7,cream)).join('')
  if(kind==='assembly')return rect(-13,-23,26,23,cream)+at(0,-23,1,path('M-23 0L-12 -15L0 -23L12 -15L23 0Z',gold))+rect(-15,-12,30,4,c)+arch
  if(kind==='museum'||kind==='station'||kind==='market')return rect(-20,-20,40,20,cream)+at(0,-20,1,roof(23,12,c))+[-13,0,13].map(x=>rect(x-4,-17,8,12,ink,2)).join('')+(kind==='station'?circle(0,-26,4,gold):'')
  if(kind==='mall')return rect(-21,-23,42,23,cream)+rect(-21,-24,42,9,c)+[-14,0,14].map(x=>rect(x-5,-10,10,10,ink)).join('')
  if(kind==='ferry')return path('M-24 -8H24L15 1H-14Z','#127e9d')+rect(-11,-21,23,12,cream,2)+rect(-6,-18,7,5,ink)+rect(3,-18,7,5,ink)+rect(-2,-28,4,7,c)
  if(kind==='plane')return path('M-23 -11L-4 -15L-4 -39H4L7 -15L23 -7V-1L5 -5V3H-5V-5L-23 -4Z','#d8f4ef')+rect(-3,-27,6,5,c)
  return kind==='train'?at(0,-14,1,icons.train):block(30,c)
}
export function miniature(i,level=0){
  const t=tiles[i],c=districts[t.group]
  const special=t.name==='Lucky Card'?icons.Rezeki:t.name==='Auction'?at(-7,0,.7,coin)+at(8,2,.7,coin)+at(0,-12,.8,spark):t.name==='Jail'?rect(-17,-17,34,33,ink,3)+[-10,0,10].map(x=>rect(x-2,-15,4,28,cream)).join(''):icons[t.name]
  let art=special?at(0,-14,1,special):landmark(t.art,c)
  if(level)art=at(-7,-3,.68,art)+at(12,0,.62,block(17+level*9,c,level===3?3:0))
  return svg('-26 -51 52 61','<ellipse rx="23" ry="6" cy="3" fill="#11373b" opacity=".18"/>'+art)
}

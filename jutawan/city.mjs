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
export function miniature(i,level=0){
  const t=tiles[i],c=districts[t.group],icon=icons[t.name]||(t.group==='Transport'?icons.train:null)
  const style=({Food:2,Residential:i===10?3:0,Commercial:1,Luxury:i===22?4:0})[t.group]
  const h=15+(i%3)*4+level*7
  let art=icon?at(0,-14,1,icon):block(h,c,style)+at(15,0,.8,tree)
  if(icon&&level)art=at(-9,0,.65,block(14+level*10,c))+at(6,0,.78,art)
  return svg('-26 -51 52 61','<ellipse rx="23" ry="6" cy="3" fill="#11373b" opacity=".18"/>'+art)
}

import {$,esc} from '../shared/platform.mjs'
import {avatarMarkup} from '../shared/components/profile.mjs'
import {createClock,warnClock} from '../shared/timers.mjs'
import {coins,sound} from '../shared/audio.mjs?v=2027010102'
import {tiles,districts,rent,finances} from './economy.mjs'
import {skyline,miniature} from './city.mjs'
export const rm=x=>'RM'+x.toLocaleString('en-US')
export const button=(id,txt,style='',disabled=false)=>`<button data-do="${id}" class="${style}" ${disabled?'disabled':''}>${txt}</button>`
const colors=['#ff5947','#3675ee','#a047df','#ef9c00']
const clock=createClock(),warn=sound.countdown()
const cells=[]
let previous,unlock=0,current,me,steps=[]
const dot=(i)=>`<i class="pawn" style="--player:${colors[i]}">${i+1}</i>`
export function initBoard(){
  $('sky').innerHTML=$('city').innerHTML=skyline()
  tiles.forEach((t,i)=>{
    const b=document.createElement('button')
    b.className='tile'
    b.style.gridColumn=1+(i<=6?i:i<=12?6:i<=18?18-i:0)
    b.style.gridRow=1+(i<=6?0:i<=12?i-6:i<=18?6:24-i)
    b.dataset.do='tile:'+i
    b.style.setProperty('--band',districts[t.group]||'#ffeeb4')
    $('board').append(b)
    cells.push(b)
  })
}
function paintTokens(s,moving=-1,pos=-1){
  for(let i=0;i<cells.length;i++){
    const tokens=s.players.map((a,k)=>(k===moving?pos:a.pos)===i?dot(k):'').join('')
    const slot=cells[i].querySelector('.pins')
    if(slot.dataset.tokens!==tokens){slot.innerHTML=tokens;slot.dataset.tokens=tokens}
  }
}
function renderTile(s,i,old){
  const t=tiles[i],l=s.lots[i],b=cells[i],owned=l?.owner!=null
  const info=owned?rent(s,i):t.price
  b.setAttribute('aria-label',t.name+(owned?' · '+s.players[l.owner].name+' · Rent ':' ')+(info?rm(info):''))
  b.style.setProperty('--owner',owned?colors[l.owner]:'transparent')
  b.innerHTML=`<span class="tileArt">${miniature(i,l?.level)}</span>
  <b>${t.short}</b><small>${info?(owned?'↗':'')+info:t.name==='START'?'+'+s.cfg.lap:''}</small>
  ${owned?'<em>'+(l.owner+1)+'</em>':''}<span class="pins"></span>`
  if(old&&owned)b.animate([{transform:'translateY(-5px) scale(1.12)'},{transform:'none'}],{duration:350})
}
function paintActions(s,p){
  const a=s.players[s.active],t=tiles[a.pos],mine=p===s.active
  const buy=s.phase==='buy',price=buy?t.price:t.build
  let html
  if(s.winner!==null)html=button('result','See results','gold')
  else if(!mine)html=button('inspect',esc(a.name)+' · '+(s.phase==='roll'?'Rolling…':'Deciding on '+t.short),'waiting')
  else if(s.phase==='roll')html=button('roll','Roll dice','gold')
  else html=`<div class="choice"><b>${t.name}</b><small>${buy?'Rent '+rm(rent(s,a.pos)):'Rent '+rm(rent(s,a.pos))+' → '+rm(rent(s,a.pos,3.5,s.lots[a.pos].level+1))}</small></div>`+
    button('pass','Pass')+button(s.phase,(a.cash<price?'Short ':buy?'Buy ':'Upgrade ')+rm(a.cash<price?price-a.cash:price),'gold',a.cash<price)
  $('actions').innerHTML=html
}
export function paint(s,p,time,away=[]){
  const old=previous?.match===s.match?previous:null
  current=s
  me=p
  const moving=old&&s.die?s.players.findIndex((a,k)=>old.players[k].pos!==a.pos):-1
  const rolled=moving>=0
  if(!old||rolled){
    steps.forEach(clearTimeout)
    unlock=Date.now()+Math.max(0,s.ready-time)
    $('die').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+([[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][(s.die||5)-1].includes(i)?'pip':'')+'"></i>').join('')
    if(rolled){
      sound.cue('place')
      $('die').animate([{transform:'scale(.8) rotate(-150deg)'},{transform:'scale(1.18) rotate(15deg)'},{transform:'none'}],{duration:410})
    }
  }
  tiles.forEach((t,i)=>{
    if(!old||old.lots[i]?.stamp!==s.lots[i]?.stamp||t.price&&rent(old,i)!==rent(s,i))renderTile(s,i,old)
  })
  if(rolled&&unlock>Date.now()&&s.ready-time>900){
    const from=old.players[moving].pos
    paintTokens(s,moving,from)
    steps=Array.from({length:s.die},(_,i)=>setTimeout(()=>paintTokens(current,moving,(from+i+1)%tiles.length),350+i*110))
  }else if(rolled||!old||Date.now()>=unlock)paintTokens(s)
  $('race').innerHTML=s.players.map((a,k)=>{
    const total=finances(s,k).total,diff=old?a.cash-old.players[k].cash:0
    return `<button class="player ${s.active===k?'active':''}" style="--player:${colors[k]}" data-do="money:${k}">
      <span class="face">${avatarMarkup(a.ava)}${dot(k)}</span>
      <b>${away.includes(a.id)?'Away':k===p?'You':esc(a.name)}</b><strong>${rm(total)}</strong>
      <span class="bar"><i style="width:${Math.min(100,100*total/s.cfg.target)}%"></i></span>
      <small>${rm(a.cash)} cash</small>${diff?'<em>'+(diff>0?'+':'')+diff+'</em>':''}</button>`
  }).join('')
  if(old&&s.players[p].cash>old.players[p].cash)coins()
  $('goal').innerHTML='<small>'+s.cfg.mode+' · Target</small><b>'+rm(s.cfg.target)+'</b>'
  $('turn').textContent=s.winner!==null?'Kaya dah!':s.active===p?'Turn Kau!':s.players[s.active].name
  $('feed').textContent=(s.log[0].includes('→ '+s.players[p].name+' −RM')?'Sewa masuk! '+s.log[0].split('−').at(-1):s.log[0])+'  ›'
  $('deals').textContent='Trade'+(s.offers.some(o=>o.to===p)?' ●':'')
  clock.sample([s.match,s.turn,s.phase].join('/'),s.deadline,time)
  paintActions(s,p)
  previous=structuredClone(s)
  refresh()
}
export function reset(){previous=current=null;steps.forEach(clearTimeout);clock.reset()}
function refresh(){
  if(!current)return
  const s=current,left=clock.left(),active=s.active===me&&s.winner===null
  $('actions').inert=Date.now()<unlock
  $('clock').textContent=s.winner!==null?'GG':Date.now()<unlock?'Moving…':left+'s'
  warnClock($('clock'),left,active)
  warn(s.match+'/'+s.turn+'/'+s.phase,left,active)
}
setInterval(refresh,150)

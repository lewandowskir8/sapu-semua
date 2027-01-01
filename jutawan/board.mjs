import {$,esc} from '../shared/platform.mjs'
import {avatarMarkup} from '../shared/components/profile.mjs'
import {createClock,warnClock} from '../shared/timers.mjs'
import {sound} from '../shared/audio.mjs?v=2027010102'
import {tiles,districts,rent,finances} from './economy.mjs'
import {skyline,miniature} from './city.mjs'
export const rm=x=>'RM'+x.toLocaleString('en-US')
export const button=(id,txt,style='',disabled=false)=>`<button data-do="${id}" class="${style}" ${disabled?'disabled':''}>${txt}</button>`
import {colors,place,route,reduced} from './pieces.mjs'
import {dice,outcomes,clearEffects} from './effects.mjs'
const clock=createClock(),warn=sound.countdown()
const cells=[]
let previous,unlock=0,current,me,traveler=-1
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
function renderTile(s,i){
  const t=tiles[i],l=s.lots[i],b=cells[i],owned=l?.owner!=null
  const info=owned?rent(s,i):t.price
  b.dataset.label=t.name+(owned?' · '+s.players[l.owner].name+' · Rent ':' ')+(info?rm(info):'')
  b.style.setProperty('--owner',owned?colors[l.owner]:'transparent')
  b.innerHTML=`<span class="tileArt">${miniature(i,l?.level)}</span>
  <b>${t.short}</b><small>${info?(owned?'↗':'')+info:t.name==='START'?'+'+s.cfg.lap:''}</small>
  ${owned?'<em>'+(l.owner+1)+'</em>':''}`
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
  if(!old){
    clearEffects()
    $('turn').replaceChildren()
  }
  current=s
  me=p
  const moving=old&&s.die?s.players.findIndex((a,k)=>old.players[k].pos!==a.pos):-1
  const rolled=moving>=0
  const trip=route(old,s,s.ready-time)
  if(!old||rolled){
    unlock=Date.now()+Math.max(0,s.ready-time)
    traveler=trip?.k??-1
    dice(s,trip)
  }
  tiles.forEach((t,i)=>{
    if(!old||old.lots[i]?.stamp!==s.lots[i]?.stamp||t.price&&rent(old,i)!==rent(s,i))renderTile(s,i)
  })
  place(s,cells,trip)
  delete $('board').dataset.actor
  $('race').innerHTML=s.players.map((a,k)=>{
    const total=finances(s,k).total,diff=old?a.cash-old.players[k].cash:0
    return `<button class="player ${s.active===k?'active':''}" style="--player:${colors[k]}" data-do="money:${k}">
      <span class="face">${avatarMarkup(a.ava)}${dot(k)}</span>
      <b>${away.includes(a.id)?'Away':k===p?'You':esc(a.name)}</b><strong>${rm(total)}</strong>
      <span class="bar"><i style="width:${Math.min(100,100*total/s.cfg.target)}%"></i></span>
      <small>${rm(a.cash)} cash</small>${diff?'<em>'+(diff>0?'+':'')+diff+'</em>':''}</button>`
  }).join('')
  outcomes(old,s,cells,trip,p)
  if(old&&!reduced())s.players.forEach((a,i)=>{
    const from=Math.min(100,finances(old,i).total*100/s.cfg.target)
    const bar=$('race').children[i].querySelector('.bar i')
    if(bar.style.width!==from+'%')bar.animate([{width:from+'%'},{width:bar.style.width}],{duration:470})
  })
  $('goal').innerHTML='<small>'+s.cfg.mode+' · Target</small><b>'+rm(s.cfg.target)+'</b>'

  $('feed').textContent=(s.log[0].includes('→ '+s.players[p].name+' −RM')?'Sewa masuk! '+s.log[0].split('−').at(-1):s.log[0])+'  ›'
  $('deals').textContent='Trade'+(s.offers.some(o=>o.to===p)?' ●':'')
  clock.sample([s.match,s.turn,s.phase].join('/'),s.deadline,time)
  paintActions(s,p)
  previous=structuredClone(s)
  refresh()
}
export function reset(){previous=current=null;clearEffects();clock.reset()}
function refresh(){
  if(!current)return
  const s=current,left=clock.left(),active=s.active===me&&s.winner===null
  const moving=Date.now()<unlock
  const actor=moving&&traveler!==-1?traveler:s.active
  if($('board').dataset.actor!==String(actor)){
    $('board').dataset.actor=actor
    $('board').querySelectorAll('.piece').forEach((el,k)=>el.classList.toggle('current',k===actor))
    $('race').querySelectorAll('.player').forEach((el,k)=>el.classList.toggle('active',k===actor))
  }
  const text=s.winner!==null?'Kaya dah!':actor===me?(moving?'You':'Turn Kau!'):s.players[actor].name
  if($('turn').textContent!==text||$('turn').dataset.seat!==String(actor)){
    $('turn').innerHTML=avatarMarkup(s.players[actor].ava)+'<span>'+esc(text)+'</span>'
    $('turn').dataset.seat=actor
  }
  $('actions').inert=moving
  $('clock').textContent=s.winner!==null?'GG':Date.now()<unlock?'Moving…':left+'s'
  warnClock($('clock'),left,active)
  warn(s.match+'/'+s.turn+'/'+s.phase,left,active)
}
setInterval(refresh,150)

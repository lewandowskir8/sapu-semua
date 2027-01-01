import {$,esc} from '../shared/platform.mjs'
import {avatarMarkup} from '../shared/components/profile.mjs'
import {createClock,warnClock} from '../shared/timers.mjs'
import {sound} from '../shared/audio.mjs?v=2027010102'
import {tiles,districts,rent,finances,rules,owns,canBuild} from './economy.mjs'
import {skyline,miniature} from './city.mjs'
export const rm=x=>'RM'+x.toLocaleString('en-US')
export const button=(id,txt,style='',disabled=false)=>`<button data-do="${id}" class="${style}" ${disabled?'disabled':''}>${txt}</button>`
import {colors,place,route,reduced} from './pieces.mjs'
import {dice,outcomes,clearEffects} from './effects.mjs'
const clock=createClock(),warn=sound.countdown()
const cells=[]
let previous,unlock=0,current,me,traveler=-1,matchEnd=0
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
  const a=s.players[s.active],t=tiles[a.pos],mine=p===s.active,me=s.players[p]
  let html
  if(s.winner!==null)html=button('result','See results','gold')
  else if(me.out)html=button('inspect','Eliminated · Watching','waiting')
  else if(s.phase==='auction'){
    const q=s.auction,min=q.high===null?q.bid:q.bid+rules.bidStep,done=q.high===p||q.passed.includes(p)
    html=`<div class="choice"><b>Auction · ${tiles[q.lot].short}</b><small>${q.high===null?'Opening bid':esc(s.players[q.high].name)+' leads'} · ${rm(q.bid)}</small></div>`+
      button('auctionPass','Pass','',done)+button('bid','Bid '+rm(min),'gold',done||me.cash<min)
  }else if(!mine)html=button('inspect',esc(a.name)+' · '+(s.phase==='roll'?'Rolling…':'Deciding on '+t.short),'waiting')
  else if(s.phase==='roll'&&a.jail)html=button('pass','Skip turn ('+a.jail+')')+button('bail','Bail '+rm(rules.bail),'gold',a.cash<rules.bail)
  else if(s.phase==='roll')html=(owns(s,p).some(i=>canBuild(s,p,i))?button('mine','Develop',''): '')+button('roll',s.rolled?'Roll again!':'Roll dice','gold')
  else html=`<div class="choice"><b>${t.name}</b><small>Rent ${rm(rent(s,a.pos))}</small></div>`+
    button('pass','Pass')+button('buy',(a.cash<t.price?'Short ':'Buy ')+rm(a.cash<t.price?t.price-a.cash:t.price),'gold',a.cash<t.price)
  $('actions').innerHTML=html
}
export function paint(s,p,time,away=[]){
  const old=previous?.match===s.match?previous:null
  if(!old){
    clearEffects()
    $('turn').replaceChildren()
  }
  current=s
  matchEnd=Date.now()+Math.max(0,s.ends-time)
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
    return `<button class="player ${s.active===k?'active':''} ${a.out?'eliminated':''}" style="--player:${colors[k]}" data-do="money:${k}">
      <span class="face">${avatarMarkup(a.ava)}${dot(k)}</span>
      <b>${a.out?'Out':away.includes(a.id)?'Away':k===p?'You':esc(a.name)}</b><strong>${rm(total)}</strong>
      <span class="bar"><i style="width:${Math.min(100,100*total/Math.max(1,...s.players.map((_,q)=>finances(s,q).total)))}%"></i></span>
      <small>${rm(a.cash)} cash</small>${diff?'<em>'+(diff>0?'+':'')+diff+'</em>':''}</button>`
  }).join('')
  outcomes(old,s,cells,trip,p)
  $('goal').innerHTML='<small>Match ends in</small><b id="matchClock"></b>'
  $('feed').textContent=(s.log[0].includes('→ '+s.players[p].name+' −RM')?'Sewa masuk! '+s.log[0].split('−').at(-1):s.log[0])+'  ›'
  $('deals').disabled=s.phase!=='roll'||s.rolled||s.players[p].out
  $('deals').textContent='Trade'+(s.offers.some(o=>o.to===p)?' ●':'')
  clock.sample([s.match,s.turn,s.phase,s.ready].join('/'),s.deadline,time)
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
    $('board').querySelectorAll('.piece').forEach(el=>el.classList.toggle('current',Number(el.dataset.piece)===actor))
    $('race').querySelectorAll('.player').forEach((el,k)=>el.classList.toggle('active',k===actor))
  }
  const text=s.winner!==null?'Kaya dah!':actor===me?(moving?'You':'Turn Kau!'):s.players[actor].name
  if($('turn').textContent!==text||$('turn').dataset.seat!==String(actor)){
    $('turn').innerHTML=avatarMarkup(s.players[actor].ava)+'<span>'+esc(text)+'</span>'
    $('turn').dataset.seat=actor
  }
  $('actions').inert=moving
  const seconds=Math.ceil(Math.max(0,matchEnd-Date.now())/1000)
  if($('matchClock'))$('matchClock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  $('clock').textContent=s.winner!==null?'GG':Date.now()<unlock?'Moving…':left+'s'
  warnClock($('clock'),left,active)
  warn(s.match+'/'+s.turn+'/'+s.phase+'/'+s.ready,left,active)
}
setInterval(refresh,150)


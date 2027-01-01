import {$,esc} from '../shared/platform.mjs'
import {avatarMarkup} from '../shared/components/profile.mjs'
import {createClock,warnClock} from '../shared/timers.mjs'
import {sound} from '../shared/audio.mjs?v=2027010102'
import {tiles,districts,rent,finances,rules,owns,canBuild,edge} from './economy.mjs'
import {skyline,miniature} from './city.mjs'
export {money as rm} from './economy.mjs'
import {money as rm} from './economy.mjs'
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
    const e=edge-1
    b.style.gridColumn=1+(i<=e?i:i<=2*e?e:i<=3*e?3*e-i:0)
    b.style.gridRow=1+(i<=e?0:i<=2*e?i-e:i<=3*e?e:4*e-i)
    b.dataset.do='tile:'+i
    b.style.setProperty('--band',districts[t.group]||'#ffeeb4')
    $('board').append(b)
    cells.push(b)
  })
}
function renderTile(s,i,p){
  const t=tiles[i],l=s.lots[i],b=cells[i],owned=l?.owner!=null
  const info=owned?rent(s,i):t.price
  b.dataset.label=t.name+(owned?' · '+s.players[l.owner].name+' · Rent ':' ')+(info?rm(info):'')
  b.style.setProperty('--owner',owned?colors[l.owner]:'transparent')
  b.classList.toggle('owned',owned)
  b.style.setProperty('--owner-ink',owned&&[1,2].includes(l.owner)?'#fff':'#132d31')
  const owner=owned?(l.owner===p?'You':s.players[l.owner].name.replace(/^Bot /,'')):''
  b.innerHTML=`<span class="tileArt">${miniature(i,l?.level)}</span>
  <b>${t.short}</b><small>${info?(owned?'<span class=rentLabel>Rent </span>':'')+rm(info):t.name==='START'?'+'+rm(s.cfg.lap):''}</small>
  ${owned?'<span class="ownerBadge"><b>'+(l.owner+1)+'</b><span>'+esc(owner)+'</span></span>':''}`
}
function paintActions(s,p){
  const a=s.players[s.active],t=tiles[a.pos],mine=p===s.active,me=s.players[p]
  let html
  if(s.winner!==null)html=button('result','See results','gold')
  else if(s.phase==='rent')html=button('inspect','Rent payment · Please wait','waiting',true)
  else if(me.out)html=button('inspect','Eliminated · Watching','waiting')
  else if(s.phase==='trade')html=`<div class="choice"><b>Trading Round</b><small>Trade with ${mine?'any player':esc(a.name)}</small></div>`+
      button('trade',s.offers.some(o=>o.to===p)?'View offer':'Trade','gold')+(mine?button('endTrade','End trading'):'')
  else if(!mine)html=button('inspect',esc(a.name)+' · '+(s.phase==='roll'?'Rolling…':'Deciding on '+t.short),'waiting')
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
  matchEnd=s.ends===null?null:Date.now()+Math.max(0,s.ends-time)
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
    if(!old||old.lots[i]?.stamp!==s.lots[i]?.stamp||t.price&&rent(old,i)!==rent(s,i))renderTile(s,i,p)
  })
  place(s,cells,trip)
  delete $('board').dataset.actor
  $('race').innerHTML=s.players.map((a,k)=>{
    const total=finances(s,k).total,diff=old?a.cash-old.players[k].cash:0
    return `<button class="player ${s.active===k?'active':''} ${a.out?'eliminated':''}" style="--player:${colors[k]}" data-do="money:${k}">
      <span class="face">${avatarMarkup(a.ava)}${dot(k)}</span>
      <b>${a.out?(a.outReason==='afk'?'AFK kicked':'Bankrupt'):away.includes(a.id)?'Away':k===p?'You':esc(a.name)}</b><strong>${rm(total)}</strong>
      <span class="bar"><i style="width:${Math.min(100,100*total/Math.max(1,...s.players.map((_,q)=>finances(s,q).total)))}%"></i></span>
      <small>${a.afk&&!a.out?'AFK '+a.afk+'/3':rm(a.cash)+' cash'}</small>${diff?'<em>'+(diff>0?'+':'−')+rm(Math.abs(diff))+'</em>':''}</button>`
  }).join('')
  outcomes(old,s,cells,trip,p)
  $('goal').innerHTML=s.ends===null?'<small>No match timer</small>':'<small>Match ends in</small><b id="matchClock"></b>'
  $('feed').textContent=s.log[0]
  $('deals').disabled=s.phase!=='trade'||s.players[p].out
  $('deals').textContent='Trade'+(s.offers.some(o=>o.to===p)?' ●':'')
  clock.sample([s.match,s.turn,s.phase,s.ready].join('/'),s.deadline,time)
  paintActions(s,p)
  previous=structuredClone(s)
  refresh()
}
export function reset(){previous=current=null;clearEffects();clock.reset();$('board').classList.remove('trading');$('tradeDesk').hidden=true}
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
  const text=s.winner!==null?'Game over!':actor===me?(moving?'You':'Your turn!'):s.players[actor].name
  if($('turn').textContent!==text||$('turn').dataset.seat!==String(actor)){
    $('turn').innerHTML=avatarMarkup(s.players[actor].ava)+'<span>'+esc(text)+'</span>'
    $('turn').dataset.seat=actor
  }
  const trading=!moving&&s.phase==='trade'&&!s.players[me].out&&s.winner===null
  $('board').classList.toggle('trading',trading)
  $('tradeDesk').hidden=!trading
  $('actions').inert=moving||s.phase==='rent'
  $('deals').disabled=moving||s.phase!=='trade'||s.players[me].out
  const receipt=$('rentReceipt'),r=s.receipt
  receipt.hidden=!r||moving
  if(!r)delete receipt.dataset.key
  if(r&&!moving&&receipt.dataset.key!==[s.match,s.turn,r.from,r.to,r.lot,s.ready].join('/')){
    receipt.dataset.key=[s.match,s.turn,r.from,r.to,r.lot,s.ready].join('/')
    receipt.innerHTML='<small>RENT PAYMENT · '+esc(tiles[r.lot].name)+'</small><strong>'+rm(r.paid)+'</strong><div>'+esc(s.players[r.from].name)+' paid '+esc(s.players[r.to].name)+'</div><div class=receiptBalances><span>'+esc(s.players[r.from].name)+'<b>'+rm(r.fromCash)+'</b></span><span>'+esc(s.players[r.to].name)+'<b>'+rm(r.toCash)+'</b></span></div>'+(r.bankrupt?'<b class=bankrupt>Bankrupt · '+rm(r.amount)+' due</b>':'')
  }
  const seconds=Math.ceil(Math.max(0,matchEnd-Date.now())/1000)
  if($('matchClock'))$('matchClock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  $('clock').textContent=s.winner!==null?'GG':Date.now()<unlock?'Moving…':left+'s'
  warnClock($('clock'),left,active&&s.phase!=='rent')
  warn(s.match+'/'+s.turn+'/'+s.phase+'/'+s.ready,left,active&&s.phase!=='rent')
}
setInterval(refresh,150)


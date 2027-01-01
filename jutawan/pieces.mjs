import {avatarMarkup} from '../shared/components/profile.mjs'
import {AVN} from '../shared/illustrations.mjs'
import {tiles,edge} from './economy.mjs'

export const colors=['#ff5947','#3675ee','#a047df','#ef9c00']
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
export const chip=ava=>`<span class="figurine"><span class="plinth"></span><span class="portrait">${avatarMarkup(ava)}</span></span>`
export function pickPiece(root,player){
  const badge=document.createElement('div')
  badge.id='piecePreview'
  root.querySelector('.ll-profile').prepend(badge)
  const paint=()=>{
    badge.innerHTML=chip(player.ava)+'<span>Your piece <b>'+AVN[player.ava]+'</b></span>'
    if(!reduced())badge.firstChild.animate([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(-8deg)'},{transform:'none'}],{duration:330})
  }
  paint()
  root.addEventListener('click',event=>{if(event.target.closest('[data-av]'))paint()})
}

export function route(before,s,remaining){
  if(!before||s.rev!==before.rev+1||before.phase!=='roll'||remaining<700||before.players[before.active].pos===s.players[before.active].pos||reduced())return
  const k=before.active,from=before.players[k].pos
  if(!s.die||s.players[k].pos!==(from+s.die)%tiles.length)return
  const path=Array.from({length:s.die+1},(_,i)=>(from+i)%tiles.length)
  const delay=340,step=Math.min(420,Math.floor((remaining-delay-220)/s.die))
  if(step<120)return
  return {k,path,delay,step,arrival:delay+s.die*step}
}

// One clock drives both the pawn and its trailing ring, including skipped frames.
export function hopFrame({path,delay,step},elapsed){
  const last=path.length-1,time=Math.max(0,elapsed-delay)
  const index=Math.min(last,Math.floor(time/step))
  const lag=Math.min(65,step*.2)
  const ring=Math.min(last,Math.floor(Math.max(0,time-lag)/step))
  return {index,progress:index===last?0:time/step-index,ring,done:index===last&&ring===last}
}
let movement
export function stopHop(){
  if(!movement)return
  clearTimeout(movement.frame)
  movement.pawn.classList.remove('hopping')
  movement.pawn.style.removeProperty('transform')
  movement.ring?.classList.remove('hopRing')
  movement=null
}
function slot(pawn,cell,pos,group,k){
  const rank=Math.max(0,group.indexOf(k)),n=Math.max(1,group.length)
  pawn.style.gridColumn=cell.style.gridColumn
  pawn.style.gridRow=cell.style.gridRow
  pawn.dataset.tile=pos
  pawn.dataset.count=n
  pawn.classList.toggle('edge',pos>=edge&&pos<2*(edge-1)||pos>3*(edge-1))
  const x=n===1||n===3&&rank===2?50:rank%2?73:27
  const y=n>2?(rank<2?17:53):n===2?46:49
  pawn.style.setProperty('--x',x+'%')
  pawn.style.setProperty('--y',y+'%')
}
// Keep real grid placement on the last reached tile, never the future destination.
// A resize, reconnect or skipped revision always leaves the final position correct.
export function place(s,cells,trip,visible=s){
  stopHop()
  const board=document.getElementById('board')
  const seats=cells.map(()=>[]),shown=cells.map(()=>[])
  s.players.forEach((a,k)=>{if(!a.out)seats[a.pos].push(k)})
  const positions=trip?visible:s
  positions.players.forEach((a,k)=>{if(!a.out)shown[a.pos].push(k)})
  cells.forEach((cell,i)=>{
    const here=visible===s?seats[i]:visible.players.flatMap((a,k)=>!a.out&&a.pos===i?[k]:[])
    cell.classList.toggle('occupied',!!here.length)
    cell.classList.toggle('focusTile',visible===s&&i===s.players[s.active].pos&&s.winner===null)
    cell.style.setProperty('--tint',colors[visible.active])
    const label=cell.dataset.label
    cell.setAttribute('aria-label',label+(here.length?' · Here: '+here.map(k=>s.players[k].name).join(', '):''))
  })
  s.players.forEach((a,k)=>{
    let pawn=board.querySelector('[data-piece="'+k+'"]')
    if(a.out&&trip?.k!==k){if(visible===s)pawn?.remove();return}
    if(!pawn){
      pawn=document.createElement('span')
      pawn.className='piece'
      pawn.dataset.piece=k
      pawn.setAttribute('aria-hidden','true')
      pawn.style.setProperty('--player',colors[k])
      pawn.innerHTML=chip(a.ava)
      board.append(pawn)
    }
    const pos=positions.players[k].pos
    slot(pawn,cells[pos],pos,shown[pos],k)
    pawn.classList.toggle('current',visible.active===k&&visible.winner===null)
    if(trip?.k===k)hop(pawn,cells,trip,seats[a.pos])
  })
}
function hop(pawn,cells,trip,destinationGroup){
  const {path,k}=trip,last=path.length-1,start=performance.now()
  const moving=movement={pawn,frame:0,ring:null}
  pawn.classList.add('hopping')
  let previous=0
  function draw(now){
    if(movement!==moving||!pawn.isConnected)return
    const {index,progress,ring,done}=hopFrame(trip,now-start)
    const pos=path[index],cell=cells[pos]
    if(index!==previous){
      slot(pawn,cell,pos,index===last?destinationGroup:[k],k)
      previous=index
    }
    if(index<last){
      const a=cell.getBoundingClientRect(),b=cells[path[index+1]].getBoundingClientRect()
      const x=(b.left-a.left)*progress
      const y=(b.top-a.top)*progress-Math.sin(Math.PI*progress)*a.height*.24
      pawn.style.transform=`translate(${x}px,${y}px)`
    }else pawn.style.removeProperty('transform')
    if(moving.ring!==cells[path[ring]]){
      moving.ring?.classList.remove('hopRing')
      moving.ring=cells[path[ring]]
      moving.ring.classList.add('hopRing')
    }
    if(!done)moving.frame=setTimeout(()=>draw(performance.now()),16)
  }
  draw(start)
}

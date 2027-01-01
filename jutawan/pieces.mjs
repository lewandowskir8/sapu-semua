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
  return {k,path,delay,step,arrival:delay+s.die*step}
}

// The pawn layer shares the board grid. Only the short hop uses pixel offsets.
// A resize, reconnect or skipped revision always leaves the final position correct.
export function place(s,cells,trip,visible=s){
  const board=document.getElementById('board')
  const seats=cells.map(()=>[])
  s.players.forEach((a,k)=>{if(!a.out)seats[a.pos].push(k)})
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
    const cell=cells[a.pos],group=seats[a.pos],rank=Math.max(0,group.indexOf(k)),n=Math.max(1,group.length)
    pawn.style.gridColumn=cell.style.gridColumn
    pawn.style.gridRow=cell.style.gridRow
    pawn.dataset.tile=a.pos
    pawn.dataset.count=n
    pawn.classList.toggle('edge',a.pos>=edge&&a.pos<2*(edge-1)||a.pos>3*(edge-1))
    pawn.classList.toggle('current',visible.active===k&&visible.winner===null)
    const x=n===1||n===3&&rank===2?50:rank%2?73:27
    const y=n>2?(rank<2?17:53):n===2?46:49
    pawn.style.setProperty('--x',x+'%')
    pawn.style.setProperty('--y',y+'%')
    if(trip?.k===k)hop(pawn,cells,trip)
  })
}
function hop(pawn,cells,{path,delay,step,arrival}){
  const end=cells[path.at(-1)].getBoundingClientRect(),frames=[]
  const piece=pawn.firstChild.getBoundingClientRect()
  const dx=end.left+end.width/2-(piece.left+piece.width/2)
  const dy=end.top+end.height*.47-piece.bottom
  const stops=path.map((i,j)=>{
    const box=cells[i].getBoundingClientRect()
    return j===path.length-1?[0,0]:[box.left-end.left+dx,box.top-end.top+dy]
  })
  const scale=Math.min(2.5,end.width*.86/piece.width)
  for(let j=0;j<stops.length;j++){
    const [x,y]=stops[j],last=j===stops.length-1
    frames.push({transform:`translate(${x}px,${y}px) scale(${last?1:scale})`,offset:j/(stops.length-1)})
    if(last)break
    const [u,v]=stops[j+1]
    frames.push({transform:`translate(${(x+u)/2}px,${(y+v)/2-end.height*.29}px) rotate(${u>=x?9:-9}deg) scale(${scale*1.14})`,offset:(j+.5)/(stops.length-1)})
    cells[path[j+1]].animate([{filter:'brightness(1.32) saturate(1.6)',boxShadow:'inset 0 0 0 3px #fff27a'},{filter:'none'}],{duration:420,delay:delay+j*step})
  }
  pawn.animate([{zIndex:9},{zIndex:9}],{duration:arrival})
  pawn.firstChild.animate(frames,{duration:arrival-delay,delay,fill:'backwards'})
  pawn.firstChild.animate([{transform:'scale(1.18,.83)'},{transform:'scale(.93,1.13)'},{transform:'none'}],{duration:220,delay:arrival})
}


import {$} from '../shared/platform.mjs'
import {coins,sound} from '../shared/audio.mjs?v=2027010102'
import {groups,tiles,rules,rent,publicProperty} from './economy.mjs'
import {reduced} from './pieces.mjs'

const pips=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
let jobs=[],lastMessage
function later(ms,run){
  if(!ms){run();return}
  jobs.push(setTimeout(run,ms))
}
export function clearEffects(){
  jobs.forEach(clearTimeout)
  jobs=[]
  document.querySelectorAll('.flight,.receipt,#board .piece').forEach(e=>e.remove())
  $('die').getAnimations().forEach(a=>a.cancel())
}
function face(n){
  $('die').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(pips[n-1].includes(i)?'pip':'')+'"></i>').join('')
  $('die').setAttribute('aria-label','Rolled '+n)
}
export function dice(s,trip){
  lastMessage?.remove()
  if(!trip)return face(s.die||5)
  sound.cue('place')
  for(let i=0;i<4;i++)later(i*55,()=>face((s.die+i+2)%6+1))
  $('die').animate([{transform:'scale(.7) rotate(-85deg)'},{transform:'scale(1.22) rotate(20deg)'},{transform:'none'}],{duration:trip.delay})
}
function fly(from,to){
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
  const x=a.left+a.width/2,y=a.top+a.height/2
  const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y
  for(let i=0;i<3;i++){
    const el=document.createElement('i')
    el.className='flight'
    el.style.left=x-8+'px'
    el.style.top=y-8+'px'
    document.body.append(el)
    const arc=el.animate([{transform:'scale(.55)',opacity:0},
      {transform:`translate(${dx*.5+18-i*14}px,${dy*.5-32}px) rotateY(150deg) scale(1.18)`,opacity:1,offset:.45},
      {transform:`translate(${dx}px,${dy}px) scale(.7)`,opacity:.1}],{delay:i*85,duration:490,fill:'both'})
    arc.onfinish=()=>el.remove()
  }
}
function message(text){
  lastMessage?.remove()
  const el=lastMessage=document.createElement('div')
  el.className='receipt'
  el.textContent=text
  $('centre').append(el)
  const effect=el.animate([{transform:'scale(.7)',opacity:0},{transform:'scale(1)',opacity:1,offset:.16},{opacity:1,offset:.84},{opacity:0}],{duration:940})
  effect.onfinish=()=>el.remove()
}
const owner=(state,ids)=>ids.every(i=>state.lots[i].owner===state.lots[ids[0]].owner)?state.lots[ids[0]].owner:null
export function outcomes(before,s,cells,trip,p){
  if(!before||s.rev!==before.rev+1||reduced())return
  const net=s.players.map((a,i)=>a.cash-before.players[i].cash)
  const earned=s.players.findIndex((a,i)=>a.earned>before.players[i].earned)
  const k=trip?.k,landing=s.players[k]?.pos
  const changed=cells.flatMap((_,i)=>s.lots[i]?.stamp!==before.lots[i]?.stamp?[i]:[])
  const from=s.players.findIndex((_,i)=>net[i]<0),to=s.players.findIndex((_,i)=>net[i]>0)
  const panel=i=>$('race').children[i]
  later(trip?.arrival||0,()=>{
    if(net[p]>0)coins()
    let caption=''
    if(trip&&before.players[k].pos>landing)fly(cells[0],panel(k))
    if(earned>=0&&trip){
      fly(cells[landing],panel(earned))
      caption='Rent RM'+(s.players[earned].earned-before.players[earned].earned)+' → '+(earned===p?'You':s.players[earned].name)
    }else if(trip&&net[k]){
      if(net[k]>0&&before.players[k].pos<landing)fly(cells[landing],panel(k))
      if(net[k]<0)fly(panel(k),cells[landing])
      caption=tiles[landing].name+' '+(net[k]>0?'+':'−')+'RM'+Math.abs(net[k])
      if(before.players[k].pos>landing)caption='START +RM'+s.cfg.lap
    }else if(from>=0&&to>=0)fly(panel(from),panel(to))
    for(const i of changed){
      const a=before.lots[i],b=s.lots[i],cell=cells[i]
      if(b.level>a.level){
        cell.querySelector('.tileArt').animate([{transform:'scaleY(.25)'},{transform:'scaleY(1.25)'},{transform:'none'}],{duration:480})
        caption=tiles[i].short+' L'+b.level+' · Rent RM'+rent(s,i)
        cell.querySelector('small').animate([{color:'#08754b',transform:'scale(1.27)'},{transform:'none'}],{duration:800})
      }else if(a.owner!==null&&b.owner!==null){
        caption='Deal! '+tiles[i].short
      }else if(b.owner!==null)caption=tiles[i].short+' bought!'
      else if(!caption)caption=tiles[i].short+' · Cashed out'
      if(!trip&&a.owner===null&&b.owner!==null)fly(panel(b.owner),cell)
      if(!trip&&b.owner===null)fly(cell,panel(a.owner))
      if(!trip&&b.level>a.level)fly(panel(b.owner),cell)
      cell.animate([{transform:'scale(.86)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:380})
    }
    for(const [group,ids] of Object.entries(groups)){
      const now=owner(s,ids)
      if(now===null||now===owner(before,ids))continue
      caption=group+' complete!'
      ids.forEach((i,j)=>cells[i].animate([{filter:'brightness(1.45)',outline:'3px solid #ffe570'},{filter:'none'}],{duration:630,delay:90*j}))
    }
    const out=s.players.findIndex((a,i)=>a.out&&!before.players[i].out)
    if(out>=0)caption=s.players[out].name+' bankrupt!'
    else if(s.auction&&!before.auction)caption='Auction · '+tiles[s.auction.lot].short
    else if(before.auction&&!s.auction&&s.log[0].includes('won auction'))caption=s.log[0]
    if(caption)message(caption)
  })
}


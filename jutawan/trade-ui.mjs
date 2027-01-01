import {$,esc} from '../shared/platform.mjs'
import {tiles,owns} from './economy.mjs'
import {quote} from './trades.mjs'
import {button} from './board.mjs'
import {colors} from './pieces.mjs'
import {miniature} from './city.mjs'

// Presentation-only draft. The host still validates the full quote and deed stamps.
export function tradingUI(send){
  let s,p,key,draft,view=null,drag=null,ignoreClick=0,seen=new Set()
  const blank=()=>({lot:null,stamp:0})
  const eligible=k=>s?.players[k]&&!s.players[k].out&&k!==p&&(s.active===p||s.active===k)
  const active=()=>$('board').classList.contains('trading')&&!$('sheet').open
  const newDraft=(other)=>({other,give:blank(),take:blank()})
  const related=()=>s.offers.filter(o=>o.from===p||o.to===p)
  const viewed=()=>related().find(o=>o.id===view)
  const name=k=>k===p?'You':s.players[k]?.name||''
  const valid=()=>draft&&quote(s,p,draft.other,draft.give,draft.take)
  function canSend(){
    return valid()&&!s.offers.some(o=>o.from===p&&o.to===draft.other)
  }
  const card=(side,party,label,editable,id)=>`<section class="tradeSide" style="--tradeColor:${colors[party]}">
    <b>${esc(label)}</b><button type="button" class="tradeProperty" ${editable?'data-do="tradeClear:'+id+'"':'disabled'} aria-label="${side.lot===null?'No property selected':(editable?'Remove ':'')+esc(tiles[side.lot].name)}">
    ${side.lot===null?'<span class="tradeEmpty">'+(id==='give'?'Tap your property':'Tap their property')+'</span>':miniature(side.lot,s.lots[side.lot].level)+'<span>'+esc(tiles[side.lot].name)+'</span><small>'+esc(tiles[side.lot].group)+'</small>'}</button></section>`
  function highlight(){
    const o=viewed()
    $('board').querySelectorAll('.tile').forEach(el=>{
      const i=+el.dataset.do.split(':')[1],owner=s.lots[i]?.owner
      const allowed=owner===p||eligible(owner)
      el.classList.toggle('tradeable',!!allowed&&!o)
      el.classList.toggle('chosen',i===(o?o.give.lot:draft.give.lot)||i===(o?o.take.lot:draft.take.lot))
    })
    $('race').querySelectorAll('.player').forEach((el,k)=>el.classList.toggle('tradePartner',k===(o?(o.from===p?o.to:o.from):draft.other)))
  }
  function preview(){
    const q=valid(),el=$('tradeStatus'),btn=$('sendTrade')
    if(!el||!btn)return
    const pending=s.offers.some(o=>o.from===p&&o.to===draft.other)
    el.textContent=pending?'Waiting for their reply.':q?'Ready to swap!':!owns(s,p).length?'You have no properties to trade.':!owns(s,draft.other).length?'This player has no properties to trade.':draft.give.lot===null?'Pick one of your properties.':'Pick a property you want.'
    btn.disabled=!canSend()
  }
  function render(){
    if(!draft)return
    const o=viewed(),incoming=related().filter(x=>x.to===p)
    if(o){
      const incoming=o.to===p
      $('tradeDesk').innerHTML='<strong>'+esc(incoming?name(o.from)+' wants to swap':'Swap sent to '+name(o.to))+'</strong><div class="tradeSides">'+
        card(o.from===p?o.give:o.take,p,'You give',false,'give')+card(o.from===p?o.take:o.give,o.from===p?o.to:o.from,'You get',false,'take')+'</div><small class="tradeStatus" data-expiry="'+o.until+'"></small>'
      $('actions').innerHTML=(incoming?button('accept:'+o.id,'Accept swap','gold'):'')+button('reject:'+o.id,incoming?'Decline':'Cancel offer')+button('tradeCompose','Back')
    }else{
      $('tradeDesk').innerHTML='<strong>'+esc('Swap with '+name(draft.other))+'</strong>'+ 
        '<small class="tradeHint"><span data-expiry="'+s.deadline+'"></span> · Tap or swipe two properties</small><div class="tradeSides">'+
        card(draft.give,p,'You give',true,'give')+card(draft.take,draft.other,'You get',true,'take')+'</div><small id="tradeStatus" class="tradeStatus"></small>'
      $('actions').innerHTML='<button class="gold" id="sendTrade" data-do="tradeSend">Send swap</button>'+
        (s.active===p?button('endTrade','End round'):'')
      preview()
    }
    $('deals').textContent=incoming.length?'Offers ('+incoming.length+')':related().length?'View offer':'Trade'
    highlight()
  }
  function update(state,seat){
    s=state;p=seat
    const next=s?.phase==='trade'&&!s.players[p]?.out&&s.winner===null?[s.match,s.turn,s.ready,s.active].join('/'):null
    if(!next){key=null;draft=null;view=null;seen.clear();return}
    if(next!==key||!draft||!eligible(draft.other)){
      const partners=s.players.flatMap((_,k)=>eligible(k)?[k]:[])
      key=next;draft=newDraft(partners.find(k=>owns(s,k).length)??partners[0]);view=null;seen.clear()
    }
    for(const id of ['give','take']){
      const x=draft[id]
      if(x.lot!==null&&(s.lots[x.lot]?.owner!==(id==='give'?p:draft.other)||s.lots[x.lot]?.stamp!==x.stamp)){x.lot=null;x.stamp=0}
    }
    if(!viewed())view=null
    const offers=related(),newOffer=offers.find(o=>o.from===p&&!seen.has(o.id))
    if(newOffer){view=newOffer.id;draft=newDraft(newOffer.to)}
    else if(view===null&&draft.give.lot===null&&draft.take.lot===null){
      view=offers.find(o=>o.to===p&&!seen.has(o.id))?.id??null
    }
    seen=new Set(offers.map(o=>o.id))
    render()
  }
  function select(i){
    if(!active()||!draft)return false
    const l=s.lots[i]
    if(!l||l.owner===null||l.owner!==p&&!eligible(l.owner))return false
    if(viewed()){view=null;draft=newDraft(l.owner===p?draft.other:l.owner)}
    if(l.owner!==p&&l.owner!==draft.other){
      draft.other=l.owner;draft.take=blank()
    }
    const id=l.owner===p?'give':'take'
    if(draft[id].lot===i){draft[id].lot=null;draft[id].stamp=0}
    else{draft[id].lot=i;draft[id].stamp=l.stamp}
    render();return true
  }
  function choose(k){
    if(!active()||!draft||!eligible(k))return false
    view=null
    if(k!==draft.other){draft.other=k;draft.take=blank()}
    render();return true
  }
  function action(type,index){
    if(!active()||!draft)return
    if(type==='trade'){
      const list=related()
      const next=list.findIndex(o=>o.id===view)+1
      view=(list.filter(o=>o.to===p).length&&next===0?list.find(o=>o.to===p):list[next%list.length])?.id??null
    }else if(type==='tradeCompose'){view=null;draft=newDraft(draft.other)}
    else if(type==='tradeClear'){draft[index].lot=null;draft[index].stamp=0}
    else if(type==='tradeSend'){
      if(!canSend())return
      send('offer',valid())
      return
    }
    render()
  }
  const board=$('board')
  board.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.tile.tradeable')
    if(!active()||!el||!e.isPrimary||e.button!==0)return
    drag={id:e.pointerId,el,i:+el.dataset.do.split(':')[1],x:e.clientX,y:e.clientY,moved:false}
    if(e.isTrusted)el.setPointerCapture?.(e.pointerId)
  })
  board.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.moved=true;drag.el.classList.add('dragging')}
  })
  function endDrag(e){
    if(!drag||drag.id!==e.pointerId)return
    const d=drag;drag=null;d.el.classList.remove('dragging')
    if(e.type==='pointerup'&&d.moved&&active()){ignoreClick=performance.now()+350;select(d.i)}
  }
  board.addEventListener('pointerup',endDrag)
  board.addEventListener('pointercancel',endDrag)
  board.addEventListener('click',e=>{
    if(performance.now()<ignoreClick){e.preventDefault();e.stopPropagation()}
  },true)
  return {update,select,choose,action}
}

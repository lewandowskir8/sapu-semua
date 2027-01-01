import {$,esc} from '../shared/platform.mjs'
import {tiles,value} from './economy.mjs'
import {quote} from './trades.mjs'
import {rm,button} from './board.mjs'
import {colors} from './pieces.mjs'
import {miniature} from './city.mjs'

// Presentation-only draft. The host still validates the full quote and deed stamps.
export function tradingUI(send,notice){
  let s,p,key,draft,view=null,drag=null,ignoreClick=0
  const blank=()=>({lot:null,stamp:0,cash:0})
  const eligible=k=>s?.players[k]&&!s.players[k].out&&k!==p&&(s.active===p||s.active===k)
  const active=()=>$('board').classList.contains('trading')&&!$('sheet').open
  const newDraft=(other)=>({other,give:blank(),take:blank(),counter:null})
  const related=()=>s.offers.filter(o=>o.from===p||o.to===p)
  const viewed=()=>related().find(o=>o.id===view)
  const name=k=>k===p?'You':s.players[k]?.name||''
  const valid=()=>draft&&quote(s,p,draft.other,draft.give,draft.take)
  function canSend(){
    return valid()&&!s.offers.some(o=>o.from===p&&o.to===draft.other)&&
      (draft.counter===null||s.offers.some(o=>o.id===draft.counter&&o.to===p))
  }
  const card=(side,party,label,editable,id)=>`<section class="tradeSide" style="--tradeColor:${colors[party]}">
    <b>${esc(label)}</b><button type="button" class="tradeProperty" ${editable?'data-do="tradeClear:'+id+'"':'disabled'} aria-label="${side.lot===null?'No property selected':'Remove '+esc(tiles[side.lot].name)}">
    ${side.lot===null?'<span class="tradeEmpty">'+(editable?'Tap or swipe a deed':'Cash only')+'</span>':miniature(side.lot,s.lots[side.lot].level)+'<span>'+esc(tiles[side.lot].name)+'</span><small>'+rm(value(s,side.lot))+'</small>'}</button>
    ${editable?'<label class="tradeCash">RM <input aria-label="'+esc(label)+' cash" type="number" min="0" step="1" inputmode="numeric" data-cash="'+id+'" id="'+id+'Cash" value="'+side.cash+'"></label>':'<small class="tradeCashRead">'+(side.cash?rm(side.cash)+' cash':'No cash')+'</small>'}</section>`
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
    el.textContent=pending?'Offer sent. Waiting for a reply.':q?'Offer ready':draft.give.lot===null&&draft.take.lot===null?'Pick a property to start.':'Choose a fair exchange or add cash.'
    btn.disabled=!canSend()
  }
  function render(){
    if(!draft)return
    const o=viewed(),incoming=related().filter(x=>x.to===p)
    const focus=document.activeElement?.dataset.cash
    if(o){
      const incoming=o.to===p
      $('tradeDesk').innerHTML='<strong>'+esc(incoming?name(o.from)+' made an offer':'Your offer to '+name(o.to))+'</strong><div class="tradeSides">'+
        card(o.from===p?o.give:o.take,p,'You give',false,'give')+card(o.from===p?o.take:o.give,o.from===p?o.to:o.from,'You get',false,'take')+'</div><small class="tradeStatus" data-expiry="'+o.until+'"></small>'
      $('actions').innerHTML=(incoming?button('accept:'+o.id,'Accept','gold')+button('tradeCounter:'+o.id,'Counter'):'')+button('reject:'+o.id,incoming?'Reject':'Withdraw')+button('tradeCompose','Back')
    }else{
      $('tradeDesk').innerHTML='<strong>'+esc(draft.counter!==null?'Counter '+name(draft.other):'Trade with '+name(draft.other))+'</strong>'+ 
        '<small class="tradeHint"><span data-expiry="'+s.deadline+'"></span> · '+(s.active===p&&s.players.filter((_,k)=>eligible(k)).length>1?'Tap a player or their property':'Tap or swipe properties into the offer')+'</small><div class="tradeSides">'+
        card(draft.give,p,'You give',true,'give')+card(draft.take,draft.other,'You get',true,'take')+'</div><small id="tradeStatus" class="tradeStatus"></small>'
      $('actions').innerHTML='<button class="gold" id="sendTrade" data-do="tradeSend">Send '+(draft.counter!==null?'counter':'offer')+'</button>'+
        (related().length?button('tradeView',incoming.length?'Offers ('+incoming.length+')':'View sent'):'')+
        (s.active===p?button('endTrade','End round'):'')
      preview()
      if(focus)$(focus+'Cash')?.focus({preventScroll:true})
    }
    $('deals').textContent=incoming.length?'Trade ('+incoming.length+')':'Trade'
    highlight()
  }
  function update(state,seat){
    s=state;p=seat
    const next=s?.phase==='trade'&&!s.players[p]?.out&&s.winner===null?[s.match,s.turn,s.ready,s.active].join('/'):null
    if(!next){key=null;draft=null;view=null;return}
    if(next!==key||!draft||!eligible(draft.other)){
      key=next;draft=newDraft(s.players.findIndex((_,k)=>eligible(k)));view=null
    }
    for(const id of ['give','take']){
      const x=draft[id]
      if(x.lot!==null&&(s.lots[x.lot]?.owner!==(id==='give'?p:draft.other)||s.lots[x.lot]?.stamp!==x.stamp)){x.lot=null;x.stamp=0}
    }
    if(draft.counter!==null&&!s.offers.some(o=>o.id===draft.counter)){draft.counter=null}
    if(!viewed())view=null
    if(view===null&&draft.give.lot===null&&draft.take.lot===null&&!draft.give.cash&&!draft.take.cash&&draft.counter===null){
      view=related().find(o=>o.to===p)?.id??null
    }
    render()
  }
  function select(i){
    if(!active()||!draft)return false
    const l=s.lots[i]
    if(!l||l.owner===null||l.owner!==p&&!eligible(l.owner))return false
    if(viewed()){view=null;draft=newDraft(l.owner===p?draft.other:l.owner)}
    if(l.owner!==p&&l.owner!==draft.other){
      if(draft.counter!==null)return notice('Cancel the counter before choosing another player.'),true
      draft.other=l.owner;draft.take=blank()
    }
    const id=l.owner===p?'give':'take'
    if(draft[id].lot===i){draft[id].lot=null;draft[id].stamp=0}
    else{draft[id].lot=i;draft[id].stamp=l.stamp}
    render();return true
  }
  function choose(k){
    if(!active()||!draft||!eligible(k))return false
    if(draft.counter!==null&&k!==draft.other)return notice('Cancel the counter before choosing another player.'),true
    view=null
    if(k!==draft.other){draft.other=k;draft.take=blank()}
    render();return true
  }
  function action(type,index){
    if(!active()||!draft)return
    if(type==='trade'||type==='tradeView'){
      const list=related()
      const next=list.findIndex(o=>o.id===view)+1
      view=(list.filter(o=>o.to===p).length&&next===0?list.find(o=>o.to===p):list[next%list.length])?.id??null
    }else if(type==='tradeCompose'){view=null;draft=newDraft(draft.other)}
    else if(type==='tradeClear'){draft[index].lot=null;draft[index].stamp=0}
    else if(type==='tradeCounter'){
      const o=related().find(x=>x.id===+index&&x.to===p)
      if(!o)return
      draft={other:o.from,give:{...o.take},take:{...o.give},counter:o.id};view=null
    }else if(type==='tradeSend'){
      if(!canSend())return
      const q=valid(),counter=draft.counter
      send(counter===null?'offer':'counter',{...q,...counter===null?{}:{id:counter}})
      return
    }
    render()
  }
  $('tradeDesk').addEventListener('input',e=>{
    const id=e.target.dataset.cash
    if(!draft||!id)return
    draft[id].cash=e.target.value===''?0:Number(e.target.value)
    preview()
  })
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

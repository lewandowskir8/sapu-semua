import {$,esc} from '../shared/platform.mjs'
import {tiles,groups,owns,rent,rules,set,value,resale,finances,canBuild,publicProperty} from './economy.mjs'
import {quote} from './trades.mjs'
import {rm,button} from './board.mjs'
import {miniature} from './city.mjs'
const line=(name,num)=>'<div class="line"><span>'+name+'</span><b>'+num+'</b></div>'
export function sheet(title,html){
  $('body').innerHTML='<h2>'+title+'</h2>'+html
  if(!$('sheet').open)$('sheet').showModal()
  $('sheet').scrollTop=0
}
export function inspect(s,i,p){
  const t=tiles[i],l=s.lots[i],owner=l?.owner
  const info={START:'Collect '+rm(s.cfg.lap)+' each lap.',Trade:'Open a trading round with other players. Both sides must agree before any property or cash changes hands.',Jail:'Skip '+rules.jailTurns+' turns or pay '+rm(rules.bail)+' bail.', 'Lucky Card':'A random payout or small bill.'}
  if(!l)return sheet(t.name,info[t.name])
  const pub=publicProperty(i),pre=s.active===p&&s.phase==='roll'&&!s.rolled&&!s.players[p].out&&s.winner===null
  const levels=pub?[t.base,t.base*2,t.base*3]:rules.rents.map(m=>Math.round(t.base*m*rules.setBonus))
  sheet(t.name,`<div class="property" id="deed" data-tile="${i}" data-stamp="${l.stamp}">${miniature(i,l.level)}<div><b>${t.group}${pub?'':' · '+['Land','House','Condo','Villa'][l.level]}</b><p>${owner===null?'For sale':esc(s.players[owner].name)+(set(s,owner,i)?' · Full set':'')}</p><small>${t.landmark}</small></div></div>`+
    line('Price',rm(t.price))+line('Current rent',rm(rent(s,i)))+
    (pub?line('1 / 2 / 3 public deeds',levels.map(rm).join(' / ')):line('Build per level',rm(t.build))+line('Full region rent · L0 to L3',levels.map(rm).join(' / ')))+
    '<p>'+groups[t.group].map(k=>tiles[k].name).join(' · ')+'<br>'+(pub?'Rent grows with each public deed.':'Full region required for development.')+'</p>'+
    (owner===p&&!pub?button('upgrade:'+i,l.level===rules.levels?'Villa complete':'Develop '+rm(t.build),'gold',!canBuild(s,p,i)||!pre):'')+
    (owner===p?button('sell:'+i,'Sell for '+rm(resale(s,i)),'',!pre):''))
}
export function assets(s,p){
  const f=finances(s,p)
  sheet(esc(s.players[p].name),'<div id="balance" data-player="'+p+'">'+line('Cash',rm(f.cash))+line('Property',rm(f.land))+line('Buildings',rm(f.buildings))+
    line('Net worth',rm(f.total))+
    '</div><div class="list">'+owns(s,p).map(i=>button('tile:'+i,tiles[i].name+' · '+rm(value(s,i))+(canBuild(s,p,i)?' · Develop':''))).join('')+'</div>')
}
export function results(s,host){
  const w=s.winner
  const stats=s.players.map((a,i)=>{
    const top=Object.entries(a.income).sort((x,y)=>y[1]-x[1])[0]
    return '<details '+(i===w?'open':'')+'><summary>'+esc(a.name)+(a.out?(a.outReason==='afk'?' · AFK kicked':' · Bankrupt'):'')+' · '+rm(finances(s,i).total)+'</summary>'+
      line('Rent in / out',rm(a.earned)+' / '+rm(a.paid))+line('Properties / upgrades',owns(s,i).length+' / '+a.upgrades)+
      line('Top earner',top?tiles[top[0]].name+' '+rm(top[1]):'None')+line('Biggest transaction',rm(a.big))+'</details>'
  })
  sheet('<span class="ll-wordmark win">JUTAWAN!</span>', '<h3>'+esc(s.players[w].name)+' wins!</h3><p>'+(s.reason==='time'?'Highest remaining net worth':'Last player standing')+'</p>'+stats.join('')+
    (host?button('start','Rematch','gold'):'<p>Waiting for host to rematch.</p>')+button('leave','Back to lobby'))
}
function impact(s,o){
  const describe=x=>(x.lot===null?'':tiles[x.lot].name+' L'+s.lots[x.lot].level+' ')+(x.cash?' '+rm(x.cash):'')
  return [[o.from,o.give,o.delta],[o.to,o.take,-o.delta]].map(([p,side,delta])=>{
    const total=finances(s,p).total
    return line(esc(s.players[p].name)+' gives '+describe(side),rm(total)+' → '+rm(total+delta))
  }).join('')
}
export function offers(s,p){
  $('giveCash')?.dispatchEvent(new Event('input',{bubbles:true}))
  $('offers').innerHTML=s.offers.filter(o=>o.to===p||o.from===p).map(o=>
    '<div class="offer">'+impact(s,o)+'<small data-expiry="'+o.until+'"></small><div class="pair">'+
    (o.to===p?button('accept:'+o.id,'Accept','gold')+button('counter:'+o.id,'Counter'):'')+button('reject:'+o.id,o.to===p?'Reject':'Withdraw')+'</div></div>').join('')
}
export function tradeForm(s,p,send,latest,counterId){
  if(s.phase!=='trade'||s.players[p].out)return
  const counter=s.offers.find(o=>o.id===counterId&&o.to===p)
  const eligible=s.players.flatMap((a,k)=>k!==p&&!a.out&&(p===s.active||k===s.active)?[k]:[])
  if(!eligible.length)return
  const side=(title,id)=>'<label>'+title+'<select id="'+id+'"></select></label><label>RM<input type="number" min="0" value="0" id="'+id+'Cash"></label>'
  sheet(counter?'Counter offer':'Trading Round','<div id="offers"></div><label>Trade with<select id="other" '+(counter?'disabled':'')+'>'+eligible.map(k=>'<option value="'+k+'">'+esc(s.players[k].name)+'</option>').join('')+'</select></label>'+
    '<div class="sides">'+side('You give','give')+side('You get','take')+'</div><small>Exchange a deed, cash, or both. Both players must agree. Trades close when the round ends.</small><div id="impact"></div><button class="gold" id="send">'+(counter?'Send counter':'Send offer')+'</button>')
  if(counter)$('other').value=counter.from
  function sideData(id){
    const state=latest(),lot=$(id).value===''?null:+$(id).value
    return {lot,cash:+$(id+'Cash').value,stamp:state.lots[lot]?.stamp}
  }
  function refreshOptions(id,k){
    const state=latest(),el=$(id),prior=el.value
    el.innerHTML='<option value="">No property</option>'+owns(state,k).map(i=>'<option value="'+i+'">'+tiles[i].name+' · '+rm(value(state,i))+'</option>').join('')
    if([...el.options].some(o=>o.value===prior))el.value=prior
  }
  function preview(){
    const state=latest()
    refreshOptions('give',p);refreshOptions('take',+$('other').value)
    const q=quote(state,p,+$('other').value,sideData('give'),sideData('take'))
    const valid=q&&!state.offers.some(o=>o.from===p&&o.to===q.to)&&(!counter||state.offers.some(o=>o.id===counter.id))
    $('impact').innerHTML=valid?impact(state,q):'Choose a valid exchange of similar value.'
    $('send').disabled=!valid
    $('send').onclick=()=>{if(valid)send(counter?'counter':'offer',{...q,...counter?{id:counter.id}:{}})}
  }
  refreshOptions('give',p);refreshOptions('take',+$('other').value)
  if(counter){
    $('give').value=counter.take.lot??'';$('take').value=counter.give.lot??''
    $('giveCash').value=counter.take.cash;$('takeCash').value=counter.give.cash
  }
  $('other').onchange=()=>{ $('take').value='';preview() }
  document.querySelector('.sides').oninput=preview
  offers(s,p);preview()
}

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
  const info={START:'Collect '+rm(s.cfg.lap)+' each lap.',Auction:'Bid on a bank-owned deed. Highest valid bid wins when bidding closes.',Jail:'Skip '+rules.jailTurns+' turns or pay '+rm(rules.bail)+' bail.', 'Lucky Card':'A random payout or small bill.'}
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
    return '<details '+(i===w?'open':'')+'><summary>'+esc(a.name)+(a.out?' · Bankrupt':'')+' · '+rm(finances(s,i).total)+'</summary>'+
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
    (o.to===p?button('accept:'+o.id,'Accept','gold'):'')+button('reject:'+o.id,o.to===p?'Reject':'Withdraw')+'</div></div>').join('')
}
export function tradeForm(s,p,send,latest){
  function options(k){
    return '<option value="">No property</option>'+owns(s,k).map(i=>'<option value="'+i+'">'+tiles[i].name+' · '+rm(value(s,i))+(canBuild(s,p,i)?' · Develop':'')+'</option>').join('')
  }
  const side=(title,id)=>'<label>'+title+'<select id="'+id+'"></select></label><label>RM<input type="number" min="0" value="0" id="'+id+'Cash"></label>'
  sheet('Trade','<div id="offers"></div><label>Trade with<select id="other">'+s.players.map((a,k)=>k===p||a.out?'':'<option value="'+k+'">'+esc(a.name)+'</option>').join('')+'</select></label>'+
    '<div class="sides">'+side('You give','give')+side('You get','take')+'</div><small>One cash top-up. Keep values within '+rules.maxSpread*100+'% of each other. Offers last '+rules.offerMs/1000+'s.</small><div id="impact"></div><button class="gold" id="send">Send offer</button>')
  offers(s,p)
  s=structuredClone(s)
  $('give').innerHTML=options(p)
  const sideData=id=>{
    const lot=$(id).value===''?null:+$(id).value
    return {lot,cash:+$(id+'Cash').value,stamp:s.lots[lot]?.stamp}
  }
  function preview(){
    const state=latest()
    const q=state.active===p&&state.phase==='roll'&&!state.rolled?quote(state,p,+$('other').value,sideData('give'),sideData('take')):null
    $('impact').innerHTML=q?impact(state,q):'Choose a fair exchange.'
    $('send').disabled=!q
    $('send').onclick=()=>q&&send(q)
  }
  $('other').onchange=()=>{$('take').innerHTML=options(+$('other').value);preview()}
  $('other').onchange()
  document.querySelector('.sides').oninput=preview
}


import {$,esc} from '../shared/platform.mjs'
import {tiles,groups,owns,rent,rules,set,value,resale,finances} from './economy.mjs'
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
  const info={START:'Collect '+rm(s.cfg.lap)+' each lap. Trail by '+rm(rules.reliefGap)+' for another '+rm(rules.relief)+'.',
    Bonus:'Collect '+rm(rules.bonus),Tax:'Pay '+rm(rules.tax),Rezeki:'A surprise payout or a free building.',Nasib:'Pay a small bill for expenses or repairs.'}
  if(!l)return sheet(t.name,info[t.name])
  const bonus=groups[t.group].length===2?rules.pairBonus:rules.setBonus
  sheet(t.name,`<div class="property" id="deed" data-tile="${i}" data-stamp="${l.stamp}">${miniature(i,l.level)}<div><b>${t.group} · L${l.level}</b><p>${owner===null?'For sale':esc(s.players[owner].name)+(set(s,owner,i)?' · Full set':'')}</p></div></div>`+
    line('Price',rm(t.price))+line('Build per level',rm(t.build))+
    line('Rent · base to L3',rules.rents.map((_,j)=>rent(s,i,3.5,j)).join(' / '))+
    (t.group==='Utility'?'<small>Average shown. Base rent adds '+rm(rules.utilityPerPip)+' per pip before multipliers.</small>':'')+
    '<p>'+groups[t.group].map(k=>tiles[k].name).join(' · ')+'<br>Full set earns ×'+bonus+' rent.</p>'+
    (owner===p?button('sell:'+i,'Sell for '+rm(resale(s,i)),'',s.active!==p||s.winner!==null||(s.phase==='upgrade'&&s.players[p].pos===i)):''))
}
export function assets(s,p){
  const f=finances(s,p)
  sheet(esc(s.players[p].name),'<div id="balance" data-player="'+p+'">'+line('Cash',rm(f.cash))+line('Property',rm(f.land))+line('Buildings',rm(f.buildings))+
    line('Net worth',rm(f.total))+line('Still needed',rm(Math.max(0,s.cfg.target-f.total)))+
    '</div><div class="list">'+owns(s,p).map(i=>button('tile:'+i,tiles[i].name+' · '+rm(value(s,i)))).join('')+'</div>')
}
export function results(s,host){
  const w=s.winner
  const stats=s.players.map((a,i)=>{
    const top=Object.entries(a.income).sort((x,y)=>y[1]-x[1])[0]
    return '<details '+(i===w?'open':'')+'><summary>'+esc(a.name)+' · '+rm(finances(s,i).total)+'</summary>'+
      line('Rent in / out',rm(a.earned)+' / '+rm(a.paid))+line('Properties / upgrades',owns(s,i).length+' / '+a.upgrades)+
      line('Top earner',top?tiles[top[0]].name+' '+rm(top[1]):'None')+line('Biggest transaction',rm(a.big))+'</details>'
  })
  sheet('<span class="ll-wordmark win">JUTAWAN!</span>', '<h3>'+esc(s.players[w].name)+' wins!</h3>'+stats.join('')+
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
    return '<option value="">No property</option>'+owns(s,k).map(i=>'<option value="'+i+'">'+tiles[i].name+' · '+rm(value(s,i))+'</option>').join('')
  }
  const side=(title,id)=>'<label>'+title+'<select id="'+id+'"></select></label><label>RM<input type="number" min="0" value="0" id="'+id+'Cash"></label>'
  sheet('Trade','<div id="offers"></div><label>Trade with<select id="other">'+s.players.map((a,k)=>k===p?'':'<option value="'+k+'">'+esc(a.name)+'</option>').join('')+'</select></label>'+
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
    const q=quote(state,p,+$('other').value,sideData('give'),sideData('take'))
    $('impact').innerHTML=q?impact(state,q):'Choose a fair exchange.'
    $('send').disabled=!q
    $('send').onclick=()=>q&&send(q)
  }
  $('other').onchange=()=>{$('take').innerHTML=options(+$('other').value);preview()}
  $('other').onchange()
  document.querySelector('.sides').oninput=preview
}

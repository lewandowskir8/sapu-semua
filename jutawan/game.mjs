import {$,esc,store,me} from '../shared/platform.mjs'
import {headerMarkup,bindHeader} from '../shared/components/header.mjs'
import {profileMarkup,bindLobbyProfile,avatarMarkup} from '../shared/components/profile.mjs'
import {installRoomUI,roomEntry,roomHeader,waitingRoom,seatBadge} from '../shared/rooms-ui.mjs'
import {sound} from '../shared/audio.mjs?v=2027010102'
import {rules,settings} from './economy.mjs'
import {intent} from './engine.mjs'
import {pickPiece} from './pieces.mjs'
import {codeOf,session,saved} from './rooms.mjs'
import {button,rm,initBoard,paint,reset} from './board.mjs'
import {sheet,inspect,assets,tradeForm,offers,results} from './sheets.mjs'

let ctx,s,p,timeout,offset=0,lastMatch=0,finished=false
function notice(msg){
  clearTimeout(timeout)
  $('toast').textContent=msg
  $('toast').hidden=false
  timeout=setTimeout(()=>$('toast').hidden=true,3300)
}
function screen(name){
  for(const k of ['setup','lobby','game'])$(k).hidden=k!==name
  if(name==='game'&&!document.body.classList.contains('playing'))window.scrollTo(0,0)
  document.body.classList.toggle('playing',name==='game')
}
function draw(state){
  ctx=state
  const {data,id,host,code,time}=ctx
  offset=time-Date.now()
  s=data.game
  if(!s){
    screen('lobby')
    const n=data.roster.length+data.bots
    $('lobby').innerHTML=roomHeader('jutawan',code,n,host).replace(n+' / 4 players',n+' / '+data.seats+' players')+
      '<div class="ll-panel"><h2>'+data.cfg.mode+' · '+data.cfg.minutes+' min'+'</h2>'+
      data.roster.map(a=>'<div class="seat">'+avatarMarkup(a.ava)+esc(a.name)+seatBadge(a.id==='host'?'host':data.away?.includes(a.id)?'away':'joined')+'</div>').join('')+
      '<div class="line">Bots <b>'+data.bots+'</b></div>'+
      (host?'<div class="pair">'+button('less','Remove bot','',!data.bots)+button('more','Add bot','',n>=data.seats)+'</div>'+button('start','Start match','gold',n<2):'')+button('leave','Leave room')+'</div>'
    return
  }
  if(s.match!==lastMatch){
    $('sheet').close()
    lastMatch=s.match
    finished=false
  }
  screen('game')
  p=s.players.findIndex(a=>a.id===id)
  paint(s,p,time,data.away)
  if($('sheet').open&&$('offers'))offers(s,p)
  if($('sheet').open&&$('balance'))assets(s,+$('balance').dataset.player)
  if($('sheet').open&&$('deed'))inspect(s,+$('deed').dataset.tile,p)
  if(s.winner!==null&&!finished){
    finished=true
    results(s,host)
    sound.cue('win')
  }
}
const net=session(draw,notice)
$('nav').innerHTML=headerMarkup('../')
document.querySelector('.ll-header-tools').insertAdjacentHTML('afterbegin','<span id="chat"></span>')
bindHeader(document.querySelector('header'),sound)
$('profile').innerHTML=profileMarkup('name')
const profile=bindLobbyProfile($('profile'),{profile:me,save:()=>store.set('me',me)})
pickPiece($('profile'),me)
initBoard()
const code=codeOf(new URLSearchParams(location.search).get('room'))
$('entry').innerHTML=roomEntry('jutawan','code','<button id="host">Host a room</button>','<button id="join">Join room</button>',code)
installRoomUI(codeOf)
$('resume').hidden=!saved()
$('mode').innerHTML=Object.entries(rules.modes).map(([k,v])=>'<option value="'+k+'">'+k+' · '+v.minutes+' min'+'</option>').join('')

function change(){
  $('solo').textContent=$('mode').value==='Quick'?'Quick Play':'Play solo'
  $('soloHint').textContent='You vs '+(+$('seats').value-1)+' bot'+($('seats').value==='2'?'':'s')+' · '+settings($('mode').value).minutes+' min max'
}
$('seats').onchange=$('mode').onchange=change
change()
async function open(kind){
  const resume=kind==='resume'?saved():null
  if(resume)kind=resume.id==='host'?'host':'join'
  const room=resume?.code||(kind==='join'?codeOf($('code').value):'')
  if(!room&&kind==='join')return notice('Enter a four-letter code.')
  try{
    profile.commitName()
    const seats=+$('seats').value
    const cfg=resume||kind==='join'?null:settings($('mode').value)
    if(kind!=='solo'){
      screen('lobby')
      $('lobby').innerHTML=waitingRoom('jutawan',room,button('leave','Cancel'),kind==='host')
    }
    await net.connect(kind,me,{cfg,seats,bots:kind==='solo'?seats-1:0},room,resume)
  }catch(e){notice(e.message);screen('setup')}
}
for(const k of ['host','join','solo','resume'])$(k).onclick=()=>open(k)
$('close').onclick=()=>$('sheet').close()
function send(type,extra){
  if(type!=='upgrade')$('sheet').close()
  net.act(intent(s,type,extra))
}
function leave(){
  net.leave()
  reset()
  lastMatch=0
  s=ctx=null
  $('sheet').close()
  $('resume').hidden=!saved()
  screen('setup')
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-do]')?.dataset.do
  if(!action)return
  const [type,index]=action.split(':'),i=Number(index)
  sound.cue('click')
  switch(type){
    case 'start':net.begin();break
    case 'leave':leave();break
    case 'more':net.addBot();break
    case 'less':net.removeBot();break
    case 'help':sheet('How to play',`<p>Buy Malaysian properties and collect rent. Roll a 6 for another roll.</p>
    <p>Own every city in a region to develop it. Tap your deeds before rolling, and build as often as you can afford. Public properties earn more rent as you collect them.</p>
    <p>Visit Auction to bid on an unsold deed. Swap properties with friends before rolling. Short on rent? The bank sells your deeds for 80% of invested value. If you cannot pay, you are eliminated.</p>
    <p>Jail skips two turns unless you pay bail. Last player standing wins, or highest net worth when time runs out.</p>`);break
    case 'menu':sheet('Match · '+(ctx.code||'Solo'),button('help','How to play')+button('log','Transactions')+button('leave',ctx.host&&!ctx.solo?'End room for everyone':'Leave match'));break
    case 'result':results(s,ctx.host);break
    case 'log':sheet('Transactions',s.log.map(x=>'<p>'+esc(x)+'</p>').join(''));break
    case 'inspect':inspect(s,s.players[s.active].pos,p);break
    case 'tile':inspect(s,i,p);break
    case 'mine':assets(s,p);break
    case 'money':assets(s,i);break
    case 'upgrade':case 'sell':send(type,{lot:i,stamp:+$('deed').dataset.stamp});break
    case 'trade':if(s.winner===null&&!s.players[p].out)tradeForm(s,p,q=>send('offer',q),()=>s);else results(s,ctx.host);break
    case 'accept':case 'reject':send(type,{id:i});break
    case 'bid':send(type,{amount:s.auction.high===null?s.auction.bid:s.auction.bid+rules.bidStep});break
    default:send(type)
  }
})
setInterval(()=>document.querySelectorAll('[data-expiry]').forEach(el=>{
  el.textContent=Math.max(0,Math.ceil((el.dataset.expiry-Date.now()-offset)/1000))+'s left'
}),250)


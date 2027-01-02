import {parse,day,grade,rank,life,bot,select,accept,view} from './core.mjs?v=2026122606'
const {roomsUI,sound,timers,roomChat,relay,wait,roomCode,hostRoom,build,roomBuild:currentRoomBuild=build,esc:e,ava,me,profileMarkup,bindLobbyProfile,saveProfile}=window.hargaHub
// New catalogue IDs require matched catalogue generations for a multiplayer room.
const legacyRoomBuild=2026122606;
let roomBuild=currentRoomBuild;
const compatibleResume=b=>b===currentRoomBuild||b===legacyRoomBuild;
const catalogueResponse=await fetch('harga/products.json?v='+build)
if(!catalogueResponse.ok)throw new Error('Price catalogue unavailable')
const {products:pool}=await catalogueResponse.json()
const displayName=s=>s.replace(/\s*[\u2013\u2014]\s*/g,' - ').replace(/\bUSB - C\b/g,'USB-C')
const products=new Map(pool.map(p=>[p.id,p])),legacyPool=pool.filter(p=>!p.id.startsWith('item-')),categories=[...new Set(pool.filter(p=>!p.retired).map(p=>p.category))]
const root=document.querySelector('#desk')
root.className='hb'
const here=roomsUI.presence()
const $=id=>root.querySelector('#hb'+id),uid=()=>crypto.randomUUID().replaceAll('-','')
const read=(key,d=null)=>{try{return JSON.parse(localStorage.getItem('harga.'+key))??d}catch{return d}}
const save=(key,v)=>{try{localStorage.setItem('harga.'+key,JSON.stringify(v));return true}catch{return false}}
const rm=n=>n==null?'N/A':'RM'+(n/100).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2})
const button=(a,t,c='')=>'<button data-action="'+a+'" class="'+c+'">'+t+'</button>'
const invite=roomCode(new URLSearchParams(location.search).get('room'),'harga')
const modes=['Quick Play','Multiplayer','Survival','Bot Match','Daily Challenge']
let id=read('id')||uid(),name=me.name||read('name')||'Guest '+Math.floor(Math.random()*999)
save('id',id)
let chat
let checking=false,s,link,host=false,code='',raw='',pending=null,last=0,offset=0,lastKey='',warning='',settings=read('settings',{}),online={},session=0,joinDeadline=0,opening=null
const mine=()=>s?.players.find(p=>p.id===id)
const player=(id,name)=>({id,name,total:0,exact:0,error:0,closest:0})
const now=()=>Date.now()+offset
const key=()=>s.match+'-'+s.num
const share=async text=>{try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);alert('Copied!')}}catch(err){if(err.name!=='AbortError')prompt('Copy this',text)}}
const address=()=>location.origin+location.pathname+'?game=harga'
const historyKey='history'
function remember(pid){
 let h=read(historyKey,[]).filter(x=>x!==pid)
 save(historyKey,[...h,pid])
}
function persist(){
 if(!s)return
 if(host)save('resume',{code,build:roomBuild,s})
 else if(mine())save('resume',{code,build:roomBuild,guest:true})
}
function leave(){
 chat?.destroy();chat=null
 releasePhoto()
 session++;opening?.close();opening=null;joinDeadline=0;link?.close();link=null;code='';s=null;lastKey='';offset=0;pending=null;warning='';host=false
 roomBuild=currentRoomBuild;save('resume',null);history.replaceState(null,'',address());menu()
}
const roomPool=()=>roomBuild===legacyRoomBuild?legacyPool:pool;
const themes={
 geng:['Gen Z mix',['School','Gaming','Cinema','Snacks','Phones','Drinks','Electronics']],
 tech:['Tech & gaming',['Gaming','Phones','Electronics','PC Components']],
 sports:['Sports & running',['Running Shoes','Sportswear','Football','Basketball','Racket Sports','Golf','Sports Accessories','Fitness & Training','Swimming']],
 cars:['Cars',['Cars']],
 school:['School bag',['School']],
 cinema:['Movie passes',['Cinema']]
}
function bindProfile(){
 bindLobbyProfile(root,{profile:me,save:saveProfile,initialName:name,error:message=>{if($('warn'))$('warn').textContent=message}})
 const field=$('name');field.addEventListener('input',()=>{name=field.value})
}
function commitProfile(){
 const field=$('name');if(field)name=field.value.trim().slice(0,18)||name.trim().slice(0,18)||'Guest'
 if(name){me.name=name;saveProfile();save('name',name)}
}
function menu(){
 let saved=read('resume'),daily=read('daily')
 root.innerHTML='<h1 class="ll-game-title ll-wordmark">HARGA BERAPA?</h1><p class="tag ll-entry-tag">Selalu beli, tapi tahu harga ke?</p><div class="ll-lobby"><section class="ll-panel">'+profileMarkup('hbname',18)+'</section>'+
 (compatibleResume(saved?.build)?button('resume','Resume '+(saved.code||modes[saved.s.mode]),'lime'):'')+
 '<div class="ll-lobby-grid"><section class="ll-panel"><h2>Play solo</h2>'+button('quick','Quick Play · 10 items','yellow')+
 '<div class="pair">'+button('bots','Bot Match')+button('life','Survival<br><small>3 lives · Within 20%</small>')+button('daily','Daily Challenge')+'</div>'+
 '<details class="ll-settings"><summary>Quick themes · solo</summary><div class="pair">'+Object.entries(themes).map(([k,[label]])=>button(k,label,'plain')).join('')+'</div></details>'+button('custom','Custom solo','plain')+'</section>'+
 '<section class="ll-panel"><h2>Play with friends</h2>'+roomsUI.roomEntry('harga','hbcode',button('host','Host a room'),button('join','Join room'),invite)+'</section></div>'+
 '<section class="ll-panel"><details class="ll-settings"><summary>How to play</summary>Guess the regular RM price, not the sale price. Exact = 1,000 points. The closer you are, the more you score. The closest players get 100 bonus points each in group games. In Survival, stay within 20% or lose a life. Exact restores one.</details><small>Local records · Best '+read('best0',0)+' pts · Survival streak '+read('streak',0)+'<br>Daily · '+day()+' MY · '+(daily?.date===day()?'Attempt used':'5 items')+'</small></section><small id="hbwarn" class="ll-status" role="status"></small></div>'
 bindProfile()
}
function multi(message='',prefill=invite||''){
 root.innerHTML='<h1 class="ll-game-title ll-wordmark">HARGA BERAPA?</h1><div class="ll-lobby"><section class="ll-panel">'+profileMarkup('hbname',18)+'</section><section class="ll-panel"><h2>Play with friends</h2>'+
 roomsUI.roomEntry('harga','hbcode',button('host','Host a room'),button('join','Join room'),prefill)+'<small id="hbwarn" class="ll-status" role="status">'+e(message)+'</small>'+button('back','Back','plain')+'</section></div>'
 bindProfile()
}

function init(mode){
 commitProfile();host=true
 s={mode,phase:'lobby',players:[{...player(id,name),ava:me.ava}],match:uid(),num:0,rev:0,opts:{count:10,time:mode===1?30:20,bots:2,skill:1,...settings}}
}
const field=(label,k,values,labels=values)=>'<label>'+label+'<select id="hb'+k+'">'+values.map((v,i)=>'<option value="'+v+'" '+(v===(s.opts[k]??'')?'selected':'')+'>'+labels[i]+'</option>').join('')+'</select></label>'
function lobby(){
 let o=s.opts
 root.innerHTML='<section><h2>'+(code?'Room lobby':modes[s.mode])+'</h2>'+(code?roomsUI.roomHeader('harga',code,s.players.length,host)+'<div id="hbpeople" class="ll-room-roster"></div>':'')+
 (host?'<details class="ll-settings" open><summary>Game settings</summary><div class="pair">'+field('count','count',[5,10,15,20,30])+field('Seconds','time',timers.timerChoices([10,20]),timers.timerChoices([10,20]).map(n=>n||'Unlimited'))+
 field('Difficulty','level',['','Easy','Medium','Hard'],['Mixed','Easy','Medium','Hard'])+
 field('Price','range',['',0,1,2,3,4],['All prices','Under RM10','RM10 to 49.99','RM50 to 199.99','RM200 to 999.99','RM1,000+'])+
 (s.mode===3?field('Bots','bots',[1,2,3,4,5,6,7])+field('Bot skill','skill',[0,1,2],['Easy','Normal','Hard']):'')+
 '</div><details><summary>Categories</summary><div class="pair"><label><input type="checkbox" id="hball" '+(!o.categories?'checked':'')+'>All</label>'+
 categories.map(c=>'<label><input type="checkbox" name="hbcat" value="'+c+'" '+(!o.categories||o.categories.includes(c)?'checked':'')+'>'+c+'</label>').join('')+'</div></details></details>'+
 button('start','Start game','lime'):'')+'<small id="hbwarn"></small>'+button('exit','Leave room','plain')+'</section>'
 if(host)root.querySelectorAll('[name=hbcat]').forEach(x=>x.onchange=()=>{$('all').checked=!root.querySelector('[name=hbcat]:not(:checked)')})
 if(host)$('all').onchange=()=>root.querySelectorAll('[name=hbcat]').forEach(x=>x.checked=$('all').checked)
 people()
}
function people(){
 if($('people')){
  const panel=root.querySelector('.ll-room');
  if(panel){panel.querySelector('.ll-room-count').textContent=s.players.length+' / 12 players';panel.querySelector('.ll-room-status').textContent=roomsUI.lobbyStatus('harga',s.players.length,host)}
  if(panel)chat?.mount(panel.querySelector('.ll-room-chat'))
  $('people').innerHTML=s.players.map((p,i)=>'<div class="ll-room-person"><span class="face">'+ava(p.ava)+'</span><b>'+e(p.name)+'</b>'+roomsUI.seatBadge(i===0?'host':'joined',i===0?'Host':p.id===id?'You':'Joined')+'</div>').join('');
 }
}
function configure(){
 let cats=[...root.querySelectorAll('[name=hbcat]:checked')].map(x=>x.value)
 let val=k=>$(k)?.value
 settings=s.opts={count:+val('count'),time:+val('time'),level:val('level'),range:val('range')===''?null:+val('range'),categories:cats.length===categories.length?null:cats,bots:+val('bots')||2,skill:+(val('skill')??1)}
 save('settings',settings);start()
}
function start(){
 let o=s.opts,mode=s.mode,d=day()
 if(mode===2||mode===4)o=s.opts={count:mode===4?5:roomPool().length,time:20}
 let deck=select(roomPool(),o,mode===4?[]:read(historyKey,[]),mode===4?d:'')
 if(!deck.length||(deck.length<o.count&&mode!==2)){
  lobby()
  $('warn').textContent='Only '+deck.length+' available. Widen your filters.'
  return
 }
 if(mode===1){
 if(!link){$('warn').textContent='Connect to the room first.';return}
 s.players=s.players.filter(p=>p.id===id||Date.now()-online[p.id]<18000)
 people()
 if(s.players.length<2)return $('warn').textContent='Waiting for another player.'
 }
 if(mode===4){
 if(read('daily')?.date===d)return dailyResult()
 if(!save('daily',{date:d}))return alert('Enable browser storage to play daily.')
 }
 if(mode===3)s.players=[mine(),...['Aina','Muthu','Mei','Din','Devi','Lim','Zara'].slice(0,o.bots).map((n,i)=>player('bot'+i,n))]
 Object.assign(s,{match:uid(),deck,num:0,players:s.players.map(p=>({...player(p.id,p.name),ava:p.ava})),lives:3,run:0,peak:0,date:d,stats:{}})
 next()
}
function next(){
 if(s.num&&((s.mode===2&&!s.lives)||(s.mode!==2&&s.num>=s.deck.length))){
 s.phase='end';return sync()
 }
 if(s.num===s.deck.length)s.deck.push(...select(roomPool(),s.opts,read(historyKey,[])))
 s.current=s.deck[s.num++];s.phase='play';s.rows=null;s.until=timers.deadlineAfter(s.opts.time)
 for(let p of s.players){
 delete p.guess
 if(s.mode===3&&p.id!==id)p.at=Date.now()+1200+Math.random()*Math.min(7200,(s.opts.time||10)*700)
 }
 sync()
}
function reveal(){
 if(!host||s.phase!=='play')return
 let a=products.get(s.current).sen
 s.rows=grade(s.players,a)
 for(let r of s.rows){
 let p=s.players.find(x=>x.id===r.id)
 p.total+=r.score;p.error+=r.error;p.exact+=+(r.diff===0);p.closest+=+!!r.closest
 if(s.mode===2){
 s.lives=life(s.lives,r);s.run=r.score>=550?s.run+1:0;s.peak=Math.max(s.peak,s.run)
 save('streak',Math.max(s.peak,read('streak',0)))
 }
 if(r.diff!=null){
 let st=s.stats[r.id]??={},item={pid:s.current,delta:r.guess-a,error:r.error}
 if(!st.best||item.error<st.best.error)st.best=item
 if(!st.worst||item.error>st.worst.error)st.worst=item
 if(item.delta>(st.over?.delta||0))st.over=item
 if(item.delta<(st.under?.delta||0))st.under=item
 }
 }
 s.phase='reveal';sync()
}
function sync(){
 s.rev++;persist();draw()
 if(link)for(let p of s.players)if(p.id!==id)send(p.id)
}
function send(to){
 link?.send(to,{build:roomBuild,state:view(s,to),clock:Date.now()})
}
function message(from,m){
 if(!m||typeof m!=='object'||chat?.receive(from,m))return
 if(host){
 if(!/^[a-f0-9]{32}$/.test(from)||from===id)return
 const reject=error=>link.send(from,{error})
 if(m.build!==roomBuild)return reject('Version mismatch. Refresh before joining.')
 let p=s.players.find(x=>x.id===from)
 if(!p){
 if(m.type!=='hello')return
 if(s.phase!=='lobby'||s.players.length>=12)return reject('Room full or match in progress.')
 if(typeof m.name!=='string'||!m.name.trim())return
 s.players.push({...player(from,m.name.trim().slice(0,18)),ava:Number.isInteger(m.ava)?m.ava:4})
 chat.receive(from,m);online[from]=Date.now();here.seen(from);return sync()
 }
 online[from]=Date.now();here.seen(from)
 if(m.type==='leave'){
  delete online[from]
  if(s.phase==='lobby'){s.players=s.players.filter(x=>x.id!==from);sync()}
  return
 }
 if(m.type==='guess'&&accept(s,from,m,Date.now()))return check()
 if(m.rev!==s.rev)send(from)
 else link.send(from,{build:roomBuild,clock:Date.now()})
 }else if(from==='host'){
 last=Date.now()
 if(m.error){if(!s)return joinFailed(m.error);warning=m.error;return}
 if(m.build!==roomBuild){const message='Version mismatch. Rejoin with the latest build.';if(!s)return joinFailed(message);warning=message;return}
 offset=m.clock-last;warning=''
 if(m.state&&(!s||m.state.rev>=s.rev))displayClock.sample(code+':'+m.state.match+':'+m.state.num,m.state.until,m.clock,last)
 if(m.state&&(!s||m.state.rev>s.rev)){
 joinDeadline=0;s=m.state;persist();draw();chat.mount(root.querySelector('.ll-room-chat')||document.querySelector('#lepak nav .ll-header-chat'))
 }
 }
}
function hello(){
 link?.send('host',pending||{type:'hello',name,ava:me.ava,chatSince:chat?.cursor(),build:roomBuild,rev:s?.rev})
}
function joinFailed(message){
 const attemptedCode=code
 leave()
 multi(message,attemptedCode)
}
async function connect(create=false){
 chat?.destroy();chat=null
 const token=++session
 opening?.close()
 opening=null
 joinDeadline=0
 link?.close()
 link=null
 last=Date.now()
 warning=''
 if($('warn'))$('warn').textContent=create?'Checking room code…':''
 if(!create)history.replaceState(null,'',address()+'&room='+code)
 if(!host&&!s)root.innerHTML='<section>'+roomsUI.waitingRoom('harga',code,button('cancel','Cancel'))+'<small id="hbwarn"></small></section>'
 let pipe
 try{
  const receive=(from,packet)=>{
   if(token===session&&pipe&&link===pipe)message(from,packet)
  }
  pipe=host?await hostRoom('harga-','host',receive,code):await relay('harga-'+code,id,receive)
  if(token!==session)return pipe.close()
  if(create){
   code=pipe.code
   history.replaceState(null,'',address()+'&room='+code)
   init(1);sync()
  }
  opening=pipe
  await wait(pipe.ready,roomsUI.ROOM_TIMES.connect,'Relay unavailable. Check connection and try again.')
  if(token!==session)return pipe.close()
  opening=null
  link=pipe
  chat=roomChat({game:'harga',code,host,self:id,players:()=>s.players,link,resume:!create})
  if(s)chat.mount(root.querySelector('.ll-room-chat')||document.querySelector('#lepak nav .ll-header-chat'))
  if($('warn'))$('warn').textContent=''
  if(!host){
   if(!s)joinDeadline=Date.now()+roomsUI.ROOM_TIMES.join
   hello()
  }
 }catch(error){
  pipe?.close()
  if(token!==session)return
  opening=null
  link=null
  if(create){host=false;return multi(error.message)}
  if(!host&&!s)return joinFailed(error.message)
  warning=error.message
  if($('warn')&&!root.querySelector('[data-action=retry]')){
   $('warn').insertAdjacentHTML('afterend',button('retry','Retry connection','plain'))
  }
 }
}
function check(){
 if(s.players.every(p=>p.guess!=null))reveal()
 else sync()
}
function submit(){
 let value=parse(raw)
 if(!value||mine().guess!=null||pending||s.phase!=='play')return
 let msg={type:'guess',build:roomBuild,match:s.match,num:s.num,value}
 if(host){if(accept(s,id,msg,Date.now()))check()}
 else{pending=msg;hello();draw()}
}

function keypad(k){
 if(!$('amount')||pending||mine()?.guess!=null)return
 if(k==='Enter')return submit()
 if(k==='Clear')raw=''
 else if(k==='Backspace')raw=raw.slice(0,-1)
 else if(k==='.'&&!raw.includes('.'))raw=(raw||'0')+'.'
 else if(/^\d$/.test(k)&&/^\d{1,9}(\.\d{0,2})?$/.test(raw+k))raw=(raw==='0'?'':raw)+k
 let [a,b]=raw.split('.')
 $('amount').textContent='RM '+Number(a).toLocaleString('en-MY')+(b===undefined?'':'.'+b)
 $('submit').disabled=!parse(raw)
}
function accuracy(r){
 // Round to the same precision shown to players, but reserve 100% for an exact guess.
 return r.diff===0?100:Math.min(99.99,Number(Math.max(0,100-r.error).toFixed(2)))
}
function reaction(r){
 if(r.diff===null)return 'Aiyo, time’s up!'
 const acc=accuracy(r)
 let list
 if(r.diff===0)list=['Eh, you got the receipt ah?','Spot on lah!','Cashier also impressed!','Wah, exactly right!']
 else if(acc>=99)list=['Wah, almost perfect!','So close weh!','Just a tiny bit off lah!','Almost got it spot on!']
 else if(acc>=95)list=['Wah, super close!','You really know your prices lah!','Power lah, good guess!','Almost perfect already!']
 else if(acc>=80)list=['Not bad lah!','Pretty close weh!','Solid guess, not gonna lie.','Okay lah, you know your stuff!']
 else if(acc>=60)list=['Getting warmer lah!','Not too far off!','Can do better, but okay lah.','You’re getting the hang of it!']
 else if(acc>=40)list=['Hmm, a bit off lah.','Try again, can one!','Still got chance weh!','Next one might be your comeback!']
 else if(acc>=20)list=['Quite far off lah, try again!','Aiyo, maybe next round!','Never mind, still can catch up!','Wrong side of the price range lah!']
 else list=r.guess>products.get(s.current).sen?['Bro, airport price ah?','Wah, atas price!','You buying the whole shop ah?','VIP customer price is it?']:['Bro, what year are you living in?','Where you buy so cheap ah?','Wholesale price is it?','Wah, even RM2 shop jealous!']
 return list[(s.num-1)%list.length]
}
const portrait=p=>{const index=s.players.findIndex(x=>x.id===p.id),a=s.players[index]?.ava;return '<span class="face">'+ava(Number.isInteger(a)&&a>=4&&a<=9?a:Math.max(0,index)%4)+'</span>'}
const avatar=p=>portrait(p)+e(p.name)
// Content-addressed packs contain concatenated WebPs. Pages may return
// either the requested byte range or the entire file.
const photoCache=new Map()
async function fetchPhoto(p){
 if(!p.image.endsWith('.bin')){
  const response=await fetch('harga/'+p.image)
  if(!response.ok)throw new Error('Image unavailable')
  return response.blob()
 }
 const start=p.imageOffset, end=start+p.imageLength
 const r=await fetch('harga/'+p.image,{headers:{Range:'bytes='+start+'-'+(end-1)}})
 if(!r.ok)throw Error('Image unavailable')
 const data=await r.blob()
 const blob=r.status===206?data.slice(0,p.imageLength,'image/webp'):data.slice(start,end,'image/webp')
 if(blob.size!==p.imageLength)throw Error('Incomplete photo')
 return blob
}
function photo(p){
 if(!photoCache.has(p.id)){
  if(photoCache.size>=5)photoCache.delete(photoCache.keys().next().value)
  photoCache.set(p.id,fetchPhoto(p).catch(()=>{photoCache.delete(p.id);return null}))
 }
 return photoCache.get(p.id)
}
let shownURL
function releasePhoto(){
 if(shownURL)URL.revokeObjectURL(shownURL)
 shownURL=null
}
async function displayPhoto(img,p){
 const blob=await photo(p)
 if(!img.isConnected)return
 if(!blob)return img.remove()
 releasePhoto()
 img.onerror=()=>img.remove()
 img.onload=()=>img.classList.add('ready')
 img.src=shownURL=URL.createObjectURL(blob)
}
function draw(){
 const k=s.match+s.phase+s.num
 if(k===lastKey&&s.phase==='lobby')return people()
 if(k!==lastKey){
 if(lastKey){
  if(s.phase==='play')sound.cue('turn');
  if(s.phase==='reveal'){const r=s.rows.find(x=>x.id===id);sound.cue(r&&accuracy(r)>=80?'correct':'incorrect')}
  if(s.phase==='end'){const sorted=[...s.players].sort(rank);sound.cue(sorted.length===1?'complete':!rank(mine(),sorted[0])?'win':'lose')}
 }
 releasePhoto()
 raw='';pending=null;lastKey=k;window.scrollTo(0,0)
 if(s.phase==='play'||s.phase==='reveal'){
 remember(s.current)
 let upcoming=products.get(s.deck?.[s.num])
 if(upcoming?.image&&s.phase==='reveal')photo(upcoming)
 }
 }
 if(s.phase==='lobby')return lobby()
 if(code)chat?.mount(document.querySelector('#lepak nav .ll-header-chat'))
 if(s.phase==='end')return end()
 let p=products.get(s.current),own=mine(),playing=s.phase==='play',locked=own.guess??pending?.value
 if(own.guess!=null)pending=null
 let body='<div class="line"><b>'+(s.mode===2?'♥ '+s.lives+' · Streak '+s.run:'Item '+s.num+' / '+s.opts.count)+'</b><b>'+own.total+' pts</b><b class="badge ll-timer" id="hbclock"></b></div>'+
 '<article><small>'+e(p.category)+(p.illustration?' · Illustration':'')+'</small>'+(p.image?'<img loading="lazy" decoding="async" alt="">':'')+
 '<h2>'+e(displayName(p.name))+'</h2><small>'+e(p.retailer)+' · '+e(p.region)+' · '+e(p.type)+'</small></article>'
 if(playing){
 body+=locked!=null?'<h2>'+rm(locked)+'</h2>'+(pending?'Sending…':'Locked in')+' · '+s.players.filter(x=>host?x.guess!=null:x.answered).length+'/'+s.players.length+' answered'+
 (host&&code&&!s.until?button('finish','Close round for offline players','plain'):''):
 '<output id="hbamount">RM 0</output><div class="pad">'+['1','2','3','4','5','6','7','8','9','.','0','Backspace'].map(v=>'<button data-digit="'+v+'">'+(v==='Backspace'?'⌫':v)+'</button>').join('')+
 '</div><div class="submitrow">'+button('clear','Clear','plain')+'<button id="hbsubmit" class="yellow" data-action="submit">Lock in</button></div>'
 }else{
 let r=s.rows.find(x=>x.id===id)
 body+='<small>ACTUAL PRICE</small><h2 class="price">'+rm(p.sen)+'</h2><h3>'+reaction(r)+'</h3><div>Your guess '+rm(r.guess)+' · Off by '+rm(r.diff)+'<br>Accuracy '+accuracy(r).toFixed(2)+'% · +'+r.score+' pts</div>'+
 s.rows.map(x=>'<div class="line rowHB"><span>'+avatar(x)+(x.closest?' ★':'')+'</span><span>'+rm(x.guess)+'<small>Off '+rm(x.diff)+'</small></span><b>+'+x.score+'</b></div>').join('')+
 '<small>★ Closest · <a target="_blank" rel="noopener" href="'+e(p.url)+'">Source · '+p.verified+'</a> · <a target="_blank" rel="noopener" href="https://github.com/lewandowskir8/sapu-semua/issues/new?title='+encodeURIComponent('Price check '+p.id+' '+p.name)+'">Report price</a></small>'+
 (host?button('next',(s.mode===2?!s.lives:s.num===s.opts.count)?'See results':'Next item','yellow'):'Waiting for host…')
 }
 root.innerHTML='<section>'+body+'<small id="hbwarn"></small>'+button('exit','Leave room','plain')+'</section>'
 let img=root.querySelector('article img');if(img)displayPhoto(img,p)
 keypad('');tickClock()
}
function results(){
 return 'Harga Berapa? · '+(s.mode===4?s.date:modes[s.mode])+' · '+mine().total+' pts · '+mine().exact+'/'+s.num+' exact · '+address()
}
function dailyResult(){
 let d=read('daily')
 root.innerHTML='<section><h2>Daily Challenge</h2>'+(d.result?e(d.result.split(' · http')[0])+button('share','Share result'):'Attempt used. Resume from the menu if available.')+button('back','Back','plain')+'</section>'
}
function finale(sorted,winners){
 const solo=sorted.length===1,win=winners.includes(mine()),gap=sorted[0].total-mine().total
 const place=1+sorted.filter(p=>rank(p,mine())<0).length
 const message=solo?(mine().exact?'Ngam ngam!':'Shopping done!'):win?(winners.length>1?'Seri lah!':'You win!'):
  gap===0?'Same points lah! Lost on the tiebreak.':gap<=300?'Aduh, only '+gap+' pts behind!':place===sorted.length?'Alamak, kena belanja teh tarik!':'Try again, boleh win!'
 const crown='<svg class="hbCrown" viewBox="0 0 100 66" aria-hidden="true"><g stroke="#241536" stroke-width="4" stroke-linejoin="round" fill="#ffcf32"><path d="M17 56 7 17 32 32 50 7 68 32 93 17 83 56Z"/><rect x="15" y="47" width="70" height="13" rx="6" fill="#ff952f"/><circle cx="8" cy="17" r="5"/><circle cx="92" cy="17" r="5"/><circle cx="50" cy="8" r="6"/><path fill="#ff4d72" d="m50 22 9 10-9 10-9-10Z"/></g></svg>'
 const bits=Array.from({length:32},(_,i)=>'<i style="left:'+((i*37)%100)+'%;--fall:'+(1.3+i%7*.16)+'s;--delay:'+((i%9)*.09)+'s;background:'+['#ffda45','#ff5578','#6ffbd3','#fff'][i%4]+'"></i>').join('')
 const heads=winners.map(p=>'<div class="hbChamp"><div>'+crown+portrait(p)+'</div><strong>'+e(p.name)+'</strong></div>').join('')
 return '<div class="hbFinal"><div class="hbBits" aria-hidden="true">'+bits+'</div><h2>'+(solo?'Shopping done!':winners.length>1?'Raja Harga · Seri!':'Raja Harga!')+'</h2><div class="hbChamps">'+heads+'</div><strong class="hbPoints">'+sorted[0].total.toLocaleString('en-MY')+' pts</strong></div>'+
 '<div class="hbReaction '+(win?'happy':'oops')+'">'+(solo?'':avatar(mine())+' · #'+place+'<br>')+message+'</div>'
}
function end(){
 let sorted=[...s.players].sort(rank),bestKey='best'+s.mode,best=Math.max(mine().total,read(bestKey,0)),stats=s.stats[id]||{}
 save(bestKey,best)
 if(s.mode===4&&read('daily')?.date===s.date)save('daily',{date:s.date,result:results()})
 let winners=sorted.filter(p=>!rank(p,sorted[0]))
 function award(p){
 let t=s.stats[p.id]
 return p.exact?'Otak Cashier':p.error/s.num<=5?'Menteri Kewangan':winners.includes(p)&&sorted.length>1?'Raja Harga':p.error/s.num<=10?'Almost Ngam':p.error/s.num<=20?'Kaki Shopping':!p.total?'Main Hentam':(t?.over?.delta||0)>Math.abs(t?.under?.delta||0)?'Harga Kayangan':'Kaki Bargain'
 }
 root.innerHTML='<section>'+finale(sorted,winners)+
 sorted.map(p=>'<div class="rowHB ll-result-row"><div class="line"><b>#'+(1+sorted.filter(x=>rank(x,p)<0).length)+' · '+avatar(p)+'</b>'+p.total+' pts</div><small>'+award(p)+' · '+p.exact+' exact · '+p.closest+' closest · '+(p.error/s.num).toFixed(2)+'% avg error</small></div>').join('')+
 '<b>Local best · '+best+' pts'+(s.mode===2?' · Best streak '+read('streak',0):'')+'</b>'+
 Object.entries({best:'Best guess',worst:'Worst guess',over:'Biggest overestimate',under:'Biggest underestimate'}).map(([k,label])=>{
 let x=stats[k]
 return '<small>'+label+' · '+(x?e(displayName(products.get(x.pid).name))+' '+(x.delta<0?'−':'+')+rm(Math.abs(x.delta)):'N/A')+'</small>'
 }).join('')+button('share','Share result','yellow')+
 (host&&s.mode!==4?button('again','Play again')+([0,1,3].includes(s.mode)?button('settings','Change settings','plain'):''):'')+
 '<small id="hbwarn"></small>'+button('exit','Game menu','plain')+'</section>'
}
root.onclick=async event=>{
 let b=event.target.closest('button')
 if(!b)return
 if(b.dataset.digit)return keypad(b.dataset.digit)
 let a=b.dataset.action
 if(a==='back')return menu()
 if(a==='cancel'){const attempted=code;leave();return multi('',attempted)}
 if(a==='exit'){
 if(s?.phase==='play'&&!confirm('Leave the match?'))return
 if(!host&&link)await link.send('host',{type:'leave',build:roomBuild})
 if(host&&code)for(let p of s.players.slice(1))await link?.send(p.id,{error:'Host left the room.'})
 return leave()
 }
 if(Object.hasOwn(themes,a)){
  init(0)
  s.opts={count:a==='cinema'?5:10,time:20,categories:themes[a][1]}
  return start()
 }
 if(a==='multi')return multi()
 if(a==='resume'){
 let saved=read('resume');if(!saved||!compatibleResume(saved.build))return menu();roomBuild=saved.build;code=saved.code;host=!saved.guest
 if(host){s=saved.s;draw()}
 if(code)connect()
 return
 }
 if(a==='host'||a==='join'){
 if(checking)return
 checking=true
 let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3500)
 try{
 let html=await fetch(address()+'&release='+Date.now(),{cache:'no-store',signal:controller.signal}).then(r=>r.text())
 if(Number(html.match(/const BUILD=(\d+);/)?.[1])>build){
 location.replace(location.href.split('#')[0]+'&refresh='+Date.now());return
 }
 }catch{}finally{clearTimeout(timer);checking=false}
 if(!$('name'))return
 name=$('name').value.trim().slice(0,18)
 if(!name)return $('warn').textContent='Enter your name.'
 save('name',name);me.name=name;saveProfile()
 host=a==='host'
 code=host?'':roomCode($('code').value,'harga')
 if(!host&&!code)return $('warn').textContent=roomsUI.ROOM_TEXT.invalid
 checking=true
 try{await connect(host)}finally{checking=false}
 return
 }
 if(a==='retry'){b.remove();return connect()}
 
 if(a==='share')return share(s?results():read('daily').result)
 if(a==='daily'&&read('daily')?.date===day())return dailyResult()
 if(['quick','custom','bots','life','daily'].includes(a)){
 init(({life:2,bots:3,daily:4})[a]||0)
 if(a==='custom'||a==='bots')return sync()
 s.opts={count:10,time:20};return start()
 }
 if(a==='clear')return keypad('Clear')
 if(a==='submit')return submit()
 if(!host)return
 if(a==='start')return configure()
 if(a==='next'&&s.phase==='reveal')next()
 if(a==='finish'){
 if(s.players.every(p=>p.guess!=null||Date.now()-(online[p.id]||last)>18000))reveal()
 else $('warn').textContent='Still waiting for connected players.'
 }
 if(a==='settings'||a==='again'){
 s.phase='lobby';s.match=uid();s.num=0;delete s.deck
 if(a==='settings')sync()
 else if(code){sync();start()}
 else start()
 }
}
window.addEventListener('keydown',ev=>{
 if(document.querySelector('dialog[open]')||!$('amount')||ev.metaKey||ev.ctrlKey||ev.altKey)return
 if(/^(\d|\.|Backspace|Enter)$/.test(ev.key)){ev.preventDefault();if(!ev.repeat)keypad(ev.key)}
})
const warnSound=sound.countdown(),displayClock=timers.createClock();
function tickClock(){
 if(!$('clock'))return
 const left=host?timers.secondsLeft(s.until):displayClock.left();
 warnSound(s.match+':'+s.num,left,s.phase==='play'&&!!s.until&&mine()?.guess==null&&!pending)
 $('clock').textContent=s.phase!=='play'?'Receipt':s.until?left+'s':'∞';timers.warnClock($('clock'),left,s.phase==='play'&&!!s.until)
}
setInterval(()=>{
 tickClock()
 let t=Date.now()
 if(joinDeadline&&t>=joinDeadline)return joinFailed(roomsUI.ROOM_TEXT.timeout)
 if($('warn')&&code&&(!host||warning))$('warn').textContent=warning||((t-last)>roomsUI.ROOM_TIMES.quiet?roomsUI.ROOM_TEXT.quiet:'')
 if(host&&code&&s?.phase==='lobby'){
 const gone=here.silent(s.players.filter(p=>p.id!==id).map(p=>p.id)),active=s.players.filter(p=>!gone.includes(p.id))
 if(active.length!==s.players.length){s.players=active;sync()}
 }
 if(!host||s?.phase!=='play')return
 if(s.until&&t>=s.until)return reveal()
 if(s.mode===3){
 let changed=false
 for(let p of s.players.slice(1))if(p.guess==null&&t>=p.at){
 p.guess=bot(products.get(s.current).sen,s.opts.skill);changed=true
 }
 if(changed)check()
 }
 if(code&&!s.until&&mine().guess!=null&&s.players.every(p=>p.guess!=null||t-(online[p.id]||last)>roomsUI.ROOM_TIMES.away))reveal()
},200)
setInterval(()=>{if(!host&&link)hello()},roomsUI.ROOM_TIMES.beat)
window.addEventListener('online',()=>{if(!host&&link)hello()})
let saved=read('resume')
if(invite&&saved?.code===invite&&compatibleResume(saved.build)){
 roomBuild=saved.build;code=invite;host=!saved.guest;if(host){s=saved.s;draw()}connect()
}else if(invite)multi()
else menu()

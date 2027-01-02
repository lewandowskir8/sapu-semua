/* Betul Ke? Phase 1: isolated from the Sapu / Siapa Sus engines. */
(async ({roomsUI,sound,timers,roomChat,relay,wait,roomCode,hostRoom,esc,ava,profile,profileMarkup,bindLobbyProfile,build})=>{
const $=id=>document.getElementById(id),desk=$('desk'),notice=s=>$('notice').textContent=s;
const E=window.BetulEngine,me=profile.me;
let bank=window.BetulQuestions;
try{E.validateBank(bank)}catch(e){notice('Question pack unavailable. Please refresh.');return}
const P=E.phases,allCats=[...new Set(bank.map(q=>q.category))].sort();
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
const seatOK=s=>/^p[a-f0-9]{24}$/.test(s);
const invite=roomCode(location.hash.slice(1),'betul');
const read=(k)=>{try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}};
const personal=()=>{try{return JSON.parse(localStorage.getItem('betul-best-v1'))||{}}catch{return {}}};
const key=c=>'betul-v1-'+c;
let chat;
let room='',seat='',host=false,solo=false,link=null,g=null,v=null,rev=-1,clockOffset=0,seenHost=0,connecting=false,pending=null,presence={},lastPing=0,viewKey='',draft={...E.defaults,categories:[]},joinStarted=0,lastBest='';
const panel=s=>'<section class="paper">'+s+'</section>';
const button=(a,t,cls='',disabled=false)=>'<button type="button" data-bq="'+a+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+t+'</button>';
const person=p=>'<span class="person"><span class="face">'+ava(p.ava)+'</span><b>'+esc(p.name)+'</b></span>';
const opts=(list,selected,format=x=>x)=>list.map(x=>'<option value="'+esc(x)+'" '+(x===selected?'selected':'')+'>'+esc(format(x))+'</option>').join('');
function entry(){
 chat?.destroy();chat=null;
 displayClock.reset();viewKey='';
 desk.innerHTML='<h1 class="ll-game-title ll-wordmark">BETUL KE?</h1><p class="tag ll-entry-tag">Pandai ke pandai hentam? Cuba jawab.</p><div class="ll-lobby">'+
 '<section class="ll-panel">'+profileMarkup('bqName',14)+'</section><div class="ll-lobby-grid">'+
 '<section class="ll-panel"><h2>Play solo</h2>'+button('quick','Quick Play · Solo','wide red')+button('practice','Solo Practice','wide')+'</section>'+
 '<section class="ll-panel"><h2>Play with friends</h2>'+roomsUI.roomEntry('betul','bqCode',button('create','Host a room'),button('join','Join room'),room||invite)+'</section></div>'+
 '<section class="ll-panel"><details class="ll-settings"><summary>How to play</summary><p>Pick an answer before time runs out. Correct answers score points; fast answers and streaks can earn bonuses. Highest score wins!</p><p>For multiplayer, create a room, share its code and keep the host tab open. Quick Play is an instant offline game.</p></details><p class="bq-muted">Classic · '+bank.length+' questions · 2 to 12 players</p></section></div>';
 bindLobbyProfile(desk,{profile:me,save:profile.save,error:notice});

}
function getName(){
 const name=E.clean($('bqName')?.value);if(!name){notice('Nickname dulu, boss.');return false}
 me.name=name;profile.save();return true;
}
function config(){
 const count=E.eligible(draft,bank).length;
 return '<h2>Classic settings</h2><div class="grid"><label>Questions<select id="bqCount">'+opts([10,15,20,30],draft.count)+'</select></label><label>Time per question<select id="bqSeconds">'+opts(timers.timerChoices([10,20],false),draft.seconds,x=>x+' seconds')+'</select></label><label>Difficulty<select id="bqDifficulty">'+opts(['Mixed','Easy','Medium','Hard'],draft.difficulty)+'</select></label><label>Speed bonus<select id="bqSpeed">'+opts(['On','Off'],draft.speed?'On':'Off')+'</select></label></div>'+
 '<details '+(draft.categories.length?'open':'')+'><summary>Categories · '+(draft.categories.length||'All')+'</summary><div class="bq-cats">'+allCats.map((c,i)=>'<label><input type="checkbox" data-cat="'+i+'" '+(draft.categories.includes(c)?'checked':'')+'> '+esc(c)+'</label>').join('')+'</div><small>None selected = all categories.</small></details><p id="bqPool" class="bq-muted">'+count+' eligible questions'+(count<draft.count?' · select more categories or fewer questions':'')+'</p>';
}
function updateDraft(){
 if(!$('bqCount'))return;
 draft={count:+$('bqCount').value,seconds:+$('bqSeconds').value,difficulty:$('bqDifficulty').value,speed:$('bqSpeed').value==='On',categories:[...desk.querySelectorAll('[data-cat]:checked')].map(x=>allCats[+x.dataset.cat])};
 const n=E.eligible(draft,bank).length;$('bqPool').textContent=n+' eligible questions'+(n<draft.count?' · choose more categories or fewer questions':'');
 if($('bqPool'))$('bqPool').classList.toggle('bq-error',n<draft.count);
}
function ranking(players){return [...players].sort((a,b)=>b.score-a.score||b.correct-a.correct||a.name.localeCompare(b.name))}
function board(players,final=false){let rank=0,previous=null;return '<div class="bq-board ll-results">'+ranking(players).map((p,i)=>{
 if(previous!==p.score)rank=i+1;previous=p.score;
 return '<div class="bq-row ll-result-row"><span class="bq-rank">'+rank+'</span>'+person(p)+'<strong>'+p.score.toLocaleString()+'</strong></div>'+(final?'<small class="bq-stat">'+Math.round(100*p.correct/Math.max(1,v.settings.count))+'% correct · streak '+p.bestStreak+' · '+(p.answered?(p.time/p.answered/1000).toFixed(1)+'s avg':'No answers')+'</small>':'')
 }).join('')+'</div>'}
function lobby(){
 const canStart=solo||v.players.length>=2&&v.players.every(p=>p.id===v.host||p.ready);
 if(host&&viewKey==='lobby'&&$('bqCount'))updateDraft();
 const controls=host?'<details class="ll-settings" id="bqSettings" '+($('bqSettings')&&!$('bqSettings').open?'':'open')+'><summary>Game settings</summary>'+config()+'</details>':'';
 const roomBox=solo?'':roomsUI.roomHeader('betul',room,v.players.length,host,{ready:canStart});
 desk.innerHTML='<h1 class="ll-game-title ll-wordmark">BETUL KE?</h1>'+panel(roomBox+'<h2>'+(solo?'Solo Practice':'Room lobby')+'</h2><div class="bq-board ll-room-roster">'+v.players.map((p,i)=>'<div class="bq-row">'+person(p)+roomsUI.seatBadge(!p.connected?'away':p.id===v.host?'host':p.ready?'ready':'waiting')+(host&&p.id!==seat?button('kick-'+i,'Remove','bq-small'):'')+'</div>').join('')+'</div>'+controls+(host?button('start',solo?'Start Practice':'Start Game','wide red',!canStart):button('ready',v.players.find(p=>p.id===seat)?.ready?'Not Ready':'Ready!','wide yellow'))+(!canStart&&host?'<p class="bq-muted">At least 2 players; everyone else must be ready.</p>':'')+button('exit','Leave room','wide'));
 viewKey='lobby';
}
const now=()=>Date.now()+clockOffset;
const warnSound=sound.countdown(),displayClock=timers.createClock();
function clock(){
 if(!v||!$('bqClock'))return;
 const preparing=v.phase===P.QUESTION&&now()<v.started;
 const left=preparing?timers.secondsLeft(v.started,now()):host?timers.secondsLeft(v.deadline):displayClock.left();
 warnSound(v.match+':'+v.round,left,v.phase===P.QUESTION&&!preparing&&v.mine===null&&!pending);
 $('bqClock').textContent=preparing?'Get ready · '+left:left+'s';timers.warnClock($('bqClock'),left,!preparing&&v.phase===P.QUESTION);
 if($('bqProgress'))$('bqProgress').style.width=(preparing?100:Math.min(100,100*(host?timers.remainingMs(v.deadline):displayClock.remaining())/(v.phase===P.ANSWER_REVEAL?6500:v.settings.seconds*1000)))+'%';
 if(v.phase===P.QUESTION)desk.querySelectorAll('[data-answer]').forEach(b=>b.disabled=preparing||left===0||v.mine!==null||!!pending);
}
function question(){
 const p=v.players.find(p=>p.id===seat),q=v.question,reveal=v.phase===P.ANSWER_REVEAL;
 const row=v.rows?.find(r=>r.id===seat);
 const answers=q.options.map((o,i)=>{
  const mark=reveal?(o.id===q.correctId?' correct':o.id===row?.option?' wrong':' dim'):o.id===v.mine||o.id===pending?.option?' chosen':'';
  return '<button class="bq-answer bq-color-'+i+mark+'" data-answer="'+esc(o.id)+'" '+(reveal||v.mine!==null||pending?'disabled':'')+'><span>'+'ABCD'[i]+'</span>'+esc(o.text)+'</button>';
 }).join('');
 const extra=reveal?'<div class="bq-explain"><h3>'+(row?.correct?'Pandai pun!':row?.option===null?'Time’s up, boss!':'Kantoi!')+' · +'+(row?.earned||0)+'</h3><p>'+esc(q.explanation)+'</p>'+source(q)+'</div><h3>Round results</h3><div class="bq-board">'+ranking(v.players).map(p=>{const r=v.rows.find(a=>a.id===p.id);return '<div class="bq-row">'+person(p)+'<small>'+esc(q.options.find(o=>o.id===r.option)?.text||'Timeout')+'</small><strong>+'+r.earned+'</strong></div>'}).join('')+'</div><h3>Leaderboard</h3>'+board(v.players)+(host?button('next','Next Question','wide yellow'):''):'<p class="bq-wait" aria-live="polite">'+(v.mine!==null?'Answer locked. Tunggu geng!':pending?'Locking answer…':'Choose one answer.')+'</p>';
 desk.innerHTML=panel('<div class="bq-meta"><b>QUESTION '+(v.round+1)+' / '+v.settings.count+'</b><b id="bqClock" class="ll-timer"></b></div><div class="bq-track"><div id="bqProgress"></div></div><div class="bq-meta"><span>'+esc(q.category)+'</span><span>'+p.score.toLocaleString()+' pts · '+p.streak+' streak</span></div><h2 class="bq-question">'+esc(q.text)+'</h2><div class="bq-answers">'+answers+'</div><p class="bq-muted">'+v.answered+' / '+v.players.length+' answered</p>'+extra);
 viewKey=v.phase+':'+v.match+':'+v.round;clock();
}
function source(q){return /^https:\/\//.test(q.source)?'<a class="bq-source" target="_blank" rel="noopener noreferrer" href="'+esc(q.source)+'">Source ↗</a>':''}
function best(){
 if(!solo)return '';
 const p=v.players[0],k=v.settings.count+':'+v.settings.seconds+':'+v.settings.difficulty+':'+v.settings.speed+':'+[...v.settings.categories].sort().join('|'),r=personal();
 if(lastBest!==String(v.match)){r[k]=Math.max(r[k]||0,p.score);try{localStorage.setItem('betul-best-v1',JSON.stringify(r))}catch{}lastBest=String(v.match)}
 return '<p>Personal best for these settings: <b>'+(r[k]||p.score).toLocaleString()+'</b></p>';
}
function end(){
 const result=E.endResult(v,room),first=viewKey!==P.GAME_OVER+v.match,celebrate=first&&result.celebrate;
 desk.innerHTML='<div class="bq-win bq-result-'+result.kind+' '+(celebrate?'bq-pop':'')+'">'+(celebrate?'<div class="bq-confetti" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--x:'+(i*43%100)+'%;--delay:'+(i%8*.09)+'s;--h:'+(i*71%360)+'"></i>').join('')+'</div>':'')+'<h1 style="white-space:pre-line">'+esc(result.headline)+'</h1><p class="tag">'+esc(result.subtitle)+'</p></div>'+panel('<h2>Final leaderboard</h2>'+board(v.players,true)+best()+(v.review?.length?'<details><summary>Review '+v.review.length+' missed question'+(v.review.length===1?'':'s')+'</summary>'+v.review.map(h=>'<div class="bq-review"><b>'+esc(h.q.text)+'</b><p>Correct: '+esc(h.q.options.find(o=>o.id===h.q.correctId).text)+'</p><p>'+esc(h.q.explanation)+'</p>'+source(h.q)+'</div>').join('')+'</details>':'')+(host?button('replay','Play Again','wide red')+button('settings','Change Settings','wide yellow'):'<p>Waiting for host to play again.</p>')+button('share','Share Results','wide')+button('exit','Leave game','wide'));
 viewKey=P.GAME_OVER+v.match;
}
function render(data){
 const old=v;v=data;
 if(old&&(old.phase!==v.phase||old.match!==v.match||old.round!==v.round)){
  if(v.phase===P.QUESTION)sound.cue('turn');
  if(v.phase===P.ANSWER_REVEAL)sound.cue(v.rows.find(r=>r.id===seat)?.correct?'correct':'incorrect');
  if(v.phase===P.GAME_OVER){const kind=E.endResult(v,room).kind;sound.cue(kind==='winner'?'win':kind==='solo'||kind==='draw'?'complete':'lose')}
 }
 if(v.phase===P.LOBBY)lobby();else if(v.phase===P.GAME_OVER)end();else question();
 if(!solo)chat?.mount(desk.querySelector('.ll-room-chat')||document.querySelector('#lepak nav .ll-header-chat'));}
function save(){if(room)put(key(room),host?{host:true,seat,g,at:Date.now()}:{host:false,seat,at:Date.now()})}
function online(){return Object.fromEntries(g.players.map(p=>[p.id,p.id===seat||Date.now()-(presence[p.id]||0)<roomsUI.ROOM_TIMES.quiet]))}
function sendView(to){
 const packet={version:1,type:'state',rev:g.rev,now:Date.now(),data:E.view(g,to,online())};
 if(to===seat)accept(packet);else link?.send(to,packet);
}
let tracked=null,trackedMatch=-1;const here=roomsUI.presence();
function publish(){
 if(g.phase===P.QUESTION&&g.match!==trackedMatch){trackedMatch=g.match;tracked={};window.lepakAnalytics?.start('betul',tracked,g.solo?'solo':'classic',g.players.length)}
 if(g.phase===P.GAME_OVER&&tracked)window.lepakAnalytics?.finish('betul',tracked,g.solo?'solo':'classic',g.players.length);
 g.rev++;save();g.players.forEach(p=>sendView(p.id))
}
function accept(m){
 if(m.version!==1||m.rev<rev)return;
 if(m.type==='heartbeat'&&m.rev===rev){seenHost=Date.now();notice('');return}
 if(m.type!=='state'||m.data?.me!==seat)return;
 seenHost=Date.now();notice('');clockOffset=m.now-Date.now();
 displayClock.sample(room+':'+m.data.match+':'+m.data.round+':'+m.data.phase,m.data.deadline,m.now);
 if(m.rev===rev)return;
 rev=m.rev;let d=m.data;
 if(pending&&(d.match!==pending.match||d.round!==pending.round||d.mine!==null||d.phase!==P.QUESTION))pending=null;
 render(d);
}
function receive(from,m){
 if(connecting||!m||chat?.receive(from,m)||m.version!==1)return;
 if(!host){if(from==='host'){
  if(m.type==='error'){notice(m.text);link?.close();link=null;connecting=false;v=null;try{sessionStorage.removeItem(key(room))}catch{}entry();return}
  accept(m);
 }return}
 if(seatOK(from)&&m.type==='leave'){if(g.phase===P.LOBBY&&g.players.some(p=>p.id===from)){g.players=g.players.filter(p=>p.id!==from);publish()}return}
 if(!seatOK(from)||m.type!=='hello')return;
 const reject=text=>link.send(from,{version:1,type:'error',text});
 let p=g.players.find(p=>p.id===from);
 if(!p){
  if(!E.join(g,from,m.name,m.ava))return reject(g.blocked.includes(from)?'Host removed you.':g.phase!==P.LOBBY?'Match in progress. Try again in the lobby.':'Room full or nickname taken.');
  chat.receive(from,m);presence[from]=Date.now();here.seen(from);return publish();
 }
 const wasAway=Date.now()-(presence[from]||0)>=roomsUI.ROOM_TIMES.quiet;here.seen(from);presence[from]=Date.now();
 const move=m.move;
 if(move?.kind==='ready'&&g.phase===P.LOBBY&&typeof move.ready==='boolean'&&p.ready!==move.ready){p.ready=move.ready;return publish()}
 if(move?.kind==='answer'&&E.answer(g,from,move,Date.now()))return publish();
 if(wasAway)return publish();
 // Echoing latest state provides acknowledgement and refresh recovery without writing timers.
 if(m.rev===g.rev&&!move)link.send(from,{version:1,type:'heartbeat',rev:g.rev});else sendView(from);
}
function ping(){if(link&&!host&&!connecting&&joinStarted>0)link.send('host',{version:1,type:'hello',chatSince:chat.cursor(),name:me.name,ava:me.ava,move:pending,rev})}
async function connect(asHost,resume=null){
 if(connecting)return;
 connecting=true;host=asHost;solo=false;joinStarted=0;lastPing=0;seenHost=0;rev=-1;v=null;pending=null;
 if(!resume){
  if(!getName()){connecting=false;return}
  room=host?'':roomCode($('bqCode').value,'betul');
  if(!host&&!room){connecting=false;return notice(roomsUI.ROOM_TEXT.invalid)}
  seat=host?'host':'p'+id();
 }else seat=resume.seat;
 if(host)g=resume?.g||E.create(seat,me.name,me.ava);
 if(host)draft={...g.settings};
 notice(roomsUI.ROOM_TEXT.connecting);
 if(!resume&&build){
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),2400);
  try{const url=new URL(location.pathname,location.origin);url.searchParams.set('release',Date.now());const res=await fetch(url,{cache:'no-store',signal:ctl.signal});const page=await res.text();const release=Number(page.match(/const BUILD=(\d+);/)?.[1]);if(release>build){connecting=false;return notice('A newer release is available. Refresh before opening a room.')}}catch{}finally{clearTimeout(timeout)}
 }
 let transport=null;
 try{transport=host?await hostRoom('betul1-',seat,receive,room):await relay('betul1-'+room,seat,receive);if(host)room=transport.code;await wait(transport.ready,roomsUI.ROOM_TIMES.connect,'Could not connect. Check internet and try again.');link=transport}
 catch(e){transport?.close();link=null;connecting=false;notice(e.message);return}
 chat=roomChat({game:'betul',code:room,host,self:seat,players:()=>g.players,link,resume});
 history.replaceState(null,'','#'+room);save();
 if(!host){joinStarted=Date.now();desk.innerHTML=panel(roomsUI.waitingRoom('betul',room,button('cancel','Cancel','wide')));lastPing=joinStarted}
 connecting=false;
 if(host)publish();else ping()
}
function local(quick){
 if(!getName())return;
 solo=host=true;seat='solo';g=E.create(seat,me.name,me.ava,true);draft={...E.defaults,categories:[]};lastBest='';
 if(quick)E.start(g,seat,draft,bank,Date.now());publish();
}
function start(replay=false){
 if(!replay)updateDraft();
 const s=replay?g.settings:draft;
 if(!E.start(g,seat,s,bank,Date.now()))return notice('Not enough eligible questions or ready players.');
 publish();
}
function submit(option){
 if(!v||pending||v.mine!==null||now()<v.started||now()>=v.deadline)return;
 const m={kind:'answer',match:v.match,round:v.round,option};
 if(host){if(E.answer(g,seat,m,Date.now()))publish()}
 else{pending=m;question();ping()}
}
function leave(){
 if(host&&!solo&&v&&!confirm('Close this host tab? Players will lose the host connection.'))return;
 if(room)try{sessionStorage.removeItem(key(room))}catch{}
 if(!host&&link&&v)link.send('host',{version:1,type:'leave'});
 const pipe=link;setTimeout(()=>{pipe?.close();location.assign(location.pathname)},!host&&pipe?200:0);
}
async function share(text){
 try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);notice('Copied!')}}catch{notice(text)}
}
desk.addEventListener('change',e=>{if(e.target.closest('#bqCount,#bqSeconds,#bqDifficulty,#bqSpeed,[data-cat]'))updateDraft()});
desk.addEventListener('click',e=>{
 const answer=e.target.closest('[data-answer]');if(answer)return submit(answer.dataset.answer);
 const a=e.target.closest('[data-bq]')?.dataset.bq;if(!a)return;notice('');
 if(a==='quick'||a==='practice')return local(a==='quick');
 if(a==='create'||a==='join')return connect(a==='create');
 if(a==='cancel'&&!v){link?.close();link=null;joinStarted=0;connecting=false;try{sessionStorage.removeItem(key(room))}catch{}entry();return}
 if(a==='exit')return leave();
 
 if(a==='share'){const p=v.players.find(p=>p.id===seat);return share('Betul Ke? | Lepak Lah! '+p.score.toLocaleString()+' points · '+p.correct+'/'+v.settings.count+' correct. Pandai ke pandai hentam? Cuba jawab. '+location.origin+location.pathname+'?game=betul')}
 if(a==='ready'&&!host){const p=v.players.find(p=>p.id===seat);return link.send('host',{version:1,type:'hello',move:{kind:'ready',ready:!p.ready}})}
 if(!host)return;
 if(a==='start'||a==='replay')return start(a==='replay');
 if(a==='next'&&E.advance(g,Date.now(),true))return publish();
 if(a==='settings'&&E.lobby(g,seat)){draft={...g.settings};return publish()}
 if(a.startsWith('kick-')&&g.phase===P.LOBBY){const p=g.players[+a.slice(5)];if(!p||p.id===seat)return;g.blocked.push(p.id);g.players=g.players.filter(x=>x.id!==p.id);link.send(p.id,{version:1,type:'error',text:'Host removed you.'});publish()}
});
let lastPresence='';
setInterval(()=>{
 if(host&&g&&!connecting&&(solo||link)){if(E.advance(g,Date.now()))publish();else if(link&&g.phase===P.LOBBY){const gone=here.silent(g.players.filter(p=>p.id!==seat).map(p=>p.id));if(gone.length)g.players=g.players.filter(p=>!gone.includes(p.id));const stamp=JSON.stringify(online());if(stamp!==lastPresence){lastPresence=stamp;publish()}}}
 if(!host&&link&&!connecting&&joinStarted>0&&Date.now()-lastPing>roomsUI.ROOM_TIMES.beat){lastPing=Date.now();ping();
  if(v&&Date.now()-seenHost>roomsUI.ROOM_TIMES.quiet)notice(roomsUI.ROOM_TEXT.quiet);
  else if(!v&&Date.now()-joinStarted>roomsUI.ROOM_TIMES.join){notice(roomsUI.ROOM_TEXT.timeout);link.close();link=null;joinStarted=0;try{sessionStorage.removeItem(key(room))}catch{}entry()}
 }
 clock();
},200);
$('llHome').onclick=leave;
entry();
if(invite){room=invite;const r=read(key(room));if(r&&Date.now()-r.at<6*3600000&&(!r.host||r.g?.players?.length))connect(!!r.host,r)}
})(window.lepakGame);

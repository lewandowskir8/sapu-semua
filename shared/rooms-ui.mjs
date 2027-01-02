// Shared private-room presentation. Game engines still own membership, rules and wire formats.
export const ROOM_GAMES=Object.freeze({
 sapu:{title:'Sapu Semua!',min:2,max:5,route:'query'},
 sus:{title:'Siapa Sus?',min:3,max:20,route:'query'},
 betul:{title:'Betul Ke?',min:2,max:12,route:'query'},
 harga:{title:'Harga Berapa?',min:2,max:12,route:'query'},
 tai:{title:'Tai Ti!',min:2,max:4,route:'tai-ti/'},
 jutawan:{title:'JUTAWAN!',min:2,max:4,route:'jutawan/'},
 golf:{title:'Golf Lah!',min:2,max:8,route:'golf-lah/'}
});
// One set of connection rules for every game with rooms, in milliseconds. Change them here, never inside a game.
export const ROOM_TIMES=Object.freeze({
 connect:20000, // reach a message server
 join:20000,    // hear back from the host
 beat:2500,     // how often both sides check in
 quiet:15000,   // no word for this long: show that the other side is reconnecting
 away:45000,    // give up waiting: leave the lobby, or the match goes on without them
 drop:90000     // Golf Lah only: out of the match for good
});
// Host side: who has gone silent. If the host's own phone was asleep, everyone gets a fresh start.
export function presence(clock=Date.now){
 const at=new Map();let tick=clock();
 return{
  seen(id){at.set(id,clock())},
  forget(id){at.delete(id)},
  silent(ids,limit=ROOM_TIMES.away){
   const now=clock();if(now-tick>12000)for(const id of ids)at.set(id,now);tick=now;
   return ids.filter(id=>{if(!at.has(id))at.set(id,now);return now-at.get(id)>limit});
  }
 };
}
export const ROOM_TEXT=Object.freeze({
 quiet:'Host connection lost. Keep this tab open while they reconnect.',
 connecting:'Connecting…',joining:'Looking for the host. Keep both devices online.',
 timeout:'No answer from the host. Check the code and ask the host to keep the game open.',
 invalid:'Enter a 4-letter room code.'
});
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export function inviteURL(game,code,href){
 const info=ROOM_GAMES[game];
 if(!info||!code)throw new Error('Invalid invite');
 const current=new URL(href),url=new URL(current);
 // Remove refresh/session params, retain only local relay flags on loopback.
 url.search='';url.hash='';
 if(info.route==='query'){
  url.searchParams.set('game',game);
  if(game==='harga')url.searchParams.set('room',code);
  else url.hash=code;
 }else{
  url.searchParams.set('room',code);
  if(['localhost','127.0.0.1','[::1]'].includes(url.hostname)){
   const flag=game==='tai'?'local':'localRelay';
   if(current.searchParams.get(flag)==='1')url.searchParams.set(flag,'1');
  }
 }
 return url.href;
}
export function inviteCode(raw,game,parseCode,href){
 const text=String(raw??'').trim();
 const direct=parseCode(text,game);
 if(direct)return direct;
 try{
  const url=new URL(text),here=new URL(href),info=ROOM_GAMES[game];
  if(!info||url.origin!==here.origin||url.pathname!==here.pathname)return '';
  const route=url.searchParams.get('game');
  if(info.route==='query'&&route!==game&&!(game==='sapu'&&!route))return '';
  if(info.route!=='query'&&route)return '';
  return parseCode(url.searchParams.get('room')||url.hash.slice(1),game);
 }catch{return ''}
}
export function roomEntry(game,inputId,hostButton,joinButton,prefill='',disabled=false){
 return '<div class="ll-room-entry" data-room-entry="'+esc(game)+'">'+hostButton+
  '<div class="ll-room-join"><input id="'+esc(inputId)+'" data-room-input="'+esc(game)+'" aria-label="Room code" placeholder="4-letter code" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" value="'+esc(prefill)+'" '+(disabled?'disabled':'')+'>'+joinButton+'</div></div>';
}
export function lobbyStatus(game,count,host,{pending=false,ready=true,min=ROOM_GAMES[game].min}={}){
 if(pending)return host?ROOM_TEXT.connecting:ROOM_TEXT.joining;
 if(!host)return 'Waiting for the host to start.';
 if(count<min)return 'Waiting for players · '+count+'/'+min+' needed';
 if(!ready)return 'Waiting for players to be ready.';
 return 'Ready to start. Keep this tab open while hosting.';
}
export function roomHeader(game,code,count,host,options={}){
 const info=ROOM_GAMES[game],pending=!!options.pending;
 return '<div class="ll-room" data-room-game="'+esc(game)+'" data-room-code="'+esc(code)+'">'+
 '<div class="ll-room-top"><div><small>ROOM CODE</small><strong class="ll-room-code" aria-label="Room code '+esc([...code].join(' '))+'">'+esc(code||'…')+'</strong></div><span class="ll-room-count">'+(pending?'Connecting…':count+' / '+info.max+' players')+'</span></div>'+
 '<div class="ll-room-actions" '+(pending?'hidden':'')+'><button type="button" data-room-invite="copy">Copy invite</button><button type="button" data-room-invite="share">Share invite</button><span class="ll-room-chat"></span></div>'+
 '<p class="ll-room-status" role="status">'+esc(lobbyStatus(game,count,host,options))+'</p><p class="ll-room-feedback" role="status"></p></div>';
}
export function waitingRoom(game,code,cancelButton,host=false){
 return roomHeader(game,code,0,host,{pending:true})+cancelButton;
}
export async function sendInvite(game,code,kind='copy',environment=globalThis){
 const link=inviteURL(game,code,environment.location.href);
 const nav=environment.navigator;
 try{
  if(kind==='share'&&typeof nav.share==='function'){
   await nav.share({title:ROOM_GAMES[game].title+' | Lepak Lah!',text:'Join my room: '+code,url:link});
   return 'Invite shared.';
  }
  await nav.clipboard.writeText(link);
  return 'Invite copied!';
 }catch(error){
  if(error?.name==='AbortError')return '';
  // Always expose the real link if clipboard access is blocked.
  return link;
 }
}
// One delegated input/link handler, even when lobby DOM is re-rendered.
export function installRoomUI(parseCode,doc=document,environment=globalThis){
 const key='llRoomUIInstalled';
 if(doc.documentElement.dataset[key])return;
 doc.documentElement.dataset[key]='1';
 doc.addEventListener('paste',event=>{
  const input=event.target.closest?.('[data-room-input]');
  if(!input)return;
  const code=inviteCode(event.clipboardData?.getData('text'),input.dataset.roomInput,parseCode,environment.location.href);
  if(code){event.preventDefault();input.value=code;input.dispatchEvent(new Event('input',{bubbles:true}))}
 });
 doc.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing)return;
  const input=event.target.closest?.('[data-room-input]');
  const join=input?.closest('.ll-room-join')?.querySelector('button');
  if(join&&!join.disabled){event.preventDefault();join.click()}
 });
 doc.addEventListener('click',async event=>{
  const button=event.target.closest?.('[data-room-invite]');
  if(!button)return;
  const panel=button.closest('[data-room-game]');
  if(!panel||!panel.dataset.roomCode)return;
  const result=await sendInvite(panel.dataset.roomGame,panel.dataset.roomCode,button.dataset.roomInvite,environment);
  const feedback=panel.querySelector('.ll-room-feedback');
  if(feedback){feedback.textContent=result;if(/^https?:/.test(result)){const field=doc.createElement('input');field.type='text';field.readOnly=true;field.value=result;field.setAttribute('aria-label','Invite link');feedback.replaceChildren(field);field.select()}}
 });
}

// Present only actual game state; no synthetic readiness or matchmaking rule.
export function seatBadge(state,label){
 const text={host:'Host',ready:'Ready',waiting:'Not ready',joined:'Joined',away:'Away',bot:'Bot'};
 const safe=Object.hasOwn(text,state)?state:'joined';
 return '<span class="ll-seat-status" data-state="'+safe+'">'+esc(label||text[safe])+'</span>';
}

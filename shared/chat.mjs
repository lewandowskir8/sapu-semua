import {sound} from './audio.mjs?v=2027010101'
// Only the host orders messages and looks up names. Never serialize player objects.
export const QUICK=['Aiyo!','GG weh','Sabar lah','Nasib je tu','😂','😭','😡','👏','GG','Awal lah!'];
export const cleanChat=x=>typeof x==='string'?x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').trim().slice(0,140):'';
export const chatTime=at=>Number.isFinite(at)&&at>0&&at<8640000000000000?new Date(at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';
export function limiter(){
 const rates=new Map();
 return id=>{
  const now=Date.now(),times=(rates.get(id)||[]).filter(t=>now-t<8000);
  if(times.length>=8)return false;
  times.push(now);rates.set(id,times);return true;
 };
}

// Guests advertise a cursor on their normal heartbeat. Old clients never subscribe.
// Each new transport owns a fresh instance, including its retry queue and rate limit.
export function channel({host,self,players,link,history=[],save=()=>{},enabled=()=>true,update}){
 const allow=limiter(),subscribed=new Set(),pending=new Map();
 let connected=host;
 let rows=host?history.slice(-40):[],rev=rows.at(-1)?.n||0;
 const member=id=>players().find(p=>!p.bot&&(p.id??p.seat)===id);
 const present=(m,to)=>({n:m.n,i:m.i,name:m.name,ava:m.ava,x:m.x,at:m.at,mine:m.sender===to});
 const paint=()=>update(host?rows.map(m=>present(m,self)):rows);
 function sync(to,since){
  const list=rows.filter(m=>m.n>since||since>rev).map(m=>present(m,to));
  link.send(to,{llChat:{list,rev,reset:since>rev}});
 }
 function post(from,i,text){
  const p=member(from),x=cleanChat(text);
  if(!p||!enabled()||!x||typeof i!=='string'||!/^[a-f0-9-]{36}$/.test(i))return false;
  if(rows.some(m=>m.sender===from&&m.i===i))return true;
  if(!allow(from))return false;
  rows.push({n:++rev,i,x,sender:from,name:cleanChat(p.name).slice(0,24),ava:Number.isInteger(p.ava)?p.ava:4,at:Date.now()});
  if(rows.length>40)rows.shift();
  save(rows);paint();
  for(const id of subscribed)if(member(id))sync(id,rev-1);
  return true;
 }
 function send(x){
  const i=crypto.randomUUID();
  if(host)return post(self,i,x);
  if(!connected||pending.size>=8)return false;
  const packet={llChat:{i,x}};
  pending.set(i,packet);link.send('host',packet);return true;
 }
 function cursor(){
  for(const packet of pending.values())link.send('host',packet);
  return connected?rev:-1;
 }
 function receive(from,m){
  if(!m)return false;
  if(host&&enabled()&&Number.isSafeInteger(m.chatSince)&&member(from)){
   subscribed.add(from);
   if(m.chatSince!==rev)sync(from,m.chatSince);
  }
  const c=m.llChat;
  if(!c)return false;
  if(host){
   if(subscribed.has(from)&&member(from)){
    const ok=post(from,c.i,c.x);
    if(typeof c.i==='string'&&c.i.length===36)link.send(from,{llChat:{ack:c.i,ok}});
   }
  }else if(from==='host'){
   connected=true;
   if(c.reset&&Number.isSafeInteger(c.rev)&&c.rev<rev){
    rows=[];rev=0;paint();
   }
   if(c.ack){
    if(pending.delete(c.ack)&&!c.ok)update(rows,'Slow down a bit, weh.');
   }else if(Array.isArray(c.list)&&Number.isSafeInteger(c.rev)&&c.rev>rev){
    const next=c.list.slice(-40).filter(r=>r&&r.n>rev&&typeof r.x==='string');
    if(!next.length||next.at(-1).n!==c.rev)return true;
    // Wait for heartbeat repair if a live delta arrived ahead of another.
    if(next[0].n!==rev+1&&next.length<40)return true;
    rows=rows.concat(next).slice(-40);rev=c.rev;
    for(const row of next)if(row.mine)pending.delete(row.i);
    paint();
   }
  }
  return true;
 }
 paint();
 return {receive,send,cursor};
}

export function roomChat(options){
 const key='ll-chat:'+options.game+':'+options.code;
 let history=[];
 try{
  if(options.host&&options.resume){
   const saved=JSON.parse(sessionStorage.getItem(key));
   if(Array.isArray(saved))history=saved;
  }
  else sessionStorage.removeItem(key);
 }catch{}
 const panel=chatPanel();
 let roomRows=[],mode='room',discussion;
 const wire=channel({...options,history,save(rows){
  try{sessionStorage.setItem(key,JSON.stringify(rows))}catch{}
 },update(rows,error){
  roomRows=rows;
  if(mode==='room')panel.paint(rows,error);
 }});
 panel.submit=x=>mode==='room'?wire.send(x):discussion(x);
 return {...wire,mount(button,view){
  const next=view?'discussion':'room';
  if(next!==mode){panel.reset();mode=next}
  discussion=view?.send;
  panel.mount(button,view?.readOnly,view?90:140);
  panel.paint(view?.rows||roomRows);
 },hide(){mode='hidden';panel.reset();panel.button.remove()},destroy(){panel.destroy()}};
}

export function chatPanel({onClose=()=>{},avatarURL}={}){
 const button=document.createElement('button'),box=document.createElement('dialog');
 button.type='button';button.className='ll-chat-button';button.setAttribute('aria-haspopup','dialog');
 box.className='ll-chat';box.setAttribute('aria-label','Room chat');
 box.innerHTML='<div class="lc-top"><strong>Room chat</strong><button type="button" autofocus>Close</button></div><div class="lc-log" role="log" aria-live="polite"></div><small role="status"></small><form><div class="lc-quick"></div><div class="lc-row"><input aria-label="Message" placeholder="Say something…" enterkeyhint="send" autocomplete="off"><button>Send</button></div></form>';
 document.body.append(box);
 const [close,log,status,form]=[box.querySelector('button'),box.querySelector('.lc-log'),box.querySelector('small'),box.querySelector('form')];
 const quick=form.firstChild,input=form.querySelector('input'),vv=window.visualViewport;
 let unread=0,last='',lastPending='',initial=true;
 const label=()=>{button.textContent='Chat'+(unread?' '+(unread>9?'9+':unread):'');button.setAttribute('aria-expanded',String(box.open))};
 const fit=()=>{
  if(!box.open||!vv)return;
  const follow=log.scrollHeight-log.scrollTop-log.clientHeight<60;
  box.style.top=vv.offsetTop+vv.height/2+'px';
  box.style.height=Math.min(440,vv.height-24)+'px';
  if(follow)bottom();
 };
 const bottom=()=>{log.scrollTop=log.scrollHeight};
 button.onclick=()=>{unread=0;box.showModal();fit();bottom();label()};
 close.onclick=()=>box.close();
 box.onclose=()=>{input.blur();label();onClose()};
 vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);
 const allow=limiter();
 function submit(text){
  const x=cleanChat(text);
  if(!x||form.hidden)return false;
  if(!allow('me')||!panel.submit(x)){status.textContent='Give it a moment, then try again.';return false}
  status.textContent='';return true;
 }
 for(const text of QUICK){
  const b=document.createElement('button');b.type='button';b.textContent=text;
  b.onclick=()=>submit(text);quick.append(b);
 }
 form.onmousedown=e=>{if(document.activeElement===input&&e.target.closest('button'))e.preventDefault()};
 form.onsubmit=e=>{e.preventDefault();if(submit(input.value))input.value=''};
 const panel={button, get open(){return box.open},close(){if(box.open)box.close()},mount(parent,readOnly,max){
  if(parent&&button.parentNode!==parent)parent.append(button);
  input.maxLength=max;form.hidden=!!readOnly;label();
 },paint(rows,error,pending=[]){
  if(error)status.textContent=error;
  const stamp=rows.at(-1)?.i||'';
  const pendingStamp=pending.map(m=>m.i+':'+!!m.bad).join(',');
  if(stamp===last&&pendingStamp===lastPending&&!initial)return;
  const start=rows.findIndex(m=>m.i===last)+1;
  if(!initial&&rows.slice(start).some(m=>!m.mine)){
   sound.cue('chat');
   if(!box.open)unread+=rows.slice(start).filter(m=>!m.mine).length;
  }
  initial=false;last=stamp;lastPending=pendingStamp;label();
  const follow=log.scrollHeight-log.clientHeight-log.scrollTop<60||rows.at(-1)?.mine;
  log.replaceChildren();
  if(!rows.length&&!pending.length)log.textContent='No messages yet.';
  for(const m of rows){
   const row=document.createElement('div'),img=document.createElement('img'),body=document.createElement('p');
   row.className=m.mine?'lc-mine':'';
   const a=Number.isInteger(m.ava)&&m.ava>=4&&m.ava<=9?m.ava:4;
   img.src=avatarURL?.(m)||new URL('../img/ava-'+a+'.webp',import.meta.url);img.alt='';
   const name=document.createElement('b'),time=document.createElement('time');
   name.textContent=cleanChat(m.name).slice(0,24);time.textContent=chatTime(m.at);
   body.append(name,time,document.createElement('br'),cleanChat(m.x));
   row.append(img,body);log.append(row);
  }
  for(const m of pending){
   const row=document.createElement('div'),body=document.createElement('p'),status=document.createElement('small');
   row.className='lc-mine lc-pending';body.textContent=cleanChat(m.x);
   status.textContent=m.bad?'Not sent':'Sending…';
   body.append(document.createElement('br'),status);
   if(m.bad&&m.retry){const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.onclick=m.retry;body.append(retry)}
   row.append(body);log.append(row);
  }
  if(follow||pending.length)bottom();
 },reset(){
  box.close();input.value='';status.textContent='';initial=true;last='';unread=0;label();
 },destroy(){
  vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);
  box.close();box.remove();button.remove();
 }};
 return panel;
}

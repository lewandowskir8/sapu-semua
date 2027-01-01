import {relay,hostRoom,wait,roomCode} from '../shared/network.mjs'
import {roomChat} from '../shared/chat.mjs'
import {AVN} from '../shared/illustrations.mjs'
import {start,apply} from './engine.mjs'
import {tick} from './bots.mjs'

const prefix='jutawan/v2/', key='jutawan-seat-v2'
export const codeOf=x=>roomCode(x,'jutawan')
export function saved(){
  try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}
}
const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('localRelay')==='1'
async function loopback(name,id,receive){
  const bc=new BroadcastChannel(name)
  bc.onmessage=({data})=>{if(data.to===id)receive(data.from,data.msg)}
  return {ready:Promise.resolve(),send:(to,msg)=>bc.postMessage({to,msg,from:id}),close:()=>bc.close()}
}
const transport=local?loopback:relay
const bots=['Bot Din','Bot Mimi','Bot Jo']
function fill(roster,count){
  return roster.concat(bots.slice(0,count).map((name,i)=>({name,bot:true,id:'bot'+i,ava:i})))
}
export function session(draw,notice){
  let link,chat,data,id,token,host,solo,code,profile,last=0,serial=0,keys={},seen={},busy=false
  let pending,stamp=0
  const guests=()=>data.roster.filter(p=>p.id!=='host')
  function save(){
    if(solo||!code)return
    try{sessionStorage.setItem(key,JSON.stringify({id,token,code,profile,...host?{data,keys}:{}}))}catch{}
  }
  function show(time=Date.now()){
    draw({data,id,host,solo,code,time})
  }
  function send(to){
    link.send(to,{snapshot:data,time:Date.now()})
  }
  function publish(){
    data.seq++
    save()
    show()
    if(!solo)guests().forEach(p=>send(p.id))
  }
  function play(from,action){
    const s=data.game
    if(!s||!apply(s,s.players.findIndex(p=>p.id===from),action))return false
    publish()
    return true
  }
  function receive(from,m){
    if(!m||!link)return
    if(!host){
      if(from!=='host')return
      if(chat?.receive(from,m))return
      if(m.error){pending=null;notice(m.error);return}
      if(!m.snapshot||!m.snapshot.roster?.some(p=>p.id===id)||m.snapshot.seq<data.seq)return
      last=Date.now()
      if(m.snapshot.seq===data.seq)return
      data=m.snapshot
      pending=null
      save()
      show(m.time)
      return
    }
    if(!/^[a-f0-9-]{36}$/.test(from)||typeof m.token!=='string'||m.token.length!==36)return
    if(!keys[from]){
      if(!m.hello)return
      if(data.game||data.roster.length+data.bots>=data.seats){
        link.send(from,{error:'Room full or already playing.'})
        return
      }
      const name=String(m.hello.name||'Guest').trim().slice(0,14)||'Guest',ava=m.hello.ava
      data.roster.push({id:from,name,ava:Number.isInteger(ava)&&ava>=4&&ava<AVN.length?ava:4})
      keys[from]=m.token
      seen[from]=Date.now()
      publish()
    }
    if(m.token!==keys[from])return
    seen[from]=Date.now()
    if(chat?.receive(from,m))return
    if(m.leave&&!data.game){
      data.roster=data.roster.filter(p=>p.id!==from)
      delete keys[from]
      publish()
    }else if(m.action){
      if(!play(from,m.action)){
        send(from)
        link.send(from,{error:'Move expired. Check the board.'})
      }
    }else if(m.hello)send(from)
  }
  function hello(){
    link.send('host',{token,hello:profile,chatSince:chat.cursor()})
  }
  async function connect(kind,person,options={},room='',resume=null){
    if(busy||link||solo)return
    busy=true
    const generation=++serial
    host=kind!=='join'
    solo=kind==='solo'
    code=room
    id=resume?.id||(host?'host':crypto.randomUUID())
    token=resume?.token||crypto.randomUUID()
    profile=resume?.profile||{name:person.name,ava:person.ava}
    keys=resume?.keys||{}
    seen={}
    data=resume?.data||{...options,seq:host?0:-1,roster:host?[{...profile,id}]:[],game:null}
    last=Date.now()
    try{
      if(solo){begin();return}
      const pipe=host?await hostRoom(prefix,id,receive,code,transport):await transport(prefix+code,id,receive)
      if(generation!==serial){pipe.close();return}
      link=pipe
      await wait(pipe.ready,15000,'Relay unavailable. Try solo or reconnect.')
      if(generation!==serial)return
      if(host)code=link.code
      chat=roomChat({game:'jutawan',code,host,self:id,resume:!!resume,players:()=>data.roster,
        link:{send:(to,msg)=>link.send(to,host?msg:{...msg,token})}})
      chat.mount(document.getElementById('chat'))
      if(host)publish()
      else hello()
    }catch(e){
      if(generation===serial){link?.close();link=null;throw e}
    }finally{if(generation===serial)busy=false}
  }
  function begin(){
    if(!host||!data||data.game?.winner===null)return
    const roster=fill(data.roster,data.bots)
    if(roster.length<2||roster.length>data.seats)return
    data.game=start(roster,data.cfg,Date.now(),Math.random,(data.game?.match||0)+1)
    publish()
  }
  function act(action){
    if(host){if(!play(id,action))notice('Move expired or unavailable.')}
    else if(!pending){
      pending={action,token}
      stamp=Date.now()
      link.send('host',pending)
    }
  }
  function leave(){
    if(host&&link&&data)guests().forEach(p=>link.send(p.id,{error:'Host left. Leave this room to play again.'}))
    if(!host)link?.send('host',{leave:true,token})
    if(!solo)try{sessionStorage.removeItem(key)}catch{}
    serial++
    const pipe=link
    setTimeout(()=>pipe?.close(),180)
    chat?.destroy()
    link=chat=data=pending=null
    busy=solo=false
  }
  setInterval(()=>{
    if(!data||busy)return
    if(host&&data.game){
      const s=data.game
      if(data.away?.includes(s.players[s.active].id)&&s.phase!=='over'&&s.phase!=='auction')s.deadline=Math.min(s.deadline,s.ready+2000)
      if(tick(s))publish()
    }
    if(pending&&Date.now()-stamp>1600){pending=null;hello()}
  },100)
  setInterval(()=>{
    if(!link||busy)return
    if(host){
      const away=guests().filter(p=>Date.now()-(seen[p.id]??(seen[p.id]=Date.now()))>8500).map(p=>p.id)
      if(String(data.away||[])!==String(away)){data.away=away;publish()}
    }else{
      hello()
      if(Date.now()-last>8500)notice('Reconnecting… Keep the host tab open.')
    }
  },2500)
  return {connect,begin,act,leave,addBot(){
    if(host&&!data.game&&data.roster.length+data.bots<data.seats){data.bots++;publish()}
  },removeBot(){
    if(host&&!data.game&&data.bots){data.bots--;publish()}
  }}
}


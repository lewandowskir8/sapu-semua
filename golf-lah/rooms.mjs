import { ROOM_TIMES } from '../shared/rooms-ui.mjs?v=2027010214';
import { relay, hostRoom, wait, rid, roomCode } from '../shared/network.mjs?v=2027010214';
const PREFIX='golf-lah-v3/';
const KEY='golf-lah-seat-v3';
const now=()=>Date.now();
const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY));}catch{return null;}};
const save=v=>{try{if(v)sessionStorage.setItem(KEY,JSON.stringify(v));else sessionStorage.removeItem(KEY);}catch{}};
export function savedSeat(){return read();}
export function clearSeat(){save(null);}
export function parseCode(v){return roomCode(v,'golf');}
export function makeId(){return rid();}
export function localTransport(namespace,mine,receive){
  const bc=new BroadcastChannel(namespace);
  bc.onmessage=e=>{if(e.data?.to===mine)receive(e.data.from,e.data.packet);};
  return Promise.resolve({ready:Promise.resolve(),send(to,packet){bc.postMessage({from:mine,to,packet});return Promise.resolve();},close(){bc.close();}});
}
export async function openRoom(asHost,code,id,receive,local=false){
  const open=local?localTransport:relay;
  let pipe;
  try{
    pipe=asHost?await hostRoom(PREFIX,'host',receive,code,open):await open(PREFIX+code,id,receive);
    await wait(pipe.ready,ROOM_TIMES.connect,'Could not reach the room relay.');
    return pipe;
  }catch(e){pipe?.close();throw e;}
}
export function persistSeat(data){save({...data,updated:now()});}

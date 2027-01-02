// Presentation only. Rotate public seating, never touch engine turn order.
import {AVN,ava} from '../shared/illustrations.mjs?v=2027010211';
export function seatLayout(players,self){
 const at=players.findIndex(p=>p.id===self);
 if(at<0)return [];
 const rotated=[...players.slice(at),...players.slice(0,at)];
 const roles=players.length===4?['self','left','opposite','right']:['self','far-left','far-right'];
 return rotated.map((player,i)=>({player,position:roles[i]||'opposite'}));
}
export function avatarIndex(p){
 if(Number.isInteger(p.ava)&&p.ava>=0&&p.ava<AVN.length)return p.ava;
 return p.bot?Math.max(0,(Number(String(p.id).split('-').at(-1))||1)-1)%4:4;
}
export const avatarHTML=p=>ava(avatarIndex(p)).replace('src="img/','src="../img/');
export function handColumns(count){return Math.max(1,Math.ceil(count/Math.ceil(Math.max(1,count)/9)))}
export function fanPosition(index,count){
 const cols=handColumns(count),row=Math.floor(index/cols),size=Math.min(cols,count-row*cols),col=index%cols;
 const offset=col-(size-1)/2, normalized=offset/Math.max(1,(size-1)/2);
 return {tilt:normalized*4,lift:Math.abs(normalized)*3};
}

// Public action cues only: no hand inspection or strength-dependent reaction.
export function avatarMotion(current,player,previous){
 const place=current.finishOrder?.indexOf(player.id)??-1;
 const pose=place>=0?'spectating':current.phase==='play'&&current.turn===player.id?'thinking':'holding';
 let reaction='';
 if(current.phase==='arrange'&&previous?.round!==current.round)reaction='receive';
 else if(previous?.round===current.round&&current.version>previous.version){
  const last=current.history?.at(-1),old=previous.history?.at(-1);
  if(current.phase==='end'&&previous.phase!=='end')reaction=current.winner===player.id?'win':'lose';
  else if(place>=0&&!previous.finishOrder?.includes(player.id))reaction=place===0?'win':'finish';
  else if(last?.id===player.id&&JSON.stringify(last)!==JSON.stringify(old))reaction=last.cards.length?'play':'pass';
 }
 return {pose,reaction};
}

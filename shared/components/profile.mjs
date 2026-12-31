import {AVN,AVC,ava} from '../illustrations.mjs';
export const validPicture=x=>typeof x==='string'&&x.length<30000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x)?x:null;
const avatarRoot=new URL('../../img/',import.meta.url);
// Caller owns the game-specific fallback, name limit and storage adapter.
export function mountProfile({avatars,name,file,profile,save=()=>{},fallback='',error=()=>{}}){
 const current=()=>name.value.trim().slice(0,name.maxLength>0?name.maxLength:18);
 function commitName(defaultName=fallback){
  profile.name=current()||defaultName||AVN[profile.ava];save();return profile.name
 }
 function render(){
  avatars.replaceChildren();
  for(let i=4;i<AVN.length;i++){
   const button=document.createElement('button');button.type='button';button.dataset.av=i;
   button.setAttribute('aria-label',AVN[i]);button.setAttribute('aria-pressed',String(!profile.pic&&i===profile.ava));
   button.innerHTML=ava(i).replace('src="img/','src="'+avatarRoot.href);
   button.onclick=()=>{profile.ava=i;delete profile.pic;save();render()};avatars.append(button)
  }
  const own=document.createElement('button');own.type='button';own.id='own';own.className='ll-own';own.setAttribute('aria-label','Use my own picture');
  const pic=validPicture(profile.pic);own.setAttribute('aria-pressed',String(!!pic));
  if(pic){const img=document.createElement('img');img.src=pic;img.alt='';img.style.background=AVC[profile.ava];own.append(img)}else own.textContent='+';
  own.onclick=()=>file.click();avatars.append(own);
 }
 name.value=profile.name||fallback;
 name.addEventListener('change',()=>{if(current())commitName()});
 file.onchange=async event=>{
  const chosen=event.target.files[0];event.target.value='';if(!chosen)return;
  try{
   const bmp=await createImageBitmap(chosen),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),size=Math.min(bmp.width,bmp.height);
   canvas.width=canvas.height=112;
   const draw=()=>ctx.drawImage(bmp,(bmp.width-size)/2,(bmp.height-size)/2,size,size,0,0,112,112);
   draw();let url=canvas.toDataURL('image/webp',.8);
   if(!validPicture(url)){ctx.fillStyle=AVC[profile.ava];ctx.fillRect(0,0,112,112);draw();url=canvas.toDataURL('image/jpeg',.8)}
   bmp.close?.();if(!validPicture(url))throw new Error('Picture too large');
   profile.pic=url;save();render()
  }catch{error('Could not read that picture. Try a JPG or PNG.')}
 };
 render();return {commitName,render}
}

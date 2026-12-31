// Deterministic component behavior, no browser or live room required.
import assert from 'node:assert/strict';
import {mountProfile,validPicture} from '../shared/components/profile.mjs';
import {isDark,paintTheme,toggleTheme,bindHeader} from '../shared/components/header.mjs';
class Element{
 constructor(){this.children=[];this.attributes={};this.dataset={};this.style={};this.value='';this.maxLength=14}
 setAttribute(k,v){this.attributes[k]=v}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 addEventListener(k,v){this[k]=v}
 click(){this.onclick?.()}
}
const classList={night:false,toggle(k,state){this[k]=state??!this[k];return this[k]},contains(k){return !!this[k]}};
const theme=new Element(),audio=new Element(),meta={},data=new Map();
globalThis.document={documentElement:{classList},querySelector:()=>meta,querySelectorAll:()=>[theme],createElement:()=>new Element(),createTextNode:v=>v};
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
globalThis.matchMedia=()=>({matches:false});
globalThis.window={addEventListener(){}};
let opened=0;
bindHeader({querySelector:q=>q==='[data-ll-theme]'?theme:audio},{preferences:{muted:false},open:()=>opened++});
assert.equal(isDark(),false);theme.click();assert.equal(data.get('ssTheme'),'dark');assert(classList.night);
assert.equal(theme.attributes['aria-label'],'Switch to light mode');toggleTheme();assert(!classList.night);
data.set('ssTheme','dark');paintTheme();assert(classList.night);audio.click();assert.equal(opened,1);
const avatars=new Element(),name=new Element(),file=new Element();let saved=0;
const profile={name:'Kir',ava:4,token:'existing'};
const editor=mountProfile({avatars,name,file,profile,save:()=>saved++});
assert.equal(name.value,'Kir');assert.equal(avatars.children.length,7);
assert.equal(avatars.children[0].attributes['aria-pressed'],'true');
avatars.children[3].click();assert.equal(profile.ava,7);assert.equal(saved,1);
assert.equal(avatars.children[3].attributes['aria-pressed'],'true');
name.value='  Member  ';assert.equal(editor.commitName(),'Member');assert.equal(profile.name,'Member');
assert.equal(profile.token,'existing');name.value='';assert.equal(editor.commitName('Golfer'),'Golfer');
assert.equal(validPicture('javascript:alert(1)'),null);
assert.equal(validPicture('data:image/png;base64,AAAA'),'data:image/png;base64,AAAA');
console.log('PASS shared theme, sound binding, avatar selection, existing profile identity, name persistence, safe picture validation');

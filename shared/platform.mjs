import {AVN} from './illustrations.mjs?v=2026122607'
const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get:k=>{try{return JSON.parse(localStorage.getItem('jk-'+k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem('jk-'+k,JSON.stringify(v))}catch{}},del:k=>{try{localStorage.removeItem('jk-'+k)}catch{}}};
const INAPP=!!window.claude||/claude/.test(location.hostname);
const me=store.get('me')||{name:'',ava:4+(Math.random()*3|0),token:Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)};
if(!(me.ava>=4&&me.ava<AVN.length))me.ava=4+(me.ava|0)%3; // the drawn animals are only for bots now

const BUILD=window.lepakBuild;

export {$, esc, store, INAPP, me, BUILD}

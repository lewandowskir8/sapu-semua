import assert from 'node:assert/strict';
import {act,bot,cur,feeOf,dueOf,insertPlace,legal,makeDeck,newGame,timeUp,viewFor} from '../sapu/engine.mjs';

const ids=s=>[...s.deck,...s.disc,...s.players.flatMap(p=>[...p.hand,...p.bank,...Object.values(p.reg).flat(),...Object.values(p.mkt)])].map(c=>c.id).sort();
const all=makeDeck().map(c=>c.id).sort();
function table(n=2){
 const s=newGame(Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i})),{k:'regions',n:4,ev:false});
 for(const p of s.players){s.deck.push(...p.hand);p.hand=[]}
 s.left=3;const take=f=>s.deck.splice(s.deck.findIndex(typeof f==='string'?c=>c.k===f:f),1)[0];
 const p=cur(s),o=s.players.filter(q=>q!==p),give=(q,k)=>{const c=take(k);q.hand.push(c);return c},cash=(q,v)=>{const c=take(c=>c.t==='cash'&&c.v===v);q.bank.push(c);return c};
 return{s,p,o,take,give,cash};
}
{ // Duit Raya: every rival with anything on the table pays RM2, one is covered by Tak Nak!
 const {s,p,o,give,cash}=table(4);const c=give(p,'raya');assert.equal(legal(s,p,c),false);
 const a=cash(o[0],2);cash(o[1],5);give(o[1],'taknak');
 assert.equal(act(s,p.id,{t:'play',id:c.id}),undefined);assert.deepEqual(Object.keys(s.pend.w).sort(),[o[0].id,o[1].id].sort());
 assert.equal(act(s,o[1].id,{t:'reply',nope:1}),undefined);assert.equal(s.pend.w[p.id].need,'counter');
 assert.equal(act(s,o[0].id,{t:'reply',pay:[a.id]}),undefined);assert.equal(act(s,p.id,{t:'reply',ok:1}),undefined);
 assert.equal(s.pend,null);assert.equal(p.bank.length,1);assert.equal(o[1].bank.length,1);assert.equal(s.left,2);assert.deepEqual(ids(s),all);
}
{ // Tol Berganda: doubles one toll only, stacks, ends with the turn, and needs a toll card in hand
 const {s,p,o,take,give,cash}=table();insertPlace(p,'sb',take('kinabalu'));insertPlace(p,'sb',take('sipadan'));
 const g=give(p,'ganda');assert.equal(legal(s,p,g),false);const t=give(p,'tsbsw');cash(o[0],10);
 assert.equal(act(s,p.id,{t:'play',id:g.id}),undefined);assert.equal(feeOf(s,p,'sb'),3);assert.equal(dueOf(s,p,'sb'),6);assert.equal(viewFor(s,p.id).dbl,2);
 assert.equal(act(s,p.id,{t:'play',id:t.id,r:'sb'}),undefined);assert.equal(s.pend.w[o[0].id].due,6);assert.equal(dueOf(s,p,'sb'),3);assert.equal(s.left,1);
 const u=table();insertPlace(u.p,'sb',u.take('kinabalu'));u.give(u.p,'tone');const h=u.give(u.p,'ganda');act(u.s,u.p.id,{t:'play',id:h.id});act(u.s,u.p.id,{t:'end'});assert.equal(u.s.dbl,1);
 const v=table();insertPlace(v.p,'sb',v.take('kinabalu'));v.give(v.p,'tone');const k=v.give(v.p,'ganda');v.s.left=1;assert.equal(legal(v.s,v.p,k),false);
}
{ // Mall Besar: only on top of a Pasar Malam; both leave with a stolen region and close when it breaks
 const {s,p,o,take,give}=table();for(const k of ['mulu','kuching'])insertPlace(p,'sw',take(k));
 const m=give(p,'mall'),q=give(p,'pasar');assert.match(act(s,p.id,{t:'play',id:m.id,r:'sw'}),/No valid/);
 act(s,p.id,{t:'play',id:q.id,r:'sw'});assert.equal(feeOf(s,p,'sw'),7);assert.equal(act(s,p.id,{t:'play',id:m.id,r:'sw'}),undefined);assert.equal(feeOf(s,p,'sw'),11);
 act(s,p.id,{t:'end'});assert.equal(cur(s),o[0]);const x=give(o[0],'sapu'),card=p.reg.sw[0].id;
 act(s,o[0].id,{t:'play',id:x.id,to:p.id,card});act(s,p.id,{t:'reply',ok:1});assert.equal(feeOf(s,o[0],'sw'),11);assert.deepEqual(Object.keys(p.mkt),[]);
 const e=give(p,'gajah');s.left=0;act(s,o[0].id,{t:'end'});act(s,p.id,{t:'play',id:e.id,to:o[0].id,card});act(s,o[0].id,{t:'reply',ok:1});assert.deepEqual(Object.keys(o[0].mkt),[]);assert.deepEqual(ids(s),all);
}
{ // Tak Nak! against Tak Nak!, as long as the cards last
 const {s,p,o,take,give}=table();insertPlace(o[0],'sb',take('kinabalu'));const c=give(p,'rempit'),card=o[0].reg.sb[0].id;
 give(p,'taknak');give(o[0],'taknak');give(o[0],'taknak');
 act(s,p.id,{t:'play',id:c.id,to:o[0].id,card});act(s,o[0].id,{t:'reply',nope:1});
 assert.equal(act(s,o[0].id,{t:'reply',ok:1}),'Nothing to answer');
 assert.equal(act(s,p.id,{t:'reply',nope:1}),undefined);assert.equal(s.pend.w[o[0].id].need,'ok');
 assert.equal(act(s,o[0].id,{t:'reply',nope:1}),undefined);assert.equal(act(s,p.id,{t:'reply',nope:1}),'No Tak Nak! card');
 timeUp(s,[p.id]);assert.equal(s.pend,null);assert.equal(o[0].reg.sb.length,1);assert.equal(s.left,2);assert.equal(s.summary[o[0].id].blocked,1);assert.deepEqual(ids(s),all);
}
console.log('PASS Duit Raya, Tol Berganda, Mall Besar and Tak Nak! chains, with every card kept');

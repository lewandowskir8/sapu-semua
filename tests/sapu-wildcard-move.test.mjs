import assert from 'node:assert/strict';
import {act,bot,cur,insertPlace,makeDeck,newGame,undo,whereReg} from '../sapu/engine.mjs';

function fixture(key='wild',spare=false){
 const s=newGame([{id:'a',name:'A'},{id:'b',name:'B',bot:true}],{k:'stars',n:12,ev:false});
 for(const p of s.players){s.deck.push(...p.hand);p.hand=[]}
 const p=cur(s);
 const take=k=>s.deck.splice(s.deck.findIndex(c=>c.k===k),1)[0];
 insertPlace(p,'pg',take('george'));
 if(spare){insertPlace(p,'pg',take('bridge'));insertPlace(p,'pg',take('hill'))}
 insertPlace(p,'pk',take('kellie'));
 insertPlace(p,'sb',take('kinabalu'));
 const wild=take(key);insertPlace(p,'pg',wild);
 return {s,p,wild,move:{t:'move',id:wild.id,r:'pk'}};
}
const ids=s=>[...s.deck,...s.disc,...s.players.flatMap(p=>[...p.hand,...p.bank,...Object.values(p.reg).flat(),...Object.values(p.mkt)])].map(c=>c.id).sort();
for(const key of ['wild','pgpk']){
 const {s,p,wild,move}=fixture(key);
 const before=structuredClone(s);
 assert.equal(act(s,s.players.find(q=>q!==p).id,move),'Not your turn');
 assert.deepEqual(s,before);
 assert.equal(act(s,p.id,{...move,r:'pg'}),'Cannot move that');
 assert.deepEqual(s,before);
 if(key==='pgpk'){assert.equal(act(s,p.id,{...move,r:'sb'}),'Not one of its regions');assert.deepEqual(s,before)}
 assert.equal(act(s,p.id,move),undefined);
 assert.equal(s.left,2);assert.equal(whereReg(p,wild.id),'pk');
 assert.equal(s.log.at(-1).txt,'moves a Wildcard to Perak');
 assert.equal(s.un.at(-1).l.filter(x=>x[1].includes('moves a Wildcard')).length,1);
 const prev=undo({...structuredClone(s),deck:s.deck.length},s.un.at(-1));
 assert.equal(prev.left,3);assert.equal(whereReg(prev.players.find(q=>q.id===p.id),wild.id),'pg');
 s.left=1;
 assert.equal(act(s,p.id,{...move,r:'pg'}),undefined);
 assert.equal(s.left,0);assert.equal(whereReg(p,wild.id),'pg');
 const exhausted=structuredClone(s);
 assert.equal(act(s,p.id,move),'No moves left');assert.deepEqual(s,exhausted);
 assert.deepEqual(ids(s),makeDeck().map(c=>c.id).sort());
}
const {s,p,wild,move}=fixture('pgpk',true);
assert.deepEqual(bot(s,p.id),move);
assert.equal(act(s,p.id,bot(s,p.id)),undefined);assert.equal(s.left,2);assert.equal(whereReg(p,wild.id),'pk');
s.left=0;assert.deepEqual(bot(s,p.id),{t:'end'});
console.log('PASS universal and dual wildcards, bot relocation, zero moves, invalid targets, turn validation, replay, history and card conservation');

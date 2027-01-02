import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ROOM_TIMES,presence} from '../shared/rooms-ui.mjs';
let t=1e6;const here=presence(()=>t),step=(ms,ids=['a','b'])=>{let out;for(let i=0;i<ms;i+=2500){t+=2500;out=here.silent(ids)}return out};
here.silent(['a','b']);
assert.deepEqual(step(45000),[]);assert.deepEqual(step(2500),['a','b']);here.seen('a');assert.deepEqual(here.silent(['a','b']),['b']);
t+=60000;assert.deepEqual(here.silent(['a','b']),[],'a host phone that was asleep must not drop everyone');
// every room game takes its timings from the shared set
for(const f of ['sapu/game.mjs','sus/game.js','betul/game.js','harga/game.mjs','tai-ti/game.mjs','jutawan/rooms.mjs','golf-lah/rooms.mjs','golf-lah/prototype.mjs']){
 const s=readFileSync(new URL('../'+f,import.meta.url),'utf8');assert(s.includes('ROOM_TIMES.'),f);
 assert(!/wait\([^)]*ready,\s*\d{4,}/.test(s),f+' has its own connection timeout');
}
console.log('PASS shared room timings and silent-player rules');

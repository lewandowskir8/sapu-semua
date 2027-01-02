const assert=require('node:assert/strict'),E=require('../betul/engine.js'),bank=require('../betul/questions.js');
const cases=[];
function test(name,fn){fn();cases.push(name);console.log('PASS',name)}
const settings={...E.defaults,count:10};
function game(solo=false){const g=E.create('host','Kir',4,solo);if(!solo){assert(E.join(g,'guest','Member',5));g.players[1].ready=true}assert(E.start(g,'host',settings,bank,1000));return g}
function move(g,id,correct=true,time=g.started+100){let q=g.sequence[g.round];return E.answer(g,id,{match:g.match,round:g.round,option:correct?q.correctId:q.options.find(x=>x.id!==q.correctId).id},time)}
test('2000 questions, 18 categories, difficulty and Malaysian balance',()=>{
 assert(E.validateBank(bank));assert.equal(bank.length,2000);assert.equal(bank.filter(x=>x.malaysia).length,536);
 const counts=(items,key)=>Object.fromEntries([...new Set(items.map(q=>q[key]))].sort().map(v=>[v,items.filter(q=>q[key]===v).length]));
 assert.deepEqual(counts(bank,'category'),{"Animals & Nature":73,"Bahasa & Language":74,"Brands & Products":89,"Everyday Knowledge":74,"Food & Drinks":114,"Gaming":90,"History":49,"Logic & Common Sense":64,"Malaysia":190,"Malaysian Nostalgia":60,"Money & Finance":93,"Movies & TV":205,"Music":136,"Science":124,"Sports":250,"Technology":78,"Weird But True":30,"World Geography":207});
 assert.deepEqual(counts(bank,'difficulty'),{Easy:454,Medium:919,Hard:627});
 assert(bank.every(q=>/^https:\/\//.test(q.source)||q.source.startsWith('Calculation')));
});
test('generated packs use curated rivals; corrected facts stay corrected',()=>{
 const {peers}=require('../betul/review.js');
 for(const [family,sets] of Object.entries(peers)){
  const answers=new Set();
  for(const q of bank.filter(q=>q.family===family)){
   const answer=q.options.find(o=>o.id===q.correctId).text;answers.add(answer);
   if(answer==='Mehmet Kurtuluş')continue;
   assert.deepEqual(q.options.filter(o=>o.id!==q.correctId).map(o=>o.text),sets[answer],q.id+' lacks curated rivals');
  }
  for(const key of Object.keys(sets)){assert(answers.has(key),family+' unused set '+key);assert(sets[key].length===3&&new Set([key,...sets[key]]).size===4,key)}
 }
 const q=id=>bank.find(q=>q.id===id),answer=id=>q(id).options.find(o=>o.id===q(id).correctId).text;
 assert.equal(answer('facts4-album_artist-Q115374'),'Selena');
 assert.match(q('facts4-malaysia_films-Q6782509').text,/1965/);assert.match(q('facts4-malaysia_films-Q5313244').text,/2018/);assert.match(q('facts4-gaming-Q610968').text,/1983/);
 const options=text=>bank.find(q=>q.text.includes(text)).options.map(o=>o.text);
 assert(!options('cuisine is lontong').includes('Malaysia'));assert(!options('California roll').includes('Canada'));assert(!options('border with France').includes('Netherlands'));
 assert(bank.every(q=>new Set(q.options.map(o=>o.text.toLowerCase())).size===4));
});
test('browser packs load in order and match the Node bank',()=>{
 const fs=require('node:fs'),vm=require('node:vm');const ctx=vm.createContext({});
 for(const f of ['engine','review','packs/sports','packs/world','packs/facts','packs/mixed','questions']){
  vm.runInContext(fs.readFileSync(require.resolve('../betul/'+f+'.js'),'utf8'),ctx,{filename:f});
 }
 assert.equal(ctx.BetulQuestions.length,bank.length);
 assert.equal(JSON.stringify(ctx.BetulQuestions),JSON.stringify(bank));
 assert(ctx.BetulEngine.validateBank(ctx.BetulQuestions));
});
test('variety takes priority among equally fresh question families',()=>{
 const pool=bank.filter(q=>q.category==='Sports');
 const sequence=E.sequence({...E.defaults,count:30,categories:['Sports']},pool,[],()=>.42);
 assert.equal(sequence.length,30);
 assert(new Set(sequence.map(q=>q.family||q.id)).size>=12);
 for(const difficulty of ['Easy','Medium','Hard']){
  assert.equal(E.sequence({...E.defaults,count:30,categories:['Sports'],difficulty},bank).length,30);
 }
});
test('all modes of difficulty can build maximum-length matches, correct IDs survive shuffle',()=>{
 for(const difficulty of ['Easy','Medium','Hard','Mixed']){
  const set={...E.defaults,count:30,difficulty};
  for(let i=0;i<12;i++){const seq=E.sequence(set,bank);assert.equal(seq.length,30);assert.equal(new Set(seq.map(q=>q.id)).size,30);assert(seq.every(q=>difficulty==='Mixed'||q.difficulty===difficulty));for(const q of seq){const source=bank.find(x=>x.id===q.id);assert.equal(q.options.find(o=>o.id===q.correctId).text,source.options.find(o=>o.id===source.correctId).text)}}
 }
 for(const category of new Set(bank.map(q=>q.category))){const set={...E.defaults,count:10,categories:[category]};const seq=E.sequence(set,bank);assert.equal(seq.length,10);assert(seq.every(q=>q.category===category))}
});
test('2 to 12 players, capacity, duplicate name/id, start readiness',()=>{let g=E.create('host','Host',4);assert(!E.start(g,'host',settings,bank,0));for(let i=0;i<11;i++)assert(E.join(g,'p'+i,'P'+i,5));assert(!E.join(g,'extra','Extra',5));assert(!E.join(g,'p0','Other',4));assert(!E.start(g,'host',settings,bank,0));g.players.forEach(p=>p.ready=true);assert(E.start(g,'host',settings,bank,0));g.players.forEach(p=>assert(move(g,p.id)));assert.equal(g.phase,E.phases.ANSWER_REVEAL)});
test('score formula, disabled bonus and streak milestones',()=>{assert.equal(E.points(true,0,15000,1,true),1000);assert.equal(E.points(true,7500,15000,1,true),750);assert.equal(E.points(true,15000,15000,1,true),500);assert.equal(E.points(true,500,15000,3,false),1100);assert.equal(E.points(true,500,15000,5,false),1250);assert.equal(E.points(true,500,15000,10,false),1500);assert.equal(E.points(false,0,15000,10,true),0)});
test('reject duplicate, wrong round, pre-start and late answers; no leaked other selections',()=>{let g=game();assert(!move(g,'host',true,g.started-1));assert(!move(g,'guest',true,g.deadline));assert(!E.answer(g,'guest',{match:0,round:0,option:'0'},g.started));assert(move(g,'host'));assert(!move(g,'host'));let v=E.view(g,'guest');assert.equal(v.mine,null);assert.equal(v.rows,null);assert.equal(v.answered,1);assert(!('correctId' in v.question));assert(!('id' in v.question));assert(!('explanation' in v.question));assert(!('sequence' in v));assert(move(g,'guest',false));assert.equal(g.players[1].score,0);assert.equal(g.phase,E.phases.ANSWER_REVEAL);assert(!E.advance(g,g.deadline-1));assert(!move(g,'host'));assert(E.advance(g,g.deadline));assert(!E.advance(g,g.started))});
test('timeout, streak resets, no double scoring, review',()=>{let g=game(true);for(let i=0;i<3;i++){assert(move(g,'host'));assert(E.advance(g,g.deadline))}assert.equal(g.players[0].bestStreak,3);assert(E.advance(g,g.deadline));assert.equal(g.players[0].streak,0);assert.equal(g.history.length,4);assert.equal(g.history.at(-1).rows[0].earned,0);assert(!E.answer(g,'host',{match:g.match,round:g.round,option:'0'},g.deadline));assert(E.advance(g,g.deadline));for(let i=4;i<10;i++){assert(move(g,'host'));assert(E.advance(g,g.deadline))}assert.equal(g.phase,E.phases.GAME_OVER);assert.equal(E.view(g,'host').review.length,1)});
test('serialized state resumes and replay retains players, different sequence',()=>{let g=game();assert(move(g,'host'));g=JSON.parse(JSON.stringify(g));assert(!move(g,'host'));assert(move(g,'guest'));while(g.phase!==E.phases.GAME_OVER)E.advance(g,g.deadline);const old=g.previous;assert(E.start(g,'host',settings,bank,300000));assert.equal(g.players.length,2);assert.equal(g.match,2);assert(!g.previous.some(x=>old.includes(x)));assert.equal(g.players[0].score,0)});
test('settings validation, insufficient question pool, wrong host',()=>{let g=E.create('host','Kir',4,true);assert(!E.start(g,'other',settings,bank,0));assert(!E.start(g,'host',{...settings,count:99},bank,0));assert(!E.start(g,'host',{...settings,count:30,categories:['Gaming']},bank.filter(q=>q.category==='Gaming').slice(0,29),0));assert(!E.start(g,'host',{...settings,categories:['Fake']},bank,0));assert(E.start(g,'host',{...settings,difficulty:'Hard'},bank,0));assert(g.sequence.every(q=>q.difficulty==='Hard'))});
test('randomization: 100 matches without repeats or fixed correct positions',()=>{const position=new Set();for(let i=0;i<100;i++){const q=E.sequence({...E.defaults,count:30},bank);assert.equal(new Set(q.map(x=>x.id)).size,30);q.forEach(x=>position.add(x.correctId));assert.equal(q.filter(x=>x.malaysia).length,12)}assert.equal(position.size,4)});
test('end-game verdict matches score rank; only a sole winner celebrates',()=>{
 const result=(scores,me,solo=false)=>E.endResult({players:scores.map((score,i)=>({id:'p'+i,score})),me:'p'+me,match:1,solo},'ABCDEF');
 assert.equal(result([9007,8460],0).kind,'winner');assert.equal(result([9007,8460],0).celebrate,true);
 assert.equal(result([9007,8460],1).kind,'close');assert.equal(result([9007,8460],1).subtitle,'You finished 2nd!');assert.equal(result([9007,8460],1).celebrate,false);
 assert.equal(result([1000,900],1).kind,'close');assert.equal(result([1000,899],1).kind,'loser');
 assert.equal(result([1000,1000,900],0).kind,'draw');assert.equal(result([1000,1000,900],1).subtitle,'You tied for 1st!');assert.equal(result([1000,1000,900],1).celebrate,false);
 assert.equal(result([1000,1000,900],2).subtitle,'You finished 3rd!');
 assert.equal(result(Array.from({length:12},(_,i)=>1200-i*100),10).subtitle,'You finished 11th!');
 assert.equal(result([0,0],0).kind,'draw');assert.equal(result([2000],0,true).kind,'solo');assert.equal(result([2000],0,true).celebrate,false);
});
test('all 25 selected messages appear; same match selects same headline',()=>{
 const expected={"winner":["Pandai jugak kau ni!","Otak kau pakai turbo ke?","Google pun insecure.","Member lain jadi NPC.","Satu Malaysia bangga.","Bukan calang-calang.","Kau study ke cheat ni?","Main-main pun menang.","Confirm budak kelas depan.","Okay professor, relax."],"loser":["Fikir sebelum jawab ❌\nJawab sebelum fikir ✅","Otak masih buffering.","Muka confident, jawapan kelaut.","SPM dulu macam mana?","Nasib baik bukan exam.","Banyak potensi, belum unlock.","Jangan salahkan WiFi.","Ilmu ada, cuma tak keluar.","Otak dalam airplane mode.","Esok cuba lagi, hari ni jangan."],"close":["Sikit lagi weh!","Kalah tipis, sakit tebal."],"draw":["Dua-dua pandai ke dua-dua hentam?","Settle next round.","Dua otak, satu takhta."]};
 const groups={winner:[1000,900],loser:[800,1000],close:[900,1000],draw:[1000,1000]};
 for(const [kind,scores] of Object.entries(groups)){
  const seen=new Set();
  for(let match=1;match<=1000;match++){
   const v={players:scores.map((score,i)=>({id:'p'+i,score})),me:'p0',match,solo:false};
   const a=E.endResult(v,'ABCDEF'),b=E.endResult(v,'ABCDEF');
   assert.equal(a.kind,kind);assert.equal(a.headline,b.headline);assert(expected[kind].includes(a.headline));seen.add(a.headline);
  }
  assert.deepEqual([...seen].sort(),[...expected[kind]].sort());
 }
});
console.log(cases.length+' deterministic/scenario tests passed');

test('fresh solo rooms rotate through the whole bank',()=>{
 let saved;globalThis.localStorage={getItem:()=>saved,setItem:(k,v)=>saved=v};
 try{let used=new Set();for(let i=0;i<bank.length/10;i++){let g=game(true);for(let id of g.previous){assert(!used.has(id));used.add(id)}}assert.equal(used.size,bank.length);
 let a=game(true),b=game(true);assert(!b.previous.some(id=>a.previous.includes(id)))}finally{delete globalThis.localStorage}
});

// Siapa Sus? Host owns the case. Each player receives only their own clue card.
(({roomsUI,sound,timers,roomChat,limiter,relay,wait,roomCode,hostRoom,esc,shuffle,ava,profile,profileMarkup,bindLobbyProfile})=>{
const packs={
'Malaysian food & drinks':'Rendang/Kurma,Satay/Lokching,Laksa/Laksam,Cendol/ABC,Murtabak/Thosai,Karipap/Samosa,Durian/Cempedak,Bandung/Sirap,Kopi/Teh,Bubur/Sup,Rojak/Pasembur,Ketupat/Lemang,Kuih/Biskut,Sambal/Budu,Belacan/Cencaluk,Putu/Lopes,Serunding/Sambal,Tempe/Tauhu,Papadom/Keropok,Paratha/Chapati',
'Malaysian places':'Penang/Langkawi,Genting/Cameron,Melaka/Ipoh,Kuching/Miri,Perlis/Kedah,Redang/Tioman,Sabah/Sarawak,Putrajaya/Cyberjaya,Kuantan/Temerloh,Perak/Selangor,Seremban/Segamat,Bintulu/Sibu,Taiping/Kampar,Semporna/Sandakan,Klang/Rawang,Kluang/Pontian,Segamat/Muar,Sitiawan/Lumut,Kajang/Bangi,Besut/Setiu',
'Football':'Goalkeeper/Defender,Penalty/Offside,Striker/Winger,Referee/Coach,Header/Volley,Dribble/Tackle,Goalpost/Crossbar,Corner/Penalty,Boots/Gloves,Assist/Goal,Stadium/Arena,Captain/Manager,Substitute/Reserve,Formation/Tactics,League/Cup,Winger/Fullback,Derby/Rivalry,Transfer/Loan,Fixture/Match,Championship/Tournament',
'Movies & TV':'Titanic/Avatar,Shrek/Madagascar,BoBoiBoy/Mechamato,Nemo/Dory,Batman/Superman,Frozen/Moana,Friends/Seinfeld,Interstellar/Inception,Jaws/Godzilla,Rocky/Rambo,Aladdin/Hercules,Cinderella/Rapunzel,Hulk/Venom,Wednesday/Beetlejuice,Ultraman/Doraemon,Cars/Planes,Coco/Encanto,Brave/Tangled,Dumbo/Bambi,Ponyo/Totoro',
'Gaming':'Minecraft/Roblox,PlayStation/Xbox,Tetris/Snake,Valorant/Overwatch,Fortnite/PUBG,Joystick/Controller,Checkpoint/Tutorial,Speedrun/Walkthrough,Keyboard/Mouse,Ping/Lag,Steam/Epic,Respawn/Revive,Inventory/Backpack,Quest/Mission,Console/PC,Terraria/Starbound,Portal/Hades,Diablo/Warcraft,Crafting/Mining,Multiplayer/Singleplayer',
'Malaysian childhood':'Congkak/Gasing,Wau/Layang,Guli/Galah,Kantin/Koperasi,Pengawas/Monitor,Pemadam/Pensel,Tabung/Syiling,Uniform/Kasut,Kapur/Papan,Perhimpunan/Perarakan,Beg/Dompet,Loceng/Wisel,Bas/Van,Sekolah/Tadika,Guru/Murid,Getah/Guli,Papan/Kapur,Tadika/Taska,Beca/Bas,Hadiah/Trofi',
'Malaysian brands':'Proton/Perodua,Maybank/CIMB,Petronas/BHPetrol,AirAsia/Firefly,Mamee/Ramly,Padini/Vincci,Mydin/Speedmart,Habib/Tomei,Marrybrown/SugarBun,BONIA/Sembonia,Boost/MAE,Maxis/Celcom,GDex/Citylink,Julie/Munchys,Spritzer/Cactus,Astro/Unifi,Takaful/Etiqa,Khind/Pensonic,Ogawa/Gintell,Hovid/Pharmaniaga',
'Malaysian slang':'Lepak/Santai,Tapau/Bungkus,Paiseh/Malu,Kantoi/Tertangkap,Kiasu/Kiasi,Alamak/Aduh,Mantap/Padu,Onz/Settle,Gerak/Chow,Mamak/Kopitiam,Member/Bro,Perasan/Bajet,Blur/Loading,Belanja/Payung,Sempoi/Steady,Gempak/Padu,Pedas/Panas,Kecoh/Havoc,Cun/Lawa,Chill/Santai',
'Animals':'Tiger/Leopard,Orangutan/Gorilla,Tapir/Anteater,Crocodile/Alligator,Cat/Rabbit,Goat/Sheep,Hornbill/Toucan,Elephant/Rhino,Whale/Dolphin,Shark/Stingray,Otter/Beaver,Frog/Toad,Gecko/Chameleon,Penguin/Puffin,Cow/Buffalo,Panda/Koala,Lizard/Snake,Crab/Lobster,Flamingo/Stork,Peacock/Pheasant',
'Everyday objects':'Fork/Spoon,Toothbrush/Comb,Plate/Bowl,Charger/Adapter,Pillow/Blanket,Wallet/Handbag,Slippers/Sandals,Key/Padlock,Cup/Bottle,Fridge/Freezer,Mirror/Window,Table/Chair,Watch/Clock,Scissors/Knife,Soap/Shampoo,Spectacles/Goggles,Stapler/Clip,Broom/Mop,Kettle/Teapot,Helmet/Cap',
'Occupations':'Doctor/Nurse,Chef/Baker,Pilot/Captain,Teacher/Lecturer,Accountant/Auditor,Architect/Engineer,Actor/Director,Lawyer/Judge,Photographer/Videographer,Mechanic/Electrician,Farmer/Fisherman,Dentist/Pharmacist,Barber/Hairdresser,Cashier/Waiter,Firefighter/Policeman,Plumber/Carpenter,Scientist/Researcher,Writer/Journalist,Butcher/Fishmonger,Coach/Trainer',
'General knowledge':'Merdeka/Proclamation,Equator/Tropics,Moon/Sun,Mars/Venus,Earthquake/Volcano,River/Lake,Pacific/Atlantic,Triangle/Square,Gold/Silver,Compass/Map,Desert/Rainforest,Thunder/Lightning,Gravity/Magnetism,History/Geography,Diamond/Crystal,Mercury/Jupiter,Velocity/Acceleration,Oxygen/Hydrogen,Geyser/Waterfall,Glacier/Iceberg',
'Random & unhinged':'Selipar/Kasut,Myvi/Axia,Kucing/Harimau,Roti/Biskut,Wifi/Hotspot,Karaoke/Mikrofon,Bateri/Charger,Group/Status,Stokin/Seluar,Sambal/Kicap,Monyet/Ayam,Lipas/Cicak,Dompet/Kunci,Ngantuk/Penat,Prank/Scam,Parking/Saman,Seluar/Kain,Kipas/Aircond,Pedas/Masam,Kompaun/Saman'
};
// Difficulty is based on familiarity and how closely the two words are related.
const easyPacks=[
'Roti/Kuih,Ayam/Ikan,Nasi/Mee,Air/Jus,Susu/Kopi,Durian/Mangga',
'Kedah/Perlis,Penang/Melaka,Johor/Pahang,Sabah/Sarawak,Ipoh/Taiping,Klang/Rawang',
'Ball/Boots,Goal/Save,Coach/Referee,Team/Club,Pitch/Stadium,Score/Assist',
'Batman/Hulk,Shrek/Fiona,Elsa/Anna,Mario/Luigi,Nemo/Dory,Barbie/Ken',
'Minecraft/Roblox,Mouse/Keyboard,Game/Level,Console/Computer,Player/Enemy,Win/Lose',
'Sekolah/Kelas,Buku/Pensel,Kasut/Stokin,Guru/Murid,Bas/Van,Beg/Dompet',
'Proton/Perodua,Maybank/CIMB,Petronas/BHPetrol,Mamee/Ramly,Marrybrown/SugarBun,Maxis/Celcom',
'Boleh/Onz,Member/Kawan,Alamak/Aduh,Tapau/Bungkus,Best/Mantap,Lepak/Santai',
'Cat/Dog,Tiger/Lion,Duck/Chicken,Monkey/Gorilla,Shark/Whale,Ant/Bee',
'Phone/Tablet,Chair/Table,Book/Paper,Door/Window,Cup/Plate,Pen/Pencil',
'Teacher/Lecturer,Doctor/Nurse,Chef/Waiter,Driver/Pilot,Police/Soldier,Farmer/Fisherman',
'Sun/Moon,Earth/Mars,Ocean/River,Fire/Water,Gold/Silver,Square/Circle',
'Myvi/Axia,Lipas/Cicak,Selipar/Kasut,Kucing/Ayam,Kopi/Teh,Tidur/Mandi'
];
const hardPacks=[
'Laksam/Laksa,Tempoyak/Budu,Pekasam/Cencaluk,Bahulu/Kapit,Akok/Bahulu,Kerabu/Ulam',
'Kapit/Belaga,Marudi/Limbang,Raub/Bentong,Gerik/Lenggong,Cyberjaya/Putrajaya,Labuan/Langkawi',
'Sweeper/Libero,Pressing/Marking,Volley/Header,Nutmeg/Dribble,Trapping/Control,Counterattack/Transition',
'Memento/Inception,Alien/Predator,Amelie/Chocolat,Paddington/Winnie,Coraline/Paranorman,Kaiju/Godzilla',
'Hitbox/Hurtbox,Parry/Dodge,Latency/Jitter,Mod/Plugin,Texture/Shader,Emulator/Simulator',
'Kelereng/Guli,Galah/Congkak,Buku/Nota,Kapas/Kapur,Kapur/Krayon,Lencana/Pin',
'Padini/Vincci,Sembonia/BONIA,Habib/Tomei,Spritzer/Cactus,Mydin/Econsave,GDex/Pos',
'Kiasu/Kiasi,Sempoi/Santai,Poyo/Bajet,Kantoi/Terbongkar,Geram/Bengang,Selamba/Sempoi',
'Gecko/Skink,Porpoise/Dolphin,Stoat/Weasel,Alligator/Caiman,Bonobo/Chimpanzee,Termite/Ant',
'Caliper/Ruler,Thermos/Flask,Router/Modem,Strainer/Sieve,Spatula/Ladle,Awl/Needle',
'Optician/Optometrist,Actuary/Accountant,Editor/Proofreader,Curator/Archivist,Surveyor/Planner,Technician/Mechanic',
'Mitosis/Meiosis,Stalactite/Stalagmite,Latitude/Longitude,Solstice/Equinox,Granite/Basalt,Refraction/Reflection',
'Bluetooth/NFC,Emoji/Sticker,Scam/Phishing,Spam/Flood,Lag/Buffer,Prank/Prop'
];
const reactions=['👀','🤨'];
const categories=Object.keys(packs);
const clean=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):'';
const norm=x=>clean(x).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const oneWord=x=>/^[\p{L}\p{N}]+$/u.test(x)&&x.length<=45;
const choose=a=>a[Math.floor(Math.random()*a.length)];
const publicSeat=p=>({name:p.name,ava:p.ava});
const maxSpies=n=>Math.min(5,Math.max(1,Math.floor((n-1)/2)));
function deal(g,options){
 const difficulty=options.difficulty||'normal';
 const pool=options.cats.flatMap(cat=>{
  const index=categories.indexOf(cat);
  const words=cat==='Custom'?options.custom:(difficulty==='easy'?easyPacks[index]:difficulty==='hard'?hardPacks[index]:packs[cat]).split(',');
  return words.map(pair=>({cat,pair,key:pair.split('/').map(norm).sort().join('/')}));
 });
 const pairKeys=new Set();const unique=pool.filter(x=>!pairKeys.has(x.key)&&pairKeys.add(x.key));
 const fresh=unique.filter(x=>!g.used.includes(x.key));
 if(!fresh.length){const keys=new Set(unique.map(x=>x.key));g.used=g.used.filter(k=>!keys.has(k))}
 const {cat,pair,key}=choose(fresh.length?fresh:unique);
 g.used.push(key);
 const [word,decoy]=shuffle(pair.split('/'));
 const order=shuffle(g.players.map((_,i)=>i));
 Object.assign(g,{options,word,decoy,cat,spies:shuffle([...order]).slice(0,options.count),out:[],order,log:[],ready:[],chat:[],round:g.round+1,lap:1,cluePass:1,result:null,counts:null});
 g.reactions={};g.caseStats=g.players.map(()=>({correct:0,fitnah:0}));
 phase(g,'cards');
}
function phase(g,name){
 g.phase=name;if(!['vote','runoff'].includes(name))g.chat=[];g.step++;g.pos=0;g.votes={};
 g.until=['clues','defence'].includes(name)?timers.deadlineAfter(g.options.seconds,Date.now()):0;
}
function discuss(g,next){
 g.afterDiscussion=next;
 phase(g,'discuss');
}
function finishDiscussion(g){
 if(g.afterDiscussion==='clues'){
  g.cluePass++;g.lap++;g.order=shuffle(g.order);
 }
 phase(g,g.afterDiscussion);
}
function finish(g,win,reason){
 g.stats ||= {};
 g.players.forEach((p,i)=>{
  const spy=g.spies.includes(i);
  const row=g.stats[p.seat] ||= {played:0,wins:0,spyWins:0,correct:0,fitnah:0};
  row.played++;if(spy===win)row.wins++;
  if(spy&&win)row.spyWins++;
  row.correct+=g.caseStats[i].correct;row.fitnah+=g.caseStats[i].fitnah;
 });
 const awards=[];
 if(win)awards.push({name:'Raja Kelentong',ids:g.spies,detail:'Successfully fooled the detectives'});
 for(const [name,key,detail] of [['Sherlock Shopee','correct','Most correct accusations'],['Mangsa Fitnah','fitnah','Most innocent votes received']]){
  const high=Math.max(...g.caseStats.map(x=>x[key]));
  if(high)awards.push({name,ids:g.caseStats.flatMap((x,i)=>x[key]===high?[i]:[]),detail:detail+' ('+high+')'});
 }
 g.result={win,reason,word:g.word,decoy:g.options.confuse?g.decoy:null,spies:g.spies,awards};
 phase(g,'end');
}
function check(g){
 const spies=g.spies.filter(i=>!g.out.includes(i)).length;
 if(!spies)finish(g,false,'All impostors caught!');
 else if(spies*2>=g.order.length)finish(g,true,'The impostors matched the detectives in numbers.');
 else {g.lap++;g.cluePass=1;g.order=shuffle(g.order);phase(g,'clues')}
}
function advance(g,i,m,expired=false){
 if(m.step!==g.step||!g.players[i]||g.out.includes(i)&&!(i===0&&g.phase==='discuss'&&m.kind==='continue'))return false;
 const text=clean(m.text).slice(0,90);
 if(g.phase==='cards'&&m.kind==='ready'&&!g.ready.includes(i)){
  g.ready.push(i);
  if(g.ready.length===g.players.length)phase(g,'clues');
 }else if(['clues','defence'].includes(g.phase)&&m.kind==='clue'){
  const order=g.phase==='defence'?g.tied:g.order;
  if(g.until&&Date.now()>=g.until&&!expired)return false;
  if(order[g.pos]!==i||(!m.skip&&g.options.online&&!oneWord(text)))return false;
  g.log.push([i,m.skip?'Passed':g.options.online?text:'Spoke',g.phase==='defence']);
  if(++g.pos===order.length){
   if(g.phase==='defence')discuss(g,'runoff');
   else discuss(g,g.cluePass<(g.options.passes||2)?'clues':'vote');
  }
  else {g.step++;if(g.until)g.until=timers.deadlineAfter(g.options.seconds,Date.now())}
 }else if(g.phase==='discuss'&&m.kind==='continue'&&i===0){
  finishDiscussion(g);
 }else if(g.phase==='discuss'&&m.kind==='doneTalk'&&!(i in g.votes)){
  g.votes[i]=true;
  if(Object.keys(g.votes).length===g.order.length)finishDiscussion(g);
 }else if(['discuss','vote','runoff'].includes(g.phase)&&m.kind==='react'){
  if(!Number.isInteger(m.clue)||!g.log[m.clue]||g.log[m.clue][0]===null||g.log[m.clue][0]===i||!reactions.includes(m.emoji))return false;
  const entry=g.reactions[m.clue] ||= {};
  entry[i]=m.emoji;
 }else if(['discuss','vote','runoff'].includes(g.phase)&&g.options.online&&m.kind==='talk'&&text){
  if(g.chat.some(x=>x.id===m.id&&x.i===i)||!/^p?[a-f0-9]{24}$/.test(m.id))return false;
  if(!allowTalk(g.players[i].seat))return false;
  g.chat.push({i,text,id:m.id,at:Date.now()});
  if(g.chat.length>40)g.chat.shift();
 }else if(['vote','runoff'].includes(g.phase)&&m.kind==='vote'){
  const targets=g.phase==='runoff'?g.tied:g.order;
  if(!targets.includes(m.to)||m.to===i||g.votes[i]>=0)return false;
  g.votes[i]=m.to;
  tally(g);
 }else return false;
 return true;
}
// -1 is a seat the host chose to continue without
function tally(g){
  const runoff=g.phase==='runoff',targets=runoff?g.tied:g.order;
  if(Object.keys(g.votes).length===g.order.length&&Object.values(g.votes).some(x=>x>=0)){
   const totals=g.players.map(()=>0);
   for(const id of Object.values(g.votes))if(id>=0)totals[id]++;
   for(const [voter,target] of Object.entries(g.votes)){
    if(target<0)continue;
    if(!g.spies.includes(+voter)&&g.spies.includes(target))g.caseStats[voter].correct++;
    if(!g.spies.includes(target))g.caseStats[target].fitnah++;
   }
   g.counts=totals;
   g.tied=targets.filter(j=>totals[j]===Math.max(...totals));
   g.runoffReveal=runoff;
   phase(g,'revealVote');
   g.until=Date.now()+1800+Math.min(3000,totals.filter(Boolean).length*380);
  }
}
const stuck=g=>(g.gone||[]).filter(i=>g.players[i]&&(g.phase==='cards'?!g.ready.includes(i):['vote','runoff'].includes(g.phase)&&g.order.includes(i)&&!(i in g.votes)));
function goOn(g){ // the host stops waiting for players who have gone silent
 const ids=stuck(g);if(!ids.length)return false;
 if(g.phase==='cards'){g.ready.push(...ids);if(g.ready.length===g.players.length)phase(g,'clues')}
 else{for(const i of ids)g.votes[i]=-1;tally(g)}
 return true;
}
const without=()=>{const ids=host?stuck(state):[];return ids.length?btn('without','Continue without '+esc(ids.map(i=>state.players[i].name).join(', ')),'wide'):''};
function finishVote(g){
 if(g.phase!=='revealVote')return false;
 if(g.tied.length>1&&!g.runoffReveal)phase(g,'defence');
 else if(g.tied.length>1){g.log.push([null,'Tied again! Nobody is out.']);check(g)}
 else{
  const j=g.caught=g.tied[0],spy=g.spies.includes(j);
  g.out.push(j);g.order=g.order.filter(k=>k!==j);
  g.log.push([null,g.players[j].name+(spy?' was an impostor!':' was innocent!')]);
  check(g);
 }
 return true;
}
function view(g,i){
 const {phase,step,round,lap,order,out,log,cat,until,result,counts,tied,pos,ready,players,votes,caught}=g;
 const {online,confuse,seconds,count,passes}=g.options||{};
 return {phase,step,round,lap,order,out,log:log?.slice(-44),cat,until,result,counts,tied,pos,ready,caught,
 logOffset:Math.max(0,(log?.length||0)-44),
 reactions:Object.fromEntries(Object.entries(g.reactions||{}).map(([id,entry])=>[id,{mine:entry[i],counts:reactions.map(e=>Object.values(entry).filter(x=>x===e).length)}])),
 ...(['end','lobby'].includes(phase)?{stats:players.map(p=>g.stats?.[p.seat]||{played:0,wins:0,spyWins:0,correct:0,fitnah:0})}:{}),
 afterDiscussion:g.afterDiscussion,cluePass:g.cluePass,passes:passes||2,chat:g.chat,players:players.map(publicSeat),online,confuse,seconds,count,me:i,
 voted:votes[i]>=0,total:Object.keys(votes).length,
 impostor:!!g.spies?.includes(i),card:g.spies?.includes(i)?confuse?g.decoy:null:g.word};
}
const $=id=>document.getElementById(id),desk=$('desk'),me=profile.me;
const notice=s=>$('notice').textContent=s;
const btn=(action,text,cls='')=>`<button type="button" class="${cls}" data-sus="${action}">${text}</button>`;
const panel=txt=>`<div class="paper">${txt}</div>`;
const person=(i,v)=>`<span class="person ${v.out?.includes(i)?'out':''}"><span class="face">${ava(v.players[i].ava)}</span>${esc(v.players[i].name)}</span>`;
function scoreboard(v){
 if(!v.stats?.some(r=>r.played))return '';
 const rows=v.stats.map((r,i)=>({...r,i})).sort((a,b)=>b.wins-a.wins||b.correct-a.correct);
 return `<details class="sus-score"><summary>Session scoreboard</summary><div class="sus-score-rows">${rows.map(r=>`<div class="llrow">${person(r.i,{...v,out:[]})}<b>${r.wins}/${r.played} wins</b></div><small>${r.spyWins} impostor wins · ${r.correct} correct votes</small>`).join('')}</div></details>`;
}
function clueRows(v){
 const canReact=['discuss','vote','runoff'].includes(v.phase)&&!v.out.includes(v.me);
 return v.log.map(([j,text,def],idx)=>{
  const id=v.logOffset+idx, r=v.reactions[id];
  const tools=j!==null?reactions.map((emoji,k)=>{
   const count=r?.counts[k]||0;
   return canReact&&j!==v.me?`<button type="button" data-sus="react-${id}-${k}" class="sus-react" aria-label="React ${emoji}" aria-pressed="${r?.mine===emoji}">${emoji}${count||''}</button>`:count?`<span class="sus-react-static">${emoji}${count}</span>`:'';
  }).join(''):'';
  return `<div class="sus-clue-row"><p>${j===null?'':'<b>'+esc(v.players[j].name)+(def?' (defence)':'')+': </b>'}${esc(text)}</p><span class="sus-reactions">${tools}</span></div>`;
 }).reverse().join('');
}
const rules=`<details><summary>How to play</summary>
<p>Check your secret card. Detectives share a word. Impostors get a blank card or a similar word in Confusion mode. Blend in!</p>
<p>Give one-word clues, then discuss with your geng. Tap Ready after each discussion. Vote privately after the clue rounds. Tied suspects defend themselves before a revote; another tie means nobody is out.</p>
<p>Catch all impostors to win. Impostors win when they equal or outnumber detectives. Caught players spectate.</p></details>`;
let chat;
const allowTalk=limiter();
let code,link,host=false,state,v,seat,rev=-1,pending,last=0,shown=false,connecting=false;
const invite=roomCode(location.hash.slice(1),'sus');
const randomId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(n=>n.toString(16).padStart(2,'0')).join('');
function entry(){
 chat?.destroy();chat=null;
 desk.innerHTML=`<h1 class="ll-game-title ll-wordmark">SIAPA SUS?</h1><p class="tag ll-entry-tag">3 to 20 players. Trust nobody.</p><div class="ll-lobby">
 <section class="ll-panel">${profileMarkup('susName',14)}</section>
 <section class="ll-panel"><h2>Play with friends</h2>${roomsUI.roomEntry('sus','susCode',btn('host','Host a room'),btn('join','Join room'),code||invite)}</section>
 <section class="ll-panel">${rules}</section></div>`;
 bindLobbyProfile(desk,{profile:me,save:profile.save,error:notice});

}
function settings(){
 return `<div id="settings">${panel(`<details class="ll-settings" open><summary>Game settings</summary><h2>Case settings</h2><div class="grid">
 <label>Clues<select id="mode"><option value="speak">In person</option><option value="type">Online</option></select></label>
 <label>Impostor card<select id="role"><option value="blank">No word</option><option value="pair">Confusion</option></select></label>
 <label>Impostors<select id="number"></select></label>
 <label>Clue rounds before voting<select id="passes"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label><label>Difficulty<select id="difficulty"><option value="easy">Easy</option><option value="normal" selected>Medium</option><option value="hard">Hard</option></select></label><label>Clue timer<select id="seconds">${timers.timerChoices([45,90,120]).map(n=>`<option value="${n}" ${n===timers.DEFAULT_SECONDS?'selected':''}>${n?n+' seconds':'Off'}</option>`).join('')}</select></label></div>
 <details><summary>Word categories</summary><p>Pick one or mix several. Custom pairs are known to the host.</p>
 ${btn('all','All built-in packs')} ${btn('none','Clear')}
 <div class="grid">${[...categories,'Custom'].map((c,i)=>`<label class="check"><input type="checkbox" name="pack" value="${i}" ${i<categories.length?'checked':''}>${esc(c)}</label>`).join('')}</div>
 <textarea id="custom" aria-label="Custom pairs" placeholder="One pair per line, e.g.&#10;Rendang/Satay" maxlength="2500"></textarea></details>
 </details>${btn('deal','Deal secret cards','wide red')}<p id="hint"></p>`)} </div>`;
}
function start(){
 const cats=[...desk.querySelectorAll('[name=pack]:checked')].map(x=>categories[+x.value]||'Custom');
 const custom=$('custom').value.split('\n').map(x=>x.split('/').map(clean).join('/')).filter(Boolean);
 if(!cats.length)return notice('Pick a category first.');
 if(cats.includes('Custom')&&(!custom.length||custom.some(x=>{const a=x.split('/');return a.length!==2||a.some(z=>!oneWord(z))||norm(a[0])===norm(a[1])})))return notice('Use two different single words per line, e.g. Rendang/Satay.');
 const count=+$('number').value;
 if(state.players.length<3||count<1||count>maxSpies(state.players.length))return;
 deal(state,{cats,custom,count,difficulty:$('difficulty').value,online:$('mode').value==='type',confuse:$('role').value==='pair',seconds:+$('seconds').value,passes:+$('passes').value});
 window.lepakAnalytics?.start('sus',state,state.options.online?'online':'in_person',state.players.length);
 publish();
}
function lobby(){
 if(!$('guests')){
  desk.innerHTML=panel(`<h2>Room lobby</h2><div id="susRoomHeader"></div><div id="guests" class="ll-room-roster"></div><div id="susScores"></div>${rules}`)+(host?settings():'');
 }
 const header=$('susRoomHeader'),stamp=code+':'+v.players.length+':'+host;
 if(header.dataset.stamp!==stamp){header.dataset.stamp=stamp;header.innerHTML=roomsUI.roomHeader('sus',code,v.players.length,host)}
 $('guests').innerHTML=``+v.players.map((p,i)=>'<div class="llrow">'+person(i,v)+roomsUI.seatBadge(i===0?'host':'joined')+(i!==0&&host?btn('kick'+i,'Remove'):'')+'</div>').join('');
 $('susScores').innerHTML=scoreboard(v);
 if(host){
  const n=$('number'),max=maxSpies(v.players.length),old=+n.value||1;
  n.innerHTML=Array.from({length:max},(_,i)=>`<option>${i+1}</option>`).join('');
  n.value=Math.min(old,max);
  desk.querySelector('[data-sus=deal]').disabled=v.players.length<3;
  $('hint').textContent=v.players.length<3?'Need at least 3 players. Share the invite.':'Keep this tab open while hosting.';
 }
}
function render(next){
 const changed=next.step!==v?.step;
 if(next.phase!==v?.phase)shown=false;
 const draft=$('answer')?.value;
 const wasOpen=desk.querySelector('.sus-discussion-notes')?.open;
 const prior=v;v=next;
 if(prior&&changed){
  if(v.phase==='end')sound.cue(v.result.spies.includes(v.me)===v.result.win?'win':'lose');
  if(v.phase==='cards')sound.cue('deal');
  if(v.phase==='clues'&&v.order[v.pos]===v.me||v.phase==='defence'&&v.tied[v.pos]===v.me)sound.cue('turn');
 }
 const nav=document.querySelector('#lepak nav .ll-header-chat');
 if(v.phase==='lobby'){desk.classList.toggle('sus-playing',false);lobby();chat.mount(desk.querySelector('.ll-room-chat'));return}
 if(v.phase==='end')chat.mount(nav);
 else if(v.online&&['discuss','vote','runoff'].includes(v.phase)){
  chat.mount(nav,{
   rows:v.chat.map(m=>({...v.players[m.i],mine:m.i===v.me,x:m.text,i:m.id,at:m.at})),
   readOnly:v.out.includes(v.me),
   send:text=>{if(pending)return false;send({kind:'talk',id:randomId(),text});return true}
  });
 }else chat.hide();
 desk.classList.toggle('sus-playing',v.phase!=='lobby');
 const {phase:p,me:i,order,players,log,out,counts}=v;
 const targets=p==='runoff'?v.tied:order;
 const turn=(p==='defence'?v.tied:order)[v.pos];
 const mine=turn===i;
 const title=`<div class="sus-meta"><span>${esc(v.cat)}</span><span>${v.count} impostor${v.count>1?'s':''}</span></div>`;
 const secret=`<div class="slipcard"><b id="susRole" hidden></b><h2 id="private" hidden></h2>${btn('peek','Show my card','yellow')}</div>`;
 let body='';
 if(p==='cards'){
  body=`<h2>Check your card</h2>${secret}
  ${v.ready.includes(i)?'<p>Waiting for everyone…</p>':btn('ready','Ready','wide red')}<p class="sus-progress">${v.ready.length}/${players.length} ready</p>${without()}`;
 }else if(p==='end'){
  const r=v.result;
  desk.innerHTML=`<section class="sus-finale ${r.win?'spywin':'detwin'}" role="dialog" aria-modal="true" aria-label="Game result">
    <div class="sus-finale-main">
     <h1>${r.win?'IMPOSTOR'+(r.spies.length>1?'S':'')+' WIN'+(r.spies.length===1?'S':'')+'!':'DETECTIVES WIN!'}</h1>
     <p>${esc(r.reason)}</p>
     <div class="sus-reveal-word"><small>SECRET WORD</small><h2>${esc(r.word)}</h2>${r.decoy?'<p>Decoy: '+esc(r.decoy)+'</p>':''}</div>
     <p>${r.spies.length===1?'Impostor':'Impostors'}</p><div class="sus-winners">${r.spies.map(j=>person(j,{...v,out:[]})).join('')}</div>
     ${r.awards?.length?`<div class="sus-awards">${r.awards.map(a=>`<div><b>${esc(a.name)}</b><p>${a.ids.map(i=>esc(players[i].name)).join(', ')}</p><small>${esc(a.detail)}</small></div>`).join('')}</div>`:''}
     ${scoreboard(v)}
     ${host?btn('reset','Play again','wide yellow'):'<p>Waiting for the host to play again</p>'}
     ${btn('exit','All games')}
    </div></section>`;
  return;
 }else if(p==='revealVote'){
  body=`<h2>Votes are in!</h2><p class="sus-progress">Revealing the tally…</p><div class="sus-vote-reveal">${counts.map((n,j)=>({n,j})).filter(x=>x.n).sort((a,b)=>a.n-b.n).map(({n,j},idx)=>`<div class="llrow sus-vote-row" style="animation-delay:${Math.min(3000,idx*380)}ms">${person(j,v)}<b>${n} vote${n===1?'':'s'}</b></div>`).join('')}</div>`;
 }else if(p==='discuss'){
  body=`<h2>Discuss</h2><p class="sus-progress">${v.afterDiscussion==='runoff'?'After defence': 'Clue '+v.cluePass+'/'+v.passes} · Next: ${v.afterDiscussion==='clues'?'Another clue':'Vote'}</p>
  <p>${v.online?'Question the clues below.':'Talk through the clues out loud.'}</p>`;
 }else if(p==='vote'||p==='runoff'){
  body=`<h2>${p==='vote'?'Siapa sus?':'Tie-break vote'}</h2><p>Pick one suspect.</p>
  ${out.includes(i)?'Spectating':v.voted?'Vote locked in':`<div class="grid">${targets.filter(j=>j!==i).map(j=>btn('vote'+j,person(j,v))).join('')}</div>`}
  <p>${v.total}/${order.length} votes</p>${without()}`;
 }else{
  const typing=v.online;
  body=`<div class="llrow sus-turn"><h2>${p==='defence'?'Defence':mine?'Your turn':esc(players[turn].name)+"’s turn"}</h2><span id="susClock" class="clock ll-timer"></span></div>
  ${p!=='defence'?'<p class="sus-progress">Clue '+(v.cluePass||1)+'/'+v.passes+'</p>':''}
  ${p==='defence'?(!mine?person(turn,v):''):''}
  ${mine?'<p>'+ (typing?'Enter one word.':'Say one word out loud.')+'</p>':''}
  ${mine?(typing?`<form id="clueForm"><input id="answer" autocomplete="off" required maxlength="90" placeholder="Your clue"><button class="wide red">Submit</button></form>`:btn('speak','Done speaking','wide yellow')):''}
  ${host&&!mine?btn('skip','Skip turn'):''}`;
 }
 if(p==='discuss'&&log.length){
  body+='<details open class="sus-discussion-notes"><summary>Clues</summary><div class="clues">'+clueRows(v)+'</div></details>';
 }

 if(p==='discuss'){
  const next=v.afterDiscussion==='clues'?'next clue':'voting';
  body+=`<div class="sus-ready">${out.includes(i)?'Spectating':v.voted?'<b>Ready!</b>':btn('doneTalk','Ready for '+next,'wide yellow')}<p class="sus-progress">${v.total}/${order.length} ready</p>${host?btn('continue','Continue now'):''}</div>`;
 }
 const tally=counts&&p!=='cards'&&p!=='revealVote'?`<details class="sus-more"><summary>Last vote</summary>${counts.map((n,j)=>n?`<div class="llrow reveal">${person(j,v)}<b>${n} vote${n===1?'':'s'}</b></div>`:'').join('')}</details>`:'';
 const history=log.length&&p!=='discuss'&&p!=='revealVote'?`<div class="sus-notes"><h3>Clues</h3><div class="clues">${clueRows(v)}</div></div>`:'';
 desk.innerHTML=panel(title+body+(p!=='cards'&&!out.includes(i)?secret:'')+history+tally+
  `<details class="sus-more"><summary>Players (${order.length}/${players.length})</summary><div>${players.map((_,j)=>person(j,v)).join('')}</div>${rules}${host?btn('reset','Stop case'):''}</details>`);
 if($('clueForm')){$('clueForm').onsubmit=e=>{e.preventDefault();if(!oneWord(clean($('answer').value)))return notice('One word only, please.');send({kind:'clue',text:$('answer').value})};if(!changed&&draft)$('answer').value=draft}
 if(!changed&&wasOpen!==undefined&&desk.querySelector('.sus-discussion-notes'))desk.querySelector('.sus-discussion-notes').open=wasOpen;

 if(shown)reveal(true);
 if(changed)scrollTo(0,0);
}
function reveal(on){
 shown=on;
 const el=$('private');if(!el)return;
 const slip=el.closest('.slipcard');
 slip.style.background=on&&v.impostor?'#b91c35':'';
 el.hidden=!on;
 el.textContent=on?v.impostor?(v.card||'No secret word'):v.card||'':'';
 const role=$('susRole');
 role.hidden=!(on&&v.impostor);
 role.textContent=on&&v.impostor?'YOU ARE THE IMPOSTOR':'';
 el.style.color=on&&v.impostor?'white':'';
 desk.querySelector('[data-sus=peek]').textContent=on?'Hide my card':'Show my card';
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)reveal(false)});
function save(){
 try{sessionStorage.setItem('sus5-'+code,JSON.stringify(host?{state}:{seat}))}catch{}
}
function sync(i){
 const packet={version:5,rev:state.rev,now:Date.now(),data:view(state,i)};
 if(i===0)receive('host',packet);else link.send(state.players[i].seat,packet);
}
function publish(){
 if(state.phase==='end')window.lepakAnalytics?.finish('sus',state,state.options.online?'online':'in_person',state.players.length);
 state.rev++;save();notice('');
 state.players.forEach((_,i)=>sync(i));
}
const blocked=new Set(),here=roomsUI.presence();
function receive(from,msg){
 if(!msg||typeof msg!=='object'||chat?.receive(from,msg))return;
 if(from==='host'){
  if(msg.error){notice(msg.error);pending=null;if(!v||msg.removed){link?.close();link=null;connecting=false;v=null;rev=-1;last=0;entry()}return}
  if(msg.version!==5||msg.rev<rev)return;
  last=Date.now();
  if(!host)notice('');
  if(msg.data&&msg.rev>rev){
   rev=msg.rev;
   const d=msg.data;
   if(pending&&(pending.step!==d.step||pending.kind==='ready'&&d.ready.includes(d.me)||['vote','doneTalk'].includes(pending.kind)&&d.voted||pending.kind==='talk'&&d.chat.some(x=>x.id===pending.id)||pending.kind==='react'&&d.reactions[pending.clue]?.mine===pending.emoji))pending=null;
   displayClock.sample(code+':'+d.round+':'+d.step+':'+d.pos,d.until,msg.now,last);
   render(msg.data);
  }
  return;
 }
 if(!host||!/^p[a-f0-9]{24}$/.test(from))return;
 const reject=error=>link.send(from,{error});
 if(msg.version!==5)return reject('Update needed. Refresh before joining.');
 let i=state.players.findIndex(p=>p.seat===from);
 if(msg.leave){if(i>0&&state.phase==='lobby'){state.players.splice(i,1);publish()}return}
 here.seen(from);
 if(i<0){
  if(blocked.has(from))return reject('The host removed you.');
  if(state.phase!=='lobby')return reject('A case is in progress. Join when the host returns to the lobby.');
  if(state.players.length>=20)return reject('This room is full.');
  const name=clean(msg.name).slice(0,14);
  if(!name||state.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return reject('Name taken. Go back and choose another nickname.');
  state.players.push({name,ava:Number.isInteger(msg.ava)&&msg.ava>=4&&msg.ava<=9?msg.ava:4,seat:from});
  chat.receive(from,msg);
  return publish();
 }
 if(msg.move&&advance(state,i,msg.move))return publish();
 if(msg.move?.kind==='talk'&&msg.move.step===state.step&&!state.chat?.some(m=>m.i===i&&m.id===msg.move.id)){
  return reject('Chat paused. Try again in a moment.');
 }
 if(msg.rev!==state.rev||msg.move)sync(i);
 else link.send(from,{version:5,rev:state.rev});
}
function cancelJoin(message=''){
 link?.close();link=null;chat?.destroy();chat=null;connecting=false;v=null;rev=-1;last=0;
 try{sessionStorage.removeItem('sus5-'+code)}catch{}
 entry();notice(message);
}
function ping(){
 if(!host&&link)link.send('host',{version:5,chatSince:chat.cursor(),name:me.name,ava:me.ava,rev,move:pending});
}
function send(move){
 if(!host&&pending)return;
 move.step=v.step;
 if(host){if(advance(state,0,move))publish()}
 else{pending=move;ping()}
}
async function connect(asHost,resume){
 if(connecting)return;
 connecting=true;host=asHost;
 if(!resume){
  me.name=clean($('susName').value).slice(0,14);
  if(!me.name){connecting=false;return notice('Enter a nickname first.')}
  profile.save();
  code=host?'':roomCode($('susCode').value,'sus');
  if(!host&&!code){connecting=false;return notice(roomsUI.ROOM_TEXT.invalid)}
 }
 seat=resume?.seat||'p'+randomId();
 if(host)state=resume?.state||{players:[{...publicSeat(me),seat:'host'}],phase:'lobby',step:1,round:0,rev:0,used:[],votes:{}};
 notice(roomsUI.ROOM_TEXT.connecting);
 try{
  link=host?await hostRoom('sus1-','host',receive,code):await relay('sus1-'+code,seat,receive);
  if(host)code=link.code;
  await wait(link.ready,roomsUI.ROOM_TIMES.connect,'No connection. Check your internet and try again.');
 }catch(e){link?.close();link=null;connecting=false;notice(e.message);return}
 chat=roomChat({game:'sus',code,host,self:host?'host':seat,players:()=>state.players,link,resume,
  enabled:()=>['lobby','end'].includes(state.phase)});
 history.replaceState(null,'','#'+code);save();last=Date.now();
 if(host)publish();
 else{desk.innerHTML=panel(roomsUI.waitingRoom('sus',code,btn('cancel','Cancel')));notice('');ping()}
}
function reset(){
 if(state.phase!=='end'&&!confirm('End this case for everyone?'))return;
 const {players,step,round,rev,used,options,stats}=state;
 state={players,step:step+1,round,rev,used,stats,votes:{},phase:'lobby'};
 publish();
 $('mode').value=options.online?'type':'speak';$('role').value=options.confuse?'pair':'blank';
 $('difficulty').value=options.difficulty||'normal';$('seconds').value=options.seconds;$('passes').value=options.passes||2;$('number').value=options.count;
 for(const c of desk.querySelectorAll('[name=pack]'))c.checked=options.cats.includes(categories[c.value]||'Custom');
 $('custom').value=options.custom.join('\n');scrollTo(0,0);
}
desk.onclick=async e=>{
 const a=e.target.closest('[data-sus]')?.dataset.sus;if(!a)return;
 notice('');
 if(a==='exit')return location.assign(location.pathname);
 if(a==='join'||a==='host')return connect(a==='host');
 if(a==='cancel'){cancelJoin();return}
 if(a==='peek')return reveal(!shown);
 if(a==='ready'){reveal(false);return send({kind:'ready'})}
 if(a.startsWith('react-')){const [,clue,k]=a.split('-');return send({kind:'react',clue:+clue,emoji:reactions[+k]})}
 if(a==='doneTalk')return send({kind:'doneTalk'});
 if(a==='continue'&&host&&confirm('Continue before everyone is ready?'))return send({kind:'continue'});
 if(a==='speak')return send({kind:'clue'});
 if(a.startsWith('vote'))return send({kind:'vote',to:+a.slice(4)});
 if(!host)return;
 if(a==='all'||a==='none'){for(const c of desk.querySelectorAll('[name=pack]'))c.checked=a==='all'&&+c.value<categories.length;return}
 if(a==='deal')return start();
 if(a==='without'){if(goOn(state))publish();return}
 if(a==='reset')return reset();
 if(a.startsWith('kick')&&state.phase==='lobby'&&confirm('Remove this player?')){
  const [p]=state.players.splice(+a.slice(4),1);blocked.add(p.seat);link.send(p.seat,{error:'The host removed you.',removed:true});publish();
 }
 if(a==='skip'&&confirm('Skip this turn?'))skip();
};
function skip(expired=false){
 const g=state,i=(g.phase==='defence'?g.tied:g.order)[g.pos];
 if(advance(g,i,{step:g.step,kind:'clue',skip:true},expired))publish();
}
setInterval(()=>{
 if(host&&link&&state?.phase==='lobby'){ // a guest who vanished frees the seat; checking in again takes it back
  const gone=here.silent(state.players.slice(1).map(p=>p.seat));
  if(gone.length){state.players=state.players.filter(p=>!gone.includes(p.seat));publish()}
 }else if(host&&link&&state&&state.phase!=='end'){
  const gone=here.silent(state.players.slice(1).map(p=>p.seat)),ids=state.players.flatMap((p,i)=>gone.includes(p.seat)?[i]:[]),before=String(stuck(state));
  state.gone=ids;if(String(stuck(state))!==before)publish();
 }
 if(!link||!last||host)return;
 if(!v&&Date.now()-last>roomsUI.ROOM_TIMES.join)return cancelJoin(roomsUI.ROOM_TEXT.timeout);
 if(v&&Date.now()-last>roomsUI.ROOM_TIMES.quiet)notice(roomsUI.ROOM_TEXT.quiet);
 ping();
},roomsUI.ROOM_TIMES.beat);
const warnSound=sound.countdown(),displayClock=timers.createClock();
setInterval(()=>{
 if(!v)return;
 const left=host?timers.secondsLeft(state.until):displayClock.left();
 if($('susClock')){$('susClock').textContent=v.until?left+'s':'∞';timers.warnClock($('susClock'),left,!!v.until)}
 warnSound(v.round+':'+v.step+':'+v.pos,left,!!v.until&&!!$('susClock')&&(v.phase==='defence'?v.tied:v.order)?.[v.pos]===v.me);
 if(host&&state.until&&Date.now()>=state.until){if(state.phase==='revealVote'){if(finishVote(state))publish()}else if(['clues','defence'].includes(state.phase))skip(true)}
},250);
$('llHome').textContent="‹ All games";
$('llHome').onclick=()=>{if(!v||confirm(host?'Leave this room? Other players will lose the connection.':'Leave this room? Keep the invite to return.')){if(!host&&link&&v)link.send('host',{version:5,leave:true});setTimeout(()=>location.assign(location.pathname),host?0:200)}};
entry();
if(invite){
 code=invite;
 try{const resume=JSON.parse(sessionStorage.getItem('sus5-'+code));if(resume)connect(!!resume.state,resume)}catch{}
}
})(window.lepakGame);

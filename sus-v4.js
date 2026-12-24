// Siapa Sus? Host owns the case. Each player receives only their own clue card.
(({relay,wait,esc,shuffle,ava,profile,logo})=>{
const packs={
'Malaysian food & drinks':'Rendang/Kurma,Satay/Lokching,Laksa/Laksam,Cendol/ABC,Murtabak/Thosai,Karipap/Samosa,Durian/Cempedak,Bandung/Sirap,Kopi/Teh,Bubur/Sup,Rojak/Pasembur,Ketupat/Lemang,Kuih/Biskut,Sambal/Budu,Belacan/Cencaluk',
'Malaysian places':'Penang/Langkawi,Genting/Cameron,Melaka/Ipoh,Kuching/Miri,Perlis/Kedah,Redang/Tioman,Sabah/Sarawak,Putrajaya/Cyberjaya,Kuantan/Temerloh,Perak/Selangor,Seremban/Segamat,Bintulu/Sibu,Taiping/Kampar,Semporna/Sandakan,Klang/Rawang',
'Football':'Goalkeeper/Defender,Penalty/Offside,Striker/Winger,Referee/Coach,Header/Volley,Dribble/Tackle,Goalpost/Crossbar,Corner/Penalty,Boots/Gloves,Assist/Goal,Stadium/Arena,Captain/Manager,Substitute/Reserve,Formation/Tactics,League/Cup',
'Movies & TV':'Titanic/Avatar,Shrek/Madagascar,BoBoiBoy/Mechamato,Nemo/Dory,Batman/Superman,Frozen/Moana,Friends/Seinfeld,Interstellar/Inception,Jaws/Godzilla,Rocky/Rambo,Aladdin/Hercules,Cinderella/Rapunzel,Hulk/Venom,Wednesday/Beetlejuice,Ultraman/Doraemon',
'Gaming':'Minecraft/Roblox,PlayStation/Xbox,Tetris/Snake,Valorant/Overwatch,Fortnite/PUBG,Joystick/Controller,Checkpoint/Tutorial,Speedrun/Walkthrough,Keyboard/Mouse,Ping/Lag,Steam/Epic,Respawn/Revive,Inventory/Backpack,Quest/Mission,Console/PC',
'Malaysian childhood':'Congkak/Gasing,Wau/Layang,Guli/Galah,Kantin/Koperasi,Pengawas/Monitor,Pemadam/Pensel,Tabung/Syiling,Uniform/Kasut,Kapur/Papan,Perhimpunan/Perarakan,Beg/Dompet,Loceng/Wisel,Bas/Van,Sekolah/Tadika,Guru/Murid',
'Malaysian brands':'Proton/Perodua,Maybank/CIMB,Petronas/BHPetrol,AirAsia/Firefly,Mamee/Ramly,Padini/Vincci,Mydin/Speedmart,Habib/Tomei,Marrybrown/SugarBun,BONIA/Sembonia,Boost/MAE,Maxis/Celcom,GDex/Citylink,Julie/Munchys,Spritzer/Cactus',
'Malaysian slang':'Lepak/Santai,Tapau/Bungkus,Paiseh/Malu,Kantoi/Tertangkap,Kiasu/Kiasi,Alamak/Aduh,Mantap/Padu,Onz/Settle,Gerak/Chow,Mamak/Kopitiam,Member/Bro,Perasan/Bajet,Blur/Loading,Belanja/Payung,Sempoi/Steady',
'Animals':'Tiger/Leopard,Orangutan/Gorilla,Tapir/Anteater,Crocodile/Alligator,Cat/Rabbit,Goat/Sheep,Hornbill/Toucan,Elephant/Rhino,Whale/Dolphin,Shark/Stingray,Otter/Beaver,Frog/Toad,Gecko/Chameleon,Penguin/Puffin,Cow/Buffalo',
'Everyday objects':'Fork/Spoon,Toothbrush/Comb,Plate/Bowl,Charger/Adapter,Pillow/Blanket,Wallet/Handbag,Slippers/Sandals,Key/Padlock,Cup/Bottle,Fridge/Freezer,Mirror/Window,Table/Chair,Watch/Clock,Scissors/Knife,Soap/Shampoo',
'Occupations':'Doctor/Nurse,Chef/Baker,Pilot/Captain,Teacher/Lecturer,Accountant/Auditor,Architect/Engineer,Actor/Director,Lawyer/Judge,Photographer/Videographer,Mechanic/Electrician,Farmer/Fisherman,Dentist/Pharmacist,Barber/Hairdresser,Cashier/Waiter,Firefighter/Policeman',
'General knowledge':'Merdeka/Proclamation,Equator/Tropics,Moon/Sun,Mars/Venus,Earthquake/Volcano,River/Lake,Pacific/Atlantic,Triangle/Square,Gold/Silver,Compass/Map,Desert/Rainforest,Thunder/Lightning,Gravity/Magnetism,History/Geography,Diamond/Crystal',
'Random & unhinged':'Selipar/Kasut,Myvi/Axia,Kucing/Harimau,Roti/Biskut,Wifi/Hotspot,Karaoke/Mikrofon,Bateri/Charger,Group/Status,Stokin/Seluar,Sambal/Kicap,Monyet/Ayam,Lipas/Cicak,Dompet/Kunci,Ngantuk/Penat,Prank/Scam'
};
const categories=Object.keys(packs);
const clean=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):'';
const norm=x=>clean(x).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const oneWord=x=>/^[\p{L}\p{N}]+$/u.test(x)&&x.length<=45;
const choose=a=>a[Math.floor(Math.random()*a.length)];
const publicSeat=p=>({name:p.name,ava:p.ava});
const maxSpies=n=>Math.min(5,Math.max(1,Math.floor((n-1)/2)));
function deal(g,options){
 const pool=options.cats.flatMap(cat=>(cat==='Custom'?options.custom:packs[cat].split(',')).map(pair=>({cat,pair})));
 const fresh=pool.filter(x=>!g.used.includes(x.pair));
 if(!fresh.length)g.used=[];
 const {cat,pair}=choose(fresh.length?fresh:pool);
 g.used.push(pair);
 const [word,decoy]=shuffle(pair.split('/'));
 const order=shuffle(g.players.map((_,i)=>i));
 Object.assign(g,{options,word,decoy,cat,spies:shuffle([...order]).slice(0,options.count),out:[],order,log:[],ready:[],chat:[],round:g.round+1,lap:1,cluePass:1,result:null,counts:null});
 phase(g,'cards');
}
function phase(g,name){
 g.phase=name;g.chat=[];g.step++;g.pos=0;g.votes={};
 g.until=['clues','defence'].includes(name)&&g.options.seconds?Date.now()+1000*g.options.seconds:0;
}
function finish(g,win,reason){
 g.result={win,reason,word:g.word,decoy:g.options.confuse?g.decoy:null,spies:g.spies};
 phase(g,'end');
}
function check(g){
 const spies=g.spies.filter(i=>!g.out.includes(i)).length;
 if(!spies)finish(g,false,'All impostors caught!');
 else if(spies*2>=g.order.length)finish(g,true,'The impostors matched the detectives in numbers.');
 else {g.lap++;g.cluePass=1;g.order=shuffle(g.order);phase(g,'clues')}
}
function advance(g,i,m){
 if(m.step!==g.step||!g.players[i]||g.out.includes(i)&&!(g.phase==='guess'&&i===g.caught))return false;
 const text=clean(m.text).slice(0,90);
 if(g.phase==='cards'&&m.kind==='ready'&&!g.ready.includes(i)){
  g.ready.push(i);
  if(g.ready.length===g.players.length)phase(g,'clues');
 }else if(['clues','defence'].includes(g.phase)&&m.kind==='clue'){
  const order=g.phase==='defence'?g.tied:g.order;
  if(order[g.pos]!==i||(!m.skip&&g.options.online&&!oneWord(text)))return false;
  g.log.push([i,m.skip?'Passed':g.options.online?text:'Spoke',g.phase==='defence']);
  if(++g.pos===order.length){
   if(g.phase==='defence')phase(g,'runoff');
   else if(g.cluePass<(g.options.passes||2)){g.cluePass++;g.lap++;g.order=shuffle(g.order);phase(g,'clues')}
   else phase(g,'vote');
  }
  else {g.step++;if(g.until)g.until=Date.now()+1000*g.options.seconds}
 }else if(['vote','runoff'].includes(g.phase)&&g.options.online&&m.kind==='talk'&&text){
  if(g.chat.some(x=>x.id===m.id&&x.i===i)||!/^p?[a-f0-9]{24}$/.test(m.id))return false;
  g.chat.push({i,text,id:m.id});
  if(g.chat.length>40)g.chat.shift();
 }else if(['vote','runoff'].includes(g.phase)&&m.kind==='vote'){
  const runoff=g.phase==='runoff', targets=runoff?g.tied:g.order;
  if(!targets.includes(m.to)||m.to===i||i in g.votes)return false;
  g.votes[i]=m.to;
  if(Object.keys(g.votes).length===g.order.length){
   const totals=g.players.map(()=>0);
   for(const id of Object.values(g.votes))totals[id]++;
   g.counts=totals;
   g.tied=targets.filter(j=>totals[j]===Math.max(...totals));
   if(g.tied.length>1&&!runoff)phase(g,'defence');
   else if(g.tied.length>1){g.log.push([null,'Tied again! Nobody is out.']);check(g)}
   else{
    const j=g.caught=g.tied[0],spy=g.spies.includes(j);
    g.out.push(j);g.order=g.order.filter(k=>k!==j);
    g.log.push([null,g.players[j].name+(spy?' was an impostor!':' was innocent!')]);
    if(spy&&g.options.steal)phase(g,'guess');else check(g);
   }
  }
 }else if(g.phase==='guess'&&m.kind==='guess'&&i===g.caught&&(oneWord(text)||m.skip)){
  if(!m.skip&&norm(text)===norm(g.word))finish(g,true,'The secret word was guessed!');
  else if(m.skip){g.log.push([null,'No last guess.']);check(g)}
  else {g.guess=text;g.judges=g.order.filter(j=>!g.spies.includes(j));phase(g,'judge')}
 }else if(g.phase==='judge'&&m.kind==='judge'&&g.judges.includes(i)&&!(i in g.votes)&&typeof m.accept==='boolean'){
  g.votes[i]=m.accept;
  if(Object.keys(g.votes).length===g.judges.length){
   if(Object.values(g.votes).filter(Boolean).length>g.judges.length/2)finish(g,true,'The detectives accepted the guess!');
   else {g.log.push([null,'The detectives rejected the last guess.']);check(g)}
  }
 }else return false;
 return true;
}
function view(g,i){
 const {phase,step,round,lap,order,out,log,cat,until,result,counts,tied,pos,ready,players,votes,caught}=g;
 const {online,confuse,steal,seconds,count,passes}=g.options||{};
 return {phase,step,round,lap,order,out,log:log?.slice(-44),cat,until,result,counts,tied,pos,ready,caught,
 cluePass:g.cluePass,passes:passes||2,...(phase==='judge'?{guess:g.guess,judge:g.judges.includes(i),judgeCount:g.judges.length}:{}),chat:g.chat,players:players.map(publicSeat),online,confuse,steal,seconds,count,me:i,
 voted:i in votes,total:Object.keys(votes).length,
 impostor:!!g.spies?.includes(i),card:g.spies?.includes(i)?confuse?g.decoy:null:g.word};
}
const $=id=>document.getElementById(id),desk=$('desk'),me=profile.me;
const notice=s=>$('notice').textContent=s;
const btn=(action,text,cls='')=>`<button type="button" class="${cls}" data-sus="${action}">${text}</button>`;
const panel=txt=>`<div class="paper">${txt}</div>`;
const person=(i,v)=>`<span class="person ${v.out?.includes(i)?'out':''}"><span class="face">${ava(v.players[i].ava)}</span>${esc(v.players[i].name)}</span>`;
const rules=`<details><summary>How to play</summary>
<p>Everyone needs a phone. Open your secret card privately. Most players get the same word. An impostor gets a blank card or a similar word in Confusion mode. The impostor knows their role and has to blend in.</p>
<p>Take turns giving one clue without saying your word. Speak at the table or type online. Discuss who sounds suspicious, then vote privately. A tie gives each suspect a defence and one more vote. Another tie means nobody leaves.</p>
<p>Catch every impostor to win. Caught players watch from the sidelines. Impostors win if they match the detectives in numbers, or if a caught impostor guesses the word when last guesses are on. Exact guesses win immediately. Detectives vote on alternative spellings or equivalent answers. A majority must accept. All secret cards, clues and guesses use one word.</p></details>`;
let code,link,host=false,state,v,seat,rev=-1,pending,last=0,deadline,shown=false,connecting=false;
const invite=location.hash.slice(1).toUpperCase();
const randomId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(n=>n.toString(16).padStart(2,'0')).join('');
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[n%24]).join('');
function entry(){
 desk.innerHTML=`<div style="height:115px;margin:14px auto -22px">${logo}</div><h1>Siapa Sus?</h1><p class="tag">3–20 players. Trust nobody.</p>`+panel(`
 <div id="avatars">${[4,5,6,7,8,9].map(i=>`<button data-sus="av${i}" aria-label="Avatar ${i}" aria-pressed="${me.ava===i}">${ava(i)}</button>`).join('')}</div>
 <input id="susName" aria-label="Nickname" maxlength="14" placeholder="Your nickname" value="${esc(me.name)}">
 ${btn('host','Host a room','wide red')}
 <div style="display:flex;gap:10px;align-items:center"><input id="susCode" aria-label="Room code" maxlength="6" placeholder="6-letter room code" style="text-transform:uppercase" value="${/^[A-Z]{6}$/.test(invite)?invite:''}">${btn('join','Join','yellow')}</div>
 ${rules}`);
}
function settings(){
 return `<div id="settings">${panel(`<h2>Case settings</h2><div class="grid">
 <label>Clues<select id="mode"><option value="speak">In person</option><option value="type">Online</option></select></label>
 <label>Impostor card<select id="role"><option value="blank">No word</option><option value="pair">Confusion</option></select></label>
 <label>Impostors<select id="number"></select></label>
 <label>Clue rounds before voting<select id="passes"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label><label>Clue timer<select id="seconds">${[0,15,30,45,60,90,120].map(n=>`<option value="${n}">${n?n+' seconds':'Off'}</option>`).join('')}</select></label></div>
 <label class="check"><input type="checkbox" checked id="steal">Allow a last guess when caught</label>
 <details><summary>Word categories</summary><p>Pick one or mix several. Custom pairs are known to the host.</p>
 ${btn('all','All built-in packs')} ${btn('none','Clear')}
 <div class="grid">${[...categories,'Custom'].map((c,i)=>`<label class="check"><input type="checkbox" name="pack" value="${i}" ${i<categories.length?'checked':''}>${esc(c)}</label>`).join('')}</div>
 <textarea id="custom" aria-label="Custom pairs" placeholder="One pair per line, e.g.&#10;Rendang/Satay" maxlength="2500"></textarea></details>
 ${btn('deal','Deal secret cards','wide red')}<p id="hint"></p>`)} </div>`;
}
function start(){
 const cats=[...desk.querySelectorAll('[name=pack]:checked')].map(x=>categories[+x.value]||'Custom');
 const custom=$('custom').value.split('\n').map(x=>x.split('/').map(clean).join('/')).filter(Boolean);
 if(!cats.length)return notice('Pick a category first.');
 if(cats.includes('Custom')&&(!custom.length||custom.some(x=>{const a=x.split('/');return a.length!==2||a.some(z=>!oneWord(z))||norm(a[0])===norm(a[1])})))return notice('Use two different single words per line, e.g. Rendang/Satay.');
 const count=+$('number').value;
 if(state.players.length<3||count<1||count>maxSpies(state.players.length))return;
 deal(state,{cats,custom,count,online:$('mode').value==='type',confuse:$('role').value==='pair',steal:$('steal').checked,seconds:+$('seconds').value,passes:+$('passes').value});
 publish();
}
function lobby(){
 if(!$('guests')){
  desk.innerHTML=panel(`<div class="llrow"><div>SIAPA SUS?<h2 style="letter-spacing:3px">${code}</h2></div>${btn('copy','Copy invite','yellow')}</div><p id="copyNote"></p><div id="guests"></div>${rules}`)+(host?settings():panel('Waiting for the host to deal. Keep this tab open.'));
 }
 $('guests').innerHTML=`<h3>Players (${v.players.length}/20)</h3>`+v.players.map((p,i)=>'<div class="llrow">'+person(i,v)+(i===0?'Host':host?btn('kick'+i,'Remove'):'')+'</div>').join('');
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
 const message=$('debate')?.value,editing=document.activeElement===$('debate')&&!!$('debate');
 v=next;
 desk.classList.toggle('sus-playing',v.phase!=='lobby');
 if(v.phase==='lobby')return lobby();
 const {phase:p,me:i,order,players,log,out,counts}=v;
 const targets=p==='runoff'?v.tied:order;
 const turn=p==='guess'?v.caught:(p==='defence'?v.tied:order)[v.pos];
 const mine=turn===i;
 const title=`<div class="sus-meta"><span>${esc(v.cat)}</span><span>${v.count} impostor${v.count>1?'s':''}</span></div>`;
 const secret=`<div class="slipcard"><b id="susRole" hidden></b><h2 id="private" hidden></h2>${btn('peek','Show my card','yellow')}</div>`;
 let body='';
 if(p==='cards'){
  body=`<h2>Check your card</h2>${secret}
  ${v.ready.includes(i)?'<p>Waiting for everyone…</p>':btn('ready','Ready','wide red')}<p class="sus-progress">${v.ready.length}/${players.length} ready</p>`;
 }else if(p==='end'){
  const r=v.result;
  desk.innerHTML=`<section class="sus-finale ${r.win?'spywin':'detwin'}" role="dialog" aria-modal="true" aria-label="Game result">
    <div class="sus-finale-main">
     <h1>${r.win?'IMPOSTOR'+(r.spies.length>1?'S':'')+' WIN'+(r.spies.length===1?'S':'')+'!':'DETECTIVES WIN!'}</h1>
     <p>${esc(r.reason)}</p>
     <div class="sus-reveal-word"><small>SECRET WORD</small><h2>${esc(r.word)}</h2>${r.decoy?'<p>Decoy: '+esc(r.decoy)+'</p>':''}</div>
     <p>${r.spies.length===1?'Impostor':'Impostors'}</p><div class="sus-winners">${r.spies.map(j=>person(j,{...v,out:[]})).join('')}</div>
     ${host?btn('reset','Play again','wide yellow'):'<p>Waiting for the host to play again</p>'}
     ${btn('exit','All games')}
    </div></section>`;
  return;
 }else if(p==='judge'){
  body=`<h2>Does this guess count?</h2><p><b>${esc(players[v.caught].name)}</b> guessed <b>${esc(v.guess)}</b>.</p>${v.judge?`<p>Secret word: <b>${esc(v.card)}</b>. Accept only an equivalent answer or a spelling mistake.</p>${v.voted?'Your vote is locked in.':`<div class="grid">${btn('yesGuess','Accept','yellow')}${btn('noGuess','Reject','red')}</div>`}`:'<p>Waiting for the detectives to decide.</p>'}<p>${v.total}/${v.judgeCount} votes</p>`;
 }else if(p==='vote'||p==='runoff'){
  body=`<h2>${p==='vote'?'Siapa sus?':'Tie-break vote'}</h2><p>Pick one suspect.</p>
  ${out.includes(i)?'Spectating':v.voted?'Vote locked in':`<div class="grid">${targets.filter(j=>j!==i).map(j=>btn('vote'+j,person(j,v))).join('')}</div>`}
  <p>${v.total}/${order.length} votes</p>`;
 }else{
  const guessing=p==='guess',typing=guessing||v.online;
  body=`<div class="llrow sus-turn"><h2>${guessing?'Last guess':p==='defence'?'Defence':mine?'Your turn':esc(players[turn].name)+"’s turn"}</h2><span id="susClock" class="clock"></span></div>
  ${!guessing&&p!=='defence'?'<p class="sus-progress">Clue '+(v.cluePass||1)+'/'+v.passes+'</p>':''}
  ${p==='defence'||guessing?(!mine?person(turn,v):''):''}
  ${mine?'<p>'+ (guessing?'Guess the word.':typing?'Enter one word.':'Say one word out loud.')+'</p>':''}
  ${mine?(typing?`<form id="clueForm"><input id="answer" autocomplete="off" required maxlength="90" placeholder="${guessing?'Your guess':'Your clue'}"><button class="wide red">Submit</button></form>`:btn('speak','Done speaking','wide yellow')):''}
  ${host&&(!mine||guessing)?btn('skip','Skip turn'):''}`;
 }
 if(v.online&&['vote','runoff'].includes(p)){
  body+='<h3>Discussion</h3>';
  if(!out.includes(i))body+='<form id="talk" style="display:flex;align-items:center;gap:6px"><input id="debate" aria-label="Discussion" maxlength="90" placeholder="Who sounds sus?"><button>Send</button></form>';
  body+='<div class="clues">'+v.chat.slice().reverse().map(x=>'<p><b>'+esc(players[x.i].name)+'</b> '+esc(x.text)+'</p>').join('')+'</div>';
 }
 const tally=counts&&p!=='cards'?`<details class="sus-more"><summary>Last vote</summary>${counts.map((n,j)=>n?`<div class="llrow reveal">${person(j,v)}<b>${n} vote${n===1?'':'s'}</b></div>`:'').join('')}</details>`:'';
 const history=log.length?`<div class="sus-notes"><h3>Clues</h3><div class="clues">${log.slice().reverse().map(([j,text,def])=>`<p>${j===null?'':'<b>'+esc(players[j].name)+(def?' (defence)':'')+': </b>'}${esc(text)}</p>`).join('')}</div></div>`:'';
 desk.innerHTML=panel(title+body+(p!=='cards'&&!out.includes(i)?secret:'')+history+tally+
  `<details class="sus-more"><summary>Players (${order.length}/${players.length})</summary><div>${players.map((_,j)=>person(j,v)).join('')}</div>${rules}${host?btn('reset','Stop case'):''}</details>`);
 if($('clueForm')){$('clueForm').onsubmit=e=>{e.preventDefault();if(!oneWord(clean($('answer').value)))return notice('One word only, please.');send({kind:p==='guess'?'guess':'clue',text:$('answer').value})};if(!changed&&draft)$('answer').value=draft}
 if($('talk')){
  const input=$('debate');
  if(!changed){input.value=message||'';if(editing)input.focus({preventScroll:true})}
  $('talk').onsubmit=e=>{e.preventDefault();const text=clean(input.value);if(!text)return;input.value='';send({kind:'talk',id:randomId(),text})};
 }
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
 try{sessionStorage.setItem('sus2-'+code,JSON.stringify(host?{state}:{seat}))}catch{}
}
function sync(i){
 const packet={version:2,rev:state.rev,now:Date.now(),data:view(state,i)};
 if(i===0)receive('host',packet);else link.send(state.players[i].seat,packet);
}
function publish(){
 state.rev++;save();notice('');
 state.players.forEach((_,i)=>sync(i));
}
const blocked=new Set();
function receive(from,msg){
 if(!msg||typeof msg!=='object')return;
 if(from==='host'){
  if(msg.error){notice(msg.error);pending=null;if(!v){link?.close();link=null;connecting=false;entry()}return}
  if(msg.version!==2||msg.rev<rev)return;
  last=Date.now();
  if(!host)notice('');
  if(msg.data&&msg.rev>rev){
   rev=msg.rev;
   const d=msg.data;
   if(pending&&(pending.step!==d.step||pending.kind==='ready'&&d.ready.includes(d.me)||['vote','judge'].includes(pending.kind)&&d.voted||pending.kind==='talk'&&d.chat.some(x=>x.id===pending.id)))pending=null;
   deadline=msg.data.until?last+msg.data.until-msg.now:0;
   render(msg.data);
  }
  return;
 }
 if(!host||!/^p[a-f0-9]{24}$/.test(from))return;
 const reject=error=>link.send(from,{error});
 if(msg.version!==2)return reject('Update needed. Refresh before joining.');
 let i=state.players.findIndex(p=>p.seat===from);
 if(i<0){
  if(blocked.has(from))return reject('The host removed you.');
  if(state.phase!=='lobby')return reject('A case is in progress. Join when the host returns to the lobby.');
  if(state.players.length>=20)return reject('This room is full.');
  const name=clean(msg.name).slice(0,14);
  if(!name||state.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return reject('Name taken. Go back and choose another nickname.');
  state.players.push({name,ava:Number.isInteger(msg.ava)&&msg.ava>=4&&msg.ava<=9?msg.ava:4,seat:from});
  return publish();
 }
 if(msg.move&&advance(state,i,msg.move))return publish();
 if(msg.rev!==state.rev||msg.move)sync(i);
 else link.send(from,{version:2,rev:state.rev});
}
function ping(){
 if(!host&&link)link.send('host',{version:2,name:me.name,ava:me.ava,rev,move:pending});
}
function send(move){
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
  code=host?newCode():clean($('susCode').value).toUpperCase();
  if(!/^[A-Z]{6}$/.test(code)){connecting=false;return notice('Use a 6-letter Siapa Sus? code.')}
 }
 seat=resume?.seat||'p'+randomId();
 if(host)state=resume?.state||{players:[{...publicSeat(me),seat:'host'}],phase:'lobby',step:1,round:0,rev:0,used:[],votes:{}};
 notice('Connecting…');
 try{
  link=await relay('sus1-'+code,host?'host':seat,receive);
  await wait(link.ready,15000,'No connection. Check your internet and try again.');
 }catch(e){link?.close();link=null;connecting=false;notice(e.message);return}
 history.replaceState(null,'','#'+code);save();last=Date.now();
 if(host)publish();
 else{desk.innerHTML=panel('Joining '+code+'…');notice('');ping()}
}
function reset(){
 if(state.phase!=='end'&&!confirm('End this case for everyone?'))return;
 const {players,step,round,rev,used,options}=state;
 state={players,step:step+1,round,rev,used,votes:{},phase:'lobby'};
 publish();
 $('mode').value=options.online?'type':'speak';$('role').value=options.confuse?'pair':'blank';
 $('seconds').value=options.seconds;$('passes').value=options.passes||2;$('number').value=options.count;$('steal').checked=options.steal;
 for(const c of desk.querySelectorAll('[name=pack]'))c.checked=options.cats.includes(categories[c.value]||'Custom');
 $('custom').value=options.custom.join('\n');scrollTo(0,0);
}
desk.onclick=async e=>{
 const a=e.target.closest('[data-sus]')?.dataset.sus;if(!a)return;
 notice('');
 if(a.startsWith('av')){me.ava=+a.slice(2);delete me.pic;desk.querySelectorAll('#avatars button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sus===a));return}
 if(a==='exit')return location.assign(location.pathname);
 if(a==='join'||a==='host')return connect(a==='host');
 if(a==='copy'){
  try{await navigator.clipboard.writeText(location.href);$('copyNote').textContent='Invite copied!'}catch{$('copyNote').textContent=location.href}
  return;
 }
 if(a==='yesGuess'||a==='noGuess')return send({kind:'judge',accept:a==='yesGuess'});
 if(a==='peek')return reveal(!shown);
 if(a==='ready'){reveal(false);return send({kind:'ready'})}
 if(a==='speak')return send({kind:'clue'});
 if(a.startsWith('vote'))return send({kind:'vote',to:+a.slice(4)});
 if(!host)return;
 if(a==='all'||a==='none'){for(const c of desk.querySelectorAll('[name=pack]'))c.checked=a==='all'&&+c.value<categories.length;return}
 if(a==='deal')return start();
 if(a==='reset')return reset();
 if(a.startsWith('kick')&&state.phase==='lobby'&&confirm('Remove this player?')){
  const [p]=state.players.splice(+a.slice(4),1);blocked.add(p.seat);link.send(p.seat,{error:'The host removed you.'});publish();
 }
 if(a==='skip'&&confirm('Skip this turn?'))skip();
};
function skip(){
 const g=state,guess=g.phase==='guess',i=guess?g.caught:(g.phase==='defence'?g.tied:g.order)[g.pos];
 if(advance(g,i,{step:g.step,kind:guess?'guess':'clue',skip:true}))publish();
}
setInterval(()=>{
 if(!link||!last||host)return;
 if(Date.now()-last>14000)notice('Waiting for the host. Check the code and keep the host tab open.');
 ping();
},4500);
setInterval(()=>{
 if(!deadline||!v)return;
 const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 if($('susClock'))$('susClock').textContent=left+'s';
 if(host&&left===0)skip();
},250);
$('llHome').textContent="‹ All games";
$('llHome').onclick=()=>{if(!v||confirm(host?'Leave this room? Other players will lose the connection.':'Leave this room? Keep the invite to return.'))location.assign(location.pathname)};
entry();
if(/^[A-Z]{6}$/.test(invite)){
 code=invite;
 try{const resume=JSON.parse(sessionStorage.getItem('sus2-'+code));if(resume)connect(!!resume.state,resume)}catch{}
}
})(window.lepakGame);

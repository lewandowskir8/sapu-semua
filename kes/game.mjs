import {names,people,places,jugs,file,evidence,hints,ending} from './case.mjs'
import {interviews,questions,denial,confession,secondClaim,secondReply} from './dialogue.mjs'
import {cycle,equals,verdict,wording} from './engine.mjs'
import {validate} from './validator.mjs'
import {fresh,restore,save} from './save.mjs'
import {btn,top,home,nav,pic,portraits,paper,cards,icon} from './ui.mjs'
import {board} from './board.mjs'

let s=restore(),docs,solution,compare=[],lastQuestion=0
const app=document.querySelector('#app'),modal=document.querySelector('#modal'),toast=document.querySelector('#toast')
const has=i=>s.read.includes(i)
const unlocked=()=>docs.map((d,i)=>i).filter(i=>i!==5||s.broken.includes(0))
const include=(list,n)=>{if(!list.includes(n))list.push(n)}
const limit=()=>[4,2,0][s.mode]
const next=icon('next')
const stamp='<b class="verified">Fakta disahkan</b>'
const title=(k,t)=>`<div class="mono eyebrow">${k}</div><h2>${t}</h2>`
const duration=()=>Math.floor(s.seconds/60)+':'+String(s.seconds%60).padStart(2,'0')
function init(){
  docs=evidence(s.mode===2)
  solution=verdict(validate(docs,file.expected))
}
let timer
function notify(msg){
  toast.textContent=msg
  clearTimeout(timer)
  timer=setTimeout(()=>toast.textContent='',2800)
}
function persist(){if(!save(s))notify('Tak dapat simpan dalam pelayar ni. Jangan tutup tab.')}
function popup(content,cls=''){
  modal.className=cls
  modal.innerHTML=btn('close',icon('close'),'close','aria-label="Tutup"')+content
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function guide(){
  let a='list',text='Semak bukti'
  if(s.mode===0){
    const step=[
      [!has(0),'doc:0','Tengok keputusan makmal'],
      [!has(1),'doc:1','Padankan nombor gelas dengan slip'],
      [!has(4),'doc:4','Tengok siapa dalam CCTV'],
      [!s.broken.includes(0),'person:0','Tanya Apit, lepas tu tunjuk CCTV'],
      [!has(5),'doc:5','Semak video asal Apit'],
      [!has(2),'doc:2','Periksa foto dua jag'],
      [!has(3),'doc:3','Semak nota urus setia'],
      [true,'board','Dah cukup bukti. Susun dalam nota']
    ].find(row=>row[0])
    ;[,a,text]=step
  }else if(s.read.length===6){a='accuse';text='Dah yakin? Buat tuduhan'}
  else if(s.read.length>=4&&!s.broken.includes(0)){a='sus';text='Cabar cerita suspek dengan bukti'}
  else if(s.view==='list'){a='sus';text='Dengar cerita suspek'}
  return btn(a,text+next,'wide teal')
}
function overview(){
  return `${title(file.date+' · '+file.town,file.title)}
    <div class="strip">${pic('rasa','Pak Din sedang rasa teh.')}</div><p>Pak Din mati diracun. Mana satu teh yang bunuh dia? Cari gelasnya dulu, lepas tu jejak siapa yang bancuh.</p>
    ${stamp}<p>${file.rules}</p>
    <h3>Siapa bancuh teh tu?</h3>
    ${guide()}${portraits('person',-1,s.asked)}
    ${btn('timeline','Semak garis masa','wide')}`
}
function listing(){
  const ids=unlocked().sort((a,b)=>Number(s.pins.includes(b))-Number(s.pins.includes(a)))
  return `<div class="row"><h2>Bukti <small>${s.read.length}/6</small></h2>${btn('compare',icon('compare')+' Banding')}</div>
    <p class="small">Tekan bukti untuk semak. Pin yang penting supaya muncul dulu.</p>
    ${cards(s,docs,ids)}
    ${ids.length<6?btn('sus','06 &nbsp; / &nbsp; Cabar cerita suspek untuk buka '+next,'locked wide'):''}
    ${s.mode!==2?guide():''}`
}
function documentView(i){
  const d=docs[i]
  const pair=docs.findIndex((other,j)=>j!==i&&d.link===other.link)
  return `${btn('list',icon('back')+' Semua bukti','bare')} ${stamp}
    ${title('BUKTI 0'+(i+1)+' / 06',d.title)}
    ${btn('zoom:'+i,paper(d,i)+'<span>'+icon('zoom')+' Besarkan</span>','paperButton')}
    <div class="row controls">${btn('pin:'+i,icon('pin')+(s.pins.includes(i)?'Buang pin':'Pin'),s.pins.includes(i)?'on':'')}${btn('compare:'+i,icon('compare')+' Banding')}${btn('present:'+i,'Tunjuk bukti')}</div>
    ${s.mode===0&&unlocked().includes(pair)?btn('pair:'+i,'Berkait dengan '+docs[pair].title+' '+next,'wide'):''}
    ${s.mode!==2?guide():btn('board','Catat dalam nota '+next,'wide teal')}`
}
function comparison(){
  if(compare.length<2)return `${title('BANDING BUKTI','Pilih '+(2-compare.length)+' lagi')}
    ${cards(s,docs,unlocked(),'pickDoc',compare)}${btn('list','Batal','wide')}`
  const [a,b]=compare.map(i=>docs[i])
  const message=['Semak nombor gelas pada kedua-duanya.','Cuba susun tiga warna dari kiri ke kanan.','Siapa di tengah? Siapa tak ambil tag yang tinggal?']
  return `${title('BANDING BUKTI','Cuba bandingkan')}
    ${s.mode===0&&a.link===b.link?'<p class="tip">'+message[a.link]+'</p>':''}
    <div class="side">${compare.map(i=>btn('zoom:'+i,paper(docs[i],i)+icon('zoom'),'paperButton')).join('')}</div>
    ${btn('compare','Tukar pasangan','wide')}${btn('board','Catat dalam nota '+next,'wide red')}`
}
function suspect(i){
  const p=people[i],cracked=s.broken.includes(i)
  const qa=interviews[i].slice()
  if(s.mode===2&&i===2)qa[2]=secondClaim
  return `${btn('sus',icon('back')+' Semua suspek','bare')}
    <div class="bio">${pic(p.art)}<div><div class="mono">${p.job}</div><h2>${p.name}, ${p.age}</h2><b>${p.role}</b><p>${p.detail}</p></div></div>
    <div class="row"><h3>Soal siasat</h3><b class="unverified">Belum disahkan</b></div>
    ${questions.map((q,j)=>{
      const n=i*3+j
      return btn('ask:'+n,(s.asked.includes(n)?'✓ ':'')+q,'question')+
        (s.asked.includes(n)?`<blockquote>“${qa[j]}”</blockquote>`:'')
    }).join('')}
    ${cracked?`<div class="tip"><b>${i===0?'Cerita dah berubah':'Rupanya tersilap ingat'}</b><p>“${i===0?confession:secondReply}”</p></div>${btn('doc:5','Tengok video asal '+next,'wide teal')}`:
      btn('challenge:'+i,'Tunjuk bukti '+next,'red wide')}
    ${btn('person:'+((i+1)%3),'Tanya '+names[(i+1)%3]+' pula','wide')}`
}
function timeline(){
  return `${title('17 OGOS 2024 · PAGI','Garis masa')}
    <p class="small">Ikut waktu kejadian. Tekan mana-mana bukti untuk semak balik.</p>
    ${[...s.read.map(i=>[docs[i].at,docs[i].title,i]),['02:15','Pak Din rasa tiga gelas'],['02:17','Gol! Pak Din rebah']].sort((a,b)=>a[0].localeCompare(b[0])).map(([t,v,i])=>btn(i==null?'file':'ref:'+i,'<b>'+t+'</b>'+v+next,'time')).join('')}
    ${btn('list','Buka bukti lain','wide')}${btn('board','Balik ke nota','teal wide')}`
}
function accusation(){
  const ready=!s.picks.includes(-1)
  return `${title('OKAY DETEKTIF,','Siapa punya kerja?')}${portraits('who',s.picks[0])}
    ${[places,jugs].map((list,i)=>'<h3>'+['Di meja mana?','Guna jag apa?'][i]+'</h3><div class="switch">'+list.map((v,j)=>btn('choose:'+((i+1)*3+j),v,s.picks[i+1]===j?'on':'')).join('')+'</div>').join('')}
    <p class="small">${ready?'Kalau salah, kau boleh cuba lagi.':'Pilih seorang suspek, satu meja dan satu jag.'}</p>
    ${btn('submit','Hantar tuduhan '+next,'wide red',ready?'':'disabled')}${btn('board','Semak nota dulu','wide')}`
}
function check(){
  s.attempts++
  if(equals(s.picks,solution)){finish('won');return}
  persist()
  popup(`${title('CUBAAN '+s.attempts,'Ada yang tak kena.')}<p>Gabungan ni tak sepadan dengan semua bukti. Semak balik sebelum tuduh orang lain.</p>
    ${btn('board','Semak nota','wide teal')}${btn('close','Cuba lagi','wide')}${btn('spoil','Aku nak tengok jawapan','wide bare')}`)
}
function finish(result){s.result=result;go('end')}
function reveal(){
  const won=s.result==='won'
  return `<section class="final">${title(won?'KES SELESAI · '+duration():'JAWAPAN DIBUKA',won?'Tepat sekali!':'Ini yang berlaku.')}
    <p class="answer">Lina &nbsp; / &nbsp; Meja kanan &nbsp; / &nbsp; Jag kuning</p>
    ${ending.map(([image,t,h,p])=>`<figure>${pic(image,h,true)}<figcaption><b>${t} &nbsp; ${h}</b><p>${p}</p></figcaption></figure>`).join('')}
    <h2>Macam mana nak tahu?</h2>
    <ol><li>Makmal jumpa racun dalam gelas kedua saja. Pada slip, giliran kedua datang dari <b>meja kanan</b>.</li>
    <li>Jag merah mesti betul-betul di kiri jag biru. ${s.mode===2?'Biru tak boleh di hujung kiri. Jadi ayat kedua yang betul. ':''}Kuning tak boleh di kiri. Jadi susunannya <b>merah, biru, kuning</b>.</li>
    <li>CCTV letak Apit di tengah. Dalam video, tag kuning masih ada lepas Ravi ambil tag. Ravi tak mungkin di kanan. Jadi dia di kiri. Tinggal <b>Lina di kanan</b>.</li></ol>
    <h3>Habis tu, yang lain?</h3><p>Apit tipu pasal meja sebab nak sorok siaran berbayar daripada pak cik dia. Ravi memang bergaduh pasal duit, tapi surat yang dia koyak tu cuma surat nak tarik diri daripada perniagaan tu. ${s.mode===2?'Dia silap ingat giliran ambil tag.':''}</p>
    <h3>Yang kau terlepas</h3>
    ${docs.map((d,i)=>has(i)?'':'<p><b>'+d.title+'</b> · '+wording(d.rule)+'</p>').join('')||'<p>Semua enam bukti dah kau buka.</p>'}
    <p>${9-s.asked.length} soalan tak ditanya · ${s.attempts} cubaan · ${s.hints} petunjuk</p>
    ${btn('share','Kongsi tanpa bocoran','wide red')}${btn('reset','Main semula','wide')}${btn('home','Balik ke fail','wide bare')}</section>`
}
function render(keep=false){
  const y=scrollY
  const views={file:overview,doc:()=>documentView(s.item),list:listing,person:()=>suspect(s.item),compare:comparison,
    sus:()=>title('3 SUSPEK','Siapa yang sembang?')+'<p>Tekan gambar untuk tanya soalan. Kalau ceritanya tak kena, tunjuk bukti yang kau dah buka.</p>'+portraits('person',-1,s.asked)+
      (s.mode===0?guide():'')+btn('list','Semak bukti','wide'),
    timeline,board:()=>board(s,docs),accuse:accusation,end:reveal}
  app.innerHTML=s.view==='home'?home(s):`<div class="desk">${top(s)}<section class="sheet content">${views[s.view]()}</section>${s.result?'':nav(s)}</div>`
  window.scrollTo(0,keep?y:0)
  persist()
}
function go(view,item=0){
  modal.close()
  if(view==='doc')include(s.read,item)
  if(view==='compare')compare=item>=0?[item]:[]
  s.view=view;s.item=item
  render()
}
function change(board){
  if(board===s.board)return
  s.past.push(s.board)
  if(s.past.length>60)s.past.shift()
  s.future=[];s.board=board;render(true)
}
function help(){
  popup(`<h2>Fail 001</h2><p>${file.rules}</p>
    <p>Hanya bukti yang disahkan boleh dipercayai. Cerita suspek mungkin betul, silap atau sengaja direka.</p>
    <p>Nota tak wajib. Bila dah yakin, tekan <b>Tuduh</b> dan pilih orang, meja dan jag.</p>
    ${hints.slice(0,s.hints).map((t,i)=>'<p class="tip"><b>'+(i+1)+'.</b> '+t+'</p>').join('')}
    ${s.hints<limit()?btn('hint','Buka petunjuk '+(s.hints+1)+' / '+limit(),'wide teal'):''}${btn('close','Sambung siasat','wide')}`)
}
function challenge(i,j){
  if(!s.asked.some(q=>Math.floor(q/3)===i)){
    popup(`<h3>Tanya dulu</h3><p>Dengar apa ${names[i]} cakap sebelum tunjuk bukti.</p>${btn('person:'+i,'Tanya '+names[i],'wide teal')}`);return
  }
  if((i===0&&j===4)||(i===2&&s.mode===2&&j===5)){
    if(!s.asked.includes(i===0?0:8)){
      popup('<h3>Belum ada percanggahan</h3><p>Cuba tanya pasal '+(i===0?'meja':'apa yang dia sorok')+' dulu.</p>'+btn('person:'+i,'Tanya lagi','wide'));return
    }
    include(s.broken,i)
    go('person',i)
    popup(`<h2>${i===0?'Kantoi, Apit!':'Silap ingat?'}</h2><blockquote>“${i===0?confession:secondReply}”</blockquote>${btn('doc:5','Buka video asal '+next,'red wide')}${btn('close','Sambung tanya','wide')}`)
  }else popup('<h3>Tak cukup kuat</h3><p>'+denial+'</p>'+btn('person:'+i,'Tanya lagi','wide')+btn('list','Semak bukti','wide teal'))
}
function share(){
  const msg=['🔎 SIAPA PUNYA KERJA?','Kes 001 — '+file.title,s.result==='won'?'Kes selesai!':'Jawapan dibuka',
    s.attempts+' cubaan · '+s.hints+' petunjuk · '+duration(),'Kau boleh pecahkan kes ni?',location.origin+location.pathname].join('\n')
  popup('<h2>Kongsi keputusan</h2><p class="reference">'+msg+'</p><a class="red wide" rel="noopener noreferrer" target="_blank" href="https://wa.me/?text='+encodeURIComponent(msg)+'">WhatsApp</a>'+btn('copy','Salin teks','wide'))
}
const actions={
  mode:i=>{s=fresh(i);init();render(true)},
  start:()=>{s.started=true;go(s.result?'end':s.view==='home'&&s.resume?s.resume:'file',s.resumeItem||0)},
  home:()=>{if(s.view!=='end'){s.resume=s.view==='compare'?'list':s.view;s.resumeItem=s.item}go('home')},
  reset:()=>popup('<h2>Mula semula?</h2><p>Nota dan kemajuan kes ni akan dipadam.</p>'+btn('confirm','Ya, mula semula','wide red')+btn('close','Batal','wide')),
  confirm:()=>{s=fresh(s.mode);init();go('home')},
  close:()=>modal.close(),help,hint:()=>{s.hints=Math.min(s.hints+1,limit());persist();help();modal.scrollTop=modal.scrollHeight},
  zoom:i=>popup(paper(docs[i],i)+btn('close','Tutup','wide'),'large'),
  ref:i=>popup(paper(docs[i],i)+btn('doc:'+i,'Buka bukti','wide')+btn('close','Balik','wide teal')),
  pin:i=>{s.pins=s.pins.includes(i)?s.pins.filter(n=>n!==i):[...s.pins,i];render(true)},
  compare:i=>go('compare',i??-1),
  pair:i=>{compare=docs.flatMap((d,j)=>d.link===docs[i].link?[j]:[]);compare.forEach(n=>include(s.read,n));s.view='compare';render()},
  pickDoc:i=>{compare=compare.includes(i)?compare.filter(n=>n!==i):[...compare,i];if(compare.length===2)compare.forEach(n=>include(s.read,n));render()},
  ask:i=>{include(s.asked,i);render(true);app.querySelector('[data-do="ask:'+i+'"]').nextElementSibling.scrollIntoView({block:'nearest'})},
  challenge:i=>{if(!s.read.length){popup('<h2>Belum ada bukti</h2>'+btn('list','Cari bukti','wide teal'));return}
    popup('<h3>Tunjuk '+names[i]+' bukti mana?</h3>'+cards(s,docs,s.read,'give'))},
  present:i=>{lastQuestion=i;popup('<h3>Tunjuk dekat siapa?</h3>'+portraits('showTo'))},
  showTo:i=>challenge(i,lastQuestion),give:j=>challenge(s.item,j),
  mark:i=>change(cycle(s.board,i,s.auto)),
  section:i=>{s.tab=i;render(true)},
  format:()=>{s.grid=!s.grid;render(true)},
  auto:()=>{if(!s.auto&&s.board.some((v,i)=>v===2&&cycle(s.board,i,true)===s.board)){
    notify('Ada tanda ✓ bercanggah. Betulkan dulu.');return}
    s.auto=!s.auto;render(true)},
  undo:()=>{s.future.push(s.board);s.board=s.past.pop();render(true)},
  redo:()=>{s.past.push(s.board);s.board=s.future.pop();render(true)},
  clear:()=>change(s.board.map((v,i)=>Math.floor(i/9)===s.tab?0:v)),
  who:i=>{s.picks[0]=i;render(true)},choose:i=>{s.picks[Math.floor(i/3)]=i%3;render(true)},
  submit:check,spoil:()=>popup('<h2>Betul nak tahu?</h2><p>Ini akan tutup kes dan tunjuk seluruh cerita.</p>'+btn('reveal','Buka jawapan','wide red')+btn('close','Tak jadi','wide')),
  reveal:()=>finish('revealed'),share,copy:async()=>{try{await navigator.clipboard.writeText(modal.querySelector('p').textContent);modal.close();notify('Dah salin!')}catch{modal.querySelector('p').style.userSelect='text';modal.querySelector('[data-do=copy]').textContent='Pilih dan salin teks di atas'}}
}
document.addEventListener('click',event=>{
  const control=event.target.closest('button[data-do]')
  if(!control||control.disabled)return
  const [id,arg]=control.dataset.do.split(':'),i=arg==null?undefined:Number(arg)
  if(actions[id])actions[id](i)
  else go(id,i)
})
document.addEventListener('input',e=>{if(e.target.id==='notes'){s.notes=e.target.value;persist()}})
setInterval(()=>{if(!document.hidden&&s.started&&!s.result&&s.view!=='home'){s.seconds++;if(s.seconds%15===0)persist()}},1000)
window.addEventListener('pagehide',persist)
init()
if(s.view==='compare')s.view='list'
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

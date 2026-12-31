import {names,people,places,jugs,file,evidence,hints,ending} from './case.mjs'
import {interviews,questions,denial,confession,secondClaim,secondReply} from './dialogue.mjs'
import {cycle,equals,verdict,wording} from './engine.mjs'
import {validate} from './validator.mjs'
import {fresh,restore,save} from './save.mjs'
import {btn,top,home,nav,pic,portraits,paper,cards,icon} from './ui.mjs?v=copy1'
import {board} from './board.mjs'

let s=restore(),docs,solution,compare=[],lastQuestion=0
const app=document.querySelector('#app'),modal=document.querySelector('#modal'),toast=document.querySelector('#toast')
const has=i=>s.read.includes(i)
const unlocked=()=>docs.map((d,i)=>i).filter(i=>i!==5||s.broken.includes(0))
const include=(list,n)=>{if(!list.includes(n))list.push(n)}
const limit=()=>[4,2,0][s.mode]
const next=icon('next')
const stamp='<b class="verified">Verified</b>'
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
function persist(){if(!save(s))notify('Can’t save here. Keep this tab open.')}
function popup(content,cls=''){
  modal.className=cls
  modal.innerHTML=btn('close',icon('close'),'close','aria-label="Close"')+content
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function guide(){
  let a='list',text='Check the clues'
  if(s.mode===0){
    const step=[
      [!has(0),'doc:0','Check the lab report'],
      [!has(1),'doc:1','Match the glass number to the slip'],
      [!has(4),'doc:4','Who’s on CCTV?'],
      [!s.broken.includes(0),'person:0','Ask Apit, then show him the CCTV'],
      [!has(5),'doc:5','Check Apit’s full video'],
      [!has(2),'doc:2','Check the jug photo'],
      [!has(3),'doc:3','Read the crew note'],
      [true,'board','Got all the clues. Check your notes']
    ].find(row=>row[0])
    ;[,a,text]=step
  }else if(s.read.length===6){a='accuse';text='Ready? Make your call'}
  else if(s.read.length>=4&&!s.broken.includes(0)){a='sus';text='Challenge a suspect with a clue'}
  else if(s.view==='list'){a='sus';text='Hear their side'}
  return btn(a,text+next,'wide teal')
}
function overview(){
  return `${title(file.date+' · '+file.town,file.title)}
    <div class="strip">${pic('rasa','Pak Din tasting the tea.')}</div><p>Pak Din was poisoned. But which glass was it? Find that first, then trace it back to whoever made the teh tarik.</p>
    ${stamp}<p>${file.rules}</p>
    <h3>So who made that drink?</h3>
    ${guide()}${portraits('person',-1,s.asked)}
    ${btn('timeline','Check the timeline','wide')}`
}
function listing(){
  const ids=unlocked().sort((a,b)=>Number(s.pins.includes(b))-Number(s.pins.includes(a)))
  return `<div class="row"><h2>Clues <small>${s.read.length}/6</small></h2>${btn('compare',icon('compare')+' Compare')}</div>
    <p class="small">Tap a clue to open it. Pin the important ones so they stay on top.</p>
    ${cards(s,docs,ids)}
    ${ids.length<6?btn('sus','06 &nbsp; / &nbsp; Spot a lie to unlock this '+next,'locked wide'):''}
    ${s.mode!==2?guide():''}`
}
function documentView(i){
  const d=docs[i]
  const pair=docs.findIndex((other,j)=>j!==i&&d.link===other.link)
  return `${btn('list',icon('back')+' All clues','bare')} ${stamp}
    ${title('CLUE 0'+(i+1)+' / 06',d.title)}
    ${btn('zoom:'+i,paper(d,i)+'<span>'+icon('zoom')+' Zoom in</span>','paperButton')}
    <div class="row controls">${btn('pin:'+i,icon('pin')+(s.pins.includes(i)?'Unpin':'Pin'),s.pins.includes(i)?'on':'')}${btn('compare:'+i,icon('compare')+' Compare')}${btn('present:'+i,'Show clue')}</div>
    ${s.mode===0&&unlocked().includes(pair)?btn('pair:'+i,'Compare with '+docs[pair].title+' '+next,'wide'):''}
    ${s.mode!==2?guide():btn('board','Open notes '+next,'wide teal')}`
}
function comparison(){
  if(compare.length<2)return `${title('COMPARE CLUES','Pick '+(2-compare.length)+' more')}
    ${cards(s,docs,unlocked(),'pickDoc',compare)}${btn('list','Cancel','wide')}`
  const [a,b]=compare.map(i=>docs[i])
  const message=['Match the glass number on the report to the slip.','Try lining up all three colours from left to right.','Who’s in the middle? Which tag did Ravi leave behind?']
  return `${title('COMPARE CLUES','What matches?')}
    ${s.mode===0&&a.link===b.link?'<p class="tip">'+message[a.link]+'</p>':''}
    <div class="side">${compare.map(i=>btn('zoom:'+i,paper(docs[i],i)+icon('zoom'),'paperButton')).join('')}</div>
    ${btn('compare','Pick another pair','wide')}${btn('board','Open notes '+next,'wide red')}`
}
function suspect(i){
  const p=people[i],cracked=s.broken.includes(i)
  const qa=interviews[i].slice()
  if(s.mode===2&&i===2)qa[2]=secondClaim
  return `${btn('sus',icon('back')+' All suspects','bare')}
    <div class="bio">${pic(p.art)}<div><div class="mono">${p.job}</div><h2>${p.name}, ${p.age}</h2><b>${p.role}</b><p>${p.detail}</p></div></div>
    <div class="row"><h3>Interview</h3><b class="unverified">Unverified</b></div>
    ${questions.map((q,j)=>{
      const n=i*3+j
      return btn('ask:'+n,(s.asked.includes(n)?'✓ ':'')+q,'question')+
        (s.asked.includes(n)?`<blockquote>“${qa[j]}”</blockquote>`:'')
    }).join('')}
    ${cracked?`<div class="tip"><b>${i===0?'Now the story’s changed':'Turns out he remembered wrong'}</b><p>“${i===0?confession:secondReply}”</p></div>${btn('doc:5','Open the full video '+next,'wide teal')}`:
      btn('challenge:'+i,'Show clue '+next,'red wide')}
    ${btn('person:'+((i+1)%3),'Ask '+names[(i+1)%3]+' next','wide')}`
}
function timeline(){
  return `${title('17 AUG 2024 · AM','Timeline')}
    <p class="small">Here’s what happened, in order. Tap any clue for a closer look.</p>
    ${[...s.read.map(i=>[docs[i].at,docs[i].title,i]),['02:15','Pak Din tries all three drinks'],['02:17','Goal! Pak Din collapses']].sort((a,b)=>a[0].localeCompare(b[0])).map(([t,v,i])=>btn(i==null?'file':'ref:'+i,'<b>'+t+'</b>'+v+next,'time')).join('')}
    ${btn('list','See more clues','wide')}${btn('board','Back to notes','teal wide')}`
}
function accusation(){
  const ready=!s.picks.includes(-1)
  return `${title('OKAY DETECTIVE,','Who did it?')}${portraits('who',s.picks[0])}
    ${[places,jugs].map((list,i)=>'<h3>'+['Which table?','Which jug?'][i]+'</h3><div class="switch">'+list.map((v,j)=>btn('choose:'+((i+1)*3+j),v,s.picks[i+1]===j?'on':'')).join('')+'</div>').join('')}
    <p class="small">${ready?'Don’t worry if you’re wrong. You can try again.':'Pick one suspect, one table and one jug.'}</p>
    ${btn('submit','Lock in my answer '+next,'wide red',ready?'':'disabled')}${btn('board','Check my notes first','wide')}`
}
function check(){
  s.attempts++
  if(equals(s.picks,solution)){finish('won');return}
  persist()
  popup(`${title('ATTEMPT '+s.attempts,'Eh, something’s off.')}<p>That answer doesn’t fit all the clues. Check again?</p>
    ${btn('board','Check notes','wide teal')}${btn('close','Try again','wide')}${btn('spoil','Just show me the answer','wide bare')}`)
}
function finish(result){s.result=result;go('end')}
function reveal(){
  const won=s.result==='won'
  return `<section class="final">${title(won?'CASE SOLVED · '+duration():'ANSWER REVEALED',won?'Ngam! You cracked it.':'Here’s what happened.')}
    <p class="answer">Lina &nbsp; / &nbsp; Right table &nbsp; / &nbsp; Yellow jug</p>
    ${ending.map(([image,t,h,p])=>`<figure>${pic(image,h,true)}<figcaption><b>${t} &nbsp; ${h}</b><p>${p}</p></figcaption></figure>`).join('')}
    <h2>How the clues fit</h2>
    <ol><li>Only glass 2 had poison in it. The tasting slip puts that glass at the <b>right table</b>.</li>
    <li>Red had to be immediately to the left of blue. ${s.mode===2?'So blue can’t be on the far left. That makes the first note false and the second one true. ':''}Yellow couldn’t be on the left. That leaves just one order, <b>red, blue, yellow</b>.</li>
    <li>CCTV puts Apit in the middle. The yellow tag was still there after Ravi took his, so he couldn’t be on the right. Ravi had to be on the left. That leaves <b>Lina on the right</b>.</li></ol>
    <h3>What about the others?</h3><p>Apit lied about his table to hide the sponsored livestream from Pak Long. Ravi and Pak Din really did fight over money. But that letter he tore up? He’d been planning to leave the business. ${s.mode===2?'He also got the tag order mixed up.':''}</p>
    <h3>What you missed</h3>
    ${docs.map((d,i)=>has(i)?'':'<p><b>'+d.title+'</b> · '+wording(d.rule)+'</p>').join('')||'<p>You checked all six clues. Mantap.</p>'}
    <p>Questions skipped · ${9-s.asked.length} &nbsp; Attempts · ${s.attempts} &nbsp; Hints · ${s.hints}</p>
    ${btn('share','Share result · No spoilers','wide red')}${btn('reset','Play again','wide')}${btn('home','Back to case file','wide bare')}</section>`
}
function render(keep=false){
  const y=scrollY
  const views={file:overview,doc:()=>documentView(s.item),list:listing,person:()=>suspect(s.item),compare:comparison,
    sus:()=>title('3 SUSPECTS','Who’s telling the truth?')+'<p>Tap a suspect to ask questions. If their story doesn’t match the evidence, show them a clue you’ve opened.</p>'+portraits('person',-1,s.asked)+
      (s.mode===0?guide():'')+btn('list','Check the clues','wide'),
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
  popup(`<h2>Case 001</h2><p>${file.rules}</p>
    <p>Trust the verified clues. Suspects might tell the truth, get details wrong or lie.</p>
    <p>Notes are optional. Ready? Tap <b>Accuse</b> and pick the suspect, table and jug.</p>
    ${hints.slice(0,s.hints).map((t,i)=>'<p class="tip"><b>'+(i+1)+'.</b> '+t+'</p>').join('')}
    ${s.hints<limit()?btn('hint','Show hint '+(s.hints+1)+' / '+limit(),'wide teal'):''}${btn('close','Back to the case','wide')}`)
}
function challenge(i,j){
  if(!s.asked.some(q=>Math.floor(q/3)===i)){
    popup(`<h3>Ask first</h3><p>Hear what ${names[i]} has to say before showing any clues.</p>${btn('person:'+i,'Ask '+names[i],'wide teal')}`);return
  }
  if((i===0&&j===4)||(i===2&&s.mode===2&&j===5)){
    if(!s.asked.includes(i===0?0:8)){
      popup('<h3>Ask one more thing</h3><p>Ask about '+(i===0?'the table':'what he left out')+' first.</p>'+btn('person:'+i,'Ask again','wide'));return
    }
    include(s.broken,i)
    go('person',i)
    popup(`<h2>${i===0?'Kantoi, Apit!':'Mixed up the order?'}</h2><blockquote>“${i===0?confession:secondReply}”</blockquote>${btn('doc:5','Open the full video '+next,'red wide')}${btn('close','Keep asking','wide')}`)
  }else popup('<h3>That doesn’t prove it</h3><p>'+denial+'</p>'+btn('person:'+i,'Ask again','wide')+btn('list','Check the clues','wide teal'))
}
function share(){
  const msg=['🔎 SIAPA PUNYA KERJA?','Case 001: '+file.title,s.result==='won'?'Case solved!':'Answer revealed',
    'Attempts · '+s.attempts+' / Hints · '+s.hints+' / '+duration(),'Your turn. Boleh solve tak?',location.origin+location.pathname].join('\n')
  popup('<h2>Share result</h2><p class="reference">'+msg+'</p><a class="red wide" rel="noopener noreferrer" target="_blank" href="https://wa.me/?text='+encodeURIComponent(msg)+'">WhatsApp</a>'+btn('copy','Copy text','wide'))
}
const actions={
  mode:i=>{s=fresh(i);init();render(true)},
  start:()=>{s.started=true;go(s.result?'end':s.view==='home'&&s.resume?s.resume:'file',s.resumeItem||0)},
  home:()=>{if(s.view!=='end'){s.resume=s.view==='compare'?'list':s.view;s.resumeItem=s.item}go('home')},
  reset:()=>popup('<h2>Start over?</h2><p>This clears your notes and progress for this case.</p>'+btn('confirm','Yes, restart','wide red')+btn('close','Cancel','wide')),
  confirm:()=>{s=fresh(s.mode);init();go('home')},
  close:()=>modal.close(),help,hint:()=>{s.hints=Math.min(s.hints+1,limit());persist();help();modal.scrollTop=modal.scrollHeight},
  zoom:i=>popup(paper(docs[i],i)+btn('close','Close','wide'),'large'),
  ref:i=>popup(paper(docs[i],i)+btn('doc:'+i,'Open clue','wide')+btn('close','Back','wide teal')),
  pin:i=>{s.pins=s.pins.includes(i)?s.pins.filter(n=>n!==i):[...s.pins,i];render(true)},
  compare:i=>go('compare',i??-1),
  pair:i=>{compare=docs.flatMap((d,j)=>d.link===docs[i].link?[j]:[]);compare.forEach(n=>include(s.read,n));s.view='compare';render()},
  pickDoc:i=>{compare=compare.includes(i)?compare.filter(n=>n!==i):[...compare,i];if(compare.length===2)compare.forEach(n=>include(s.read,n));render()},
  ask:i=>{include(s.asked,i);render(true);app.querySelector('[data-do="ask:'+i+'"]').nextElementSibling.scrollIntoView({block:'nearest'})},
  challenge:i=>{if(!s.read.length){popup('<h2>No clues yet</h2>'+btn('list','Find clues','wide teal'));return}
    popup('<h3>Which clue will you show '+names[i]+'?</h3>'+cards(s,docs,s.read,'give'))},
  present:i=>{lastQuestion=i;popup('<h3>Who should see this clue?</h3>'+portraits('showTo'))},
  showTo:i=>challenge(i,lastQuestion),give:j=>challenge(s.item,j),
  mark:i=>change(cycle(s.board,i,s.auto)),
  section:i=>{s.tab=i;render(true)},
  format:()=>{s.grid=!s.grid;render(true)},
  auto:()=>{if(!s.auto&&s.board.some((v,i)=>v===2&&cycle(s.board,i,true)===s.board)){
    notify('Some ✓ marks don’t match. Fix those first.');return}
    s.auto=!s.auto;render(true)},
  undo:()=>{s.future.push(s.board);s.board=s.past.pop();render(true)},
  redo:()=>{s.past.push(s.board);s.board=s.future.pop();render(true)},
  clear:()=>change(s.board.map((v,i)=>Math.floor(i/9)===s.tab?0:v)),
  who:i=>{s.picks[0]=i;render(true)},choose:i=>{s.picks[Math.floor(i/3)]=i%3;render(true)},
  submit:check,spoil:()=>popup('<h2>Sure you want spoilers?</h2><p>This closes the case and reveals the whole story.</p>'+btn('reveal','Reveal the answer','wide red')+btn('close','Wait, cancel','wide')),
  reveal:()=>finish('revealed'),share,copy:async()=>{try{await navigator.clipboard.writeText(modal.querySelector('p').textContent);modal.close();notify('Copied!')}catch{modal.querySelector('p').style.userSelect='text';modal.querySelector('[data-do=copy]').textContent='Select and copy the text above'}}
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

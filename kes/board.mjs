import {pairs,crosses,wording} from './engine.mjs'
import {btn,esc,icon} from './ui.mjs'
const glyph=['?','×','✓']
const labels=['Unsure','Ruled out','Confirmed']
export function board(s,docs){
  const [rows,columns]=pairs[s.tab]
  function cell(r,c){
    const i=s.tab*9+r*3+c
    const implied=s.auto&&crosses(s.board,i),v=implied?1:s.board[i]
    return btn('mark:'+i,(s.grid?'':columns[c]+' ')+glyph[v],'mark v'+v+(implied?' implied':''),
      `aria-label="${rows[r]} · ${columns[c]} · ${labels[v]}" ${implied?'disabled':''}`)
  }
  const refs=[[4,5],[0,1,2,3],[2,3,4,5]][s.tab].filter(i=>s.read.includes(i))
  return `<div class="row"><h2>Your notes</h2>${btn('timeline','Timeline')}</div>
    <div class="row controls">${btn('format',s.grid?'Card view':'Grid view')}${btn('auto','Auto × '+(s.auto?'on':'off'),s.auto?'on':'')}</div>
    <div class="switch">${['Who / Table','Table / Jug','Who / Jug'].map((t,i)=>btn('section:'+i,t,s.tab===i?'on':'')).join('')}</div>
    <p class="small">Tap a box to change its mark. &nbsp; ? Unsure → × No → ✓ Confirmed. ${s.auto?'Faded × marks are added automatically.':''}</p>
    <div class="${s.grid?'matrix':'blocks'}">${s.grid?'<b></b>'+columns.map(c=>'<b>'+c+'</b>').join(''):''}
    ${rows.map((r,i)=>'<b>'+r+'</b>'+columns.map((_,c)=>cell(i,c)).join('')).join('')}</div>
    <div class="row controls">${btn('undo','↶ Undo','',s.past.length?'':'disabled')}${btn('redo','↷ Redo','',s.future.length?'':'disabled')}${btn('clear','Clear section')}</div>
    <label for="notes">Private notes</label><textarea id="notes" maxlength="2500" placeholder="Something feels off? Jot it down here.">${esc(s.notes)}</textarea>
    <h3>Related clues</h3>${refs.length?refs.map(i=>btn('ref:'+i,`<b>${docs[i].title}</b><span>${wording(docs[i].rule)}</span>`,'reference')).join(''):btn('list','Check the clues first '+icon('next'),'wide')}
    ${btn('accuse','Ready? Make your call','wide red')}`
}

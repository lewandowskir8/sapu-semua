import {pairs,crosses,wording} from './engine.mjs'
import {btn,esc,icon} from './ui.mjs'
const glyph=['?','×','✓']
const labels=['Belum tahu','Tak mungkin','Pasti']
export function board(s,docs){
  const [rows,columns]=pairs[s.tab]
  function cell(r,c){
    const i=s.tab*9+r*3+c
    const implied=s.auto&&crosses(s.board,i),v=implied?1:s.board[i]
    return btn('mark:'+i,(s.grid?'':columns[c]+' ')+glyph[v],'mark v'+v+(implied?' implied':''),
      `aria-label="${rows[r]} · ${columns[c]} · ${labels[v]}" ${implied?'disabled':''}`)
  }
  const refs=[[4,5],[0,1,2,3],[2,3,4,5]][s.tab].filter(i=>s.read.includes(i))
  return `<div class="row"><h2>Nota kau</h2>${btn('timeline','Garis masa')}</div>
    <div class="row controls">${btn('format',s.grid?'Guna kad':'Guna grid')}${btn('auto','Auto × '+(s.auto?'hidup':'mati'),s.auto?'on':'')}</div>
    <div class="switch">${['Orang / Meja','Meja / Jag','Orang / Jag'].map((t,i)=>btn('section:'+i,t,s.tab===i?'on':'')).join('')}</div>
    <p class="small">Tekan berulang kali. &nbsp; ? Tak tahu → × Tak mungkin → ✓ Pasti. ${s.auto?'Tanda × pudar ikut ✓ kau.':''}</p>
    <div class="${s.grid?'matrix':'blocks'}">${s.grid?'<b></b>'+columns.map(c=>'<b>'+c+'</b>').join(''):''}
    ${rows.map((r,i)=>'<b>'+r+'</b>'+columns.map((_,c)=>cell(i,c)).join('')).join('')}</div>
    <div class="row controls">${btn('undo','↶ Undur','',s.past.length?'':'disabled')}${btn('redo','↷ Maju','',s.future.length?'':'disabled')}${btn('clear','Padam bahagian')}</div>
    <label for="notes">Catatan peribadi</label><textarea id="notes" maxlength="2500" placeholder="Apa yang tak kena tadi?">${esc(s.notes)}</textarea>
    <h3>Bukti berkaitan</h3>${refs.length?refs.map(i=>btn('ref:'+i,`<b>${docs[i].title}</b><span>${wording(docs[i].rule)}</span>`,'reference')).join(''):btn('list','Buka bukti dulu '+icon('next'),'wide')}
    ${btn('accuse','Dah yakin? Buat tuduhan','wide red')}`
}

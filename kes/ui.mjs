import {names,people,file} from './case.mjs'
import {wording} from './engine.mjs'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
  back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
  file:'M2 6h8l2 2h10v12H2zM2 6V4h8l2 2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2m-1-17q6 4 0 8m2 3q3 1 3 6',
  board:'M4 3h16v18H4zM2 7h4m-4 5h4m-4 5h4m4-9h6m-6 4h6m-6 4h4',
  accuse:'M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0Zm9-11v5m0 12v5M1 12h5m12 0h5M11 12h2',
  pin:'M8 3h8l-1 8 4 5H5l4-5zM12 16v6', hint:'M9 21h6m-6-4c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z',
  close:'M5 5l14 14m0-14L5 19', compare:'M2 4h8v16H2zM14 4h8v16h-8z',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6'
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
export const btn=(id,label,cls='',other='')=>`<button data-do="${id}" class="${cls}" ${other}>${label}</button>`
export const pic=(id,desc='',lazy=false)=>`<img ${lazy?'loading="lazy"':''} alt="${desc}" src="art/${id}.webp">`
export const modes=['Santai','Detektif','Otai']
export const tips=['Ada panduan langkah demi langkah dan 4 petunjuk.','Panduan ringkas dan 2 petunjuk.','Dua catatan bercanggah. Tiada petunjuk.']
export const portraits=(action,picked=-1,asked=[])=>`<div class="portraits">${people.map((p,i)=>btn(action+':'+i,pic(p.art)+`<span>${p.name}${picked===i?' ✓':''}</span>`+(action==='person'?`<small>${asked.filter(v=>Math.floor(v/3)===i).length}/3 soalan</small>`:''),'portrait '+(picked===i?'on':''))).join('')}</div>`
export function home(s){
  return `<div class="poster">
  <div class="top"><a href="../">${icon('back')} Lepak Lah!</a><span class="mono">SOLO &nbsp; / &nbsp; FAIL 001</span></div>
  <div class="mast"><h1>Siapa Punya <em>Kerja?</em></h1><p>Semua ada alibi. Siapa yang sembang?</p></div>
  <div class="jacket"><div class="scene">${pic('cover','Teh tumpah atas meja masa satu kedai bersorak.')}<span class="tag">PJ &nbsp; • &nbsp; 02:17 PAGI</span></div>
  <section class="sheet"><div class="row"><b class="mono">KES PERTAMA &nbsp; / &nbsp; 3–5 MIN</b><b class="stamp">${s.result?'TUTUP':s.started?'DIBUKA':'SULIT'}</b></div>
  <h2>${file.title}</h2><p>${file.brief}</p>
  <div class="lineup">${people.map(p=>pic(p.art,p.name)).join('')}<span>3 suspek. 6 bukti.<br>Siapa yang buat?</span></div>
  ${s.started?'':`<div class="switch">${modes.map((m,i)=>btn('mode:'+i,m,s.mode===i?'on':'')).join('')}</div><p class="small">${tips[s.mode]}</p>`}
  ${btn('start',(s.result?'Tengok kesudahan':s.started?'Sambung siasat':'Mula siasat')+icon('next'),'red wide')}
  ${s.started?btn('reset','Mula semula · Tukar tahap','bare wide'):''}
  </section></div><p class="credit">Kisah rekaan &nbsp; • &nbsp; ${s.started?modes[s.mode]+' &nbsp; • &nbsp; ':''}Disimpan pada peranti ini</p></div>`
}
export function paper(d,i){
  return `<article class="doc ${d.kind}">
    <div class="row mono"><span>${d.source}</span> <b>${d.at}</b></div>
    ${d.image?pic(d.image,d.title):''}
    ${d.kind==='slip'?'<h3>PERTANDINGAN TEH TARIK</h3><div class="mono">NOMBOR PESANAN 093</div>':''}
    ${d.kind==='report'?'<h3>Analisis sampel</h3><small>No. rujukan &nbsp; PJ / 1708 / 24</small>':''}
    <p>${d.intro}</p><strong>${wording(d.rule)}</strong>
    ${d.kind==='slip'?'<div class="barcode"></div>':d.kind==='report'?'<b class="stamp">DISAHKAN</b>':''}
    </article>`
}
export const thumb=(d,i)=>d.image?pic(d.image):`<span aria-hidden="true" class="mini ${d.kind}">${['MAKMAL','SLIP','', 'Nota'][i]}<i></i><i></i><i></i></span>`
export const linkTags=['Giliran','Susunan jag','Peserta']
export const cards=(s,docs,ids,act='doc',selected=[])=>`<div class="cards">${ids.map(i=>{
  const d=docs[i]
  return btn(act+':'+i,thumb(d,i)+`<span class="desc"><small>${String(i+1).padStart(2,'0')} &nbsp; / &nbsp; ${d.at} &nbsp; ${s.pins.includes(i)?'◆ PIN':''}</small><b>${d.title}</b><small>${s.read.includes(i)?linkTags[d.link]:'Belum dibuka'}</small></span>`+(act==='pickDoc'?(selected.includes(i)?'✓':'＋'):icon('next')),selected.includes(i)?'selected':'')
}).join('')}</div>`
export function top(s){
  return `<header class="top">${btn('home',icon('back')+' Fail 001','bare')}<span class="mono">${modes[s.mode]}</span>${btn('help',icon('hint')+(s.mode===2?'Peraturan':'Bantuan'),'bare')}</header>`
}
export function nav(s){
  return `<nav>${[['file','Kes','file'],['list','Bukti','search'],['sus','Suspek','people'],['board','Nota','board'],['accuse','Tuduh','accuse']].map(([v,t,k])=>{
    const active=({doc:'list',person:'sus',compare:'list',timeline:'board'})[s.view]||s.view
    return btn(v,icon(k)+t,(v===active?'active ':'')+(v==='accuse'?'charge':''))
  }).join('')}</nav>`
}

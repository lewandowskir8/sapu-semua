import {blank} from './engine.mjs'
import {file} from './case.mjs'
const key='lepak:spk:'+file.id
export function fresh(mode=0){
  return {mode,started:false,read:[],pins:[],asked:[],broken:[],notes:'',hints:0,
    board:blank(),past:[],future:[],auto:mode!==2,grid:mode!==0,tab:0,
    attempts:0,picks:[-1,-1,-1],result:'',seconds:0,view:'home',item:0}
}
export function restore(){
  try{return {...fresh(),...JSON.parse(localStorage.getItem(key))}}catch{return fresh()}
}
export function save(state){
  try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}
}

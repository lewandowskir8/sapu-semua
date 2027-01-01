// All amounts are whole RM. Asset basis includes paid and event-funded improvements.
export const rules = {
  cash:1000, timer:15, levels:3, resale:0.8, setBonus:1.45, pairBonus:1.35,
  rents:[1,1.6,2.3,3], maxSpread:0.25, offerMs:30000, animation:1150,
  modes:{
    Quick:{target:3000,lap:200}, Standard:{target:5000,lap:220},
    Long:{target:10000,lap:165}, Custom:{target:3000,lap:200}
  },
  bonus:95, tax:55, utilityPerPip:4, seatBonus:70, reliefGap:600, relief:55,
  good:[['Tax refund',65],['Business bonus',85],['Government incentive',55],['Free upgrade',70]],
  bad:[['Maintenance',45],['Repairs',60],['Unexpected expense',35],['Market dip',50]]
}
export function settings(mode='Quick', custom={}) {
  if(!Object.hasOwn(rules.modes,mode)) throw Error('Unknown mode')
  const cfg={mode,...rules.modes[mode],cash:rules.cash,timer:rules.timer}
  if(mode==='Custom'){
    for(const k of ['target','cash','timer']) cfg[k]=Number(custom[k]??cfg[k])
    if(![cfg.target,cfg.cash,cfg.timer].every(Number.isSafeInteger)||cfg.target>20000||
      cfg.cash<300||cfg.cash>5000||cfg.target<cfg.cash+500||cfg.timer<5||cfg.timer>60)
      throw Error('Cash RM300 to 5,000. Target at least RM500 above cash, up to RM20,000. Timer 5 to 60s.')
  }
  return cfg
}
export const districts={
  Food:'#ff8060', Residential:'#58c4fb', Commercial:'#bc96fa', Luxury:'#ffbf34',
  Transport:'#51d9b4', Utility:'#ed84bd'
}
const lot=(name,group,price,base,build,short=name)=>({name,group,price,base,build,short})
const event=(name,short=name)=>({name,short})
export const tiles=[
  event('START'),lot('Mamak','Food',105,24,50),lot('Kopitiam','Food',125,28,55),
  event('Rezeki'),lot('Food Court','Food',150,33,65,'Food Ct'),lot('LRT','Transport',180,39,85),
  event('Bonus'),lot('Apartment','Residential',165,35,75,'Apt'),lot('Condominium','Residential',185,40,85,'Condo'),
  event('Nasib'),lot('Bungalow','Residential',210,45,95,'Villa'),lot('Water','Utility',165,19,75),
  event('Rezeki'),lot('Shoplot','Commercial',225,48,100),lot('Office','Commercial',250,53,115),
  event('Tax'),lot('Shopping Mall','Commercial',275,58,125,'Mall'),lot('MRT','Transport',180,39,85),
  event('Nasib'),lot('Resort','Luxury',290,62,135),lot('Hotel','Luxury',315,71,145),
  event('Bonus'),lot('Sky Tower','Luxury',350,78,160,'Tower'),lot('Power','Utility',165,19,75)
]
export const groups=Object.fromEntries(Object.keys(districts).map(g=>[g,tiles.flatMap((t,i)=>t.group===g?[i]:[])]))
export const owns=(s,p)=>s.lots.flatMap((l,i)=>l?.owner===p?[i]:[])
export const set=(s,p,i)=>groups[tiles[i].group].every(k=>s.lots[k]?.owner===p)
export const value=(s,i)=>tiles[i].price+tiles[i].build*s.lots[i].level
export const resale=(s,i)=>Math.floor(value(s,i)*rules.resale)
export function finances(s,p){
  let land=0,buildings=0
  for(const i of owns(s,p)){
    land+=tiles[i].price
    buildings+=tiles[i].build*s.lots[i].level
  }
  const cash=s.players[p].cash
  return {cash,land,buildings,total:cash+land+buildings}
}
export function rent(s,i,die=3.5,level=s.lots[i].level){
  const t=tiles[i], p=s.lots[i].owner
  const base=t.base+(t.group==='Utility'?die*rules.utilityPerPip:0)
  const mult=p!==null&&set(s,p,i)?(groups[t.group].length===2?rules.pairBonus:rules.setBonus):1
  return Math.round(base*rules.rents[level]*mult)
}

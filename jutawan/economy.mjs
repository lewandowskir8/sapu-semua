// Original JUTAWAN economy. Market inputs are NAPIC 2025 provisional state averages,
// not individual city valuations. All game amounts are whole RM.
export const money=x=>'RM'+x.toLocaleString('en-MY')
export const rules = {
  cash:1100, timer:10, levels:3, resale:0.8, setBonus:1.5,
  rents:[1,2.8,5.2,8.5], maxSpread:0.35, offerMs:30000, animation:3400,
  matchMs:15*60*1000, tradeMs:30000, rentMs:4000, afkLimit:3, jailTurns:2, bail:100,
  seatBonus:35, reliefGap:650,
  modes:{Unlimited:{lap:110,minutes:null}, Quick:{lap:110,minutes:10}, Standard:{lap:110,minutes:15}},
  lucky:[['Lucky payout',100],['Small bonus',55],['Repair bill',-70],['Market fee',-45],['Lucky payout',160]]
}
export function settings(mode='Unlimited') {
  if(!Object.hasOwn(rules.modes,mode)) throw Error('Unknown mode')
  return {mode,...rules.modes[mode],cash:rules.cash,timer:rules.timer}
}
export const districts={
  Northern:'#a36a45',Perak:'#76cce8','East Coast':'#ec8eb7',Southern:'#f69b42',
  Penang:'#f05856',Borneo:'#48ba75','Klang Valley':'#416bd0',Public:'#7898a5'
}
export const market={Perlis:253129,Kedah:326403,Perak:287003,Terengganu:313482,Kelantan:278811,Melaka:251231,Johor:472977,Penang:497857,Sabah:537799,Sarawak:559437,Selangor:567505,KL:819848}
const round5=n=>Math.round(n/5)*5
// Compress market disparity so entry-level regions remain competitive.
const city=(name,group,state,landmark,art,short=name)=>{
  const price=round5(140+(market[state]-250000)*.00032)
  return {name,group,state,market:market[state],landmark,art,short,price,base:round5(price*({Northern:.17,Perak:.26,'East Coast':.27,Southern:.32,Penang:.36,Borneo:.39,'Klang Valley':.34}[group])),build:round5(price*.48)}
}
const publicLot=(name,landmark,art,short=name)=>({name,group:'Public',landmark,art,short,price:210,base:65,build:0})
const event=(name,short=name)=>({name,short})
export const tiles=[
  event('START'),
  city('Kangar','Northern','Perlis','Kota Kayang Museum','museum'),
  city('Alor Setar','Northern','Kedah','Alor Setar Tower','tower','Alor Setar'),
  publicLot('ETS','Rail station','train'),
  city('Taiping','Perak','Perak','Taiping Lake Gardens','lake'),
  city('Ipoh','Perak','Perak','Ipoh railway station','station'),
  city('Kuala Kangsar','Perak','Perak','Ubudiah Mosque','mosque','K. Kangsar'),
  event('Lucky Card','Lucky'),
  city('Kota Bharu','East Coast','Kelantan','Siti Khadijah Market','market','KB'),
  city('Kuala Terengganu','East Coast','Terengganu','Crystal Mosque','mosque','KT'),
  city('Besut','East Coast','Terengganu','Perhentian Islands','beach'),
  city('Melaka','Southern','Melaka','A Famosa','fort'),
  city('Muar','Southern','Johor','Sultan Ibrahim Jamek Mosque','mosque'),
  city('Johor Bahru','Southern','Johor','Sultan Abu Bakar Mosque','mosque','JB'),
  event('Trade'),
  city('Batu Ferringhi','Penang','Penang','Batu Ferringhi beach','beach','Batu F.'),
  city('George Town','Penang','Penang','Komtar','tower','G. Town'),
  city('Butterworth','Penang','Penang','Penang ferry terminal','ferry','B. Worth'),
  publicLot('Ferry','Passenger ferry','ferry'),
  city('Kota Kinabalu','Borneo','Sabah','Mount Kinabalu','mountain','KK'),
  city('Sandakan','Borneo','Sabah','Agnes Keith House','museum'),
  event('Jail'),
  city('Kuching','Borneo','Sarawak','Sarawak State Assembly','assembly'),
  publicLot('KLIA','Airport terminal','plane'),
  event('Lucky Card','Lucky'),
  city('Petaling Jaya','Klang Valley','Selangor','MBPJ Tower','tower','PJ'),
  city('KLCC','Klang Valley','KL','Petronas Twin Towers','twins'),
  event('Lucky Card','Lucky')
]
export const edge=(tiles.length/4)+1
export const groups=Object.fromEntries(Object.keys(districts).map(g=>[g,tiles.flatMap((t,i)=>t.group===g?[i]:[])]))
export const owns=(s,p)=>s.lots.flatMap((l,i)=>l?.owner===p?[i]:[])
export const set=(s,p,i)=>p!=null&&!!tiles[i]?.group&&groups[tiles[i].group].every(k=>s.lots[k]?.owner===p)
export const publicProperty=i=>tiles[i]?.group==='Public'
export const canBuild=(s,p,i)=>s.phase==='roll'&&s.active===p&&!s.rolled&&!s.players[p].jail&&!s.players[p].out&&s.lots[i]?.owner===p&&!publicProperty(i)&&set(s,p,i)&&s.lots[i].level<rules.levels&&s.players[p].cash>=tiles[i].build
export const value=(s,i)=>tiles[i].price+tiles[i].build*s.lots[i].level
export const resale=(s,i)=>Math.floor(value(s,i)*rules.resale)
export function finances(s,p){
  let land=0,buildings=0
  for(const i of owns(s,p)){land+=tiles[i].price;buildings+=tiles[i].build*s.lots[i].level}
  const cash=s.players[p].cash
  return {cash,land,buildings,total:cash+land+buildings}
}
export function rent(s,i,die=0,level=s.lots[i].level){
  const t=tiles[i],p=s.lots[i].owner
  if(publicProperty(i))return t.base*Math.max(1,groups.Public.filter(k=>p!==null&&s.lots[k].owner===p).length)
  return Math.round(t.base*rules.rents[level]*(set(s,p,i)?rules.setBonus:1))
}

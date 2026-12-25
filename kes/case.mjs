// Each verified statement is rendered and evaluated from the same record.
// Indices are local to a category, left-to-right as displayed.
export const people = [
  {name:'Apit',age:23,job:'Delivery rider',role:'Pak Din’s nephew',art:'apit',
   detail:'Talks fast, asyik checking his phone. Pak Din wants the motor back. No motor, no income.'},
  {name:'Lina',age:36,job:'Accounts clerk',role:'Pak Din’s eldest daughter',art:'lina',
   detail:'Short answers. No eye contact. Her dad just asked for the original account book. Duit kedai tak cukup.'},
  {name:'Ravi',age:53,job:'Cook',role:'Pak Din’s business partner',art:'ravi',
   detail:'Usually quite chill. But tadi satu kedai heard him shouting at Pak Din over his share of the profits.'}
]
export const names=people.map(p=>p.name)
export const places=['Left','Middle','Right'], jugs=['Red','Blue','Yellow']
export const file={
  id:'teh-1',title:'Teh Tarik Terakhir',date:'17 Aug 2024',town:'SS 2, Petaling Jaya',
  brief:'93rd minute. The whole mamak jumps up screaming “GOAL!” Pak Din je tak bangun. A few minutes ago, he was judging the teh tarik contest. Three contestants, three glasses. He tried all three. Now he’s dead. So who poisoned his tea?',
  rules:'Three tables in a row, as seen on camera. Everyone had their own table, glass and jug. Each jug had a different colour, same as its tag. No swapping. Police checked the footage. Nobody else touched the tea. Whoever made the poisoned drink did it on purpose, sorang je.',
  culprit:1, motive:'She’d used the shop’s money to pay off her debts and didn’t want Ayah to find out.',
  expected:[1,2,2]
}
export function evidence(otai=false){
  return [
    {at:'02:25',title:'Lab report',kind:'report',source:'Toxicology unit',link:0,
     intro:'Samples taken at 2.25 am. Glasses numbered in the order Pak Din tasted them.',rule:['sample',1]},
    {at:'02:12',title:'Tasting slip',kind:'slip',source:'Kedai Din • SS 2',link:0,
     intro:'Copy from the cashier. CCTV confirms the drinks came out in this order.',rule:['order',[1,2,0]]},
    {at:'02:09',title:'Photo of two jugs',kind:'print',image:'jag',source:'Event camera',link:1,
     intro:'Someone cropped the photo. Tak nampak where the row ends. The image hasn’t been flipped.',rule:['adjacent',0,1]},
    {at:'02:08',title:otai?'Two notes':'Crew note',kind:'memo',source:'Table check',link:1,
     intro:otai?'Two people wrote these from memory. Police checked. Exactly ONE statement is true.':'Taken during the jug check. The organisers checked it twice.',
     rule:otai?['xor',['jugAt',1,0],['notAt',2,0]]:['notAt',2,0]},
    {at:'02:03',title:'Mamak CCTV',kind:'cctv',image:'meja',source:'Camera 03',link:2,
     intro:'That’s Apit in the yellow jersey, setting up his phone at his own table. Same table sampai habis.',rule:['personAt',0,1]},
    {at:'02:06',title:'Apit’s full video',kind:'print',image:'tag',source:'Phone footage',link:2,
     intro:'Police verified the video. One tag each. Once you take yours, no putting it back.',rule:['remaining',2,2]}
  ]
}
export const hints=[
  'Which glass had poison in it? Match that number to the tasting slip. Now you know which table to check.',
  'The two jugs in the photo are side by side. Try left and middle, then middle and right. Which one matches the crew note?',
  'Apit said his phone was under the seat, kan? Show him the CCTV. Then check which tag was still there after Ravi took his.',
  'Found Apit’s table? Cross it out for the other two. Now work out who couldn’t have had the yellow jug.'
]
export const ending=[
  ['tuang','02:10','Before the whistle','Lina was at the table on the right. While the others were trying to get the buih just nice, she slipped poison into the tea in her yellow jug.'],
  ['rasa','02:15','One more sip','Pak Din tried Apit’s tea first, then Lina’s, then Ravi’s. He even gave his daughter a thumbs-up.'],
  ['cover','02:17','Gol minit ke-93','The ball went in. All eyes on the TV. As the cheering died down, Ravi heard a spoon hit the floor. He was the first to call an ambulance.'],
  ['kedai','07:30','The green book','Lina confessed. '+file.motive+' She thought he was going to the police that morning. Inside the book was a note in his handwriting. “Lina, lepas Subuh kita kira sama-sama. Ayah ada.”']
]

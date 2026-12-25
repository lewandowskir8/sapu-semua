// Each verified statement is rendered and evaluated from the same record.
// Indices are local to a category, left-to-right as displayed.
export const people = [
  {name:'Apit',age:23,job:'Delivery rider',role:'Pak Din’s nephew',art:'apit',
   detail:'Talks fast and keeps checking his phone. Pak Din wants the motorbike back. Without it, Apit can’t earn a living.'},
  {name:'Lina',age:36,job:'Accounts clerk',role:'Pak Din’s eldest daughter',art:'lina',
   detail:'Keeps giving short answers and avoids eye contact. Her dad asked to see the original account book. Some shop money is missing.'},
  {name:'Ravi',age:53,job:'Cook',role:'Pak Din’s business partner',art:'ravi',
   detail:'Usually quite chill. But earlier, everyone at the kedai heard him arguing with Pak Din over his share of the profits.'}
]
export const names=people.map(p=>p.name)
export const places=['Left','Middle','Right'], jugs=['Red','Blue','Yellow']
export const file={
  id:'teh-1',title:'Teh Tarik Terakhir',date:'17 Aug 2024',town:'SS 2, Petaling Jaya',
  brief:'93rd minute. Everyone at the mamak jumps up screaming “GOAL!” Except Pak Din. Just minutes earlier, he judged a teh tarik contest. Three contestants, three glasses. He tried all three, but now he’s dead. Someone poisoned his tea. Can you figure out who?',
  rules:'The CCTV shows three tables in a row. Each contestant had their own table, glass and jug. Each jug matched a different coloured tag. Nobody swapped tables, glasses or jugs. Police checked the footage. Nobody else touched the tea. Only one person was responsible, and it was no accident.',
  culprit:1, motive:'She’d used the shop’s money to pay off her debts and didn’t want Ayah to find out.',
  expected:[1,2,2]
}
export function evidence(otai=false){
  return [
    {at:'02:25',title:'Lab report',kind:'report',source:'Police lab',link:0,
     intro:'The lab took samples at 2.25 am. Each glass was numbered in the order Pak Din tasted it.',rule:['sample',1]},
    {at:'02:12',title:'Tasting slip',kind:'slip',source:'Kedai Din • SS 2',link:0,
     intro:'Copy from the cashier. CCTV confirms the drinks came out in this order.',rule:['order',[1,2,0]]},
    {at:'02:09',title:'Photo of two jugs',kind:'print',image:'jag',source:'Event camera',link:1,
     intro:'The photo is cropped, so we can’t see the ends of the row. It hasn’t been flipped.',rule:['adjacent',0,1]},
    {at:'02:08',title:otai?'Two notes':'Crew note',kind:'memo',source:'Table check',link:1,
     intro:otai?'Two people wrote down what they remembered. Police checked both notes. Exactly ONE statement is true.':'Taken during the jug check. The organisers checked it twice.',
     rule:otai?['xor',['jugAt',1,0],['notAt',2,0]]:['notAt',2,0]},
    {at:'02:03',title:'Mamak CCTV',kind:'cctv',image:'meja',source:'Camera 03',link:2,
     intro:'That’s Apit in the yellow jersey, setting up his phone at his table. He stayed at that table until the end.',rule:['personAt',0,1]},
    {at:'02:06',title:'Apit’s full video',kind:'print',image:'tag',source:'Phone footage',link:2,
     intro:'Police checked the full video. Everyone took one tag. Nobody put their tag back.',rule:['remaining',2,2]}
  ]
}
export const hints=[
  'Which glass had poison in it? Match that number to the tasting slip. Now you know which table to check.',
  'The two jugs in the photo are side by side. Try left and middle, then middle and right. Which one matches the crew note?',
  'Apit said his phone was under his motorbike seat, kan? Compare his story with the CCTV. Then check which tag was still there after Ravi took his.',
  'Found Apit’s table? Cross it out for the other two. Now work out who couldn’t have had the yellow jug.'
]
export const ending=[
  ['tuang','02:10','Before the final whistle','Lina was at the right table. While the others focused on making their teh tarik, she poisoned the tea in her yellow jug.'],
  ['rasa','02:15','One more sip','Pak Din tried Apit’s tea first, then Lina’s, then Ravi’s. He even gave his daughter a thumbs-up.'],
  ['cover','02:17','93rd-minute goal','Goal! Everyone was looking at the TV. When the cheering stopped, Ravi heard a spoon hit the floor. He was the first to call an ambulance.'],
  ['kedai','07:30','The green book','Lina confessed. '+file.motive+' She thought he was going to the police that morning. Inside the book was a note in his handwriting. “Lina, we’ll go through the accounts together after Subuh. Ayah’s here for you.”']
]

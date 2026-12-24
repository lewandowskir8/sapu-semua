/* Starter pack. References checked against the cited source; additional packs can use the same schema. */
(function(root){
const bank=[];
const add=(id,category,difficulty,malaysia,source,text,correct,wrong,explanation)=>{
 bank.push({id,category,difficulty,malaysia,source,text,type:'multiple-choice',correctId:'a',options:[correct,...wrong].map((text,i)=>({id:'abcd'[i],text})),explanation});
};
const my='https://www.jupem.gov.my/v1/wp-content/uploads/2016/08/Toponymic-Guidelines-For-Map-and-Other-Editors-for-International-Use.pdf#page=28';
const map='https://storage.ebrochures.malaysia.travel/storage/idb/IDB_ISLANDS%20AND%20BEACHES_2026.pdf#page=4';
const geo='https://unstats.un.org/Unsd/geoinfo/UNGEGN/docs/1st-session/GEGN.2_2019_CRP.131_5c_World_Capital_City_Names_and_Revised_World_Country_Names_2019.pdf#page=3';
const nasa='https://science.nasa.gov/solar-system/solar-system-facts/';
const size='https://science.nasa.gov/solar-system/planet-sizes-and-locations-in-our-solar-system/';
const si='https://www.bipm.org/en/measurement-units/si-base-units';
const wh='https://whc.unesco.org/en/list';
const mulu='https://whc.unesco.org/en/list/1013/';
const heritage='https://whc.unesco.org/en/list/1223';
const breakfast='https://ich.unesco.org/en/RL/breakfast-culture-in-malaysia-dining-experience-in-a-multi-ethnic-society-02113';
const dondang='https://ich.unesco.org/en/RL/dondang-sayang-01410';
const mak='https://ich.unesco.org/en/RL/mak-yong-theatre-00167';
const songket='https://ich.unesco.org/en/RL/songket-01505';
const asean='https://www.mygov.gov.my/ms-MY/blog/68a2f1c8bad5160ae6cf005d';
const badminton='https://www.olympics.com/ioc/badminton-world-federation';
const oscar='https://www.oscars.org/oscars/ceremonies/1998';
const mario='https://www.nintendo.com/us/explore/characters/mario/about/';
const smash='https://www.nintendo.com/en-gb/Games/Nintendo-64/Super-Smash-Bros-269756.html';
const web='https://www.computerhistory.org/revolution/the-web/20/385';
const rows=[
['my01','Malaysia','Easy',1,my,'What is the administrative capital of Sabah?','Kota Kinabalu','Sandakan|Tawau|Lahad Datu','Kota Kinabalu is Sabah’s state capital.'],
['my02','Malaysia','Easy',1,my,'Which city is the capital of Sarawak?','Kuching','Miri|Sibu|Bintulu','Kuching is Sarawak’s state capital.'],
['my03','Malaysia','Medium',1,my,'What is the state capital of Perlis?','Kangar','Arau|Alor Setar|Ipoh','Kangar is the administrative capital.'],
['my04','Malaysia','Medium',1,my,'Seremban is the capital of which state?','Negeri Sembilan','Melaka|Pahang|Johor','Seremban is the capital of Negeri Sembilan.'],
['my05','Malaysia','Easy',1,my,'Which city is the state capital of Penang?','George Town','Butterworth|Bayan Lepas|Bukit Mertajam','George Town is Penang’s capital.'],
['my06','Malaysia','Medium',1,my,'How many states make up Malaysia?','13','11|14|16','Malaysia has 13 states and three federal territories.'],
['my07','Malaysia','Easy',1,my,'Which sea separates Peninsular Malaysia from East Malaysia?','South China Sea','Red Sea|Java Sea|Andaman Sea','The two regions are separated by the South China Sea.'],
['my08','Malaysia','Medium',1,my,'Which of these is a federal territory?','Labuan','Langkawi|Tioman|Pangkor','Labuan is one of three federal territories.'],
['my09','Malaysia','Medium',1,map,'KLIA is physically located in which state?','Selangor','Kuala Lumpur|Negeri Sembilan|Melaka','KLIA is in Selangor, despite its name.'],
['my10','Malaysia','Hard',1,map,'Senai International Airport is in which state?','Johor','Kedah|Pahang|Perak','Senai Airport serves Johor.'],
['my11','Malaysia','Medium',1,mulu,'Which state is home to Gunung Mulu National Park?','Sarawak','Sabah|Pahang|Perak','Gunung Mulu is in Sarawak on Borneo.'],
['my12','Malaysia','Hard',1,mulu,'Which creatures live in huge numbers in Mulu’s caves?','Bats and swiftlets','Penguins and seals|Ostriches and emus|Whales and dolphins','Mulu’s caves provide habitat for bats and cave swiftlets.'],
['my13','History','Medium',1,heritage,'Which city shares a UNESCO heritage listing with Melaka?','George Town','Kuala Lumpur|Kuching|Ipoh','Both cities developed through maritime trade and cultural exchange.'],
['my14','History','Hard',1,heritage,'Which European power is associated with George Town’s development from the late 18th century?','Britain','Spain|Italy|Germany','George Town developed during the British colonial period.'],
['my15','History','Hard',1,asean,'Which year was ASEAN founded?','1967','1957|1977|1987','Malaysia was one of ASEAN’s five founding members in 1967.'],
['my16','History','Medium',1,asean,'Which Malaysian city hosted ASEAN’s first official meeting in 1967?','Kuala Lumpur','Kuantan|Kuching|Johor Bahru','Malaysia hosted the meeting in Kuala Lumpur.'],
['my17','Food & Drinks','Easy',1,breakfast,'Which drink is part of Malaysia’s UNESCO-listed breakfast culture?','Teh tarik','Root beer|Espresso martini|Lemon soda','The listing includes teh tarik with traditional breakfast dishes.'],
['my18','Food & Drinks','Medium',1,breakfast,'In which year was Malaysian breakfast culture inscribed by UNESCO?','2024','2004|2014|1994','UNESCO added Malaysian breakfast culture in 2024.'],
['my19','Malaysian Nostalgia','Hard',1,mak,'Mak Yong theatre originated in which state?','Kelantan','Selangor|Johor|Sarawak','The traditional theatre originated in Kelantan.'],
['my20','Malaysian Nostalgia','Medium',1,songket,'Which traditional Malaysian textile uses decorative gold or silver thread?','Songket','Denim|Felt|Corduroy','Songket uses supplementary metallic threads to create patterns.'],
['my21','Malaysian Nostalgia','Hard',1,songket,'What is the traditional floor loom for songket called?','Kek','Wau|Gasing|Kompang','A kek is the two-pedal loom traditionally used to weave songket.'],
['my22','Music','Hard',1,dondang,'Dondang Sayang is especially associated with which state?','Melaka','Perlis|Sabah|Pahang','It is practised by several Melaka communities.'],
['my23','Music','Hard',1,dondang,'Which instrument traditionally accompanies Dondang Sayang?','Violin','Electric bass|Synthesizer|Bagpipes','Traditional accompaniment includes violin, gong and tambourine.'],
['my24','Bahasa & Language','Medium',1,dondang,'Dondang Sayang singers traditionally exchange verses of how many lines?','Four','Two|Six|Eight','They sing quatrains, or four-line verses.'],
['my25','Sports','Medium',1,badminton,'The Badminton World Federation headquarters is located in which Malaysian city?','Kuala Lumpur','Ipoh|Kota Bharu|Kuching','The BWF headquarters is in Kuala Lumpur.'],
['my26','Malaysia','Hard',1,wh,'Which Malaysian UNESCO listing is specifically associated with the archaeology of a valley?','Lenggong Valley','Cameron Highlands|Klang Valley|Kinta Valley','The Archaeological Heritage of the Lenggong Valley is listed.'],
['g01','World Geography','Easy',0,geo,'What is the capital of Australia?','Canberra','Sydney|Melbourne|Perth','Canberra, not Sydney, is Australia’s capital.'],
['g02','World Geography','Medium',0,geo,'What is the capital of Canada?','Ottawa','Toronto|Vancouver|Montreal','Ottawa is Canada’s capital.'],
['g03','World Geography','Medium',0,geo,'What is the capital of Brazil?','Brasília','Rio de Janeiro|São Paulo|Salvador','Brasília is the federal capital.'],
['g04','World Geography','Hard',0,geo,'What is the capital of Bhutan?','Thimphu','Dhaka|Kabul|Phnom Penh','Thimphu is Bhutan’s capital.'],
['g05','World Geography','Medium',0,geo,'What is the capital of Cambodia?','Phnom Penh','Siem Reap|Bangkok|Vientiane','Phnom Penh is Cambodia’s capital.'],
['g06','World Geography','Medium',0,geo,'Bandar Seri Begawan is the capital of which country?','Brunei','Bahrain|Bhutan|Bangladesh','Bandar Seri Begawan is Brunei’s capital.'],
['g07','World Geography','Hard',0,geo,'What is the capital of Argentina?','Buenos Aires','Santiago|Bogotá|Lima','Buenos Aires is Argentina’s capital.'],
['g08','World Geography','Hard',0,geo,'Which country has Gaborone as its capital?','Botswana','Angola|Chad|Algeria','Gaborone is the capital of Botswana.'],
['g09','World Geography','Hard',0,geo,'What is the capital of Colombia?','Bogotá','Quito|Lima|Caracas','Bogotá is Colombia’s capital.'],
['g10','World Geography','Hard',0,geo,'Which country has Baku as its capital?','Azerbaijan','Armenia|Albania|Austria','Baku is the capital of Azerbaijan.'],
['sc01','Science','Easy',0,nasa,'How many planets orbit our Sun?','8','7|9|10','There are eight officially recognized planets.'],
['sc02','Science','Easy',0,size,'Which is the largest planet in our solar system?','Jupiter','Earth|Neptune|Mars','Jupiter is the widest planet.'],
['sc03','Science','Easy',0,size,'Which planet is closest to the Sun?','Mercury','Venus|Earth|Mars','Mercury is the first planet from the Sun.'],
['sc04','Science','Medium',0,nasa,'Which galaxy contains our solar system?','Milky Way','Andromeda|Triangulum|Sombrero','Our solar system is in the Milky Way.'],
['sc05','Science','Hard',0,nasa,'What is the estimated age of our solar system?','4.6 billion years','460 million years|46 million years|46 billion years','The solar system formed about 4.6 billion years ago.'],
['sc06','Science','Medium',0,nasa,'Which pair consists only of ice giants?','Uranus and Neptune','Jupiter and Saturn|Mercury and Venus|Earth and Mars','Uranus and Neptune are ice giants.'],
['sc07','Science','Hard',0,nasa,'Which of these is a moon of Pluto?','Charon','Titan|Europa|Phobos','Charon is Pluto’s largest moon.'],
['sc08','Science','Medium',0,si,'What is the SI base unit of electric current?','Ampere','Volt|Ohm|Watt','Electric current is measured in amperes.'],
['sc09','Science','Hard',0,si,'What is the SI base unit of luminous intensity?','Candela','Lux|Lumen|Watt','Candela measures luminous intensity.'],
['sc10','Science','Medium',0,si,'Which SI base unit measures thermodynamic temperature?','Kelvin','Celsius|Fahrenheit|Joule','Kelvin is the SI base unit for temperature.'],
['sp01','Sports','Medium',0,badminton,'At which Olympics did badminton make its debut?','Barcelona 1992','Seoul 1988|Atlanta 1996|Sydney 2000','Badminton joined the Olympic programme at Barcelona.'],
['sp02','Sports','Easy',0,badminton,'Under the standard rally-scoring format, a badminton game normally targets how many points?','21','11|15|25','A game normally targets 21 points, with special rules for tied scores.'],
['sp03','Sports','Medium',0,badminton,'Which event debuted in Olympic badminton at Atlanta?','Mixed doubles','Men’s singles|Women’s singles|Men’s doubles','Mixed doubles made its Olympic debut in 1996.'],
['tv01','Movies & TV','Easy',0,oscar,'Which movie won Best Picture at the 1998 Oscars?','Titanic','Good Will Hunting|L.A. Confidential|The Full Monty','Titanic won Best Picture at the 70th Academy Awards.'],
['tv02','Movies & TV','Hard',0,oscar,'Which animated short won an Oscar at the 1998 ceremony?','Geri’s Game','Famous Fred|The Old Lady and the Pigeons|Titanic','Geri’s Game won the animated short award.'],
['gm01','Gaming','Easy',0,mario,'What is Mario’s famous occupation?','Plumber','Baker|Dentist|Pilot','Nintendo describes Mario as a plumber.'],
['gm02','Gaming','Easy',0,smash,'The original Super Smash Bros. debuted on which console?','Nintendo 64','PlayStation 2|GameCube|Wii','The original game was released for Nintendo 64.'],
['gm03','Gaming','Hard',0,smash,'How many fighters were in the original Super Smash Bros. roster?','12','8|16|24','The original roster featured 12 characters.'],
['te01','Technology','Easy',0,web,'Who invented the World Wide Web?','Tim Berners-Lee','Steve Jobs|Bill Gates|Alan Turing','Berners-Lee developed the first web browser and server at CERN.'],
['te02','Technology','Hard',0,web,'What year did Tim Berners-Lee create the first web browser?','1990','1980|2000|2010','The WorldWideWeb browser was created in 1990.'],
['te03','Technology','Hard',0,web,'What type of computer hosted the first web browser?','NeXT','Commodore 64|Apple II|IBM PC XT','Berners-Lee built the browser on a NeXT computer.'],
['ev01','Everyday Knowledge','Easy',0,si,'Which unit measures mass in the SI system?','Kilogram','Metre|Second|Ampere','The kilogram is the SI base unit of mass.'],
['ev02','Everyday Knowledge','Easy',0,si,'Which SI base unit measures length?','Metre','Litre|Gram|Second','The metre is the SI base unit of length.'],
['ev03','Everyday Knowledge','Easy',0,si,'Which SI base unit measures time?','Second','Minute|Hour|Day','The second is the SI base unit of time.'],
];
const flower='https://www.malaysia.gov.my/en/government/kenali-malaysia/national-flower';
const traditional='https://www.heritage.gov.my/ms/pengenalan-cawangan-adat-budaya/permainan-tradisi.html';
const grammy='https://www.grammy.com/awards/categories/album-of-the-year/1984/';
const ocean='https://www.nationalgeographic.com/environment/article/atlantic-ocean';
const unescoMY='https://ich.unesco.org/en/state/malaysia-MY';
rows.push(
['my27','Malaysia','Easy',1,flower,'What is Malaysia’s national flower?','Hibiscus','Lotus|Orchid|Jasmine','The hibiscus, bunga raya, became the national flower in 1960.'],
['my28','History','Hard',1,flower,'In what year was the hibiscus declared Malaysia’s national flower?','1960','1957|1963|1970','It was declared the national flower on 28 July 1960.'],
['my29','Malaysian Nostalgia','Easy',1,traditional,'Which traditional game involves moving marbles between holes in a board?','Congkak','Gasing|Wau|Sepak takraw','Congkak is played with pieces or marbles placed in holes.'],
['my30','Malaysian Nostalgia','Medium',1,traditional,'Which of these is a type of traditional Malaysian spinning top?','Gasing jantung','Wau bulan|Batu seremban|Congkak','Gasing jantung is one of several types of gasing.'],
['my31','Malaysian Nostalgia','Hard',1,traditional,'A traditional wooden congkak board resembles what shape?','Fishing boat','Pyramid|Circle|Treasure chest','Traditional boards are often shaped like boats.'],
['my32','Malaysia','Easy',1,map,'Which Malaysian state is home to Langkawi International Airport?','Kedah','Perlis|Penang|Perak','Langkawi airport is on the island in Kedah.'],
['my33','Malaysia','Easy',1,my,'Which of these is in East Malaysia?','Sarawak','Johor|Selangor|Kelantan','Sarawak is one of Malaysia’s Borneo states.'],
['my34','Malaysia','Easy',1,unescoMY,'Which Malaysian heritage item listed by UNESCO is clothing?','Kebaya','Silat|Pantun|Mak Yong','Kebaya refers to a traditional garment.'],
['my35','Malaysia','Easy',1,map,'Which of these cities is in Sabah?','Sandakan','Sibu|Ipoh|Miri','Sandakan is a city in Sabah.'],
['g11','World Geography','Easy',0,ocean,'Which is the largest ocean on Earth?','Pacific','Atlantic|Indian|Arctic','The Pacific Ocean is larger than the Atlantic.'],
['g12','World Geography','Easy',0,ocean,'Which ocean separates Europe from North America?','Atlantic','Pacific|Indian|Southern','The Atlantic lies between the Americas and Europe.'],
['mu01','Music','Easy',0,grammy,'Which artist’s album Thriller won Album of the Year at the 1984 Grammys?','Michael Jackson','David Bowie|Billy Joel|Prince','Michael Jackson won for Thriller.'],
['mu02','Music','Hard',0,'https://www.grammy.com/albums/thriller/','Who produced Michael Jackson’s Thriller album?','Quincy Jones','George Martin|Rick Rubin|Brian Eno','Quincy Jones produced Thriller.'],
['mu03','Music','Medium',0,grammy,'Which artist recorded the album Let’s Dance, nominated at the 1984 Grammys?','David Bowie','Elton John|Billy Joel|Michael Jackson','Let’s Dance is by David Bowie.'],
['gm04','Gaming','Medium',0,smash,'How many simultaneous players could the original Super Smash Bros. support on one screen?','4','2|6|8','It supported up to four players on one screen.'],
['sc11','Science','Easy',0,nasa,'Which of these is a rocky planet?','Mars','Saturn|Jupiter|Neptune','Mars is one of four rocky planets.'],
['sc13','Science','Hard',0,si,'What is the SI base unit for amount of substance?','Mole','Gram|Newton|Litre','Amount of substance is measured in moles.'],
['g13','World Geography','Hard',0,geo,'Which country has Yerevan as its capital?','Armenia','Azerbaijan|Albania|Austria','Yerevan is Armenia’s capital.'],
['g16','World Geography','Hard',0,geo,'Which country has Luanda as its capital?','Angola','Algeria|Argentina|Australia','Luanda is Angola’s capital.'],
['g14','World Geography','Medium',0,geo,'What is the capital of Bangladesh?','Dhaka','Chittagong|Thimphu|Kathmandu','Dhaka is the capital of Bangladesh.'],
['g15','World Geography','Easy',0,geo,'What is the capital of China?','Beijing','Shanghai|Guangzhou|Shenzhen','Beijing is China’s capital.']
);
for(const [id,cat,diff,my,s,q,c,w,e] of rows)add(id,cat,diff,!!my,s,q,c,w.split('|'),e);
// Arithmetic questions are independently verifiable from the calculation shown.
const arithmetic=[
['ar01','Money & Finance','Easy',true,'Your nasi lemak costs RM5 and teh tarik RM2. You pay RM10. Change?','RM3',['RM2','RM5','RM7'],'10 − 5 − 2 = RM3.'],
['ar02','Money & Finance','Medium',true,'An RM80 shirt is discounted by 25%. What do you pay?','RM60',['RM55','RM65','RM75'],'80 × 0.75 = RM60.'],
['ar03','Money & Finance','Hard',true,'A RM120 bill is shared equally by 5 friends. Each pays?','RM24',['RM20','RM25','RM30'],'120 ÷ 5 = RM24.'],
['ar04','Logic & Common Sense','Easy',false,'A dozen eggs plus half a dozen eggs equals how many eggs?','18',['12','16','24'],'12 + 6 = 18.'],
['ar05','Logic & Common Sense','Medium',false,'A clock reads 10:45. What time is it 30 minutes later?','11:15',['11:45','10:15','12:15'],'15 minutes to 11:00, then another 15 to 11:15.'],
['ar06','Logic & Common Sense','Hard',false,'Five people each shake hands once with every other person. How many handshakes occur?','10',['5','15','20'],'5 × 4 ÷ 2 = 10 distinct pairs.'],
['ar07','Money & Finance','Medium',false,'An item costs $50. Its price rises 10%, then falls 10%. What is the final price?','$49.50',['$50','$49','$51'],'50 × 1.10 × 0.90 = 49.50.'],
['ar08','Everyday Knowledge','Medium',false,'How many minutes are there in 2.5 hours?','150',['120','135','180'],'2.5 × 60 = 150.'],
['ar09','Logic & Common Sense','Hard',false,'Which number follows 2, 4, 8, 16 if each term doubles?','32',['24','28','30'],'16 × 2 = 32.'],
['ar10','Everyday Knowledge','Easy',false,'Three 500 mL bottles contain how much liquid in total?','1.5 L',['0.5 L','1 L','2 L'],'3 × 500 mL = 1500 mL = 1.5 L.']
];
for(const [id,cat,diff,my,q,c,w,e] of arithmetic)add(id,cat,diff,my,'Calculation: '+e,q,c,w,e);
if(typeof module==='object')module.exports=bank;else root.BetulQuestions=bank;
})(globalThis);

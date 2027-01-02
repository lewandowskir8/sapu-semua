/* Stable-ID editorial corrections to the original 560-question bank.
   Each distractor is selected for subject relevance, not because it is silly.
   Difficulty measures the knowledge/reasoning required, not the category. */
(function(root,factory){const apply=factory();if(typeof module==='object')module.exports=apply;else root.BetulReview=apply})(globalThis,()=>{
 const edits={
 // Local knowledge: confusable places, customs and real alternatives.
 my03:{wrong:['Arau','Padang Besar','Kuala Perlis']},
 my07:{wrong:['Sulu Sea','Strait of Malacca','Java Sea']},
 my15:{wrong:['1965','1963','1971']},
 my19:{text:'Which Malaysian state is the traditional centre of Mak Yong theatre?',explanation:'Mak Yong is particularly associated with Kelantan.'},
 my20:{wrong:['Batik','Tenun Pahang','Pua kumbu']},
 my17:{wrong:['Nasi lemak and kopi-O','Roti jala and cendol','Mee rebus and sirap bandung'],text:'Which combination is explicitly named in UNESCO’s description of Malaysian breakfast culture?'},
 'p2-malaysia-14':{wrong:['Kuala Kubu Bharu','Janda Baik','Fraser’s Hill']},
 'p2-malaysia-17':{wrong:['Snorkelling in shallow lagoons','White-water rafting','Sea kayaking'],text:'Sipadan is internationally renowned particularly for which underwater activity?'},
 'p2-malaysia-26':{wrong:['Coral reef restoration','Seabird conservation','Mangrove conservation']},
 'p2-malaysia-29':{wrong:['Gunung Mulu','Niah','Similajau']},
 'p2-malaysia-33':{wrong:['Proboscis monkey','Bornean gibbon','Pig-tailed macaque'],text:'Which primate is rehabilitated at the well-known centre in Sepilok, Sabah?'},
 'p2-malaysia-36':{wrong:['Stilt house','Rumah limas','Rumah bumbung panjang'],text:'Which traditional communal home has numerous family units under one roof and is associated with many Sarawak communities?'},
 'p2-malaysia-38':{wrong:['Tropic of Cancer','Tropic of Capricorn','Prime Meridian']},
 'p2-history-06':{wrong:['Malayan Union','Federation of Malaysia','Straits Settlements']},
 'p2-history-21':{wrong:['1783','1789','1765']},
 'p2-history-23':{wrong:['Ottoman Empire','Holy Roman Empire','Latin Empire']},
 'p2-history-15':{wrong:['Cuneiform','Demotic','Phoenician alphabet']},
 'p2-history-17':{wrong:['William Caxton','Aldus Manutius','Johann Fust']},
 'p2-history-22':{wrong:['First televised Olympics','First Moon landing','First commercial jet flight'],text:'Which of these events happened earliest?'},
 // Science: nearby concepts and measurements rather than implausible ideas.
 'p2-science-06':{wrong:['Earth orbits the Sun','The Sun rotates on its axis','Earth’s axis is tilted'],text:'What primarily causes the Sun’s apparent daily movement across the sky?'},
 'p2-science-07':{difficulty:'Easy',wrong:['One month','One day','Six months']},
 'p2-science-08':{wrong:['Ascraeus Mons','Pavonis Mons','Arsia Mons'],text:'What is the tallest known volcano on Mars?'},
 'p2-science-13':{text:'Which human organ is usually described as the largest by external surface area?',wrong:['Liver','Lungs','Small intestine'],explanation:'The skin is the body’s external covering and is conventionally described as its largest organ.'},
 'p2-science-15':{wrong:['Ligaments','Cartilage','Fascia'],difficulty:'Medium'},
 'p2-science-16':{wrong:['Heat from the air','Minerals in the soil','Chemical energy from oxygen']},
 'p2-science-18':{wrong:['Oxygen','Nitrogen','Water vapour'],difficulty:'Medium'},
 'p2-science-23':{difficulty:'Medium'},
 'p2-science-24':{wrong:['Hydrogen and methane','Helium and methane','Hydrogen and nitrogen']},
 'p3-13':{wrong:['It is at a lower temperature','It has a lower density','It reflects more infrared radiation'],difficulty:'Medium'},
 'p3-14':{wrong:['Higher pressure inside from warming','Higher outside pressure','Air leaks into the snack bag'],text:'At the same temperature, why does a sealed snack bag swell when taken up a mountain?'},
 'p3-15':{text:'What are the adjustable tiny pores on a leaf through which gases are exchanged called?',wrong:['Lenticels','Xylem','Root hairs']},
 // Food: real dishes, ingredients or methods. Narrow questions with regional variations.
 'p2-food-drinks-11':{wrong:['Lime juice','Vinegar','Asam keping'],text:'Which pulp is a characteristic souring ingredient in Penang asam laksa?',explanation:'Tamarind pulp (asam jawa) is a characteristic ingredient in Penang asam laksa.'},
 'p2-food-drinks-12':{wrong:['Yellow wheat noodles','Flat rice noodles','Glass noodles']},
 'p2-food-drinks-19':{wrong:['Coconut and palm sugar','Sweet red bean paste','Sesame and sugar']},
 'p2-food-drinks-20':{wrong:['Sata','Keropok lekor','Fish balls'],text:'Which snack is commonly a flat parcel of spiced fish paste grilled in a leaf?',explanation:'Otak-otak is commonly grilled as a flat leaf-wrapped fish paste.'},
 'p2-food-drinks-22':{wrong:['Chickpeas','Mung bean sprouts','Soybeans'],text:'In a typical Malaysian mamak’s dhal curry using masoor dal, what is the principal pulse?'},
 'p2-food-drinks-25':{correct:'A frothy top',wrong:['A darker, stronger colour','A layer of cream','A clear, still surface'],text:'What is the signature visible result of repeatedly pulling teh tarik?'},
 'p2-food-drinks-27':{wrong:['Serving food in a woven basket','Carrying rice in a clay pot','Cooking rice over charcoal']},
 'p2-food-drinks-28':{wrong:['Minced chicken','Bean curd paste','Shrimp paste']},
 'p2-food-drinks-39':{wrong:['Vinegar','Salt brine','Coconut milk'],text:'What normally cures the fish in traditional ceviche without heat?',explanation:'Acid in citrus juice denatures the proteins in the fish.'},
 'p2-food-drinks-40':{wrong:['Caraway','Cumin','Black pepper']},
 'p2-food-drinks-41':{wrong:['Burrito','Enchilada','Tostada']},
 'p2-food-drinks-43':{correct:'Cod and haddock',wrong:['Salmon and trout','Tuna and mackerel','Sardines and anchovies'],text:'Which pair of fish are most traditionally associated with British fish and chips?',explanation:'Cod and haddock are the two classic choices for British fish and chips.' ,difficulty:'Medium'},
 // Sports: genuine runner-up/closely related terms, not nonsense.
 'p2-sports-05':{wrong:['Rashid and Rahman Sidek','Cheah Soon Kit and Yap Kim Hock','Goh V Shem and Tan Wee Kiong']},
 'p2-sports-07':{wrong:['Men’s doubles','Women’s doubles','Women’s singles'],difficulty:'Medium'},
 'p2-sports-08':{wrong:['Leong Mun Yee','Nur Dhabitah Sabri','Wendy Ng Yan Yee']},
 'p2-sports-12':{difficulty:'Easy'},
 'p2-sports-13':{wrong:['Brace','Double','Clean sheet']},
 'p2-sports-15':{wrong:['Centre-back','Sweeper','Wing-back']},
 'p2-sports-20':{wrong:['35','45','50']},
 'p2-sports-24':{difficulty:'Medium'},
 'p2-sports-29':{wrong:['41 km','43 km','40 km']},
 'p3-22':{wrong:['A two-point lead','The first to 31','The first to 32']},
 // Media/gaming: similar characters, films and features.
 'p2-movies-tv-03':{wrong:['Monsta','WAU Animation','Animasia Studio']},
 'p2-movies-tv-05':{wrong:['I.R.I.S. Neo','M.A.T.A.','Alicia’s goggles'],text:'In the original Ejen Ali series, what is the name of Ali’s intelligent retinal device?',explanation:'IRIS is the original Intelligent Retinal Information System.'},
 'p2-movies-tv-06':{wrong:['Cyberjaya','Putrajaya','Kota Metro']},
 'p2-movies-tv-22':{difficulty:'Medium'},
 'p2-gaming-09':{wrong:['Yoshi','Meta Knight','King Dedede'],text:'Which Nintendo character is known for copying enemies’ abilities by inhaling them?'},
 'p2-gaming-13':{wrong:['Flareon','Leafeon','Glaceon'],difficulty:'Medium'},
 'p2-gaming-20':{wrong:['Tetris Effect','Tetris 64','Puyo Puyo Tetris'],text:'Which Tetris title introduced a 99-player online competitive mode on Nintendo Switch?'},
 'p2-gaming-18':{text:'In Among Us, what is sufficient for crewmates to win without voting out impostors, assuming no sabotage is active?',wrong:['Complete all sabotages','Complete every emergency meeting','Finish only the visual tasks']},
 'p3-33':{wrong:['FIFA Street','Rocket Racing','Trackmania']},
 'p3-28':{wrong:['The Game','EdTV','Pleasantville']},
 'p2-music-03':{wrong:['15','17','18']},
 'p2-music-21':{wrong:['Accordion','Harpsichord','Organ'],text:'Which keyboard instrument is normally played by pressing keys that make felt-covered hammers strike strings?',explanation:'A piano uses hammers to strike strings.'},
 'p2-music-22':{wrong:['Clarinet','Oboe','Recorder'],text:'Which orchestral woodwind is played by blowing across the edge of an embouchure hole?'},
 'p2-music-25':{wrong:['Dulcimer','Zither','Harpsichord']},
 'p3-31':{wrong:['Trumpet','French horn','Euphonium']},
 // Tech: options from the same domain, with close concepts.
 'p2-technology-05':{wrong:['Single sign-on','Password hashing','A passkey']},
 'p2-technology-10':{wrong:['Universal System Bus','Unified Serial Bus','Universal Serial Bridge'],difficulty:'Medium'},
 'p2-technology-13':{wrong:['A Roman emperor','A Scandinavian explorer','A medieval inventor']},
 'p2-technology-15':{wrong:['Computer worm','Trojan','Adware']},
 'p2-technology-16':{wrong:['Surge protection without backup','A voltage boost from a transformer','Emergency network routing'],difficulty:'Medium'},
 'p2-technology-17':{wrong:['Provide a firewall against all malware','Hide all tracking cookies','Replace all connection passwords']},
 'p2-technology-18':{wrong:['Send SMS over cellular voice channels','Route a call only via landline','Use a computer as a radio receiver'],difficulty:'Medium'},
 'p2-technology-22':{wrong:['User Interaction','User Identity','Utility Interface']},
 'p2-technology-23':{wrong:['Spoofing','Malvertising','Brute-force attack'],text:'What is the social-engineering technique of sending deceptive messages to steal login details called?'},
 'p2-technology-24':{wrong:['Adware','Computer worm','Ransomware'],difficulty:'Medium'},
 'p3-37':{wrong:['Bluetooth pairing','Wi-Fi calling','Wi-Fi Direct']},
 'p3-38':{wrong:['PNG','JPEG','GIF']},
 'p3-40':{wrong:['12.5 seconds','8 seconds','80 seconds']},
 // Logic/language: clarify the conditions and remove absurd alternatives.
 'ar03':{difficulty:'Easy'},
 'ar06':{wrong:['12','15','8']},
 'p2-logic-common-sense-11':{text:'Continue this arithmetic sequence with a constant step: 2, 5, 8, 11, ...'},
 'p2-logic-common-sense-12':{text:'The differences in a sequence increase by 1 each time: 1, 3, 6, 10, ... What comes next?',wrong:['14','16','17'],difficulty:'Medium'},
 'p2-logic-common-sense-25':{text:'A clock chimes six times, with 10 seconds from the first chime to the sixth. At the same interval, how long from the first to the third chime?'},
 'p2-bahasa-language-02':{wrong:['A souvenir kept for yourself','A favour','A thank-you note']},
 'p2-bahasa-language-03':{wrong:['Generous with money','Physically strong','Easy to persuade']},
 'p2-bahasa-language-07':{wrong:['Ringan tulang','Baik hati','Panjang tangan'],text:'Your friend shares their food and money willingly. Which idiom specifically describes generosity?'},
 'p2-bahasa-language-08':{wrong:['An only child','A wealthy child','A gifted child']},
 'p2-bahasa-language-10':{wrong:['Bad at dancing','Unskilled at carpentry','Quick-tempered']},
 'p2-bahasa-language-11':{wrong:['An unexpected expense','A sudden setback','An overdue payment']},
 'p2-bahasa-language-14':{wrong:['An official announcement','An opinion','A prediction']},
 'p2-bahasa-language-18':{wrong:['A private discussion','A spoken promise','A rumour deliberately spread']},

 'p2-bahasa-language-23':{wrong:['Mouses','Gooses','Childrens']},
 'p2-bahasa-language-25':{wrong:['A pair of scissor','One scissors','One scissor'],text:'What is the usual expression for exactly one two-bladed cutting tool?'},
 'p3-47':{wrong:['She had went home','She goes home','She has go home'],text:'Which sentence uses the simple past tense correctly?'},
 'p3-48':{difficulty:'Easy'},
 'p2-everyday-knowledge-03':{difficulty:'Easy'},
 'p2-everyday-knowledge-04':{wrong:['1900','1800','2100'],difficulty:'Hard'},
 'p2-everyday-knowledge-05':{wrong:['4°C','−4°C','10°C']},
 'p2-everyday-knowledge-06':{wrong:['90°C','95°C','105°C']},
 'p3-51':{wrong:['Inches','Both the same','It depends on tape length']},
 'p2-money-finance-08':{wrong:['4','6','10'],difficulty:'Medium'},
 'p3-59':{wrong:['RM52','RM53','RM55']},
 'p2-malaysian-nostalgia-24':{difficulty:'Easy'},
 'p2-malaysian-nostalgia-29':{difficulty:'Medium'}
 };

 // Curated rivals for the generated fact packs. The first is the closest 50/50
 // trap; the rest share its era, genre or industry. Co-creators of the keyed
 // work are deliberately left out so only one option is ever correct.
 const P=text=>Object.fromEntries(text.trim().split('\n').map(line=>{
  const [answer,wrong]=line.split(' = ');return [answer.trim(),wrong.split(' / ').map(v=>v.trim())];
 }));
 const peers={
 'facts4-film_director':P(`
Francis Ford Coppola = Martin Scorsese / Brian De Palma / Sidney Lumet
Jonathan Demme = David Fincher / Michael Mann / Ridley Scott
James McTeigue = Zack Snyder / Alex Proyas / Christopher Nolan
Sergio Leone = Sergio Corbucci / John Ford / Sam Peckinpah
George Lucas = J. J. Abrams / Steven Spielberg / Irvin Kershner
Roberto Benigni = Giuseppe Tornatore / Nanni Moretti / Gabriele Salvatores
Akira Kurosawa = Kenji Mizoguchi / Masaki Kobayashi / Yasujirō Ozu
Brian De Palma = Martin Scorsese / Michael Mann / William Friedkin
David Lean = John Huston / Carol Reed / Fred Zinnemann
Steven Spielberg = George Lucas / Robert Zemeckis / Joe Dante
Robert Wise = George Cukor / Vincente Minnelli / William Wyler
Sam Raimi = Marc Webb / Bryan Singer / Jon Favreau
Richard Curtis = Mike Newell / Nancy Meyers / Roger Michell
Mel Gibson = Ridley Scott / Kevin Costner / Terrence Malick
Roland Emmerich = Michael Bay / Gareth Edwards / Mimi Leder
Edward Zwick = Ridley Scott / Tony Gilroy / Fernando Meirelles
Robert Benton = Alan J. Pakula / Sydney Pollack / James L. Brooks
Federico Fellini = Michelangelo Antonioni / Luchino Visconti / Vittorio De Sica
John Sturges = John Ford / Howard Hawks / Anthony Mann
Charlie Chaplin = Buster Keaton / Harold Lloyd / Ernst Lubitsch
Wes Craven = John Carpenter / Tobe Hooper / Sean S. Cunningham
John Schlesinger = Mike Nichols / Sidney Lumet / Hal Ashby
Guy Hamilton = Lewis Gilbert / Terence Young / John Glen
Michael Bay = Joe Johnston / Roland Emmerich / Brett Ratner
Sylvester Stallone = Simon West / John McTiernan / Renny Harlin
Marc Forster = Zack Snyder / Francis Lawrence / Danny Boyle
Darren Aronofsky = Ridley Scott / Terrence Malick / Christopher Nolan
Phyllida Lloyd = Rob Marshall / Adam Shankman / Susan Stroman
J. J. Abrams = John Woo / Brad Bird / Brian De Palma
Vladimir Menshov = Eldar Ryazanov / Nikita Mikhalkov / Andrei Tarkovsky
Bill Condon = David Slade / Chris Weitz / Catherine Hardwicke
Peter MacDonald = George P. Cosmatos / Ted Kotcheff / John McTiernan
Jason Reitman = Greg Mottola / Alexander Payne / Wes Anderson
Franklin J. Schaffner = Tim Burton / Robert Wise / Richard Fleischer
Louis Leterrier = Jonathan Liebesman / Wolfgang Petersen / Tarsem Singh
Mark Steven Johnson = Tim Story / Ang Lee / Jonathan Hensleigh
Wolfgang Petersen = Volker Schlöndorff / Werner Herzog / Rainer Werner Fassbinder
Tom Hooper = Rob Marshall / Joe Wright / Stephen Daldry
John Ford = Howard Hawks / Raoul Walsh / John Huston
Tim Story = Josh Trank / Mark Steven Johnson / Brett Ratner
Anthony Minghella = Joe Wright / Edward Zwick / Sam Mendes
Olivier Dahan = François Ozon / Jean-Pierre Jeunet / Michel Hazanavicius
Nora Ephron = Nancy Meyers / Garry Marshall / Rob Reiner
Delbert Mann = Elia Kazan / Sidney Lumet / Fred Zinnemann
Vittorio De Sica = Roberto Rossellini / Luchino Visconti / Federico Fellini
Drew Goddard = Eli Roth / Sam Raimi / Edgar Wright
John Badham = Randal Kleiser / Adrian Lyne / Alan Parker
Julie Taymor = Jane Campion / Salma Hayek / Mira Nair
Lasse Hallström = David Frankel / Chris Columbus / Garry Marshall
Kenny Ortega = Adam Shankman / Anne Fletcher / Jon M. Chu
Rian Johnson = Duncan Jones / Neill Blomkamp / Alex Garland
Noam Murro = Zack Snyder / Tarsem Singh / Louis Leterrier
Ridley Scott = Tony Scott / Peter Weir / Michael Mann
M. Night Shyamalan = Alejandro Amenábar / Gore Verbinski / Frank Darabont
Yasujirō Ozu = Akira Kurosawa / Kenji Mizoguchi / Mikio Naruse
D. W. Griffith = Cecil B. DeMille / Erich von Stroheim / Thomas H. Ince
Timur Bekmambetov = Matthew Vaughn / Louis Leterrier / McG
Roman Polanski = David Lynch / Alan Parker / Brian De Palma
Mimi Leder = Michael Bay / Kathryn Bigelow / Roland Emmerich
Laurence Olivier = Orson Welles / Kenneth Branagh / Franco Zeffirelli
Mark Lewis = Chris Noonan / John Hughes / Simon Wincer
David Lynch = David Cronenberg / Jim Jarmusch / Gus Van Sant
Stephen Sommers = Jon M. Chu / Michael Bay / Len Wiseman
Spike Jonze = Michel Gondry / Charlie Kaufman / Wes Anderson
Thomas Vinterberg = Lars von Trier / Susanne Bier / Nicolas Winding Refn
Stephen Herek = Chris Columbus / Kevin Lima / Brian Levant
Kevin Smith = Richard Linklater / Robert Rodriguez / Todd Solondz
Ruben Fleischer = Michael Mann / Guy Ritchie / Ben Affleck
Bryan Singer = Peter Jackson / Rupert Sanders / Sam Raimi
Peter Webber = Joe Wright / James Ivory / Shekhar Kapur
Alejandro Amenábar = Pedro Almodóvar / Guillermo del Toro / Juan Antonio Bayona
Oleksandr Dovzhenko = Sergei Eisenstein / Dziga Vertov / Vsevolod Pudovkin
Roger Kumble = Gil Junger / Robert Iscove / Amy Heckerling
Christian Carion = Jean-Pierre Jeunet / Bertrand Tavernier / Régis Wargnier`),
 'facts4-album_artist':P(`
The Beatles = The Beach Boys / The Rolling Stones / The Kinks
Pink Floyd = Genesis / Led Zeppelin / Yes
Nirvana = Pearl Jam / Soundgarden / Alice in Chains
Linkin Park = Limp Bizkit / Papa Roach / System of a Down
Britney Spears = Christina Aguilera / Katy Perry / Jessica Simpson
Michael Jackson = Prince / Lionel Richie / Stevie Wonder
Queen = Genesis / Electric Light Orchestra / The Who
AC/DC = Aerosmith / Van Halen / Guns N' Roses
Green Day = Blink-182 / The Offspring / My Chemical Romance
Adele = Duffy / Amy Winehouse / Leona Lewis
Metallica = Megadeth / Slayer / Anthrax
U2 = Simple Minds / R.E.M. / INXS
Kylie Minogue = Dannii Minogue / Sophie Ellis-Bextor / Madonna
Madonna = Cyndi Lauper / Janet Jackson / Kylie Minogue
Red Hot Chili Peppers = Foo Fighters / Pearl Jam / Rage Against the Machine
Rihanna = Beyoncé / Ciara / Kelly Rowland
Coldplay = Keane / Snow Patrol / Travis
Selena = Gloria Estefan / Thalía / Jennifer Lopez
Evanescence = Within Temptation / Lacuna Coil / Paramore
Rammstein = Oomph! / Megaherz / Die Toten Hosen
Eminem = 50 Cent / Dr. Dre / Jay-Z
Nightwish = Within Temptation / Epica / Sonata Arctica
The Clash = The Jam / Sex Pistols / Ramones
Amy Winehouse = Duffy / Joss Stone / Adele
Bob Dylan = Woody Guthrie / Phil Ochs / Pete Seeger
Lana Del Rey = Lorde / Florence and the Machine / Marina and the Diamonds
Tupac Shakur = The Notorious B.I.G. / Ice Cube / Nas
John Lennon = George Harrison / Paul McCartney / Cat Stevens
Megadeth = Metallica / Slayer / Testament
Oasis = Blur / Pulp / The Verve
Depeche Mode = New Order / The Cure / Pet Shop Boys
Demi Lovato = Selena Gomez / Miley Cyrus / Ashley Tisdale
Avenged Sevenfold = Bullet for My Valentine / Trivium / Disturbed
Bruce Springsteen = John Mellencamp / Tom Petty / Bob Seger
Black Eyed Peas = OutKast / Pussycat Dolls / LMFAO
Scorpions = Def Leppard / Accept / Whitesnake
Black Sabbath = Deep Purple / Judas Priest / Led Zeppelin
ABBA = Roxette / Boney M. / Bee Gees
John Coltrane = Miles Davis / Sonny Rollins / Charles Mingus
Jean-Michel Jarre = Vangelis / Tangerine Dream / Kraftwerk
Jethro Tull = Genesis / King Crimson / Emerson, Lake & Palmer
Shakira = Jennifer Lopez / Thalía / Paulina Rubio
David Bowie = Bryan Ferry / Iggy Pop / Peter Gabriel
Pink = Kelly Clarkson / Avril Lavigne / Katy Perry`),
 'facts4-malaysia_films':P(`
P. Ramlee = L. Krishnan / Hussein Haniff / Phani Majumdar
Jin Ong = Chong Keat Aun / Woo Ming Jin / Chiu Keng Guan
Adrian Teh = Syamsul Yusof / Ghaz Abu Bakar / Chiu Keng Guan
Syafiq Yusof = Syamsul Yusof / Afdlin Shauki / Nik Amir Mustapha
Liew Seng Tat = Ho Yuhang / Woo Ming Jin / James Lee
Amanda Nell Eu = Tan Chui Mui / Nadiah Hamzah / Jin Ong
Yasmin Ahmad = Ho Yuhang / Osman Ali / Shuhaimi Baba
Syamsul Yusof = Syafiq Yusof / Yusof Haslam / Ghaz Abu Bakar
Yusry Abdul Halim = Afdlin Shauki / Syamsul Yusof / Aziz M. Osman
Chiu Keng Guan = Adrian Teh / Saw Teong Hin / Namewee
Tom Lin Shu-yu = Saw Teong Hin / Ho Yuhang / Chiu Keng Guan
Saw Teong Hin = Shuhaimi Baba / Yusry Abdul Halim / Aziz M. Osman
Nizam Razak = Usamah Zaid / Hassan Abd Muthalib / Goh Aun Hoe
Joel Soh = Ghaz Abu Bakar / Adrian Teh / Syafiq Yusof
Dain Said = Woo Ming Jin / Namron / Ho Yuhang
Namewee = Chiu Keng Guan / Afdlin Shauki / Mamat Khalid
Shuhaimi Baba = Erma Fatima / Yusof Haslam / Yasmin Ahmad
Afdlin Shauki = Mamat Khalid / Yusry Abdul Halim / Aziz M. Osman
Osman Ali = Kabir Bhatia / Yasmin Ahmad / Abdul Razak Mohaideen
Tunku Mona Riza = Nadiah Hamzah / Erma Fatima / Shuhaimi Baba
Zarina Abdullah = Shuhaimi Baba / Erma Fatima / Ghaz Abu Bakar
Namron = Dain Said / Nik Amir Mustapha / Bront Palarae
Kabir Bhatia = Osman Ali / Erma Fatima / Shuhaimi Baba
Viva Westi = Hanung Bramantyo / Kabir Bhatia / Shuhaimi Baba
Ng Ken Kin = Jin Ong / James Lee / Namewee
Yusof Kelana = Shuhaimi Baba / Mamat Khalid / Aziz M. Osman
Aziz M. Osman = Yusof Haslam / Shuhaimi Baba / Adman Salleh
Abdul Razak Mohaideen = Yusry Abdul Halim / Aziz M. Osman / Ahmad Idham
Yusof Haslam = Aziz M. Osman / Abdul Razak Mohaideen / Shuhaimi Baba
Phani Majumdar = P. Ramlee / L. Krishnan / Hussein Haniff
Adman Salleh = Shuhaimi Baba / U-Wei Haji Saari / Erma Fatima
Nik Amir Mustapha = Dain Said / Liew Seng Tat / Syafiq Yusof
Ghaz Abu Bakar = Syafiq Yusof / Syamsul Yusof / Adrian Teh
Mamat Khalid = Afdlin Shauki / Syafiq Yusof / Ahmad Idham`),
 'facts4-gaming':P(`
Nintendo = Sega / Capcom / Namco
Valve Corporation = id Software / Epic Games / 3D Realms
Atari = Midway Games / Williams Electronics / Taito
Electronic Arts = Ubisoft / Activision / THQ
Blizzard Entertainment = Westwood Studios / Ensemble Studios / Microsoft
Konami = Capcom / Taito / Sega
Sony Interactive Entertainment = Ubisoft / Namco / THQ
Midway Games = Capcom / Konami / Atari
Lucasfilm Games = Infocom / Interplay Entertainment / MicroProse
Namco = Taito / Sega / Konami
Bandai Namco Entertainment = Square Enix / Koei Tecmo / Atlus
Capcom = Konami / SNK / Sega
FromSoftware = Level-5 / Koei Tecmo / Square Enix`),
 'facts4-brand_founder':P(`
Sergey Brin = Jerry Yang / Marc Andreessen / Eric Schmidt
Steve Jobs = Bill Gates / Michael Dell / Paul Allen
Kiichirō Toyoda = Soichiro Honda / Michio Suzuki / Yoshisuke Aikawa
Walt Disney = Walter Lantz / Max Fleischer / William Hanna
Jeff Bezos = Pierre Omidyar / Jack Ma / Reed Hastings
Henry Ford = Ransom E. Olds / Walter Chrysler / Louis Chevrolet
August Horch = Karl Benz / Gottlieb Daimler / Ferdinand Porsche
Masaru Ibuka = Kōnosuke Matsushita / Soichiro Honda / Tokuji Hayakawa
Adolf Dassler = Rudolf Dassler / Phil Knight / Joseph William Foster
Edwin Catmull = Jeffrey Katzenberg / Chris Meledandri / Walt Disney
Pierre Omidyar = Jeff Bezos / Craig Newmark / Jerry Yang
Ferruccio Lamborghini = Enzo Ferrari / Horacio Pagani / Alfieri Maserati
Jensen Huang = Gordon Moore / Jerry Sanders / Lisa Su
Bill Hewlett = Thomas J. Watson / Robert Noyce / Michael Dell
Larry Ellison = Marc Benioff / Bill Gates / Scott McNealy
Werner von Siemens = Robert Bosch / Emil Rathenau / Carl Zeiss
Kōnosuke Matsushita = Masaru Ibuka / Tokuji Hayakawa / Toshio Iue
Rudolf Dassler = Adolf Dassler / Phil Knight / Kihachiro Onitsuka
Sandra Lerner = Meg Whitman / Judy Estrin / Carly Fiorina
Jack Ma = Pony Ma / Robin Li / Richard Liu
Hans Wilsdorf = Louis Brandt / Antoni Patek / Louis Cartier
Coco Chanel = Christian Dior / Elsa Schiaparelli / Jeanne Lanvin
George Eastman = Edwin Land / Louis Daguerre / Oskar Barnack
André Michelin = John Boyd Dunlop / Harvey Firestone / Giovanni Battista Pirelli
Tom Monaghan = John Schnatter / Dan Carney / Mike Ilitch
Leo Fender = Les Paul / Orville Gibson / Adolph Rickenbacker
Calvin Klein = Ralph Lauren / Tommy Hilfiger / Donna Karan`),
 'facts4-tech':P(`
Dennis M. Ritchie = Bjarne Stroustrup / James Gosling / Niklaus Wirth
Raymond F. Boyce = Edgar F. Codd / Michael Stonebraker / Larry Ellison
Larry Wall = Guido van Rossum / Rasmus Lerdorf / Yukihiro Matsumoto
Yukihiro Matsumoto = Guido van Rossum / Larry Wall / David Heinemeier Hansson
Roberto Ierusalimschy = Brendan Eich / John Ousterhout / Guido van Rossum
John Backus = Grace Hopper / John McCarthy / Peter Naur
Cleve Moler = Stephen Wolfram / John W. Eaton / Ross Ihaka
Jean Ichbiah = Niklaus Wirth / Bertrand Meyer / Edsger W. Dijkstra
Simon Peyton Jones = Robin Milner / Xavier Leroy / Martin Odersky
Rob Pike = Graydon Hoare / James Gosling / Anders Hejlsberg
Chris Lattner = Graydon Hoare / Brad Cox / Andrey Breslav
Donald Knuth = Leslie Lamport / Brian Kernighan / Edsger W. Dijkstra
John W. Eaton = Cleve Moler / Ross Ihaka / Stephen Wolfram
Adele Goldberg = Barbara Liskov / Grace Hopper / Bertrand Meyer
Martin Odersky = James Gosling / Rich Hickey / Andrey Breslav
Seymour Papert = John Kemeny / Mitchel Resnick / Marvin Minsky
Walter Bright = Bjarne Stroustrup / Graydon Hoare / Anders Hejlsberg
Richard Hickey = Guy Steele / John McCarthy / Martin Odersky
Joe Armstrong = José Valim / Tony Hoare / Robin Milner
Charles H. Moore = Kenneth E. Iverson / John McCarthy / John Backus
Ken Thompson = Martin Richards / Brian Kernighan / Christopher Strachey
Brendan Eich = Marc Andreessen / Tim Berners-Lee / Ryan Dahl
Anders Hejlsberg = Niklaus Wirth / Bjarne Stroustrup / James Gosling
Niklaus Wirth = Jean Ichbiah / Bertrand Meyer / Bjarne Stroustrup`),
 'facts4-film_animation':P(`
Richard Rich = Don Bluth / John Musker / Gary Trousdale
David Hand = Max Fleischer / Walter Lantz / Tex Avery
Hamilton Luske = Don Bluth / Chuck Jones / Dave Fleischer
Clyde Geronimi = Chuck Jones / Don Bluth / Tex Avery
Kirk Wise = John Musker / Ron Clements / Roger Allers
George Scribner = Don Bluth / Gary Trousdale / John Musker
Wolfgang Reitherman = Don Bluth / Ron Clements / Chuck Jones
Iwao Takamoto = Ralph Bakshi / Don Bluth / Bill Melendez
Byron Howard = Jennifer Lee / Chris Buck / Chris Williams
Tony Bancroft = Mark Dindal / Kevin Lima / Ron Clements`)
 };
 // Single-entry corrections: wrong facts, or distractors that could also be right.
 const fixes={
 'facts4-album_artist-Q115374':{correct:'Selena',explanation:'Dreaming of You (1995) was Selena’s final studio album, released after her death.',source:'https://en.wikipedia.org/wiki/Dreaming_of_You_(Selena_album)'},
 'facts4-album_artist-Q157546':{text:'Which artist or band released the album “Love at First Sting” (1984)?',explanation:'Scorpions released Love at First Sting, which includes Rock You Like a Hurricane.',source:'https://en.wikipedia.org/wiki/Love_at_First_Sting'},
 'facts4-malaysia_films-Q6782509':{text:'Who directed the Malaysian film “Masam-Masam Manis” (1965)?',source:'https://en.wikipedia.org/wiki/Masam_Masam_Manis'},
 'facts4-malaysia_films-Q5313244':{text:'Who directed “Dukun”, the Malaysian film finished in 2007 but only released in 2018?',source:'https://en.wikipedia.org/wiki/Dukun_(film)'},
 'facts4-gaming-Q610968':{text:'Which company is credited as the developer of “Mario Bros.” (1983)?',explanation:'Nintendo developed the 1983 arcade game Mario Bros.',source:'https://en.wikipedia.org/wiki/Mario_Bros.'},
 'world4-border-FRA':{wrong:['Austria','Liechtenstein','San Marino']}
 };
 // Keyed by the dish or place in the question text.
 const ambiguous={
 'lontong':['Thailand','Philippines','Vietnam'],
 'tajine':['Lebanon','Egypt','Turkey'],
 'Saganaki':['Turkey','Lebanon','Italy'],
 'skordalia':['Turkey','Lebanon','Italy'],
 'chana masala':['Thailand','Sri Lanka','Iran'],
 'moules-frites':['Netherlands','Germany','Switzerland'],
 'California roll':['Japan','Mexico','United Kingdom'],
 'yakiniku':['China','Thailand','Taiwan'],
 'Mount Tahan':['Terengganu','Perak','Selangor']
 };
 // The brand carries its founder’s name, so this is not a Medium or Hard recall.
 const eponymous=new Set(['Walt Disney','Henry Ford','Ferruccio Lamborghini','Werner von Siemens','Coco Chanel','André Michelin','Leo Fender','Calvin Klein','Bill Hewlett']);
 const replace=(q,{wrong,correct,...fields})=>({...q,...fields,options:[
  {id:q.correctId,text:correct??q.options.find(o=>o.id===q.correctId).text},
  ...(wrong||q.options.filter(o=>o.id!==q.correctId).map(o=>o.text)).map((text,i)=>({id:'bcd'[i],text}))]});
 const packs=rows=>rows.map(q=>{
  const family=q.id.slice(0,q.id.lastIndexOf('-')),fix=fixes[q.id]||{};
  const answer=fix.correct??q.options.find(o=>o.id===q.correctId).text;
  const dish=(family==='facts4-food_origin'||family==='facts4-place')&&Object.keys(ambiguous).find(k=>q.text.includes(' '+k+' '));
  const wrong=fix.wrong||peers[family]?.[answer]||(dish&&ambiguous[dish]);
  const easier=family==='facts4-brand_founder'&&eponymous.has(answer)?{difficulty:'Easy'}:{};
  return wrong||q.id in fixes?replace(q,{...fix,...easier,...(wrong?{wrong}:{})}):q;
 });
 const apply=bank=>bank.map(q=>{
  const e=edits[q.id];if(!e)return q;
  const {wrong,correct,...fields}=e;return {...q,...fields,...(wrong?{options:[{id:q.correctId,text:correct??q.options.find(o=>o.id===q.correctId).text},...wrong.map((text,i)=>({id:'bcd'[i],text}))]}:{})};
 });
 apply.packs=packs;apply.peers=peers;
 return apply;
});

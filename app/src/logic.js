export const meta = { game: "Global Football Manager", minPlayers: 1, maxPlayers: 1 };
function importedSquadFor(clubId, importedSquads = []) {
 return importedSquads.find(entry => entry.id === clubId && entry.season === "2026/27") ?? null;
}
function squadMetadata(clubId, importedSquads = []) {
 const imported = importedSquadFor(clubId, importedSquads);
 return imported ? {
  squadStatus: imported.completeness === "incomplete"
   ? ((imported.players || []).length >= 11 ? "partial" : "incomplete")
   : "reconstructed",
  squadSourcePage: imported.source.page,
  squadSourceRevision: imported.source.revision,
  squadSourceUrl: imported.source.url,
  squadSourceLicense: imported.source.license,
  squadSourceType: imported.source.type ?? 'season-page',
  squadSourceLanguage: imported.source.language ?? 'en'
 } : { squadStatus: "unverified_legacy" };
}

const CLUBS = [
 {id:'gs',name:'Galatasaray',league:'Süper Lig',country:'Türkiye',rating:83,budget:55,players:[['Uğurcan Çakır','GK',82,12,30],['Wilfried Singo','RB',82,18,26],['Davinson Sánchez','CB',83,15,30],['El Chadaille Bitshiabu','CB',77,15,21],['Ismail Jakobs','LB',79,10,27],['Lucas Torreira','DM',83,9,30],['Gabriel Sara','CM',83,25,27],['Aleksey Batrakov','AM',82,35,21],['Leroy Sané','RW',85,10,30],['Yunus Akgün','LW',81,20,26],['Victor Osimhen','ST',89,60,27]]},
 {id:'fb',name:'Fenerbahçe',league:'Süper Lig',country:'Türkiye',rating:82,budget:48,players:[['Ederson','GK',84,7,33],['Nélson Semedo','RB',80,3,33],['Milan Škriniar','CB',84,7,31],['Nathan Aké','CB',82,8,31],['Archie Brown','LB',78,22,24],['İsmail Yüksek','DM',79,15,27],['Mattéo Guendouzi','CM',83,25,27],['Marco Asensio','AM',84,9,30],['Kerem Aktürkoğlu','LW',82,15,28],['Mason Greenwood','RW',85,40,25],['Romelu Lukaku','ST',82,5,33]]},
 {id:'bjk',name:'Beşiktaş',league:'Süper Lig',country:'Türkiye',rating:81,budget:28,players:[['Alexander Nübel','GK',81,10,30],['Amir Murillo','RB',78,7,30],['Emmanuel Agbadou','CB',81,12,29],['Emirhan Topçu','CB',77,10,26],['Kassoum Ouattara','LB',76,12,22],['Wilfred Ndidi','DM',81,5,30],['Orkun Kökçü','CM',84,28,25],['Junior Olaitan','AM',78,17,24],['Ernest Poku','RW',81,20,22],['Leandro Trossard','LW',83,15,32],['Dušan Vlahović','ST',86,32,26]]},
 {id:'ts',name:'Trabzonspor',league:'Süper Lig',country:'Türkiye',rating:79,budget:22,players:[['André Onana','GK',80,8,30],['Wagner Pina','RB',77,15,24],['Chibuike Nwaiwu','CB',80,25,23],['Arseniy Batagov','CB',77,7,24],['Sidny Lopes Cabral','LB',75,8,24],['Okay Yokuşlu','DM',77,3,32],['Tim Jabol-Folcarelli','CM',76,5,27],['Ernest Muçi','AM',79,15,25],['Aral Şimşir','LW',78,15,24],['Franculino','ST',82,22,22]]},
 {id:'mc',name:'Manchester City',league:'Premier League',country:'İngiltere',rating:89,budget:150,players:[['Gianluigi Donnarumma','GK',88,45,27],['Rúben Dias','CB',87,60,29],['Marc Guéhi','CB',85,55,26],['Rayan Aït-Nouri','LB',83,40,25],['Josko Gvardiol','CB',86,70,24],['Elliot Anderson','CM',84,70,24],['Enzo Fernández','CM',85,90,25],['Rayan Cherki','AM',84,55,23],['Phil Foden','AM',88,80,26],['Erling Haaland','ST',92,220,26],['Antoine Semenyo','RW',84,60,26]]},
 {id:'ars',name:'Arsenal',league:'Premier League',country:'İngiltere',rating:88,budget:130,players:[['David Raya','GK',86,35,31],['William Saliba','CB',89,90,25],['Gabriel Magalhães','CB',87,65,29],['Jurriën Timber','RB',84,45,25],['Piero Hincapié','CB',84,45,24],['Declan Rice','DM',89,100,27],['Martín Zubimendi','CM',86,70,27],['Martin Ødegaard','AM',89,90,28],['Bukayo Saka','RW',90,130,25],['Viktor Gyökeres','ST',87,75,28],['Christos Tzolis','LW',83,35,24]]},
 {id:'liv',name:'Liverpool',league:'Premier League',country:'İngiltere',rating:88,budget:140,players:[['Alisson','GK',89,14,34],['Virgil van Dijk','CB',90,28,35],['Jérémy Jacquet','CB',82,55,21],['Milos Kerkez','LB',84,60,23],['Jeremie Frimpong','RB',86,36,26],['Ronald Araújo','CB',86,39,27],['Florian Wirtz','AM',90,130,23],['Dominik Szoboszlai','CM',85,75,26],['Alexis Mac Allister','CM',87,80,27],['Alexander Isak','ST',89,120,27],['Hugo Ekitiké','ST',84,60,24],['Mohamed Salah','RW',90,16.5,34]]},
 {id:'rma',name:'Real Madrid',league:'La Liga',country:'İspanya',rating:91,budget:170,players:[['Thibaut Courtois','GK',90,25,34],['Trent Alexander-Arnold','RB',84,55,28],['Éder Militão','CB',85,45,28],['Dean Huijsen','CB',82,50,21],['Antonio Rüdiger','CB',87,18,33],['Jude Bellingham','AM',91,150,23],['Federico Valverde','CM',90,130,28],['Aurélien Tchouaméni','DM',86,75,26],['Vinícius Júnior','LW',92,180,26],['Kylian Mbappé','ST',92,180,28],['Rodrygo','RW',87,85,25]]},
 {id:'bar',name:'Barcelona',league:'La Liga',country:'İspanya',rating:89,budget:110,players:[['Joan García','GK',84,49,25],['Jules Koundé','RB',86,46,28],['Pau Cubarsí','CB',84,115,19],['Andreas Christensen','CB',83,15,30],['Alejandro Balde','LB',84,41,23],['Pedri','CM',91,110,24],['Gavi','CM',85,46,22],['Frenkie de Jong','DM',87,33,29],['Lamine Yamal','RW',92,195,19],['Raphinha','LW',88,75,30],['Anthony Gordon','LW',85,85,25]]},
 {id:'bay',name:'Bayern München',league:'Bundesliga',country:'Almanya',rating:89,budget:130,players:[['Manuel Neuer','GK',84,1,40],['Dayot Upamecano','CB',85,55,28],['Jonathan Tah','CB',85,35,30],['Josip Stanišić','RB',82,35,26],['Alphonso Davies','LB',86,65,26],['Joshua Kimmich','DM',89,55,31],['Jamal Musiala','AM',91,140,23],['Michael Olise','RW',88,95,25],['Luis Díaz','LW',87,75,29],['Harry Kane','ST',92,65,33],['Serge Gnabry','RW',82,18,31]]},
 {id:'psg',name:'Paris Saint-Germain',league:'Ligue 1',country:'Fransa',rating:89,budget:130,players:[['Lucas Chevalier','GK',83,35,25],['Achraf Hakimi','RB',87,70,28],['Marquinhos','CB',87,18,32],['Illia Zabarnyi','CB',83,45,24],['Lucas Beraldo','CB',82,35,23],['Vitinha','CM',89,100,26],['João Neves','CM',88,110,22],['Fabián Ruiz','CM',85,35,30],['Ousmane Dembélé','RW',90,100,29],['Khvicha Kvaratskhelia','LW',89,100,25],['Désiré Doué','AM',84,75,21]]},
 {id:'int',name:'Inter',league:'Serie A',country:'İtalya',rating:87,budget:90,players:[['Josep Martínez','GK',78,8,28],['John Stones','CB',84,25,32],['Manuel Akanji','CB',84,25,31],['Alessandro Bastoni','CB',89,80,27],['Federico Dimarco','LB',87,55,29],['Nicolò Barella','CM',89,90,29],['Hakan Çalhanoğlu','DM',87,20,32],['Piotr Zieliński','CM',83,12,32],['Marcus Thuram','ST',86,65,29],['Lautaro Martínez','ST',90,100,29],['Ange-Yoan Bonny','ST',80,30,22]]}
];

// Expanded matchday squads: seven position-balanced senior options for each playable club.
// Ratings are game estimates; market values start from sourced 2026/27 estimates and evolve with age, form and development.
const EXTRA_SQUAD = {
 // Türkiye'deki dört kulübün 2026/27 TFF A takım listeleriyle eşleştirilmiş yedekleri.
 gs:[['Barış Alper Yılmaz','LW',83,30,26],['Günay Güvenç','GK',68,0.2,35],['Jankat Yılmaz','GK',70,2,22],['Eren Elmalı','LB',76,6,26],['Abdülkerim Bardakcı','CB',79,5,32],['Mario Lemina','CM',80,5,32],['Rafael Leão','LW',88,90,27]],
 fb:[['Tarık Çetin','GK',70,0.6,29],['Mert Günok','GK',72,0.4,37],['Oğuz Aydın','LW',78,15,26],['Dorgeles Nene','RW',80,18,24],['N’Golo Kanté','DM',83,5,35],['Mert Müldür','RB',76,6,27],['Vedat Muriqi','ST',80,7,32]],
 bjk:[['Doğan Alemdar','GK',74,2,24],['Taylan Bulut','RB',74,5,20],['Tiago Djaló','CB',77,7,26],['Rıdvan Yılmaz','LB',77,7,25],['Fabio Miretti','CM',78,14,23],['Salih Özcan','DM',78,7,28],['Semih Kılıçsoy','ST',76,5,21]],
 ts:[['Noah Saviolo','LW',75,12,22],['Paul Onuachu','ST',81,5,32],['Cenk Özkaçar','CB',73,3,26],['Ruslan Malinovskyi','AM',78,4,33],['Ozan Tufan','CM',74,1.5,31],['Onuralp Çevikkan','GK',68,0.8,20],['Stefan Savić','CB',77,1.5,35]],
 mc:[['Marcus Bettinelli','GK',68,0.4,34],['Gerónimo Rulli','GK',78,5,34],['Rico Lewis','RB',80,28,22],['Vitor Reis','CB',77,30,20],['Nico O’Reilly','LB',80,45,21],['Abdukodir Khusanov','CB',80,35,22],['Matheus Nunes','CM',81,30,28]],
 ars:[['Kepa Arrizabalaga','GK',78,5,32],['Illan Meslier','GK',76,8,26],['Ben White','RB',84,35,29],['Cristhian Mosquera','CB',79,30,22],['Eberechi Eze','AM',85,65,28],['Bruno Guimarães','CM',86,80,29],['Noni Madueke','RW',84,45,24]],
 liv:[['Giorgi Mamardashvili','GK',84,21,26],['Joe Gomez','CB',79,19,29],['Conor Bradley','RB',82,32,23],['Wataru Endo','DM',78,6,33],['Federico Chiesa','RW',80,18,29],['Cody Gakpo','LW',85,60,27],['Bradley Barcola','LW',85,80,24]],
 rma:[['Andriy Lunin','GK',82,18,27],['Raúl Asencio','CB',78,15,23],['Eduardo Camavinga','CM',86,75,24],['Arda Güler','AM',84,65,21],['Endrick','ST',79,45,20],['Brahim Díaz','AM',82,35,27],['Bernardo Silva','CM',86,45,32]],
 bar:[['Wojciech Szczęsny','GK',78,1.4,36],['João Cancelo','LB',82,19,32],['Eric García','CB',80,60,25],['Gerard Martín','CB',78,47,24],['Fermín López','AM',86,100,23],['Dani Olmo','AM',86,60,28],['Gabriel Jesus','ST',82,14,29]],
 bay:[['Jonas Urbig','GK',75,8,23],['Sven Ulreich','GK',68,0.2,38],['Kim Min-jae','CB',84,35,30],['Hiroki Ito','CB',80,20,27],['Konrad Laimer','RB',82,25,29],['Aleksandar Pavlović','CM',82,45,22],['Lennart Karl','AM',78,25,18]],
 psg:[['Matvey Safonov','GK',80,15,27],['Lucas Hernández','CB',82,20,30],['Nuno Mendes','LB',86,65,24],['Lee Kang-in','AM',82,30,25],['Gonçalo Ramos','ST',83,45,25],['Bradley Barcola','LW',87,90,24],['Maghnes Akliouche','AM',84,55,24]],
 int:[['Yann Sommer','GK',80,2,37],['Benjamin Pavard','CB',84,25,30],['Carlos Augusto','LB',82,25,27],['Yann-Aurel Bisseck','CB',82,35,26],['Djed Spence','RB',80,20,26],['Curtis Jones','CM',81,25,25],['Henrikh Mkhitaryan','CM',78,3,37]]
};

const PLAYER_AGES = {
 'Gianluigi Donnarumma':27,'Rúben Dias':29,'Josko Gvardiol':24,'Rodri':30,'Bernardo Silva':32,'Phil Foden':26,'Erling Haaland':26,'Jérémy Doku':24,'Rayan Cherki':23,'Tijjani Reijnders':28,'Omar Marmoush':27,'James Trafford':24,'Rico Lewis':22,'Nathan Aké':31,'John Stones':32,'Nico González':24,'Mateo Kovačić':32,'Savinho':22,
 'David Raya':31,'William Saliba':25,'Gabriel Magalhães':28,'Declan Rice':27,'Martin Ødegaard':28,'Bukayo Saka':25,'Kai Havertz':27,'Viktor Gyökeres':28,'Eberechi Eze':28,'Myles Lewis-Skelly':20,'Gabriel Martinelli':25,'Kepa Arrizabalaga':32,'Ben White':29,'Jurrien Timber':25,'Riccardo Calafiori':24,'Mikel Merino':30,'Leandro Trossard':32,'Gabriel Jesus':29,
 'Alisson':34,'Virgil van Dijk':35,'Ibrahima Konaté':27,'Alexis Mac Allister':27,'Dominik Szoboszlai':26,'Mohamed Salah':34,'Florian Wirtz':23,'Hugo Ekitiké':24,'Cody Gakpo':27,'Ryan Gravenberch':24,'Alexander Isak':27,'Giorgi Mamardashvili':26,'Conor Bradley':23,'Joe Gomez':29,'Andy Robertson':32,'Curtis Jones':25,'Federico Chiesa':29,'Darwin Núñez':27,
 'Thibaut Courtois':34,'Antonio Rüdiger':33,'Éder Militão':28,'Jude Bellingham':23,'Federico Valverde':28,'Aurélien Tchouaméni':26,'Vinícius Júnior':26,'Kylian Mbappé':28,'Rodrygo':25,'Arda Güler':21,'Dean Huijsen':21,'Andriy Lunin':27,'Dani Carvajal':34,'Fran García':27,'Raúl Asencio':23,'Eduardo Camavinga':24,'Brahim Díaz':27,'Endrick':20,
 'Joan García':25,'Ronald Araújo':27,'Pau Cubarsí':19,'Pedri':24,'Gavi':22,'Frenkie de Jong':29,'Lamine Yamal':19,'Raphinha':30,'Robert Lewandowski':38,'Ferran Torres':26,'Dani Olmo':28,'Wojciech Szczęsny':36,'Jules Koundé':28,'Alejandro Balde':23,'Eric García':25,'Marc Casadó':23,'Fermín López':23,'Pau Víctor':25,
 'Manuel Neuer':40,'Dayot Upamecano':28,'Jonathan Tah':30,'Joshua Kimmich':31,'Jamal Musiala':23,'Michael Olise':25,'Luis Díaz':29,'Harry Kane':33,'Alphonso Davies':26,'Aleksandar Pavlović':22,'Nicolas Jackson':25,'Jonas Urbig':23,'Konrad Laimer':29,'Kim Min-jae':30,'Raphaël Guerreiro':32,'Leon Goretzka':31,'Serge Gnabry':31,'Thomas Müller':37,
 'Lucas Chevalier':25,'Marquinhos':32,'Willian Pacho':25,'Vitinha':26,'João Neves':22,'Fabián Ruiz':30,'Ousmane Dembélé':29,'Khvicha Kvaratskhelia':25,'Désiré Doué':21,'Gonçalo Ramos':25,'Bradley Barcola':24,'Matvey Safonov':27,'Achraf Hakimi':28,'Lucas Hernández':30,'Nuno Mendes':24,'Warren Zaïre-Emery':20,'Lee Kang-in':25,'Ibrahim Mbaye':18,
 'Yann Sommer':38,'Alessandro Bastoni':27,'Benjamin Pavard':30,'Nicolò Barella':29,'Hakan Çalhanoğlu':32,'Federico Dimarco':29,'Lautaro Martínez':29,'Marcus Thuram':29,'Denzel Dumfries':30,'Henrikh Mkhitaryan':37,'Piotr Zieliński':32,'Josep Martínez':28,'Matteo Darmian':36,'Carlos Augusto':27,'Francesco Acerbi':38,'Davide Frattesi':27,'Luis Henrique':24,'Mehdi Taremi':34,
 'Lautaro Martínez':29,'Victor Osimhen':27,'Jamal Musiala':23,'Kenan Yıldız':21,'Bruno Fernandes':32,'Micky van de Ven':25,'Xavi Simons':23,'Benjamin Šeško':23,'Evan Ferguson':22,'Franco Mastantuono':18,'Can Uzun':21,'Santiago Giménez':25,'Victor Boniface':25,'Cole Palmer':24
};
const MARKET = [['Lautaro Martínez','ST',90,80],['Victor Osimhen','ST',89,66],['Alexander Isak','ST',89,120],['Jamal Musiala','AM',91,150],['Arda Güler','AM',84,65],['Kenan Yıldız','LW',87,75],['Florian Wirtz','AM',90,130],['Viktor Gyökeres','ST',87,64],['Rafael Leão','LW',88,90],['Bruno Fernandes','AM',88,55],['Achraf Hakimi','RB',87,70],['Micky van de Ven','CB',85,65],['Xavi Simons','AM',85,70],['Benjamin Šeško','ST',84,65],['Evan Ferguson','ST',78,28],['Endrick','ST',79,45],['Franco Mastantuono','AM',78,35],['Can Uzun','AM',79,28],['Santiago Giménez','ST',82,35],['Victor Boniface','ST',82,35],['Harry Kane','ST',92,55],['Bukayo Saka','RW',90,69],['Jude Bellingham','AM',91,150],['Declan Rice','DM',89,87],['Pedri','CM',91,140],['Lamine Yamal','RW',93,250],['Raphinha','LW',88,80],['Khvicha Kvaratskhelia','LW',89,100],['João Neves','CM',88,110],['Vitinha','CM',89,100],['Cole Palmer','AM',90,120],['Mohamed Salah','RW',90,16.5],['Virgil van Dijk','CB',90,28],['Alisson','GK',89,22],['William Saliba','CB',89,71],['Federico Valverde','CM',90,120],['Vinícius Júnior','LW',92,180],['Rodrygo','RW',87,75],['Alphonso Davies','LB',86,65]];
const PLAYER_MARKET_VALUES={
 'Uğurcan Çakır':10.5,'Günay Güvenç':0.575,'Jankat Yılmaz':1.4,'Roland Sallai':13,'Wilfried Singo':16.5,'Abdülkerim Bardakcı':6,'Davinson Sánchez':16,'El Chadaille Bitshiabu':10,'Eren Elmalı':8,'Ismail Jakobs':11,'Kaan Ayhan':4.6,'Lucas Torreira':12,'Lesley Ugochukwu':10.5,'Mario Lemina':5.5,'Gabriel Sara':14,'İlkay Gündoğan':2.5,'Renato Nhaga':4.6,'Aleksey Batrakov':11,'Yunus Akgün':17,'Leroy Sané':17,'Barış Alper Yılmaz':24,'Rafael Leão':33,'Victor Osimhen':58,'Deniz Gül':6.5,
 'Ederson':9.5,'Tarık Çetin':1.1,'Mert Günok':0.775,'Milan Škriniar':12,'Nathan Aké':8.5,'Archie Brown':8.5,'İsmail Yüksek':7,'Kojo Peprah Oppong':11,'Ben White':28,'David Raya':37,'Kepa Arrizabalaga':15.5,'Illan Meslier':19,'Cristhian Mosquera':42,'Mert Müldür':11.5,'Nélson Semedo':4.9,'Ognjen Mimović':2.7,'Yiğit Efe Demir':5,'Jayden Oosterwolde':6,'N’Golo Kanté':2.5,'Mattéo Guendouzi':32,'Marco Asensio':16,'Dorgeles Nene':26,'İrfan Can Kahveci':4.4,'Mason Greenwood':61,'Kerem Aktürkoğlu':23,'Oğuz Aydın':8,'Romelu Lukaku':5.5,'Vedat Muriqi':9,
 'Alexander Nübel':15,'Doğan Alemdar':1.7,'Taylan Bulut':2.9,'Amir Murillo':4,'Emmanuel Agbadou':9,'Emirhan Topçu':6.5,'Kassoum Ouattara':5.5,'Wilfred Ndidi':12.5,'Orkun Kökçü':26,'Fabio Miretti':11.5,'Tiago Djaló':5,'Rıdvan Yılmaz':4.7,'Salih Özcan':11.5,'Semih Kılıçsoy':7,'Junior Olaitan':6.5,'Leandro Trossard':15,'Dušan Vlahović':28,'Ernest Poku':19,'Semih Kılıçsoy':7,'Hyeon-gyu Oh':5.5,'Milot Rashica':8.5,'Václav Černý':7.5,
 'André Onana':11,'Onuralp Çevikkan':0.55,'Wagner Pina':7,'Chibuike Nwaiwu':6,'Arseniy Batagov':6.5,'Sidny Lopes Cabral':5.5,'Okay Yokuşlu':2.2,'Ernest Muçi':8,'Aral Şimşir':9.5,'Paul Onuachu':4.2,'Cenk Özkaçar':5.5,'Ruslan Malinovskyi':2,'Ozan Tufan':2.8,'Stefan Savić':2,'Tim Jabol-Folcarelli':3,'Ozan Tufan':2.8,'Ruslan Malinovskyi':2,'Ernest Muçi':8,'Mohamed Salah':16.5,'Doğuhan Aral Şimşir':9.5,'Cihan Çanak':1.4,'Paul Onuachu':4.2,'Umut Nayir':1.4,'Franculino':12.5,'Ali Habeşoğlu':1.8,'Noah Saviolo':2.4,'Stefan Savić':1.5,
 'Gianluigi Donnarumma':68,'Gerónimo Rulli':4.4,'Rico Lewis':34,'Matheus Nunes':42,'Vitor Reis':21,'Rúben Dias':46,'Josko Gvardiol':64,'Abdukodir Khusanov':34,'Marc Guéhi':73,'Nico O’Reilly':46,'Rayan Aït-Nouri':39,'Mateo Kovačić':16,'Enzo Fernández':91,'Ayyoub Bouaddi':39,'Elliot Anderson':71,'Rayan Cherki':73,'Phil Foden':71,'Allan':16.5,'Antoine Semenyo':74,'Iliman Ndiaye':40,'Jérémy Doku':61,'Erling Haaland':151,
 'Manuel Neuer':3.6,'Sven Ulreich':0.725,'Jonas Urbig':28,'Josip Stanišić':35,'Konrad Laimer':36,'Sacha Boey':10,'Kim Min-jae':26,'Jonathan Tah':35,'Dayot Upamecano':55,'Alphonso Davies':34,'Hiroki Ito':17.5,'Nathaniel Brown':35,'Joshua Kimmich':47,'Aleksandar Pavlović':64,'Ismael Saibari':39,'Tom Bischof':41,'Lennart Karl':40,'Jamal Musiala':66,'Michael Olise':131,'Luis Díaz':59,'Serge Gnabry':21,'Harry Kane':49,
 'Lucas Chevalier':25,'Achraf Hakimi':80,'Marquinhos':30,'Illia Zabarnyi':45,'Lucas Beraldo':20,'Vitinha':140,'João Neves':140,'Fabián Ruiz':35,'Ousmane Dembélé':90,'Khvicha Kvaratskhelia':130,'Désiré Doué':120,
 'Bukayo Saka':69,'Declan Rice':87,'William Saliba':71,'Martin Ødegaard':66,'Gabriel Magalhães':52,'Piero Hincapié':57,'Martín Zubimendi':70,'Jurriën Timber':56,'Eberechi Eze':57,'Viktor Gyökeres':64,'Christos Tzolis':64,'Kai Havertz':47,'Noni Madueke':44,'Bruno Guimarães':55,'Riccardo Calafiori':35,'Mikel Merino':28,
 'Alisson':11,'Alexis Mac Allister':61,'Dominik Szoboszlai':99,'Florian Wirtz':87,'Federico Chiesa':20,'Bradley Barcola':63,'Cody Gakpo':55,'Hugo Ekitiké':70,'Alexander Isak':71,'Víctor Muñoz':18.5,
 'Kylian Mbappé':143,'Vinícius Júnior':116,'Arda Güler':75,'Bernardo Silva':18.5,'Endrick':35,'Brahim Díaz':33,
 'Lamine Yamal':157,'Raphinha':77,'Anthony Gordon':66,'Fermín López':73,'Dani Olmo':44,'Frenkie de Jong':41,'Gabriel Jesus':33,
 'Lautaro Martínez':76,'Marcus Thuram':42,'Ange-Yoan Bonny':29,'Francesco Pio Esposito':52,'Petar Sučić':29,'Piotr Zieliński':12.5,'Luis Henrique':23,'Andy Diouf':13.5,'Henrikh Mkhitaryan':3
};
const MANAGERS=[['Pep Guardiola',94,0.55,3],['Carlo Ancelotti',92,0.5,2],['Xabi Alonso',89,0.42,3],['Mikel Arteta',88,0.4,3],['Simone Inzaghi',87,0.38,2],['Arne Slot',86,0.36,3],['Unai Emery',86,0.32,2],['José Mourinho',84,0.28,2],['Okan Buruk',82,0.2,2],['Vincent Kompany',83,0.25,3]];
const LEAGUES = ['Süper Lig','Premier League','La Liga','Bundesliga','Serie A','Ligue 1','Eredivisie','Primeira Liga','Belgian Pro League','Scottish Premiership'];
const LEAGUE_TEAMS = {
 'Süper Lig':[['Başakşehir',76],['Samsunspor',74],['Göztepe',73],['Eyüpspor',70],['Konyaspor',69],['Rizespor',69],['Gaziantep FK',68],['Alanyaspor',68],['Kasımpaşa',67],['Çorum',66],['Kocaelispor',66],['Gençlerbirliği',65],['Amed',65],['BB Erzurumspor',65]],
 'Premier League':[['Chelsea',86],['Manchester United',85],['Tottenham Hotspur',83],['Newcastle United',84],['Aston Villa',84],['Brighton',81],['Brentford',78],['Crystal Palace',79],['Everton',77],['Coventry City',76],['Nottingham Forest',79],['AFC Bournemouth',79],['Fulham',78],['Hull City',73],['Leeds United',74],['Ipswich Town',73],['Sunderland',73]],
 'La Liga':[['Atlético Madrid',88],['Athletic Club',83],['Villarreal',84],['Real Betis',82],['Real Sociedad',81],['Sevilla',79],['Valencia',79],['Rayo Vallecano',76],['Osasuna',77],['Celta Vigo',78],['Getafe',75],['Espanyol',75],['Alavés',74],['Elche',72],['Levante',71],['Deportivo de La Coruña',73],['Racing Santander',72],['Málaga',70]],
 'Bundesliga':[['Borussia Dortmund',87],['Bayer Leverkusen',88],['RB Leipzig',86],['Eintracht Frankfurt',83],['VfB Stuttgart',84],['Borussia Mönchengladbach',78],['SV Elversberg',72],['Freiburg',79],['Hoffenheim',78],['Mainz 05',77],['Werder Bremen',77],['Augsburg',75],['Union Berlin',75],['Köln',74],['Hamburger SV',74],['Schalke 04',73],['SC Paderborn',70]],
 'Serie A':[['Napoli',88],['Juventus',88],['AC Milan',87],['Roma',86],['Atalanta',86],['Lazio',83],['Fiorentina',82],['Bologna',82],['Como',81],['Torino',78],['Genoa',77],['Udinese',76],['Sassuolo',75],['Cagliari',74],['Parma',75],['Lecce',72],['Frosinone',70],['Monza',72],['Venezia',71]],
 'Ligue 1':[['Monaco',85],['Marseille',85],['Lyon',83],['Lille',84],['Nice',81],['Rennes',81],['Lens',81],['Strasbourg',78],['Toulouse',76],['Le Mans',72],['Auxerre',72],['Angers',72],['Le Havre',71],['Troyes',70],['Lorient',72],['Paris FC',73],['Brest',79]],
 'Eredivisie':[['Ajax',85],['PSV',87],['Feyenoord',86],['AZ Alkmaar',81],['FC Twente',79],['Utrecht',77],['Go Ahead Eagles',74],['NEC Nijmegen',75],['Heerenveen',73],['Sparta Rotterdam',73],['Fortuna Sittard',70],['Groningen',71],['Telstar',69],['PEC Zwolle',68],['Excelsior',68],['ADO Den Haag',67],['Willem II',66],['SC Cambuur',65]],
 'Primeira Liga':[['Benfica',88],['Porto',89],['Sporting CP',88],['Braga',82],['Vitória SC',78],['Famalicão',75],['Moreirense',73],['Casa Pia',72],['Rio Ave',71],['Arouca',70],['Estoril',70],['Gil Vicente',72],['Santa Clara',70],['Nacional',68],['Alverca',68],['Estrela da Amadora',68],['Académico de Viseu',67],['Marítimo',68]],
 'Belgian Pro League':[['Club Brugge',85],['Union SG',83],['Anderlecht',82],['Genk',82],['Gent',79],['Antwerp',78],['Standard Liège',75],['Mechelen',74],['Cercle Brugge',73],['Sporting Charleroi',72],['Westerlo',72],['OH Leuven',71],['Sint-Truiden',70],['KV Kortrijk',69],['Zulte Waregem',68],['RAAL La Louvière',66],['Lommel SK',67],['SK Beveren',68]],
 'Scottish Premiership':[['Celtic',86],['Rangers',85],['Hearts',75],['Aberdeen',72],['Hibernian',72],['Dundee United',69],['Motherwell',68],['Dundee FC',67],['St Mirren',67],['Kilmarnock',66],['St Johnstone',64],['Falkirk',65]]
};
const LEAGUE_VALUE_FACTOR={'Süper Lig':0.9,'Premier League':1.25,'La Liga':1.5,'Bundesliga':1.05,'Serie A':1.0,'Ligue 1':1.4,'Eredivisie':0.52,'Primeira Liga':0.58,'Belgian Pro League':0.4,'Scottish Premiership':0.34};
const VERIFIED_CLUB_VALUES={gs:364.5,fb:250.6,bjk:260.9,ts:183.2,mc:1190,ars:1190,liv:918.2,rma:1140,bar:1080,bay:882.7,psg:1080,int:672.8};
function estimatedClubValue(league,rating,id){return VERIFIED_CLUB_VALUES[id]??+(95*Math.pow(1.11,Math.max(0,rating-70))*(LEAGUE_VALUE_FACTOR[league]||0.5)).toFixed(1);}

function clubRatingFromRoster(club, importedSquads, fallbackRating){
 const imported=importedSquadFor(club.id,importedSquads);
 if(!imported||(imported.completeness==="incomplete"&&(imported.players||[]).length<11))return fallbackRating;
 const legacy=[...(club.players||[]),...(EXTRA_SQUAD[club.id]||[])];
 const ratings=imported.players.map(player=>{
  const market=MARKET.find(item=>item[0]===player.name);
  const old=legacy.find(item=>item[0]===player.name);
  return market?.[2]??old?.[2]??null;
 }).filter(value=>Number.isFinite(value)).sort((a,b)=>b-a).slice(0,11);
 if(ratings.length<5)return fallbackRating;
 const average=ratings.reduce((sum,value)=>sum+value,0)/ratings.length;
 return Math.max(55,Math.min(95,Math.round(fallbackRating*0.65+average*0.35)));
}
function clone(x){return JSON.parse(JSON.stringify(x));}
const GENERATED_NAME_POOLS={
 "Türkiye":[["Arda","Mert","Ege","Emir","Kerem","Kaan","Deniz","Berkay","Yiğit","Ali","Can","Umut","Baran","Eren","Furkan","Oğuz","Bora","Tuna","Enes","Doruk"],["Yılmaz","Demir","Kaya","Şahin","Çelik","Yıldız","Aydın","Özdemir","Arslan","Doğan","Kılıç","Koç","Kurt","Aslan","Polat","Aksoy","Güneş","Taş","Kaplan","Tekin"]],
 "England":[["Jack","Oliver","Harry","George","Charlie","Noah","Thomas","James","Ethan","Liam","Alfie","Jacob","Leo","Oscar","Freddie","Max","Archie","Henry","Mason","Finley"],["Smith","Jones","Taylor","Brown","Wilson","Davies","Evans","Thomas","Roberts","Johnson","Walker","Wright","Thompson","White","Hughes","Green","Hall","Clarke","Lewis","Wood"]],
 "Spain":[["Hugo","Mateo","Álvaro","Daniel","Pablo","Alejandro","Adrián","Lucas","Mario","Diego","Sergio","Marcos","Iker","David","Javier","Bruno","Nico","Gabriel","Eric","Álex"],["García","Rodríguez","González","Fernández","López","Martínez","Sánchez","Pérez","Gómez","Martín","Jiménez","Ruiz","Hernández","Díaz","Moreno","Muñoz","Álvarez","Romero","Alonso","Gutiérrez"]],
 "Germany":[["Leon","Lukas","Finn","Paul","Jonas","Noah","Elias","Felix","Ben","Luis","Maximilian","Jakob","Moritz","Anton","David","Tim","Niklas","Emil","Theo","Jan"],["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Schäfer","Koch","Bauer","Richter","Klein","Wolf","Schröder","Neumann","Schwarz","Zimmermann"]],
 "Italy":[["Lorenzo","Leonardo","Alessandro","Andrea","Mattia","Gabriele","Riccardo","Tommaso","Federico","Davide","Luca","Matteo","Giovanni","Niccolò","Samuele","Filippo","Edoardo","Pietro","Cristian","Marco"],["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","De Luca","Costa","Giordano","Mancini","Lombardi","Moretti","Barbieri"]],
 "France":[["Lucas","Hugo","Louis","Jules","Adam","Gabriel","Arthur","Raphaël","Noah","Ethan","Théo","Nathan","Mathis","Enzo","Sacha","Antoine","Maxime","Léo","Paul","Evan"],["Martin","Bernard","Thomas","Petit","Robert","Richard","Durand","Dubois","Moreau","Laurent","Simon","Michel","Lefebvre","Leroy","Roux","David","Bertrand","Morel","Fournier","Girard"]],
 "Netherlands":[["Daan","Sem","Lucas","Milan","Levi","Finn","Luuk","Lars","Thijs","Jesse","Bram","Mees","Noud","Timo","Sven","Ruben","Jens","Stijn","Gijs","Ties"],["de Jong","Jansen","de Vries","van den Berg","van Dijk","Bakker","Janssen","Visser","Smit","Meijer","de Boer","Mulder","de Groot","Bos","Vos","Peters","Hendriks","van Leeuwen","Dekker","Brouwer"]],
 "Portugal":[["João","Francisco","Afonso","Rodrigo","Martim","Duarte","Tomás","Gonçalo","Miguel","Diogo","Rafael","Pedro","André","Tiago","Bruno","Guilherme","David","Nuno","Vasco","Fábio"],["Silva","Santos","Ferreira","Pereira","Oliveira","Costa","Rodrigues","Martins","Sousa","Fernandes","Gonçalves","Gomes","Lopes","Marques","Alves","Almeida","Ribeiro","Carvalho","Teixeira","Moreira"]]
};
const GENERATED_POSITIONS=["GK","GK","RB","CB","CB","LB","WB","DM","CM","CM","AM","AM","RW","LW","ST","ST","CF","CB"];
function generatedPlayersFor(club,count,offset=0){
 const country=club.country==="Scotland"?"England":club.country==="Belgium"?"Netherlands":club.country==="Türkiye"?"Türkiye":club.country==="England"?"England":club.country==="Spain"?"Spain":club.country==="Germany"?"Germany":club.country==="Italy"?"Italy":club.country==="France"?"France":club.country==="Netherlands"?"Netherlands":"Portugal";
 const pool=GENERATED_NAME_POOLS[country]||GENERATED_NAME_POOLS.England;
 const seed=[...String(club.id)].reduce((sum,char)=>sum+char.charCodeAt(0),0);
 const used=new Set((club.existingPlayers||[]).map(player=>player.name));
 const generated=[];
 for(let i=offset;i<18&&generated.length<count;i++){
  const first=pool[0][(seed+i*7)%pool[0].length];
  const last=pool[1][(seed*3+i*11)%pool[1].length];
  const name=first+" "+last;
  if(used.has(name))continue;
  used.add(name);
  const pos=GENERATED_POSITIONS[i%GENERATED_POSITIONS.length];
  const variation=((seed+i*13)%9)-4;
  const rating=Math.max(45,Math.min(82,Math.round((club.rating??68)-5+variation-(i>10?2:0))));
  const age=18+((seed+i*5)%17);
  const value=Math.max(0.1,+((rating*rating/1150)*(age>30?0.72:age<22?1.16:1)).toFixed(1));
  generated.push({id:club.id+"-gen-"+i,name,pos,rating,baseRating:rating,baseValue:value,baseAge:age,fitness:100,form:70,morale:70,stats:{apps:0,goals:0,avgRating:0},injuryMatches:0,suspensionMatches:0,yellowCards:0,age,value,wage:Math.max(0.05,+(rating*0.009).toFixed(2)),contractYears:2+(i%3),potential:Math.min(88,rating+(age<22?11:age<25?7:4)),sourceStatus:"generated_fictional",ratingSource:"game_estimate",ageSource:"game_estimate",valueSource:"game_estimate"});
 }
 return generated;
}
function squadFrom(c, importedSquads = []){
 const imported=importedSquadFor(c.id, importedSquads);
 if(imported && (imported.completeness !== "incomplete" || (imported.players||[]).length > 0)){
  const legacy=[...c.players,...(EXTRA_SQUAD[c.id]||[])];
  const legacyByName=new Map(legacy.map(player=>[player[0],player]));
  const roster=imported.players;
  const sourcedPlayers=roster.map((player,i)=>{
   const old=legacyByName.get(player.name);
   const marketPlayer=MARKET.find(candidate=>candidate[0]===player.name);
   const age=player.age??old?.[4]??PLAYER_AGES[player.name]??(i<11?26:22);
   const ageFactor=age>30?0.62:age<22?1.18:1;
   const positionAdjustment=({GK:-1,CB:-1,LB:-2,RB:-2,WB:-1,DM:0,CM:0,AM:1,LW:1,RW:1,W:1,ST:1,CF:1})[player.position]??0;
   const depthAdjustment=i<11?0:i<18?-3:-6;
   const ageAdjustment=age>=34?-4:age>=30?-2:age<=21?1:0;
   const nameSeed=[...player.name].reduce((sum,char)=>sum+char.charCodeAt(0),0);
   const rating=marketPlayer?.[2]??old?.[2]??Math.max(48,Math.min(90,Math.round(c.rating-5+positionAdjustment+depthAdjustment+ageAdjustment+(nameSeed%7)-3)));
   const value=PLAYER_MARKET_VALUES[player.name]??marketPlayer?.[3]??old?.[3]??Math.max(0.2,+((rating*rating/1100)*ageFactor).toFixed(1));
   return {id:player.id,name:player.name,pos:player.position,rating,baseRating:rating,baseValue:value,baseAge:age,fitness:100,form:70,morale:70,stats:{apps:0,goals:0,avgRating:0},injuryMatches:0,suspensionMatches:0,yellowCards:0,age,value,wage:Math.max(0.08,+(rating*0.012).toFixed(2)),contractYears:2+(i%3),potential:Math.min(94,rating+(age<22?10:age<25?7:age<28?4:2)),sourceStatus:imported.completeness==="incomplete"?"partial_sourced_name_position":"sourced_name_position",sourceUrl:player.sourceUrl,sourcePage:player.sourcePage,sourceRevision:player.sourceRevision,sourceLicense:player.license,ratingSource:marketPlayer?"market_reference":old?"club_roster_reference":"club_strength_estimate",ageSource:player.age?"source":"game_estimate",valueSource:"game_estimate"};
  });
  return [...sourcedPlayers,...generatedPlayersFor({...c,existingPlayers:sourcedPlayers},Math.max(0,18-sourcedPlayers.length),sourcedPlayers.length)];
 }
 const players=[...c.players,...(EXTRA_SQUAD[c.id]||[])];
 const legacyPlayers=players.map((p,i)=>({id:c.id+'p'+i,name:p[0],pos:p[1],rating:p[2],baseRating:p[2],sourceStatus:'legacy_unverified',ratingSource:'legacy_game_data',baseValue:PLAYER_MARKET_VALUES[p[0]]??p[3],baseAge:p[4]??PLAYER_AGES[p[0]]??(i<11?26:22),fitness:100,form:70,morale:70,stats:{apps:0,goals:0,avgRating:0},injuryMatches:0,suspensionMatches:0,yellowCards:0,age:p[4]??PLAYER_AGES[p[0]]??(i<11?26:22),value:PLAYER_MARKET_VALUES[p[0]]??p[3],wage:Math.max(0.08,+(p[2]*0.012).toFixed(2)),contractYears:2+(i%3),potential:Math.min(94,p[2]+(i%3===0?7:i%3===1?4:2))}));
 return [...legacyPlayers,...generatedPlayersFor({...c,existingPlayers:legacyPlayers},Math.max(0,18-legacyPlayers.length),legacyPlayers.length)];
}
function defaultLineup(squad){
 const slots=["GK","LB","CB","CB","RB","DM","CM","CM","LW","RW","ST"];
 const used=new Set(),selected=[];
 const aliases={ST:["ST","CF","FW"],DM:["DM","CDM"],CM:["CM","MF","AM"],CB:["CB","DF"],LB:["LB","LWB","WB"],RB:["RB","RWB","WB"],LW:["LW","LM","WF"],RW:["RW","RM","WF"],GK:["GK","G"]};
 for(const slot of slots){
  const choices=aliases[slot]??[slot];
  const player=squad.find(p=>!used.has(p.id)&&choices.some(pos=>String(p.pos).split("/").includes(pos)));
  if(player){used.add(player.id);selected.push(player.id);}
 }
 for(const player of [...squad].sort((a,b)=>b.rating-a.rating)){
  if(selected.length>=11)break;
  if(!used.has(player.id)){used.add(player.id);selected.push(player.id);}
 }
 return selected.slice(0,11);
}
function marketFor(season,squad=[]){const signed=new Set(squad.map(p=>p.name));return MARKET.map((p,i)=>{const age=p[4]??PLAYER_AGES[p[0]]??(24+(i%10)),rating=p[2],value=PLAYER_MARKET_VALUES[p[0]]??Math.max(0.5,+(p[3]*(age>30?Math.max(0.55,1-(age-30)*0.025):age<22?1.08:1)).toFixed(1));return{id:'m'+season+'_'+i,name:p[0],pos:p[1],rating,baseRating:rating,baseValue:value,baseAge:age,age,value,potential:Math.min(95,rating+(age<23?8:3)),wage:+(rating*0.014).toFixed(2)};}).filter(p=>!signed.has(p.name));}
const YOUTH_NAMES=['Emirhan Demir','Arda Yalçın','Mert Efe Kaya','Deniz Aydın','Ege Can','Kerem Alp','Bora Şahin','Kaan Eren','Ali Rüzgar','Yiğit Arslan','Umut Kılıç','Baran Özdemir'];
const YOUTH_POSITIONS=['GK','CB','RB','LB','DM','CM','AM','LW','RW','ST'];
function academyFor(clubId,season,clubRating){const offset=(clubId.split('').reduce((v,c)=>v+c.charCodeAt(0),0)+season*3)%YOUTH_NAMES.length;return Array.from({length:3},(_,i)=>{const idx=(offset+i*3)%YOUTH_NAMES.length,rating=Math.max(42,Math.min(67,clubRating-23+i*2));return{id:'y'+season+'_'+i,name:YOUTH_NAMES[idx],pos:YOUTH_POSITIONS[(offset+i*3)%YOUTH_POSITIONS.length],age:16+(i%3),rating,potential:Math.min(91,rating+18+(i%2)*3),value:Math.max(0.4,+((rating*rating)/1800).toFixed(1)),wage:0.08,contractYears:3};});}
const CLUB_COUNTRIES={
 "Süper Lig":"Türkiye","Premier League":"England","La Liga":"Spain","Bundesliga":"Germany",
 "Serie A":"Italy","Ligue 1":"France","Eredivisie":"Netherlands","Primeira Liga":"Portugal",
 "Belgian Pro League":"Belgium","Scottish Premiership":"Scotland"
};
function selectableClubs(importedSquads = []){
 const base=CLUBS.map(club=>{
  const imported=importedSquadFor(club.id,importedSquads);
  const count=imported?.players?.length??0;
  const metadata=imported?squadMetadata(club.id,importedSquads):{squadStatus:"unverified_legacy"};
  const legacyCount=(club.players||[]).length+(EXTRA_SQUAD[club.id]||[]).length;
  const squadStatus=imported?.completeness==="incomplete"?(count===0?(legacyCount>=18?"unverified_legacy":"legacy_generated"):count>=11?"partial":"mixed_generated"):metadata.squadStatus;
  return {...club,rating:clubRatingFromRoster(club,importedSquads,club.rating),...metadata,squadStatus};
 });
 const extras=LEAGUES.flatMap(league=>(LEAGUE_TEAMS[league]||[]).map((team,index)=>{
  const id='l'+LEAGUES.indexOf(league).toString(36)+'x'+index;
  const imported=importedSquadFor(id,importedSquads);
  const rating=team[1]??70;
  const leagueFactor=league==="Premier League"?1.7:league==="Süper Lig"?1.25:1;
  const budget=Math.max(5,Math.round((rating-55)*1.8*leagueFactor+8));
  const count=imported?.players?.length??0;
  const legacyClub=CLUBS.find(club=>club.id===id);
  const legacyCount=legacyClub?(legacyClub.players||[]).length+(EXTRA_SQUAD[id]||[]).length:0;
  const squadStatus=!imported?"generated":imported.completeness==="incomplete"?(count>=11?"partial":count===0&&legacyClub?(legacyCount>=18?"unverified_legacy":"legacy_generated"):"mixed_generated"):"reconstructed";
  const source=imported?squadMetadata(id,importedSquads):{};
  return {id,name:team[0],league,country:CLUB_COUNTRIES[league]??"",rating:clubRatingFromRoster(imported??{id,name:team[0]},importedSquads,rating),budget,players:[],...source,squadStatus};
 }));
 return [...base,...extras];
}
function buildLeague(league, importedSquads = []){
 const known=CLUBS.filter(c=>c.league===league).map(c=>({
  id:c.id,name:c.name,rating:clubRatingFromRoster(c,importedSquads,c.rating),value:estimatedClubValue(league,clubRatingFromRoster(c,importedSquads,c.rating),c.id),
  valueSource:VERIFIED_CLUB_VALUES[c.id]?'Kaynaklı':'Tahmini',hasDetailedSquad:true,...squadMetadata(c.id, importedSquads)
 }));
 const extra=(LEAGUE_TEAMS[league]||[]).map((x,i)=>{
  const id='l'+LEAGUES.indexOf(league).toString(36)+'x'+i,source=importedSquadFor(id, importedSquads);
  const rating=clubRatingFromRoster({id,name:x[0]},importedSquads,x[1]);
  return {id,name:x[0],rating,value:estimatedClubValue(league,rating),valueSource:'Tahmini',
   hasDetailedSquad:!!source,...(source?squadMetadata(id, importedSquads):{squadStatus:'simulation_only'})};
 });
 return [...known,...extra].map(club=>({...club,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}));
}
function makeSchedule(table){const teams=table.map(t=>t.id);if(teams.length%2)teams.push(null);const size=teams.length,half=size/2,first=[];let ring=teams.slice();for(let r=0;r<size-1;r++){const games=[];for(let i=0;i<half;i++){const a=ring[i],b=ring[size-1-i];if(a&&b)games.push({home:r%2?b:a,away:r%2?a:b});}first.push(games);ring=[ring[0],ring[size-1],...ring.slice(1,size-1)];}return [...first,...first.map(round=>round.map(f=>({home:f.away,away:f.home})))];}
function buildFixtures(leagues){const schedules=leagues.map(l=>[l.name,makeSchedule(l.table)]),weeks=Math.max(...schedules.map(x=>x[1].length));return Object.fromEntries(schedules.map(([name,rounds])=>[name,[...rounds,...Array.from({length:weeks-rounds.length},()=>[])]]));}
function scheduleLength(table){return table.length%2?table.length*2:table.length*2-2;}
function sortedTable(table){return [...table].sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.name.localeCompare(b.name));}

const UEFA_2026_PARTICIPANTS={
 'Şampiyonlar Ligi':['AEK Athens','Arsenal','Aston Villa','Atlético de Madrid','Barcelona','Bayern München','Bodø/Glimt','Borussia Dortmund','Club Brugge','Como','Fenerbahçe','Feyenoord','Galatasaray','Inter','LASK','RB Leipzig','Lens','Lille','Liverpool','Manchester City','Manchester United','Napoli','Paris Saint-Germain','Porto','PSV','Real Betis','Real Madrid','Roma','Sabah','Shakhtar Donetsk','Slavia Praha','Slovan Bratislava','Sporting CP','Stuttgart','Viking','Villarreal'],
 'Avrupa Ligi':['Anderlecht','Ararat-Armenia','AZ Alkmaar','Benfica','Beşiktaş','Bournemouth','Celje','Celta','Celtic','Crystal Palace','Ferencváros','GNK Dinamo','Hapoel Beer-Sheva','Hoffenheim','Jagiellonia','Juventus','Lech Poznań','Bayer Leverkusen','Levski Sofia','Lillestrøm','Lyon','Marseille','AC Milan','NEC Nijmegen','OFI Crete','Olympiacos','Omonia','Real Sociedad','Rennes','Salzburg','Sparta Praha','Sturm Graz','Sunderland','Torreense','Union SG','Viktoria Plzeň'],
 'Konferans Ligi':['Aarhus','Ajax','Atalanta','Borac','Braga','Brann','Brighton','Copenhagen','Crvena Zvezda','CSKA Sofia','Egnatia','Freiburg','Gent','Getafe','Hajduk Split','Hearts','Iberia Tbilisi','Inter Escaldes','Jablonec','Kairat Almaty','Kauno Žalgiris','KuPS Kuopio','Lincoln Red Imps','Lugano','Midtjylland','Mjällby','Monaco','Nordsjælland','Pafos','Panathinaikos','Riga','Sint-Truidense','Thun','Trabzonspor','Twente','Universitatea Craiova']
};
const UEFA_TEAM_RATINGS={'AEK Athens':77,'Atlético de Madrid':90,'Bodø/Glimt':78,'LASK':75,'Sabah':70,'Shakhtar Donetsk':79,'Slavia Praha':78,'Slovan Bratislava':72,'Viking':73,'Ararat-Armenia':68,'Celje':70,'Ferencváros':75,'GNK Dinamo':77,'Hapoel Beer-Sheva':70,'Hoffenheim':80,'Jagiellonia':70,'Lech Poznań':74,'Levski Sofia':70,'Lillestrøm':67,'NEC Nijmegen':75,'OFI Crete':68,'Omonia':72,'Salzburg':81,'Sparta Praha':78,'Sturm Graz':77,'Sunderland':77,'Torreense':65,'Viktoria Plzeň':78,'Aarhus':70,'Atalanta':86,'Borac':68,'Braga':81,'Brann':70,'Copenhagen':78,'Crvena Zvezda':79,'CSKA Sofia':70,'Egnatia':65,'Freiburg':80,'Getafe':78,'Hajduk Split':75,'Hearts':72,'Iberia Tbilisi':64,'Inter Escaldes':62,'Jablonec':70,'Kairat Almaty':70,'Kauno Žalgiris':64,'KuPS Kuopio':69,'Lincoln Red Imps':62,'Lugano':72,'Midtjylland':78,'Mjällby':68,'Monaco':84,'Nordsjælland':76,'Pafos':70,'Panathinaikos':79,'Riga':68,'Sint-Truidense':72,'Thun':68,'Universitatea Craiova':71};
function buildEuropeanState(club,leagues){
 const competition=Object.keys(UEFA_2026_PARTICIPANTS).find(name=>UEFA_2026_PARTICIPANTS[name].includes(club.name))||'Konferans Ligi';
 const existing=leagues.flatMap(l=>l.table.map(t=>({...t,league:l.name}))),teams=UEFA_2026_PARTICIPANTS[competition].map(name=>{
  const found=existing.find(t=>t.name===name)||existing.find(t=>(name==='AC Milan'&&t.name==='AC Milan')||(name==='NEC Nijmegen'&&t.name==='NEC Nijmegen'));
  const id=found?.id||'eu_'+name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
  const rating=found?.rating??UEFA_TEAM_RATINGS[name]??70,league=found?.league||'Avrupa';return{id,name,rating,league,value:found?.value??estimatedClubValue(league,rating,id),valueSource:found?.valueSource||'Tahmini',hasDetailedSquad:found?.hasDetailedSquad||false,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};
 });
 const matchdays=competition==='Konferans Ligi'?6:8,fixtures=makeSchedule(teams).slice(0,matchdays);
 const seasonWeeks=scheduleLength(leagues.find(l=>l.name===club.league)?.table||teams);
 const matchWeeks=Array.from({length:matchdays},(_,i)=>(seasonWeeks<=24?1:2)+i*(seasonWeeks<=24?1:2));
 const firstKnockoutWeek=seasonWeeks<=24?(matchdays===6?8:10):(matchdays===6?13:17);
 const knockoutWeeks=Array.from({length:9},(_,i)=>firstKnockoutWeek+i);
 return{competition,tier:Object.keys(UEFA_2026_PARTICIPANTS).indexOf(competition),table:teams,fixtures,matchWeeks,matchdays,played:0,wins:0,draws:0,losses:0,points:0,lastResult:'2026/27 UEFA resmî katılımcılarıyla 36 takımlı lig aşaması hazırlandı.',results:[],knockout:{stage:0,stageWeeks:knockoutWeeks,ties:[],history:[],champion:null,eliminated:false}};
}
function europeanTeam(e,id){return e.table.find(t=>t.id===id);}
function europeanWinner(h,a,hg,ag,seed){return hg===ag?((seed%2)?h:a):(hg>ag?h:a);}
function prepareEuropeanTies(e){const ranked=sortedTable(e.table);const ko=e.knockout;if(ko.stage===0){ko.ties=Array.from({length:8},(_,i)=>({home:ranked[8+i].id,away:ranked[23-i].id,firstHomeGoals:null,firstAwayGoals:null}));return;}
 if(ko.stage===2){const winners=ko.winners||[];ko.ties=Array.from({length:8},(_,i)=>({home:ranked[i].id,away:winners[7-i],firstHomeGoals:null,firstAwayGoals:null}));return;}
 if(ko.stage===4||ko.stage===6){const prev=ko.winners||[];ko.ties=Array.from({length:prev.length/2},(_,i)=>({home:prev[i],away:prev[prev.length-1-i],firstHomeGoals:null,firstAwayGoals:null}));return;}
}
function advanceEuropeanKnockout(state){
 const e=state.europe;if(!e||e.played<e.matchdays||e.knockout?.champion||e.knockout?.eliminated)return;
 const ko=e.knockout,week=state.week,stage=ko.stage;
 if(stage>8||week!==ko.stageWeeks[stage])return;
 if(stage===0&&sortedTable(e.table).findIndex(t=>t.id===state.club.id)>=24){ko.eliminated=true;return;}
 if(stage===0||stage===2||stage===4||stage===6)prepareEuropeanTies(e);
 if(stage===8){const finalists=ko.winners||[];const tie={home:finalists[0],away:finalists[1]};if(!tie.home||!tie.away)return;const h=europeanTeam(e,tie.home),a=europeanTeam(e,tie.away);const [hg,ag]=resultFor(h,a,state.seed+week*97+stage*13);const winner=europeanWinner(h,a,hg,ag,state.seed+week);ko.history.unshift({round:'Final',home:h.name,away:a.name,score:hg+'-'+ag,winner:winner.name});ko.champion=winner.id;ko.stage=9;return;}
 if(stage%2===0){for(let i=0;i<ko.ties.length;i++){const t=ko.ties[i],h=europeanTeam(e,t.home),a=europeanTeam(e,t.away);const [hg,ag]=resultFor(h,a,state.seed+week*101+stage*19+i*7);t.firstHomeGoals=hg;t.firstAwayGoals=ag;ko.history.unshift({round:['Play-off','Son 16','Çeyrek final','Yarı final'][stage/2]+' · 1. maç',home:h.name,away:a.name,score:hg+'-'+ag,winner:'Rövanş bekleniyor'});}ko.stage++;return;}
 const winners=[];for(let i=0;i<ko.ties.length;i++){const t=ko.ties[i],h=europeanTeam(e,t.home),a=europeanTeam(e,t.away);const [hg,ag]=resultFor(a,h,state.seed+week*103+stage*23+i*11);const homeAgg=(t.firstHomeGoals??0)+ag,awayAgg=(t.firstAwayGoals??0)+hg;const winner=homeAgg===awayAgg?((state.seed+week+i)%2?h:a):(homeAgg>awayAgg?h:a);winners.push(winner.id);ko.history.unshift({round:['Play-off','Son 16','Çeyrek final','Yarı final'][(stage-1)/2]+' · Rövanş',home:a.name,away:h.name,score:hg+'-'+ag,aggregate:homeAgg+'-'+awayAgg,winner:winner.name});}
 if(ko.ties.some(t=>t.home===state.club.id||t.away===state.club.id)&&!winners.includes(state.club.id))ko.eliminated=true;
 ko.winners=winners;ko.stage++;
 if(stage===1){if(!winners.length){ko.eliminated=true;return;}prepareEuropeanTies(e);}
 else if(stage===3||stage===5||stage===7){if(winners.length===1){ko.ties=[{home:winners[0],away:winners[0]}];ko.stage=8;}else if(winners.length>1){ko.ties=winners;}}
}
function playEuropeanMatch(state){
 const e=state.europe;if(!e?.fixtures||e.played>=e.matchdays)return;
 const day=e.played,week=e.matchWeeks[day];if(state.week!==week)return;
 const round=e.fixtures[day]||[],dayResults=[];
 for(let i=0;i<round.length;i++){const f=round[i],h=europeanTeam(e,f.home),a=europeanTeam(e,f.away);if(!h||!a)continue;const [hg,ag]=resultFor(h,a,state.seed+week*71+day*19+i*5);e.table=updateTable(e.table,h.id,a.id,hg,ag);dayResults.push({home:h.name,away:a.name,score:hg+'-'+ag,homeId:h.id,awayId:a.id});if(h.id===state.club.id||a.id===state.club.id){const home=h.id===state.club.id,gf=home?hg:ag,ga=home?ag:hg;e.wins+=gf>ga?1:0;e.draws+=gf===ga?1:0;e.losses+=gf<ga?1:0;e.points+=gf>ga?3:gf===ga?1:0;e.lastResult=state.club.name+' '+gf+'-'+ga+' '+(home?a.name:h.name);}}
 e.results[day]=dayResults;e.played++;e.table=sortedTable(e.table);
}
function buildDomesticCup(club,leagues){
 const league=leagues.find(l=>l.name===club.league);
 let teams=[...(league?.table||[])].sort((a,b)=>b.rating-a.rating).slice(0,16);
 if(!teams.some(t=>t.id===club.id)){
  const selected=league?.table?.find(t=>t.id===club.id);
  if(selected&&teams.length)teams[teams.length-1]=selected;
 }
 teams=teams.map(t=>({id:t.id,name:t.name,rating:t.rating}));
 if(teams.length===12){
  const byes=teams.slice(0,4).map(team=>team.id);
  const firstRound=teams.slice(4);
  return{round:0,roundNames:['Son 12','Çeyrek final','Yarı final','Final'],fixtures:Array.from({length:4},(_,i)=>({home:firstRound[i].id,away:firstRound[7-i].id})),teams,byes,history:[],eliminated:false,champion:null};
 }
 if(teams.length!==16)throw new Error('Domestic cup requires a 12- or 16-team league field: '+club.league);
 return{round:0,roundNames:['Son 16','Çeyrek final','Yarı final','Final'],fixtures:Array.from({length:8},(_,i)=>({home:teams[i].id,away:teams[15-i].id})),teams,history:[],eliminated:false,champion:null};
}
function advanceDomesticCup(state){const cup=state.domesticCup;if(!cup||cup.champion||cup.round>3)return;const weeks=[4,10,18,26];if(state.week!==weeks[cup.round])return;const winners=[];for(const f of cup.fixtures){const h=cup.teams.find(t=>t.id===f.home),a=cup.teams.find(t=>t.id===f.away);if(!h||!a)continue;const [hg,ag]=resultFor(h,a,state.seed+state.week*37+cup.round*11+winners.length*13);const winner=hg===ag?((state.seed+state.week+winners.length)%2?h:a):(hg>ag?h:a);winners.push(winner.id);cup.history.unshift({round:cup.roundNames[cup.round],home:h.name,away:a.name,score:hg+'-'+ag,winner:winner.name});if((h.id===state.club.id||a.id===state.club.id)&&winner.id===state.club.id)state.cups.cupWins++;if((h.id===state.club.id||a.id===state.club.id)&&winner.id!==state.club.id)cup.eliminated=true;}
 if(cup.round===3){cup.champion=cup.teams.find(t=>t.id===winners[0])?.id||null;state.cups.cup=cup.champion===state.club.id;state.cups.lastCupResult=state.cups.cup?'Yerel kupa kazanıldı!':'Yerel kupa tamamlandı.';}else{if(cup.round===0&&Array.isArray(cup.byes)&&cup.byes.length){winners.unshift(...cup.byes);cup.byes=[];}cup.round++;cup.fixtures=Array.from({length:winners.length/2},(_,i)=>({home:winners[i],away:winners[winners.length-1-i]}));}
}
export function setup(players, importedSquads = []){const leagues=LEAGUES.map(name=>({name,table:buildLeague(name, importedSquads)}));return {owner:players[0],gameDataVersion:14,club:null,availableClubs:selectableClubs(importedSquads).map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus})),season:2026,week:1,tab:'home',leagues,fixtures:buildFixtures(leagues),squad:[],academy:[],lineup:[],captain:null,substitutions:[],budget:0,initialBudget:0,finance:{matchRevenue:0,sponsorRevenue:0,wageExpense:0,transferSpend:0,transferIncome:0,investmentSpend:0,lastNet:0},management:{stadiumLevel:1,capacity:25000,fanSatisfaction:70,boardConfidence:70,sponsor:null,sponsorIncome:0},history:[],results:[],lastMatch:null,transferHistory:[],worldTransfers:[],aiSquads:{},news:[],loans:[],loanedOut:[],awards:[],managerMarket:MANAGERS.map((m,i)=>({id:'mgr'+i,name:m[0],rating:m[1],wage:m[2],fee:+(m[1]*0.08).toFixed(1),contractYears:m[3]})),manager:null,market:marketFor(2026),tactic:'4-3-3',mentality:'Dengeli',pressing:'Orta',tempo:'Normal',width:'Dengeli',defensiveLine:'Normal',training:'Dengeli',europe:{ucl:[],uel:[],points:0},domesticCup:null,cups:{league:false,cup:false,super:false,cupWins:0},message:'Kulübünü seç ve kariyerine başla.',seed:17};}
export function validateAction(s,id,a,importedSquads = []){if(id!==s.owner)return{ok:false,error:'Bu kariyerin sahibi değilsin.'};if(!a||typeof a.type!=='string')return{ok:false,error:'Geçersiz işlem.'};if(a.type==='choose')return !s.club&&(s.availableClubs??selectableClubs(importedSquads)).some(c=>c.id===a.club)?{ok:true}:{ok:false,error:'Kulüp seçimi geçersiz.'};if(!s.club)return{ok:false,error:'Önce kulüp seç.'};if(a.type==='press')return ['confident','honest','critical'].includes(a.tone)?{ok:true}:{ok:false,error:'Basın cevabı geçersiz.'};if(a.type==='interview')return s.squad.some(p=>p.id===a.player)&&['praise','challenge'].includes(a.tone)?{ok:true}:{ok:false,error:'Oyuncu röportajı geçersiz.'};if(a.type==='advance')return{ok:true};if(a.type==='stadiumUpgrade'){const m=s.management||{stadiumLevel:1};const cost=+(5*m.stadiumLevel).toFixed(1);return m.stadiumLevel<5&&s.budget>=cost?{ok:true}:{ok:false,error:'Stadyum yükseltmesi için bütçe yetersiz veya kapasite en üst seviyede.'};}if(a.type==='sponsor')return !(s.management||{}).sponsor?{ok:true}:{ok:false,error:'Bu sezon zaten bir sponsorluk anlaşman var.'};if(a.type==='hireManager'){const m=(s.managerMarket||[]).find(x=>x.id===a.manager);return m&&m.fee<=s.budget?{ok:true}:{ok:false,error:'Teknik direktör anlaşması için bütçe yetersiz veya aday bulunamadı.'};}if(a.type==='tab')return ['home','fixtures','squad','tactics','transfers','club','leagues','europe','honours','match','news'].includes(a.tab)?{ok:true}:{ok:false,error:'Sekme bulunamadı.'};if(a.type==='tactic')return ['4-3-3','4-2-3-1','4-4-2','3-5-2','5-3-2'].includes(a.value)?{ok:true}:{ok:false,error:'Diziliş geçersiz.'};if(a.type==='mentality')return ['Defansif','Dengeli','Ofansif'].includes(a.value)?{ok:true}:{ok:false,error:'Taktik geçersiz.'};if(a.type==='pressing')return ['Düşük','Orta','Yüksek'].includes(a.value)?{ok:true}:{ok:false,error:'Pres seviyesi geçersiz.'};if(a.type==='tempo')return ['Yavaş','Normal','Hızlı'].includes(a.value)?{ok:true}:{ok:false,error:'Tempo geçersiz.'};if(a.type==='width')return ['Dar','Dengeli','Geniş'].includes(a.value)?{ok:true}:{ok:false,error:'Hücum genişliği geçersiz.'};if(a.type==='defensiveLine')return ['Derin','Normal','Önde'].includes(a.value)?{ok:true}:{ok:false,error:'Savunma çizgisi geçersiz.'};if(a.type==='training')return ['Dengeli','Kondisyon','Hücum','Savunma'].includes(a.value)?{ok:true}:{ok:false,error:'Antrenman planı geçersiz.'};if(a.type==='buy'||a.type==='offer'||a.type==='loan'){const p=s.market.find(x=>x.id===a.player);const fee=Number(a.fee??(p?.value||0)),wage=Number(a.wage??(p?.rating||60)*0.014),years=Number(a.years??3);return p&&Number.isFinite(fee)&&fee>0&&fee<=s.budget&&Number.isFinite(wage)&&wage>=0.1&&wage<=(p.rating*0.04)&&Number.isInteger(years)&&years>=1&&years<=5&&s.squad.length<25&&!s.squad.some(x=>x.name===p.name)&&(a.type!=='offer'||fee<=p.value*2.5)?{ok:true}:{ok:false,error:'Teklif geçersiz: bonservis, yıllık maaş, sözleşme süresi veya kadro sınırını kontrol et.'};}if(a.type==='swap'){const incoming=s.market.find(p=>p.id===a.target),outgoing=s.squad.find(p=>p.id===a.player);const fee=incoming&&outgoing?Math.max(0,+(incoming.value-outgoing.value).toFixed(2)):Infinity;return incoming&&outgoing&&!s.squad.some(x=>x.name===incoming.name&&x.id!==a.player)&&s.budget>=fee?{ok:true}:{ok:false,error:'Takas için oyuncu seçimi veya bütçe uygun değil.'};}if(a.type==='sell'){const p=s.squad.find(p=>p.id===a.player);return p&&s.squad.length>11&&!p.loaned?{ok:true}:{ok:false,error:'En az 11 oyuncu kalmalı; kiralık oyuncu satılamaz.'};}if(a.type==='loanOut'){const p=s.squad.find(x=>x.id===a.player);return p&&!p.loaned&&s.squad.length>11?{ok:true}:{ok:false,error:'En az 11 oyuncu kalmalı; kiralık gönderilecek oyuncu uygun değil.'};}if(a.type==='promote'){const p=(s.academy||[]).find(x=>x.id===a.player);return p&&s.squad.length<25?{ok:true}:{ok:false,error:'Altyapı oyuncusu bulunamadı veya kadro dolu (en fazla 25 oyuncu).'};}if(a.type==='renew'){const p=s.squad.find(x=>x.id===a.player);return p&&(p.contractYears||0)<5?{ok:true}:{ok:false,error:'Oyuncu bulunamadı veya sözleşmesi zaten 5 sezon.'};}if(a.type==='lineup')return Array.isArray(a.players)&&a.players.length===11&&new Set(a.players).size===11&&a.players.every(pid=>s.squad.some(p=>p.id===pid&&(p.injuryMatches||0)===0&&(p.suspensionMatches||0)===0))?{ok:true}:{ok:false,error:'İlk 11 tam 11 uygun oyuncudan oluşmalı; sakat veya cezalı oyuncu seçilemez.'};if(a.type==='captain')return s.lineup.includes(a.player)&&s.squad.some(p=>p.id===a.player&&(p.injuryMatches||0)===0&&(p.suspensionMatches||0)===0)?{ok:true}:{ok:false,error:'Kaptan, uygun durumdaki ilk 11 oyuncularından biri olmalı.'};if(a.type==='substitute'){const subs=s.substitutions||[];return a.out!==a.in&&s.lineup.includes(a.out)&&s.squad.some(p=>p.id===a.out&&(p.injuryMatches||0)===0&&(p.suspensionMatches||0)===0)&&s.squad.some(p=>p.id===a.in&&!s.lineup.includes(p.id)&&(p.injuryMatches||0)===0&&(p.suspensionMatches||0)===0)&&subs.length<5&&!subs.some(x=>x.out===a.out||x.in===a.in||x.out===a.in||x.in===a.out)?{ok:true}:{ok:false,error:'Değişiklik geçersiz: en fazla 5 değişiklik; sahadaki ve uygun yedek oyuncuları seç.'};}return{ok:false,error:'Bilinmeyen işlem.'};}
function seeded(s){let n=(s.seed*48271)%2147483647;return [n,n%100];}
function resultFor(a,b,seed){
 let state=Math.abs(seed||1)%2147483647||1;
 const random=()=>{state=(state*48271)%2147483647;return state/2147483647;};
 const diff=(a.rating||70)-(b.rating||70);
 const homeRate=Math.max(0.38,Math.min(2.85,1.48+diff*0.024));
 const awayRate=Math.max(0.32,Math.min(2.55,1.12-diff*0.019));
 const poisson=lambda=>{const limit=Math.exp(-lambda);let product=1,count=0;do{count++;product*=random();}while(product>limit&&count<8);return Math.min(7,count-1);};
 return [poisson(homeRate),poisson(awayRate)];
}
function updateTable(table,clubId,oppId,hg,ag){let t=table.map(x=>({...x})),a=t.find(x=>x.id===clubId),b=t.find(x=>x.id===oppId);if(!a||!b)return t;a.p++;b.p++;a.gf+=hg;a.ga+=ag;b.gf+=ag;b.ga+=hg;if(hg>ag){a.w++;a.pts+=3;b.l++;}else if(hg<ag){b.w++;b.pts+=3;a.l++;}else{a.d++;b.d++;a.pts++;b.pts++;}return t;}
function valueOf(p){const base=p.baseValue??p.value??1,baseRating=p.baseRating??p.rating,age=Math.max(16,p.age??25),yearsOlder=Math.max(0,age-(p.baseAge??age)),ageFactor=Math.max(0.58,1-yearsOlder*(age>30?0.03:0.01)),ratingFactor=Math.max(0.65,Math.min(1.4,(p.rating/baseRating)**2)),potentialFactor=1+Math.min(0.12,Math.max(0,(p.potential-p.rating))*0.008),formFactor=0.92+Math.max(0,Math.min(100,p.form??70))*0.0011,contractFactor=0.94+Math.min(5,p.contractYears??2)*0.012;return Math.max(0.1,+(base*ageFactor*ratingFactor*potentialFactor*formFactor*contractFactor).toFixed(1));}
function matchReport({homeName,awayName,homeGoals,awayGoals,home,seed,squad,lineup,substitutions,week}){
 let x=seed||1;const roll=()=>{x=(x*48271)%2147483647;return x%1000;};
 const events=[],userTeam=home?homeName:awayName,goalRecords=[],assistRecords=[];
 const scorers=squad.filter(p=>lineup.includes(p.id));
 const goalSides=[...Array(homeGoals).fill(true),...Array(awayGoals).fill(false)];
 // Shuffle goal sides deterministically; choose scorers by role, quality and match form.
 for(let i=goalSides.length-1;i>0;i--){const j=roll()%(i+1);[goalSides[i],goalSides[j]]=[goalSides[j],goalSides[i]];}
 const scorerCounts=new Map();let previousScorer=null;
 for(const isHome of goalSides){
  const minute=4+roll()%87,team=isHome?homeName:awayName,isUserGoal=isHome===home;
  let scorer=null;
  if(isUserGoal&&scorers.length){
   const weight=p=>{const role={GK:0.08,CB:0.48,LB:0.62,RB:0.62,DM:0.68,CM:1.05,AM:1.65,LW:1.9,RW:1.9,ST:3.0}[p.pos]??0.8;const quality=0.78+Math.max(0,p.rating-65)*0.012;const form=0.8+Math.max(0,Math.min(100,p.form??70))*0.003;const repeat=(scorerCounts.get(p.id)||0)>0?0.42:1;const consecutive=p.id===previousScorer?0.18:1;return role*quality*form*repeat*consecutive;};
   const weighted=scorers.map(p=>({p,w:weight(p)})),total=weighted.reduce((sum,x)=>sum+x.w,0);let pick=(roll()/1000)*total;
   for(const entry of weighted){pick-=entry.w;if(pick<=0){scorer=entry.p;break;}}
   scorer=scorer||weighted[weighted.length-1].p;goalRecords.push(scorer.id);scorerCounts.set(scorer.id,(scorerCounts.get(scorer.id)||0)+1);previousScorer=scorer.id;
  }
  let assister=null;
  if(isUserGoal&&scorer&&scorers.length>1&&roll()%100<78){
   const options=scorers.filter(p=>p.id!==scorer.id);
   const assistWeight=p=>({GK:0.03,CB:0.18,LB:0.75,RB:0.75,DM:0.8,CM:1.25,AM:1.7,LW:1.45,RW:1.45,ST:0.72}[p.pos]??0.8)*(0.8+Math.max(0,p.rating-65)*0.01);
   const total=options.reduce((sum,p)=>sum+assistWeight(p),0);let pick=(roll()/1000)*total;
   for(const p of options){pick-=assistWeight(p);if(pick<=0){assister=p;break;}}
   assister=assister||options[options.length-1];assistRecords.push(assister.id);
  }
  const finish=['alçak köşeye düzgün vuruş','yakın mesafeden dokunuş','uzaktan sert şut','kafa vuruşu','hızlı hücum sonunda'][roll()%5];
  const detail=scorer?`${scorer.name} (${team}) gol!${assister?` Asist: ${assister.name}.`:''} (${finish})`:`${team} gol!`;
  events.push({minute,type:'goal',team,scorer:scorer?.name||null,scorerId:scorer?.id||null,assist:assister?.name||null,assistId:assister?.id||null,text:detail});
 }
 for(let i=0;i<substitutions.length;i++){
  const sub=substitutions[i],out=squad.find(p=>p.id===sub.out),incoming=squad.find(p=>p.id===sub.in);
  events.push({minute:55+i*6,type:'sub',team:userTeam,text:`${incoming?.name||'Yedek'} oyuna girdi, ${out?.name||'Oyuncu'} çıktı.`});
 }
 const availableForIncidents=squad.filter(p=>lineup.includes(p.id));
 const carded=new Set();
 const cardWeight=p=>({GK:0.12,CB:1.45,LB:1.25,RB:1.25,LWB:1.2,RWB:1.2,DM:1.55,CM:1.05,AM:0.72,LM:0.85,RM:0.85,LW:0.55,RW:0.55,ST:0.72}[p.pos]??0.8)*(0.85+Math.max(0,80-(p.rating||70))*0.008)*((p.yellowCards||0)>=3?0.55:(p.yellowCards||0)>0?0.85:1);
 const chooseCardTarget=()=>{const candidates=availableForIncidents.filter(p=>!carded.has(p.id));if(!candidates.length)return null;const total=candidates.reduce((sum,p)=>sum+cardWeight(p),0);let pick=(roll()/1000)*total;for(const p of candidates){pick-=cardWeight(p);if(pick<=0)return p;}return candidates[candidates.length-1];};
 const yellowCount=roll()%100<18?0:roll()%100<78?1:roll()%100<88?2:3;
 for(let i=0;i<yellowCount;i++){const player=chooseCardTarget();if(!player)break;carded.add(player.id);events.push({minute:12+roll()%75,type:'card',team:userTeam,playerId:player.id,playerName:player.name,text:`${player.name} sarı kart gördü.`});}
 if(roll()%100<3){const player=chooseCardTarget();if(player){carded.add(player.id);events.push({minute:48+roll()%40,type:'red',team:userTeam,playerId:player.id,playerName:player.name,text:`${player.name} kırmızı kart gördü!`});}}
 const injuryCandidates=availableForIncidents.filter(p=>!carded.has(p.id));
 if(injuryCandidates.length&&roll()%100<7){const injuryCandidate=injuryCandidates[roll()%injuryCandidates.length],duration=1+roll()%3;events.push({minute:22+roll()%66,type:'injury',team:userTeam,playerId:injuryCandidate.id,playerName:injuryCandidate.name,duration,text:`${injuryCandidate.name} sakatlandı (${duration} maç).`});}
 events.push({minute:45,type:'break',team:'',text:'İlk yarı sona erdi.'},{minute:90,type:'full',team:'',text:'Maç sona erdi.'});events.sort((a,b)=>a.minute-b.minute);
 const possession=Math.max(32,Math.min(68,50+Math.round((roll()%25)-12+(home?3:-3)+(homeGoals-awayGoals)*1.2)));
 // Match statistics react to the scoreline: teams that score more usually create more shots and corners.
 const homeShots=Math.max(homeGoals,6+roll()%10+Math.max(0,homeGoals-awayGoals)),awayShots=Math.max(awayGoals,6+roll()%10+Math.max(0,awayGoals-homeGoals));
 const homeSot=Math.min(homeShots,Math.max(homeGoals,1+roll()%5+Math.floor(homeGoals/2))),awaySot=Math.min(awayShots,Math.max(awayGoals,1+roll()%5+Math.floor(awayGoals/2)));
 const homeCorners=Math.max(1,Math.min(14,2+roll()%6+Math.floor((possession-50)/8))),awayCorners=Math.max(1,Math.min(14,2+roll()%6+Math.floor((50-possession)/8)));
 const homeFouls=7+roll()%9+(roll()%100<25?3:0),awayFouls=7+roll()%9+(roll()%100<25?3:0);
 const expectedGoals=(shots,sot,goals)=>Math.max(0.05,+(sot*0.29+Math.max(0,shots-sot)*0.035+(goals>0?0.08:0)+(roll()%16)/100).toFixed(2));
 const playedIds=new Set([...lineup,...substitutions.flatMap(s=>[s.out,s.in])]),starterIds=new Set([...lineup,...substitutions.map(s=>s.out)]);
 const userGoals=home?homeGoals:awayGoals,opponentGoals=home?awayGoals:homeGoals,resultBase=userGoals>opponentGoals?6.55:userGoals===opponentGoals?6.25:5.95;
 const playerRatings=squad.filter(p=>playedIds.has(p.id)).map(p=>{
  const goals=goalRecords.filter(id=>id===p.id).length,assists=assistRecords.filter(id=>id===p.id).length;
  const isStarter=starterIds.has(p.id),card=events.some(e=>e.playerId===p.id&&e.type==='card'),red=events.some(e=>e.playerId===p.id&&e.type==='red'),injured=events.some(e=>e.playerId===p.id&&e.type==='injury');
  const defensive=['GK','CB','LB','RB','LWB','RWB','DM'].includes(p.pos),keeper=p.pos==='GK';
  const cleanSheet=opponentGoals===0&&defensive?0.35:0,concededPenalty=defensive?Math.min(0.65,opponentGoals*0.13):0;
  const fitnessPenalty=Math.max(0,75-(p.fitness??100))*0.012,subImpact=isStarter?0:(roll()%7)/10-0.1;
  const performance=(roll()%19)/10-0.9+(p.rating-75)*0.025+((p.form??70)-70)*0.012;
  const attackingRole=['ST','CF','LW','RW','AM'].includes(p.pos);
  const defensiveRole=['GK','CB','LB','RB','LWB','RWB','DM'].includes(p.pos);
  const attackingImpact=attackingRole?(goals*1.05+assists*0.62):goals*0.82+assists*0.48;
  const keeperImpact=keeper?Math.max(-1.1,0.35-opponentGoals*0.24):0;
  const rating=resultBase+performance+attackingImpact+cleanSheet-concededPenalty-fitnessPenalty+subImpact-(card?0.35:0)-(red?1.1:0)-(injured?0.25:0)+keeperImpact+(defensiveRole&&opponentGoals===0?0.12:0);
  return {id:p.id,name:p.name,rating:+Math.max(4.5,Math.min(10,rating)).toFixed(1),goals,assists,started:isStarter};
 });
 return {week,homeName,awayName,homeGoals,awayGoals,home,stats:{possession:[possession,100-possession],shots:[homeShots,awayShots],shotsOnTarget:[homeSot,awaySot],corners:[homeCorners,awayCorners],fouls:[homeFouls,awayFouls],xg:[expectedGoals(homeShots,homeSot,homeGoals),expectedGoals(awayShots,awaySot,awayGoals)]},events,playerRatings};
}

function pushNews(state, category, headline, detail) {
 state.news = [{season:state.season,week:state.week,category,headline,detail},...(state.news||[])].slice(0,40);
}
function simulateWorldTransfers(state) {
 if(state.week!==1&&state.week!==20)return;
 const candidates=[...(state.market||[])];
 const teams=(state.leagues||[]).flatMap(league=>league.table.map(team=>({...team,league:league.name}))).filter(team=>team.id!==state.club.id);
 let seed=(state.seed+state.season*7919+state.week*104729)%2147483647||1;
 const roll=()=>{seed=(seed*48271)%2147483647;return seed%1000;};
 const count=2+(roll()%2);
 for(let i=0;i<count&&candidates.length;i++){
  const eligible=teams.filter(team=>(!((state.aiSquads||{})[team.id]||[]).length||((state.aiSquads||{})[team.id]||[]).length<3));
  const pairs=eligible.flatMap(team=>{
   const budget=Math.max(12,team.rating*1.65);
   return candidates.filter(player=>player.value<=budget
    &&(player.rating<85||team.rating>=78)
    &&(player.rating<88||team.rating>=84)
    &&(player.rating<90||team.rating>=87)
   ).map(player=>({team,player}));
  });
  if(!pairs.length)break;
  const pair=pairs[roll()%pairs.length],team=pair.team,player=pair.player,fee=+(player.value*(0.92+(roll()%16)/100)).toFixed(1);
  state.aiSquads=state.aiSquads||{};
  state.aiSquads[team.id]=[...(state.aiSquads[team.id]||[]),player.name].slice(-5);
  state.worldTransfers=state.worldTransfers||[];
  state.worldTransfers.unshift({season:state.season,week:state.week,club:team.name,player:player.name,pos:player.pos,fee,rating:player.rating});
  state.worldTransfers=state.worldTransfers.slice(0,40);
  const league=state.leagues.find(item=>item.name===team.league),row=league?.table.find(item=>item.id===team.id);
  if(row){row.rating=Math.min(96,row.rating+(player.rating>=row.rating+4?1:0));row.value=+(row.value+fee*0.35).toFixed(1);}
  candidates.splice(candidates.indexOf(player),1);
  state.market=(state.market||[]).filter(item=>item.id!==player.id);
  pushNews(state,'TRANSFER',team.name+' transferini açıkladı',player.name+' '+fee.toFixed(1)+' milyon € bedelle '+team.name+' kadrosuna katıldı.');
 }
}

function teamsForTransferCheck(leagues,clubName){
 return (leagues||[]).flatMap(league=>league.table||[]).find(team=>team.name===clubName)||null;
}
export function applyAction(s,id,a,importedSquads = []){
 const n=clone(s);
 if(n.aiSquads&&n.worldTransfers){
  const canonicalMarket=marketFor(n.season,[]);
  const invalidTransfers=n.worldTransfers.filter(transfer=>{
   const team=teamsForTransferCheck(n.leagues,transfer.club);
   return team&&transfer.rating>=90&&team.rating<87;
  });
  for(const transfer of invalidTransfers){
   n.aiSquads[Object.keys(n.aiSquads).find(teamId=>n.leagues.some(league=>league.table.some(team=>team.id===teamId&&team.name===transfer.club)))||'']=
    (n.aiSquads[Object.keys(n.aiSquads).find(teamId=>n.leagues.some(league=>league.table.some(team=>team.id===teamId&&team.name===transfer.club)))||'']||[]).filter(name=>name!==transfer.player);
   const restored=canonicalMarket.find(player=>player.name===transfer.player);
   if(restored&&!n.market?.some(player=>player.name===restored.name))n.market=[...(n.market||[]),{...restored,id:'restored_'+restored.name.toLowerCase().replace(/[^a-z0-9]+/g,'_')}];
  }
  n.worldTransfers=n.worldTransfers.filter(transfer=>!invalidTransfers.includes(transfer));
 }
 if(n.club&&(n.gameDataVersion||0)<2){const currentClub=CLUBS.find(c=>c.id===n.club.id);if(currentClub){n.club={...n.club,rating:currentClub.rating};const freshLeagues=LEAGUES.map(name=>({name,table:buildLeague(name, importedSquads)}));n.leagues=n.leagues.map(old=>{const fresh=freshLeagues.find(l=>l.name===old.name);return fresh?{...old,table:old.table.map(row=>{const v=fresh.table.find(x=>x.id===row.id)||fresh.table.find(x=>x.name===row.name);return v?{...row,rating:v.rating,value:v.value,valueSource:v.valueSource,hasDetailedSquad:v.hasDetailedSquad}:row;})}:old;});const baseSquad=squadFrom(currentClub);n.squad=n.squad.map(player=>{if(!player.id.startsWith(currentClub.id+'p'))return player;const fresh=baseSquad.find(x=>x.id===player.id);if(!fresh)return player;const development=(player.rating||fresh.rating)-(player.baseRating||player.rating||fresh.rating);return{...fresh,...player,name:fresh.name,pos:fresh.pos,baseRating:fresh.baseRating,baseValue:fresh.baseValue,baseAge:fresh.baseAge,rating:Math.max(40,Math.min(99,fresh.rating+development)),age:fresh.age,value:fresh.value};});n.europe=buildEuropeanState(n.club,n.leagues);n.market=marketFor(n.season,n.squad);n.gameDataVersion=2;n.message='2026/27 veri güncellemesi uygulandı: kadro, piyasa değerleri ve UEFA formatı yenilendi.';}}
 if((n.gameDataVersion||0)<4){
  n.availableClubs=selectableClubs(importedSquads).map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus}));
  const currentClub=n.club?selectableClubs(importedSquads).find(club=>club.id===n.club.id):null;
  if(currentClub){
   const metadata=squadMetadata(currentClub.id, importedSquads),imported=importedSquadFor(currentClub.id, importedSquads);
   n.club={...n.club,rating:currentClub.rating,...metadata};
   const freshLeagues=LEAGUES.map(name=>({name,table:buildLeague(name, importedSquads)}));
   n.leagues=n.leagues.map(oldLeague=>{
    const fresh=freshLeagues.find(league=>league.name===oldLeague.name);
    return fresh?{...oldLeague,table:oldLeague.table.map(row=>{
     const value=fresh.table.find(item=>item.id===row.id);
     return value?{...row,rating:value.rating,value:value.value,valueSource:value.valueSource,hasDetailedSquad:value.hasDetailedSquad,squadStatus:value.squadStatus,squadSourcePage:value.squadSourcePage,squadSourceRevision:value.squadSourceRevision,squadSourceUrl:value.squadSourceUrl,squadSourceLicense:value.squadSourceLicense}:row;
    })}:oldLeague;
   });
   if(imported){
    const oldSquad=n.squad||[],oldByName=new Map(oldSquad.map(player=>[player.name,player]));
    const oldLineupNames=(n.lineup||[]).map(id=>oldSquad.find(player=>player.id===id)?.name).filter(Boolean);
    const oldCaptainName=oldSquad.find(player=>player.id===n.captain)?.name;
    n.squad=squadFrom(currentClub, importedSquads).map(fresh=>{
     const old=oldByName.get(fresh.name);
     return old?{...fresh,fitness:old.fitness??fresh.fitness,form:old.form??fresh.form,morale:old.morale??fresh.morale,stats:old.stats??fresh.stats,injuryMatches:old.injuryMatches??fresh.injuryMatches,suspensionMatches:old.suspensionMatches??fresh.suspensionMatches,yellowCards:old.yellowCards??fresh.yellowCards,rating:old.rating??fresh.rating,age:old.age??fresh.age,value:old.value??fresh.value,contractYears:old.contractYears??fresh.contractYears,potential:old.potential??fresh.potential}:fresh;
    });
    const byName=new Map(n.squad.map(player=>[player.name,player]));
    n.lineup=oldLineupNames.map(name=>byName.get(name)?.id).filter(Boolean);
    if(n.lineup.length!==11)n.lineup=defaultLineup(n.squad);
    n.captain=byName.get(oldCaptainName)?.id??n.squad.filter(player=>n.lineup.includes(player.id)).sort((a,b)=>b.rating-a.rating)[0]?.id??n.lineup[0]??null;
    n.market=marketFor(n.season,n.squad);
    n.message='2026/27 kaynaklı kadro verisi uygulandı. Oyuncu adları ve mevkileri kaynaklı; reyting, yaş ve piyasa değerleri oyun tahminidir.';
   }
  }
  n.gameDataVersion=4;
 }
 if((n.gameDataVersion||0)<7){
  const club=n.club?selectableClubs(importedSquads).find(item=>item.id===n.club.id):null;
  const freshByName=new Map(club?squadFrom(club,importedSquads).map(player=>[player.name,player]):[]);
  const marketByName=new Map(MARKET.map(player=>[player[0],player]));
  n.squad=(n.squad||[]).map(player=>{
   const fresh=freshByName.get(player.name),market=marketByName.get(player.name);
   const knownRating=market?.[2]??fresh?.baseRating;
   const knownValue=PLAYER_MARKET_VALUES[player.name]??market?.[3]??fresh?.baseValue;
   const knownAge=PLAYER_AGES[player.name]??fresh?.baseAge;
   if(knownRating===undefined&&knownValue===undefined&&knownAge===undefined)return player;
   const oldBase=Number(player.baseRating??player.rating??knownRating);
   const development=Number.isFinite(oldBase)?Math.max(-4,Math.min(5,(player.rating??oldBase)-oldBase)):0;
   const rating=knownRating===undefined?player.rating:Math.max(45,Math.min(99,knownRating+development));
   return {...player,...(knownRating!==undefined?{rating,baseRating:knownRating}:{}),...(knownValue!==undefined?{value:knownValue,baseValue:knownValue}:{}),...(knownAge!==undefined?{age:knownAge,baseAge:knownAge}:{}),...(knownRating!==undefined?{potential:Math.max(rating,Math.min(95,knownRating+(knownAge!==undefined&&knownAge<23?8:3)))}:{})};
  });
  n.market=marketFor(n.season,n.squad);
  n.gameDataVersion=7;
  n.message='Oyuncu reytingleri ve piyasa değerleri güncellendi. Kariyer geçmişin ve istatistiklerin korundu.';
 }
 if((n.gameDataVersion||0)<10){
  const refreshedClubs=selectableClubs(importedSquads);
  n.availableClubs=refreshedClubs.map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus}));
  const refreshedLeagues=LEAGUES.map(name=>({name,table:buildLeague(name,importedSquads)}));
  n.leagues=(n.leagues||[]).map(oldLeague=>{
   const fresh=refreshedLeagues.find(league=>league.name===oldLeague.name);
   if(!fresh)return oldLeague;
   return {...oldLeague,table:fresh.table.map(freshClub=>{
    const oldClub=(oldLeague.table||[]).find(club=>club.id===freshClub.id||club.name===freshClub.name);
    return oldClub?{...freshClub,p:oldClub.p??0,w:oldClub.w??0,d:oldClub.d??0,l:oldClub.l??0,gf:oldClub.gf??0,ga:oldClub.ga??0,pts:oldClub.pts??0}:freshClub;
   })};
  });
  if(n.club){
   const currentClub=refreshedClubs.find(club=>club.id===n.club.id);
   if(currentClub){
    n.club={...n.club,rating:currentClub.rating,squadStatus:currentClub.squadStatus,squadSourcePage:currentClub.squadSourcePage,squadSourceRevision:currentClub.squadSourceRevision,squadSourceUrl:currentClub.squadSourceUrl,squadSourceLicense:currentClub.squadSourceLicense};
    const oldSquad=n.squad||[];
    const oldByName=new Map(oldSquad.map(player=>[player.name,player]));
    const oldLineupNames=(n.lineup||[]).map(id=>oldSquad.find(player=>player.id===id)?.name).filter(Boolean);
    const oldCaptainName=oldSquad.find(player=>player.id===n.captain)?.name;
    const freshSquad=squadFrom(currentClub,importedSquads);
    const freshNames=new Set(freshSquad.map(player=>player.name));
    const updatedSquad=freshSquad.map(fresh=>{
     const old=oldByName.get(fresh.name);
     if(!old)return fresh;
     const oldBase=Number(old.baseRating??old.rating??fresh.baseRating);
     const development=Number.isFinite(oldBase)?Math.max(-4,Math.min(5,Number(old.rating??oldBase)-oldBase)):0;
     return {...fresh,...old,id:fresh.id,name:fresh.name,pos:fresh.pos,baseRating:fresh.baseRating,baseValue:fresh.baseValue,baseAge:fresh.baseAge,rating:Math.max(40,Math.min(99,fresh.rating+development)),age:fresh.age,value:fresh.value,potential:fresh.potential,sourceStatus:fresh.sourceStatus,sourceUrl:fresh.sourceUrl,sourcePage:fresh.sourcePage,sourceRevision:fresh.sourceRevision,sourceLicense:fresh.sourceLicense};
    });
    const signedOrYouth=oldSquad.filter(player=>!freshNames.has(player.name)&&!player.sourceStatus&&!String(player.id).startsWith(currentClub.id));
    n.squad=[...updatedSquad,...signedOrYouth];
    const byName=new Map(n.squad.map(player=>[player.name,player]));
    n.lineup=oldLineupNames.map(name=>byName.get(name)?.id).filter(Boolean);
    if(n.lineup.length!==11)n.lineup=defaultLineup(n.squad);
    n.captain=byName.get(oldCaptainName)?.id??n.squad.find(player=>n.lineup.includes(player.id))?.id??n.lineup[0]??null;
   }
  }
  n.market=marketFor(n.season,n.squad||[]);
  n.gameDataVersion=10;
  n.message='2026/27 kulüp ve kadro verileri yenilendi. Kariyer istatistiklerin, lig puanların ve transferlerin korundu.';
 }

 if((n.gameDataVersion||0)<12){
  const refreshedClubs=selectableClubs(importedSquads);
  n.availableClubs=refreshedClubs.map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus}));
  const refreshedLeagues=LEAGUES.map(name=>({name,table:buildLeague(name,importedSquads)}));
  n.leagues=(n.leagues||[]).map(oldLeague=>{
   const fresh=refreshedLeagues.find(league=>league.name===oldLeague.name);
   if(!fresh)return oldLeague;
   return {...oldLeague,table:fresh.table.map(freshClub=>{
    const oldClub=(oldLeague.table||[]).find(club=>club.id===freshClub.id||club.name===freshClub.name);
    return oldClub?{...freshClub,p:oldClub.p??0,w:oldClub.w??0,d:oldClub.d??0,l:oldClub.l??0,gf:oldClub.gf??0,ga:oldClub.ga??0,pts:oldClub.pts??0}:freshClub;
   })};
  });
  if(n.club){
   const currentClub=refreshedClubs.find(club=>club.id===n.club.id);
   if(currentClub){
    n.club={...n.club,rating:currentClub.rating,...squadMetadata(currentClub.id,importedSquads)};
    const oldSquad=n.squad||[],oldByName=new Map(oldSquad.map(player=>[player.name,player]));
    const oldLineupNames=(n.lineup||[]).map(id=>oldSquad.find(player=>player.id===id)?.name).filter(Boolean);
    const oldCaptainName=oldSquad.find(player=>player.id===n.captain)?.name;
    const freshSquad=squadFrom(currentClub,importedSquads),freshNames=new Set(freshSquad.map(player=>player.name));
    const updatedSquad=freshSquad.map(fresh=>{
     const old=oldByName.get(fresh.name);
     if(!old)return fresh;
     const base=Number(old.baseRating??old.rating??fresh.baseRating);
     const development=Number.isFinite(base)?Math.max(-4,Math.min(5,Number(old.rating??base)-base)):0;
     return {...fresh,...old,id:fresh.id,name:fresh.name,pos:fresh.pos,baseRating:fresh.baseRating,baseValue:fresh.baseValue,baseAge:fresh.baseAge,rating:Math.max(40,Math.min(99,fresh.rating+development)),age:fresh.age,value:fresh.value,potential:fresh.potential,sourceStatus:fresh.sourceStatus,sourceUrl:fresh.sourceUrl,sourcePage:fresh.sourcePage,sourceRevision:fresh.sourceRevision,sourceLicense:fresh.sourceLicense};
    });
    const signedOrYouth=oldSquad.filter(player=>!freshNames.has(player.name)&&!player.sourceStatus&&!String(player.id).startsWith(currentClub.id));
    n.squad=[...updatedSquad,...signedOrYouth];
    const byName=new Map(n.squad.map(player=>[player.name,player]));
    n.lineup=oldLineupNames.map(name=>byName.get(name)?.id).filter(Boolean);
    if(n.lineup.length!==11)n.lineup=defaultLineup(n.squad);
    n.captain=byName.get(oldCaptainName)?.id??n.squad.find(player=>n.lineup.includes(player.id))?.id??n.lineup[0]??null;
   }
  }
  n.market=marketFor(n.season,n.squad||[]);
  n.gameDataVersion=12;
  n.message='2026/27 kulüp güçleri ve kadro verileri yenilendi. Lig puanların, maç sonuçların ve oyuncu istatistiklerin korundu.';
 }
 if((n.gameDataVersion||0)<13){
  const refreshedClubs=selectableClubs(importedSquads);
  n.availableClubs=refreshedClubs.map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus}));
  const refreshedLeagues=LEAGUES.map(name=>({name,table:buildLeague(name,importedSquads)}));
  n.leagues=(n.leagues||[]).map(oldLeague=>{
   const fresh=refreshedLeagues.find(league=>league.name===oldLeague.name);
   if(!fresh)return oldLeague;
   return {...oldLeague,table:fresh.table.map(freshClub=>{
    const oldClub=(oldLeague.table||[]).find(club=>club.id===freshClub.id||club.name===freshClub.name);
    return oldClub?{...freshClub,p:oldClub.p??0,w:oldClub.w??0,d:oldClub.d??0,l:oldClub.l??0,gf:oldClub.gf??0,ga:oldClub.ga??0,pts:oldClub.pts??0}:freshClub;
   })};
  });
  if(n.club){
   const refreshedClub=refreshedClubs.find(club=>club.id===n.club.id);
   if(refreshedClub)n.club={...n.club,rating:refreshedClub.rating,...squadMetadata(refreshedClub.id,importedSquads)};
  }
  n.gameDataVersion=13;
  n.message='Kulüp seçimi ve kadro durumları güncellendi. Kısmi kaynak kadroları ayrı olarak işaretleniyor.';
 }
 if((n.gameDataVersion||0)<14){
  const refreshedClubs=selectableClubs(importedSquads);
  n.availableClubs=refreshedClubs.map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus}));
  if(n.club){
   const refreshedClub=refreshedClubs.find(club=>club.id===n.club.id);
   if(refreshedClub)n.club={...n.club,rating:refreshedClub.rating,...squadMetadata(refreshedClub.id,importedSquads),squadStatus:refreshedClub.squadStatus};
  }
  n.gameDataVersion=14;
  n.message='180 kulüp kariyer seçimine açıldı. Kaynaklı, kısmi ve oyun tarafından oluşturulan kadrolar ayrı işaretleniyor.';
 }
 if(!n.training)n.training='Dengeli';if(!n.pressing)n.pressing='Orta';if(!n.tempo)n.tempo='Normal';if(!n.width)n.width='Dengeli';if(!n.defensiveLine)n.defensiveLine='Normal';if(!n.finance)n.finance={matchRevenue:0,sponsorRevenue:0,wageExpense:0,transferSpend:0,transferIncome:0,investmentSpend:0,lastNet:0};if(!n.loanedOut)n.loanedOut=[];if(!n.news)n.news=[];if(!n.worldTransfers)n.worldTransfers=[];if(!n.aiSquads)n.aiSquads={};
 if(a.type==='choose'){
  const c=selectableClubs(importedSquads).find(x=>x.id===a.club),sourceMetadata=squadMetadata(c.id, importedSquads),metadata={...sourceMetadata,squadStatus:c.squadStatus};
  n.club={id:c.id,name:c.name,league:c.league,country:c.country,rating:c.rating,...metadata};
  n.europe=buildEuropeanState(n.club,n.leagues);n.domesticCup=buildDomesticCup(n.club,n.leagues);
  n.squad=squadFrom(c, importedSquads);n.academy=academyFor(c.id,n.season,c.rating);n.lineup=defaultLineup(n.squad);
  n.captain=n.squad.filter(p=>n.lineup.includes(p.id)).sort((a,b)=>b.rating-a.rating)[0]?.id??n.lineup[0]??null;
  n.manager={id:'manager_default',name:'Kulüp teknik direktörü',rating:Math.max(60,c.rating-4),wage:0.1,contractYears:1};
  n.budget=c.budget;n.initialBudget=c.budget;n.gameDataVersion=14;
  const selectedImport=importedSquadFor(c.id,importedSquads);
  n.message=c.squadStatus==="generated"
   ? c.name+' kariyeri başladı. Bu takımın oyuncu isimleri oyun tarafından oluşturulmuştur; gerçek kadro olarak sunulmaz.'
   : c.squadStatus==="legacy_generated"
    ? c.name+' kariyeri başladı. Eski oyun kadrosu doğrulanmış güncel kadro değildir; eksik oyuncular kurgusal olarak tamamlandı.'
    : c.squadStatus==="mixed_generated"
    ? c.name+' kariyeri başladı. Kaynakta bulunan oyuncular korundu; eksik kadro oyun tarafından oluşturulan oyuncularla tamamlandı.'
    : selectedImport?.completeness==="incomplete"
     ? c.name+' kariyeri başladı. Kısmi kaynak kadrosu kullanılıyor; eksik oyuncular ve reyting/yaş/değer tahminleri ayrıca belirtilmelidir.'
     : selectedImport
      ? c.name+' kariyeri başladı. Oyuncu adları ve mevkileri kaynaklı; reyting, yaş ve değerler oyun tahminidir.'
      : c.name+' ile kariyer başladı. Hedef: lig, kupa ve Avrupa başarısı!'
  return n;
 }
 if(a.type==='press'){
  const effects={confident:{fans:2,board:1,morale:1,text:'Takımına güvendiğini ve hedefinin kupalar olduğunu söyledin.'},honest:{fans:1,board:2,morale:2,text:'Gerçekçi konuştun ve gelişim için çalışacaklarını belirttin.'},critical:{fans:-2,board:-1,morale:-2,text:'Performansı açıkça eleştirdin; takım üzerinde baskı oluştu.'}};
  const effect=effects[a.tone];n.management.fanSatisfaction=Math.max(0,Math.min(100,n.management.fanSatisfaction+effect.fans));n.management.boardConfidence=Math.max(0,Math.min(100,n.management.boardConfidence+effect.board));n.squad=n.squad.map(p=>({...p,morale:Math.max(10,Math.min(100,(p.morale??70)+effect.morale))}));pushNews(n,'BASIN','Basın toplantısı',effect.text);n.message=effect.text;return n;
 }
 if(a.type==='interview'){
  const p=n.squad.find(x=>x.id===a.player),delta=a.tone==='praise'?6:-3;p.morale=Math.max(10,Math.min(100,(p.morale??70)+delta));const detail=a.tone==='praise'?p.name+' ile yapılan röportajda oyuncuya güvenini gösterdin.':p.name+' için daha yüksek performans beklentini dile getirdin.';pushNews(n,'RÖPORTAJ',p.name+' gündemde',detail);n.message=detail;return n;
 }
 if(a.type==='tab'){n.tab=a.tab;return n;}
 if(a.type==='stadiumUpgrade'){const m=n.management,cost=+(5*m.stadiumLevel).toFixed(1);n.budget-=cost;n.finance.investmentSpend+=cost;m.stadiumLevel++;m.capacity+=10000;n.message='Stadyum yenilendi! Kapasite '+m.capacity.toLocaleString('tr-TR')+' oldu.';return n;}
 if(a.type==='sponsor'){const m=n.management,amount=+(n.club.rating*0.12+4).toFixed(1);m.sponsor='Ana sponsor '+n.season;m.sponsorIncome=amount;n.message=m.sponsor+' ile '+amount+' milyon € sezonluk anlaşma imzalandı.';return n;}
 if(a.type==='hireManager'){const m=n.managerMarket.find(x=>x.id===a.manager);n.budget-=m.fee;n.manager={id:m.id,name:m.name,rating:m.rating,wage:m.wage,contractYears:m.contractYears};n.managerMarket=n.managerMarket.filter(x=>x.id!==m.id);n.message=m.name+' teknik direktör olarak göreve başladı.';return n;}
 if(a.type==='tactic'){n.tactic=a.value;n.message='Diziliş '+a.value+' olarak ayarlandı. Maç gücünü etkiler.';return n;}
 if(a.type==='mentality'){n.mentality=a.value;n.message='Oyun anlayışı: '+a.value+'.';return n;}if(a.type==='pressing'){n.pressing=a.value;n.message='Pres seviyesi: '+a.value+'.';return n;}if(a.type==='tempo'){n.tempo=a.value;n.message='Takım temposu: '+a.value+'.';return n;}if(a.type==='width'){n.width=a.value;n.message='Hücum genişliği: '+a.value+'.';return n;}if(a.type==='defensiveLine'){n.defensiveLine=a.value;n.message='Savunma çizgisi: '+a.value+'.';return n;}
 if(a.type==='training'){n.training=a.value;n.message='Haftalık antrenman planı: '+a.value+'.';return n;}
 if(a.type==='buy'||a.type==='offer'||a.type==='loan'){
  const p=n.market.find(x=>x.id===a.player),fee=+(a.fee??p.value).toFixed(2),isLoan=a.type==='loan',offeredWage=Number(a.wage??p.rating*0.014),wageDemand=p.rating*0.014*((p.morale??70)<40?1.1:(p.morale??70)>85?0.95:1),years=Number(a.years??3),accepted=isLoan?(fee>=p.value*0.10&&offeredWage>=wageDemand*0.9):(fee>=p.value*(0.88+(p.rating%5)*0.015)&&offeredWage>=wageDemand*0.9);
  if(!accepted){n.transferHistory.unshift({player:p.name,type:'Teklif reddedildi',fee,week:n.week,season:n.season});n.message=p.name+' için teklifin reddedildi. Kulübü en az '+(p.value*0.9).toFixed(1)+' milyon € bonservis ve oyuncu yıllık '+wageDemand.toFixed(2)+' milyon € maaş istiyor.';return n;}
  const paid=isLoan?Math.max(0.1,+(p.value*0.12).toFixed(2)):fee;n.budget-=paid;n.finance.transferSpend+=paid;const newPlayer={...p,fitness:100,form:70,morale:70,injuryMatches:0,suspensionMatches:0,yellowCards:0,stats:{apps:0,goals:0,avgRating:0},id:'b'+n.season+'_'+n.week+'_'+n.squad.length,wage:+(offeredWage*(isLoan?0.5:1)).toFixed(2),contractYears:isLoan?1:years,age:p.age,loaned:isLoan,loanUntilSeason:isLoan?n.season+1:null};n.squad.push(newPlayer);n.market=n.market.filter(x=>x.id!==a.player);n.transferHistory.unshift({player:p.name,type:isLoan?'Kiralık geldi':'Transfer edildi',fee:paid,week:n.week,season:n.season});n.message=isLoan?p.name+' sezon sonuna kadar kiralandı. Kiralama bedeli '+paid+' milyon €.':p.name+' '+fee+' milyon € bonservis, '+offeredWage.toFixed(2)+' milyon € yıllık maaş ve '+years+' sezonluk sözleşmeyle transfer edildi.';return n;
 }
 if(a.type==='promote'){const p=n.academy.find(x=>x.id===a.player);n.squad.push({...p,fitness:100,form:70,morale:75,stats:{apps:0,goals:0,avgRating:0},injuryMatches:0,suspensionMatches:0,yellowCards:0});n.academy=n.academy.filter(x=>x.id!==a.player);n.message=p.name+' altyapıdan A takıma yükseltildi!';return n;}
 if(a.type==='renew'){const p=n.squad.find(x=>x.id===a.player);p.wage=+(p.wage*1.15).toFixed(2);p.contractYears=Math.min(5,(p.contractYears||0)+2);n.message=p.name+' ile sözleşme yenilendi: '+p.contractYears+' sezon, yeni yıllık maaş '+p.wage.toFixed(2)+' milyon €.';return n;}
 if(a.type==='swap'){const incoming=n.market.find(x=>x.id===a.target),outgoing=n.squad.find(x=>x.id===a.player),fee=Math.max(0,+(incoming.value-outgoing.value).toFixed(2));n.budget-=fee;n.finance.transferSpend+=fee;n.squad=n.squad.filter(x=>x.id!==outgoing.id);n.lineup=n.lineup.filter(x=>x!==outgoing.id);if(n.captain===outgoing.id)n.captain=n.lineup[0]||null;n.squad.push({...incoming,fitness:100,form:70,morale:70,injuryMatches:0,suspensionMatches:0,yellowCards:0,stats:{apps:0,goals:0,avgRating:0},id:'swap'+n.season+'_'+n.week+'_'+n.squad.length,wage:+(incoming.rating*0.014).toFixed(2),contractYears:3,age:incoming.age});n.market=n.market.filter(x=>x.id!==incoming.id);n.transferHistory.unshift({player:incoming.name+' ↔ '+outgoing.name,type:'Oyuncu takası',fee,week:n.week,season:n.season});n.message=outgoing.name+' takasta gönderildi, '+incoming.name+' kadroya katıldı.'+(fee?' Fark bedeli: '+fee+' milyon €.':'');return n;}
 if(a.type==='sell'){
  const p=n.squad.find(x=>x.id===a.player),fee=Math.round(p.value*0.82);n.budget+=fee;n.finance.transferIncome+=fee;n.squad=n.squad.filter(x=>x.id!==a.player);n.lineup=n.lineup.filter(pid=>pid!==a.player);if(n.captain===a.player)n.captain=n.lineup[0]||null;n.transferHistory.unshift({player:p.name,type:a.type==='sell'?'Satıldı':'Kiralık gönderildi',fee,week:n.week,season:n.season});n.message=a.type==='sell'?p.name+' '+fee+' milyon € karşılığında satıldı.':p.name+' kiralık gönderildi; '+fee+' milyon € kiralama geliri alındı.';return n;
 }
 if(a.type==='loanOut'){const p=n.squad.find(x=>x.id===a.player),fee=Math.max(0.1,+(p.value*0.08).toFixed(2));n.budget+=fee;n.finance.transferIncome+=fee;n.loanedOut=n.loanedOut||[];n.loanedOut.push({...p,loanReturnSeason:n.season+1});n.squad=n.squad.filter(x=>x.id!==a.player);n.lineup=n.lineup.filter(x=>x!==a.player);if(n.captain===a.player)n.captain=n.lineup[0]||null;n.transferHistory.unshift({player:p.name,type:'Kiralık gönderildi',fee,week:n.week,season:n.season});n.message=p.name+' kiralık gönderildi; '+fee+' milyon € gelir elde edildi.';return n;}
 if(a.type==='lineup'){n.lineup=[...a.players];n.message='İlk 11 kadron kaydedildi.';return n;}
 if(a.type==='captain'){n.captain=a.player;n.message=n.squad.find(p=>p.id===a.player).name+' takım kaptanı oldu.';return n;}
 if(a.type==='substitute'){const outgoing=n.squad.find(p=>p.id===a.out),incoming=n.squad.find(p=>p.id===a.in);n.lineup=n.lineup.map(pid=>pid===a.out?a.in:pid);n.substitutions.push({out:a.out,in:a.in});n.message='Oyuncu değişikliği: '+outgoing.name+' çıktı, '+incoming.name+' girdi.';return n;}
 if(a.type!=='advance')return n;
 simulateWorldTransfers(n);
 const matchSubstitutions=[...(n.substitutions||[])];
 const eligible=n.squad.filter(p=>(p.injuryMatches||0)===0&&(p.suspensionMatches||0)===0);
 const eligibleIds=new Set(eligible.map(p=>p.id));
 n.lineup=n.lineup.filter(pid=>eligibleIds.has(pid));
 for(const p of eligible){if(n.lineup.length>=11)break;if(!n.lineup.includes(p.id))n.lineup.push(p.id);}
 const starters=n.squad.filter(p=>n.lineup.includes(p.id));const teamRating=Math.round((starters.length===11?starters:n.squad).reduce((v,p)=>v+p.rating-Math.max(0,70-(p.fitness??100))*0.08+((p.form??70)-70)*0.025+((p.morale??70)-70)*0.012,0)/Math.max(1,starters.length===11?11:n.squad.length))+(n.captain&&n.lineup.includes(n.captain)?1:0)+Math.max(-2,Math.min(3,Math.round(((n.manager?.rating||n.club.rating)-80)/5)));
 const shape={'4-3-3':2,'4-2-3-1':1,'4-4-2':0,'3-5-2':2,'5-3-2':-1}[n.tactic]||0;const roleCounts={GK:0,DEF:0,MID:0,ATT:0};for(const p of starters){if(p.pos==='GK')roleCounts.GK++;else if(['CB','LB','RB','LWB','RWB'].includes(p.pos))roleCounts.DEF++;else if(['DM','CM','AM','LM','RM'].includes(p.pos))roleCounts.MID++;else roleCounts.ATT++;}const ideal={'4-3-3':[1,4,3,3],'4-2-3-1':[1,4,5,1],'4-4-2':[1,4,4,2],'3-5-2':[1,3,5,2],'5-3-2':[1,5,3,2]}[n.tactic]||[1,4,3,3];const roleBalance=Math.max(-4,3-(Math.abs(roleCounts.GK-ideal[0])*2+Math.abs(roleCounts.DEF-ideal[1])+Math.abs(roleCounts.MID-ideal[2])+Math.abs(roleCounts.ATT-ideal[3])));
 const mood=n.mentality==='Ofansif'?3:n.mentality==='Defansif'?-2:0;const pressMod=n.pressing==='Yüksek'?1:n.pressing==='Düşük'?-1:0;const tempoMod=n.tempo==='Hızlı'?1:n.tempo==='Yavaş'?-1:0;const widthMod=n.width==='Geniş'&&['4-3-3','3-5-2'].includes(n.tactic)?1:n.width==='Dar'&&['4-2-3-1','4-4-2','5-3-2'].includes(n.tactic)?1:0;const lineMod=n.defensiveLine==='Önde'?(n.pressing==='Yüksek'?1:-1):n.defensiveLine==='Derin'?(n.mentality==='Defansif'?1:-1):0;const mod=shape+mood+roleBalance+pressMod+tempoMod+widthMod+lineMod;
 let userMatch=null,matchRevenue=0;
 n.leagues=n.leagues.map((league,li)=>{
  const round=n.fixtures[league.name]?.[n.week-1]||[];let table=league.table;
  for(let i=0;i<round.length;i++){
   const f=round[i],home=table.find(t=>t.id===f.home),away=table.find(t=>t.id===f.away);if(!home||!away)continue;
   const userHome=f.home===n.club.id,userAway=f.away===n.club.id;
   const homeRating=userHome?teamRating:home.rating,awayRating=userAway?teamRating:away.rating;
   const [hg,ag]=resultFor({rating:homeRating+(userHome?mod:0)},{rating:awayRating+(userAway?mod:0)},n.seed+n.week*97+i*31+li*13);
   table=updateTable(table,f.home,f.away,hg,ag);
   if(userHome||userAway)userMatch={opponent:userHome?away.name:home.name,home:userHome,for:userHome?hg:ag,against:userHome?ag:hg,homeName:home.name,awayName:away.name,seed:n.seed+n.week*97+i*31+li*13};
  }
  return {...league,table};
 });
 if(userMatch){
  const {opponent,home,for:gf,against:ga}=userMatch,score=gf+'-'+ga;
  n.lastMatch=matchReport({homeName:userMatch.homeName,awayName:userMatch.awayName,homeGoals:home?gf:ga,awayGoals:home?ga:gf,home,seed:userMatch.seed,squad:n.squad,lineup:n.lineup,substitutions:matchSubstitutions,week:n.week});
  const incidents=n.lastMatch.events.filter(e=>['card','red','injury'].includes(e.type));
  n.squad=n.squad.map(p=>({...p,injuryMatches:Math.max(0,(p.injuryMatches||0)-1),suspensionMatches:Math.max(0,(p.suspensionMatches||0)-1)}));
  for(const event of incidents){const player=n.squad.find(p=>p.id===event.playerId);if(!player)continue;if(event.type==='injury')player.injuryMatches=Math.max(player.injuryMatches||0,event.duration);if(event.type==='card'){player.yellowCards=(player.yellowCards||0)+1;if(player.yellowCards>=5){player.yellowCards=0;player.suspensionMatches=Math.max(player.suspensionMatches||0,1);event.text+=' 5 sarı kart sınırı: sonraki maç cezalı.';}}if(event.type==='red')player.suspensionMatches=Math.max(player.suspensionMatches||0,1);}
  const unavailable=n.squad.filter(p=>(p.injuryMatches||0)>0||(p.suspensionMatches||0)>0).length;
  if(incidents.length)n.message+=' · '+incidents.length+' disiplin/sakatlık olayı';
  const performances=new Map(n.lastMatch.playerRatings.map(p=>[p.id,p]));
  n.squad=n.squad.map(p=>{const performance=performances.get(p.id);if(!performance)return p;const old=p.stats||{apps:0,goals:0,assists:0,avgRating:0},apps=old.apps+1;const morale=Math.max(10,Math.min(100,(p.morale??70)+(gf>ga?3:gf===ga?0:-3)+(performance.rating>=7.5?2:performance.rating<6.2?-2:0)));const form=Math.max(40,Math.min(99,Math.round((p.form??70)*0.65+performance.rating*10*0.35)));return {...p,morale,form,stats:{apps,goals:old.goals+performance.goals,assists:(old.assists||0)+(performance.assists||0),avgRating:+((old.avgRating*old.apps+performance.rating)/apps).toFixed(2)}};});
  n.history.unshift({week:n.week,opponent,score,home});n.history=n.history.slice(0,12);
  const scorers=n.lastMatch.events.filter(event=>event.type==='goal'&&event.scorer).map(event=>event.scorer);
  const headline=gf>ga? n.club.name+' galibiyet aldı':gf===ga?n.club.name+' berabere kaldı':n.club.name+' mağlup oldu';
  const scorerText=scorers.length?' Gol atanlar: '+[...new Set(scorers)].join(', ')+'.':'';
  pushNews(n,'MAÇ',headline,n.club.name+' '+score+' '+opponent+' maçını tamamladı.'+scorerText+' xG: '+n.lastMatch.stats.xg.join(' - ')+'.');

  n.results.push({season:n.season,week:n.week,opponent,score,home});n.results=n.results.slice(-80);
  matchRevenue=Math.max(0,+(0.65+gf*0.22+(gf>ga?0.45:0)).toFixed(2));n.budget+=matchRevenue;n.finance.matchRevenue+=matchRevenue;
  n.management=n.management||{stadiumLevel:1,capacity:25000,fanSatisfaction:70,boardConfidence:70,sponsor:null,sponsorIncome:0};n.management.fanSatisfaction=Math.max(10,Math.min(100,n.management.fanSatisfaction+(gf>ga?3:gf===ga?0:-3)));n.management.boardConfidence=Math.max(5,Math.min(100,n.management.boardConfidence+(gf>ga?2:gf===ga?0:-2)));
  n.message='Maç sonucu: '+score+' · '+(home?'':'Deplasman · ')+opponent+' · '+n.tactic+' / '+n.mentality+' · Pres '+(n.pressing||'Orta')+' · Tempo '+(n.tempo||'Normal');
 }else n.message='Bu hafta lig fikstüründe bay geçiyorsun.';
 playEuropeanMatch(n);
 advanceEuropeanKnockout(n);
 advanceDomesticCup(n);
 const seasonWeeks=n.fixtures[n.club.league].length;const sponsorWeek=n.management.sponsor?+(n.management.sponsorIncome/Math.max(1,seasonWeeks)).toFixed(2):0;n.budget+=sponsorWeek;n.finance.sponsorRevenue+=sponsorWeek;
 // Weekly payroll is funded from the club budget; wage values represent annual millions.
 const weeklyPayroll=+((n.squad.reduce((sum,p)=>sum+(p.wage||0),0)+(n.manager?.wage||0))/Math.max(1,seasonWeeks)).toFixed(2);
 n.budget=Math.max(0,+(n.budget-weeklyPayroll).toFixed(2));n.finance.wageExpense+=weeklyPayroll;n.finance.lastNet=+(matchRevenue+sponsorWeek-weeklyPayroll).toFixed(2);
 n.squad=n.squad.map(p=>{let rating=p.rating;const developmentPosition=n.training==='Hücum'?['ST','LW','RW','AM','CM'].includes(p.pos):n.training==='Savunma'?['GK','CB','DM'].includes(p.pos):n.training==='Dengeli'?p.age<25:false;if(n.week%4===0&&developmentPosition&&p.age<29)rating=Math.min(p.potential,rating+1);if(n.week%8===0&&p.age>=32)rating=Math.max(45,rating-1);const subbedOff=matchSubstitutions.some(sub=>sub.out===p.id),cameOn=matchSubstitutions.some(sub=>sub.in===p.id),played=n.lineup.includes(p.id)&&!cameOn,fatigue=played?-7:subbedOff?-4:cameOn?-5:5,trainingRecovery=n.training==='Kondisyon'?7:0,pressFatigue=n.pressing==='Yüksek'?3:0,tempoFatigue=n.tempo==='Hızlı'?2:0,fitness=Math.max(40,Math.min(100,(p.fitness??100)+fatigue+trainingRecovery-pressFatigue-tempoFatigue));return {...p,rating,fitness,value:valueOf({...p,rating}),age:p.age+(n.week===seasonWeeks?1:0)};});
 n.academy=(n.academy||[]).map(p=>{const attack=['ST','LW','RW','AM','CM'].includes(p.pos),defence=['GK','CB','DM'].includes(p.pos),develop=n.training==='Hücum'?attack:n.training==='Savunma'?defence:n.training==='Dengeli'&&n.week%8===0;if(develop&&p.rating<p.potential)p={...p,rating:Math.min(p.potential,p.rating+1),value:Math.max(0.4,+((Math.min(p.potential,p.rating+1)**2)/1800).toFixed(1))};return p;});
 n.substitutions=[];
 n.seed=(n.seed*48271)%2147483647;n.week++;
 if(n.week>seasonWeeks){
  const finalLeague=n.leagues.find(l=>l.name===n.club.league),sorted=sortedTable(finalLeague.table);const mvp=[...n.squad].filter(p=>(p.stats?.apps||0)>=8).sort((a,b)=>(b.stats?.avgRating||0)-(a.stats?.avgRating||0))[0],scorer=[...n.squad].sort((a,b)=>(b.stats?.goals||0)-(a.stats?.goals||0))[0],assister=[...n.squad].sort((a,b)=>(b.stats?.assists||0)-(a.stats?.assists||0))[0];n.awards=n.awards||[];n.awards.unshift({season:n.season,mvp:mvp?.name||'Belirlenemedi',mvpRating:mvp?.stats?.avgRating||0,topScorer:scorer?.name||'Belirlenemedi',goals:scorer?.stats?.goals||0,topAssister:assister?.name||'Belirlenemedi',assists:assister?.stats?.assists||0,champion:sorted[0]?.name||'—'});n.awards=n.awards.slice(0,10);n.cups.league=sorted[0]?.id===n.club.id;n.cups.super=n.cups.league;n.season++;n.week=1;n.management.sponsor=null;n.management.sponsorIncome=0;n.europe=buildEuropeanState(n.club,n.leagues);n.domesticCup=buildDomesticCup(n.club,n.leagues);
  n.squad=n.squad.map(p=>({...p,contractYears:Math.max(0,(p.contractYears??2)-1)})).filter(p=>p.contractYears>0&&!p.loaned);n.loanedOut=(n.loanedOut||[]).map(p=>({...p,contractYears:Math.max(0,(p.contractYears??2)-1)}));const returnedLoans=n.loanedOut.filter(p=>p.loanReturnSeason<=n.season&&p.contractYears>0);n.squad.push(...returnedLoans.map(({loanReturnSeason,...p})=>({...p,fitness:Math.max(70,p.fitness||100),loaned:false})));n.loanedOut=n.loanedOut.filter(p=>p.loanReturnSeason>n.season&&p.contractYears>0);if(returnedLoans.length)n.message+=' '+returnedLoans.map(p=>p.name).join(', ')+' kiralık sözleşmesinden dönerek takıma katıldı.';if(n.manager)n.manager.contractYears=Math.max(0,(n.manager.contractYears||1)-1);if(n.manager&&n.manager.contractYears===0)n.manager={id:'manager_default',name:'Kulüp teknik direktörü',rating:Math.max(60,n.club.rating-4),wage:0.1,contractYears:1};
  n.transferHistory=(n.transferHistory||[]).slice(0,30);
  const retainedIds=new Set(n.squad.map(p=>p.id));n.lineup=n.lineup.filter(pid=>retainedIds.has(pid));for(const p of n.squad){if(n.lineup.length>=11)break;if(!n.lineup.includes(p.id)&&(p.injuryMatches||0)===0&&(p.suspensionMatches||0)===0)n.lineup.push(p.id);}if(!retainedIds.has(n.captain))n.captain=n.lineup[0]||null;
  n.leagues=n.leagues.map(l=>({...l,table:l.table.map(t=>({...t,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}))}));n.fixtures=buildFixtures(n.leagues);n.academy=academyFor(n.club.id,n.season,n.club.rating);n.market=marketFor(n.season,n.squad);
  n.message='Sezon tamamlandı! '+(n.cups.league?'ŞAMPİYON OLDUN! Süper Kupa hakkı kazandın.':'Yeni sezon başlıyor.');
 }
 return n;
}
export function isGameOver(){return{over:false};}
export function viewFor(s,id,importedSquads = []){if(s.owner!==id)return{club:null,squad:[],budget:0,market:[],message:'Kariyer özel.'};const current=(s.gameDataVersion||0)<12?applyAction(s,id,{type:'tab',tab:s.tab||'home'},importedSquads):s;return Array.isArray(current.availableClubs)&&current.availableClubs.length?current:{...current,availableClubs:selectableClubs(importedSquads).map(({id,name,league,country,rating,budget,squadStatus})=>({id,name,league,country,rating,budget,squadStatus}))};}

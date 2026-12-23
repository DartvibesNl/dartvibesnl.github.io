// Build a searchable coach rulebook from the app's own current menu catalog.
// Supplemental entries are restricted to actual routes and verified engine differences.
const GROUPS=['Wedstrijden','Finishing','Dubbels','Scoring','Groepsspellen','Competitie','Tools','Uitdagingen'];
const PURPOSE={Wedstrijden:'wedstrijdroutine en keuzes onder wedstrijddruk',Finishing:'checkoutroutes en de laatste dubbel',Dubbels:'trefzekerheid op dubbels en herhaalbaarheid',Scoring:'scoring, doelgericht gooien en groepering',Groepsspellen:'afwisseling, tactiek en spelen met anderen',Competitie:'wedstrijdritme en toernooiformat',Tools:'spel begrijpen en resultaten analyseren',Uitdagingen:'variatie en specifieke doelen'};
const extra={
 x01:{title:'X01',rules:'Start op 301, 501, 701 of een eigen score van 2–1001. Kies solo, bot of vriend, eventueel koppels en handicap. Maximaal drie pijlen per beurt, precies nul. Straight/Double In en Double/Master/Straight Out, legs en sets zijn instelbaar. Bij double-out moet de laatste pijl een dubbel of bull zijn.',aliases:['x01 wedstrijd','x 01']},
 '501':{title:'501',rules:'501 afbouwen tot nul; standaard straight-in, double-out. Kies een tegenstander in X01. Bij een bust vervalt de score van die beurt.',aliases:['501 vs dartbot','501 darten']},
 '301':{title:'301',rules:'301 afbouwen tot nul; standaard dubbel uit. De X01-instellingen kunnen worden aangepast.',aliases:['301 vs dartbot']},
 solo:{title:'501 Solo',aliases:['solo 501']},pvp:{title:'Lokaal X01 / koppels',aliases:['koppels','speler tegen speler','pvp','lokaal spelen']},
 doublein:{title:'Double In',aliases:['201 double in']},masterout:{title:'Master Out',aliases:['301 master out']},handicap:{title:'Handicap Mode',aliases:['handicap']},
 clock22:{title:'Around the Clock',rules:'Raak de nummers in oplopende volgorde. Kies begin en eindnummer, singles, dubbels, triples of alle vakken en eventueel bull. Solo, lokaal of bot. Wie alle afgesproken vakken het eerst afwerkt, wint de wedstrijdvariant.',aliases:['rond de klok','around the clock vs dartbot','around the world','klok']},
 cricket22:{title:'Cricket / Tactics',rules:'Kies Cricket (15–20 en bull), Tactics (10–20 en bull) of een eigen nummerbereik. Een nummer gaat dicht bij drie marks; S/D/T = 1/2/3 en 25/bull = 1/2. Extra marks leveren punten op zolang de ander niet dicht is. Alles sluiten én niet achterstaan om te winnen.',aliases:['cricket en tactics','custom cricket']},
 cricket:{title:'Cricket',aliases:['cricket 15 20']},tactics:{title:'Tactics',aliases:['taktics','tactics 10 20']},
 score:{title:'Scoring Training',aliases:['scoring practice','30 darts','scoretraining','scoring training']},
 '99':{title:'99 Darts',rules:'Gooi 33 beurten op 20; de korte variant telt 15 beurten (45 darts). Kies beurtscore, treffers (0–3) of ringpunten (S=1, D=2, T=3). Vergelijk records alleen bij dezelfde instelling.',aliases:['99 pijlen','45 darts','45 pijlen']},
 bob:{title:'Bob’s 27',rules:'Start met 27 punten; drie darts per doel van D1 t/m D20 en bull. Elke treffer voegt de dubbelwaarde toe, drie missers kosten één keer die waarde (bij bull 50). Standaard eindigt een run onder nul; oefenvariant kan daaronder doorgaan. Omgekeerde volgorde is mogelijk.',aliases:['bobs 27','bob s 27','bob 27','bobs27']},
 '121':{title:'121 Challenge',rules:'Finish het ingestelde doel (standaard 121) binnen de gekozen dartlimiet met double-out. Na een geslaagde of mislukte ronde verandert het doel volgens ingestelde stappen en safehouse/ondergrens. Vergelijk hoogste geslaagde finish en bereikte ronde.',aliases:['121 training','121 challenge','121 spel']},
 '170':{title:'Big Fish 170',aliases:['big fish','bigfish','170 challenge']},
 ladder:{rules:'Start op de gekozen haalbare finish (standaard 41). Per poging drie pijlen; alleen bij een geslaagde checkout ga je omhoog, naar een volgende haalbare finish. Sprint/even/volledige ladder hebben verschillende stap- en einddoelen.',aliases:['checkout ladder']},
 pressure:{rules:'Tien checkoutpogingen van maximaal drie darts. Bij succes stijgt het volgende restdoel met 10, bij missen daalt het met 5 (binnen de limieten; onhaalbare doelen worden overgeslagen). De score telt geslaagde finishes.',aliases:['pressure training','finish onder druk']},
 fish:{aliases:['170 race','big fish race']},random:{aliases:['random checkout','willekeurige checkout','checkout battle']},daily:{aliases:['daguitdaging','dagelijkse challenge']},
 iq:{aliases:['checkout iq','checkout quiz']},setup:{aliases:['setup trainer','setup training']},
 road122:{title:'Road to 10',category:'Scoring',rules:'Kies één nummer, een puntendoel van 10–1000 en of je onder nul mag komen. Single +1, dubbel +2, triple +3, mis −1. Stop bij het doel en vergelijk benodigde pijlen onder dezelfde instellingen.',aliases:['roadto10','road to ten']},
 decathlon86:{title:'DartVibes Tienkamp',category:'Groepsspellen',rules:'Eén tot acht spelers doen tien gelijke opdrachten: scoring, Shanghai, JDC-sprint, 121, bull, dubbels, Big Fish, Around the Clock, triples en finish onder druk. Maximaal 100 punten per onderdeel; totaal bepaalt de uitslag.',aliases:['tienkamp','decathlon','dartvibes decathlon']},
 cold83:{title:'Koude start',category:'Dubbels',rules:'Kies 60+ of een checkoutopdracht, met drie pijlen per ronde. Kies pauzes van 30 seconden, 1, 2 of 5 minuten. Registreer gehaald/gemist; vergelijk resultaten per gekozen opdracht en pauze.',aliases:['cold start']},
 map83:{title:'Dubbelkaart',category:'Dubbels',rules:'Bekijk bekende treffers en pogingen per dubbel; grijs betekent geen data. Train één gekozen dubbel of de drie laagst gemeten dubbels. Registreer treffers; drukoptie is beschikbaar. Weinig pogingen geven geen betrouwbare ranglijst.',aliases:['double map','doubles map','dubbel kaart']},
 scenario63:{title:'Scenario Mode',category:'Uitdagingen',rules:'Kies een vooraf ingestelde wedstrijdsituatie: Comeback (2–6 achter), Decider (4–4), Big Fish Shootout (170) of Double Pressure (40). Speel de resterende X01-legs tegen de bot; vooraf ingevulde legs tellen niet mee als jouw prestaties.',aliases:['scenario','the comeback','come back','decider','big fish shootout','double pressure']},
 botleague63:{title:'Bot League',category:'Competitie',rules:'Kies de instellingen en deelnemers in de competitie. De app genereert een competitie met bots en houdt uitslagen en de ranglijst bij. Dit is een virtuele competitie, geen echte PDC-ranking.',aliases:['botcompetitie','bot league']},
 academy63:{title:'Darts Academy',category:'Tools',rules:'Lessen en bestaande oefeningen op eigen tempo, met uitleg per vaardigheid. Geen wedstrijdscore of verplichte trainingsdagen.',aliases:['academy']},
 creator63:{title:'Mijn trainingen',category:'Tools',rules:'Maak een eigen checkout-, target- of scoringchallenge met instelbare regels. De precieze opdracht hangt af van je opgeslagen instellingen.',aliases:['game creator','eigen training','custom training']},
 world87:{title:'WK spelen',category:'Competitie',rules:'Een gesimuleerd WK met 128 spelers, zeven knock-outrondes en 501 double-out. Kies verkorte of volledige wedstrijdformaten. Win elke ronde om door te gaan; bij verlies eindigt het toernooi. Hervatten en bracket beschikbaar.',aliases:['wk','wk darts','wereldkampioenschap','world championship','world championship mode']},
 online87:{title:'Online 1 tegen 1 (bèta)',category:'Wedstrijden',rules:'X01 met een bekende medespeler via de bestaande privéverbinding. Startscore 301, 501 of 701, legs en sets instelbaar. Beide spelers moeten hun score invoeren; deel een eventuele speellink uitsluitend privé met een bekende. De verbinding kan wegvallen.',aliases:['online spelen','online 1 tegen 1','online x01']},
 ghost:{rules:'Speel tegen een eerder geregistreerde volledige 501-leg van je eigen profiel. De ghost gebruikt opgeslagen scores, geen nieuw voorspelde vorm. Zonder opgeslagen 501-leg is deze modus niet beschikbaar.',aliases:['ghost mode','ghost']},
 survival:{aliases:['knockout survival','survival','overleven']},
 league:{title:'Premier League in carrière',rules:'De huidige tegel opent de carrièrekalender. Speel de beschikbare evenementen volgens hun eigen toegangsregels en wedstrijdformaten; de oude losse ligasimulatie is niet de standaardroute.',aliases:['premier league','premier league darts']},
 career:{title:'Carrièremodus',aliases:['carriere','career mode','road to glory']},
 tournament:{title:'Lokaal toernooi',aliases:['eigen toernooi','round robin','knock out toernooi','toernooi maken']},
 chase180:{rules:'Registreer 3-dart scores; stop bij de eerste 180, of na 50 beurten. Een lagere beurtentelling is beter bij een geslaagde run.',aliases:['180 chase','chase 180']},
 bingo60:{rules:'Scoor exact 45, 60, 81, 100 en 140, in maximaal 30 beurten. Een score telt maar één keer op de kaart. Alle vijf afvinken is het doel.',aliases:['score bingo','scoring bingo']},
 ton60:{aliases:['100+ challenge','100 plus challenge','ton challenge']},
 consistent60:{rules:'Gooi vijf beurten; score is het verschil tussen je hoogste en laagste beurt. Een lagere spreiding is het doel, niet per se een hoger gemiddelde.',aliases:['consistency challenge','consistentie challenge']},
 double60:{rules:'Kies een dubbel. Registreer iedere pijl raak of mis, twintig pijlen in totaal. Je langste ononderbroken reeks treffers is de score.',aliases:['double or nothing','double streak','streak dubbels']},
 boss60:{rules:'Doorloop scoredoelen 60, 80, 100, 120 en 140. Alleen bij het halen van het huidige doel ga je door. Vijf doelen halen binnen tien beurten is winst.',aliases:['boss battle']},
 ladder60:{rules:'Finish 40, 64, 81, 100 en 121 op volgorde. Twee pogingen per niveau; één succes is genoeg om door te gaan. De reeks stopt als je beide pogingen mist of alle niveaus haalt.',aliases:['pressure ladder']},
 mystery8:{aliases:['mystery checkout','mystery finish']},king8:{aliases:['king of the board','king of board']},elimination8:{aliases:['elimination','elimination 501']},random8:{aliases:['randomiser','randomizer']},bingo8:{aliases:['bingo mix','dartbingo']},shoot8:{rules:'Twee spelers gooien ieder één pijl op een wisselende dubbel. Na minimaal vijf rondes wint de hoogste trefferscore zodra er geen gelijkstand is; bij gelijkstand volgen extra rondes.',aliases:['penalty shootout','penalty']},lives8:{aliases:['last man standing']},
 doubleduel:{aliases:['dubbel duel','double duel']},one:{rules:'Beide spelers krijgen één dart op dezelfde wisselende dubbel. Alleen als de één raakt en de ander mist, verdient de raakgooiende speler een punt. Eerste met drie punten wint.',aliases:['een pijl voor de winst','one dart']},pressure40:{rules:'Finish 40 in achtereenvolgens 6, 5, 4, 3, 2 en 1 pijl. Een gemiste ronde stopt de challenge; aantal geslaagde rondes bepaalt resultaat.',aliases:['dubbels onder druk','40 challenge']},
 golf:{rules:'Negen holes, elk met een vast doelvak. Raak met de eerste, tweede of derde pijl voor 1, 2 of 3 slagen; drie missers kosten 4. Laagste totaal wint.',aliases:['dart golf','darts golf']},claim:{rules:'Vijf rondes per speler. Twee treffers op een vrij vak claimen het, drie treffers veroveren het ook als iemand anders het bezit. Wie aan het einde de meeste vakken bezit wint.',aliases:['pak m af','claim','territory']},draft:{rules:'Kies drie verschillende dubbels. Vijf rondes met reststanden 48, 52, 60, 64 en 80. Een geslaagde finish op een nog ongebruikte gekozen dubbel levert een punt op; die dubbel kan je daarna niet opnieuw scoren. Meeste punten wint.',aliases:['checkout draft']},
 halfeit:{aliases:['halve it','halve-it','halfit']},target22:{aliases:['target practice','doelvaktraining','target training']},jdc:{aliases:['jdc challenge','jdc training']},hundred:{aliases:['100 darts at 20','100 pijlen op 20','100 darts']},trouble:{aliases:['double trouble']},
 calc:{aliases:['checkout calculator','finish calculator','checkoutcalculator']},coach:{aliases:['trainingscoach','training planner','trainingsplanner']},data:{aliases:['back up','backup']},replay:{aliases:['replay','herhaling']},heat:{aliases:['heatmap']}
};
const skipped=new Set(['perfect60','clock','clockbot','goal','world']);
const groupFor=(id,group)=>extra[id]?.category||GROUPS[group]||'Groepsspellen';
const sanitize=t=>String(t??'').trim();
function row(id,title,rules,category){const e=extra[id]??{};return {id,title:e.title||title,rules:e.rules||rules,category:e.category||category,focus:PURPOSE[e.category||category],aliases:[...(e.aliases??[]),title].filter(Boolean)};}
export function buildCoachCatalog(library,clubs,families){
 const map=new Map();
 for(const [id,title,group,rules] of library??[]){if(!skipped.has(id))map.set(id,row(id,title,rules,groupFor(id,group)));}
 for(const [id,title,rules] of clubs??[])map.set(id,row(id,title,rules,groupFor(id,4)));
 // Standalone routes maintained outside the legacy library.
 for(const id of ['road122','decathlon86','cold83','map83','scenario63','botleague63','academy63','creator63','world87','online87'])map.set(id,row(id,extra[id].title,extra[id].rules,extra[id].category));
 const missing=[...new Set((families??[]).flatMap(f=>f[5]||[]))].filter(id=>!map.has(id));
 if(missing.length)throw Error('Spelregelcatalogus mist: '+missing.join(', '));
 return [...map.values()].filter(r=>sanitize(r.title)&&sanitize(r.rules)).sort((a,b)=>a.title.localeCompare(b.title,'nl'));
}
const norm=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+ ]/g,' ').replace(/\s+/g,' ').trim();
const contains=(text,part)=>(' '+text+' ').includes(' '+part+' ');
export function searchCoachGames(catalog,query='',category=''){
 const t=norm(query);return (catalog??[]).filter(g=>(!category||g.category===category)&&(!t||norm([g.title,...g.aliases,g.category,g.rules].join(' ')).includes(t)));
}
function matched(catalog,t){
 const matches=[];
 for(const g of catalog){const names=[g.title,...g.aliases].map(norm).filter(Boolean);let longest=0;for(const name of names)if(contains(t,name))longest=Math.max(longest,name.length);if(longest)matches.push({g,longest});}
 return matches.sort((a,b)=>b.longest-a.longest||a.g.title.localeCompare(b.g.title,'nl'));
}
const recommendation={doubles:['bob','map83','double60'],scoring:['road122','99','ton60'],finishing:['121','setup','ladder'],variation:['consistent60','cold83','decathlon86'],groups:['decathlon86','cricket22','bingo8']};
export function coachGameAnswer(raw,catalog){
 if(!Array.isArray(catalog)||!catalog.length)return null;
 const t=norm(raw);const question=/\b(wat|hoe|welk|welke|waarom|regels|betekent|uitleg|verschil|what|how)\b/.test(t);
 const guide=/\b(regels|spelregel|spelregels|hoe speel|hoe werkt|hoe win|hoe scoor|wat is|wat zijn|wat moet|hoeveel rondes|hoeveel beurten|hoeveel darts|hoeveel pijlen|leg uit|uitleg|verschil)\b/.test(t);
 if(/\b(afstand|aftand|hoogte|oche|bullhoogte|diagonaal|gemiddelde|average|avg|percentage|hoogste finish|maximale score|bogey)\b/.test(t)&&!/\b(spelregels|hoe speel|hoe werkt)\b/.test(t))return null;
 // Keep actual checkout maths, personal questions and active tournament chat in their own engines.
 if(/\b(uitgooien|gooi.* uit|sta op|restscore|checkout route)\b/.test(t)&&/\b\d{1,4}\b/.test(t))return null;
 if(/\b(ik heb|mijn)\b/.test(t)&&/\b(toernooi|gemiddelde|problemen|missen|mis)\b/.test(t)&&!guide)return null;
 if(/\b(welke|welk|wat voor|raad|aanraden|beste spel|beste game)\b/.test(t)&&/\b(spel|spellen|game|games|spelmodus|training|oefening)\b/.test(t)){
  const goal=/\b(dubbel|dubbels|double)\b/.test(t)?'doubles':/\b(finishing|checkout|finish)\b/.test(t)?'finishing':/\b(scoring|score|triple|triples)\b/.test(t)?'scoring':/\b(variatie|consistentie|ritme|afwisseling)\b/.test(t)?'variation':/\b(vriend|vrienden|groep|gezellig|samen)\b/.test(t)?'groups':null;
  if(goal){const games=recommendation[goal].map(id=>catalog.find(g=>g.id===id)).filter(Boolean);return {text:'Deze bestaande spellen passen bij dat doel:\n'+games.map(g=>`• ${g.title}: ${g.rules}`).join('\n')+'\nKies er één passend bij je doel; vergelijk voortgang alleen onder dezelfde instellingen.',games:games.map(g=>g.id)};}
 }
 if(question&&/\b(alle spellen|alle games|alle spelmodi|welke spellen|welke games|speloverzicht|spelregelboek)\b/.test(t)&&!matched(catalog,t).length)return {text:`Ik ken ${catalog.length} huidige spelroutes en varianten. Open Spelregels & spelzoeker onder dit gesprek om ze per categorie te bekijken. Je kunt ook een specifieke spelnaam vragen.`,games:[]};
 const matches=matched(catalog,t);if(!matches.length)return null;
 const exact=matches.find(x=>[x.g.title,...x.g.aliases].some(a=>norm(a)===t));
 if(!guide&&!exact)return null;
 if(/\bverschil\b/.test(t)){
  const cricketPair=/\bcricket\b/.test(t)&&/\btactics\b/.test(t);const unique=cricketPair?['cricket','tactics'].map(id=>catalog.find(g=>g.id===id)).filter(Boolean):matches.filter(m=>m.longest>2).slice(0,2).map(m=>m.g);
  if(unique.length===2)return {text:unique.map(g=>`${g.title}: ${g.rules}`).join('\n\n'),games:unique.map(g=>g.id)};
 }
 const g=(exact||matches[0]).g;
 // A bare number is more likely a rest score than a request for game explanation.
 if(!guide&&/^\d+$/.test(t))return null;
 return {text:`${g.title} — zo werkt deze versie in DartVibesNL:\n${g.rules}\n\nDoel: ${g.focus||'de gekozen spelregels toepassen'}.`,game:g.id};
}

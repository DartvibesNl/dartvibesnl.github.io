// Local conversation extensions; no model, medical diagnosis or hidden score mutations.
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const body=/\b(?:arm|armen|elleboog|pols|schouder|hand|vinger(?:s)?|rug|nek)\b/;
const pain=/\b(?:pijn|blessure|geblesseerd|duizelig|zeer|steekt|gevoelig|stijf|tintelt|last van|last aan|doet zeer|doet pijn|verrekt|overbelast)\b/;
const fatigue=/\b(?:moe|vermoeid|uitgeput|geen energie|weinig energie)\b/;
export function wellbeingAnswer(chat,raw){
 const t=clean(raw),last=chat.messages.at(-1)?.text??'';
 const previous=/pauzeer met gooien|stop voor vandaag/i.test(last);
 const physical=body.test(t)&&pain.test(t)||/\b(?:pijn|blessure|geblesseerd|duizelig)\b/.test(t);
 const tired=fatigue.test(t)&&(/\b(?:ik|mijn|me|arm|gooien|training|trainen)\b/.test(t)||/^(?:heel |erg |echt )?(?:moe|vermoeid|uitgeput)[.!]?$/.test(t));
 const continuation=previous&&/\b(?:doorgaan|verder gooien|verder trainen|toch trainen|toch gooien|nog trainen|nog gooien|moet ik trainen|kan ik trainen|kan ik gooien|trainingsschema|trainingsplan|hoe lang|morgen|toernooi|gaat alweer|is weg|niet meer)\b/.test(t);
 if(!physical&&!tired&&!continuation)return null;
 return {topic:'general',stage:'none',game:null,text:physical||continuation?'Als je pijn of klachten hebt, pauzeer met gooien en stop voor vandaag. Forceer geen worpen, ook niet voor een toernooi. Bespreek de klachten met een vertrouwde volwassene; bij aanhoudende, erger wordende of zorgwekkende klachten is een zorgverlener de juiste persoon. Ik kan geen blessure vaststellen.':'Neem een pauze of stop voor vandaag. Je hoeft geen trainingsschema af te maken als je moe bent. Alleen als je je goed voelt, kun je later weer rustig oefenen.'};
}
const focusOf=t=>/\b(?:alles|allebei|beide|afwisseling|allround)\b/.test(t)?'balanced':/\b(?:dubbels?|tops|d16)\b/.test(t)&&/\b(?:finishing|finishes?|checkouts?|uitgooien)\b/.test(t)?'doublefinish':/\b(?:dubbels?|tops|d16)\b/.test(t)?'doubles':/\b(?:finishing|finishes?|checkouts?|uitgooien)\b/.test(t)?'finishing':/\b(?:scoring|scoren|triples?|t20|t19)\b/.test(t)?'scoring':/\b(?:consistentie|ritme|groepering)\b/.test(t)?'consistency':null;
const choices={
 balanced:['Road to 10 op 20/19','een paar vertrouwde dubbels en finishes',['road122','bob','121']],
 doublefinish:['dubbels op D20, D16 en D10','121: kies een geldige route en oefen de laatste dubbel',['bob','121']],
 doubles:['een selectie dubbels uit Bob’s 27','de dubbels die het lastigst gingen',['bob']],
 finishing:['korte finishes met twee of drie pijlen','121 Challenge, let op je resterende score',['121']],
 scoring:['Road to 10 op 20','Road to 10 op 19, vergelijk lage beurten',['road122']],
 consistency:['dezelfde target en rustige routine','vergelijk groepering op een tweede doelvak',['road122']]
};
const labels={balanced:'afwisseling',doublefinish:'dubbels en finishing',doubles:'dubbels',finishing:'finishing',scoring:'scoring',consistency:'consistentie'};
export function checkedSession(v){
 if(!v||!['time','focus','ready'].includes(v.phase)||!Object.hasOwn(choices,v.focus??'balanced'))return null;
 return {phase:v.phase,focus:v.focus??null,minutes:Number.isInteger(v.minutes)&&v.minutes>=1&&v.minutes<=45?v.minutes:null,week:!!v.week};
}
function timeOf(t,bare){
 if(/\bhalf (?:een )?uur\b/.test(t))return 30;
 if(/\b(?:een )?kwartier\b/.test(t))return 15;
 const m=t.match(/\b(\d{1,3})\s*(minuten|min|mins|uur)\b/)??(bare?t.match(/^(\d{1,3})[.!]?$/):null);
 return m?Math.max(1,Math.min(45,Number(m[1])*(m[2]==='uur'?60:1))):null;
}
export function sessionChoices(chat){
 const v=checkedSession(chat.session),last=chat.messages.at(-1)?.text??'';
 if(!v||!/trainingsschema|hoeveel tijd|welk onderdeel|kort trainingsblok/i.test(last))return null;
 return v.phase==='time'?['10 minuten','20 minuten','30 minuten']:v.phase==='focus'?['Scoring','Dubbels','Finishing','Dubbels en finishing','Alles']:['Korter','Scoring','Dubbels','Finishing'];
}
export function sessionAnswer(chat,raw){
 const t=clean(raw),old=checkedSession(chat.session),last=chat.messages.at(-1)?.text??'';
 const request=/\b(?:trainingsschema|traingschema|traingsschema|trainingschema|oefenschema|weekplan|trainingsroutine|training voor vandaag|schema voor (?:vandaag|morgen|deze week)|hoe lang (?:moet|kan|zal) ik trainen)\b/.test(t);
 const timed=/\b(?:maak|bedenk|stel|geef|plan)\b/.test(t)&&/\b(?:trainen|training|oefenen|oefensessie|trainingsplan)\b/.test(t)&&timeOf(t,false)!==null;
 const next=old&&/trainingsschema|hoeveel tijd|welk onderdeel|kort trainingsblok/i.test(last)&&(/^(?:\d{1,3}(?:\s*(?:min|minuten|uur))?|half uur|kwartier|korter|langer|alles|allebei|beide|geen idee|maakt niet uit|stopt?|laat maar)[.!]?$/.test(t)||focusOf(t)!==null&&t.length<70&&!/\b(?:wat|hoe|waarom|hoeveel|welke|waard|betekent|regel)\b/.test(t)||timeOf(t,false)!==null&&t.length<70);
 if(!request&&!timed&&!next)return null;
 // Preserve explicit saved-plan creation and existing tournament flows.
 if(/\b(?:toernooi|tournooi|kampioenschap|dna|spelerskaart|opslaan|mijn trainingsplan|adaptief)\b/.test(t))return null;
 if(/^(?:stop|laat maar)[.!]?$/.test(t))return {topic:'general',stage:'none',session:null,text:'Prima, we laten het schema even rusten. Je kunt later een andere dartsvraag stellen.'};
 let focus=focusOf(t)??(next?old.focus:null),minutes=timeOf(t,!!next&&old.phase==='time')??(next?old.minutes:null),week=/\b(?:week|weekplan|wekelijks)\b/.test(t)||!!(next&&old.week);
 if(t==='korter'&&minutes)minutes=Math.max(5,Math.round(minutes/2));
 if(t==='langer'&&minutes)minutes=Math.min(45,minutes+5);
 if(/^(?:geen idee|maakt niet uit)[.!]?$/.test(t)){if(old?.phase==='time')minutes=15;else focus='balanced';}
 const out=(phase,text,extra={})=>({topic:'general',stage:'followup',text,session:{phase,focus,minutes,week},...extra});
 if(/^(?:0|nul)(?:\s*(?:min|minuten|uur))?[.!]?$/.test(t))return {topic:'general',stage:'none',session:null,text:'Dan slaan we de training vandaag over. Je hoeft geen tijd in te halen.'};
 if(!minutes)return out('time','Ik maak een trainingsschema dat bij je past. Hoeveel tijd heb je ongeveer: 10, 20 of 30 minuten?');
 if(!focus)return out('focus','Voor '+minutes+' minuten: welk onderdeel wil je oefenen — scoring, dubbels of finishing? Consistentie en alles samen kan ook.');
 const [a,b,games]=choices[focus];
 if(minutes<5)return out('ready','Je hebt maar '+minutes+' minuten. Kies één vertrouwd doelvak ('+labels[focus]+') en gooi een korte, rustige beurt als je daar zin in hebt. Stop als je moe bent of pijn krijgt. Wil je later een langer trainingsschema?',{games});
 const warm=Math.max(1,Math.floor(minutes/5)),pause=Math.max(1,Math.floor(minutes/6)),note=1,work=minutes-warm-pause-note,first=Math.floor(work/2),second=work-first;
 return out('ready',(week?'Weekvoorstel: op een dag dat je wilt oefenen kies je dit korte blok. Op een andere dag kun je de twee onderdelen omwisselen, of een ontspannen wedstrijd spelen in plaats van trainen. Laat rustdagen vrij; je hoeft niets in te halen.\n':'')+'Kort trainingsblok ('+minutes+' min, '+labels[focus]+'):\n• '+warm+' min rustig opwarmen\n• '+first+' min '+a+'\n• '+pause+' min pauze\n• '+second+' min '+b+'\n• '+note+' min noteren wat goed en lastig ging.\nDit is een flexibel trainingsschema, geen verplichting. Stop als je moe bent of pijn krijgt. Wil je het korter of een ander onderdeel oefenen?',{games});
}
const tips=[
 [/\b(?:oefenen zonder score|trainen zonder score|zonder op score te letten)\b/,'Probeer op één doelvak te mikken zonder het gemiddelde bij te houden. Noteer eventueel alleen of je links, rechts, boven of onder landt. Dat helpt je om het doel te beoordelen zonder druk van een score.','road122'],
 [/\b(?:bot|dartbot)\b.*\b(?:te sterk|te makkelijk|moeilijkheid|welk niveau)\b|\b(?:te sterk|te makkelijk|welk niveau)\b.*\b(?:bot|dartbot)\b/,'Kies een bot die ongeveer op je gebruikelijke 501-niveau speelt. Als je vaak kansloos verliest of steeds ruim wint, pas het niveau dan een stap aan. Het resultaat is een oefening, geen oordeel over je eigen niveau.','x01'],
 [/\b(?:dubbel overhouden|lievelingsdubbel|favoriete finish)\b/,'Een vertrouwde dubbel kan handig zijn als meerdere geldige routes mogelijk zijn. Kijk eerst welke reststanden haalbaar zijn met je resterende darts; kies niet blind één dubbel. Gebruik de checkoutcalculator om een route te controleren.','calc'],
 [/\b(?:na een 180|na mijn 180|na een hoge score|na hoge scores)\b.*\b(?:slecht|mis|laag|druk|26)\b/,'Na een hoge beurt hoef je niets te bewijzen met de volgende drie pijlen. Richt je opnieuw op hetzelfde rustige ritme en een passend doelvak. Vergelijk je lage beurten over meerdere legs, niet alleen na een 180.','consistent60'],

 [/\b(?:derde pijl|laatste pijl)\b.*\b(?:mis|slecht|afwijkt|raakt|laag|hoog)\b|\b(?:mis|slecht)\b.*\b(?:derde pijl|laatste pijl)\b/,'Wanneer vooral de derde pijl afwijkt, vergelijk dan de eerste, tweede en derde pijl afzonderlijk. Mikt die derde pijl op hetzelfde vak, of zit een eerdere dart in de weg? Verander niet meteen je materiaal.','road122'],
 [/\b(?:vast op|blijft hangen op|steeds op)\s+(?:d1|dubbel 1)\b/,'Bij double-out kun je vastlopen op D1. Oefen D1 rustig, maar kijk ook naar eerdere setupkeuzes die je op een vertrouwde dubbel kunnen brengen.','121'],
 [/\b(?:wedstrijdspanning|wedstrijd zenuwen|zenuwen voor|stress voor|bang om te missen)\b/,'Kies vóór je beurt één vertrouwd doel en neem rustig de tijd voor je routine. Je hoeft niet iedere pijl te beoordelen. Wil je vooral wedstrijdspanning of je eerste beurten bespreken?','x01'],
 [/\b(?:bord draaien|dartbord draaien|bord slijtage|slijtage bord)\b/,'Bij een draaibaar sisalbord kun je de slijtage verdelen door het bord volgens de handleiding te draaien en de nummerring opnieuw uit te lijnen met 20 bovenaan. Controleer daarna de opstelling.',null],
 [/\b(?:switch naar 19|switchen naar 19|wisselen naar 19|t20 geblokkeerd|20 geblokkeerd)\b/,'Als een eerdere dart het zicht op T20 blokkeert, kan T19 een logische andere optie zijn als de restscore het toelaat. Kies op basis van zicht, vertrouwen en reststand; T19 is 57 punten.',null],
 [/\b(?:darts etiquette|dart etiquette|tegenstander gooien|afleiden tegenstander)\b/,'Laat de andere speler rustig zijn beurt afmaken, blijf achter de werplijn wanneer die gooit en wacht tot de score is vastgesteld voordat pijlen worden verwijderd. Volg de afspraken van de wedstrijd.',null],
 [/\b(?:grote scores maar|180 maar|veel triples maar)\b.*\b(?:gemiddelde|laag|slecht|verlies)\b/,'Hoge beurten vertellen maar een deel van het verhaal. Vergelijk ook je lage beurten, first 9 en geregistreerde dubbelpogingen. Welke fase kost je meestal de meeste pijlen?','road122']
];
export function practicalAnswer(raw){
 const t=clean(raw);for(const [re,text,game] of tips)if(re.test(t))return {topic:'general',stage:'followup',text,game};
 return null;
}

// Local, voluntary self-report context. Never writes score history or turns an estimate into performance data.
import {sessionAnswer} from './coach-session152.js';
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const num=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max?v:null;
const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:null;
const fmt=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:2});
const labels={doubles:'dubbels',scoring:'scoring',finishing:'finishing',consistency:'consistentie',balanced:'afwisseling',doublefinish:'dubbels en finishing'};
const games={doubles:'bob',scoring:'road122',finishing:'121',consistency:'consistent60'};
const blank=()=>({phase:null,focus:null,average:null,normal:null,goalAverage:null,rate:null,hits:null,attempts:null,targets:[],usualMinutes:null,weeklySessions:null,experienceMonths:null,level:null,blockMinutes:null,review:null});
export function checkedPersonal(v){
 const p=blank();if(!v||typeof v!=='object')return p;
 p.phase=['focus','targets','time','frequency','goal','ready','review'].includes(v.phase)?v.phase:null;
 p.focus=Object.hasOwn(labels,v.focus)?v.focus:null;
 p.average=num(v.average,180);p.normal=num(v.normal,180);p.goalAverage=num(v.goalAverage,180);p.rate=num(v.rate,100);
 p.hits=integer(v.hits,10000);p.attempts=integer(v.attempts,10000);
 if(!p.attempts||p.hits!==null&&p.hits>p.attempts){p.attempts=null;p.hits=null;}
 p.targets=Array.isArray(v.targets)?[...new Set(v.targets.filter(n=>Number.isInteger(n)&&n>=1&&n<=20))].slice(0,20):[];
 p.usualMinutes=integer(v.usualMinutes,1440);p.weeklySessions=Number.isInteger(v.weeklySessions)&&v.weeklySessions>=1&&v.weeklySessions<=7?v.weeklySessions:null;p.experienceMonths=integer(v.experienceMonths,600);p.level=['recreational','club','tournament','league'].includes(v.level)?v.level:null;p.blockMinutes=integer(v.blockMinutes,45);
 p.review=['better','same','worse','unknown'].includes(v.review)?v.review:null;
 if(!p.focus&&p.phase!=='focus')p.phase=null;
 return p;
}
export function personalSummary(v){
 const p=checkedPersonal(v),parts=[];
 if(p.average!==null)parts.push('Zelfgemeld gemiddelde: '+fmt(p.average));
 if(p.normal!==null)parts.push('Normaal niveau: '+fmt(p.normal));
 if(p.goalAverage!==null)parts.push('Zelfgemiddeld doel: '+fmt(p.goalAverage));
 if(p.rate!==null)parts.push('Zelfgemeld dubbelpercentage: '+fmt(p.rate)+'%');
 if(p.focus)parts.push('Aandachtspunt: '+labels[p.focus]);
 if(p.targets.length)parts.push('Lastige dubbels: '+p.targets.map(n=>'D'+n).join(', '));
 if(p.usualMinutes!==null)parts.push('Zelfgemelde gebruikelijke duur: '+p.usualMinutes+' min');
 if(p.weeklySessions!==null)parts.push('Zelfgemeld: '+p.weeklySessions+' dartmomenten per week');
 if(p.experienceMonths!==null)parts.push('Zelfgemelde ervaring: '+(p.experienceMonths<12?p.experienceMonths+' maanden':fmt(p.experienceMonths/12)+' jaar'));
 if(p.level)parts.push('Speelcontext: '+({recreational:'vooral recreatief/thuis',club:'bij een club/vereniging',tournament:'toernooien',league:'competitie'}[p.level]));
 return parts;
}
const isUnknown=t=>/^(?:ik weet (?:het )?niet|weet ik niet|weet niet|geen idee|kweenie|maakt niet uit|onbekend|wisselt)[.!?]?$/.test(t);
const all=t=>/^(?:eigenlijk |vooral |bijna |gewoon )?(?:alles|alle|allemaal|allebei|alle dubbels|overal|geen specifieke dubbel)[.!?]?$/.test(t);
function duration(t,bare=false){
 if(/\b(?:geen tijd|helemaal niet|niet vandaag)\b/.test(t))return 0;
 if(/\banderhalf uur\b/.test(t))return 90;
 if(/\b(?:een )?half uur\b/.test(t))return 30;
 if(/\b(?:een )?kwartier\b/.test(t))return 15;
 const multi=t.match(/\b(\d{1,2})\s*(?:sessies?|keer)\s*(?:van|per keer|x)\s*(\d{1,3})\s*(min(?:uten)?|uur)\b/);
 if(multi)return integer(Number(multi[1])*Number(multi[2])*(multi[3]==='uur'?60:1),1440);
 const range=t.match(/\b(\d{1,3})\s*(?:tot|-)\s*(\d{1,3})\s*(min(?:uten)?|uur)\b/);
 if(range)return integer(Math.min(Number(range[1]),Number(range[2]))*(range[3]==='uur'?60:1),1440);
 const words=t.match(/\b(een|twee|drie|vier)\s+uur\b/);
 if(words)return ({een:1,twee:2,drie:3,vier:4})[words[1]]*60;
 const m=t.match(/(?:^|\b)(\d{1,3}(?:[.,]\d{1,2})?)\s*(uur|min(?:uten)?|mins)\b/)??(bare?t.match(/^(\d{1,3})[.!]?$/):null);
 return m?integer(Math.round(Number(m[1].replace(',','.'))*(m[2]==='uur'?60:1)),1440):/^(?:nul|0)[.!]?$/.test(t)?0:null;
}
function targetList(t){
 const found=[...t.matchAll(/\b(?:d\s*|dubbel\s+)(20|1[0-9]|[1-9])\b/g)].map(m=>Number(m[1]));
 if(/\btops\b/.test(t))found.push(20);
 if(/^(?:vooral\s+)?(?:\d{1,2})(?:\s*[,/&-]\s*\d{1,2}|\s+en\s+\d{1,2})*[.!]?$/.test(t))found.push(...t.match(/\d+/g).map(Number));
 return [...new Set(found.filter(n=>n>=1&&n<=20))];
}
const askTime=p=>p.usualMinutes!==null?'Je vertelde eerder dat je meestal '+p.usualMinutes+' minuten dart op een dag. Hoe lang dart je tegenwoordig gemiddeld op een dag?':'Hoe lang dart je gemiddeld op een dag? Je mag ook zeggen dat het wisselt of dat je het niet weet.';
const output=(p,text,extra={})=>({topic:p.focus==='balanced'||p.focus==='doublefinish'?'general':p.focus??'general',stage:'followup',text,personal:p,...extra});

function weeklyCount(t,bare=false){
 if(/\b(?:dagelijks|elke dag|iedere dag|zeven dagen per week)\b/.test(t))return 7;
 if(/\bom de dag\b/.test(t))return 3;
 if(/\b(?:paar keer|een paar keer) per week\b/.test(t))return 2;
 const words={een:1,eenmaal:1,twee:2,drie:3,vier:4,vijf:5,zes:6,zeven:7};
 const re=/\b(1|2|3|4|5|6|7|een|eenmaal|twee|drie|vier|vijf|zes|zeven)\s*(?:x|keer|dagen?|sessies?)\s*(?:per|in de)\s*week\b/;
 const m=t.match(re);
 if(m)return Number(m[1])||words[m[1]]||null;
 const alt=t.match(/\b(?:per|in de)\s*week\s*(1|2|3|4|5|6|7)\b/);
 if(alt)return Number(alt[1]);
 return bare&&/^[1-7][.!]?$/.test(t)?Number(t.match(/\d/)[0]):null;
}
function experienceMonths(t){
 const m=t.match(/\b(?:ik dart|ik speel|ik gooi|ik doe aan darts?)\s*(?:nu )?al\s*(\d{1,2}(?:[.,]\d+)?)\s*(jaar|jaren|maanden|maand)\b/);
 if(!m)return null;
 const n=Number(m[1].replace(',','.'))*(m[2].startsWith('jaar')?12:1);
 return Number.isFinite(n)&&n>=0&&n<=600?Math.round(n):null;
}
function playingLevel(t){
 if(/\b(?:competitie|league|competitief)\b/.test(t))return 'league';
 if(/\b(?:toernooien?|toernooi|wedstrijdcircuit)\b/.test(t))return 'tournament';
 if(/\b(?:club|vereniging|teamtraining)\b/.test(t))return 'club';
 if(/\b(?:vooral thuis|recreatief|voor de lol|gewoon thuis)\b/.test(t))return 'recreational';
 return null;
}
function statedGoal(t){
 const m=t.match(/\b(?:ik wil(?: graag)? naar|wil naar|doel(?:gemiddelde)?(?: is| van)?|streven naar|richting)\s*(\d{2,3}(?:[.,]\d{1,2})?)\b/);
 if(!m)return null;
 const n=Number(m[1].replace(',','.'));
 return Number.isFinite(n)&&n>=10&&n<=180?n:null;
}
function askFrequency(p){
 return p.weeklySessions!==null?'Je vertelde eerder dat je meestal '+p.weeklySessions+' keer per week dart. Hoe vaak wil je je gerichte oefenmomenten ongeveer plannen?':'Hoe vaak per week dart of train je meestal? Je mag een aantal noemen, “om de dag”, “dagelijks” of “het wisselt”.';
}
function planAfterFrequency(chat,p){
 if(p.average!==null&&p.goalAverage===null)return output({...p,phase:'goal'},'Je noemde een eigen gemiddelde van '+fmt(p.average)+'. Wil je naar een concreet gemiddelde toewerken, bijvoorbeeld 60, of wil je liever zonder cijferdoel trainen?');
 return plan(chat,p,p.usualMinutes);
}

function plan(chat,p,minutes,selectedBlock=null){
 const stated=minutes!==null;
 if(minutes===0)return output({...p,phase:'ready',usualMinutes:0,blockMinutes:0},'Dan is er geen training nodig. Een rustdag is prima. Ik onthoud je aandachtspunt voor wanneer je weer wilt oefenen.');
 const requested=Math.max(5,selectedBlock??minutes??15),block=Math.min(45,requested);
 const focus=p.focus??'balanced';
 const templates={
  doubles:[['bob','map83'],['bob','121'],['map83','bob'],['bob','map83']],
  doublefinish:[['bob','121'],['map83','121'],['bob','121'],['map83','bob']],
  scoring:[['road122','99'],['road122','consistent60'],['99','road122'],['road122','bob']],
  finishing:[['121','bob'],['121','road122'],['121','bob'],['121','consistent60']],
  consistency:[['consistent60','road122'],['road122','consistent60'],['consistent60','bob'],['road122','consistent60']],
  balanced:[['road122','bob'],['121','consistent60'],['bob','road122'],['121','road122']]
 };
 const names={bob:'Bob’s 27',map83:'Dubbelkaart',road122:'Road to 10',99:'99 Darts',121:'121 Challenge',consistent60:'Consistency Challenge'};
 const routines=templates[focus]??templates.balanced;
 const weekly=p.weeklySessions??2,planned=Math.min(4,Math.max(1,weekly));
 const warm=Math.max(2,Math.round(block*.15)),pause=block>=15?2:1,note=1;
 const work=Math.max(1,block-warm-pause-note),main=block<10?work:Math.max(1,Math.round(work*.6)),second=Math.max(0,work-main);
 const focusLabel=labels[focus]??'afwisseling';
 const info=personalSummary({...p,usualMinutes:null,weeklySessions:null,experienceMonths:null,level:null,goalAverage:null}).filter(x=>!x.startsWith('Aandachtspunt'));
 const evidence=info.length?'Wat jij zelf hebt verteld: '+info.join(' · ')+'. ':'';
 const avgText=p.average!==null?' Huidig zelfgemeld gemiddelde: '+fmt(p.average)+'.':'';
 const goalText=p.goalAverage!==null?' Doelgemiddelde dat je zelf noemde: '+fmt(p.goalAverage)+'. Dit is een richtpunt, geen voorspelling van wanneer je het haalt.':'';
 let text=(stated?'Je noemt '+minutes+' minuten op een gebruikelijke dag. ':'Je hoeft geen precieze dagelijkse tijd op te geven. ')+(requested>45?'We houden het gerichte blok op maximaal 45 minuten; langer is niet automatisch beter. ':'')+evidence+avgText+goalText+'\n';
 text+='\nPERSOONLIJK WEEKSHEMA · '+focusLabel.toUpperCase()+'\n';
 text+='We plannen '+planned+' gerichte oefenmoment'+(planned===1?'':'en')+' als startpunt. '+(weekly>4?'Je vertelde dat je '+weekly+' dagen per week dart. Dit schema gebruikt maximaal vier gerichte sessies; de overige dagen zijn voor rust of vrijblijvend gooien. ':p.weeklySessions===null?'Je frequentie wisselt of is onbekend; twee korte oefenmomenten zijn alleen een flexibel startidee. ':'Gebaseerd op jouw antwoord: '+weekly+' keer per week. ')+'\n';
 for(let i=0;i<planned;i++){
  const pair=routines[i%routines.length],primary=names[pair[0]],secondary=names[pair[1]];
  text+='\nSessie '+(i+1)+' · ongeveer '+block+' min: '+warm+' min rustig ingooien · '+main+' min '+primary;
  if(second>0)text+=' · '+pause+' min pauze · '+second+' min '+secondary;
  text+=' · '+note+' min noteren wat je merkte.';
 }
 text+='\n\nTussen gerichte sessies plan je rust. Je hoeft geen gemiste training in te halen. Vergelijk bij dezelfde oefening vooral je treffers en pogingen; een enkele goede of slechte beurt zegt weinig. Stop als je moe wordt of pijn krijgt. Na je volgende sessie kun je vertellen wat beter, gelijk of lastiger ging, dan passen we het schema aan.';
 if(block<10)text+='\nBij zo’n kort blok kies je één oefening; probeer niet alles tegelijk te doen.';
 const gameIds=[...new Set(routines.slice(0,planned).flat().filter(Boolean))];
 return output({...p,phase:'ready',usualMinutes:stated?minutes:p.usualMinutes,blockMinutes:block},text,{session:{phase:'ready',focus,minutes:block,week:true},games:gameIds});
}
export function personalChoices(chat){
 const p=checkedPersonal(chat.personal),last=chat.messages.at(-1)?.text??'';
 if(p.phase==='focus'&&/welk onderdeel/i.test(last))return ['Scoring','Dubbels','Finishing','Alles','Weet ik niet'];
 if(p.phase==='targets'&&/welke dubbels/i.test(last))return ['D16','D20','Alles','Weet ik niet'];
 if(p.phase==='time'&&/hoe lang dart je/i.test(last))return ['15 minuten','30 minuten','Een uur','Weet ik niet'];
 if(p.phase==='frequency'&&/hoe vaak per week/i.test(last))return ['1 keer per week','2 keer per week','3 keer per week','4 keer per week','Wisselt'];
 if(p.phase==='goal'&&/concreet gemiddelde/i.test(last))return ['60 gemiddeld','Geen doelgemiddelde','Weet ik niet'];
 if(p.phase==='ready'&&/vertel na je volgende training/i.test(last))return ['Ging beter','Nog hetzelfde','Ging slechter','Korter'];
 if(p.phase==='review'&&/wat merkte je/i.test(last))return ['Meer treffers','Minder missers','Geen idee','Ander trainingsschema'];
 return null;
}
export function personalTurn(chat,raw){
 const t=clean(raw),p=checkedPersonal(chat.personal);
 if(/^(?:wis|vergeet|verwijder) (?:mijn |het )?(?:zelfgemelde gegevens|coachprofiel)[.!]?$/.test(t))return output(blank(),'Je zelfgemelde trainingsgegevens zijn gewist. Je gespeelde scores en gewone coachvoorkeuren blijven bewaard.');
 if(/^(?:wis|vergeet|verwijder) (?:mijn |het )?(?:coachgeheugen|dartgeheugen|dartprofiel)[.!]?$/.test(t))return null; // existing preference manager + explicit clearing in capture
 if(/^(?:wat heb ik (?:je )?verteld|wat weet je over mijn training|toon mijn zelfgemelde gegevens|wat is mijn coachprofiel)[?! .]*$/.test(t))return output(p,personalSummary(p).length?'Dit heb je zelf doorgegeven: '+personalSummary(p).join(' · ')+'. Dit zijn geen gemeten scores.':'Je hebt nog geen zelfgemelde trainingsgegevens doorgegeven.');
 if(/^(?:nieuw onderwerp|ander onderwerp|stop hiermee|laat maar|opnieuw beginnen|even stoppen)[.!]?$/.test(t))return null;
 if(p.phase&&/^(?:waar waren we|ga verder|verder met mijn trainingsplan|verder met mijn trainingsschema|verder met vorige onderwerp)[?! .]*$/.test(t)){
  if(p.phase==='focus')return output(p,'We waren bezig met je persoonlijke trainingsplan. Welk onderdeel wil je verbeteren: scoring, dubbels, finishing of alles?');
  if(p.phase==='targets')return output(p,'Je vertelde dat dubbels lastig gaan. Welke dubbels zijn het lastigst, bijvoorbeeld D16, D20 of allemaal?');
  if(p.phase==='time')return output(p,askTime(p));
  if(p.phase==='frequency')return output(p,askFrequency(p));
  if(p.phase==='goal')return output(p,'We waren bezig met je doelgemiddelde. Noem een getal, bijvoorbeeld 60, of zeg dat je geen cijferdoel wilt.');
  if(p.phase==='review')return output(p,'We bespraken je terugblik. Wat merkte je vooral: meer treffers, minder missers, een rustiger ritme of weet je het nog niet?');
  if(p.phase==='ready')return plan(chat,p,p.usualMinutes,p.blockMinutes||null);
 }
 const explicit=/\b(?:persoonlijk(?:e)? trainingsplan|persoonlijk(?:e)? trainingsschema|coach intake|maak (?:een )?schema op basis van wat ik zeg|trainingsplan op basis van wat ik (?:zei|zeg|vertel))\b/.test(t);
 const daily=/\b(?:ik dart|dart ik|ik train|train ik|ik gooi|gooi ik|ik oefen|oefen ik|trainingsduur is)\b/.test(t)&&/\b(?:per dag|op een dag|elke dag|dagelijks|per keer|sessies)\b/.test(t);
 // Avoid stealing checkout, facts, equipment, tournament and real statistics questions.
 if(/\b(?:toernooi|tournooi|kampioenschap|checkout route|bereken|afstand|oche|gram|shafts?|flight|wat is mijn gemiddelde|hoeveel legs)\b/.test(t))return null;
 const last=chat.messages.at(-1)?.text??'';
 if(explicit){
  const k=/\b(dubbels?|dubels)\b/.test(t)?'doubles':/\b(finishing|finishes)\b/.test(t)?'finishing':/\b(scoring|scoren)\b/.test(t)?'scoring':p.focus;
  if(!k)return output({...p,phase:'focus'},'Ik kan een persoonlijk trainingsplan maken zonder wedstrijdstatistieken. Welk onderdeel wil je verbeteren: scoring, dubbels, finishing of alles?');
  const next={...p,focus:k,phase:'time'};
  return output(next,'Ik kan een persoonlijk trainingsplan maken met wat jij vertelt, zonder wedstrijdstatistieken. '+askTime(next));
 }
 if(p.phase==='focus'&&/welk onderdeel/i.test(last)){
  const k=all(t)||isUnknown(t)?'balanced':/^(?:vooral )?(?:dubbels?|dubels)[.!]?$/.test(t)?'doubles':/^(?:vooral )?(?:scoring|scoren)[.!]?$/.test(t)?'scoring':/^(?:vooral )?(?:finishing|finishes)[.!]?$/.test(t)?'finishing':/^(?:dubbels en finishing)[.!]?$/.test(t)?'doublefinish':/^(?:consistentie|ritme)[.!]?$/.test(t)?'consistency':null;
  if(k){const next={...p,focus:k,phase:k==='doubles'?'targets':'time'};if(k!=='doubles'&&p.usualMinutes!==null)return p.weeklySessions!==null?planAfterFrequency(chat,next):plan(chat,next,p.usualMinutes);return output(next,k==='doubles'?'Welke dubbels zijn het lastigst, bijvoorbeeld D16, D20 of allemaal?':askTime(next));}
 }
 if(p.phase==='targets'&&/welke dubbels/i.test(last)){
  const targets=targetList(t);
  if(targets.length||all(t)||isUnknown(t)){
   const next={...p,targets,phase:'time'};
   const lead=targets.length?'Dan nemen we '+targets.map(n=>'D'+n).join(' en ')+' als aandachtspunt. ':all(t)?'Dan is er geen enkele specifieke dubbel die je als probleem aanwijst. ':'Je hoeft de exacte dubbels niet te weten. ';
   if(next.usualMinutes!==null)return next.weeklySessions!==null?planAfterFrequency(chat,next):output({...next,phase:'frequency'},lead+askFrequency(next),{games:['bob','map83']});
   return output(next,lead+askTime(next),{games:['bob','map83']});
  }
 }
 if((p.phase==='time'&&/hoe lang dart je/i.test(last))||daily){
  const minutes=duration(t,p.phase==='time');
  if(minutes!==null||isUnknown(t)){
   if(!p.focus&&minutes!==0)return output({...p,phase:'focus',usualMinutes:minutes},'Je hebt je gebruikelijke darttijd verteld. Welk onderdeel wil je verbeteren: scoring, dubbels, finishing of alles?');
   const next={...p,focus:p.focus??'balanced',usualMinutes:minutes===null?p.usualMinutes:minutes,phase:'frequency'};
   if(minutes===0)return plan(chat,{...next,phase:'ready'},0);
   if(next.weeklySessions!==null)return planAfterFrequency(chat,next);
   return output(next,askFrequency(next));
  }
 }
 if(p.phase==='frequency'&&/hoe vaak per week/i.test(last)){
  const count=weeklyCount(t,true);
  if(count!==null||isUnknown(t)){
   const next={...p,weeklySessions:count,phase:'goal'};
   return planAfterFrequency(chat,next);
  }
 }
 if(p.phase==='goal'&&/concreet gemiddelde/i.test(last)){
  const numericTarget=t.match(/^(\d{2,3}(?:[.,]\d{1,2})?)(?:\s*(?:avg|average|gemiddeld))?[.! ]*$/);
  const target=statedGoal(t)??(/^(?:geen doel(?:gemiddelde)?|zonder cijferdoel|geen specifiek doel|weet ik niet|geen idee|maakt niet uit)[.! ]*$/.test(t)?null:numericTarget?Number(numericTarget[1].replace(',','.')):null);
  if(target!==null&&!(target>=10&&target<=180))return output(p,'Kies een doelgemiddelde tussen 10 en 180, of zeg “geen doelgemiddelde”.');
  if(target!==null||isUnknown(t)||/^(?:geen doel|zonder cijferdoel|geen specifiek doel|maakt niet uit)[.! ]*$/.test(t)){
   const next={...p,goalAverage:target,phase:'ready'};
   return plan(chat,next,p.usualMinutes);
  }
 }
 if(p.phase==='ready'&&p.blockMinutes>0&&/^(?:korter|maak het korter|iets korter)[.!]?$/.test(t))return plan(chat,p,p.usualMinutes,Math.max(1,Math.floor(p.blockMinutes/2)));
 if(p.phase==='ready'&&/^(?:wat was mijn trainingsschema|wat was mijn trainingsplan|herhaal mijn (?:trainingsschema|trainingsplan))[?! .]*$/.test(t))return plan(chat,p,p.usualMinutes,p.blockMinutes||null);
 if(p.phase==='ready'&&/^(?:(?:het |vandaag |training )?ging (?:veel )?(?:beter|slechter|goed|slecht)|nog hetzelfde|hetzelfde|nog steeds slecht|ging niet beter)[.!?]?$/.test(t)){
  const review=/beter|goed/.test(t)&&!/niet beter/.test(t)?'better':/slecht|slechter|niet beter/.test(t)?'worse':'same';
  return output({...p,phase:'review',review},(review==='better'?'Fijn dat je verbetering merkte. ':review==='worse'?'Een mindere training is geen reden om langer te trainen. ':'Een vergelijkbaar resultaat is ook nuttige informatie. ')+'Wat merkte je vooral: meer treffers, minder missers, een rustiger ritme of weet je het nog niet?');
 }
 if(p.phase==='review'&&/wat merkte je/i.test(last)&&(/\b(?:treffers|missers|ritme|rustiger|meer raak|minder raak)\b/.test(t)||isUnknown(t))){
  return output({...p,phase:'ready'},'Dat is jouw terugblik, niet een automatisch gemeten resultaat. '+(isUnknown(t)?'Er hoeft nog geen duidelijke verandering te zijn. ':'Vergelijk dezelfde doelvakken bij een volgende korte sessie. ')+'Je kunt het schema laten zoals het is of korter maken. Je hoeft geen extra tijd in te halen.');
 }
 return null;
}
// Capture authoritative conversation reports after the original parser handled them.
// Numerical fields are never inferred from subjective descriptions.
export function capturePersonal(chat,raw,{reported,reflection,result,event,facts,health,session,personal}){
 const t=clean(raw);let p=checkedPersonal(personal?.personal??chat.personal);
 const count=weeklyCount(t),months=experienceMonths(t),level=playingLevel(t);
 if(count!==null)p.weeklySessions=count;
 if(months!==null)p.experienceMonths=months;
 if(level)p.level=level;
 if(health)return {personal:{...p,phase:null},result};
 if(/^(?:wis|vergeet|verwijder) (?:mijn |het )?(?:coachgeheugen|dartgeheugen|dartprofiel|zelfgemelde gegevens|coachprofiel)[.!]?$/.test(t))return {personal:blank(),result};
 if(/^(?:nieuw onderwerp|ander onderwerp|stop hiermee|laat maar|opnieuw beginnen|even stoppen)[.!]?$/.test(t))return {personal:{...p,phase:null},result};
 if(reported?.reportedAverage){const v=reported.reportedAverage;if(num(v.value,180)!==null)p.average=v.value;if(num(v.normal,180)!==null)p.normal=v.normal;if(num(v.target,180)!==null)p.goalAverage=v.target;}
 if(reflection?.reflection?.kind==='doubles'){const v=reflection.reflection;if(num(v.rate,100)!==null){p.rate=v.rate;p.hits=null;p.attempts=v.attempts??null;}if(v.hits!==null&&v.attempts>0){p.rate=100*v.hits/v.attempts;p.hits=v.hits;p.attempts=v.attempts;}}
 if(reported?.reportedAverage){
  const r=t.match(/\b(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:%|procent)\s*(?:van de |op (?:de |mijn )?)?(?:dubbels?|dubbelpogingen)\b/);
  const rate=r?Number(r[1].replace(',','.')):null;
  if(num(rate,100)!==null){p.rate=rate;p.hits=null;p.attempts=null;}
 }
 if(personal)return {personal:p,result};
 if(session){if(session.session?.phase==='ready')p={...p,phase:'ready',focus:session.session.focus,blockMinutes:session.session.minutes};return {personal:p,result};}
 if(event)return {personal:{...p,phase:null},result}; // tournament always wins
 if(/^(?:wat is |hoe hoog is )?(?:mijn gemiddelde|mijn avg)[?! .]*$/.test(t)&&p.average!==null)result={...result,text:result.text+' Je zelfgemelde gemiddelde is '+fmt(p.average)+', los van gemeten wedstrijdstatistieken.'};
 if(facts)return {personal:p,result};
 // Direct qualitative reports become a guided conversation. Keep established match and exercise responses.
 const simple=/\b(?:ik ben (?:heel |erg |echt )?(?:slecht|selcht|zwak)|ik mis (?:veel|bijna alle|steeds)|mijn (?:dubbels|dubels|scoring|finishing) (?:gaan|is|gaat|zijn) slecht|ik heb moeite met|ik ben niet goed)\b/.test(t)&&! /\b(?:maar|toernooi|tournooi|wedstrijd gewonnen|wedstrijd verloren|vandaag verloren)\b/.test(t)&&! /\d/.test(t);
 const k=/\b(dubbels?|dubels|tops)\b/.test(t)?'doubles':/\b(finishing|finishes|checkouts)\b/.test(t)?'finishing':/\b(scoring|scoren|triples)\b/.test(t)?'scoring':/\b(ritme|consistentie)\b/.test(t)?'consistency':null;
 const avgFocus=reported&&/^(?:vooral )?(?:dubbels|scoring|finishing|checkouts|gemiste dubbels)[.!?]?$/.test(t);
 if((simple||avgFocus||reported?.reportedAverage&&/\b(?:slecht|mis|moeite)\b/.test(t))&&k){
  p={...p,focus:k,targets:k==='doubles'?p.targets:[],phase:k==='doubles'?'targets':'time'};
  if(k==='doubles'){
   const extra=/welke dubbels/i.test(result.text)?'':' Welke dubbels zijn het lastigst (bijvoorbeeld D16, D20 of allemaal)?';
   result={...result,text:result.text.replace(/Ik heb nu geen betrouwbare statistieken beschikbaar\. |Je hebt nog geen bruikbare dubbelregistratie; onbekend is niet 0%\. /i,'We gaan uit van je eigen beschrijving. ').replace(/Mis je vooral specifieke dubbels of lukt het overal minder goed\? ?/i,'')+' Je hoeft geen 501-potje voor statistieken te spelen: jouw eigen beschrijving is genoeg om te beginnen.'+extra};
  }else result={...result,text:result.text.replace(/Ik heb nu geen betrouwbare statistieken beschikbaar\. /i,'We gaan uit van je eigen beschrijving. ')+' Je hoeft geen wedstrijdgegevens te hebben. '+askTime(p)};
 }
 return {personal:p,result};
}

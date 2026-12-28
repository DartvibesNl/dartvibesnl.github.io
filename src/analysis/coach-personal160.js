// Local, voluntary self-report context. Never writes score history or turns an estimate into performance data.
import {sessionAnswer} from './coach-session152.js';
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const num=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max?v:null;
const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:null;
const fmt=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:2});
const labels={doubles:'dubbels',scoring:'scoring',finishing:'finishing',consistency:'consistentie',balanced:'afwisseling',doublefinish:'dubbels en finishing'};
const games={doubles:'bob',scoring:'road122',finishing:'121',consistency:'consistent60'};
const blank=()=>({phase:null,focus:null,average:null,normal:null,rate:null,hits:null,attempts:null,targets:[],usualMinutes:null,blockMinutes:null,review:null});
export function checkedPersonal(v){
 const p=blank();if(!v||typeof v!=='object')return p;
 p.phase=['focus','targets','time','ready','review'].includes(v.phase)?v.phase:null;
 p.focus=Object.hasOwn(labels,v.focus)?v.focus:null;
 p.average=num(v.average,180);p.normal=num(v.normal,180);p.rate=num(v.rate,100);
 p.hits=integer(v.hits,10000);p.attempts=integer(v.attempts,10000);
 if(!p.attempts||p.hits!==null&&p.hits>p.attempts){p.attempts=null;p.hits=null;}
 p.targets=Array.isArray(v.targets)?[...new Set(v.targets.filter(n=>Number.isInteger(n)&&n>=1&&n<=20))].slice(0,20):[];
 p.usualMinutes=integer(v.usualMinutes,1440);p.blockMinutes=integer(v.blockMinutes,45);
 p.review=['better','same','worse','unknown'].includes(v.review)?v.review:null;
 if(!p.focus&&p.phase!=='focus')p.phase=null;
 return p;
}
export function personalSummary(v){
 const p=checkedPersonal(v),parts=[];
 if(p.average!==null)parts.push('Zelfgemeld gemiddelde: '+fmt(p.average));
 if(p.normal!==null)parts.push('Normaal niveau: '+fmt(p.normal));
 if(p.rate!==null)parts.push('Zelfgemeld dubbelpercentage: '+fmt(p.rate)+'%');
 if(p.focus)parts.push('Aandachtspunt: '+labels[p.focus]);
 if(p.targets.length)parts.push('Lastige dubbels: '+p.targets.map(n=>'D'+n).join(', '));
 if(p.usualMinutes!==null)parts.push('Zelfgemelde gebruikelijke duur: '+p.usualMinutes+' min');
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
function plan(chat,p,minutes,selectedBlock=null){
 const stated=minutes!==null;
 if(minutes===0)return output({...p,phase:'ready',usualMinutes:0,blockMinutes:0},'Dan is er geen training nodig. Een rustdag is prima. Ik onthoud je aandachtspunt voor wanneer je weer wilt oefenen.');
 const block=Math.min(30,selectedBlock??minutes??15);
 // Reuse the existing timed drill planner. Only an optional short block, never a prescribed daily quota.
 const focus=labels[p.focus]??'afwisseling';
 const session=sessionAnswer({...chat,session:null},'Maak een trainingsschema voor '+block+' minuten '+focus);
 if(!session?.session||session.session.phase!=='ready')return output({...p,phase:'time'},askTime(p));
 const details=personalSummary({...p,usualMinutes:null}).filter(x=>!x.startsWith('Aandachtspunt'));
 let text=(stated?'Je noemt '+minutes+' minuten op een gebruikelijke dag. ':'Je hoeft geen precieze tijd op te geven. ')+(minutes>block?'Dat is geen trainingsdoel; kies hooguit dit korte, optionele blok als het past. ':'')+(details.length?'We baseren het voorstel op wat je zelf vertelde: '+details.join(' · ')+'. ':'')+'Je hoeft daarvoor geen 501-potje te spelen.\n'+session.text;
 if(p.targets.length&&(p.focus==='doubles'||p.focus==='doublefinish'))text=text.replace('de dubbels die het lastigst gingen','je genoemde '+p.targets.map(n=>'D'+n).join(', ')).replace('dubbels op D20, D16 en D10','dubbels op '+p.targets.map(n=>'D'+n).join(', '));
 text=text.replace('Wil je het korter of een ander onderdeel oefenen?','Vertel na je volgende training gerust hoe het ging. Wil je het korter of aanpassen?');
 return output({...p,phase:'ready',usualMinutes:stated?minutes:p.usualMinutes,blockMinutes:block},text,{session:session.session,games:session.games});
}
export function personalChoices(chat){
 const p=checkedPersonal(chat.personal),last=chat.messages.at(-1)?.text??'';
 if(p.phase==='focus'&&/welk onderdeel/i.test(last))return ['Scoring','Dubbels','Finishing','Alles','Weet ik niet'];
 if(p.phase==='targets'&&/welke dubbels/i.test(last))return ['D16','D20','Alles','Weet ik niet'];
 if(p.phase==='time'&&/hoe lang dart je/i.test(last))return ['15 minuten','30 minuten','Een uur','Weet ik niet'];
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
  if(k){const next={...p,focus:k,phase:k==='doubles'?'targets':'time'};if(k!=='doubles'&&p.usualMinutes!==null)return plan(chat,next,p.usualMinutes);return output(next,k==='doubles'?'Welke dubbels zijn het lastigst, bijvoorbeeld D16, D20 of allemaal?':askTime(next));}
 }
 if(p.phase==='targets'&&/welke dubbels/i.test(last)){
  const targets=targetList(t);
  if(targets.length||all(t)||isUnknown(t)){
   const next={...p,targets,phase:'time'};
   return output(next,(targets.length?'Dan nemen we '+targets.map(n=>'D'+n).join(' en ')+' als aandachtspunt. ':all(t)?'Dan is er geen enkele specifieke dubbel die je als probleem aanwijst. ':'Je hoeft de exacte dubbels niet te weten. ')+askTime(next),{games:['bob','map83']});
  }
 }
 if((p.phase==='time'&&/hoe lang dart je/i.test(last))||daily){
  const minutes=duration(t,p.phase==='time');
  if(minutes!==null||isUnknown(t)){
   if(!p.focus&&minutes!==0)return output({...p,phase:'focus',usualMinutes:minutes},'Je hebt je gebruikelijke darttijd verteld. Welk onderdeel wil je verbeteren: scoring, dubbels, finishing of alles?');
   const next={...p,focus:p.focus??'balanced'};return plan(chat,next,minutes);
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
 if(health)return {personal:{...p,phase:null},result};
 if(/^(?:wis|vergeet|verwijder) (?:mijn |het )?(?:coachgeheugen|dartgeheugen|dartprofiel|zelfgemelde gegevens|coachprofiel)[.!]?$/.test(t))return {personal:blank(),result};
 if(/^(?:nieuw onderwerp|ander onderwerp|stop hiermee|laat maar|opnieuw beginnen|even stoppen)[.!]?$/.test(t))return {personal:{...p,phase:null},result};
 if(reported?.reportedAverage){const v=reported.reportedAverage;if(num(v.value,180)!==null)p.average=v.value;if(num(v.normal,180)!==null)p.normal=v.normal;}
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

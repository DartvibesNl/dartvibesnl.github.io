import {checkedPersonal,personalTurn,capturePersonal} from './coach-personal160.js';
import {checkedSession,wellbeingAnswer,sessionAnswer,practicalAnswer} from './coach-session152.js';
import {checkedDialogue,dialogueTurn} from './coach-dialogue143.js';
import {checkedMemory,memoryTurn,extendedAnswer,progressAnswer} from './coach-memory142.js';
import {planAnswer,careerAnswer} from './coach-plan142.js';
import {socialAnswer,stripGreeting,dnaAnswer} from './coach-social142.js';
import {checkedReflection,reportedReflectionTurn} from './coach-reflection.js';
import {checkedReportedAverage,reportedAverageTurn} from './coach-reported.js';
import {contextualFact,conversationalAnswer,personalStatAnswer,exerciseFor} from './coach-conversation.js';
import {developmentAnswer} from './coach-development.js';
import {coachGameAnswer} from './coach-games.js';
import {knowledgeAnswer,validSource} from './coach-knowledge.js';
import {localDay} from './performance.js';
import {checkedTournament,tournamentTurn} from './coach-tournament.js';
// Local, deterministic conversation engine. No network or generated diagnosis.
const VERSION=1, LIMIT=80, MAX=500;
const topics=['general','low','angle','gear','scoring','doubles','finishing','consistency','stats'];
const stages=['none','clarify','frequency','setup','test','followup'];
export const welcome='Hoi! Ik ben de DartVibesNL-coach. Je kunt iets vertellen over je dartspel, een vraag stellen of gewoon even over darten praten. Geen haast.';
export const suggestions=['Mijn pijlen gaan te laag','Ik mis veel dubbels','Welke training past bij mij?','Mijn materiaal vergelijken','Ik heb een toernooi','Wat is de afstand van bull tot oche?','Ik gooi 55 gemiddeld en wil naar 60','Ik mis D16 en D20','Ik train drie keer per week','Maak mijn persoonlijke trainingsplan','Bereid me voor op een toernooi','Wat weet je al over mijn dartspel?'];
export function chatKey(profile){
  if(typeof profile!=='string'||!/^[A-Za-z0-9_-]+$/.test(profile))throw Error('Ongeldig profiel.');
  return 'dartvibesnl-coachchat14-'+profile;
}
export function emptyChat(){return {version:VERSION,topic:'general',stage:'none',messages:[],tournament:null,exercise:null,reportedAverage:null,reflection:null,memory:checkedMemory(null),dialogue:null,session:null,personal:checkedPersonal(null)};}
const valid=m=>m&&['user','coach'].includes(m.role)&&typeof m.text==='string'&&m.text.length>0&&m.text.length<1800&&(m.origin===undefined||(m.role==='coach'&&m.origin==='ai'&&typeof m.localText==='string'&&m.localText.length>0&&m.localText.length<1800))&&(m.sources===undefined||(m.role==='coach'&&Array.isArray(m.sources)&&m.sources.length<=6&&m.sources.every(validSource)));
function checked(v){
  if(!v||v.version!==VERSION||!topics.includes(v.topic)||!stages.includes(v.stage)||!Array.isArray(v.messages)||v.messages.length>LIMIT||v.messages.length%2||!v.messages.every((m,i)=>valid(m)&&m.role===(i%2?'coach':'user')))throw Error('Coachgesprek is beschadigd of van een onbekende versie.');
  return {version:VERSION,topic:v.topic,stage:v.stage,messages:v.messages.map(({role,text,sources,origin,localText})=>({role,text,...(sources?.length?{sources:[...new Set(sources)]}:{}),...(origin==='ai'?{origin,localText}:{})})),tournament:checkedTournament(v.tournament),exercise:exerciseFor(v.topic,v.exercise)?.game??null,reportedAverage:checkedReportedAverage(v.reportedAverage),reflection:checkedReflection(v.reflection),memory:checkedMemory(v.memory),dialogue:checkedDialogue(v.dialogue),session:checkedSession(v.session),personal:checkedPersonal(v.personal)};
}
export function readChat(storage,profile){const raw=storage.getItem(chatKey(profile));return raw===null?emptyChat():checked(JSON.parse(raw));}
export function saveChat(storage,profile,chat){storage.setItem(chatKey(profile),JSON.stringify(checked(chat)));}
export function clearChat(storage,profile){storage.removeItem(chatKey(profile));}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+ ]/g,' ').replace(/\s+/g,' ').trim();
const has=(t,pat)=>pat.test(t);
const fmt=n=>Number.isFinite(n)?n.toLocaleString('nl-NL',{maximumFractionDigits:1}):'onbekend';
function evidence(report,topic){
  const s=report?.lab?.stats,l=report?.lab;if(!s)return 'Ik heb nu geen betrouwbare statistieken beschikbaar.';
  if(topic==='doubles')return s.doubleAttempts>0&&Number.isFinite(s.doubleRate)?`Je geregistreerde dubbels: ${fmt(s.doubleRate)}% (${s.doubleHits}/${s.doubleAttempts} pogingen).`:'Je hebt nog geen bruikbare dubbelregistratie; onbekend is niet 0%.';
  if(topic==='finishing')return Number.isFinite(s.highestFinish)?`Je hoogste geregistreerde 501-finish is ${s.highestFinish}.`:'Ik zie nog geen betrouwbare 501-finish in je gegevens.';
  if(topic==='consistency')return Number.isFinite(l.legVariation)?`De spreiding van je leggemiddelden is ${fmt(l.legVariation)} over ${s.legs} vergelijkbare legs.`:'Er zijn nog te weinig vergelijkbare legs om je consistentie te meten.';
  if(!s.legs||!Number.isFinite(s.average))return 'Ik zie nog geen vergelijkbare 501-legs in je profiel.';
  return `Je geregistreerde 501-gemiddelde is ${fmt(s.average)} over ${s.legs} vergelijkbare legs${Number.isFinite(s.firstNineAverage)?`, first 9: ${fmt(s.firstNineAverage)}`:''}.`;
}
function reply(chat,t,report){
  const respond=(topic,stage,text,game=null)=>({topic,stage,text,game});
  const angle=has(t,/\b(flights?|achterkant|staart|hoek|hangen|hangt|punt omhoog|punt omlaag)\b/);
  const landing=has(t,/\b(onder|boven|raak|landen|terecht|vak|triple|t20)\b/);
  if(has(t,/\b(pijn|geblesseerd|blessure|duizelig)\b/))return respond('general','none','Als gooien pijn doet, pauzeer dan en bespreek aanhoudende klachten met een vertrouwde volwassene of zorgverlener. Ik kan geen blessure beoordelen.');
  if(/\b(?:ik ben (?:heel |erg |echt |zo |een beetje )?(?:moe|uitgeput|vermoeid)|ik word moe|ik voel me (?:moe|vermoeid)|ik heb weinig energie)\b/.test(t))return respond('general','none','Neem gerust een pauze of stop voor vandaag. Je hoeft geen extra training af te maken als je moe bent. Als je later verder wilt, kunnen we kijken naar je dartgegevens.');
  if(has(t,/\b(nieuw onderwerp|ander onderwerp|opnieuw beginnen)\b/))return respond('general','none',welcome);
  if(has(t,/\b(bedankt|dankje|thanks|thx)\b/) && t.split(' ').length<=3)return respond(chat.topic,chat.stage,'Graag gedaan. Je kunt later verder met dit onderwerp of een nieuwe dartsvraag stellen.');
  if(has(t,/\b(laag|lage|lager|omlaag|hoog|hoge|hoger)\b/) && !has(t,/\b(gemiddelde|avg|percentage|score|gewicht)\b/) && !angle && !landing)return respond('low','clarify','Bedoel je dat je pijlen onder je doelvak landen, of dat de achterkant (flight) laag hangt terwijl de punt in het bord zit? Dat zijn twee verschillende dingen.');
  if((chat.topic==='low'&&chat.stage==='clarify'&&(angle||landing))||(angle&&has(t,/\b(laag|hangen|hangt|omlaag|hoek|hoog|omhoog)\b/))){
    if(angle)return respond('angle','setup','Dus het gaat om de invalshoek in het bord. Shaftlengte, flightvorm, balans en release kunnen allemaal meespelen; zonder vergelijking is de oorzaak onbekend. Welke shafts en flights gebruik je nu, en gebeurt dit met alle drie de pijlen?');
    return respond('low','frequency','Duidelijk: je bedoelt waar de punt terechtkomt, niet de invalshoek. Gebeurt het elke beurt, vooral bij de derde pijl, of pas later in een sessie? Je kunt ook vertellen of je steeds op dezelfde plek mikt.');
  }
  if(!angle&&landing&&has(t,/\b(onder|boven|laag|lager|hoog|hoger)\b/))return respond('low','frequency','Je bedoelt de plaats waar je pijlen landen. Gebeurt dat elke beurt, vooral met één bepaalde pijl, of later in de sessie?');
  if(chat.topic==='low'&&chat.stage==='frequency'&&has(t,/\b(altijd|steeds|elke|soms|derde|eerste|tweede|later|begin|einde|alle|meestal)\b/))return respond('low','test','Dan is timing en groepering een nuttige eerste vergelijking. Noteer bij een korte serie op één doelvak welke pijlen boven, op of onder het doel landen. Verander nog geen materiaal. Wil je daarna je huidige setup vergelijken of eerst je scoring oefenen?','road122');
  if(has(t,/\b(materiaal|setup|shaft(s)?|flight(s)?|barrel(s)?|point(s)?|gewicht|gram|k flex)\b/)|| (['gear','angle'].includes(chat.topic)&&chat.stage==='setup')){
    if(chat.stage==='setup'&&['gear','angle'].includes(chat.topic)&&!has(t,/\b(welke|wat|waarom)\b/))return respond(chat.topic,'test','Noteer deze setup als A. Houd bij B alle onderdelen gelijk behalve één variabele, bijvoorbeeld alleen de shaftlengte. Vergelijk dezelfde doelvakken en aantallen pijlen; een losse goede beurt bewijst niets. Wat wil je vooral meten: landing, groepering of scoring?');
    return respond('gear','setup','Laten we je materiaal gericht vergelijken. Welke dart (gewicht), shaftlengte en flightvorm gebruik je nu? En welk probleem wil je ermee oplossen: groepering, landing of invalshoek?');
  }
  if(['gear','angle'].includes(chat.topic)&&chat.stage==='test'&&has(t,/\b(landing|groepering|scoring|hoek|score)\b/))return respond(chat.topic,'followup','Goed meetdoel. Gebruik een gelijke korte serie per setup, noteer je doelvak en de werkelijke treffers en beoordeel pas daarna het verschil. De coach kan uit een gemiddelde alleen niet bepalen welke shaft geschikt is. Wil je de testresultaten hier later bespreken?');
  if(has(t,/\b(dubbel(s|en)?|double(s)?|tops|d16|d20|d10|d8)\b/))return respond('doubles','followup',evidence(report,'doubles')+' Mis je vooral specifieke dubbels of lukt het overal minder goed? Bob’s 27 is een bestaande oefening om verschillende dubbels te vergelijken.','bob');
  if(has(t,/\b(finish(es|ing)?|checkout(s)?|121|uitgooien)\b/))return respond('finishing','followup',evidence(report,'finishing')+' Gaat het om het kiezen van de route, het raken van de setup of de laatste dubbel? De 121 Challenge kan helpen de verschillen te oefenen.','121');
  if(has(t,/\b(inconsistent|consistentie|wisselend|schommelt|ritme|constant)\b/))return respond('consistency','followup',evidence(report,'consistency')+' Zijn je beurten ook binnen één leg wisselend, of vooral tussen sessies? Een korte terugkerende oefening maakt vergelijken makkelijker.','road122');
  if(has(t,/\b(avg|average|gemiddeld(?:e)?|statistieken|stats|scoring|score|scores|triple|triple 20)\b/))return respond('scoring','followup',evidence(report,'scoring')+' Wil je vooral meer triples raken, minder lage beurten gooien of je first 9 verbeteren?','score');
  if(has(t,/\b(training|trainen|train|oefening|oefenen|trainingsplan)\b/)){
    const focus=report?.coach?.focus;const map={doubles:'bob',scoring:'road122',finishing:'121',variation:'road122',balanced:'road122'};const label={doubles:'dubbels',scoring:'scoring',finishing:'finishing',variation:'consistentie',balanced:'afwisseling'}[focus];
    return respond(focus==='variation'?'consistency':topics.includes(focus)?focus:'general','followup',(report?.coach?.evidence?.join(' ')||'Er is nog geen betrouwbare analyse beschikbaar.')+` ${label?'De bestaande coach stelt '+label+' voor.':'Kies een focus die bij je doel past.'} Wil je vandaag één specifiek onderdeel oefenen of liever afwisselen?`,map[focus]||null);
  }
  if(chat.topic==='doubles'&&chat.stage==='followup'&&has(t,/\b(alle|overal|meestal|soms|links|rechts|\d{1,2})\b/))return respond('doubles','test','Noteer per dubbel het aantal pogingen en treffers, ook missers. Zo kun je zien welke vakken werkelijk lastiger zijn. Wil je met Bob’s 27 beginnen?','bob');
  if(has(t,/^(hoi|hey|hallo|yo|hi|hello)$/))return respond('general','none',welcome);
  return respond(chat.topic,chat.stage,'Kun je iets specifieker zijn? Vertel bijvoorbeeld wat je probeert te raken, waar de pijlen landen en wanneer het gebeurt. Ik kan helpen met scoring, dubbels, finishes, materiaal en je geregistreerde statistieken.');
}
export function coachTurn(chat,input,report,today=localDay(),options={}){
  const stored=checked(chat),current={...stored,messages:stored.messages.map(m=>m.origin==='ai'?{...m,text:m.localText}:m)},text=String(input??'').trim();if(!text||text.length>MAX)throw Error('Typ een dartsvraag van 1–500 tekens.');
  const social=socialAnswer(current,text),query=social?text:stripGreeting(text),t=norm(query);
  const wellbeing=wellbeingAnswer(current,query);
  const health=!!wellbeing;
  const tournamentReview=current.tournament?.phase==='debrief'||current.tournament?.phase==='scheduled'&&current.tournament.day<=today&&/\b(?:ging|gespeeld|gewonnen|verloren|toernooi)\b/.test(t);
  const personal=health||social||tournamentReview?null:personalTurn(current,query);
  const session=health||personal||social?null:sessionAnswer(current,query);
  const remembered=health?null:memoryTurn(current,query);
  const explicit=health||personal||session?null:remembered||progressAnswer(current,query,report)||careerAnswer(query,options,today)||planAnswer(query,{...options,assessment:current.dialogue},today)||dnaAnswer(query,options,today)||developmentAnswer(query,options.development)||personalStatAnswer(query,report)||contextualFact(current,query,options);
  const reflection=health||personal||session||explicit||social?null:reportedReflectionTurn(current,query);
  const reported=health||personal||session||explicit||reflection||social?null:reportedAverageTurn(current,query,report);
  const facts=explicit||(health||personal||session||reported||reflection||social?null:coachGameAnswer(query,options.catalog)||knowledgeAnswer(query,options));
  const futureMatch=reflection?.reflection?.kind==='match'&&current.tournament?.phase==='scheduled'&&current.tournament.day>today;
  const event=health||personal||session||facts||futureMatch?null:tournamentTurn(current.tournament,query,t,report,today);
  const dialogue=health||personal||session||facts||event||reported||reflection&&/\d/.test(query)?null:dialogueTurn(current,query,report);
  let result=wellbeing?wellbeing:personal?personal:session?session:facts?{...facts,topic:current.topic,stage:current.stage}:event?{...event,topic:'general',stage:'followup'}:dialogue||reflection||reported||social||(!health&&(conversationalAnswer(current,query,report,options)||practicalAnswer(query)||extendedAnswer(current,query,report)))||reply(current,t,report);
  const captured=capturePersonal(current,query,{reported,reflection,result,event,facts,health,session,personal});result=captured.result;
  const exercise=facts?current.exercise:exerciseFor(result.topic,result.game)?.game??(result.topic===current.topic?current.exercise:null);
  const reportedAverage=reflection&&!event?null:reported&&!event?checkedReportedAverage(reported.reportedAverage):facts||result.topic===current.topic?current.reportedAverage:null;
  const rememberedReflection=reflection&&!event&&!dialogue?checkedReflection(reflection.reflection):reported||event?null:facts||result.topic===current.topic?current.reflection:null;
  const savedGoal=!event&&reported&&/\b(ik wil|wil naar|doel|streven|richting|halen)\b/.test(t)&&/\d/.test(t)&&Number.isFinite(reported.reportedAverage?.target)?reported.reportedAverage.target:null;
  const initialFormFocus=result===reflection&&reflection?.reflection?.kind==='form'&&reflection.reflection.outcome==='bad'&&/Wat ging vooral mis:/.test(result.text);
  const next={personal:captured.personal,session:personal?.session?checkedSession(personal.session):session?checkedSession(session.session):health?null:current.session,dialogue:dialogue?checkedDialogue(dialogue.dialogue):initialFormFocus?checkedDialogue({phase:'focus'}):(facts||social)&&!event&&!health?current.dialogue:null,memory:remembered?.memory??(savedGoal!==null?{...current.memory,target:savedGoal}:current.memory),exercise,reportedAverage,reflection:rememberedReflection,version:VERSION,topic:result.topic,stage:result.stage,tournament:event?event.event:current.tournament,messages:[...stored.messages,{role:'user',text},{role:'coach',text:result.text,...(result.sources?.length?{sources:result.sources}:{})}].slice(-LIMIT)};
  return {chat:checked(next),generativeEligible:!health&&!personal&&!session&&!facts&&!event&&!reported&&!(reflection&&/\d/.test(query))&&!/\b(?:wis|stop(?:pen)?|laat maar|nieuw onderwerp|ander onderwerp|opnieuw beginnen)\b/.test(t),game:result.game,...(result.games?.length?{games:result.games}:{}),...(result.labTab?{labTab:result.labTab}:{}),...(result.noteDraft?{noteDraft:result.noteDraft}:{}),...(result.planGoal?{planGoal:result.planGoal}:{})};
}

// Model output only replaces the visible prose. Trusted rule state/actions and local
// previous-question classification remain independent of model output.
export function withGeneratedAnswer(result,answer){
 const next=checked(result.chat),last=next.messages.at(-1);
 if(!result.generativeEligible||!last||last.role!=='coach'||typeof answer!=='string'||!answer.trim()||answer.length>1700)return result;
 next.messages[next.messages.length-1]={...last,origin:'ai',localText:last.text,text:answer.trim()};
 return {...result,chat:checked(next)};
}

// A blocked question is not a model answer and must not trigger suggested actions.
export function withSafetyAnswer(result,prior,answer){
 const next=checked(result.chat),previous=checked(prior);
 return {chat:checked({...previous,messages:[...next.messages.slice(0,-1),{role:'coach',text:answer}]}),generativeEligible:false};
}

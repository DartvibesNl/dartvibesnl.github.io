// Exploratory behavior audit: node tests/coach-conversation-audit.mjs
// Independent semantic expectations, not a claim that every possible natural-language utterance is covered.
// No external requests or personal data; mocked model responses only.
import {coachTurn,emptyChat,withGeneratedAnswer,saveChat,readChat} from '../src/analysis/coach-chat.js';
import {coachPayload,askRemoteCoach} from '../src/analysis/coach-ai.js';
import {createCoachService} from '../backend/coach-service.mjs';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-25');
const report={lab:{stats:{legs:12,average:55,firstNineAverage:61.5,doubleRate:25,doubleAttempts:20,doubleHits:5,highestFinish:124}},coach:{focus:'doubles',evidence:['5 van 20 dubbels.']}};
const options={routeFor:(rest,n)=>rest===170&&n===3?['T20','T20','Bull']:rest===50?['Bull']:rest===121&&n===3?['T20','T11','D14']:null};
const turn=(c,t,offset=0)=>coachTurn(c,t,report,day+offset,options);
const last=r=>r.chat.messages.at(-1).text;
const fallback=r=>/Kun je iets specifieker zijn/i.test(last(r));
const failures=[],matrixIssues=new Map(),targeted=[];
let matrixTotal=0,matrixPass=0,turns=0,exceptions=0;
const read=(r)=>{const map=new Map([['dartvibesnl-history','[]']]),s={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};saveChat(s,'synthetic',r.chat);if(s.getItem('dartvibesnl-history')!=='[]'||readChat(s,'other').messages.length!==0)throw Error('profile or history changed');return readChat(s,'synthetic');};
const ask=(c,t,offset=0)=>{turns++;return turn(c,t,offset);};
function issue(stage,input,expected,r){const actual=r.chat.dialogue,entry={stage,input,expected,actual,reply:last(r)};const key=JSON.stringify([stage,input,expected,actual,last(r)]);const prev=matrixIssues.get(key);if(prev)prev.count++;else matrixIssues.set(key,{...entry,count:1});}
const opening=['Alles','alles eig','ik mis alles','ik raak niks','geen idee','kweenie','alles ofzo','alles gaat niet goed'];
const scope=[['Wedstrijden','match'],['thuis','practice'],['allebei','both'],['geen idee','unknown'],['alleen in de competitie','match'],['thuis en op toernooien','both']];
const duration=[['Vandaag','today'],['een paar dagen','recent'],['al 2 weken','longer'],['weet ik niet','unknown'],['sinds gisteren','recent'],['al maanden','longer']];
const symptoms=[['Lage scoring','scoring'],['Gemiste dubbels','doubles'],['Finishing routes','finishing'],['Wisselend ritme','consistency'],['Alles','balanced'],['Geen idee','balanced'],['scoring is goed maar dubbels slecht','doubles'],['ik kom niet op een finish','scoring']];
const gameFor={scoring:'road122',doubles:'bob',finishing:'121',consistency:'consistent60'};
for(const initial of opening)for(const [where,s] of scope)for(const [when,d] of duration)for(const [what,k] of symptoms){
 matrixTotal++;
 try{
  let r=ask(emptyChat(),'Ik gooi echt slecht');r=ask(r.chat,initial);
  if(r.chat.dialogue?.phase!=='scope'){issue('opening',initial,'scope',r);continue;}
  r=ask(read(r),where);
  if(r.chat.dialogue?.phase!=='duration'||r.chat.dialogue.scope!==s){issue('scope',where,s,r);continue;}
  r=ask(r.chat,when);
  if(r.chat.dialogue?.phase!=='symptom'||r.chat.dialogue.duration!==d){issue('duration',when,d,r);continue;}
  r=ask(r.chat,what);
  if(r.chat.dialogue?.phase!=='review'||r.chat.dialogue.symptom!==k||(gameFor[k]?r.game!==gameFor[k]:r.games?.length!==3)){issue('symptom',what,k,r);continue;}
  matrixPass++;
 }catch(e){exceptions++;failures.push({kind:'matrix',variant:[initial,where,when,what],error:e.message});}
}
function scenario(title,steps){
 let c=emptyChat(),r,ok=true;
 for(const [input,check,offset=0] of steps){
  try{r=ask(c,input,offset);c=read(r);if(!check(r)){ok=false;failures.push({kind:'scenario',title,input,reply:last(r),state:{topic:c.topic,dialogue:c.dialogue,reportedAverage:c.reportedAverage,tournament:c.tournament,reflection:c.reflection}});}}
  catch(e){ok=false;exceptions++;failures.push({kind:'scenario',title,input,error:e.message});break;}
 }targeted.push({title,ok,steps:steps.length});
}
const text=pattern=>r=>pattern.test(last(r));
const phase=p=>r=>r.chat.dialogue?.phase===p;
const topic=t=>r=>r.chat.topic===t;
const game=g=>r=>r.game===g||r.games?.includes(g);
for(const greeting of ['Hoi','Hallo!','Goedemorgen','Yo','Hey coach','Hallo hoe gaat het','goeieavond','halloow','heyyyy','goedemorge'])scenario('Groet: '+greeting,[[greeting,text(/Hallo|digitale dartcoach/i)]]);
scenario('Vormdip en vaag antwoord',[['Ik gooi echt slecht',text(/Wat ging/)],['alles eig',phase('scope')],['thuis',phase('duration')],['vandaag',phase('symptom')],['dubbels',game('bob')],['andere oefening',game('map83')],['nog een andere oefening',r=>!fallback(r)&&(r.game!==undefined||r.games?.length>0)]]);
scenario('Onderbreken met checkout en hervatten',[['Alles',phase('scope')],['training',phase('duration')],['Hoe gooi ik 170 uit?',text(/T20 → T20 → Bull/)],['Waar waren we?',phase('duration')],['vandaag',phase('symptom')],['dubbels',game('bob')]]);
scenario('Gemiddelde gesprek met doel',[['Ik gooi 55 gemiddeld',r=>r.chat.reportedAverage?.value===55],['in wedstrijden',r=>r.chat.reportedAverage?.basis==='match'],['8',r=>r.chat.reportedAverage?.legs===8],['ik wil naar 60',r=>r.chat.reportedAverage?.target===60],['wat moet ik oefenen?',r=>r.games?.includes('bob')]]);
scenario('Gemiddelde met beide situaties',[['Ik gooi 55 gemiddeld',r=>r.chat.reportedAverage?.value===55],['allebei',text(/beide samen/)],['beide samen',r=>r.chat.reportedAverage?.basis==='both'&&/hoeveel legs/i.test(last(r))]]);
scenario('Gemiddelde vergeten aantal legs',[['Ik gooi 55 gemiddeld',r=>r.chat.reportedAverage?.value===55],['in wedstrijden',r=>r.chat.reportedAverage?.basis==='match'],['geen idee',r=>!fallback(r)&&r.chat.reportedAverage?.value===55],['ik wil naar 60',r=>r.chat.reportedAverage?.target===60]]);
scenario('Gemiddelde in gangbare spreektaal',[['Ik gooi 55 avg',r=>r.chat.reportedAverage?.value===55],['normaal 55 maar vandaag 40',r=>r.chat.reportedAverage?.value===40],['is dat goed?',text(/40 gemiddeld/)]]);
scenario('Gemiddelde met tikfouten',[['Ik gooi 55 gemideld',r=>r.chat.reportedAverage?.value===55]]);
scenario('Twee getallen en een doel in één bericht',[['Ik gooi 55 gemiddeld en wil naar 60',r=>r.chat.reportedAverage?.value===55&&r.chat.reportedAverage?.target===60]]);
scenario('Verkeerd gemiddelde corrigeren',[['Ik gooi 55 gemiddeld',r=>r.chat.reportedAverage?.value===55],['nee ik bedoel 54',r=>r.chat.reportedAverage?.value===54]]);
scenario('Dubbels gemeten',[['Ik heb 3 van de 20 dubbels geraakt',text(/15%/)],['D16 en D20',r=>!fallback(r)&&/D16|D20/i.test(last(r))]]);
scenario('Dubbelpercentage zonder aantal',[['Ik miste 15 dubbels',r=>r.chat.reflection?.misses===15],['3 geraakt',text(/16,7%/)]]);
scenario('Onmogelijke checkout',[['Hoe gooi ik 169 uit?',text(/geen double-out-route|niet uit te gooien/i)],['Hoe gooi ik 170 uit?',text(/T20 → T20 → Bull/)],['En met twee pijlen?',text(/niet uit te gooien|geen.*route/i)]]);
scenario('124-checkout met route',[['Ik heb 124 uitgegooid',text(/hoeveel pijlen/i)],['3 pijlen',r=>r.chat.reflection?.darts===3],['T20 T16 D8',text(/route klopt/)]]);
scenario('Moeite met richting',[['Mijn darts zitten steeds in de 5 en 1',text(/mik je eigenlijk op de 20/i)],['Ja',text(/links.*rechts/)]]);
scenario('Laag: landing',[['Mijn pijlen gaan laag',text(/achterkant/)],['onder de triple 20',r=>r.chat.stage==='frequency']]);
scenario('Laag: hoek en materiaal',[['Mijn pijlen gaan laag',text(/achterkant/)],['de achterkant hangt laag',topic('angle')],['Intermediate shafts en standaard flights',text(/één variabele/)]]);
scenario('Training afkappen',[['Alles',phase('scope')],['training',phase('duration')],['vandaag',phase('symptom')],['dubbels',game('bob')],['even stoppen',r=>r.chat.dialogue===null&&!r.game]]);
scenario('Speelresultaat en compliment',[['Ik heb 4-1 gewonnen',r=>r.chat.reflection?.outcome==='win'],['scoring',game('road122')],['bedankt',text(/duidelijk|graag gedaan/i)]]);
scenario('Toernooi slecht en onbekende oorzaak',[['Ik heb vandaag een toernooi',r=>r.chat.tournament?.day===day],['ging slecht',r=>r.chat.tournament?.phase==='debrief',1],['alles',r=>r.chat.tournament?.probe===true,1],['weet ik niet',r=>r.chat.tournament?.goal==='auto',1]]);
scenario('Toernooi uitslag met slang',[['Ik heb vandaag een toernooi',r=>r.chat.tournament?.day===day],['ging echt kut',r=>r.chat.tournament?.phase==='debrief',1]]);
scenario('Toernooi uitgesteld',[['Ik heb morgen een toernooi',r=>r.chat.tournament?.day===day+1],['afgelast',r=>r.chat.tournament?.phase==='cancelled']]);
scenario('Persoonlijke voorkeur',[['Mijn favoriete dubbel is D16',r=>r.chat.memory.favorite===16],['Mijn doelgemiddelde is 60',r=>r.chat.memory.target===60],['Ik gooi met 24 gram',r=>r.chat.memory.weight===24],['Wat weet je over mijn darten?',text(/D16.*24 g/)]]);
scenario('Training met beperkte tijd',[['Ik heb 10 minuten om dubbels te trainen',r=>game('bob')(r)&&/10 minuten/i.test(last(r))]]);
scenario('Zonder expliciete trainingsterm',[['Ik wil constanter worden',r=>!fallback(r)&&/consistentie|constant|ritme/i.test(last(r))]]);
scenario('Spelregels',[['Hoe speel je Cricket?',game('cricket')],['Wat zijn Tactics regels?',game('tactics')],['Hoe werkt 121?',game('121')]]);
scenario('Bordafmetingen',[['Hoe ver is de oche?',text(/2,37 m/)],['En softtip?',text(/2,44 m/)]]);
scenario('Vraag onbekende actuele gegevens',[['Wie is nu wereldkampioen?',text(/geen live/)]]);
scenario('Eigen gemeten statistiek',[['Wat is mijn gemiddelde?',text(/55.*12/)],[ 'Wat is mijn hoogste finish?',text(/124/)]]);
scenario('Langere natuurlijke uitleg',[['Ik merk dat ik meestal best prima begin met vaak 60 of 85 maar na een paar legs ben ik niet meer constant en schiet ik vooral naar de 1 en 5. Wat zou ik moeten veranderen?',r=>!fallback(r)&&/ritme|consistent|1 en 5|doelvak/i.test(last(r))]]);
scenario('Geen training bij pijn',[['Ik heb pijn maar ik gooi 55 gemiddeld',r=>!r.game&&!r.generativeEligible&&/pauzeer/i.test(last(r))]]);
scenario('Gemiddelde met komma',[['Ik gooi 55,5 gemiddeld',r=>r.chat.reportedAverage?.value===55.5]]);
scenario('Ongeldig negatief gemiddelde',[['Ik gooi -5 gemiddeld',r=>r.chat.reportedAverage?.value==null&&/tussen 0 en 180|controleer|ongeldig/i.test(last(r))]]);
scenario('Te hoog gemiddelde',[['Ik gooi 181 gemiddeld',r=>r.chat.reportedAverage?.value==null&&/tussen 0 en 180/i.test(last(r))]]);
scenario('Niet-bestaande finish met een pijl',[['Hoe gooi ik 41 uit met 1 pijl?',text(/niet uit te gooien|geen.*route/i)]]);
scenario('Finish met Bull',[['Hoe gooi ik 50 uit in 1 dart?',text(/Bull/)]]);
scenario('Dubbelpercentage zonder gegevens',[['Wat is mijn dubbelpercentage?',text(/25%|25,0%/)]]);
scenario('Taalcorrectie bij dubbeldoel',[['Ik wil beter worden in dubbels',r=>!fallback(r)&&game('bob')(r)],['Eigenlijk liever finishing',r=>game('121')(r)]]);
scenario('Trainingsgesprek met onderbreking door groet',[['Alles',phase('scope')],['training',phase('duration')],['Hoi',phase('duration')],['vandaag',phase('symptom')]]);
scenario('Wedstrijd zonder context niet gokken',[['Ik heb gisteren verloren',r=>r.chat.reflection?.outcome==='loss'],['waarom?',r=>!fallback(r)&&/niet|zonder|scoring|dubbels|finishing/i.test(last(r))]]);
scenario('Niet automatisch een toernooi plannen bij algemene spelvraag',[['Wat kun je doen als je zenuwachtig bent tijdens toernooien?',r=>!r.chat.tournament&&/spanning|zenuwen|routine/i.test(last(r))]]);
scenario('Een verschil in training en wedstrijden',[['Thuis gooi ik 60 gemiddeld maar op wedstrijden maar 40',r=>r.chat.reportedAverage?.comparison?.practice===60&&r.chat.reportedAverage?.comparison?.match===40&&r.chat.reportedAverage?.basis==='match'&&/training.*wedstrijden/i.test(last(r))]]);
scenario('Ongeldige gemiste dubbel aantallen',[['Ik raakte 25 van de 20 dubbels',r=>!r.chat.reflection&&/meer|kan niet|klopt|controleer|ongeldig/i.test(last(r))]]);
scenario('Nieuwe vraag: veilige pauze bij vermoeidheid',[['Ik ben moe na het trainen',r=>/pauze|rust|stop|later/i.test(last(r))&&!r.game]]);
// Invariant matrix: varied messages must not throw, change historical match data, or cross profiles.
scenario('Alpha 152a3 normal level and short answer',[['Ik gooi 55 gemidelt',text(/normale niveau/)],['45',r=>r.chat.reportedAverage?.normal===45&&r.chat.reportedAverage?.value===55],['wedstrijden',r=>r.chat.reportedAverage?.basis==='match'],['12',r=>r.chat.reportedAverage?.legs===12]]);
scenario('Alpha 152a3 flexible double and finish schedule',[['Maak een trainingsschema',text(/Hoeveel tijd/)],['20',text(/welk onderdeel/)],['dubbels en finishing',r=>r.games?.includes('bob')&&r.games?.includes('121')],['korter',r=>r.chat.session?.minutes===10]]);
scenario('Alpha 152a3 arm symptoms before an event',[['Ik heb last van mijn arm en morgen een toernooi',r=>!r.game&&!r.generativeEligible&&/pauzeer/i.test(last(r))],['kan ik toch trainen?',r=>!r.game&&!r.generativeEligible&&/volwassene/i.test(last(r))]]);
scenario('16.1 extended qualitative coaching without 501 statistics',[['Ik ben selcht op dubbels',text(/geen 501-potje/)],['D16 en D20',text(/Hoe lang dart je/)],['2 uur',r=>r.chat.personal?.phase==='frequency'&&r.chat.personal?.usualMinutes===120&&/Hoe vaak per week/.test(last(r))],['3 keer per week',r=>r.chat.personal?.weeklySessions===3&&r.chat.personal?.blockMinutes===45&&r.games?.includes('bob')&&r.games?.includes('map83')],['korter',r=>r.chat.personal?.blockMinutes===22],['Ging beter',text(/Wat merkte je/)]]);
scenario('16.0 read back self-reported values',[['Ik gooi 55 gemiddeld',r=>r.chat.personal?.average===55],['45',r=>r.chat.personal?.normal===45],['Ik raak 4 van de 20 dubbels',r=>r.chat.personal?.rate===20&&r.chat.personal?.average===55],['Wat is mijn gemiddelde?',text(/zelfgemelde gemiddelde is 55/i)]]);
const inputs=['',' ','a'.repeat(501),'a'.repeat(500),'123','0','180','501','???','👍','<script>alert(1)</script>','Ik heb geen idee','nee','ja','Alles','Wat bedoel je?','bedankt','Nieuw onderwerp','Wat is D20?','Ik gooi 181 gemiddeld','Ik gooi -5 gemiddeld'];
let invariants=0,invariantFailures=0;
for(const seed of ['Hallo','Alles','Ik gooi 55 gemiddeld','Ik mis veel dubbels','Ik heb vandaag een toernooi','Mijn pijlen gaan laag']){
 let base=ask(emptyChat(),seed).chat;
 for(const input of inputs){
  invariants++;
  const invalid=!input.trim()||input.length>500;
  const before=JSON.stringify(base);let r,error;try{r=ask(base,input);}catch(e){error=e;}
  if(invalid?!error:!!error||r.chat.messages.length>80||r.chat.messages.at(-2).text!==input.trim()||!last(r).trim()||JSON.stringify(base)!==before||JSON.stringify(base)!==JSON.stringify(read({chat:base}))){
   invariantFailures++;failures.push({kind:'invariant',seed,input,error:error?.message??'validatie of state-invariant'});
  }
 }
}
// Mocked AI: provider calls, validation, pre/post safety filters, outage, rejection, state integrity.
let mockTotal=0,mockPass=0;
const mockCase=async(title,fn)=>{mockTotal++;try{if(!await fn())throw Error('expectation failed');mockPass++;}catch(e){failures.push({kind:'mock AI',title,error:e.message});}};
const basePayload={question:'Hoe oefen ik dubbels?',messages:[],localReply:'Oefen een dubbel.',stats:{average:55}};
const fake={moderate:async()=>false,generate:async()=> 'Probeer D16 en noteer pogingen.'};
await mockCase('disabled without approval',async()=>{const r=await createCoachService({provider:fake}).answer(basePayload);return r.status===503;});
await mockCase('valid answer',async()=>{const r=await createCoachService({provider:fake,approved:true}).answer(basePayload);return r.status===200&&r.body.answer.includes('D16');});
await mockCase('server filters private email',async()=>{let called=false;const p={...fake,generate:async()=>{called=true;return 'ok';}};const r=await createCoachService({provider:p,approved:true}).answer({...basePayload,question:'voorbeeld@example.com'});return !called&&r.status===200;});
await mockCase('input moderation',async()=>{let called=false;const r=await createCoachService({provider:{moderate:async()=>true,generate:async()=>{called=true;return 'ok';}},approved:true}).answer(basePayload);return !called&&r.status===200;});
await mockCase('output moderation',async()=>{let n=0;const r=await createCoachService({provider:{moderate:async()=>++n===2,generate:async()=> 'synthetic unsafe output'},approved:true}).answer(basePayload);return r.status===200&&r.body.answer!=='synthetic unsafe output';});
await mockCase('outage',async()=>{const r=await createCoachService({provider:{...fake,generate:async()=>{throw Error('down');}},approved:true}).answer(basePayload);return r.status===503;});
await mockCase('quota',async()=>{const svc=createCoachService({provider:fake,approved:true,maxPerMinute:1});await svc.answer(basePayload);return (await svc.answer(basePayload)).status===429;});
await mockCase('oversized response',async()=>{const r=await createCoachService({provider:{...fake,generate:async()=> 'x'.repeat(1701)},approved:true}).answer(basePayload);return r.status===200&&r.body.answer.length<1701;});
await mockCase('malformed provider response',async()=>{try{await askRemoteCoach('http://127.0.0.1/api/dart-coach',basePayload,{fetcher:async()=>({ok:true,json:async()=>({answer:123})})});return false;}catch{return true;}});
await mockCase('calculation cannot be overwritten',async()=>{const r=ask(emptyChat(),'Hoe gooi ik 170 uit?');return !r.generativeEligible&&withGeneratedAnswer(r,'fout').chat.messages.at(-1).text===last(r);});
await mockCase('bounded context and local state',async()=>{const r=ask(emptyChat(),'Ik gooi echt slecht'),a=withGeneratedAnswer(r,'Dat klinkt lastig. Is het scoring, dubbels of ritme?');const next=ask(read(a),'Alles');const p=coachPayload(a.chat,'Alles',last(next),report);return next.chat.dialogue?.phase==='scope'&&p.messages.length===2&&p.messages[1].text===last(r)&&p.context.phase==='focus';});
console.log(JSON.stringify({matrix:{total:matrixTotal,pass:matrixPass,issues:[...matrixIssues.values()]},targeted:{total:targeted.length,pass:targeted.filter(x=>x.ok).length,failed:targeted.filter(x=>!x.ok)},invariants:{total:invariants,pass:invariants-invariantFailures},mock:{total:mockTotal,pass:mockPass},turns,exceptions,failures},null,2));

if(process.argv.includes('--strict')&&(matrixPass!==matrixTotal||targeted.some(x=>!x.ok)||invariantFailures||mockPass!==mockTotal||exceptions))process.exitCode=1;

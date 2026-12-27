// Evidence-based, local coaching additions. Existing statistics/plan engines remain authoritative.
import {comparableLegs,calculateStatistics} from '../statistics/engine.js';
import {dayOf,localDay,periodReport,performanceLab,slicePeriod,personalCoach} from './performance.js';
const DAY=86400000;
const kinds=['Doel','Materiaal','Observatie','Toernooi'];
const validProfile=p=>typeof p==='string'&&/^[A-Za-z0-9_-]+$/.test(p);
export function notebookKey(p){if(!validProfile(p))throw Error('Ongeldig profiel.');return 'dartvibesnl-coachnotebook14-'+p;}
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
const time=t=>Number.isSafeInteger(t)&&t>0;
const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const targets=['25','Bull',...['S','D','T'].flatMap(r=>Array.from({length:20},(_,i)=>r+(i+1)))];
const outcomeNames={good:'goed',bad:'slecht',mixed:'wisselend',unknown:'onbekend'};
const focusNames={doubles:'dubbels',scoring:'scoring',finishing:'finishing',variation:'consistentie',auto:'afwisselend',balanced:'afwisselend'};
const validNote=n=>n&&validId(n.id)&&time(n.at)&&kinds.includes(n.kind)&&text(n.text,300)&&(n.event===undefined||typeof n.event==='string'&&/^\d+-(good|bad|mixed|unknown)-(doubles|scoring|finishing|variation|auto)$/.test(n.event));
const validTrial=t=>t&&validId(t.id)&&time(t.at)&&text(t.a,80)&&text(t.b,80)&&t.a.trim()!==t.b.trim()&&text(t.change,100)&&targets.includes(t.target)&&int(t.darts,1,300)&&int(t.hitsA,0,t.darts)&&int(t.hitsB,0,t.darts);
const empty=()=>({version:1,notes:[],trials:[],quiz:null});
function validate(d){if(!d||d.version!==1||!Array.isArray(d.notes)||d.notes.length>50||!d.notes.every(validNote)||!Array.isArray(d.trials)||d.trials.length>30||!d.trials.every(validTrial)||new Set(d.notes.map(x=>x.id)).size!==d.notes.length||new Set(d.trials.map(x=>x.id)).size!==d.trials.length||(d.quiz!==null&&(!d.quiz||!time(d.quiz.at)||!int(d.quiz.total,1,100)||!int(d.quiz.correct,0,d.quiz.total))))throw Error('Coachnotities ongeldig; bestaande gegevens blijven behouden.');return d;}
export function readNotebook(storage,p){const raw=storage.getItem(notebookKey(p));return raw===null?empty():validate(JSON.parse(raw));}
export function saveNotebook(storage,p,d){storage.setItem(notebookKey(p),JSON.stringify(validate(d)));return d;}
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
export function addNote(d,kind,content,now=Date.now(),id=uid()){const note={id,at:now,kind,text:String(content??'').trim()};if(!validNote(note))throw Error('Kies een soort notitie en voer 1–300 tekens in.');if(d.notes.length>=50)throw Error('Notebook vol. Verwijder eerst een oude notitie.');return validate({...d,notes:[note,...d.notes]});}
export function removeNote(d,id){return validate({...d,notes:d.notes.filter(n=>n.id!==id)});}
export function archiveTournament(d,event,now=Date.now(),id=uid()){
 if(!event||event.phase!=='complete'||!Object.hasOwn(outcomeNames,event.outcome)||!Object.hasOwn(focusNames,event.goal)||!Number.isInteger(event.day))throw Error('Rond de toernooireflectie eerst af.');
 const key=`${event.day}-${event.outcome}-${event.goal}`;if(d.notes.some(n=>n.event===key))return d;
 if(d.notes.length>=50)throw Error('Notebook vol. Verwijder eerst een oude notitie.');
 const date=new Date(event.day*DAY).toLocaleDateString('nl-NL',{timeZone:'UTC'});
 const note={id,at:now,kind:'Toernooi',text:`${date} · zelfgerapporteerd resultaat: ${outcomeNames[event.outcome]}. Trainingsfocus: ${focusNames[event.goal]}.`,event:key};
 return validate({...d,notes:[note,...d.notes]});
}
export function addTrial(d,input,now=Date.now(),id=uid()){
 const t={id,at:now,a:String(input.a??'').trim(),b:String(input.b??'').trim(),change:String(input.change??'').trim(),target:input.target,darts:input.darts,hitsA:input.hitsA,hitsB:input.hitsB};
 if(!validTrial(t))throw Error('Kies twee verschillende setups, één wijziging, hetzelfde doelvak en geldig aantal darts en treffers.');if(d.trials.length>=30)throw Error('Testarchief vol. Verwijder eerst een test.');return validate({...d,trials:[t,...d.trials]});
}
export function removeTrial(d,id){return validate({...d,trials:d.trials.filter(t=>t.id!==id)});}
export function trialReport(t){if(!validTrial(t))throw Error('Ongeldige materiaaltest.');const rateA=100*t.hitsA/t.darts,rateB=100*t.hitsB/t.darts;return {rateA,rateB,delta:rateB-rateA,summary:t.darts<30?'Kleine steekproef; verschil kan toeval zijn.':'Dit is één handmatig ingevoerde vergelijking, geen bewijs dat het materiaal de oorzaak is.'};}
// Group only exact like-for-like tests; do not merge unrelated targets or setups.
export function trialSeries(trials){
 const groups=new Map();
 for(const t of trials){if(!validTrial(t))continue;const key=JSON.stringify([t.a,t.b,t.change,t.target]);const g=groups.get(key)??{a:t.a,b:t.b,change:t.change,target:t.target,tests:0,darts:0,hitsA:0,hitsB:0};g.tests++;g.darts+=t.darts;g.hitsA+=t.hitsA;g.hitsB+=t.hitsB;groups.set(key,g);}
 return [...groups.values()].map(g=>({...g,rateA:100*g.hitsA/g.darts,rateB:100*g.hitsB/g.darts})).sort((a,b)=>b.tests-a.tests);
}
export function journalNotes(notes,{kind='',query=''}={}){
 const q=String(query).trim().toLocaleLowerCase('nl-NL');
 return notes.filter(n=>validNote(n)&&(!kind||n.kind===kind)&&(!q||(n.text+' '+n.kind).toLocaleLowerCase('nl-NL').includes(q))).sort((a,b)=>b.at-a.at);
}
export function matchReplay(snapshot,profile,id){
 const selected=reviewMatches(snapshot,profile).find(m=>m.id===id);if(!selected)return [];
 return comparableLegs(snapshot,profile).legs.filter(r=>selected.legIds.includes(r.leg.id)).map(({leg,sequence})=>{
  let rest=501;return {id:leg.id,at:recency(leg),darts:leg.darts,win:leg.win,visits:sequence?.map((v,i)=>{const before=rest;rest-=v.score;return {number:i+1,before,score:v.score,rest,darts:v.dartCount,bust:!!v.bust};})??null};
 }).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
export function recordQuiz(d,correct,total,now=Date.now()){return validate({...d,quiz:{at:now,correct,total}});}
export function progressReview(snapshot,profile,today=localDay()){
 const p=periodReport(snapshot,profile,30,today),c=p.current,b=p.previous;
 const comparable=c.legs>=5&&b.legs>=5,doubles=c.doubleAttempts>=20&&b.doubleAttempts>=20;
 const recent=performanceLab(slicePeriod(snapshot,profile,today-29,today),profile),coach=personalCoach(recent,'auto');
 return {current:c,previous:b,avgDelta:comparable?p.delta:null,doubleDelta:doubles?c.doubleRate-b.doubleRate:null,unknownDates:p.unknownDates,coach,goal:coach.focus==='balanced'?'auto':coach.focus,gameIds:({doubles:['bob','121'],scoring:['road122','score'],finishing:['121','170'],variation:['road122','121'],balanced:['road122','bob','121']})[coach.focus]};
}
const recency=l=>Number.isFinite(l.timestamp)&&l.timestamp>0?l.timestamp:(dayOf(l.date)??-1)*DAY;
export function reviewMatches(snapshot,profile){
 const rows=comparableLegs(snapshot,profile).legs,groups=new Map();
 for(const row of rows){const l=row.leg,id=l.matchId?'match:'+l.matchId:'leg:'+l.id;if(!groups.has(id))groups.set(id,{id,rows:[],last:-Infinity});const g=groups.get(id);g.rows.push(row);g.last=Math.max(g.last,recency(l));}
 return [...groups.values()].sort((a,b)=>b.last-a.last||a.id.localeCompare(b.id)).slice(0,20).map(g=>({id:g.id,label:(g.last>=0?new Date(g.last).toLocaleDateString('nl-NL',{timeZone:'UTC'}):'Datum onbekend')+' · '+g.rows.length+' '+(g.rows.length===1?'leg':'legs'),legIds:g.rows.map(x=>x.leg.id)}));
}
export function matchReview(snapshot,profile,id){
 const selected=reviewMatches(snapshot,profile).find(m=>m.id===id);if(!selected)return null;
 const rows=comparableLegs(snapshot,profile).legs.filter(r=>selected.legIds.includes(r.leg.id));
 const lab=performanceLab({...snapshot,legs:rows.map(r=>r.leg)},profile),s=lab.stats;
 let scoring=0,checkout=0,checkoutBusts=0;
 for(const {sequence} of rows){if(!sequence)continue;let rest=501;for(const visit of sequence){if(rest>170)scoring++;else{checkout++;if(visit.bust)checkoutBusts++;}rest-=visit.score;}}
 const missed=s.doubleAttempts?s.doubleAttempts-s.doubleHits:null;
 let focus='auto',reason='Onvoldoende detail voor een duidelijke zwakte. Kies een gevarieerde oefening.';
 if(s.doubleAttempts>=5&&s.doubleRate<25){focus='doubles';reason='In deze selectie zijn relatief weinig geregistreerde dubbels geraakt. Oefen een paar verschillende dubbels; de steekproef kan klein zijn.';}
 else if(checkout>=3&&checkoutBusts>0){focus='finishing';reason='Er zijn geregistreerde busts in de finishfase. Bekijk reststanden en probeer 121 met gecontroleerde routes.';}
 else if(scoring>=10&&lab.score60Rate!==null&&lab.score60Rate<50){focus='scoring';reason='Minder dan de helft van de bekende beurten scoort 60 of meer; dit omvat ook finishbeurten. Vergelijk scoring met een aparte oefening.';}
 return {label:selected.label,stats:s,scoring,checkout,checkoutBusts,missed,reason,focus,game:({doubles:'bob',finishing:'121',scoring:'road122',auto:'road122'})[focus],note:'Analyse van geregistreerde vergelijkbare 501-legs, niet noodzakelijk een complete wedstrijd. Zonder doelvakregistratie zijn gemiste targets of bedoelde checkoutroutes niet vast te stellen.'};
}
export const quizQuestions=[
 ['Hoe hoog hangt het midden van de bull bij steel-tip?',['1,73 m','2,37 m','2,93 m'],0,'De bullhoogte bedraagt 1,73 m.'],
 ['Hoe ver staat de oche horizontaal van het voorvlak van het steel-tipbord?',['2,93 m','2,37 m','1,73 m'],1,'Horizontaal 2,37 m; diagonaal 2,93 m.'],
 ['Wat is T19 waard?',['38','59','57'],2,'19 × 3 = 57.'],
 ['Welke route finisht 170?',['T20, T20, Bull','T20, T19, D20','T20, T20, D20'],0,'60 + 60 + 50 = 170.'],
 ['Wat gebeurt er als je bij double-out op 1 overblijft?',['Je wint','Bust: de beurt vervalt','Je speelt verder op 1'],1,'Bij double-out is 1 geen geldige rest.'],
 ['Hoeveel marks sluit een nummer in standaard Cricket?',['2','4','3'],2,'Drie marks; een triple levert drie op.'],
 ['Hoeveel is de rode bull?',['50','25','60'],0,'Binnenbull 50, buitenbull 25.'],
 ['Hoeveel levert een single in Road to 10 op het doelvak op?',['3','1','2'],1,'Single +1, dubbel +2, triple +3, mis −1.'],
 ['Wat gebeurt er in Halve-It na drie missers op het doelvak?',['+40','Niets','Score halveert'],2,'Een ronde zonder geldige treffer halveert je score.'],
 ['Wat is het gemiddelde bij 501 uit in 15 darts?',['100,20','75,15','90,00'],0,'501 ÷ 15 × 3 = 100,20.'],
 ['Welk getal is een bogey voor drie darts double-out?',['160','169','170'],1,'169 heeft geen geldige route in maximaal drie darts.'],
 ['Wat bewijst één betere materiaaltest?',['De oorzaak staat vast','De setup is altijd beter','Alleen het verschil in die test'],2,'Herhaal vergelijkbare tests; één uitslag bewijst geen oorzaak.']
];

const fmt=n=>n==null?'onbekend':Number(n).toLocaleString('nl-NL',{maximumFractionDigits:2});
// Explicit questions only: factual requests and ordinary conversation keep their existing routes.
export function developmentAnswer(raw,{snapshot,profile,notebook,today=localDay()}={}){
 const t=String(raw??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 if(/^(onthoud|bewaar als notitie)\b/.test(t)){
  const draft=String(raw).replace(/^(onthoud(?: dat)?|bewaar als notitie)\s*/i,'').trim().slice(0,300);if(!draft)return {text:'Wat wil je over je darttraining onthouden? In het Notebook kun je een doel, materiaal of observatie opslaan.',labTab:'notebook'};
  return {text:'Ik heb een notitievoorstel klaarstaan. Kies in het Notebook de soort en bevestig het opslaan; alleen dit lokale spelersprofiel bewaart de notitie.',labTab:'notebook',noteDraft:draft};
 }
 if(/\b(quiz me|overhoor me|darts academy quiz|dartsquiz|darts quiz|geef (een |mij een )?quiz|toets me)\b/.test(t)||t==='quiz')return {text:'De Darts Academy Quiz heeft 12 vragen over de regels, bordafmetingen, scoring en finishes. Na iedere vraag krijg je uitleg.',labTab:'quiz'};
 if(/\b(mijn voortgang|hoe gaat mijn ontwikkeling|ben ik beter geworden|hoeveel ben ik verbeterd|adaptief trainingsplan)\b/.test(t)){
  if(!snapshot||!profile)return {text:'Er zijn nu geen betrouwbare statistieken beschikbaar. Open Voortgang om je opgeslagen resultaten te bekijken.',labTab:'progress'};
  const r=progressReview(snapshot,profile,today);return {text:`Je laatste 30 dagen: ${r.current.legs} vergelijkbare 501-legs, AVG ${fmt(r.current.average)}; vorige 30 dagen: ${r.previous.legs} legs, AVG ${fmt(r.previous.average)}. ${r.avgDelta===null?'Voor een AVG-vergelijking zijn minimaal vijf legs per periode nodig.':`Verschil: ${fmt(r.avgDelta)} gemiddeld.`} ${r.coach.evidence.join(' ')} De coach kan een trainingsfocus voorstellen, maar een verschil bewijst niet dat een oefening de oorzaak is.`,labTab:'progress',games:r.gameIds};
 }
 if(/\b(analyseer (mijn |de )?(laatste )?(wedstrijd|leg)|laatste wedstrijd analyse|match review|wedstrijdanalyse)\b/.test(t)){
  const m=snapshot&&profile?reviewMatches(snapshot,profile)[0]:null,r=m?matchReview(snapshot,profile,m.id):null;
  return r?{text:`Laatste geregistreerde selectie: ${r.label}; AVG ${fmt(r.stats.average)}, First 9 ${fmt(r.stats.firstNineAverage)}, geregistreerde dubbels ${r.stats.doubleAttempts?`${r.stats.doubleHits}/${r.stats.doubleAttempts}`:'onbekend'}. ${r.reason} ${r.note}`,labTab:'review',game:r.game}:{text:'Ik zie nog geen vergelijkbare geregistreerde 501-leg om te beoordelen. Speel eerst een leg met score-invoer.',labTab:'review'};
 }
 if(/\b(mijn materiaaltest|materiaaltests|vergelijk mijn setups|a\/b-test|a b test)\b/.test(t)){
  const trial=notebook?.trials?.[0];if(!trial)return {text:'Er is nog geen A/B-test opgeslagen. Vergelijk twee setups op hetzelfde doelvak met evenveel darts en één wijziging. Noteer de echte treffers in Materiaaltest.',labTab:'equipment'};
  const r=trialReport(trial);return {text:`Laatste handmatige test: ${trial.a} versus ${trial.b}, ${trial.target}, ${trial.darts} darts per setup. A: ${fmt(r.rateA)}% raak, B: ${fmt(r.rateB)}%. ${r.summary}`,labTab:'equipment'};
 }
 if(/\b(wat (weet|onthoud) je nog|mijn notities|mijn dartdoel|mijn notebook|wat is mijn doel)\b/.test(t)){
  const ns=notebook?.notes??[],selected=/\bmateriaal\b/.test(t)?ns.filter(n=>n.kind==='Materiaal'):/\bdoel\b/.test(t)?ns.filter(n=>n.kind==='Doel'):ns;
  return {text:selected.length?'Recent opgeslagen lokale dartnotities:\n'+selected.slice(0,4).map(n=>'• '+n.kind+': '+n.text).join('\n'):'Je hebt nog geen passende notities opgeslagen in het Notebook.',labTab:'notebook'};
 }
 return null;
}

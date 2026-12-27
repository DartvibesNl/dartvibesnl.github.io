// A single active tournament journey, stored with the local profile's conversation.
import {dayOf,localDay} from './performance.js';
const DAY=86400000;
const GOALS=['doubles','scoring','finishing','variation','auto'];
const OUTCOMES=['unknown','good','bad','mixed'];
const PHASES=['scheduled','debrief','complete','cancelled'];
const LABELS={doubles:'dubbels',scoring:'scoring',finishing:'finishing',variation:'consistentie en wedstrijdroutine',auto:'afwisselend trainen'};
const PLANS={
 doubles:{text:'Bob’s 27: noteer pogingen en treffers per dubbel. Daarna 121 Challenge: oefen de setup en laatste dubbel. Sluit eventueel af met 501 om de routine toe te passen.',game:'bob'},
 scoring:{text:'Road to 10 op 20 en 19: vergelijk je raakpercentage. Daarna één ronde 9 min 60+: tel je 60+ beurten. Sluit eventueel af met 501 en vergelijk je first 9.',game:'road122'},
 finishing:{text:'121 Challenge: kies vooraf je route en noteer waar de finish strandt. Oefen daarna een paar verschillende finishes met 170 Big Fish en een dubbelronde met Bob’s 27.',game:'121'},
 variation:{text:'Road to 10: houd een rustig, herhaalbaar ritme aan. Daarna een korte 121 Challenge met dezelfde voorbereiding per beurt. Probeer die routine eventueel in 501.',game:'road122'},
 auto:{text:'Kies een korte ronde Road to 10, een dubbelronde en een paar 121-finishes. Kijk welk onderdeel het lastigst is voordat je meer gaat oefenen.',game:'road122'}
};
export const tournamentGoalLabel=goal=>LABELS[goal]??'';
export const tournamentPlan=goal=>PLANS[goal]??null;
export function checkedTournament(value){
 if(value==null)return null; // older Alpha 1 saves have no tournament field
 if(!value||!PHASES.includes(value.phase)||!Number.isInteger(value.day)||value.day<0||value.day>2932896||typeof value.confirmed!=='boolean'||!OUTCOMES.includes(value.outcome)||!(value.goal===null||GOALS.includes(value.goal)))throw Error('Toernooigeheugen is beschadigd.');
 if((value.phase==='complete')!==(value.goal!==null))throw Error('Ongeldig toernooiplan.');
 return {phase:value.phase,day:value.day,confirmed:value.confirmed,outcome:value.outcome,goal:value.goal,...(value.phase==='debrief'&&value.probe===true?{probe:true}:{}),...(value.phase==='scheduled'&&GOALS.includes(value.prepFocus)?{prepFocus:value.prepFocus}:{})};
}
const format=day=>new Date(day*DAY).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
function parseDay(raw,t,today){
 const iso=raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);if(iso)return dayOf(iso[1]);
 const numeric=raw.match(/\b(\d{1,2})[-/](\d{1,2})(?:[-/](\d{4}))?\b/);if(numeric){const y=numeric[3]||new Date(today*DAY).getUTCFullYear();let d=dayOf(`${numeric[1]}-${numeric[2]}-${y}`);if(d!==null&&d<today&&!numeric[3])d=dayOf(`${numeric[1]}-${numeric[2]}-${Number(y)+1}`);return d;}
 const named=t.match(/\b(\d{1,2}) (januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december|jan|feb|mrt|apr|jun|jul|aug|sep|okt|nov|dec)(?: (\d{4}))?\b/);
 if(named){const names=['jan','feb','maa','apr','mei','jun','jul','aug','sep','okt','nov','dec'];const month=names.indexOf(named[2]==='mrt'?'maa':named[2].slice(0,3))+1;const y=named[3]||new Date(today*DAY).getUTCFullYear();let d=dayOf(`${named[1]}-${month}-${y}`);if(d!==null&&d<today&&!named[3])d=dayOf(`${named[1]}-${month}-${Number(y)+1}`);return d;}
 if(/\bovermorgen\b/.test(t))return today+2;
 if(/\bmorgen\b/.test(t))return today+1;
 if(/\bvandaag\b/.test(t))return today;
 if(/\bgisteren\b/.test(t))return today-1;
 const weekdays=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];const w=weekdays.findIndex(d=>new RegExp(`\\b${d}\\b`).test(t));
 if(w>=0){const offset=(w-new Date(today*DAY).getUTCDay()+7)%7;return today+offset+(/\bvolgende\b/.test(t)&&offset===0?7:0);}
 return null;
}
function focusOf(t){
 // Prefer the explicitly reported difficulty, not the mere mention of a strong area.
 const groups=[['doubles',/\b(dubbel(?:s|en)?|double(?:s)?|d\d{1,2}|tops)\b/],['finishing',/\b(finish(?:es|ing)?|checkout(?:s)?|uitgooien|uitchecken|routes?)\b/],['scoring',/\b(scoring|score(?:s|n)?|scoor(?:de|den|t)?|gemiddelde|avg|triple(?:s)?|lage beurten|26)\b/],['variation',/\b(zenuw(?:en|achtig)|spanning|druk|ritme|wisselende beurten|consistentie|concentratie|focus|stress)\b/]];
 const clauses=t.split(/\b(?:maar|alleen|behalve|echter)\b/);const preferred=clauses.length>1?clauses.at(-1):t;
 const found=groups.filter(([,r])=>r.test(preferred));return found.length===1?found[0][0]:found.length>1?'auto':null;
}
function outcomeOf(t){
 if(/\b(niet goed|niet zo goed|niet zo lekker|ging slecht|slecht|verschrikkelijk|waardeloos|bagger|kut|dramatisch|verloren|tegenvallend|tegengevallen)\b/.test(t))return 'bad';
 if(/\b(wisselend|matig|ging wel|redelijk|gemengd|kon beter)\b/.test(t))return 'mixed';
 if(/\b(goed|gewonnen|prima|lekker|top|super)\b/.test(t))return 'good';return null;
}
export function tournamentPrompt(event,today=localDay()){
 if(!event||event.phase!=='scheduled'||today<=event.day)return null;
 return event.confirmed?'Hoe ging je toernooi? Waar ben je tevreden over en wat was lastig?':'Hoe ging je toernooi? Heb je het al gespeeld, of staat het nog op de planning?';
}
function preparation(event,report,chosen=null){
 const suggested=report?.coach?.focus;const goal=chosen||event.prepFocus||(GOALS.includes(suggested)?suggested:suggested==='balanced'?'auto':null)||'auto';
 const advice={doubles:'Oefen kort een paar vertrouwde dubbels met Bob’s 27 en daarna enkele finishes met 121.',scoring:'Begin met een korte Road to 10 op 20 en 19 en speel eventueel een rustige 501-leg.',finishing:'Oefen enkele bekende checkoutroutes met 121, inclusief je favoriete dubbels.',variation:'Oefen je vaste worpritme in een korte Road to 10 en neem dat mee naar 501.',auto:'Warm rustig op met wat scoring op 20 en 19, een paar vertrouwde dubbels en enkele finishes.'}[goal];
 const why=chosen?'Dat sluit aan bij het onderdeel dat je noemt.':suggested&&suggested!=='balanced'?'Je bestaande coachanalyse geeft deze trainingsfocus aan.':'Zonder specifieke zwakte is afwisseling een goede start.';
 return {text:`Voor je toernooi: ${advice} ${why} Houd het ontspannen, neem pauze en verander vlak voor de wedstrijd niet onnodig je hele setup. ${event.confirmed?`Ik onthoud ${format(event.day)} en vraag na die dag hoe het ging wanneer je de coach opent.`:'Wanneer is het toernooi? Ik vraag de volgende dag of je al gespeeld hebt, tenzij je een andere datum opgeeft.'} Waar wil je vooral vertrouwen in krijgen: scoring, dubbels of finishing?`,game:PLANS[goal].game,event:{...event,prepFocus:goal}};
}
// A bounded, optional final-week schedule generated from the existing event; no second calendar save.
export function tournamentSchedule(event,today=localDay()){
 if(!event||event.phase!=='scheduled'||!event.confirmed||!Number.isInteger(today)||today>event.day)return [];
 const goal=GOALS.includes(event.prepFocus)?event.prepFocus:'auto',focusGame=PLANS[goal].game,rows=[];
 for(let day=Math.max(today,event.day-6);day<=event.day;day++){
  const remaining=event.day-day;
  if(remaining===0)rows.push({day,title:'Toernooidag',detail:'Optioneel rustig opwarmen op vertrouwde vakken; daarna je normale wedstrijdroutine.',game:null});
  else if(remaining===1)rows.push({day,title:'Rust of korte warming-up',detail:'Geen nieuwe materiaalsetup vlak voor het toernooi. Neem rust als je dat wilt.',game:null});
  else if(remaining===3||remaining===5)rows.push({day,title:'Rust / vrij kiezen',detail:'Een rustdag of een korte oefening naar keuze; niets verplicht.',game:null});
  else if(remaining===2)rows.push({day,title:'Wedstrijdritme',detail:'Pas je vaste routine toe in een 501-leg, als je daar zin in hebt.',game:'solo'});
  else rows.push({day,title:'Focus: '+LABELS[goal],detail:PLANS[goal].text,game:focusGame});
 }
 return rows;
}
function finish(event,goal){return {event:{...event,phase:'complete',goal},game:PLANS[goal].game,text:`Op basis van jouw terugblik kies ik ${LABELS[goal]} als trainingsfocus. ${PLANS[goal].text} Kies één oefening als je weinig tijd hebt; je hoeft niet alles achter elkaar te doen. Dit is een voorstel op basis van wat jij vertelt, geen gemeten toernooi-analyse. Je kunt dit opslaan in Mijn trainingsplan. Welke concrete situatie wil je de volgende keer beter aanpakken?`};}
export function tournamentTurn(event,raw,t,report,today=localDay()){
 const mention=/\b(toernooi|toernooien|tournooi|tournament|kampioenschap)\b/.test(t);
 const date=parseDay(raw,t,today),focus=focusOf(t),outcome=outcomeOf(t);
 const postpone=/\b(uitgesteld|verplaatst|gaat niet door|afgelast|geannuleerd|nog niet gespeeld)\b/.test(t)||event?.phase==='scheduled'&&/^(?:nog niet|nog niet geweest)$/.test(t);
 const explicitResult=/\b(ging|was|gegaan|gespeeld|verloren|gewonnen|uitgeschakeld|resultaat|afgelopen)\b/.test(t)&&!!outcome;
 const active=event&&['scheduled','debrief'].includes(event.phase);
 if(/\b(geen toernooi|niet naar (het|een) toernooi)\b/.test(t)&&!active)return null;
 if(active&&(postpone||/\b(sla over|laat maar|stop terugblik)\b/.test(t))){
  if(date!==null&&date>=today&&!/\b(afgelast|geannuleerd|gaat niet door)\b/.test(t))return {event:{phase:'scheduled',day:date,confirmed:true,outcome:'unknown',goal:null,...(event.prepFocus?{prepFocus:event.prepFocus}:{})},text:`Prima, ik verplaats het terugkommoment naar na ${format(date)}.`,game:null};
  if(/\b(nog niet|uitgesteld|verplaatst)\b/.test(t))return {event:{phase:'scheduled',day:today,confirmed:false,outcome:'unknown',goal:null},text:'Duidelijk, nog niet gespeeld. Wanneer is het nu? Zolang ik geen datum heb, vraag ik op een volgende dag alleen of het al geweest is.',game:null};
  return {event:{...event,phase:'cancelled',goal:null},text:'Ik sluit deze terugblik af. Je bestaande trainingsplan blijft staan.',game:null};
 }
 if(event?.phase==='complete'&&/\b(toernooiplan|trainingsplan voor (het |mijn )?toernooi)\b/.test(t))return finish(event,event.goal);
 // A general question or answer about tournaments is not an event scheduling instruction.
 const singular=/\b(?:toernooi|tournooi|tournament|kampioenschap)\b/.test(t);
 const eventObject=/\b(?:ik heb|ik speel|ik doe mee(?: aan)?|ik ga naar|ik moet naar|ik start)\s+(?:(?:een|het|mijn|dit|volgend|volgende|eerste|nieuw|nieuwe|ander|andere|morgen|vandaag|overmorgen|zaterdag|zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|op|de|\d{1,4}|januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\s+){0,8}(?:toernooi|tournooi|tournament|kampioenschap)\b/.test(t);
 const newEvent=singular&&(eventObject||/\bmijn (?:volgende|eerste|nieuwe) toernooi\b/.test(t)||/^(?:een |mijn |het |volgend |nieuw |ander )?(?:toernooi|tournooi|tournament|kampioenschap)(?: (?:morgen|vandaag|overmorgen|zaterdag|zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|op|is|staat|voorbereiding|plannen|\d).*)?$/.test(t));
 const scheduling=newEvent||/\b(datum|plaatsgevonden|is op|is pas|staat op|het is|toernooi is)\b/.test(t)||/^(vandaag|morgen|overmorgen|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|volgende (maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)|\d{1,4} \d{1,2}( \d{1,4})?)$/.test(t);
 if(active&&event.phase==='scheduled'&&scheduling&&date!==null&&!explicitResult&&date>=today){return preparation({...event,day:date,confirmed:true},report,focus);}
 if(newEvent&&(!active||/\b(nieuw|volgend|ander)\b/.test(t))&&!explicitResult){return preparation({phase:'scheduled',day:date??today,confirmed:date!==null,outcome:'unknown',goal:null},report,focus);}
 if((mention&&explicitResult&&!active&&/\b(?:ik|mijn|ons|het)\b/.test(t))||(active&&event.phase==='scheduled'&&(explicitResult||(today>event.day&&outcome)))){
  const next={phase:'debrief',day:event?.phase==='scheduled'?event.day:(date??today),confirmed:true,outcome:outcome??'unknown',goal:null};
  if(focus&&outcome!=='good')return finish(next,focus);
  return {event:next,game:null,text:outcome==='good'?'Mooi dat het goed ging. Wat werkte het beste — scoring, dubbels, finishing of je wedstrijdroutine? En wat wil je nog verbeteren?':outcome==='mixed'?'Welke onderdelen gingen goed en waar verloor je kansen: scoring, dubbels, finishing of spanning?':'Jammer dat het niet liep zoals je hoopte. Waar ging het vooral mis: scoring, dubbels, finishing of spanning tijdens de wedstrijd? Was het de hele dag of vooral bepaalde legs?'};
 }
 if(active&&event.phase==='debrief'){
  if(event.probe){
   if(/\b(niet op (?:een|de) finish|kwam niet op|geen finish|liep achter|al achter|lage scores|te weinig punten)\b/.test(t))return finish(event,'scoring');
   if(/\b(wel op (?:een|de) finish|eerste op (?:een|de) finish|als eerste op|dubbel(?:s|en)? gemist|miste de dubbel)\b/.test(t))return finish(event,'doubles');
  }
  if(focus)return finish(event,focus);
  if(/\b(alles|allebei|beide|allemaal|alles eigenlijk|weet ik niet|weet het niet|weet niet|geen idee|geen id|kweenie|weetnie|idk|niets|niks)\b/.test(t))return event.probe?finish(event,'auto'):{event:{...event,probe:true},game:null,text:'Laten we het kleiner maken: kwam je meestal als eerste op een finish, of liep je al achter door lage scores? Als je het niet weet, kunnen we een afwisselend plan maken. Zeg dan “afwisselend”.'};
  if(/\b(afwisselend|alle onderdelen)\b/.test(t))return finish(event,'auto');
 }
 if(active&&event.phase==='scheduled'&&today<=event.day&&focus&&/\b(vooral|oefenen|trainen|vertrouwen|voorbereiding)\b/.test(t))return preparation(event,report,focus);
 if(active&&event.phase==='scheduled'&&tournamentPrompt(event,today)&&/^(hoi|hey|hallo|yo|hi|hello)$/.test(t))return {event,game:null,text:tournamentPrompt(event,today)};
 return null;
}

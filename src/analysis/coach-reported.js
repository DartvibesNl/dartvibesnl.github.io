// Self-reported match/training information is conversation context, never a score save.
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const n='(\\d{1,3}(?:[.,]\\d{1,2})?)';
const avg='(?:gemiddeld(?:e)?|gemideld(?:e)?|gemiddelt|gemidelt|gemmideld|gem\\.?|avg|average)';
const numeric=s=>Number(String(s).replace(',','.'));
const validAvg=v=>Number.isFinite(v)&&v>=0&&v<=180;
const fmt=v=>v.toLocaleString('nl-NL',{maximumFractionDigits:2});
const validBasis=v=>['unknown','match','practice','both'].includes(v);
export function checkedReportedAverage(v){
 if(!v||typeof v!=='object')return null;
 const value=validAvg(v.value)?v.value:null,target=validAvg(v.target)?v.target:null,previous=validAvg(v.previous)?v.previous:null;
 if(value===null&&target===null)return null;
 return {value,target,previous,...(validAvg(v.normal)?{normal:v.normal}:{}),basis:validBasis(v.basis)?v.basis:'unknown',legs:Number.isInteger(v.legs)&&v.legs>=1&&v.legs<=10000?v.legs:null,...(validAvg(v.comparison?.match)&&validAvg(v.comparison?.practice)?{comparison:{match:v.comparison.match,practice:v.comparison.practice}}:{})};
}
const blank=()=>({value:null,target:null,previous:null,basis:'unknown',legs:null});
function tagged(t){
 const m=t.match(new RegExp('(?:^|\\b)'+n+'\\s*'+avg+'\\b|\\b'+avg+'(?:\\s+(?:is|van|rond|ongeveer|op))?\\s*[:=]?\\s*'+n+'\\b','i'));
 return m?numeric(m[1]??m[2]):null;
}
function basis(t){
 const match=/\b(wedstrijd(?:en|jes)?|toernooi(?:en)?|competitie)\b/.test(t),practice=/\b(training(?:en)?|trainen|thuis|oefenen)\b/.test(t);
 return match&&practice||/^(?:beide samen|allebei samen|samen|gecombineerd)[.!]?$/.test(t)?'both':match?'match':practice?'practice':'unknown';
}
function legs(t){const m=t.match(/\b(\d{1,5})\s+legs?\b/);return m&&Number(m[1])>=1&&Number(m[1])<=10000?Number(m[1]):null;}
const reported=v=>v?.value!==null&&v?.value!==undefined?fmt(v.value)+' gemiddeld':null;
const scope=v=>v.basis==='match'?'in wedstrijden':v.basis==='practice'?'tijdens training':v.basis==='both'?'over training en wedstrijden samen':'';
function ask(v){
 if(v.basis==='unknown')return (validAvg(v.normal)?'':'Wat is je normale niveau (gemiddelde)? ')+'Is dat meestal in wedstrijden of tijdens het trainen?';
 if(v.legs===null)return 'Over ongeveer hoeveel legs is dit gemiddelde gemeten?';
 return 'Waar verlies je volgens jou de meeste punten: lage scoringbeurten of gemiste dubbels?';
}
function measured(report){const s=report?.lab?.stats;return s?.legs>0&&Number.isFinite(s.average)?' In de app staat apart '+fmt(s.average)+' gemiddeld over '+s.legs+' vergelijkbare 501-legs.': '';}
function response(v,text,extra={}){return {reportedAverage:v,topic:'scoring',stage:'followup',text,...extra};}
export function reportedAverageTurn(chat,raw,report){
 const t=normalize(raw),old=checkedReportedAverage(chat.reportedAverage),current=old&&chat.topic==='scoring'?old:null,last=chat.messages.at(-1)?.text??'';
 // Do not steal explicit tournament scheduling, mathematical or distinct stat/route requests.
 if(/\b(toernooi|tournooi|tournament|kampioenschap|als ik|stel dat|bereken(?:en)?|first ?9|first nine|eerste negen|dubbelpercentage|checkoutpercentage|restscore|uitgooien|checken)\b/.test(t)||/\b(501|301|701)\b.*\b(in|met)\s+\d+\s+(?:darts?|pijl(?:en)?)\b/.test(t))return null;
 // The sign is meaningful; never silently turn a negative into a positive score.
 const invalid=()=>({topic:'scoring',stage:'followup',reportedAverage:current,text:'Bedoel je een 3-dart average tussen 0 en 180? Controleer het getal even.'});
 if(new RegExp('-\\s*\\d+(?:[.,]\\d+)?\\s*'+avg+'\\b|'+avg+'\\s*(?:(?:is|van|rond|ongeveer|op)\\s+)?[:=]?\\s*-\\s*\\d+','i').test(t))return invalid();
 if(current&&current.value!==null){
  const correction=t.match(new RegExp('^(?:nee[ ,]+)?(?:ik bedoel|bedoel|correctie|het is|moest zijn)\\s+(-?\\d+(?:[.,]\\d+)?)\\s*(?:'+avg+')?[.!?]?$','i'));
  if(correction){const v=numeric(correction[1]);if(!validAvg(v))return invalid();const {comparison,...base}=current;const next={...base,value:v};return response(next,'Duidelijk, ik corrigeer je gemelde gemiddelde naar '+fmt(v)+'. '+ask(next));}
 }
 // Do not collapse two explicitly different averages into a combined average.
 const split=t.split(/\bmaar\b/),first=split[0],rest=split.slice(1).join(' maar ');
 if(split.length>1&&new RegExp(avg,'i').test(t)&&['match','practice'].includes(basis(first))&&['match','practice'].includes(basis(rest))&&basis(first)!==basis(rest)){
  const readPart=part=>{const values=part.match(/-?\d+(?:[.,]\d+)?/g);return tagged(part)??(values?.length===1?numeric(values[0]):null);};
  const a=readPart(first),b=readPart(rest);
  if(a!==null&&b!==null){
   if(!validAvg(a)||!validAvg(b))return invalid();
   const comparison={ [basis(first)]:a,[basis(rest)]:b };
   const v={...blank(),value:comparison.match,target:current?.target??null,basis:'match',comparison};
   return response(v,'Je meldt '+fmt(comparison.practice)+' gemiddeld tijdens training en '+fmt(comparison.match)+' in wedstrijden. Ik houd die apart, zonder ze als één gemiddelde te behandelen. Over ongeveer hoeveel legs is dit wedstrijdgemiddelde gemeten?');
  }
 }
 const taggedValue=tagged(t);
 const requestedTarget=t.match(/\b(?:en )?(?:(?:ik )?wil(?: graag)? (?:naar|richting)|doel(?:gemiddelde)? (?:is|van)|streven naar)\s+(-?\d+(?:[.,]\d+)?)/i);
 if(taggedValue!==null&&requestedTarget&&/\b(?:ik gooi|ik gooide|ik scoor|mijn gemiddelde is)\b/.test(t)&&requestedTarget.index>0){
  const target=numeric(requestedTarget[1]);if(!validAvg(taggedValue)||!validAvg(target))return invalid();
  const v={...blank(),value:taggedValue,target,previous:current?.value??null,basis:basis(t),legs:legs(t)};
  return response(v,'Je meldt '+reported(v)+' en je doel is '+fmt(target)+' gemiddeld. '+ask(v),{game:'road122'});
 }
 const contrast=t.match(new RegExp('\\b(?:normaal|meestal|eerst|vorige week)\\s*(?:gooi ik|gooide ik|was het)?\\s*'+n+'(?:\\s*'+avg+')?\\s*(?:,|maar|en|alleen)?\\s*(?:vandaag|nu|deze week)\\s*(?:gooi ik|gooide ik|was het)?\\s*'+n+'(?:\\s*'+avg+')?','i'));
 if(contrast&&(current||taggedValue!==null||/\b(ik|gooi|gooide|darten)\b/.test(t))){
  const before=numeric(contrast[1]),now=numeric(contrast[2]);if(!validAvg(before)||!validAvg(now))return null;
  const v={...blank(),value:now,previous:before,normal:before,target:current?.target??null,basis:basis(t),legs:legs(t)};
  const delta=now-before;return response(v,'Je zegt dat je normaal '+fmt(before)+' gemiddeld gooit en nu '+fmt(now)+'. Dat is '+(delta===0?'hetzelfde gemiddelde':fmt(Math.abs(delta))+' punten '+(delta<0?'lager':'hoger'))+'. Een korte periode hoeft nog geen trend te zijn. '+ask(v));
 }
 // A normal level is a baseline, not a second current result or a saved score.
 if(current&&validAvg(current.value)){
  if(/\b(?:normaal|meestal|gewoonlijk)\b.*-\s*\d/.test(t))return invalid();
  const normalPattern=new RegExp('(?:^|\\b)(?:normaal(?:e)?(?:\\s+(?:niveau|nivue|nivo|gemiddelde))?|meestal|gewoonlijk)\\s*(?:(?:gooi ik|gooi|is|rond|ongeveer|rond de)\\s+)*'+n+'\\b|^'+n+'\\s*(?:'+avg+'\\s*)?(?:normaal|meestal|gewoonlijk)\\b','i');
  const normalMatch=t.match(normalPattern);
  const bare=/normale niveau/i.test(last)&&! /hoeveel legs/i.test(last)&&new RegExp('^'+n+'(?:\\s*'+avg+')?[.!?]?$','i').test(t);
  if(normalMatch||bare){
   const normal=normalMatch?numeric(normalMatch[1]??normalMatch[2]):numeric(t.match(new RegExp(n))[1]);
   if(!validAvg(normal)||/^-/.test(t))return invalid();
   const v={...current,normal},delta=current.value-normal;
   return response(v,'Normaal '+fmt(normal)+' gemiddeld, nu '+reported(v)+'. '+(delta===0?'Dat is hetzelfde niveau.':'Dat is '+fmt(Math.abs(delta))+' punten '+(delta>0?'hoger':'lager')+' dan je normale niveau.')+' Eén meting zegt nog niet of je structureel beter of slechter gooit. '+ask(v));
  }
 }
 const goal=/\b(ik wil|wil naar|doel|streven|richting|naar .* gemiddeld|halen)\b/.test(t);
 let value=taggedValue;
 if(value===null&&current&&current.value===null&&/Wat gooi je op dit moment ongeveer/.test(last)&&new RegExp('^'+n+'$').test(t))value=numeric(t);
 if(goal&&value===null&&current){const m=t.match(new RegExp('\\b(?:naar|richting|doel(?: is)?|ik wil)\\s*'+n+'\\b'));if(m)value=numeric(m[1]);}
 if(value===null&&current&&!goal&&/\b(vandaag|nu|gisteren|normaal|meestal)\b/.test(t)&&/\b(gooi|gooide|scoor|scoorde|was|had)\b/.test(t)&&!/\b(punten|darts?|pijl(?:en)?|over|uit|finish|leg(?:s)?)\b/.test(t)){
  const nums=t.match(new RegExp(n,'g'));if(nums?.length===1)value=numeric(nums[0]);
 }
 const personal=/\b(ik|mijn|me|mij|gooi|gooide|scoor|scoorde|vandaag|normaal|gemiddeld(?:e)?)\b/.test(t);
 const plain=new RegExp('^'+n+'\\s*'+avg+'[.!?]?$','i').test(t);
 if(value!==null&&(personal||plain||current)&&!validAvg(value))return {topic:'scoring',stage:'followup',reportedAverage:current,text:'Bedoel je een 3-dart average tussen 0 en 180? Controleer het getal even.'};
 if(validAvg(value)&&/^(?:wat betekent|wat is|is)\b/.test(t)&&!/\b(ik|mijn|me|mij)\b/.test(t)&&!plain&&!goal&&!current){
  return {topic:'scoring',stage:'followup',text:fmt(value)+' gemiddeld betekent gemiddeld '+fmt(value)+' punten per drie darts, als je de 3-dart average bedoelt. Gaat het om jouw eigen gemiddelde of wil je weten hoe het wordt berekend?'};
 }
 if(validAvg(value)&&(personal||plain||current)){
  if(goal){const v={...(current??blank()),target:value};
   return response(v,v.value===null?'Je doel is '+fmt(value)+' gemiddeld. Wat gooi je op dit moment ongeveer over meerdere 501-legs?':'Je wilt van '+reported(v)+' naar '+fmt(value)+'. '+(value>v.value?'Dat is een doel van '+fmt(value-v.value)+' punten verschil. ':'Dat ligt op of onder je gemelde gemiddelde. ')+'Welke winstkans zie je nu vooral: scoring, dubbels of finishing?',{game:'road122'});}
  const b=basis(t),v={...blank(),value,target:current?.target??null,previous:current?.value??null,...(validAvg(current?.normal)?{normal:current.normal}:{}),basis:b,legs:legs(t)};
  const delta=v.previous===null?null:value-v.previous;
  const prefix=delta===null?'Duidelijk, je gooit volgens je eigen meting '+reported(v)+'.':'Je noemt nu '+reported(v)+' tegenover '+fmt(v.previous)+' eerder'+(delta===0?'.':' ('+(delta>0?'+':'')+fmt(delta)+').');
  if(/\b(dubbel(?:s|en)?|tops)\b/.test(t)&&/\b(mis|misser(?:s)?|slecht|lastig|moeite)\b/.test(t))return response(v,prefix+' Je geeft ook aan dat dubbels lastig gaan. Een korte Bob’s 27 of Dubbelkaart laat zien welke dubbels aandacht nodig hebben. Mis je vooral een paar vaste dubbels?',{game:'bob',topic:'doubles'});
  return response(v,prefix+(v.legs===null?' Het aantal legs maakt verschil voor hoe representatief dat is.':'')+measured(report)+' '+ask(v));
 }
 if(!current)return null;
 if(/^(?:is dat|is dit|vind je dat|is dat een)\s+(?:goed|slecht|netjes|goed gemiddelde)\??$/.test(t)&&current.value!==null)return response(current,reported(current)+' is een bruikbaar vertrekpunt. Of het bij je doel past hangt af van het aantal legs, het wedstrijdformat en je eigen vooruitgang. '+ask(current));
 if(/\b(wat|welke|hoe)\b/.test(t)&&/\b(oefenen|trainen|training|verbeteren|beter worden)\b/.test(t)&&current.value!==null){
  return response(current,'Om vanaf jouw gemelde '+reported(current)+' gericht verder te komen, helpt het om eerst scoring en dubbels apart te meten. Kies Road to 10 op 20/19 voor scoring of Bob’s 27 voor dubbels. Waar merk jij dat je de meeste kansen laat liggen?',{games:['road122','bob']});
 }
 if(/^(?:beide|allebei|alles|allemaal|zowel training als wedstrijden|zowel wedstrijden als training)[.!]?$/.test(t)&&current.value!==null&&!/beide samen of op één/.test(last))return response(current,'Prima, dan is het nuttig wedstrijden en training apart te vergelijken. Is '+reported(current)+' gebaseerd op beide samen of op één van de twee?');
 const b=/beide samen of op één/.test(last)&&/^(?:beide|allebei|beide samen|allebei samen|samen)[.!]?$/.test(t)?'both':basis(t),l=legs(t)??(/Over ongeveer hoeveel legs/.test(last)&&/^\d{1,4}$/.test(t)&&Number(t)>0?Number(t):null);
 if((b!=='unknown'||l!==null)&&t.length<=100&&!/\b(wat|hoe|waarom|welke|regel|finish|materiaal|pijlen laag)\b/.test(t)&&current.value!==null){
  const chosen=b==='unknown'?current.basis:b;const compared=current.comparison?.[chosen];const v={...current,value:validAvg(compared)?compared:current.value,basis:chosen,legs:l??(chosen===current.basis?current.legs:null)};
  return response(v,'Dus '+reported(v)+(scope(v)?' '+scope(v):'')+(v.legs!==null?' over '+v.legs+' legs':'')+'. '+ask(v));
 }
 if(/^(?:vooral )?(?:scoring|scoren|lage beurten|veel lage scores|dubbels|finishing|checkouts|gemiste dubbels)[.!?]?$/.test(t)&&current.value!==null){
  const k=/dubbel/.test(t)?'doubles':/finish|checkout/.test(t)?'finishing':'scoring',advice={scoring:['Road to 10 op 20 of 19','treffers op het doelvak','road122'],doubles:['Bob’s 27','treffers en pogingen per dubbel','bob'],finishing:['121 Challenge','geslaagde finishes en resterende score','121']}[k];
  return response(current,'Met '+reported(current)+' wil je dus vooral '+(k==='doubles'?'dubbels':k==='finishing'?'finishing':'scoring')+' aanpakken. Probeer '+advice[0]+' en noteer '+advice[1]+'. Dat helpt om te zien wat beter gaat, zonder alleen naar je gemiddelde te kijken.',{game:advice[2],topic:k});
 }
 return null;
}

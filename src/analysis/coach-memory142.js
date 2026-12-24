// Typed, optional local sports memory. Never turns a player's statement into a measured score.
const validAvg=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=180;
const validDouble=n=>Number.isInteger(n)&&n>=1&&n<=20;
const validWeight=n=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=100;
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const fmt=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:2});
export function checkedMemory(v){
 return {target:validAvg(v?.target)?v.target:null,favorite:validDouble(v?.favorite)?v.favorite:null,weight:validWeight(v?.weight)?v.weight:null,shaft:['short','intermediate','medium','long'].includes(v?.shaft)?v.shaft:null};
}
export function memorySummary(v){
 const m=checkedMemory(v),fields=[];
 if(m.target!==null)fields.push('Doelgemiddelde: '+fmt(m.target));
 if(m.favorite!==null)fields.push('Favoriete dubbel: D'+m.favorite);
 if(m.weight!==null)fields.push('Dartgewicht: '+fmt(m.weight)+' g');
 if(m.shaft)fields.push('Shaftlengte: '+m.shaft);
 return fields;
}
export function memoryTurn(chat,raw){
 const t=clean(raw),m=checkedMemory(chat.memory),res=(text,memory=m,extra={})=>({text,memory,topic:chat.topic,stage:chat.stage,...extra});
 if(/^(?:wis|vergeet|verwijder) (?:mijn |het )?(?:coachgeheugen|dartgeheugen|dartprofiel)[.!]?$/.test(t))return res('Je opgeslagen coachvoorkeuren zijn gewist. Je gesprek, Notebook, toernooi en scores zijn ongewijzigd.',checkedMemory(null));
 if(/^(?:wat weet je (?:nog )?(?:over mijn darten|van mijn darten|over mijn dartprofiel)|wat heb je onthouden|toon mijn coachgeheugen|wat is mijn coachgeheugen)[?! .]*$/.test(t)){
  const fields=memorySummary(m);return res(fields.length?'Zelf gemeld en onthouden: '+fields.join(' · ')+'. Dit zijn voorkeuren en doelen, geen gemeten statistieken.':'Er zijn nog geen opgeslagen dartvoorkeuren. Je kunt bijvoorbeeld zeggen: mijn favoriete dubbel is D16.');
 }
 const forget=t.match(/^(?:vergeet|wis|verwijder) mijn (doelgemiddelde|favoriete dubbel|dartgewicht|shaftlengte)[.!]?$/);
 if(forget){const key=({'doelgemiddelde':'target','favoriete dubbel':'favorite','dartgewicht':'weight','shaftlengte':'shaft'})[forget[1]];return res('Je opgeslagen '+forget[1]+' is gewist. De andere coachvoorkeuren, gesprek en scores blijven bewaard.',{...m,[key]:null});}
 const target=t.match(/^(?:onthoud(?: dat)? )?(?:mijn (?:doelgemiddelde|doel gemiddeld) is|mijn doel is)\s+(\d{1,3}(?:[.,]\d{1,2})?)(?:\s*gemiddeld)?[.!]?$/);
 const favorite=t.match(/^(?:onthoud(?: dat)? )?(?:mijn favoriete dubbel is|ik gooi het liefst op)\s*(?:d|dubbel )?(\d{1,2})[.!]?$/);
 const weight=t.match(/^(?:onthoud(?: dat)? )?(?:ik gooi met|mijn darts wegen)\s+(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:g|gram)(?: darts?)?[.!]?$/);
 const shaft=t.match(/^(?:onthoud(?: dat)? )?(?:ik gebruik|mijn shafts zijn)\s+(short|kort|korte|intermediate|medium|long|lang|lange)(?: shafts?)?[.!]?$/);
 if(target){const n=Number(target[1].replace(',','.'));return validAvg(n)?res('Ik onthoud '+fmt(n)+' als je zelfgekozen doelgemiddelde. Wil je dat via scoring, dubbels of finishing aanpakken?',{...m,target:n}):res('Een 3-dart average ligt tussen 0 en 180. Welk doel bedoel je?');}
 if(favorite){const n=Number(favorite[1]);return validDouble(n)?res('D'+n+' is onthouden als je favoriete dubbel. Dat betekent niet automatisch dat dit je beste gemeten dubbel is. Wil je hierop een finishroute oefenen?',{...m,favorite:n}):res('Kies een dubbel van D1 tot D20.');}
 if(weight){const n=Number(weight[1].replace(',','.'));return validWeight(n)?res('Ik onthoud '+fmt(n)+' gram als je gemelde dartgewicht. Een gewicht alleen vertelt niet welke worp of shaft bij je past. Wat wil je aan je setup vergelijken?',{...m,weight:n}):null;}
 if(shaft){const v=({kort:'short',korte:'short',lang:'long',lange:'long'})[shaft[1]]??shaft[1];return res('Ik onthoud '+v+' als je gemelde shaftlengte. Merken kunnen verschillende millimetermaten gebruiken. Wil je een vergelijking maken?',{...m,shaft:v});}
 if(/^(?:wat is mijn|welke is mijn) favoriete dubbel[?! .]*$/.test(t))return res(m.favorite!==null?'Je vertelde dat D'+m.favorite+' je favoriete dubbel is.':'Je hebt nog geen favoriete dubbel aan mij doorgegeven.');
 if(/^(?:wat is mijn|wat was mijn) doelgemiddelde[?! .]*$/.test(t))return res(m.target!==null?'Je zelfgekozen doelgemiddelde is '+fmt(m.target)+'.':'Je hebt nog geen doelgemiddelde hier opgeslagen.');
 if(/^(?:wat is mijn setup|welke darts gebruik ik|welk gewicht gebruik ik)[?! .]*$/.test(t))return res(m.weight!==null||m.shaft?'Je gemelde setup: '+[m.weight!==null?fmt(m.weight)+' gram':null,m.shaft?m.shaft+' shafts':null].filter(Boolean).join(' met ')+'. De overige onderdelen zijn onbekend.':'Je hebt nog geen dartgewicht of shaftlengte hier opgegeven.');
 return null;
}
// Use the typed goal across sessions, while keeping self-report separate from observed data.
export function progressAnswer(chat,raw,report){
 const t=clean(raw).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 if(!/^(?:hoe (?:ver|dichtbij|dicht) ben ik (?:van|bij) mijn doel(?:gemiddelde)?|hoeveel (?:punten )?moet ik nog (?:voor|tot) mijn doel(?:gemiddelde)?|(?:heb|haal) ik mijn doel(?:gemiddelde)?(?: al)?|hoe staat het met mijn doel(?:gemiddelde)?)$/.test(t))return null;
 const memory=checkedMemory(chat.memory),target=memory.target;
 if(target===null)return {text:'Je hebt nog geen doelgemiddelde opgeslagen. Zeg bijvoorbeeld: ik wil 60 gemiddeld.'};
 const stats=report?.lab?.stats,measured=stats?.legs>0&&validAvg(stats.average),reported=chat.reportedAverage?.value;
 const difference=average=>{const delta=target-average;return Math.abs(delta)<.005?'precies op je doel':fmt(Math.abs(delta))+' punten '+(delta>0?'onder':'boven')+' je doel';};
 let text='Je zelfgekozen doelgemiddelde is '+fmt(target)+'. ';
 text+=measured?'Je opgeslagen 501-gemiddelde is '+fmt(stats.average)+' over '+stats.legs+' legs: '+difference(stats.average)+'. '+(stats.legs<5?'Kleine steekproef; kijk ook naar volgende sessies. ':''):'Er zijn nog geen betrouwbare opgeslagen 501-legs om je doel te vergelijken. ';
 if(validAvg(reported))text+='Je laatste zelfgemelde gemiddelde in dit gesprek is '+fmt(reported)+', los van de opgeslagen meting. ';
 return {text:text+'Vergelijk dezelfde 501-spelregels en vergelijkbare periodes. Een gemiddelde op zichzelf vertelt niet welke technische verandering nodig is.'};
}
export function extendedAnswer(chat,raw,report){
 const t=clean(raw).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 const response=(topic,text,game)=>({topic,stage:'followup',text,game});
 if(/^(?:yo+|he+|haai|hallo coach|goeie morgen|goeie middag|goeie avond|goeden dag)$/.test(t))return response(chat.topic,'Hallo! Hoe ging je laatste darttraining of wedstrijd? Wil je ergens specifiek naar kijken?');
 if(/\b(ik wil beter worden|hoe word ik beter|hoe kan ik beter worden|ik wil vooruitgang boeken)\b/.test(t)&&! /\b(dubbel|finish|scoring|gemiddeld|avg)\b/.test(t)){
  const m=checkedMemory(chat.memory),s=report?.lab?.stats;
  return response('general',(m.target!==null?'Je eerder gemelde doel is '+fmt(m.target)+' gemiddeld. ':'')+(s?.legs>0&&Number.isFinite(s.average)?'Je opgeslagen gemiddelde is '+fmt(s.average)+' over '+s.legs+' legs. ':'')+'Kies eerst één meetbaar aandachtspunt. Wil je minder lage beurten, vaker dubbels raken of betere finishroutes?');
 }
 if(/\b(pijlen|darts)\b/.test(t)&&/\b(links|rechts)\b/.test(t)&&/\b(gaan|landen|vliegen|gooien|zitten)\b/.test(t)&&!/\b(laag|hoog|shaft|flight)\b/.test(t))return response('low','Bedoel je dat je pijlen naast je doelvak landen? Kijk bij een korte serie op één doelvak of de afwijking telkens dezelfde kant op is of wisselt. Verander niet meteen je hele worp. Op welk vak mik je en is het vooral de eerste, tweede of derde pijl?','road122');
 if(/\b(ik|mijn)\b/.test(t)&&/\b(vervelend|frustrerend|baal|boos)\b/.test(t)&&/\b(darten|gooien|wedstrijd|training)\b/.test(t))return response('consistency','Een mindere training kan frustrerend zijn. Pauzeer gerust en kijk later naar één concreet onderdeel in plaats van alle worpen tegelijk. Ging het vooral om scoring, dubbels of je routine?');
 return null;
}

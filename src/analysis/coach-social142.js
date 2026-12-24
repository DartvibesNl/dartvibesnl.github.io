import {playerDNA,skills} from './player-dna.js';
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const greet='(?:hallo+|halo|hoi+|hey+|heey+|hi+|hello|yo+|goeiedag|goedemorgen|goeiemorgen|goedemiddag|goedenavond|goeieavond)';
export function stripGreeting(raw){return String(raw).replace(new RegExp('^'+greet+'(?:\\s+coach)?[\\s,!.:]+','i'),'').trim()||String(raw);}
export function socialAnswer(chat,raw){
 const t=norm(raw),g=new RegExp('^'+greet+'(?: coach)?(?: hoe gaat het| alles goed)?$');
 if(g.test(t)){
  const topic=({scoring:'scoring',doubles:'dubbels',finishing:'finishing',consistency:'consistentie',gear:'materiaal',low:'waar je pijlen landen',angle:'de invalshoek',stats:'je statistieken'})[chat.topic];
  return {text:'Hallo! '+(topic?'Wil je verder met '+topic+', of heb je een nieuwe dartsvraag?':'Hoe ging je laatste darttraining of wedstrijd? Je kunt ook meteen een vraag stellen over je worp, scoring, dubbels of spelregels.'),topic:chat.topic,stage:chat.stage};
 }
 if(/^(hoe gaat het(?: met jou)?|alles goed|hoe is het|hoe gaat ie)$/.test(t))return {text:'Ik ben een digitale dartcoach. Vertel eens: hoe ging je laatste wedstrijd of training?',topic:chat.topic,stage:chat.stage};
 if(/^(wat kan je(?: allemaal)?|wat kun je(?: allemaal)?|wie ben je|wat doe je)$/.test(t))return {text:'Ik ben de DartVibesNL-coach. Vraag naar je scoring, dubbels, finishes, materiaal, spelregels of Player DNA. Ik kan lokale statistieken lezen en bestaande trainingen voorstellen. Waar wil je mee beginnen?',topic:chat.topic,stage:chat.stage};
 if(/^(?:ok|oke|okay|prima|top|duidelijk|is goed|aight|thanks|bedankt|dankje|dank je(?: wel)?)$/.test(t))return {text:'Duidelijk. Wil je dit onderwerp verder uitwerken, of iets anders over darten bespreken?',topic:chat.topic,stage:chat.stage};
 return null;
}
export function dnaAnswer(raw,options,today){
 const t=norm(raw);if(!/\b(player dna|spelerskaart|dna rating|overall rating|ovr)\b/.test(t))return null;
 const {snapshot,profile}=options?.development??{};
 if(!snapshot||!profile)return {text:'Je Player DNA is niet beschikbaar. Open het Performance Lab om de geregistreerde gegevens te controleren.'};
 const period=/\bweek\b/.test(t)?'week':/\bmaand\b/.test(t)?'month':/\bjaar\b/.test(t)?'year':'all';
 const settings={period,offset:/\b(vorige|afgelopen)\b/.test(t)&&period!=='all'?1:0,filter:/\btraining(?:en)?\b/.test(t)?'training':/\bwedstrijden\b/.test(t)?'match':'all'};
 try{
  const r=playerDNA(snapshot,profile,settings,today),known=skills.filter(([id])=>r.skills[id].rating!==null).map(([id,name])=>name+' '+r.skills[id].rating);
  return {text:'Je Player DNA voor '+({week:'de gekozen week',month:'de gekozen maand',year:'het gekozen jaar',all:'alle datums'})[period]+' gebruikt '+r.legs+' vergelijkbare 501-legs. '+(known.length?known.join(' · ')+'. ':'Nog geen meetbare vaardigheden. ')+(r.overall===null?'OVR is onbekend totdat alle zes vaardigheden voldoende gegevens hebben.':'OVR '+r.overall+' · '+r.style+'.')+' Bekijk de onderbouwing in Performance Lab → Player DNA.'};
 }catch{return {text:'Je Player DNA kon niet betrouwbaar worden berekend. Ververs Performance Lab.'};}
}

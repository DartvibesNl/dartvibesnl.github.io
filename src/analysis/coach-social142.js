import {playerDNA,skills,dnaFocus,compareDNA,previousDNA} from './player-dna.js';
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ').trim();
const greet='(?:hallo+w?|halo|hoi+|hey+|heey+|hi+|hello|yo+|goeiedag|goedemorgen?|goeiemorgen?|goedemiddag|goedenavond|goeieavond|goeie morgen|goeie middag|goeie avond|haai|heuj|heeyy|heello|heyyy|sup)';
export function stripGreeting(raw){return String(raw).replace(new RegExp('^'+greet+'(?:\\\\s+coach)?[\\\\s,!.:]+','i'),'').trim()||String(raw);}
export function socialAnswer(chat,raw){
 const t=norm(raw),g=new RegExp('^'+greet+'(?: coach)?(?: hoe gaat het| alles goed)?$');
 if(g.test(t)){
  const topic=({scoring:'scoring',doubles:'dubbels',finishing:'finishing',consistency:'consistentie',gear:'materiaal',low:'waar je pijlen landen',angle:'de invalshoek',stats:'je statistieken'})[chat.topic];
  return {text:'Hallo! '+(topic?'We kunnen verder met '+topic+', maar een nieuw onderwerp is ook prima.':'Waar je ook over wilt praten, ik luister. Je kunt ook gewoon een dartsvraag stellen.'),topic:chat.topic,stage:chat.stage};
 }
 if(/^(hoe gaat het(?: met jou)?|alles goed|hoe is het|hoe gaat ie)$/.test(t))return {text:'Ik ben de DartVibesNL-coach en help je graag met dartvragen. Je hoeft niets te rapporteren; we kunnen gewoon praten over wat jij interessant vindt.',topic:chat.topic,stage:chat.stage};
 if(/^(wat kan je(?: allemaal)?|wat kun je(?: allemaal)?|wie ben je|wat doe je)$/.test(t))return {text:'Ik ben de DartVibesNL-coach. Vraag naar je scoring, dubbels, finishes, materiaal, spelregels of Player DNA. Ik kan je opgeslagen statistieken bekijken en passende trainingen voorstellen. Waar wil je mee beginnen?',topic:chat.topic,stage:chat.stage};
 if(/^(?:bedankt|thanks|dankje|dank je(?: wel)?)$/.test(t))return {text:'Graag gedaan.',topic:chat.topic,stage:chat.stage};
 if(/^(?:ok|oke|okee|okey|okay|prima|top|duidelijk|is goed|aight|ai)$/.test(t))return {text:'Is goed. Neem rustig de tijd.',topic:chat.topic,stage:chat.stage};
 return null;
}
export function dnaAnswer(raw,options,today){
 const t=norm(raw);if(!/\\b(player dna|spelerskaart|dna rating|overall rating|ovr)\\b/.test(t))return null;
 const {snapshot,profile}=options?.development??{};
 if(!snapshot||!profile)return {text:'Je Player DNA is niet beschikbaar. Open het Performance Lab om de geregistreerde gegevens te controleren.'};
 const isChange=/\\b(verschil|verandering|verbeterd|verbetering|progressie|ontwikkeling|beter|slechter|gestegen|gedaald|vergelijk)\\b/.test(t)&&!/\\b(waar|wat) (?:kan|moet) ik\\b/.test(t);
 const advice=/\\b(oefen(?:en)?|train(?:en)?|trainingsplan|zwakste|sterkste|verbeteren|trainingsfocus)\\b/.test(t);
 const period=/\\bweek\\b/.test(t)?'week':/\\bmaand\\b/.test(t)?'month':/\\bjaar\\b/.test(t)?'year':isChange?'month':'all';
 const settings={period,offset:!isChange&&/\\b(vorige|afgelopen)\\b/.test(t)&&period!=='all'?1:0,filter:/\\btraining(?:en)?\\b/.test(t)?'training':/\\bwedstrijden\\b/.test(t)?'match':'all'};
 try{
  const r=playerDNA(snapshot,profile,settings,today),known=skills.filter(([id])=>r.skills[id].rating!==null).map(([id,name])=>name+' '+r.skills[id].rating);
  if(advice){
   const f=dnaFocus(r);
   if(!f)return {text:'Er zijn te weinig verschillende meetbare DNA-ratings om één zwakte te kiezen. Verzamel vergelijkbare 501-legs en kies intussen een afwisselende training.'};
   return {text:'Van je '+f.known+' meetbare DNA-vaardigheden is '+f.high.title+' ('+f.high.rating+') het hoogst en '+f.low.title+' ('+f.low.rating+') het laagst. Als je gericht wilt oefenen, probeer '+f.exercise+'. Meet '+f.measure.toLowerCase()+'. Dit is geen bewijs voor een specifieke oorzaak. Wil je deze oefening openen?',game:f.game};
  }
  if(isChange){
   const prev=previousDNA(settings,today),d=prev&&compareDNA(r,playerDNA(snapshot,profile,prev,today));
   const parts=d?Object.values(d.skills).filter(v=>v.difference!==null).map(v=>v.title+' '+(v.difference>0?'+':'')+v.difference):[];
   return {text:'Vergelijking met de vorige '+({week:'week',month:'maand',year:'kalenderjaar'})[period]+': '+(parts.length?parts.join(' · ')+'. ':'Nog geen vergelijkbare ratings in beide periodes. ')+(d?.overall!=null?'OVR '+(d.overall>0?'+':'')+d.overall+'. ':'OVR-verschil onbekend. ')+'Dit zijn ratingpunten uit geregistreerde steekproeven, geen voorspelling van je volgende wedstrijd.'};
  }
  return {text:'Je Player DNA voor '+({week:'de gekozen week',month:'de gekozen maand',year:'het gekozen jaar',all:'alle datums'})[period]+' gebruikt '+r.legs+' vergelijkbare 501-legs. '+(known.length?known.join(' · ')+'. ':'Nog geen meetbare vaardigheden. ')+(r.overall===null?'OVR is onbekend totdat alle zes vaardigheden voldoende gegevens hebben.':'OVR '+r.overall+' · '+r.style+'.')+' Bekijk de onderbouwing in Performance Lab → Player DNA.'};
 }catch{return {text:'Je Player DNA kon niet betrouwbaar worden berekend. Ververs Performance Lab.'};}
}

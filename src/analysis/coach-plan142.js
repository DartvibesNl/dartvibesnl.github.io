import {createPlan,taskNames,careerEvidence} from './intelligence.js';
import {playerDNA,dnaFocus,dnaStyle} from './player-dna.js';
export const planGoalFor=skill=>({scoring:'scoring',doubles:'doubles',finishing:'finishing',consistency:'variation',pressure:'variation',setup:'finishing'})[skill]??'auto';
const goals=['auto','scoring','doubles','finishing','variation'];
const labels={auto:'Afwisseling',scoring:'Scoring',doubles:'Dubbels',finishing:'Finishing',variation:'Consistentie',balanced:'Afwisseling'};
export function proposedPlan(snapshot,profile,goal='auto',now=Date.now()){
 if(!goals.includes(goal))throw Error('Ongeldige focus.');
 return createPlan(snapshot,profile,goal,now);
}
export function planAnswer(raw,options,today){
 const t=String(raw).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 if(!/\b(maak|bedenk|stel|geef|bouw|wil|kan je|kun je)\b/.test(t)||!/\b(trainingsplan|trainingsschema|oefenschema|weekplan|trainingsprogramma)\b/.test(t)||/\b(toernooi|tournooi|tournament|kampioenschap)\b/.test(t))return null;
 const {snapshot,profile}=options?.development??{};
 if(!snapshot||!profile)return {text:'Selecteer eerst een speler om een trainingsplan op basis van je gegevens te maken.'};
 let goal=/\b(dubbel(?:s|en)?|double(?:s)?)\b/.test(t)?'doubles':/\b(finishing|finish(?:es|en)?|checkout(?:s)?|setup)\b/.test(t)?'finishing':/\b(scoring|scoren|triples?)\b/.test(t)?'scoring':/\b(consistentie|ritme|wedstrijdspanning)\b/.test(t)?'variation':'auto';
 const dna=playerDNA(snapshot,profile,{period:'month'},today),focus=dnaFocus(dna);
 if(goal==='auto'&&/\b(dna|spelerskaart)\b/.test(t)&&focus)goal=planGoalFor(focus.low.id);
 else if(goal==='auto'&&options?.assessment?.phase==='review')goal=planGoalFor(options.assessment.symptom);
 const plan=proposedPlan(snapshot,profile,goal);
 return {text:'Voorstel: '+labels[plan.focus]+'. '+plan.evidence.join(' ')+' Kies één van deze oefeningen per keer: '+plan.steps.map(id=>taskNames[id]).join(' · ')+'. Neem pauze als je moe wordt en vergelijk dezelfde instellingen. Je kunt dit voorstel opslaan in Mijn trainingsplan; je huidige plan wordt niet vanzelf vervangen.',games:plan.steps,planGoal:goal};
}
export function careerAnswer(raw,options,today){
 const t=String(raw).toLowerCase();
 if(!/\b(carri[eè]re|career)\b/.test(t)||!/\b(dna|rating|statistieken|resultaten|simulatie|invloed|voortgang)\b/.test(t))return null;
 const {snapshot,profile}=options?.development??{};
 if(!snapshot||!profile)return {text:'Je carrièregegevens zijn niet beschikbaar.'};
 const c=careerEvidence(snapshot,profile),r=playerDNA(snapshot,profile,{period:'all'},today),s=dnaStyle(r);
 return {text:'In je carrière zijn '+c.physical+' resultaten met echte score-invoer, '+c.digital+' digitale resultaten en '+c.unknown+' met onbekende herkomst geregistreerd. Dit zijn carrière-resultaten, geen aantallen echte 501-legs. Player DNA gebruikt alleen de '+r.legs+' vergelijkbare 501-legs die betrouwbaar als echte spelerdata zijn geregistreerd. Speelstijl: '+s.label+'. Gesimuleerde resultaten verhogen je rating niet.'};
}

import {exerciseFor} from './coach-conversation.js';
// Explicit, bounded dialogue state for uncertain and compound dart reports.
// All information in this state is self-reported, not measured match data.
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const phases=['focus','scope','duration','symptom','review'];
const scopes=['match','practice','both','unknown'];
const durations=['today','recent','longer','unknown'];
const symptoms=['scoring','doubles','finishing','consistency','balanced','unknown'];
const reviewSteps=['result','change','choice'];
const pick=(v,list)=>list.includes(v)?v:null;
export function checkedDialogue(v){
 if(!v||!phases.includes(v.phase))return null;
 return {phase:v.phase,scope:pick(v.scope,scopes),duration:pick(v.duration,durations),symptom:pick(v.symptom,symptoms),...(v.phase==='review'?{reviewStep:pick(v.reviewStep,reviewSteps)??'result'}:{})};
}
const broad=/^(?:(?:ik denk |ja |nou |eigenlijk |gewoon |letterlijk |echt |bijna |vooral |wel |ook )*(?:alles|allebei|beide|alle drie|alle 3|alle onderdelen|alles eigenlijk|allemaal|van alles|beetje van alles|alles een beetje|het hele spel|alle aspecten)(?: (?:gaat|ging|is|was) (?:slecht|mis|lastig|niet goed))?|(?:alles|allemaal) (?:gaat|ging) (?:slecht|mis)|scoring en dubbels(?: en finishing)?|dubbels en scoring(?: en finishing)?)$/;
const uncertain=/^(?:(?:ik )?(?:weet (?:het |ik )?niet|weet het echt niet|weet ik veel|geen idee|geen flauw idee|geen clue|ik weet t niet|idk|geen flauw benul|ik weet niet wat er mis gaat|ik weet niet waar het mis gaat|ik weet niet wat er fout gaat|ik weet niet wat ik verkeerd doe|ik heb geen idee)|geen van beide|moeilijk te zeggen|kan ik niet zeggen|niet echt|geen specifieke|maakt niet uit|geen voorkeur|gokje|denk geen idee)(?: (?:eigenlijk|precies|man|hoor))?$/;
const no=/^(?:nee+|nope|nah|niet echt|nog niet|lukt niet|niet gelukt|nee niet echt|nee hoor|nee eigenlijk niet)$/;
const yes=/^(?:ja+|jep|yep|yes|zeker|klopt|ja klopt|precies|inderdaad|jazeker|ja hoor|denk het wel)$/;
const same=/^(?:hetzelfde|nog steeds hetzelfde|niks veranderd|niets veranderd|geen verschil|nog steeds slecht)$/;
const good=/^(?:(?:het )?(?:ging|gaat) )?(?:iets |veel |een stuk )?(?:beter|goed|prima|lekker|gelukt|wel gelukt|redelijk|matig|wisselend)(?: vandaag)?$/;
const bad=/^(?:(?:het )?(?:ging|gaat) )?(?:iets |veel |een stuk )?(?:slechter|slecht|waardeloos|niet goed|niet lekker|tegenvallend|dramatisch|kut|bagger|niets lukt|niks lukt)(?: vandaag)?$/;
const label={scoring:'scoring',doubles:'dubbels',finishing:'finishing',consistency:'consistentie',balanced:'een korte afwisselende meting',unknown:'een korte afwisselende meting'};
const exercises={
 scoring:{game:'road122',name:'Road to 10 op 20 of 19',measure:'treffers en missers op hetzelfde doelvak'},
 doubles:{game:'bob',name:'Bob’s 27',measure:'treffers en pogingen per dubbel'},
 finishing:{game:'121',name:'121 Challenge',measure:'of de route, setup of laatste dubbel misging'},
 consistency:{game:'consistent60',name:'Consistency Challenge',measure:'de spreiding tussen gelijk ingestelde beurten'}
};
const asScope=t=>{
 const contrast=t.split(/\b(?:maar|alleen|echter)\b/);if(contrast.length>1&&contrast.at(-1).trim())t=contrast.at(-1).trim();
 if(/\bgeen wedstrijd(?:en)?\b|\bniet in wedstrijden\b/.test(t)&&/\b(train(?:en|ing|ingen)?|thuis)\b/.test(t))return 'practice';
 if(/\bgeen training\b|\bniet tijdens training\b/.test(t)&&/\b(wedstrijd(?:en|jes)?|toernooi)\b/.test(t))return 'match';
 if(/\b(allebei|beide|zowel|overal)\b/.test(t)||(/\b(wedstrijd(?:en|jes)?|toernooi(?:en)?|competitie)\b/.test(t)&&/\b(train(?:en|ing|ingen)?|thuis|oefenen|oefenpotjes)\b/.test(t)))return 'both';
 if(/\b(wedstrijd(?:en|jes)?|toernooi(?:en)?|competitie|onder druk|op het podium)\b/.test(t))return 'match';
 if(/\b(train(?:en|ing|ingen)?|thuis|oefenen|oefenpotjes)\b/.test(t))return 'practice';return null;
};
const asDuration=t=>{
 if(/\b(vandaag|net|deze sessie|vanmorgen|vanmiddag|vanavond|eerste keer|alleen nu)\b/.test(t))return 'today';
 if(/\b(gisteren|eergisteren|deze week|paar dagen|(?:twee|drie|vier|vijf|zes|zeven|\d+) dagen|sinds kort|laatste dagen|een week|afgelopen week|vorige week)\b/.test(t))return 'recent';
 if(/\b(al (?:een tijdje|lang|weken|maanden)|weken|maanden|langer|altijd|langere tijd|hele maand|elke dag)\b/.test(t))return 'longer';return null;
};
const asSymptom=t=>{
 const clauses=t.split(/\b(?:maar|behalve|echter|terwijl)\b/);
 if(clauses.length>1&&/\b(?:goed|prima|lekker|sterk|gaat wel|lukt wel|beter)\b/.test(clauses.slice(0,-1).join(' '))&&/\b(?:mis|miste|slecht|lastig|moeilijk|lukt niet|probleem|niet goed|bagger|kut)\b/.test(clauses.at(-1))){
  const k=asSymptom(clauses.at(-1));if(k)return k;
 }
 const keys=[];
 if(/\b(scoring|scoren|lage (?:scores|beurten)|weinig (?:punten|triples)|niet op (?:een|de) finish|achter(?:stand)?|triples|voor de finish|kom niet op|kom niet aan)\b/.test(t))keys.push('scoring');
 if(/\b(dubbel(?:s|en)?|double(?:s)?|tops|laatste pijl|mis de finish|op (?:een|de) finish|wel op (?:een|de) finish)\b/.test(t))keys.push('doubles');
 if(/\b(finishing|checkout(?:s)?|routes?|reststand(?:en)?|setup|uitrekenen|rekenen|uitgooien)\b/.test(t))keys.push('finishing');
 if(/\b(ritme|consistentie|wisselend|concentratie|zenuwen|spanning|wisselvallig)\b/.test(t))keys.push('consistency');
 if(/\b(niet op (?:een|de) finish|kom niet op|kom niet aan|voor de finish)\b/.test(t))return 'scoring';
 return keys.length===1?keys[0]:keys.length>1?'balanced':null;
};
// Small, dart-specific spelling and slang vocabulary; never fuzzy-match scores.
function colloquial(t){
 return t.replace(/\b(?:alles eig|alles eigk|alles eigelijk|alles zowat|alles zowat wel|alles ongeveeer|echt alles)\b/g,'alles')
 .replace(/\b(?:wss|waarschijnlijk)\b/g,'').replace(/\b(?:gwn|gewoonweg)\b/g,'gewoon')
 .replace(/\b(?:dubels|dubbells|dubbelss|dubbles|dubbeltjes)\b/g,'dubbels')
 .replace(/\b(?:scorring|scoreing|skoring|tripels|trippels)\b/g,m=>m.includes('ipel')||m.includes('ippel')?'triples':'scoring')
 .replace(/\b(?:finisching|finishhing|finising|check outs)\b/g,'finishing')
 .replace(/\b(?:wedstrijdjes|wedstijden|wedstijd|wedstijden)\b/g,'wedstrijden')
 .replace(/\b(?:trainig|trainning|traing)\b/g,'training')
 .replace(/\b(?:kweenie|kweeniet|geen id|geen ide|geen idee joh|weetnie|weet ik veel man|ik weet t echt niet)\b/g,'geen idee')
 .replace(/\s+/g,' ').trim();
}
const broadReport=t=>! /\b(?:niet alles|niks mis|niets mis)\b/.test(t)&&(/\b(?:alles|allemaal)\b/.test(t)&&/\b(?:slecht|mis|waardeloos|bagger|kut|verkeerd|lukt niet|werkt niet|gaat niet|kan niet)\b/.test(t)||/\b(?:niks|niets|nergens)\b/.test(t)&&/\b(?:lukt|raak|raakte|werkt|kan|goed)\b/.test(t));
const short=t=>t.length<=100&&!/\b(wat|hoe|waarom|welke|hoeveel|wanneer|bereken|regels?|leg uit)\b/.test(t);
const state=(phase,p={})=>checkedDialogue({...p,phase});
const say=(phase,p,text,extra={})=>({dialogue:state(phase,p),topic:exercises[p?.symptom]?p.symptom:'general',stage:'followup',text,...extra});
const fmt=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:1});
function evidence(report){
 const s=report?.lab?.stats;if(!s)return '';
 const parts=[];
 if(s.legs>0&&Number.isFinite(s.average))parts.push(fmt(s.average)+' gemiddeld over '+s.legs+' legs');
 if(s.doubleAttempts>0&&Number.isFinite(s.doubleRate))parts.push(fmt(s.doubleRate)+'% dubbels over '+s.doubleAttempts+' geregistreerde pogingen');
 return parts.length?' In je opgeslagen 501-gegevens staat '+parts.join(' en ')+'. Dat is een aparte meting, geen bewijs voor de oorzaak.':'';
}
function askDuration(p,report){
 const where={match:'vooral in wedstrijden',practice:'vooral tijdens het trainen',both:'zowel tijdens wedstrijden als training',unknown:'nog niet duidelijk waar'}[p.scope];
 return say('duration',p,'Duidelijk, '+where+'. '+(p.scope==='match'?'Dan vergelijken we wedstrijdroutine met training, zonder meteen de techniek aan te passen. ':'')+'Is het pas vandaag begonnen, sinds een paar dagen, of speelt het al langer?');
}
function askSymptom(p){
 const intro=p.duration==='today'?'Eén mindere sessie hoeft geen vormdip te zijn. ':p.duration==='recent'?'Een paar mindere dagen kunnen nog schommelen. ':p.duration==='longer'?'Als dit langer speelt, vergelijken we meerdere sessies onder dezelfde omstandigheden. ':'We weten nog niet hoe lang het speelt. ';
 return say('symptom',p,intro+'Waar verlies je meestal je kans: kom je niet op een finish door lage scoring, kom je wel op een finish maar mis je dubbels, weet je de route niet, of wisselt je ritme? Je mag ook zeggen dat alles lastig gaat.');
}
function propose(p,report){
 const k=p.symptom,x=exercises[k];
 if(x)return say('review',p,'Dan beginnen we met '+label[k]+'.'+evidence(report)+' Probeer '+x.name+' en noteer '+x.measure+'. Kies een korte ronde, neem pauze wanneer nodig. Wil je na je volgende training vertellen of dit beter ging?',{game:x.game});
 return say('review',{...p,symptom:'balanced'},'Dan is één oorzaak aanwijzen te vroeg.'+evidence(report)+' Kies een korte nulmeting: Road to 10 voor scoring, Bob’s 27 voor dubbels of 121 Challenge voor finishing. Begin met één oefening; vergelijk later dezelfde instellingen. Wil je afwisselend oefenen of na je volgende training terugkijken?',{games:['road122','bob','121']});
}
function start(report,t){
 return say('scope',{},'Als alles tegelijk tegenvalt, hoeven we niet meteen alles te veranderen.'+evidence(report)+' Laten we eerst uitzoeken waar het gebeurt: vooral tijdens wedstrijden, vooral tijdens training, of allebei?');
}
// Legacy question classification only for narrowly scoped short replies. A new full question
// always goes to the existing math, knowledge, stats, tournament or equipment handlers.
function previousQuestion(chat){
 const last=norm(chat.messages.at(-1)?.text??'');
 if(/waar (?:ging|gaat|loop|liep|verlies|verloor)|wat (?:ging|gaat|werkte)|welke (?:winstkans|beperkt)|scoring dubbels of (?:je ritme|finishing|spanning)|scoring dubbels finishes|waar wil je beter/.test(last)&&(/scoring|dubbels|finishing|ritme/.test(last)||/waar wil je beter/.test(last)))return 'focus';
 if(/(?:wedstrijden|wedstrijdjes) of (?:ook tijdens|tijdens het|tijdens) (?:training|trainen)|training of wedstrijd/.test(last))return 'scope';
 if(/welke dubbels|specifieke dubbels|vaste dubbels|dubbels waren het lastigst/.test(last))return 'doubles';
 if(/route.*setup.*laatste dubbel|kiezen van de route/.test(last))return 'finishing';
 if(/(?:onder je doelvak|onder het doel).*achterkant|plaats waar.*invalshoek/.test(last))return 'landing';
 if(/elke beurt.*derde pijl|eerste tweede of derde pijl/.test(last))return 'frequency';
 if(/hoeveel (?:legs|pogingen|dubbelpogingen)|hoeveel raakte|hoeveel pijlen/.test(last))return 'count';
 if(/mik je eigenlijk op de 20/.test(last))return 'aim20';
 if(/links of rechts.*boven of onder/.test(last))return 'direction';
 if(/specifiek onderdeel oefenen of liever afwisselen|een gekozen onderdeel of afwisseling/.test(last))return 'training-choice';
 if(/wil je (?:deze oefening openen|met bob|daarna|na je volgende training|de testresultaten)|wil je.*oefenen/.test(last))return 'action';
 return null;
}
export function dialogueChoices(chat){
 const d=checkedDialogue(chat.dialogue);
 if(d?.phase==='focus')return ['Scoring','Dubbels','Finishing','Alles','Weet ik niet'];
 if(d?.phase==='scope')return ['Wedstrijden','Training','Allebei','Weet ik niet'];
 if(d?.phase==='duration')return ['Vandaag','Een paar dagen','Al langer','Weet ik niet'];
 if(d?.phase==='symptom')return ['Lage scoring','Gemiste dubbels','Finishing routes','Wisselend ritme','Alles','Weet ik niet'];
 if(d?.phase==='review'){
  if(d.reviewStep==='change')return ['Meer treffers','Minder lage beurten','Rustiger ritme','Weet ik niet'];
  if(d.reviewStep==='choice')return ['Andere oefening','Even stoppen','Zelfde oefening'];
  return ['Ging beter','Nog steeds slecht','Weet ik niet','Andere oefening'];
 }
 if(previousQuestion(chat)==='focus')return ['Scoring','Dubbels','Finishing','Alles','Weet ik niet'];
 return [];
}
export function dialogueTurn(chat,raw,report){
 const rawNorm=norm(raw),t=colloquial(rawNorm.replace(/^(?:nou|eh|uh|uhm|gwn) +/,'').replace(/ (?:eigenlijk|man|hoor|bro|denk ik|ofzo|of zo)$/,'').trim()),d=checkedDialogue(chat.dialogue),q=previousQuestion(chat);
 if(/^(?:nieuw onderwerp|ander onderwerp|stop hiermee|laat maar|laat zitten|opnieuw beginnen|ik wil het hier niet meer over hebben)$/.test(t)&&d)return {dialogue:null,topic:'general',stage:'none',text:'Prima, dit onderwerp is afgesloten. Je kunt iets nieuws over darten vragen; je scores blijven ongewijzigd.'};
 if(/^(?:wat bedoel je(?: daarmee)?|ik snap het niet|snap ik niet|ik begrijp je niet|leg het simpeler uit|kan je het simpeler uitleggen|simpeler|hoe bedoel je)$/.test(t)){
  const simplified={focus:'Ik bedoel: gaat het om lage scoring, gemiste dubbels, finishroutes of wisselend ritme? Je mag ook alles of geen idee zeggen.',scope:'Ik bedoel: gaat het slecht als je thuis oefent, als je een wedstrijd speelt, of allebei?',duration:'Ik bedoel: was alleen vandaag moeilijk, zijn het een paar dagen, of gaat het al weken zo?',symptom:'Ik bedoel: mis je veel grote scores, mis je de afsluitende dubbel, weet je niet welke vakken je moet raken, of wisselt alles?',review:'Ik bedoel: kies één van de voorgestelde oefeningen. Noteer hoe het gaat en vergelijk later dezelfde oefening.'};
  if(d)return say(d.phase,d,simplified[d.phase]);
  const simpler={focus:'Ik bedoel: kom je niet op een finish, of mis je vooral de laatste dubbel? Als je het niet weet, zeg gerust “alles” of “geen idee”.',scope:'Ik bedoel: thuis tijdens training of tijdens een echte wedstrijd?',doubles:'Ik bedoel: zijn alle dubbels moeilijk, of bijvoorbeeld D16 of D20?',finishing:'Ik bedoel: is het de route uitrekenen, het juiste vak raken of de afsluitende dubbel?',landing:'Ik bedoel: raakt de punt het bord te laag, of hangt de achterkant van de dart laag?',frequency:'Ik bedoel: gebeurt het bij elke pijl of vooral bij bijvoorbeeld de derde?',count:'Ik bedoel het aantal pogingen of legs uit dezelfde reeks. Als je het niet weet, is dat prima.'};
  if(simpler[q])return {dialogue:null,topic:chat.topic,stage:chat.stage,text:simpler[q]};
 }
 if(d&&/^(?:waar waren we|wat hebben we afgesproken|wat was het plan|wat hadden we afgesproken|waar ging het over|verder met vorige onderwerp|ga verder|we gaan verder|terug naar de training|terug naar ons gesprek)$/.test(t)){
  const parts=[d.scope&&({match:'wedstrijd',practice:'training',both:'beide',unknown:'situatie nog onbekend'})[d.scope],d.duration&&({today:'vandaag',recent:'enkele dagen',longer:'langere tijd',unknown:'duur nog onbekend'})[d.duration],d.symptom&&label[d.symptom]].filter(Boolean);
  return say(d.phase,d,'We bespraken je eigen terugblik op je darts: '+(parts.length?parts.join(' · '):'meerdere onderdelen die lastig gaan')+'. '+({focus:'Wat ging vooral mis: scoring, dubbels, finishing of ritme?',scope:'Gebeurt het tijdens wedstrijden, training of allebei?',duration:'Is dit vandaag begonnen, een paar dagen geleden of al langer?',symptom:'Welke situatie herken je: lage scoring, gemiste dubbels, finishroutes of wisselend ritme?',review:'Kies één van de voorgestelde oefeningen; we vergelijken later dezelfde meting.'})[d.phase]);
 }
 if(d?.phase==='review'&&/^(?:wat moet ik (?:nu )?(?:oefenen|trainen)|wat kan ik (?:nu )?oefenen|welke oefening moet ik doen|hoe kan ik dit verbeteren)$/.test(t))return propose(d,report);
 // Explicit all-round dart-form report, including ordinary colloquial language.
 // Extract settings and symptoms from a single natural answer, rather than asking
 // for information the player already supplied. A contrast is resolved at clause level.
 if(short(t)){
  const badForm=/\b(?:ik gooi|ik gooide|ik dart|darten|mijn spel|mijn vorm|het gooien|ik raak|ik mis)\b/.test(t)&&/\b(?:kut|bagger|dramatisch|waardeloos|slecht|niet lekker|geen ritme|uit vorm|niks|niets)\b/.test(t);
  const scope=asScope(t)??asScope(t.replace(/\b(?:maar|echter|alleen)\b/g,' ')),duration=asDuration(t);
  const symptom=asSymptom(t),negative=/\b(?:mis|miste|slecht|lastig|moeilijk|lukt niet|probleem|niet goed|bagger|kut)\b/;
  const clauses=t.split(/\b(?:maar|behalve|echter|terwijl)\b/),weak=clauses.filter(c=>negative.test(c)).map(asSymptom).filter(Boolean);
  const specific=clauses.length>1&&weak.length===1?weak[0]:symptom;
  const all=broadReport(t)||broad.test(t);
  // A new conversation only starts from a dart-specific report, not arbitrary chatter.
  if(!d&&(badForm||all&&/\b(?:darten|gooien|training|wedstrijd(?:en)?|pijlen|scoring|dubbels|finishing|ik mis|ik raak)\b/.test(t))&&(scope||duration||badForm&&!/\bslecht\b/.test(t))&&!/\d/.test(t.replace(/\b\d+ (?:dagen|weken|maanden)\b/g,''))){
   const p={scope,duration,symptom:specific??(all?'balanced':null)};
   if(scope&&duration&&p.symptom)return propose(p,report);
   if(scope&&duration)return askSymptom(p);
   if(scope)return askDuration(p,report);
   if(duration)return say('scope',p,'Je zegt dat het '+({today:'vandaag',recent:'sinds een paar dagen',longer:'al langer'})[duration]+' speelt. Vooral tijdens wedstrijden, training of allebei?');
   return start(report,t);
  }
  if(d&&d.phase!=='review'&&(scope||duration||specific)&&(scope&&duration||duration&&specific||scope&&specific)){
   const p={...d,scope:scope??d.scope,duration:duration??d.duration,symptom:specific??d.symptom};
   if(p.scope&&p.duration&&p.symptom)return propose(p,report);
   if(p.scope&&p.duration)return askSymptom(p);
   if(p.scope)return askDuration(p,report);
  }
  if(!d&&all&&/\b(?:darten|gooien|training|wedstrijd(?:en)?|pijlen|scoring|dubbels|finishing|ik mis|ik raak)\b/.test(t))return start(report,t);
 }
 if(!short(t)&&!uncertain.test(t))return null;
 if(!d&&/^(?:ik ben uit vorm|ik ben helemaal uit vorm|ik heb een vormdip|het lukt niet meer met darten|ik kan niet meer goed gooien)$/.test(t))return start(report,t);
 if(!d&&asSymptom(t)==='balanced'&&/\b(ik|mijn|me)\b/.test(t)&&/\b(slecht|mis|miste|lastig|moeilijk|lukt niet|probleem)\b/.test(t)&&! /\b(maar|behalve|echter|terwijl|gemiddeld|avg)\b/.test(t)&&! /\d/.test(t))return start(report,t);
 if(d){
  // The initial form question is explicitly persisted, not inferred from the
  // most recent visible answer (which may be an intervening factual checkout).
  if(d.phase==='focus'){
   if(broad.test(t)||broadReport(t)||uncertain.test(t)||no.test(t))return start(report,t);
   const symptom=asSymptom(t),scope=asScope(t),duration=asDuration(t);
   if(symptom)return propose({...d,symptom,scope:scope??d.scope,duration:duration??d.duration},report);
   if(scope)return askDuration({...d,scope},report);
   if(duration)return say('scope',{...d,duration},'Gebeurt het tijdens wedstrijden, training of allebei?');
   if(yes.test(t))return say('focus',d,'Wat ging vooral mis: scoring, dubbels, finishing of ritme? Je mag ook alles of geen idee zeggen.');
  }
  if(d.phase==='scope'){
   const scope=asScope(t)??((broad.test(t)||broadReport(t))?'both':uncertain.test(t)||no.test(t)?'unknown':null);
   if(scope)return d.duration?(d.symptom?propose({...d,scope},report):askSymptom({...d,scope})):askDuration({...d,scope},report);
   if(yes.test(t))return say('scope',d,'Bedoel je wedstrijden, training of allebei? Ik wil niet gokken.');
   if(asDuration(t))return askSymptom({...d,scope:'unknown',duration:asDuration(t)});
  }
  if(d.phase==='duration'){
   if(asScope(t)&&!asDuration(t)&&!asSymptom(t))return askDuration({...d,scope:asScope(t)},report);
   const duration=asDuration(t)??(uncertain.test(t)||no.test(t)||broad.test(t)?'unknown':null);
   if(duration)return d.symptom?propose({...d,duration},report):askSymptom({...d,duration});
   if(asSymptom(t))return propose({...d,duration:'unknown',symptom:asSymptom(t)},report);
  }
  if(d.phase==='symptom'){
   if(asScope(t)&&!asSymptom(t))return askSymptom({...d,scope:asScope(t)});
   if(asDuration(t)&&!asSymptom(t))return askSymptom({...d,duration:asDuration(t)});
   const symptom=asSymptom(t)??((broad.test(t)||broadReport(t))?'balanced':uncertain.test(t)||no.test(t)?'unknown':null);
   if(symptom)return propose({...d,symptom},report);
   if(yes.test(t))return say('symptom',d,'Welke bedoel je precies: lage scoring, dubbels, finishroutes of wisselend ritme? Kies gerust “alles” als meerdere tegelijk lastig zijn.');
  }
  if(d.phase==='review'){
   const selected=exerciseFor(d.symptom,chat.exercise);
   if(yes.test(t)&&exercises[d.symptom]){
    const x=selected?{name:selected.exercise,measure:selected.measure,game:selected.game}:exercises[d.symptom];
    return say('review',d,'Open '+x.name+' als je wilt oefenen. Noteer '+x.measure+'; vertel later hoe het ging.',{game:x.game});
   }
   if(good.test(t))return say('review',{...d,reviewStep:'change'},'Fijn dat je verbetering merkt. Dat is jouw terugblik, geen gemeten resultaat. Wat veranderde er: meer treffers, minder lage beurten of een rustiger ritme? Vergelijk bij een volgende sessie dezelfde oefening.');
   if(d.reviewStep==='change'&&(/\b(?:meer treffers|meer triples|meer dubbels|minder lage beurten|rustiger ritme|rustiger|meer raak|meer raakgooien|meer scores|minder missers)\b/.test(t)||uncertain.test(t)||broad.test(t))){
    return say('review',{...d,reviewStep:'result'},'Dank voor je terugblik. '+(uncertain.test(t)?'We weten nog niet wat veranderde. ': 'Dat is iets om gericht te vergelijken. ')+'Houd het doelvak en de instellingen gelijk en noteer een kleine volgende meting. Dan kun je zien of het verschil terugkomt.');
   }
   if(/^(?:even stoppen|stoppen|ik stop|genoeg voor vandaag|klaar voor vandaag|ik ben klaar)$/.test(t))return {dialogue:null,topic:'general',stage:'none',text:'Prima, je hoeft vandaag niets meer te oefenen. Je kunt later een nieuw onderwerp starten of opnieuw naar je trainingsresultaten kijken.'};
   if(/^(?:zelfde oefening|dezelfde oefening|nog een keer|opnieuw oefenen)$/.test(t))return selected?say('review',{...d,reviewStep:'result'},'Herhaal '+selected.exercise+' onder dezelfde instellingen. Noteer '+selected.measure+'.',{game:selected.game}):propose({...d,reviewStep:'result'},report);
   if(/^(?:(?:nog een )?andere oefening|iets anders|afwisseling|die is saai|dat is saai|geen zin in die oefening)$/.test(t)&&exercises[d.symptom]){
    const ids={scoring:['road122','99','ton60'],doubles:['bob','map83','double60'],finishing:['121','ladder','170'],consistency:['consistent60','cold83','road122']}[d.symptom];
    const next=ids[(ids.indexOf(chat.exercise)+1)%ids.length],alternative=exerciseFor(d.symptom,next);
    return say('review',{...d,reviewStep:'result'},'Andere oefening voor '+label[d.symptom]+': '+alternative.exercise+'. Noteer '+alternative.measure+'. Vergelijk alleen dezelfde spelinstellingen.',{game:alternative.game});
   }
   if(bad.test(t)||same.test(t)||uncertain.test(t)||no.test(t))return say('review',{...d,reviewStep:'choice'},'Nog geen duidelijk verschil is ook informatie. Je hoeft niet opnieuw alles te veranderen. Stop gerust als je moe bent. Als je later opnieuw oefent, tel treffers én pogingen onder dezelfde instellingen. Wil je een andere oefening of liever even stoppen?');
   if(/^(?:andere oefening|iets anders|afwisselend|ja|allebei|alles)$/.test(t)&&!exercises[d.symptom])return say('review',{...d,reviewStep:'result'},'Kies bijvoorbeeld Dubbelkaart, Consistency Challenge of Checkout Ladder als afwisseling. Kies één oefening per keer en vergelijk de resultaten met eerdere gelijk ingestelde rondes.',{games:['map83','consistent60','ladder']});
   if(asSymptom(t))return propose({...d,symptom:asSymptom(t)},report);
  }
 }
 if(broad.test(t)||broadReport(t)||uncertain.test(t)||no.test(t)){
  if(q==='training-choice')return propose({symptom:'balanced'},report);
  if(q==='focus'||(chat.messages.length===0&&(broad.test(t)||uncertain.test(t))))return start(report,t);
  if(q==='doubles')return {...say('review',{symptom:'doubles'},'Dus geen enkele specifieke dubbel springt eruit. Vergelijk een paar verschillende dubbels met Bob’s 27 of Dubbelkaart. Noteer treffers én pogingen; zo ontdek je of het probleem echt overal speelt.',{games:['bob','map83']}),topic:'doubles'};
  if(q==='finishing')return propose({symptom:'finishing'},report);
  if(q==='landing')return say('symptom',{},'Als zowel de plek waar je pijlen landen als de invalshoek lastig is, meet ze apart. Begin met één doelvak; verander voorlopig geen materiaal. Gaat het daarnaast vooral om lage scoring, dubbels, finishing of ritme?',{game:'road122'});
  if(q==='frequency')return {...say('review',{symptom:'scoring'},'Dus het is niet duidelijk beperkt tot één pijl. Vergelijk een korte reeks op hetzelfde doelvak en noteer elke pijl afzonderlijk. Verander niet meteen je hele worp.',{game:'road122'}),topic:'low'};
  if(q==='count'&&uncertain.test(t))return {dialogue:null,topic:chat.topic,stage:chat.stage,text:'Geen probleem als je het aantal niet weet. Ik ga niets invullen of schatten alsof het gemeten is. Noteer bij een volgende korte reeks het aantal pogingen en treffers.'};
  if(q==='scope')return askDuration({scope:asScope(t)??(broad.test(t)?'both':'unknown'),symptom:exercises[chat.topic]?chat.topic:null},report);
  if(q==='action'&&no.test(t))return {dialogue:null,topic:chat.topic,stage:chat.stage,text:'Prima, dan doen we die oefening niet. Wil je een andere oefening, een uitleg of een nieuw onderwerp?'};
 }
 if(q==='scope'&&asScope(t))return askDuration({scope:asScope(t),symptom:exercises[chat.topic]?chat.topic:null},report);
 if(q==='aim20'&&(yes.test(t)||no.test(t)))return {dialogue:null,topic:'scoring',stage:'followup',text:yes.test(t)?'Dan vergelijken we duidelijk één doelvak: mik op 20 en registreer waar missers terechtkomen, links (5) of rechts (1). Gebruik een korte reeks; een oorzaak kunnen we nog niet vaststellen.':'Duidelijk, je mikt dus niet per se op 20. Op welk nummer mik je dan? Vergelijk je daadwerkelijke doelvak, niet automatisch de 20.',...(yes.test(t)?{game:'road122'}:{})};
 if(q==='direction'&&/^(?:vooral )?(?:links|rechts|boven|onder|links en rechts|boven en onder|overal|alle kanten|beide|allebei)$/.test(t))return {dialogue:null,topic:'scoring',stage:'followup',text:'Noteer die afwijking per pijl in een korte serie op één doelvak. Vergelijk ook of je eerste, tweede of derde pijl afwijkt. Een patroon is nuttig, maar bewijst nog geen bepaalde worpfout.',game:'road122'};
 if(q==='action'&&yes.test(t)&&chat.exercise)return {dialogue:null,topic:chat.topic,stage:chat.stage,text:'Open de voorgestelde oefening en houd de instellingen gelijk als je resultaten wilt vergelijken. Je kunt na afloop terugkomen met je meting.',game:chat.exercise};
 // An explicit report of better/worse with a day reference is a reflection, not a measured trend.
 if(/\b(gisteren|vandaag|eergisteren|vorige week|laatste tijd)\b/.test(t)&&/\b(beter|slechter|slecht|goed|wisselend|tegenviel)\b/.test(t)&&/\b(ging|gaat|gooide|gooi|was|waren)\b/.test(t)&&! /\d/.test(t)){
  return say('scope',{},'Je vergelijkt verschillende dagen. Zonder vergelijkbare aantallen legs kan ik niet zeggen of dit een trend is. Was het verschil vooral in wedstrijden, tijdens training, of allebei?');
 }
 return null;
}

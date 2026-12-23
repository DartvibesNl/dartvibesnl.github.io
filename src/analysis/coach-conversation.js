// Context-aware offline conversation routing. Never generates unverified facts or writes saves.
import {knowledgeAnswer} from './coach-knowledge.js';
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+ ]/g,' ').replace(/\s+/g,' ').trim();
const goals={
 doubles:{label:'dubbels',game:'bob',exercise:'een korte dubbelronde met Bob’s 27',measure:'pogingen en treffers per dubbel'},
 scoring:{label:'scoring',game:'road122',exercise:'Road to 10 op 20 of 19',measure:'treffers op het gekozen doelvak'},
 finishing:{label:'finishing',game:'121',exercise:'een paar 121-finishes',measure:'resterende score en of de finish lukte'},
 consistency:{label:'consistentie',game:'road122',exercise:'een korte Road to 10 met dezelfde routine',measure:'verschillen tussen herhaalde rondes'}
};
const patterns={
 doubles:/\b(dubbel(?:s|en)?|double(?:s)?|tops|d(?:20|1[0-9]|[1-9]))\b/,
 scoring:/\b(scoring|score(?:s|n)?|gemiddelde|avg|triple(?:s)?|treble(?:s)?|lage beurten|first 9)\b/,
 finishing:/\b(finish(?:es|en|ing)?|checkout(?:s)?|uitgooien|uitchecken|reststanden)\b/,
 consistency:/\b(consistentie|wisselend|schommel(?:t|en)|ritme|wedstrijdspanning|zenuwen|concentratie|routine)\b/
};
const find=t=>Object.keys(patterns).filter(k=>patterns[k].test(t));
const negative=/\b(mis(?:te|sen|s)?|minder|slecht|lastig|moeilijk|zwak|niet goed|lukt niet|probleem|te laag|gaat niet|faal|tegenvalt|moeite)\b/;
const positive=/\b(goed|prima|lekker|sterk|gaat wel|lukt|beter)\b/;
const goalOf=chat=>goals[chat.topic]?chat.topic:null;
const reply=(chat,text,opts={})=>({topic:chat.topic,stage:chat.stage,text,...opts});
const fmt=n=>Number.isFinite(n)?Number(n).toLocaleString('nl-NL',{maximumFractionDigits:1}):'onbekend';
const validTarget=s=>/^[dt](?:20|1[0-9]|[1-9])$/i.test(s);
function statLine(report,k){
 const s=report?.lab?.stats;if(!s)return 'Er zijn nog geen betrouwbare opgeslagen meetgegevens.';
 if(k==='doubles')return Number.isFinite(s.doubleRate)&&s.doubleAttempts>0?'Opgeslagen dubbelregistratie: '+s.doubleHits+'/'+s.doubleAttempts+' ('+fmt(s.doubleRate)+'%).':'Dubbelpogingen zijn nog niet betrouwbaar geregistreerd.';
 if(k==='finishing')return Number.isFinite(s.highestFinish)?'Hoogste opgeslagen vergelijkbare 501-finish: '+s.highestFinish+'.':'Er is geen betrouwbare geregistreerde 501-finish.';
 if(k==='consistency')return Number.isFinite(report.lab.legVariation)?'Opgeslagen spreiding van leggemiddelden: '+fmt(report.lab.legVariation)+'.':'Te weinig vergelijkbare legs voor een spreidingsmeting.';
 return s.legs>0&&Number.isFinite(s.average)?'Opgeslagen 501-AVG: '+fmt(s.average)+' over '+s.legs+' legs.':'Er zijn nog geen vergelijkbare 501-legs.';
}
function selectedFocus(t,chat,report){
 const mentioned=find(t);if(mentioned.length===1)return mentioned[0];
 return goalOf(chat)||({variation:'consistency',balanced:null})[report?.coach?.focus]||(goals[report?.coach?.focus]?report.coach.focus:null);
}
// Only short follow-ups tied to the last actual calculator response reuse the existing calculator.
export function contextualFact(chat,raw,options){
 const t=clean(raw),last=chat.messages.at(-1)?.text??'';
 if(!/^(?:en )?(?:(?:met )?(?:[123]|een|twee|drie) (?:pijl(?:en)?|darts?)|ook (?:met )?(?:[123]|een|twee|drie) (?:pijl(?:en)?|darts?)|(?:vanaf |op )?\d{2,3}(?: over)?)$/.test(t))return null;
 const prev=last.match(/^(\d{1,4}) (?:uitgooien met maximaal|is niet uit te gooien met) ([123]) darts?/);
 if(!prev)return null;
 const d=t.match(/\b([123]|een|twee|drie) (?:pijl(?:en)?|darts?)\b/),r=t.match(/\b(\d{2,3})\b/);
 if(!d&&!r)return null;
 return knowledgeAnswer('Hoe gooi ik '+(r?r[1]:prev[1])+' uit met '+(d?d[1]:prev[2])+' darts?',options);
}
export function conversationalAnswer(chat,raw,report,options={}){
 const t=clean(raw),last=chat.messages.at(-1)?.text??'',focus=selectedFocus(t,chat,report),g=goals[focus],words=t.split(' ');
 // No general-life companion, automatic storage or inferred personal traits.
 if(/^(waar waren we|waar hadden we het over|waar ging ons gesprek over|wat bespraken we|verder met vorige onderwerp)$/.test(t)){
  if(!chat.messages.length||chat.topic==='general')return reply(chat,'Er is geen actief trainingsonderwerp. Wil je scoring, dubbels, finishing of materiaal bespreken?');
  const label=goals[chat.topic]?.label||({low:'de landing van je pijlen',angle:'de invalshoek',gear:'je materiaal',stats:'je statistieken'})[chat.topic];
  return reply(chat,'Het actieve trainingsonderwerp is '+label+'. Wil je vertellen wat er inmiddels veranderd is, of een oefening kiezen?');
 }
 if(/\b(op basis van mijn (?:doelen|notities)|gebruik mijn (?:doelen|notities)|trainingsplan bij mijn doel)\b/.test(t)){
  const note=options.development?.notebook?.notes?.find(n=>n.kind==='Doel');
  if(!note)return reply(chat,'Je hebt nog geen opgeslagen dartdoel. Open Notebook om er één vast te leggen.',{labTab:'notebook'});
  const matches=find(clean(note.text));if(matches.length!==1)return reply(chat,'Je meest recente doel is opgeslagen, maar ik kan daar niet betrouwbaar één trainingsfocus uit afleiden. Kies scoring, dubbels, finishing of consistentie.',{labTab:'notebook'});
  const k=matches[0],x=goals[k];return reply(chat,'Je opgeslagen dartdoel wijst op '+x.label+'. '+statLine(report,k)+' Probeer '+x.exercise+' en registreer '+x.measure+'. Wil je dit doel verder bespreken?',{topic:k,stage:'followup',game:x.game,labTab:'progress'});
 }
 // Contrast recognition: prefer a stated problem over the area described as going well.
 const clauses=t.split(/\b(?:maar|alleen|echter|terwijl|behalve)\b/);
 if(clauses.length>1){
  const strong=clauses.filter(c=>positive.test(c)&&!negative.test(c)).flatMap(find);
  const weak=[...new Set(clauses.filter(c=>negative.test(c)).flatMap(find))].filter(k=>!strong.includes(k));
  if(weak.length===1&&strong.length){const k=weak[0],x=goals[k];return reply(chat,'Je zegt dat '+strong.map(s=>goals[s].label).join(' en ')+' beter loopt, maar '+x.label+' lastig is. '+statLine(report,k)+' Begin met '+x.exercise+'. Meet '+x.measure+'. Is dat vooral in wedstrijden of ook tijdens training?',{topic:k,stage:'followup',game:x.game});}
  if(weak.length>1)return reply(chat,'Je noemt '+weak.map(k=>goals[k].label).join(' en ')+' als lastig. Welke beperkt je nu het meest? Dan kiezen we één meetbaar aandachtspunt.');
 }
 if(/\b(zenuwachtig|zenuwen|wedstrijdspanning|druk|gespannen)\b/.test(t)&&/\b(wedstrijd|wedstrijdjes|darten|gooien|toernooi|leg|dubbels)\b/.test(t)){
  return reply(chat,'Klinkt alsof wedstrijdspanning je routine kan verstoren. Probeer dezelfde rustige voorbereiding per beurt in een korte 501-leg. Merk je het vooral bij een beslissende dubbel of al tijdens scoring?',{topic:'consistency',stage:'followup',game:'road122'});
 }
 if(/\b(26|41|45)\b/.test(t)&&/\b(steeds|alleen maar|telkens|vaak)\b/.test(t)&&/\b(gooi|gooien|scoor)\b/.test(t)&&!/\b(uit|over|rest|finish)\b/.test(t)){
  return reply(chat,'Je beschrijft terugkerende lage beurten. '+statLine(report,'scoring')+' Zonder doelvakregistratie weet ik niet waar de pijlen missen. Gaan de pijlen links of rechts van de 20, of belanden ze boven of onder het doel?',{topic:'scoring',stage:'followup',game:'road122'});
 }
 const corrected=t.replace(/\b(dubels|dubbelss)\b/g,'dubbels').replace(/\b(gemidelde|gemmidelde)\b/g,'gemiddelde').replace(/\b(finisching|finishhing)\b/g,'finishing').replace(/\b(tripels|trippels)\b/g,'triples');
 if(corrected!==t&&/\b(ik|mijn|trainen|oefenen|beter|mis)\b/.test(corrected)){
  const found=find(corrected);if(found.length===1){const k=found[0],x=goals[k];return reply(chat,'Bedoel je '+x.label+'? '+statLine(report,k)+' Probeer '+x.exercise+'. Waar loop je het meest tegenaan?',{topic:k,stage:'followup',game:x.game});}
 }
 if(find(t).length>1&&/\b(ik wil|beter worden|oefenen|trainen)\b/.test(t)&&!/\b(hoeveel|waarom)\b/.test(t)){
  return reply(chat,'Je noemt meerdere trainingsdoelen: '+find(t).map(k=>goals[k].label).join(' en ')+'. Welke wil je eerst aanpakken? Dan kiezen we een passende bestaande oefening.');
 }
 if(g&&/\b(hoe lang|hoeveel tijd|korter|weinig tijd|(?:ik heb|maar|slechts) \d{1,2} min(?:uten)?|korte training)\b/.test(t)){
  const n=t.match(/\b(\d{1,2}) min(?:uten)?\b/);const budget=n?Number(n[1]):null;
  if(budget===0)return reply(chat,'Dan hoef je nu niets te oefenen. Pak de training later weer op.');
  return reply(chat,(budget!==null?'Met '+budget+' minuten beschikbaar: ':'Als je weinig tijd hebt: ')+'kies alleen '+g.exercise+'. Stop wanneer je tijd op is; je hoeft geen ronde af te maken. Noteer '+g.measure+' als dat lukt.',{topic:focus,stage:'followup',game:g.game});
 }
 if(g&&goalOf(chat)&&/\b(oefen|oefening|bob|road to 10|121|treffers|pogingen|training|doelvak|dubbelkaart|99 darts|big fish)\b/i.test(last)&&/^(waarom|waarom dat|waarom deze oefening|waarom juist die|waarom raad je dat aan|wat meet ik dan|hoe meet ik dat|hoe weet ik of het werkt)$/.test(t)){
  return reply(chat,'Bij '+g.exercise+' kun je '+g.measure+' volgen. '+statLine(report,focus)+' Vergelijk meerdere rondes met gelijke instellingen; één ronde zegt nog weinig.',{topic:focus,stage:'followup',game:g.game});
 }
 if(g&&goalOf(chat)&&/^(iets anders|andere oefening|nog een oefening|heb je iets anders|die is saai|dat is saai|die vind ik saai|ik wil afwisseling)$/.test(t)){
  const alternatives={doubles:['map83','Dubbelkaart: vergelijk treffers op afzonderlijke dubbels.'],scoring:['99','99 Darts: registreer je resultaten op een vast target.'],finishing:['170','170 Big Fish: oefen het opbouwen en uitgooien van reststanden.'],consistency:['consistent60','Consistency: vergelijk beurten op dezelfde instellingen.']};
  const [game,description]=alternatives[focus];return reply(chat,'Andere oefening voor '+g.label+': '+description+' Kies wat je prettig vindt om te oefenen.',{topic:focus,stage:'followup',game});
 }
 // Short answers to the question about where misses occur.
 if(chat.topic==='doubles'&&chat.stage==='followup'&&words.length<=8){
  const targets=words.filter(validTarget).map(x=>x.toUpperCase());
  if(targets.length)return reply(chat,'Je noemt '+[...new Set(targets)].join(' en ')+'. Noteer op die vakken zowel missers als treffers; vergelijk dat met een andere dubbel. Levert vooral de eerste poging problemen op of de hele beurt?',{stage:'test',game:'bob'});
 }
 if(g&&goalOf(chat)&&/^(?:(?:het )?(?:gaat|ging) )?(?:veel )?(?:beter|slechter|zelfde|hetzelfde|nog steeds slecht|nog niet gelukt)$/.test(t)&&last){
  return reply(chat,'Dat is je eigen terugblik op '+g.label+'. '+statLine(report,focus)+' Wil je vertellen hoeveel pogingen of beurten je had, of na een volgende training opnieuw vergelijken? Ik schrijf geen scores weg vanuit deze chat.',{stage:'followup',game:g.game});
 }
 if(/\b(geen idee|weet ik niet|weet niet|geen flauw idee)\b/.test(t)&&words.length<=6&&chat.topic!=='general'){
  return reply(chat,g?'Dan beginnen we klein: probeer '+g.exercise+' en noteer '+g.measure+'. Daarna kunnen we gericht verder.':'Geen probleem. Kijk eerst of het om het doelvak gaat of de stand van de dart in het bord. Je hoeft nu niets aan je materiaal te veranderen.',{...(g?{game:g.game}:{})});
 }
 return null;
}

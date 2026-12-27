// Context-aware offline conversation routing. Never generates unverified facts or writes saves.
import {knowledgeAnswer} from './coach-knowledge.js';
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+ ]/g,' ').replace(/\s+/g,' ').trim();
const goals={
 doubles:{label:'dubbels',game:'bob',exercise:'een korte dubbelronde met Bob’s 27',measure:'pogingen en treffers per dubbel'},
 scoring:{label:'scoring',game:'road122',exercise:'Road to 10 op 20 of 19',measure:'treffers op het gekozen doelvak'},
 finishing:{label:'finishing',game:'121',exercise:'een paar 121-finishes',measure:'resterende score en of de finish lukte'},
 consistency:{label:'consistentie',game:'road122',exercise:'een korte Road to 10 met dezelfde routine',measure:'verschillen tussen herhaalde rondes'}
};
// Only these existing drill routes can be remembered as an exercise for a focus.
const alternativeDrills={
 doubles:[{game:'map83',exercise:'Dubbelkaart op een gekozen dubbel',measure:'pogingen en treffers per dubbel'},{game:'double60',exercise:'Double or Nothing op een gekozen dubbel',measure:'je langste reeks treffers'}],
 scoring:[{game:'99',exercise:'99 Darts op 20',measure:'treffers of ringpunten onder dezelfde instellingen'},{game:'ton60',exercise:'100+ Challenge',measure:'het aantal 100+ beurten'}],
 finishing:[{game:'170',exercise:'170 Big Fish',measure:'geslaagde finishes en resterende score'},{game:'ladder',exercise:'Checkout Ladder',measure:'de bereikte finish en geslaagde pogingen'}],
 consistency:[{game:'consistent60',exercise:'Consistency Challenge',measure:'verschil tussen hoogste en laagste beurt'},{game:'cold83',exercise:'Koude start',measure:'gehaalde opdrachten bij dezelfde pauze'}]
};
const drillSteps={
 bob:'Begin bij de eerste dubbel in de gekozen volgorde. Registreer per beurt drie pogingen, ook als je mist. Vergelijk vooral hoeveel dubbels je raakt.',
 road122:'Kies 20 of 19 en een doel van 10 punten. Single +1, dubbel +2, triple +3, mis −1. Vergelijk het aantal benodigde pijlen met dezelfde instellingen.',
 '121':'Kies een haalbare startfinish en dartlimiet. Registreer of je de finish met een dubbel afsluit; bekijk daarna het bereikte doel.',
 map83:'Kies één dubbel op de kaart. Registreer zowel treffers als missers; grijze vakken betekenen dat er nog geen gegevens zijn.',
 double60:'Kies één dubbel en volg de reeks in het spel. Vergelijk je langste reeks met dezelfde instellingen.',
 '99':'Kies één doelvak. Registreer iedere pijl volgens de gekozen spelinstelling; vergelijk alleen rondes met hetzelfde doel.',
 ton60:'Registreer elke beurt van drie pijlen en kijk hoeveel beurten 100 of meer zijn.',
 '170':'Begin met de ingestelde finish en registreer elke poging volgens de spelregels. Kijk welke reststanden je bereikt.',
 ladder:'Kies een haalbare startfinish. Per poging heb je drie pijlen; bij succes ga je naar de volgende haalbare finish.',
 consistent60:'Registreer je beurten met dezelfde instellingen en vergelijk het verschil tussen de hoogste en laagste beurt.',
 cold83:'Kies één opdracht en een vaste pauze. Registreer per ronde of je opdracht binnen drie pijlen lukt.'
};
export function exerciseFor(topic,id){
 if(!Object.hasOwn(goals,topic))return null;
 return [goals[topic],...alternativeDrills[topic]].find(x=>x.game===id)??null;
}
export function personalStatAnswer(raw,report){
 const t=clean(raw);
 if(!/\b(mijn|ik|me|mij)\b/.test(t)||!/\b(hoe|hoeveel|wat|welke|toon|laat zien)\b/.test(t))return null;
 // Mathematical questions still belong to the authoritative knowledge calculator.
 if(/\b(als ik|stel|bereken|berekenen|in \d+ (?:darts?|pijl(?:en)?))\b/.test(t))return null;
 const s=report?.lab?.stats;
 if(/\b(180(?:s| ers| er| s)?|maxima|maxes)\b/.test(t)&&/\b(hoeveel|aantal|gegooid|heb|had|maak)\b/.test(t)){
  if(!s||!Number.isInteger(s.maxes)||s.maxes<0||!Number.isInteger(s.completeLegs)||s.completeLegs<1)return {text:'Je aantal 180’s is onbekend: er zijn nog geen volledig geregistreerde vergelijkbare 501-legs. Ontbrekende beurten tellen niet als nul.'};
  return {text:'Geregistreerde 180’s: '+s.maxes+' in '+s.completeLegs+' van '+s.legs+' vergelijkbare 501-legs met volledige beurtlogs. Dit is geen totaal over alle spelmodi; ontbrekende beurtlogs kunnen niet worden meegeteld.'};
 }
 if(/\b(first ?9|first nine|eerste negen|eerste 9)\b/.test(t)){
  if(!s||!Number.isFinite(s.firstNineAverage)||!Number.isInteger(s.firstNineLegs)||s.firstNineLegs<1)return {text:'Je persoonlijke First 9-gemiddelde is onbekend: er zijn nog geen betrouwbare openingsbeurten in je geregistreerde 501-legs.'};
  return {text:'Je geregistreerde First 9-gemiddelde is '+fmt(s.firstNineAverage)+' over '+s.firstNineLegs+' vergelijkbare 501-legs met een bekende eerste negen pijlen. Vergelijk dit met je volledige 501-gemiddelde'+(Number.isFinite(s.average)?' van '+fmt(s.average):'')+'.'};
 }
 return null;
}
const patterns={
 doubles:/\b(dubbel(?:s|en)?|double(?:s)?|tops|d(?:20|1[0-9]|[1-9]))\b/,
 scoring:/\b(scoring|score(?:s|n)?|gemiddelde|avg|triple(?:s)?|treble(?:s)?|lage beurten|first 9)\b/,
 finishing:/\b(finish(?:es|en|ing)?|checkout(?:s)?|uitgooien|uitchecken|reststanden)\b/,
 consistency:/\b(consistentie|consistent|constant|constanter|wisselend|schommel(?:t|en)|ritme|wedstrijdspanning|zenuwen|concentratie|routine)\b/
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
 const t=clean(raw),last=chat.messages.at(-1)?.text??'',focus=selectedFocus(t,chat,report),g=goals[focus],selected=focus===chat.topic?exerciseFor(focus,chat.exercise)||g:g,words=t.split(' ');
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
 if(/^(?:waarom|hoe kan dat|waar lag het aan)$/.test(t)&&chat.reflection?.kind==='match'&&chat.reflection.outcome==='loss')return reply(chat,'Zonder de scores en dubbelpogingen kan ik niet vaststellen waarom je verloor. Kwam je meestal wel op een finish, of liep je al achter door lage scoring?',{topic:'general',stage:'followup'});
 if(/\b(?:niet meer constant|niet constant|constanter|consistentie|wisselvallig)\b/.test(t)&&/\b(?:ik|mijn)\b/.test(t)&&/\b(?:wil|merk|veranderen|beter|worden|gaat|gooi)\b/.test(t)){
  const direction=/\b(?:1 en 5|5 en 1|1 of 5|5 of 1)\b/.test(t);
  return reply(chat,'Je wilt constanter gooien. '+(direction?'Je noemt ook de 1 en 5 naast de 20. Vergelijk op één doelvak waar je pijlen landen, zowel aan het begin als later in een sessie. ':'Vergelijk je eigen beurten bij dezelfde voorbereiding en hetzelfde doelvak. ')+statLine(report,'consistency')+' Probeer een korte Consistency Challenge. Verander niet alles tegelijk en neem pauze wanneer nodig.',{topic:'consistency',stage:'followup',game:'consistent60'});
 }
 // Contrast recognition: prefer a stated problem over the area described as going well.
 const clauses=t.split(/\b(?:maar|alleen|echter|terwijl|behalve)\b/);
 if(clauses.length>1){
  const strong=clauses.filter(c=>positive.test(c)&&!negative.test(c)).flatMap(find);
  const weak=[...new Set(clauses.filter(c=>negative.test(c)).flatMap(find))].filter(k=>!strong.includes(k));
  if(weak.length===1&&strong.length){const k=weak[0],x=goals[k];return reply(chat,'Je zegt dat '+strong.map(s=>goals[s].label).join(' en ')+' beter loopt, maar '+x.label+' lastig is. '+statLine(report,k)+' Begin met '+x.exercise+'. Meet '+x.measure+'. Is dat vooral in wedstrijden of ook tijdens training?',{topic:k,stage:'followup',game:x.game});}
  if(weak.length>1)return reply(chat,'Je noemt '+weak.map(k=>goals[k].label).join(' en ')+' als lastig. Welke beperkt je nu het meest? Dan kiezen we één meetbaar aandachtspunt.');
 }
 if(/\b(zenuwachtig|zenuwen|wedstrijdspanning|druk|gespannen)\b/.test(t)&&/\b(wedstrijd(?:en)?|wedstrijdjes|darten|gooien|toernooi(?:en)?|leg|dubbels)\b/.test(t)){
  return reply(chat,'Klinkt alsof wedstrijdspanning je routine kan verstoren. Probeer dezelfde rustige voorbereiding per beurt in een korte 501-leg. Merk je het vooral bij een beslissende dubbel of al tijdens scoring?',{topic:'consistency',stage:'followup',game:'road122'});
 }
 if(/\b(26|41|45)\b/.test(t)&&/\b(steeds|alleen maar|telkens|vaak)\b/.test(t)&&/\b(gooi|gooien|scoor)\b/.test(t)&&!/\b(uit|over|rest|finish)\b/.test(t)){
  return reply(chat,'Je beschrijft terugkerende lage beurten. '+statLine(report,'scoring')+' Zonder doelvakregistratie weet ik niet waar de pijlen missen. Gaan de pijlen links of rechts van de 20, of belanden ze boven of onder het doel?',{topic:'scoring',stage:'followup',game:'road122'});
 }
 if(/\b(ik|mijn)\b/.test(t)&&/\b(steeds|vaak|telkens|meestal)\b/.test(t)&&/\b(1 en 5|5 en 1|1 of 5|5 of 1|s1 en s5|s5 en s1)\b/.test(t)&&/\b(gooi|gooien|zitten|belanden|landen|raak|mis|treffen)\b/.test(t)){
  return reply(chat,'Je noemt de 1 en 5, de twee vakken naast de 20. Mik je eigenlijk op de 20? Dan kan een korte Road to 10 op 20 helpen om werkelijke treffers te vergelijken. Noteer ook missers links en rechts van je doel; uit die beschrijving alleen kan ik de oorzaak niet vaststellen.',{topic:'scoring',stage:'followup',game:'road122'});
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
  return reply(chat,(budget!==null?'Met '+budget+' minuten beschikbaar: ':'Als je weinig tijd hebt: ')+'kies alleen '+selected.exercise+'. Stop wanneer je tijd op is; je hoeft geen ronde af te maken. Noteer '+selected.measure+' als dat lukt.',{topic:focus,stage:'followup',game:selected.game});
 }
 if(find(t).length===1&&/\b(?:ik wil|beter worden|liever|eigenlijk|doel)\b/.test(t)&&!/\b(?:hoeveel|waarom)\b/.test(t)){
  const k=find(t)[0],x=goals[k];return reply(chat,'Duidelijk, je kiest '+x.label+'. '+statLine(report,k)+' Probeer '+x.exercise+'. Meet '+x.measure+'. Waar loop je daarbij tegenaan?',{topic:k,stage:'followup',game:x.game});
 }
 if(!g&&/\b(?:ik heb|maar|slechts) \d{1,2} min(?:uten)?\b/.test(t)&&/\b(trainen|training|oefenen|darten|tijd)\b/.test(t)){
  const budget=Number(t.match(/\b(\d{1,2}) min(?:uten)?\b/)[1]);
  if(!budget)return reply(chat,'Dan hoef je nu niets te oefenen. Pak de training later weer op.');
  return reply(chat,'Met '+budget+' minuten kun je één korte oefening kiezen. Wil je scoring, dubbels of finishing oefenen? Dan kies ik iets dat bij je doel past.',{topic:'general',stage:'followup'});
 }
 if(g&&goalOf(chat)&&last&&/^(hoe dan|hoe doe ik dat|wat moet ik nu doen|hoe begin ik|hoe werkt die oefening)$/.test(t)){
  return reply(chat,'Open '+selected.exercise+'. '+(drillSteps[selected.game]||'Houd de instellingen gelijk.')+' Noteer '+selected.measure+'. Je kunt de oefening starten via de knop hieronder; stop wanneer je genoeg hebt geoefend.',{topic:focus,stage:'followup',game:selected.game});
 }
 if(g&&goalOf(chat)&&/\b(oefen|oefening|bob|road to 10|121|treffers|pogingen|training|doelvak|dubbelkaart|99 darts|big fish)\b/i.test(last)&&/^(waarom|waarom dat|waarom deze oefening|waarom juist die|waarom raad je dat aan|wat meet ik dan|hoe meet ik dat|hoe weet ik of het werkt)$/.test(t)){
  return reply(chat,'Bij '+selected.exercise+' kun je '+selected.measure+' volgen. '+statLine(report,focus)+' Vergelijk meerdere rondes met gelijke instellingen; één ronde zegt nog weinig.',{topic:focus,stage:'followup',game:selected.game});
 }
 if(g&&goalOf(chat)&&/^(iets anders|andere oefening|nog een oefening|heb je iets anders|die is saai|dat is saai|die vind ik saai|ik wil afwisseling)$/.test(t)){
  const choices=[g,...alternativeDrills[focus]],index=choices.findIndex(x=>x.game===selected.game),next=choices[(index+1)%choices.length];
  return reply(chat,'Andere oefening voor '+g.label+': '+next.exercise+'. Meet '+next.measure+'. Kies wat je prettig vindt om te oefenen.',{topic:focus,stage:'followup',game:next.game});
 }
 // Short answers to the question about where misses occur.
 if(chat.topic==='doubles'&&chat.stage==='followup'&&words.length<=8){
  const targets=words.filter(validTarget).map(x=>x.toUpperCase());
  if(targets.length)return reply(chat,'Je noemt '+[...new Set(targets)].join(' en ')+'. Noteer op die vakken zowel missers als treffers; vergelijk dat met een andere dubbel. Levert vooral de eerste poging problemen op of de hele beurt?',{stage:'test',game:selected?.game??'bob'});
 }
 if(g&&goalOf(chat)&&/^(?:(?:het )?(?:gaat|ging) )?(?:veel )?(?:beter|slechter|zelfde|hetzelfde|nog steeds slecht|nog niet gelukt)$/.test(t)&&last){
  return reply(chat,'Dat is je eigen terugblik op '+g.label+'. '+statLine(report,focus)+' Wil je vertellen hoeveel pogingen of beurten je had, of na een volgende training opnieuw vergelijken? Ik schrijf geen scores weg vanuit deze chat.',{stage:'followup',game:selected.game});
 }
 if(/\b(geen idee|weet ik niet|weet niet|geen flauw idee)\b/.test(t)&&words.length<=6&&chat.topic!=='general'){
  return reply(chat,g?'Dan beginnen we klein: probeer '+selected.exercise+' en noteer '+selected.measure+'. Daarna kunnen we gericht verder.':'Geen probleem. Kijk eerst of het om het doelvak gaat of de stand van de dart in het bord. Je hoeft nu niets aan je materiaal te veranderen.',{...(g?{game:selected.game}:{})});
 }
 return null;
}

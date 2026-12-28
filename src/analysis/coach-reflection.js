// A small, typed local memory for self-reported dart experiences. It never writes match history.
const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const number=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const fmt=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:1});
const topics={match:'general',doubles:'doubles',finish:'finishing',maximum:'scoring',form:'consistency'};
const focus={
 scoring:{topic:'scoring',game:'road122',text:'Road to 10 op 20 of 19. Noteer treffers en missers op het gekozen doelvak.'},
 doubles:{topic:'doubles',game:'bob',text:'Bob’s 27 of Dubbelkaart. Noteer pogingen en treffers per dubbel.'},
 finishing:{topic:'finishing',game:'121',text:'121 Challenge. Noteer de reststand en of de finish lukte.'},
 consistency:{topic:'consistency',game:'consistent60',text:'Consistency Challenge. Vergelijk je beurten bij dezelfde instellingen.'}
};
const kinds=Object.keys(topics),outcomes=['win','loss','draw','good','bad','mixed'];
export function checkedReflection(v){
 if(!v||!kinds.includes(v.kind))return null;
 const n=(x,min,max)=>int(x,min,max)?x:null;
 const r={kind:v.kind,outcome:outcomes.includes(v.outcome)?v.outcome:null,a:n(v.a,0,100),b:n(v.b,0,100),hits:n(v.hits,0,10000),attempts:n(v.attempts,1,10000),misses:n(v.misses,0,10000),rate:number(v.rate,0,100)?v.rate:null,value:n(v.value,2,1001),darts:n(v.darts,1,300),count:n(v.count,1,10000),legs:n(v.legs,1,10000)};
 if(r.kind==='match'&&!['win','loss','draw'].includes(r.outcome))return null;
 if(r.kind==='form'&&!['good','bad','mixed'].includes(r.outcome))return null;
 if(r.kind==='doubles'&&(r.hits===null&&r.misses===null&&r.rate===null||r.attempts!==null&&((r.hits??0)>r.attempts||(r.misses??0)>r.attempts||r.hits!==null&&r.misses!==null&&r.hits+r.misses!==r.attempts)))return null;
 if(r.kind==='finish'&&r.value===null||r.kind==='maximum'&&r.count===null)return null;
 return r;
}
const response=(kind,data,text,options={})=>({topic:topics[kind],stage:'followup',reflection:checkedReflection({kind,...data}),text,...options});
const focusOf=t=>/\b(dubbel(?:s|en)?|double(?:s)?|tops|d(?:20|1[0-9]|[1-9]))\b/.test(t)?'doubles':/\b(finishing|finish(?:es|en)?|checkout(?:s)?|uitgooien)\b/.test(t)?'finishing':/\b(scoring|scoren|score|lage beurten|triples?)\b/.test(t)?'scoring':/\b(ritme|consistentie|spanning|zenuwen)\b/.test(t)?'consistency':null;
const own=/\b(ik|mijn|me|mij|vandaag|net|gisteren)\b/;
const countLegs=t=>{const m=t.match(/\b(\d{1,4})\s+legs?\b/);return m&&int(Number(m[1]),1,10000)?Number(m[1]):null;};
const countDarts=t=>{const m=t.match(/\b(\d{1,3}|een|twee|drie)\s+(?:darts?|pijl(?:en)?)\b/);return m?({een:1,twee:2,drie:3}[m[1]]??Number(m[1])):null;};
function doubleResult(hits,attempts){
 return 'Je geeft '+hits+' treffers uit '+attempts+' dubbelpogingen aan ('+fmt(100*hits/attempts)+'%). Dit is je eigen meting, geen opgeslagen wedstrijdstatistiek. Welke dubbels waren het lastigst?';
}
function finishResult(v,darts){
 const possible=Array.from({length:20},(_,i)=>i+1).flatMap(n=>[n,2*n,3*n]).concat(25,50,0);
 const doubles=Array.from({length:20},(_,i)=>2*(i+1)).concat(50);
 const legal=darts===1?doubles.includes(v):darts===2?doubles.some(d=>possible.includes(v-d)):doubles.some(d=>possible.some(a=>possible.includes(v-d-a)));
 if(darts<=3&&!legal)return 'Je noemt '+v+' uit in '+darts+' '+(darts===1?'pijl':'pijlen')+'. Dat kan niet met standaard double-out. Bedoel je een andere spelregel, een andere reststand of meer pijlen?';
 return 'Je zegt dat je '+v+' hebt uitgegooid in '+darts+' '+(darts===1?'pijl':'pijlen')+'. '+(darts<=3?'Welke vakken raakte je? Zo kunnen we de route bespreken.':'Op welke dubbel gooide je uiteindelijk uit?');
}
export function reportedReflectionTurn(chat,raw){
 const t=clean(raw).replace(/(\d)\s+procent\b/g,'$1%'),last=chat.messages.at(-1)?.text??'',old=checkedReflection(chat.reflection);
 // Explicit factual questions, math, tournament scheduling and average statements have their own routes.
 if(/\b(toernooi|tournooi|tournament|kampioenschap|als ik|stel dat|bereken(?:en)?|hoeveel|welke regels|wat betekent|wat is|hoe gooi ik|hoe speel|gemiddeld(?:e)?|avg|average|first ?9)\b/.test(t))return null;
 // A literal score is kept as stated; 3-2 lost may be written with either player's score first.
 const result=t.match(/\b(gewonnen|verloren|gelijkgespeeld|gelijk gespeeld|won|verloor)\b/),pair=t.match(/\b(\d{1,2})\s*[-:–]\s*(\d{1,2})\b/);
 if(result&&own.test(t)&&! /\b(ik wil|wil winnen|als|zou|misschien|niet)\b/.test(t)){
  const outcome=/verloren|verloor/.test(result[1])?'loss':/gewonnen|won/.test(result[1])?'win':'draw';
  const score=pair?pair[1]+'–'+pair[2]:null,focusKey=focusOf(t);
  const beginning=(outcome==='win'?'Je hebt de wedstrijd gewonnen':outcome==='loss'?'Je hebt de wedstrijd verloren':'Je speelde gelijk')+(score?' (uitslag '+score+').':'.');
  if(focusKey&&/\b(mis|slecht|lastig|moeite)\b/.test(t)){const f=focus[focusKey];return response('match',{outcome,a:pair?Number(pair[1]):null,b:pair?Number(pair[2]):null},beginning+' Je noemt '+(focusKey==='doubles'?'dubbels':focusKey)+' als aandachtspunt. Probeer '+f.text,{topic:f.topic,game:f.game});}
  return response('match',{outcome,a:pair?Number(pair[1]):null,b:pair?Number(pair[2]):null},beginning+' '+(outcome==='loss'?'Jammer als het dichtbij was. Waar verloor je vooral kansen: scoring, dubbels of finishing?':outcome==='win'?'Wat maakte volgens jou het grootste verschil: scoring, dubbels of finishing?':'Wat wil je meenemen naar je volgende wedstrijd: scoring, dubbels of finishing?'));
 }
 const ratio=t.match(/\b(\d{1,4})\s*(?:van de|van|uit|\/)\s*(\d{1,4})\s*(?:dubbels?|dubbelpogingen|double(?:s)?)\b/);
 if(ratio&&own.test(t)&&/\b(raak(?:te|t)?|geraakt|gooi|gooide|checkte|gegooid|hitte)\b/.test(t)){
  const hits=Number(ratio[1]),attempts=Number(ratio[2]);
  if(!int(hits,0,10000)||!int(attempts,1,10000)||hits>attempts)return {topic:'doubles',stage:'followup',text:'Het aantal treffers kan niet groter zijn dan het aantal pogingen. Welke twee aantallen bedoel je?'};
  return response('doubles',{hits,attempts,misses:attempts-hits},doubleResult(hits,attempts),{game:'bob'});
 }
 const rate=t.match(/\b(\d{1,3}(?:[.,]\d{1,2})?)\s*%\s*(?:op (?:de |mijn )?)?(?:dubbels?|dubbelpogingen|double(?:s)?)\b|\b(?:dubbelpercentage|checkoutpercentage)\s*(?:is|van)?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*%/);
 if(rate&&own.test(t)){
  const value=Number((rate[1]??rate[2]).replace(',','.'));if(!number(value,0,100))return {topic:'doubles',stage:'followup',text:'Een dubbelpercentage ligt tussen 0 en 100%. Welk percentage bedoel je?'};
  return response('doubles',{rate:value},'Je noemt '+fmt(value)+'% op de dubbels. Dat is je eigen meting. Over hoeveel dubbelpogingen heb je dit gemeten? Een kleine reeks kan sterk wisselen.',{game:'bob'});
 }
 const miss=t.match(/\b(?:mis(?:te|s)?|miste er)\s+(\d{1,4})\s+(?:dubbels?|dubbelpogingen|darts? (?:op|voor) (?:de )?(?:dubbel|tops))\b|\b(\d{1,4})\s+dubbels?\s+gemist\b/);
 if(miss&&own.test(t)){
  const misses=Number(miss[1]??miss[2]);return response('doubles',{misses},'Je noemt '+misses+' gemiste dubbelpogingen. Om je dubbelpercentage te begrijpen heb ik ook het aantal geraakte dubbels uit diezelfde reeks nodig. Hoeveel raakte je er?',{game:'bob'});
 }
 const finished=t.match(/\b(\d{1,4})\s*(?:uitgegooid|gefinisht|gecheckt|uit gegooid|uitgecheckt)\b|\b(?:checkte|finishte|gooide uit)\s+(\d{1,4})\b|\bgooide\s+(\d{1,4})\s+uit\b/);
 if(finished&&own.test(t)&&! /\b(niet|bijna|mis(?:te)?|proberen|wil)\b/.test(t)){
  const value=Number(finished[1]??finished[2]??finished[3]),darts=countDarts(t);
  if(!int(value,2,1001))return null;
  if(darts!==null&&int(darts,1,300))return response('finish',{value,darts},finishResult(value,darts));
  return response('finish',{value},'Je hebt '+value+' uitgegooid, zeg je. '+(value===170?'Dat is de Big Fish als je hem in drie darts met dubbel uit gooide. ':'')+'In hoeveel pijlen finishte je die reststand?');
 }
 const max=t.match(/\b(\d{1,4})\s+180\s*(?:['’]?s|['’]?ers|x)?\b/),single=/\b(?:gooi|gooide|gegooid|raakte|scoorde)\s+(?:net\s+|vandaag\s+|een\s+)?180\b|\b180\s+gegooid\b/.test(t);
 if(own.test(t)&&(max||single)&&/\b(gooi|gooide|gegooid|scoorde|raakte|had|heb)\b/.test(t)&&!/\b(bijna|nog geen|niet|ik wil|over|uit)\b/.test(t)){
  const count=max?Number(max[1]):1,l=countLegs(t);if(!int(count,1,10000))return null;
  return response('maximum',{count,legs:l},'Je zegt dat je '+count+' keer 180 hebt gegooid'+(l?' over '+l+' legs':'')+'. '+(l?'Hoe gingen de overige beurten, vooral als je geen triple raakte?':'Over hoeveel legs was dat? Dan kunnen we bespreken hoe constant je scoring was.'));
 }
 if(own.test(t)&&/\b(gooi|gooide|darten|dart|gooien|ging)\b/.test(t)&&/\b(slecht|waardeloos|lukt niet|niet lekker|geen ritme|uit vorm|kan .* niet meer darten|supergoed|heel goed|lekker)\b/.test(t)&&!focusOf(t)){
  const bad=/\b(slecht|waardeloos|lukt niet|niet lekker|geen ritme|uit vorm|niet meer)\b/.test(t);
  return response('form',{outcome:bad?'bad':'good'},bad?'Dat is frustrerend als je worpen niet lopen zoals je verwacht. Eén mindere sessie zegt niet dat je je niveau kwijt bent. Wat ging vooral mis: scoring, dubbels of je ritme?':'Je geeft aan dat het lekker ging. Wat werkte vandaag vooral: scoring, dubbels of je ritme?');
 }
 if(!old)return null;
 // Only use the context for the particular question the coach just asked.
 if(['match','form'].includes(old.kind)&&/scoring, dubbels of/.test(last)&&t.length<100){
  const k=focusOf(t);if(k){const f=focus[k];return response(old.kind,old,'Dat geeft een concreet aandachtspunt. Kies '+f.text+' Vergelijk je volgende resultaten zonder één losse sessie te zwaar te laten wegen.',{topic:f.topic,game:f.game});}
 }
 if(old.kind==='doubles'&&old.rate!==null&&old.attempts===null&&/Over hoeveel dubbelpogingen/.test(last)){
  const m=t.match(/^(\d{1,4})(?: dubbelpogingen| pogingen| darts)?[.!]?$/);
  if(m&&int(Number(m[1]),1,10000))return response('doubles',{...old,attempts:Number(m[1])},'Dus '+fmt(old.rate)+'% over '+m[1]+' pogingen volgens jouw meting. Welke dubbels waren het lastigst?',{game:'bob'});
 }
 if(old.kind==='doubles'&&old.misses!==null&&old.hits===null&&/Hoeveel raakte/.test(last)){
  const m=t.match(/^(?:ik raakte |raakte |ik heb )?(\d{1,4})(?: geraakt| raak| dubbels?)?[.!]?$/);
  if(m){const hits=Number(m[1]),attempts=hits+old.misses;if(attempts>0&&attempts<=10000)return response('doubles',{hits,attempts,misses:old.misses},'Als dit dezelfde reeks is: '+doubleResult(hits,attempts),{game:'bob'});}
 }
 if(old.kind==='finish'&&old.darts===null&&/In hoeveel pijlen/.test(last)&&t.length<60){
  const darts=countDarts(t)??(/^\d{1,3}$/.test(t)?Number(t):null);
  if(int(darts,1,300))return response('finish',{...old,darts},finishResult(old.value,darts));
 }
 if(old.kind==='finish'&&old.darts!==null&&old.darts<=3&&/Welke vakken raakte je/.test(last)){
  const parts=t.toUpperCase().replace(/\b(?:IK|RAAKTE|GOOIDE|EN|DAARNA|TOEN)\b/g,'').replace(/[,;→+\/–-]/g,' ').trim().split(/\s+/);
  if(parts.length===old.darts&&parts.length<=3&&parts.every(p=>/^(?:[SDT](?:[1-9]|1[0-9]|20)|BULL|25|50)$/.test(p))){
   const values=parts.map(p=>p==='BULL'||p==='50'?50:p==='25'?25:Number(p.slice(1))*({S:1,D:2,T:3}[p[0]]));
   const lastPart=parts.at(-1),sum=values.reduce((a,b)=>a+b,0),double=lastPart==='BULL'||lastPart==='50'||lastPart.startsWith('D');
   return response('finish',old,sum===old.value&&double?'Die route klopt voor '+old.value+' met double-out. Wil je vergelijkbare reststanden oefenen in 121?':'Die vakken tellen op tot '+sum+(double?'':' en eindigen niet met een dubbel')+'. Bedoel je een andere route of reststand?',{game:'121'});
  }
 }
 if(old.kind==='maximum'&&old.legs===null&&/Over hoeveel legs/.test(last)&&t.length<50){
  const l=countLegs(t)??(/^\d{1,4}$/.test(t)?Number(t):null);
  if(int(l,1,10000))return response('maximum',{...old,legs:l},'Dus '+old.count+' keer 180 over '+l+' legs volgens jouw telling. Hoe gingen de lagere beurten? Regelmatig 60+ gooien kan net zo belangrijk zijn voor je gemiddelde.',{game:'road122'});
 }
 return null;
}

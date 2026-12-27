import {readNotebook,saveNotebook,addNote,removeNote,archiveTournament,addTrial,removeTrial,trialReport,recordQuiz,progressReview,reviewMatches,matchReview,quizQuestions,matchReplay,trialSeries,journalNotes} from '../analysis/coach-development.js';
import {createPlan,readPlan,savePlan,adaptiveTraining} from '../analysis/intelligence.js';
import {readChat} from '../analysis/coach-chat.js';
import {liveProfile} from './live.js';
const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const B=(text,action)=>{const n=E('button',text);n.type='button';n.onclick=action;return n;};
const label=(s,n)=>{const l=E('label',s);l.append(n);return l;};
const input=(name,max=80)=>{const i=E('input');i.maxLength=max;i.setAttribute('aria-label',name);return i;};
const numeric=(name,min,max,value)=>{const i=input(name);i.type='number';i.min=min;i.max=max;i.step=1;i.value=value;return i;};
const select=(name,options)=>{const s=E('select');s.setAttribute('aria-label',name);for(const [v,t] of options)s.add(new Option(t,v));return s;};
const num=n=>n==null?'—':Number(n).toLocaleString('nl-NL',{maximumFractionDigits:2});
const signed=n=>n==null?'onvoldoende data':(n>0?'+':'')+num(n);
const focusName={doubles:'Dubbels',scoring:'Scoring',finishing:'Finishing',variation:'Consistentie',balanced:'Afwisseling',auto:'Automatisch'};
const metrics=items=>{const box=E('div',null,'dv13-metrics');for(const [name,value] of items){const d=E('div');d.append(E('small',name),E('strong',String(value)));box.append(d);}return box;};
export function mountCoachDevelopment({getProfile,allowed,openGame,gameName,onPlanSaved,openAdaptive}){
 const root=E('details',null,'dv14-development');root.id='dv14Development';root.append(E('summary','Coach Lab · voortgang, wedstrijdanalyse en notebook'));
 const tabs=E('nav',null,'dv131-tabs');tabs.setAttribute('aria-label','Coach Lab');const body=E('div',null,'dv14-devbody');body.id='dv14DevBody';const status=E('p',null,'dv14-note');status.id='dv14DevStatus';status.setAttribute('role','status');root.append(tabs,body,status);
 const labels=[['progress','Voortgang'],['review','Wedstrijdanalyse'],['equipment','Materiaaltest'],['notebook','Notebook'],['quiz','Quiz']];
 let active=null,tab='progress',quiz=null,selectedMatch='',noteDraft='',journalKind='',journalQuery='',skipToggle=false;
 for(const [id,title] of labels){const b=B(title,()=>{tab=id;render();});b.dataset.devtab=id;tabs.append(b);}
 const data=()=>liveProfile(localStorage,active);
 function guard(p){return !!p&&p===active&&p===getProfile()&&allowed();}
 function mutate(p,fn,message){if(!guard(p))return;try{const next=fn(readNotebook(localStorage,p));saveNotebook(localStorage,p,next);render();status.textContent=message;}catch(e){status.textContent=e.message;}}
 function launch(id,p){if(guard(p))openGame(id);}
 function saveTraining(p,goal,evidence){if(!guard(p))return;try{const old=readPlan(localStorage,p);if(old&&!confirm('Huidig trainingsplan vervangen? Je bestaande scores en carrière blijven behouden.'))return;const plan=createPlan(data(),p,goal);if(evidence)plan.evidence.unshift(evidence.slice(0,500));savePlan(localStorage,p,plan);onPlanSaved();status.textContent='Trainingsplan opgeslagen.';}catch(e){status.textContent=e.message;}}
 function renderProgress(p){
  const r=progressReview(data(),p),a=r.current,b=r.previous;body.append(E('h4','Laatste 30 dagen tegenover de vorige 30 dagen'),metrics([['501 AVG',num(a.average)+' / '+num(b.average)],['Vergelijkbare legs',a.legs+' / '+b.legs],['AVG verschil',signed(r.avgDelta)],['Dubbel %',num(a.doubleRate)+' / '+num(b.doubleRate)],['Dubbelverschil (pp)',signed(r.doubleDelta)],['Dubbelpogingen',a.doubleAttempts+' / '+b.doubleAttempts]]));
  body.append(E('p','Minimaal vijf vergelijkbare legs per periode voor AVG-vergelijking en twintig geregistreerde dubbelpogingen per periode voor dubbelvergelijking. '+r.unknownDates+' legs zonder datum tellen niet mee.','dv14-note'),E('h4','Adaptieve trainingsfocus: '+focusName[r.coach.focus]),E('p',r.coach.evidence.join(' ')),E('p',r.coach.note,'dv14-note'));
  const actions=E('div',null,'dv13-actions');for(const id of r.gameIds)actions.append(B('Open '+gameName(id),()=>launch(id,p)));actions.append(B('Gebruik dit trainingsplan',()=>saveTraining(p,r.goal,'Adaptieve coach op basis van laatste 30 dagen.')));body.append(actions);
  const a15=adaptiveTraining(data(),p),adapt=E('details');adapt.append(E('summary','Training op maat'));
  adapt.append(E('p','Road to 10 · voorstel: '+a15.road.number+(a15.road.enough?' (de langzamer afgeronde sessies)':' (bouw vergelijkbare resultaten op)')));
  for(const row of a15.road.rows)adapt.append(E('p',row.number+' · '+row.sessions+' sessies · '+num(row.average)+' darts gemiddeld'));
  adapt.append(E('p','Alleen afgeronde doelen van 10 punten over de afgelopen 30 dagen; instellingen en omstandigheden kunnen verschillen. Geen gemeten raakpercentage.','dv14-note'),B('Open aanbevolen Road to 10',()=>{if(guard(p)){if(openAdaptive)openAdaptive(a15.road);else openGame('road122');}}));
  if(a15.checkout)adapt.append(E('p','121 · oefen '+a15.checkout.target+' als startscore: '+a15.checkout.wins+'/'+a15.checkout.attempts+' afgeronde finishes op dit niveau.'),B('Open 121',()=>launch('121',p)));
  else adapt.append(E('p','121 · nog geen duidelijk moeilijk niveau met minimaal vijf pogingen.','dv14-note'),B('Open 121',()=>launch('121',p)));
  body.append(adapt);
 }
 function renderReview(p){
  const snapshot=data(),matches=reviewMatches(snapshot,p);if(!matches.length){body.append(E('p','Speel en sla eerst een vergelijkbare 501-leg op. Er is nog geen betrouwbare wedstrijddataset.'));return;}
  if(!matches.some(m=>m.id===selectedMatch))selectedMatch=matches[0].id;
  const picker=select('Geregistreerde wedstrijd of leg',matches.map(m=>[m.id,m.label]));picker.value=selectedMatch;picker.onchange=()=>{selectedMatch=picker.value;render();};body.append(label('Geregistreerde wedstrijd of leg',picker));const r=matchReview(snapshot,p,selectedMatch),s=r.stats;
  body.append(metrics([['501 AVG',num(s.average)],['First 9',num(s.firstNineAverage)],['Dubbels',s.doubleAttempts?s.doubleHits+'/'+s.doubleAttempts:'—'],['Gemiste dubbels',r.missed??'—'],['Hoogste finish',s.highestFinish??'—'],['Scoringbeurten',s.completeLegs?r.scoring:'—'],['Finishbeurten',s.completeLegs?r.checkout:'—'],['Busts in finishfase',s.completeLegs?r.checkoutBusts:'—']]),E('p',s.completeLegs+'/'+s.legs+' legs met volledige beurtlogs.','dv14-note'),E('p',r.reason),E('p',r.note,'dv14-note'),B('Open aanbevolen oefening',()=>launch(r.game,p)),B('Gebruik dit trainingsplan',()=>saveTraining(p,r.focus,'Coach Match Review: '+r.reason)));
  const replay=E('details');replay.append(E('summary','Beurt voor beurt bekijken'));
  for(const leg of matchReplay(snapshot,p,selectedMatch)){const section=E('section',null,'dv14-devcard');section.append(E('h4',(leg.win?'Gewonnen leg':'Leg')+' · '+leg.darts+' darts'));if(!leg.visits)section.append(E('p','Geen volledige beurtlog.'));else for(const v of leg.visits)section.append(E('p',v.number+'. '+v.before+' → '+v.rest+' · '+(v.bust?'Bust':v.score+' punten')+' · '+v.darts+' pijlen'));replay.append(section);}
  body.append(replay);

 }
 function renderEquipment(p,d){
  body.append(E('p','Vergelijk één verschil (bijv. shaftlengte) op hetzelfde doel met evenveel pijlen per setup. Registreer alleen werkelijk geraakte doelvakken. Pauzeer wanneer nodig; wissel setups af om volgorde-effecten te beperken.','dv14-note'));
  const a=input('Setup A'),b=input('Setup B'),change=input('Enige wijziging',100),target=select('Doelvak',['25','Bull',...['S','D','T'].flatMap(r=>Array.from({length:20},(_,i)=>r+(i+1)))].map(x=>[x,x])),darts=numeric('Darts per setup',1,300,30),ha=numeric('Treffers A',0,300,0),hb=numeric('Treffers B',0,300,0);target.value='T20';
  const f=E('form',null,'dv14-devform');f.id='dv14EquipmentForm';f.append(label('Setup A',a),label('Setup B',b),label('Enige wijziging',change),label('Doelvak',target),label('Darts per setup',darts),label('Treffers A',ha),label('Treffers B',hb));const submit=E('button','Bewaar A/B-test');submit.type='submit';f.append(submit);f.onsubmit=e=>{e.preventDefault();if(![darts,ha,hb].every(i=>i.value.trim()!==''&&i.checkValidity())){status.textContent='Voer geldige gehele aantallen in.';return;}mutate(p,n=>addTrial(n,{a:a.value,b:b.value,change:change.value,target:target.value,darts:Number(darts.value),hitsA:Number(ha.value),hitsB:Number(hb.value)}),'Materiaaltest opgeslagen.');};body.append(f);
  for(const t of d.trials){const r=trialReport(t),card=E('article',null,'dv14-devcard');card.append(E('strong',t.a+' ↔ '+t.b),E('p',t.change+' · '+t.target+' · '+t.darts+' darts per setup'),metrics([['A · tref %',num(r.rateA)+'%'],['B · tref %',num(r.rateB)+'%'],['Verschil (pp)',signed(r.delta)]]),E('p',r.summary+' Handmatige registratie; geen camera- of vluchtmeting.','dv14-note'),B('Verwijder test',()=>{if(confirm('Deze materiaaltest verwijderen?'))mutate(p,n=>removeTrial(n,t.id),'Test verwijderd.');}));body.append(card);}
  const repeated=trialSeries(d.trials).filter(t=>t.tests>1);
  if(repeated.length){const series=E('details');series.append(E('summary','Resultaten van herhaalde tests'));for(const t of repeated){series.append(E('p',t.a+' ↔ '+t.b+' · '+t.target+' · '+t.tests+' tests · '+t.darts+' darts per setup'),metrics([['A · tref %',num(t.rateA)+'%'],['B · tref %',num(t.rateB)+'%']]));}series.append(E('p','Alleen exact dezelfde setups, wijziging en doelvak zijn samengevoegd. Geen bewijs voor oorzaak.','dv14-note'));body.append(series);}
  if(!d.trials.length)body.append(E('p','Nog geen materiaaltests opgeslagen.','dv14-note'));
 }
 function renderNotebook(p,d){
  body.append(E('p','Bewaar je dartdoelen, gebruikte materiaal en observaties. Notities blijven lokaal bij dit profiel en verdwijnen niet wanneer je het coachgesprek wist.','dv14-note'));
  const kind=select('Notitiesoort',['Doel','Materiaal','Observatie'].map(x=>[x,x])),note=E('textarea');note.maxLength=300;note.rows=3;note.placeholder='Bijvoorbeeld: vaker D16 raken';note.value=noteDraft;noteDraft='';note.setAttribute('aria-label','Dartnotitie');const form=E('form',null,'dv14-devform');form.append(label('Soort',kind),label('Notitie',note));const add=E('button','Bewaar notitie');add.type='submit';form.append(add);form.onsubmit=e=>{e.preventDefault();mutate(p,n=>addNote(n,kind.value,note.value),'Notitie opgeslagen.');};body.append(form);
  let tournament;try{tournament=readChat(localStorage,p).tournament;}catch{}
  if(tournament?.phase==='complete')body.append(B('Bewaar afgeronde toernooireflectie',()=>mutate(p,n=>archiveTournament(n,tournament),'Toernooireflectie bewaard.')));
  const search=input('Zoek notities',100);search.type='search';search.placeholder='Zoek notities';search.value=journalQuery;
  const filter=select('Filter notities',[['','Alle soorten'],...['Doel','Materiaal','Observatie','Toernooi'].map(x=>[x,x])]);filter.value=journalKind;
  const list=E('div');body.append(label('Zoek notities',search),label('Filter notities',filter),list);
  function showNotes(){journalQuery=search.value;journalKind=filter.value;list.replaceChildren();const notes=journalNotes(d.notes,{kind:journalKind,query:journalQuery});
   for(const n of notes){const card=E('article',null,'dv14-devcard');card.append(E('strong',n.kind+' · '+new Date(n.at).toLocaleDateString('nl-NL')),E('p',n.text),B('Verwijder notitie',()=>{if(confirm('Deze notitie verwijderen?'))mutate(p,x=>removeNote(x,n.id),'Notitie verwijderd.');}));list.append(card);}
   if(!notes.length)list.append(E('p',d.notes.length?'Geen passende notities.':'Nog geen notities.','dv14-note'));}
  search.oninput=filter.onchange=showNotes;showNotes();
 }
 function renderQuiz(p,d){
  body.append(E('p','Darts Academy Quiz · 12 vragen over bordafmetingen, scoring, finishes en spelregels.','dv14-note'));
  if(!quiz){if(d.quiz)body.append(E('p','Laatste resultaat: '+d.quiz.correct+'/'+d.quiz.total));body.append(B('Start quiz',()=>{quiz={index:0,correct:0,choice:null};render();}));return;}
  if(quiz.index>=quizQuestions.length){body.append(E('h4','Resultaat '+quiz.correct+'/'+quizQuestions.length),B('Opnieuw oefenen',()=>{quiz={index:0,correct:0,choice:null};render();}));return;}
  const [q,options,correct,explain]=quizQuestions[quiz.index];body.append(E('h4',(quiz.index+1)+'/'+quizQuestions.length+' · '+q));const actions=E('div',null,'dv14-quizoptions');options.forEach((s,i)=>{const b=B(s,()=>{if(!guard(p)||quiz.choice!==null)return;quiz.choice=i;if(i===correct)quiz.correct++;render();});b.disabled=quiz.choice!==null;b.setAttribute('aria-pressed',String(quiz.choice===i));actions.append(b);});body.append(actions);
  if(quiz.choice!==null){body.append(E('p',(quiz.choice===correct?'Goed! ':'Niet helemaal. ')+explain),B(quiz.index+1===quizQuestions.length?'Resultaat opslaan':'Volgende vraag',()=>{if(!guard(p)||quiz.index>=quizQuestions.length)return;quiz.index++;quiz.choice=null;if(quiz.index===quizQuestions.length)mutate(p,n=>recordQuiz(n,quiz.correct,quizQuestions.length),'Quizresultaat opgeslagen.');else render();}));}
 }
 function render(){status.textContent='';body.replaceChildren();for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.devtab===tab));if(!active){body.append(E('p','Kies een lokaal spelersprofiel.'));return;}
  try{if(tab==='progress')renderProgress(active);else if(tab==='review')renderReview(active);else{const d=readNotebook(localStorage,active);if(tab==='equipment')renderEquipment(active,d);if(tab==='notebook')renderNotebook(active,d);if(tab==='quiz')renderQuiz(active,d);}}catch(e){body.append(E('p',e.message,'dv14-note'));}
 }
 function refresh(){const p=getProfile();if(p!==active){active=p;quiz=null;selectedMatch='';noteDraft='';journalKind=journalQuery='';if(root.open)render();}else if(root.open&&root.getClientRects().length&&['progress','review'].includes(tab))render();}
 root.addEventListener('toggle',()=>{if(!root.open){skipToggle=false;return;}if(skipToggle){skipToggle=false;return;}refresh();render();});
 root.append(B('Ververs Coach Lab',()=>{refresh();render();}));
 return {root,refresh,open:(id,draft)=>{if(labels.some(x=>x[0]===id)){tab=id;refresh();noteDraft=typeof draft==='string'?draft:'';if(!root.open){skipToggle=true;root.open=true;}render();root.scrollIntoView({block:'start'});}}};
}

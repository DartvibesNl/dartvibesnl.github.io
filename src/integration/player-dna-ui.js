import {careerEvidence} from '../analysis/intelligence.js';
import {planGoalFor} from '../analysis/coach-plan142.js';
import {checkedDNA,defaultDNA,playerDNA,previousDNA,skills,compareDNA,dnaHistory,dnaFocus,dnaStyle,cardColors} from '../analysis/player-dna.js';
import {localDay} from '../analysis/performance.js';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b;};
const label=(t,e)=>{const l=el('label',t);l.append(e);return l;};
const select=(items)=>{const s=el('select');for(const [v,t] of items)s.add(new Option(t,v));return s;};
const fmtDate=d=>new Date(d*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC'});
const rangeText=r=>r.from===null?'Alle geregistreerde datums':fmtDate(r.from)+' – '+fmtDate(r.to);
const key=id=>'dartvibesnl-dna142-'+id;
export function mountPlayerDNA({allowed=()=>true,openGame=()=>{},openPlan=()=>{},openCareer=()=>{},openCoach=()=>{}}={}){
 const root=el('section',null,'dv142-dna');root.id='dv142DNA';root.hidden=true;
 const period=select([['week','Week'],['month','Maand'],['year','Jaar'],['all','Altijd'],['custom','Eigen periode']]);period.id='dv142Period';
 const filter=select([['all','Wedstrijden & training'],['match','Wedstrijden'],['training','Training (solo 501)']]);filter.id='dv142Filter';
 const from=el('input'),to=el('input');from.type=to.type='date';from.id='dv142From';to.id='dv142To';
 const theme=select([['auto','Automatisch per speelstijl'],['gold','Goud'],['blue','Blauw'],['green','Groen'],['purple','Paars']]);theme.id='dv144Theme';
 const compare=el('input');compare.type='checkbox';compare.id='dv142Compare';
 const nav=el('div',null,'dv142-nav'),date=el('strong'),prev=btn('‹ Vorige',()=>change({offset:settings.offset+1})),next=btn('Volgende ›',()=>change({offset:Math.max(0,settings.offset-1)}));
 const custom=el('div',null,'dv142-controls'),controls=el('div',null,'dv142-controls'),cards=el('div',null,'dv142-cards'),status=el('p',null,'muted');
 status.setAttribute('role','status');nav.append(prev,date,next);custom.append(label('Van',from),label('Tot',to));
 controls.append(label('Periode',period),label('Type 501',filter),label('Vergelijk vorige periode',compare),label('Kaartkleur',theme));
 const method=el('details');method.append(el('summary','Hoe worden ratings berekend?'),el('p','Interne DartVibesNL-schaal v1 (0–100), geen officiële ranglijst. Scoring volgt de AVG-schaal (50 AVG = 60; 60 AVG = 70), met voldoende First 9-data 70% leg-AVG en 30% First 9. Dubbels volgen een schaal van geregistreerde treffers; finishing combineert succes per finishbeurt en de gemiddelde succesvolle restscore. Consistentie meet alleen spreiding tussen leggemiddelden; druk alleen beslissende legs; setup alleen haalbare reststanden. Minimaal vijf legs, twintig dubbelpogingen, tien finishbeurten, vijf beslissende legs of tien setupbeurten afhankelijk van vaardigheid. Overall is het gemiddelde van alle zes ratings, alleen als alle zes bekend zijn. Geen bewijs voor mentale of technische oorzaken. Bot-tegenstanders zijn toegestaan wanneer jij zelf scoort; bot- en carrièresimulaties worden uitgesloten.'));
 const history=el('section',null,'dv143-history'),trend=select([['overall','Overall'],...skills]);trend.id='dv143Metric';
 const historyRows=el('div',null,'dv143-bars'),historyNote=el('p',null,'muted');
 history.append(el('h3','Ratingontwikkeling'),label('Vaardigheid',trend),historyNote,historyRows);
 const insights=el('section',null,'dv143-insights');insights.id='dv143Insights';
 const milestones=el('details');const milestoneBody=el('div');milestones.append(el('summary','Vaardigheden & volgende mijlpalen'),milestoneBody);
 const changes=el('section',null,'dv143-changes');changes.id='dv143Changes';
 const career=el('section',null,'dv143-insights');career.id='dv146Career';
 const evidenceToggle=el('input');evidenceToggle.type='checkbox';evidenceToggle.id='dv142Evidence';
 const evidenceLabel=label('Toon meetdetails',evidenceToggle);evidenceLabel.className='dv142-evidence-toggle';
 evidenceToggle.onchange=()=>{root.classList.toggle('dv142-show-evidence',evidenceToggle.checked);};
 const exportBtn=btn('Download spelerskaart (PNG)',()=>download());
 const cardActions=el('div',null,'dv142-card-actions');cardActions.append(evidenceLabel,exportBtn);
 root.append(el('h3','Player DNA'),controls,custom,nav,cards,cardActions,status,changes,milestones,insights,history,career,method);
 let profile=null,snapshot=null,settings={...defaultDNA},last=null,name='Speler';
 function change(patch){settings=checkedDNA({...settings,...patch});try{localStorage.setItem(key(profile),JSON.stringify(settings));}catch{}render();}
 period.onchange=()=>change({period:period.value,offset:0});filter.onchange=()=>change({filter:filter.value});from.onchange=()=>change({from:from.value});to.onchange=()=>change({to:to.value});compare.onchange=()=>change({compare:compare.checked});trend.onchange=()=>change({trendMetric:trend.value});theme.onchange=()=>change({cardTheme:theme.value});
 function card(r,title){
  const d=el('article',null,'dv142-card'),top=el('header'),info=el('div'),ovr=el('div',null,'dv142-ovr');
  const style=dnaStyle(r);d.style.setProperty('--dna-accent',cardColors[settings.cardTheme==='auto'?style.theme:settings.cardTheme]);
  info.append(el('small',title+' · PLAYER DNA'),el('h3',name),el('p',style.label),el('small',style.detail),el('small',rangeText(r.range)+' · '+r.legs+' legs'));
  ovr.append(el('strong',r.overall??'—'),el('small','OVR'));top.append(info,ovr);d.append(top);
  for(const [id,title] of skills){const v=r.skills[id],line=el('div',null,'dv142-skill'),track=el('div',null,'dv142-track'),bar=el('div');bar.style.width=(v.rating??0)+'%';track.append(bar);const rating=el('strong',v.rating??'—');line.append(el('span',title),track,rating);track.hidden=v.rating===null;rating.setAttribute('aria-label',v.rating===null?'Onvoldoende gegevens':title+' '+v.rating);const detail=el('small',v.detail+(v.rating===null?' · '+v.count+'/'+v.min+' vereist':''),'dv142-evidence dv142-measure');if(v.rating===null)detail.classList.add('dv142-missing');d.append(line,detail);}
  d.append(el('small',r.known+'/6 vaardigheden meetbaar · 501 straight-in / double-out','dv142-evidence'));return d;
 }
 function renderTrend(now){
  trend.value=settings.trendMetric;historyRows.replaceChildren();
  const series=dnaHistory(snapshot,profile,settings,now);
  historyNote.textContent=(settings.period==='all'?'Laatste zes kalendermaanden. ':'Laatste maximaal zes opeenvolgende periodes. ')+'Ontbrekende metingen zijn geen nul. Tik op een periode om de kaart te openen.';
  for(const entry of series){
   const {report,settings:chosen}=entry,metric=trend.value,value=metric==='overall'?report.overall:report.skills[metric].rating;
   const line=el('div',null,'dv143-barline'),pick=btn(rangeText(report.range),()=>change(chosen)),track=el('div',null,'dv142-track'),bar=el('div');
   pick.className='dv143-period-button';bar.style.width=(value??0)+'%';track.append(bar);track.hidden=value===null;
   const n=el('strong',value??'—'),evidence=el('small',report.legs+' legs'+(metric!=='overall'?' · '+report.skills[metric].count+' metingen':' · '+report.known+'/6 vaardigheden'));
   line.append(pick,track,n,evidence);historyRows.append(line);
  }
 }
 function renderInsights(r,previous){
  insights.replaceChildren(el('h3','Jouw trainingsfocus'));
  const focus=dnaFocus(r);
  if(!focus)insights.append(el('p','Nog geen duidelijk verschil tussen meetbare vaardigheden. Kies een gevarieerde oefening of verzamel meer gegevens.','muted'));
  else{
   insights.append(el('p','Hoogste gemeten rating: '+focus.high.title+' '+focus.high.rating+'. Laagste gemeten rating: '+focus.low.title+' '+focus.low.rating+'.'),el('p','Voorstel: '+focus.exercise+'. Meet: '+focus.measure+'. Dit is een aanwijzing binnen de '+focus.known+' gemeten onderdelen, geen diagnose.','muted'),btn('Open '+focus.exercise,()=>{if(allowed())openGame(focus.game);}),btn('Maak trainingsplan met deze focus',()=>{if(allowed())openPlan(planGoalFor(focus.low.id));}));
  }
  changes.replaceChildren();changes.hidden=!previous;
  if(!previous)return;
  const delta=compareDNA(r,previous);changes.append(el('h3','Verschil met vorige periode'));
  if(!delta)return;
  const grid=el('div',null,'dv143-deltas');
  for(const [id,title] of [['overall','Overall'],...skills]){
   const v=id==='overall'?delta.overall:delta.skills[id].difference,box=el('div',null,'dv143-delta');
   box.append(el('small',title),el('strong',v===null?'—':(v>0?'+':'')+v),el('small',v===null?(id==='overall'?'Geen vergelijkbare OVR':delta.skills[id].reason):'ratingpunten'));
   if(v!==null)box.dataset.direction=v>0?'up':v<0?'down':'same';
   grid.append(box);
  }
  changes.append(grid,el('p','Vergelijking op dezelfde schaal en filter; verschillen kunnen ook door de steekproef of tegenstand ontstaan.','muted'));
 }
 function render(){
  period.value=settings.period;filter.value=settings.filter;from.value=settings.from;to.value=settings.to;compare.checked=settings.compare;theme.value=settings.cardTheme;
  custom.hidden=settings.period!=='custom';prev.hidden=next.hidden=['custom','all'].includes(settings.period);prev.disabled=settings.offset>=519;next.disabled=settings.offset===0;
  compare.disabled=settings.period==='all';cards.replaceChildren();historyRows.replaceChildren();insights.replaceChildren();changes.replaceChildren();changes.hidden=true;career.replaceChildren();last=null;milestoneBody.replaceChildren();exportBtn.disabled=true;
  try{
   if(!snapshot||!profile)throw Error('Geen gegevens beschikbaar.');
   const now=localDay(),r=playerDNA(snapshot,profile,settings,now);last=r;date.textContent=rangeText(r.range);
   cards.append(card(r,'Geselecteerd'));
   for(const [id,title] of skills){const skill=r.skills[id],rating=skill.rating;milestoneBody.append(el('p',title+': '+(rating===null?'Nog '+Math.max(0,skill.min-skill.count)+' metingen nodig voor een rating':rating===100?'Maximum op deze schaal':rating+' / 100 · volgende mijlpaal '+Math.min(100,(Math.floor(rating/10)+1)*10))));}
   milestoneBody.append(el('small','Mijlpalen zijn referentiepunten binnen dezelfde meetmethode, geen verplicht trainingsdoel.'));
   const old=settings.compare?previousDNA(settings,now):null,previous=old?playerDNA(snapshot,profile,old,now):null;if(previous)cards.append(card(previous,'Vorige periode'));
   renderInsights(r,previous);renderTrend(now);
   const c=careerEvidence(snapshot,profile);
   career.append(el('h3','Carrière & Player DNA'),el('p',c.physical+' echte score-invoer · '+c.digital+' digitaal · '+c.unknown+' onbekend'),el('p','Carrière-uitkomsten over alle saves, los van de gekozen 501-periode. Simulaties tellen niet mee voor je DNA.', 'muted'),btn('Naar carrière',()=>{if(allowed())openCareer();}),btn('Bespreek met Personal Coach',()=>{if(allowed())openCoach();}));
   status.textContent=r.legs+' vergelijkbare 501-legs. '+r.undated+' legs zonder datum (alleen zichtbaar bij Altijd). '+(settings.filter!=='all'?r.unclassified+' legs zonder bekend wedstrijdtype uitgesloten. ':'')+(r.overall===null?'OVR verschijnt pas als alle zes vaardigheden meetbaar zijn.':'');
   exportBtn.disabled=false;
  }catch(e){date.textContent='';status.textContent=e.message;}
 }
 function download(){
  if(!last)return;const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');if(!g)return;const style=dnaStyle(last),accent=cardColors[settings.cardTheme==='auto'?style.theme:settings.cardTheme];
  g.fillStyle='#171816';g.fillRect(0,0,1080,1350);g.fillStyle=accent;g.font='bold 34px sans-serif';g.fillText('DARTVIBESNL · PLAYER DNA',72,100);
  g.fillStyle='#fff';g.font='bold 58px sans-serif';g.fillText(name.slice(0,40),72,185,900);g.font='28px sans-serif';g.fillText(rangeText(last.range),72,235);g.fillText(style.label,72,280,920);
  g.fillStyle=accent;g.font='bold 70px sans-serif';g.fillText('OVR '+(last.overall??'—'),72,385);
  for(const [i,[id,t]] of skills.entries()){const y=475+i*120,v=last.skills[id];g.fillStyle='#fff';g.font='34px sans-serif';g.fillText(t,72,y);g.fillStyle='#333';g.fillRect(72,y+23,830,18);g.fillStyle=accent;g.fillRect(72,y+23,830*(v.rating??0)/100,18);g.font='bold 38px sans-serif';g.fillText(String(v.rating??'—'),922,y+39); }
  g.font='24px sans-serif';g.fillStyle='#bbb';g.fillText(last.legs+' legs · '+last.known+'/6 vaardigheden · interne ratings v1',72,1250);
  c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='DartVibesNL-Player-DNA.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');
 }
 return {root,refresh(data,id){snapshot=data;if(profile!==id){profile=id;evidenceToggle.checked=false;root.classList.remove('dv142-show-evidence');try{settings=checkedDNA(JSON.parse(localStorage.getItem(key(id))));}catch{settings={...defaultDNA};}}name=data?.profiles?.find(p=>p.id===id)?.name||'Speler';render();}};
}

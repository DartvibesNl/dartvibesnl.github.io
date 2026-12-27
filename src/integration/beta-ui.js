import {mountPlayerDNA} from './player-dna-ui.js';
import {benchmark95} from '../../bot95.js';
import {rng62} from '../../bot62.js';
import {liveProfile,liveReport} from './live.js';
import {createPlan,readPlan,savePlan,markManual,planProgress,taskNames,careerEvidence} from '../analysis/intelligence.js';
import {recordTimeline,localDay} from '../analysis/performance.js';
import {drawHeatmap} from '../analysis/camera.js';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b;};
const label=(name,control)=>{const l=el('label',name);l.append(control);return l;};
const pick=options=>{const s=el('select');for(const [v,t] of options)s.add(new Option(t,v));return s;};
const number=(n,d=0)=>n==null?'—':Number(n).toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=n=>n==null?'—':number(n,1)+'%';
const fill=(node,rows)=>{node.replaceChildren(...rows.map(([k,v])=>{const d=el('div');d.append(el('small',k),el('strong',v));return d;}));};
export function mountBeta({stats,coach,getProfile,openGame,allowed,openCoach,openCareer,gameName,routeFor,getCatalog,openAdaptive,openData,openLegacyAnalysis,openLegacyBot}){
  const root=el('section',null,'dv13-panel');root.id='dv13Performance';
  const heading=el('div',null,'dv13-heading'),title=el('h2','Performance Lab'),period=pick([[0,'Alles'],[1,'Vandaag'],[7,'7 dagen'],[30,'30 dagen'],[90,'90 dagen'],[365,'365 dagen']]);
  period.id='dv13Period';
  const status=el('p',null,'muted');status.setAttribute('role','status');
  const metrics=el('div',null,'dv13-metrics'),trend=el('div',null,'dv13-trend'),coverage=el('p',null,'muted'),camera=el('div',null,'dv13-heatmap'),heatStatus=el('p',null,'muted');
  const tabs=el('nav',null,'dv131-tabs');tabs.setAttribute('aria-label','Performance Lab categorieën');
  const categories=[['overview','Overzicht'],['dna','Player DNA'],['scoring','Scoring'],['doubles','Dubbels'],['finishing','Finishing'],['consistency','Consistentie'],['pressure','Pressure'],['compare','Vergelijken'],['records','Records'],['heatmap','Heatmap'],['tactical','Tactical Lab'],['intelligence','Trainingsplan'],['bots','Bot Lab']];
  let category='overview',easy=true;
  const records=el('section');records.id='dv15RecordTimeline';records.hidden=true;
  const details=el('section'),explain=el('p',null,'dv131-explain'),tactical=el('div',null,'dv13-actions');
  tactical.append(button('Checkout calculator',()=>{if(allowed())openGame('calc');}),button('Setup training',()=>{if(allowed())openGame('setup');}));
  const extra=el('details',null,'dv15-lab-more'),extraTabs=el('div',null,'dv131-tabs'),extraSummary=el('summary','Meer analyses');extra.append(extraSummary,extraTabs);
  for(const [id,name] of categories){const b=button(name,()=>{category=id;refresh();});b.dataset.category=id;tabs.append(b);}
  // The familiar category locations remain usable; visually group advanced options.
  for(const b of [...tabs.children])if(!['overview','dna','scoring','doubles','finishing'].includes(b.dataset.category))extraTabs.append(b);
  const selectedHeading=el('h3','Overzicht','labCategory151');selectedHeading.id='labCategory151';
  const labPlan=el('div',null,'dv132-plan');labPlan.id='dv132LabPlan';const botLab=el('section',null,'dv132-plan');botLab.id='dv132BotLab';botLab.hidden=true;
  const level=pick(Array.from({length:19},(_,i)=>[20+5*i,(20+5*i)+' AVG']));level.value='60';level.id='dv132BotLevel';
  const style=pick([['balanced','Gebalanceerd'],['scorer','Scorer'],['finisher','Finisher'],['consistent','Consistent']]);style.id='dv132BotStyle';
  const botMetrics=el('div',null,'dv13-metrics'),botStatus=el('p',null,'muted');botMetrics.id='dv132BotMetrics';botStatus.setAttribute('role','status');
  const botRun=button('Meet 150 botlegs',()=>{
    try{
      const a=Number(level.value),r=benchmark95(a,{style:style.value,rng:rng62(132+5*a)});
      fill(botMetrics,[['Doel-AVG',number(r.target,2)],['Gemeten 501 AVG',number(r.average,2)],['Afwijking',number(r.average-r.target,2)],['Dubbeldoel geraakt',pct(r.doubleHits*100/r.doubleAttempts)],['Busts per beurt',pct(r.busts*100/r.visits)],['Beste leg',r.shortest+' darts'],['Langste leg',r.longest+' darts'],['Legspreiding',number(r.variation,2)]]);
      botStatus.textContent=r.legs+' gesimuleerde 501-legs · '+r.darts+' darts · '+r.doubleAttempts+' geregistreerde dubbeldoelen. Geen invloed op je statistieken, heatmap of carrière.';
    }catch(e){botStatus.textContent=e.message;botMetrics.replaceChildren();}
  });
  const resetBot=()=>{botMetrics.replaceChildren();botStatus.textContent='Meet opnieuw voor deze instelling.';};level.onchange=style.onchange=resetBot;
  const botControls=el('div',null,'dv13-actions');botControls.append(label('Botniveau',level),label('Speelstijl',style),botRun);
  botLab.append(el('h3','Botkalibratie'),botControls,botStatus,botMetrics,el('p','Langetermijngemiddelden zijn doelen, geen belofte per leg. Deze vaste steekproef simuleert straight-in / double-out 501 zonder tegenstander of vormcorrectie.','muted'));
  const dna=mountPlayerDNA({allowed,openGame,openCareer,openCoach,openPlan:focus=>{goal.value=focus;category='intelligence';refresh();}});details.append(dna.root,trend,records,coverage,heatStatus,camera,explain,tactical,labPlan,botLab);
  if(openLegacyBot){const legacy=el('details');legacy.append(el('summary','Geavanceerde botduels'),button('Oude botduelsimulatie',()=>{if(allowed())openLegacyBot();}));botLab.append(legacy);}
  const links=el('div',null,'dv13-actions'),cameraLink=el('a','Camera Lab'),backupLink=el('a','Data Foundation / back-up');
  cameraLink.href='./camera-lab.html';cameraLink.target='_blank';cameraLink.rel='noopener';backupLink.href='./foundation.html';backupLink.target='_blank';backupLink.rel='noopener';
  links.append(button('Personal Coach',openCoach),button('Carrière',openCareer),cameraLink,openData?button('Gegevens & back-up',openData):backupLink);
  if(openLegacyAnalysis){const legacy=el('details');legacy.append(el('summary','Historische analyse'),button('Oudere score- en materiaalanalyse',()=>{if(allowed())openLegacyAnalysis();}));links.append(legacy);}
  heading.append(title,label('Periode',period),button('Ververs',()=>refresh()));tabs.append(extra);root.append(heading,tabs,selectedHeading,status,metrics,details,links);
  // One new panel; legacy statistics stay available through their existing tabs.
  const anchor=stats.querySelector('.sectionhead');if(anchor)anchor.after(root);else stats.prepend(root);
  const cp=el('section',null,'dv13-panel');cp.id='dv13Coach';const goal=pick([['auto','Automatisch'],['doubles','Dubbels'],['scoring','Scoring'],['finishing','Finishing'],['variation','Consistentie']]);goal.id='dv13Goal';
  const reason=el('p'),games=el('div',null,'dv13-game-list'),note=el('p',null,'muted');const coachPlan=el('div',null,'dv132-plan');coachPlan.id='dv132CoachPlan';
  const planFold=el('details',null,'coachPlan151');planFold.id='coachPlan151';planFold.append(el('summary','Trainingsplan & advies'),label('Trainingsfocus',goal),reason,coachPlan,games,note);
  // The full conversation and development engines are only needed when the
  // coach is opened. Keep the existing stats and advice shell synchronous.
  const chatHost=el('div',null,'dv152-chat-loading');chatHost.setAttribute('role','status');
  chatHost.append(el('p','Coach wordt geladen…'));
  let chat=null,chatLoading=null;
  const coachVisible=()=>!coach.closest('[hidden]')&&coach.getClientRects().length>0;
  function ensureChat(){
    if(chat)return Promise.resolve(chat);
    if(chatLoading)return chatLoading;
    chatHost.replaceChildren(el('p','Coach wordt geladen…'));
    chatLoading=import('./coach-chat-ui.js?v=152a2').then(({mountCoachChat})=>{
      chat=mountCoachChat({getProfile,allowed,openGame,gameName,routeFor,getCatalog,openAdaptive,onPlanSaved:()=>{planFold.open=true;refresh();}});
      chatHost.replaceWith(chat.root);chat.refresh();return chat;
    }).catch(()=>{
      chatHost.replaceChildren(el('p','Coach laden mislukt. Je scores en gesprek zijn niet gewijzigd.'),button('Opnieuw laden',()=>{void ensureChat();}));
      return null;
    }).finally(()=>{chatLoading=null;});
    return chatLoading;
  }
  cp.append(el('h3','Personal Coach'),chatHost,planFold);coach.prepend(cp);
  planFold.addEventListener('toggle',()=>{if(planFold.open&&!coach.hidden)refresh();});
  function renderPlan(container,profile,snapshot){
    container.replaceChildren();
    const p=readPlan(localStorage,profile);
    const heading=el('h3','Mijn trainingsplan'),actions=el('div',null,'dv13-actions');
    container.append(heading);
    const newPlan=button(p?'Nieuw plan':'Maak mijn trainingsplan',()=>{
      if(!allowed()||getProfile()!==profile)return;
      if(p&&!confirm('Dit vervangt alleen je trainingsplan. Je scores en carrière blijven behouden.'))return;
      try{savePlan(localStorage,profile,createPlan(liveProfile(localStorage,profile),profile,goal.value));refresh();}catch(e){container.append(el('p',e.message,'muted'));}
    });
    actions.append(newPlan);
    if(!p){
      container.append(el('p','Maak een plan vanuit je laatste 30 dagen; voortgang verschijnt zodra nieuwe resultaten zijn opgeslagen.','muted'),actions);
    }else{
      const progress=planProgress(snapshot,profile,p);
      const focus={doubles:'Dubbels',scoring:'Scoring',finishing:'Finishing',variation:'Consistentie',balanced:'Gevarieerd'}[p.focus];
      const meter=el('progress');meter.max=progress.items.length;meter.value=progress.completed;meter.setAttribute('aria-label','Afgeronde oefeningen');
      container.append(el('p',focus+' · '+progress.completed+'/'+progress.items.length+' oefeningen'),meter,el('p',p.evidence.join(' '),'muted'));
      for(const item of progress.items){
        const row=el('div',null,'dv132-step'),copy=el('div'),controls=el('div',null,'dv13-actions');
        copy.append(el('strong',(item.done?'✓ ':'')+taskNames[item.id]),el('small',item.detail,'muted'));
        controls.append(button('Open',()=>{if(allowed())openGame(item.id);}));
        if(!item.automatic)controls.append(button(item.done?'Ongedaan maken':'Afvinken',()=>{
          if(!allowed()||getProfile()!==profile)return;
          try{const current=readPlan(localStorage,profile);if(!current||current.created!==p.created)throw Error('Plan gewijzigd. Ververs eerst.');savePlan(localStorage,profile,markManual(current,item.id,!item.done));refresh();}catch(e){container.append(el('p',e.message,'muted'));}
        }));
        row.append(copy,controls);container.append(row);
      }
      const measures=el('div',null,'dv13-metrics');
      fill(measures,[['501 vóór (max. 10 legs)',number(p.baseline.average,2)+' · '+p.baseline.legs+' legs'],['501 na start (max. 10 legs)',number(progress.current.average,2)+' · '+progress.current.legs+' legs'],['Verschil',progress.delta===null?'Min. 5 legs per groep':(progress.delta>=0?'+':'')+number(progress.delta,2)],['121 hoogste finish',number(progress.checkout.highest)]]);
      container.append(measures,el('p','Vergelijking van geregistreerde legs met exacte datum en tijd; geen bewijs dat een oefening de verandering veroorzaakte.','muted'),actions);
    }
    const career=careerEvidence(snapshot,profile);
    container.append(el('p','Carrière (alle saves): '+career.physical+' echte score-invoer · '+career.digital+' digitaal · '+career.unknown+' onbekend. Deze telling verandert je rating niet.','muted'));
    if(container===labPlan)container.append(button('Naar Personal Coach',()=>{openCoach();planFold.open=true;refresh();}),button('Naar carrière',openCareer));
  }
  function refresh(){
    if(chat)chat.refresh();else if(coachVisible())void ensureChat();
    try{
      const profile=getProfile();if(!profile)throw Error('Geen lokaal profiel beschikbaar.');
      const snapshot=liveProfile(localStorage,profile),r=liveReport(snapshot,profile,Number(period.value),goal.value),s=r.current,l=r.lab;
      status.textContent=s.legs+' vergelijkbare 501-legs · '+(r.delta==null?'geen periodevergelijking':(r.delta>=0?'+':'')+number(r.delta,2)+' t.o.v. vorige periode');
      const all=[['501 AVG',number(s.average,2)],['First 9',number(s.firstNineAverage,2)],['Dubbels',pct(s.doubleRate)],['Legwinst',pct(s.winRate)],['60+ beurten',pct(l.score60Rate)],['100+ beurten',pct(l.score100Rate)],['Beste leg',s.bestLeg==null?'—':s.bestLeg+' darts'],['Hoogste finish',number(s.highestFinish)],['Spreiding',number(l.legVariation,2)],['Busts',pct(l.bustRate)],['180 (logs)',number(s.maxes)]];
      const groups={
        overview:easy?[all[0],all[1],all[2],all[3],all[6],all[7],all[10]]:all,dna:[],
        scoring:[all[0],all[1],all[4],all[5],all[10],['Openingsscoring',number(l.openingScoringAverage,2)],['Late scoring',number(l.lateScoringAverage,2)]],
        doubles:[all[2],['Dubbelpogingen',s.doubleAttempts],['Dubbels geraakt',s.doubleHits],['Legs met dubbeldata',s.doubleLegs]],
        finishing:[all[7],all[2],all[9],['Bekende overwinningen',s.wins]],
        consistency:[all[8],all[0],all[1],['Vergelijkbare legs',s.legs]],
        pressure:[all[3],all[9]],
        compare:[['Huidig AVG',number(s.average,2)],['Vorig AVG',number(r.previous?.average,2)],['Verschil',number(r.delta,2)]],
        records:[all[6],all[7],all[10],['Gewonnen legs',s.wins]],
        heatmap:[],
        intelligence:[],bots:[],tactical:[all[7],all[9],['Bekende beurtlogs',s.completeLegs]]
      };
      const categoryName=categories.find(([id])=>id===category)?.[1]||'Overzicht';
      const noPeriod=['heatmap','intelligence','bots','dna'].includes(category);
      selectedHeading.textContent=categoryName;selectedHeading.hidden=category==='dna'||category==='overview';
      extraSummary.textContent=extraTabs.querySelector('[data-category="'+category+'"]')?'Meer analyses · '+categoryName:'Meer analyses';
      fill(metrics,groups[category]);metrics.hidden=noPeriod;dna.root.hidden=category!=='dna';coverage.hidden=noPeriod;status.hidden=noPeriod;period.parentElement.hidden=noPeriod;if(category==='dna')dna.refresh(snapshot,profile);labPlan.hidden=category!=='intelligence';botLab.hidden=category!=='bots';
      for(const b of [...tabs.querySelectorAll('button[data-category]')])b.setAttribute('aria-pressed',String(b.dataset.category===category));
      trend.hidden=!['scoring','consistency','compare'].includes(category);
      records.hidden=category!=='records';
      if(category==='records'){
        const report=recordTimeline(snapshot,profile),days=Number(period.value),today=localDay(),events=report.events.filter(e=>!days||e.day>=today-days+1);
        records.replaceChildren(el('h3','Recordtijdlijn'),el('p',report.datedLegs+' gedateerde 501-legs · '+report.unknown+' zonder betrouwbare datum. 180-mijlpalen tellen alleen volledige beurtlogs.','muted'));
        if(!events.length)records.append(el('p','Geen nieuwe records in deze periode.'));
        for(const e of events.slice(0,40)){const card=el('article',null,'dv14-devcard');card.append(el('strong',e.kind==='leg'?e.value+'-darter':e.kind==='finish'?e.value+' finish':e.value+' geregistreerde 180’s'),el('p',new Date(e.day*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC'})));records.append(card);}
      }

      heatStatus.hidden=camera.hidden=category!=='heatmap';
      tactical.hidden=category!=='tactical';
      explain.textContent=({pressure:'Legwinst en busts zijn algemene wedstrijdstatistieken, geen gemeten drukprestatie.',tactical:'Routes en setup-oefeningen zijn beschikbaar. Beslissingsanalyse vereist geregistreerd doelvak en treffers.',heatmap:'Alleen bevestigde camera-posities; periodefilter geldt hier niet.',compare:'Kies een vaste periode om de vorige periode te vergelijken.'})[category]||'';
      explain.hidden=!explain.textContent;
      if(!trend.hidden&&!stats.hidden){
        trend.replaceChildren(...r.trend.map(t=>{const row=el('div',null,'dv13-trendrow'),bar=el('meter');bar.min=0;bar.max=180;bar.value=t.average??0;bar.hidden=t.average==null;row.append(el('span',t.label),bar,el('span',number(t.average,1)+' · '+t.legs+' legs'));return row;}));
        const dist=el('div',null,'dv13-metrics');fill(dist,Object.entries(s.distribution??{}).map(([k,v])=>[k,String(v)]));trend.append(dist);
      }else trend.replaceChildren();
      coverage.textContent=s.completeLegs+'/'+s.legs+' legs met volledige beurtlogs · '+s.doubleAttempts+' geregistreerde dubbelpogingen · '+r.unknownDates+' legs zonder datum. Onbekend is geen nul.';
      heatStatus.textContent=r.camera.length+' bevestigde camera-posities (alle datums). Geen bot-, simulatie- of handmatig afgeleide posities.';if(!camera.hidden&&!stats.hidden)drawHeatmap(camera,r.camera);else camera.replaceChildren();
      try{if(!labPlan.hidden&&!stats.hidden)renderPlan(labPlan,profile,snapshot);if(!coach.hidden&&planFold.open)renderPlan(coachPlan,profile,snapshot);}catch(e){for(const node of [labPlan,coachPlan])node.replaceChildren(el('p',e.message,'muted'));}
      reason.textContent=r.coach.evidence.join(' ');games.replaceChildren(...r.coach.gameIds.map(id=>button(gameName(id)+' →',()=>{if(allowed())openGame(id);})));note.textContent=r.coach.note;
    }catch(e){status.hidden=false;status.textContent=e.message;metrics.replaceChildren();trend.replaceChildren();coverage.textContent='';heatStatus.textContent='';camera.replaceChildren();reason.textContent='Advies niet beschikbaar: '+e.message;games.replaceChildren();note.textContent='';labPlan.replaceChildren();coachPlan.replaceChildren();}
  }
  period.onchange=refresh;goal.onchange=refresh;
  return {refresh,root,coach:cp,openDevelopment(tab){void ensureChat().then(loaded=>{if(loaded&&coachVisible()&&allowed())loaded.openDevelopment(tab);});},openCategory(id){if(!categories.some(([key])=>key===id))return;category=id;if(!tabs.querySelector(':scope > button[data-category="'+id+'"]'))extra.open=true;refresh();},setEasy(value){easy=!!value;extra.open=!easy;planFold.open=!easy;/* Defer data reads until the panel is actually opened. */if(!stats.hidden)refresh();}};
}

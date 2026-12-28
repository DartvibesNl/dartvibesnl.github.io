import {personalChoices,personalSummary} from '../analysis/coach-personal160.js?v=161a1';
import {sessionChoices} from '../analysis/coach-session152.js';
import {dialogueChoices} from '../analysis/coach-dialogue143.js';
import {memorySummary} from '../analysis/coach-memory142.js';
import {readNotebook} from '../analysis/coach-development.js';
import {mountCoachDevelopment} from './coach-development-ui.js';
import {searchCoachGames} from '../analysis/coach-games.js';
import {knowledgeSources,validSource} from '../analysis/coach-knowledge.js';
import {localDay} from '../analysis/performance.js';
import {tournamentPrompt,tournamentGoalLabel,tournamentSchedule} from '../analysis/coach-tournament.js';
import {createPlan,readPlan,savePlan} from '../analysis/intelligence.js';
import {chatKey,readChat,saveChat,clearChat,coachTurn,withGeneratedAnswer,withSafetyAnswer,welcome,suggestions} from '../analysis/coach-chat.js';
import {liveProfile,liveReport} from './live.js';
import {coachEndpoint,coachPayload,askRemoteCoach,coachAvailable} from '../analysis/coach-ai.js';
import {coachTextRisk,safetyAnswer} from '../analysis/coach-safety151.js';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b;};
export function mountCoachChat({getProfile,allowed,openGame,gameName,routeFor,getCatalog=()=>[],onPlanSaved=()=>{},openAdaptive}){
  const root=el('section',null,'dv14-chat');root.id='dv14Chat';root.setAttribute('aria-labelledby','dv14ChatTitle');
  const title=el('h3','Coachgesprek');title.id='dv14ChatTitle';
  const heading=el('div',null,'dv14-chat-head');
  const reset=button('Wis gesprek',()=>{
    const p=getProfile();if(!p||p!==active||!allowed())return;
    if(!confirm('Dit coachgesprek, coachvoorkeuren en het onthouden toernooi wissen? Scores, opgeslagen trainingsplannen, Notebook en carrière blijven behouden.'))return;
    try{cancelPending();clearChat(localStorage,p);lastRaw=undefined;input.value='';refresh();}catch(e){status.textContent='Wissen mislukt: '+e.message;}
  });
  heading.append(title);
  const aiEndpoint=coachEndpoint();
  const aiModeStatus=el('p','Lokale coach actief · GPT nog niet verbonden.','dv14-note');aiModeStatus.id='dv143AIMode';
  const aiToggle=button('AI-modus inschakelen',toggleAI);aiToggle.id='dv143AIToggle';
  const aiBar=el('div',null,'dv143-ai-bar');aiBar.append(aiModeStatus);if(aiEndpoint)aiBar.append(aiToggle);
  const cancelAI=button('Stop AI · antwoord lokaal',()=>pending?.abort());cancelAI.id='dv151CancelAI';cancelAI.hidden=true;aiBar.append(cancelAI);
  const privacy=el('details',null,'dv14-rulebook');privacy.id='dv15CoachPrivacy';const note=el('p','De lokale modus gebruikt vaste kennis, gespreksregels en opgeslagen dartstatistieken. Online AI kan alleen worden ingeschakeld met een beschikbare, goedgekeurde server. De laatste 12 vraag-antwoordparen en één toernooi plus expliciet gemelde dartvoorkeuren blijven in dit profiel op dit apparaat en kunnen in een gegevensback-up zitten. Terugblik verschijnt bij het openen van de coach; er wordt geen melding verstuurd.','dv14-note');
  privacy.append(el('summary','Privacy & gesprek beheren'),note,reset);
  const historyChoice=el('input');historyChoice.type='checkbox';historyChoice.id='dv151History';historyChoice.checked=false;historyChoice.disabled=true;
  const historyLabel=el('label');historyLabel.append(historyChoice,document.createTextNode(' Recente gesprekshistorie meesturen (optioneel)'));
  if(aiEndpoint)privacy.append(historyLabel,el('p','Zonder historie ontvangt AI alleen de actuele vraag, het lokale voorstel, de vaste gespreksfase en beperkte statistieken. Herkenbare privégegevens worden waar mogelijk lokaal gehouden; deel geen persoonlijke informatie.','dv14-note'));
  const log=el('div',null,'dv14-log');log.id='dv14Messages';log.setAttribute('role','log');log.setAttribute('aria-label','Coachgesprek');log.setAttribute('aria-live','polite');
  const quick=el('div',null,'dv14-quick');const questions=el('details',null,'dv14-questions');questions.id='dv14Questions';questions.append(el('summary','Voorbeeldvragen'),quick);
  const action=el('div',null,'dv14-action');
  const answers=el('div',null,'dv143-answers');answers.id='dv143Answers';answers.hidden=true;answers.setAttribute('aria-label','Mogelijke antwoorden');
  const form=el('form',null,'dv14-compose');const input=el('textarea');input.id='dv14Input';input.rows=2;input.maxLength=500;input.placeholder='Typ je dartsvraag, doel, gemiddelde of trainingsvraag…';input.setAttribute('aria-label','Typ je dartsvraag');
  const send=el('button','Verstuur');send.type='submit';send.id='dv14Send';form.append(input,send);
  const status=el('p',null,'dv14-note');status.id='dv14ChatStatus';status.setAttribute('role','status');
  const memory=el('details',null,'dv14-rulebook');memory.id='dv147Memory';const memoryList=el('p',null,'dv14-note');memory.append(el('summary','Mijn coachgeheugen'),memoryList,button('Wis coachvoorkeuren',()=>{input.value='Wis coachgeheugen';submit();}));
  root.append(heading,aiBar,log,answers,action,form,status,questions,memory,privacy);
  const rulebook=el('details',null,'dv14-rulebook');rulebook.id='dv14Rulebook';
  const ruleSummary=el('summary','Spelregels & spelzoeker');const search=el('input');search.type='search';search.placeholder='Zoek een spel…';search.setAttribute('aria-label','Zoek spelregels');search.id='dv14GameSearch';
  const category=el('select');category.id='dv14GameCategory';category.setAttribute('aria-label','Spelcategorie');category.append(new Option('Alle categorieën',''));
  const rulesList=el('div',null,'dv14-rules-list');rulesList.id='dv14RulesList';const resultCount=el('p',null,'dv14-note');resultCount.setAttribute('role','status');
  rulebook.append(ruleSummary,search,category,resultCount,rulesList);root.append(rulebook);
  const catalog=()=>{try{return getCatalog();}catch{return [];}};
  function renderRulebook(){
    const games=catalog(),selected=category.value;const groups=[...new Set(games.map(g=>g.category))].sort();category.replaceChildren(new Option('Alle categorieën',''),...groups.map(g=>new Option(g,g)));category.value=groups.includes(selected)?selected:'';
    const results=searchCoachGames(games,search.value,category.value);resultCount.textContent=results.length+' van '+games.length+' spellen en varianten';
    rulesList.replaceChildren(...results.map(g=>{const d=el('details',null,'dv14-rule');d.dataset.game=g.id;d.append(el('summary',g.title),el('p',g.rules),el('p','Doel: '+g.focus,'dv14-note'),button('Open '+g.title,()=>{if(allowed())openGame(g.id);}));return d;}));
    if(!results.length)rulesList.append(el('p','Geen spellen gevonden. Probeer een andere zoekterm.','dv14-note'));
  }
  rulebook.addEventListener('toggle',()=>{if(rulebook.open)renderRulebook();});search.addEventListener('input',renderRulebook);category.addEventListener('change',renderRulebook);

  const development=mountCoachDevelopment({getProfile,allowed,openGame,gameName:id=>catalog().find(g=>g.id===id)?.title||gameName(id),onPlanSaved,openAdaptive});root.append(development.root);
  let active=null,lastRaw,lastDay,usable=false,aiEnabled=false,pending=null,modeCheck=false;
  function cancelPending(){if(pending){pending.abort();pending=null;} }
  function showMode(){aiModeStatus.textContent=aiEnabled?'Online AI-modus · gespreksvragen gaan naar GPT; scores en acties blijven lokaal.':aiEndpoint?'Lokale coach actief · online AI is optioneel.':'Lokale coach actief · GPT nog niet verbonden.';aiToggle.textContent=aiEnabled?'Terug naar lokale coach':'AI-modus inschakelen';historyChoice.disabled=!aiEnabled||!!pending;}
  async function toggleAI(){
   if(!aiEndpoint||modeCheck||pending||!usable||!allowed())return;
   if(aiEnabled){aiEnabled=false;historyChoice.checked=false;showMode();return;}
   const profile=active;modeCheck=true;aiToggle.disabled=true;aiModeStatus.textContent='AI-verbinding controleren…';
   try{
    if(!await coachAvailable(aiEndpoint)){showMode();aiModeStatus.textContent='Echte AI is nog niet beschikbaar. De lokale coach werkt gewoon.';return;}
    if(profile!==active||profile!==getProfile()||!allowed())return;
    if(confirm('Online AI-modus: maximaal zes recente vraag-antwoordparen (optioneel), deze vraag, een lokaal coachvoorstel, de vaste gespreksfase en beperkte dartstatistieken kunnen naar de AI-server gaan. Deel geen persoonsgegevens of gevoelige informatie. AI kan fouten maken. Gebruik dit alleen als je toestemming hebt. Inschakelen?')){aiEnabled=true;}
    showMode();
   }finally{modeCheck=false;aiToggle.disabled=!!pending||!usable;}
  }
  const eventBox=el('div',null,'dv14-action dv14-event');eventBox.id='dv14Tournament';root.insertBefore(eventBox,form);
  function bubble(role,text,sources=[],origin){const box=el('div',null,'dv14-message '+(role==='user'?'dv14-user':'dv14-coach'));box.append(el('small',role==='user'?'Jij':origin==='ai'?'AI Coach · online':'Coach'),el('p',text));if(sources.length){const links=el('div',null,'dv14-sources');for(const id of sources.filter(validSource)){const source=knowledgeSources[id],a=el('a',source.name);a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}box.append(links);}return box;}
  function render(chat){
    const prompt=tournamentPrompt(chat.tournament);const last=chat.messages.at(-1)?.text;
    log.replaceChildren(bubble('coach',welcome),...chat.messages.map(m=>bubble(m.role,m.text,m.sources,m.origin)));
    if(prompt&&prompt!==last)log.append(bubble('coach',prompt));
    if(!chat.messages.length)questions.open=true;log.scrollTop=log.scrollHeight;
    memoryList.textContent=[...memorySummary(chat.memory),...personalSummary(chat.personal)].join(' · ')||'Nog geen dartvoorkeuren. Meld bijvoorbeeld je favoriete dubbel of doelgemiddelde.';
    const choices=chat.tournament?.phase==='debrief'||(chat.tournament?.phase==='scheduled'&&prompt)?[]:(personalChoices(chat)??sessionChoices(chat)??dialogueChoices(chat));
    answers.replaceChildren(...choices.map(text=>button(text,()=>{input.value=text;submit();})));answers.hidden=!choices.length;
    renderEvent(chat);
  }
  function renderEvent(chat){
    eventBox.replaceChildren();const e=chat.tournament,p=active;if(!e||!p||e.phase==='cancelled')return;
    if(e.phase==='scheduled'){
      const date=new Date(e.day*86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'long',timeZone:'UTC'});
      eventBox.append(el('p',e.confirmed?'Toernooi · '+date+' · terugblik vanaf de volgende dag':'Toernooi · datum nog niet bevestigd','dv14-note'));
      const prompt=tournamentPrompt(e);if(prompt){eventBox.append(el('p',prompt,'dv14-followup'));for(const text of ['Ging goed','Ging slecht','Ging wisselend','Nog niet gespeeld'])eventBox.append(button(text,()=>{input.value=text;submit();}));}
      const schedule=tournamentSchedule(e);
      if(schedule.length){
        const calendar=el('details',null,'dv15-tournament-prep');calendar.append(el('summary','Voorbereidingskalender'),el('p','Laatste week · kies zelf welke dagen en oefeningen bij je passen. Rustdagen zijn prima.','dv14-note'));
        for(const row of schedule){const item=el('article',null,'dv14-devcard');item.append(el('strong',new Date(row.day*86400000).toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})+' · '+row.title),el('p',row.detail));
          if(row.game)item.append(button('Open '+gameName(row.game),()=>{if(allowed()&&getProfile()===p)openGame(row.game);}));calendar.append(item);}
        const actions=el('div',null,'dv13-actions');for(const [title,query] of [['Scoring','Vooral scoring oefenen'],['Dubbels','Vooral dubbels oefenen'],['Finishing','Vooral finishing oefenen']])actions.append(button(title,()=>{input.value=query;submit();}));
        calendar.append(el('p','Verander trainingsfocus', 'dv14-note'),actions);eventBox.append(calendar);
      }
      eventBox.append(button('Terugblik overslaan',()=>{input.value='Sla over';submit();}));
    }else if(e.phase==='debrief'){
      for(const text of ['Scoring','Dubbels','Finishing','Wedstrijdspanning','Alles','Weet ik niet','Afwisselend'])eventBox.append(button(text,()=>{input.value=text;submit();}));
    }else if(e.phase==='complete'){
      eventBox.append(el('p','Voorgesteld plan: '+tournamentGoalLabel(e.goal)+(e.goal==='auto'?' · bij opslaan kiest de bestaande coach een focus op basis van statistieken.':''),'dv14-note'));
      eventBox.append(button('Opslaan in Mijn trainingsplan',()=>{
        if(!allowed()||getProfile()!==p||active!==p)return;
        try{
          const current=readChat(localStorage,p).tournament;
          if(current?.phase!=='complete'||current.goal!==e.goal||current.day!==e.day||current.outcome!==e.outcome)throw Error('Toernooi gewijzigd; open de coach opnieuw.');
          const old=readPlan(localStorage,p);
          if(old&&!confirm('Je huidige trainingsplan vervangen door dit toernooiplan? Scores en carrière blijven behouden.'))return;
          const plan=createPlan(liveProfile(localStorage,p),p,e.goal);
          plan.evidence.unshift('Zelfgerapporteerde toernooireflectie: '+tournamentGoalLabel(e.goal)+'. Geen gemeten wedstrijdanalyse.');
          savePlan(localStorage,p,plan);onPlanSaved();status.textContent='Toernooiplan opgeslagen in Mijn trainingsplan.';
        }catch(error){status.textContent='Plan niet opgeslagen: '+error.message;}
      }));
    }
  }
  function setEnabled(on){usable=on;input.disabled=send.disabled=!on||!!pending;for(const b of [...quick.children,...answers.children])b.disabled=!on||!!pending;reset.disabled=!active;aiToggle.disabled=!on||!!pending||modeCheck;historyChoice.disabled=!aiEnabled||!!pending;cancelAI.hidden=!pending;}
  function refresh(){
    development.refresh();const profile=getProfile();if(profile!==active){cancelPending();aiEnabled=false;historyChoice.checked=false;showMode();active=profile;lastRaw=undefined;lastDay=undefined;input.value='';action.replaceChildren();eventBox.replaceChildren();answers.replaceChildren();answers.hidden=true;log.replaceChildren();status.textContent='';}
    if(!profile){setEnabled(false);status.textContent='Open een lokaal profiel om te chatten.';return;}
    try{
      const raw=localStorage.getItem(chatKey(profile));
      const today=localDay();if(raw!==lastRaw||!usable||today!==lastDay){const chat=readChat(localStorage,profile);render(chat);action.replaceChildren();lastRaw=raw;lastDay=today;}
      setEnabled(true);
    }catch{setEnabled(false);log.replaceChildren();action.replaceChildren();eventBox.replaceChildren();answers.replaceChildren();answers.hidden=true;status.textContent='Gesprek kan niet worden gelezen. Wis het alleen als je opnieuw wilt beginnen.';}
  }
  async function submit(){
    const profile=getProfile();if(!usable||!!pending||!allowed()||profile!==active||!profile)return;
    const draft=input.value.trim();if(!draft){status.textContent='Typ eerst een dartsvraag.';input.focus();return;}
    status.textContent='';
    try{
      const raw=localStorage.getItem(chatKey(profile));const chat=readChat(localStorage,profile);let report=null,snapshot=null,notebook=null;
      try{snapshot=liveProfile(localStorage,profile);report=liveReport(snapshot,profile,0,'auto');}catch{/* missing stats do not block conversation */}
      try{notebook=readNotebook(localStorage,profile);}catch{}
      let result=coachTurn(chat,draft,report,localDay(),{routeFor,catalog:catalog(),development:{profile,snapshot,notebook,today:localDay()}});
      let aiFallback=false,privacyBlocked=false,safetyBlocked=false;
      const risk=coachTextRisk(draft)||coachTextRisk(result.chat.messages.at(-1).text);
      if(risk==='restricted'){result=withSafetyAnswer(result,chat,safetyAnswer);safetyBlocked=true;}
      else if(aiEnabled&&aiEndpoint&&result.generativeEligible&&risk==='private'){privacyBlocked=true;}
      else if(aiEnabled&&aiEndpoint&&result.generativeEligible){
        const controller=new AbortController();pending=controller;setEnabled(true);status.textContent='AI Coach denkt na…';
        const timer=setTimeout(()=>controller.abort(),25000);
        try{
         const response=await askRemoteCoach(aiEndpoint,coachPayload(chat,draft,result.chat.messages.at(-1).text,report,{includeHistory:historyChoice.checked}),{signal:controller.signal,details:true});
         if(pending!==controller)return;
         if(response.source==='safety'){result=withSafetyAnswer(result,chat,safetyAnswer);safetyBlocked=true;}else result=withGeneratedAnswer(result,response.answer);
        }catch{if(pending!==controller)return;aiFallback=true;}
        finally{clearTimeout(timer);if(pending===controller){pending=null;setEnabled(usable);}}
      }
      if(profile!==getProfile()||profile!==active||!allowed()||raw!==localStorage.getItem(chatKey(profile)))throw Error('Gesprek gewijzigd; probeer opnieuw.');
      saveChat(localStorage,profile,result.chat);lastRaw=localStorage.getItem(chatKey(profile));lastDay=localDay();input.value='';render(result.chat);if(!chat.messages.length)questions.open=false;status.textContent=safetyBlocked?'Veilige lokale reactie · geen GPT-antwoord.':privacyBlocked?'Privégegevens herkend · lokaal antwoord gebruikt.':aiFallback?'AI gestopt of niet bereikbaar · lokaal antwoord gebruikt.':'';action.replaceChildren();
      if(result.planGoal)action.append(button('Voorstel opslaan in Mijn trainingsplan',()=>{
        if(!allowed()||profile!==getProfile())return;
        try{const old=readPlan(localStorage,profile);if(old&&!confirm('Huidig trainingsplan vervangen? Scores blijven behouden.'))return;
          savePlan(localStorage,profile,createPlan(liveProfile(localStorage,profile),profile,result.planGoal));onPlanSaved();status.textContent='Trainingsplan opgeslagen.';
        }catch(e){status.textContent='Plan niet opgeslagen: '+e.message;}
      }));
      if(result.labTab)action.append(button('Open Coach Lab →',()=>{if(allowed()&&getProfile()===profile)development.open(result.labTab,result.noteDraft);}));
      for(const id of [...new Set([...(result.game?[result.game]:[]),...(result.games??[])])])action.append(button('Open '+(catalog().find(g=>g.id===id)?.title||gameName(id))+' →',()=>{if(allowed()&&getProfile()===profile)openGame(id);}));
    }catch(e){status.textContent='Bericht niet opgeslagen: '+e.message;}
  }
  for(const s of [...suggestions,'Hoe ver ben ik van mijn doel?','Maak een trainingsplan voor dubbels','Maak een weekschema voor scoring','Maak een weekschema voor dubbels','Hoe verbeter ik mijn finishing?','Ik wil constanter worden','Wat kan ik doen aan wedstrijdspanning?','Vergelijk mijn huidige en normale gemiddelde','Wat is mijn Player DNA?','Alles gaat slecht met darten','Gisteren gooide ik beter'])quick.append(button(s,()=>{input.value=s;submit();}));
  form.addEventListener('submit',e=>{e.preventDefault();submit();});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}});
  window.addEventListener('storage',e=>{if(active&&(e.key===null||e.key===chatKey(active))){cancelPending();refresh();}});
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  setEnabled(false);return {root,refresh,openDevelopment:(tab)=>development.open(tab)};
}

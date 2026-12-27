import {liveProfile} from './src/integration/live.js';
import {readPlan,planProgress,careerEvidence,taskNames} from './src/analysis/intelligence.js';
import {arena,quick,metrics as digitalMetrics,skill as digitalSkill,tests82} from './digital82.js';
import {startPath,reserve,tourMap} from './tour8.js';
import {careerGroups63,careerGroup63,normalizedRules63} from './experience63.js';
import {playable62} from './bot62.js';
import {careerData60,branch60,objective60,projection60,playerInfo60,defending60,saveCalendar60,snapshot60,custom61,eventSize61,setRules61,headToHead61,social61,traits61,era61} from './career60.js';
import {currentDraw53,columns53,phase53,phaseLabel53} from './bracket53.js';
import {data52,form52,season52,offers52,predict52,avg52,tests52} from './career52.js';

import {parallelDraw,scheduled,qualificationScores,tourDates,careerDay,COUNTRIES,EVENTS,SHOP,createCareer,ranking,playerRank,rankAverage,qualifies,selectPremier,beginEvent,fixture,recordResult,newSeason,buy,countryPartner,selfTest,ensure51,SPONSORS51,signSponsor51,answerPress51,validateSave51,selfTest51,integrationTests53,fullTests60,closeSeason60,fullTests61,skipEvent61,hasCard64,entrants64,qualification64,tourOrder64,FEED64,FINAL64,tests64} from './career-engine.js';
const KEY='dartvibesnl-career50-v1',SLOTKEY='dartvibesnl-career51-slot',cash=n=>'£'+Math.round(n).toLocaleString('en-GB');
const node=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=String(text);if(cls)e.className=cls;return e;};
const button=(text,action,cls='')=>{let b=node('button',text,cls);b.type='button';b.onclick=action;return b;};
const field=(label,control)=>{const l=node('label',label);l.append(control);return l;};
const input=(type,value,attrs={})=>{const e=node('input');e.type=type;e.value=value??'';for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
const select=(values,value)=>{const e=node('select');for(const v of values){const [id,label]=Array.isArray(v)?v:[v,v];e.add(new Option(label,id));}e.value=value;return e;};
const tile=(name,val)=>{const d=node('div',null,'careerMetric50');d.append(node('small',name),node('strong',val));return d;};
function load(slot=1,key=KEY){try{const s=JSON.parse(localStorage.getItem(slot===1?key:key+'-'+slot)||'null');return s?.version===50&&s.profile&&Array.isArray(s.field)&&s.field.length===200&&Array.isArray(s.claimed)?s:null;}catch{return null;}}
function validInt(input,min,max){const raw=input.value.trim(),n=Number(raw);if(!/^\d+$/.test(raw)||!Number.isInteger(n)||n<min||n>max)throw Error('Kies een heel getal van '+min+' t/m '+max+'.');return n;}
export function createCareerUI(bridge){
 const suffix=bridge.profileSuffix?.()||'',careerKey=KEY+suffix,slotKey=SLOTKEY+suffix,loadSave=n=>load(n,careerKey);let slot=1;try{slot=Math.max(1,Math.min(5,Number(localStorage.getItem(slotKey))||1));}catch{}let s=loadSave(slot),tab='dashboard',notice='',pending=null,rankFilter='',saving=false,calendarFilter60='all',selectedPlayer60='P';
 const root=node('section',null,'career50 studioSection career53');root.id='career50';root.hidden=true;
 const status=node('p','', 'careerNotice50');status.setAttribute('role','status');
 const body=node('div',null,'careerBody50');
 const heading=node('header',null,'careerHero50 careerHeader53');const headerCopy=node('div',null,'careerHeaderCopy53'),headerTitle=node('h2','Road to Glory · 8.0'),headerSub=node('p','Jouw dartcarrière');headerCopy.append(node('small','DARTVIBES / CAREER'),headerTitle,headerSub);const slots=node('div',null,'careerSave53');const dv60=button('DV',()=>{if(s)setTab('dv60');},'careerDV60');dv60.title='Career Intelligence';heading.append(headerCopy,slots,dv60);const tabs=node('nav',null,'careerMenu53');tabs.setAttribute('aria-label','Carrièrenavigatie');const content=node('div',null,'careerContent53'),layout=node('div',null,'careerLayout53');content.append(status,body);layout.append(tabs,content);root.append(heading,layout);bridge.mount(root);
 function save(next){try{localStorage.setItem(slot===1?careerKey:careerKey+'-'+slot,JSON.stringify(next));s=next;return true;}catch{notice='Opslaan mislukt. Maak ruimte vrij in je browser.';return false;}}
 function action(fn){try{notice='';fn();}catch(e){notice=e?.message||'Er ging iets mis.';}render();}
 function setTab(t){tab=t;render();root.scrollIntoView({block:'start'});}
 function open(t='dashboard'){tab=t;bridge.show(root);render();}
 function createForm(){
  const name=input('text',bridge.nickname()||'',{maxlength:24,placeholder:'Jouw dartnaam'}),country=select(COUNTRIES,'Nederland'),min=input('number',40,{min:20,max:110}),max=input('number',47,{min:20,max:110}),start=input('number',501,{min:2,max:1001});
  const era=select([['2026','2026 · Moderne tour'],['2015','2015 · Fictieve historische tour'],['2005','2005 · Fictieve historische tour'],['1995','1995 · Fictieve historische tour']],'2026');const path=select([['pro','Professionele route · Q-School'],['youth','Jeugdroute · Development Tour'],['amateur','Amateur · open circuit'],['comeback','Comeback · #90'],['instant','Instant Pro · #100'],['underdog','Underdog · #128'],['superstar','Superstar · #16']],'pro');const form=node('div',null,'careerPanel50 careerSetup');form.append(node('h3','Maak jouw speler'),node('p','Kies je eigen niveau. Ranking #1 gebruikt het hoogste gekozen botgemiddelde, #100 en lager het laagste. Dit zijn doelgemiddelden, geen gegarandeerde scores.'),field('Dartnaam',name),field('Nationaliteit',country),field('Carrièrepad',path),field('Tijdperk (fictieve spelers)',era),field('Laagste botgemiddelde',min),field('Hoogste botgemiddelde',max),field('Startscore voor alle wedstrijden',start),button('Start mijn carrière',()=>action(()=>{const lo=validInt(min,20,110),hi=validInt(max,lo,110),n=validInt(start,2,1001);const v=createCareer({name:name.value,country:country.value,min:lo,max:hi,start:n});era61(v,era.value);careerData60(v).living=true;startPath(v,path.value);v.profile.extended=true;v.saveId51='S'+slot+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);v.plSelection=selectPremier(v);if(save(v))notice='Welkom op de tour! Kies je eerste speeldag.';requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));}),'primary'));
  body.append(form,node('p','Fictieve spelers en vereenvoudigde, op professionele toernooien geïnspireerde formats. Alle bedragen horen bij het spel. Geen echt geld, accounts of abonnement nodig.','muted'));
 }
 function card(title,content){const d=node('div',null,'careerPanel50');d.append(node('h3',title));if(Array.isArray(content))d.append(...content);else if(content)d.append(content);return d;}
 function currentMatch(){if(!s?.active)return null;return bridge.find(s.active.matchId,fixture(s)?.key);}
 function goToEvent(e){
  calendarView={key:[slot,s.season,careerDay(s)].join('-'),month:Math.floor(tourDates[e.id]/100),day:tourDates[e.id]%100};
  calendarFilter60='all';setTab('calendar');
 }
 function checkReserve(e){
  const offer=reserve(s,e.id,playerRank(s));
  if(!offer||s.extra60?.retired||qualifies(s,e.id)||s.invites?.[e.id]||s.completed.includes(e.id)||tourDates[e.id]<careerDay(s))return false;
  const v=structuredClone(s);
  v.invites??={};
  if(!offer.invited){v.invites[e.id]='missed';save(v);return false;}
  v.invites[e.id]='pending';
  if(!save(v))return true;
  showInvite(e);return true;
 }
 function showInvite(e){
  if(document.getElementById('invite8'))return;
  const d=node('dialog',null,'qualityDialog');d.id='invite8';
  d.append(node('small','BREAKING NEWS'),node('h2','Wildcard ontvangen!'),node('p','Door een ziekmelding mag je meedoen aan '+e.name+'.'),node('p',tourDates[e.id]%100+' '+e.month+' · '+cash(e.prizes[0])+' voor de winnaar'));
  for(const [key,title] of [['accepted','Accepteren'],['declined','Weigeren']]){
   d.append(button(title,()=>{
    const v=structuredClone(s);v.invites[e.id]=key;
    if(save(v)){d.close();goToEvent(e);}
   },key==='accepted'?'primary':''));
  }
  d.oncancel=ev=>ev.preventDefault();d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }
 function advance(){
  const upcoming=EVENTS.filter(e=>scheduled(s,e)&&tourDates[e.id]>=careerDay(s)&&!s.completed.includes(e.id));
  for(const e of upcoming){
   if(checkReserve(e))return;
   if(qualifies(s,e.id)){
    const v=structuredClone(s);v.calendarDay=tourDates[e.id];if(save(v))goToEvent(e);return;
   }
   if(s.extra60.living&&!['qualifier','international','youth','optional'].includes(e.type)){
    if(!save(skipEvent61(s,e.id)))return;
   }
  }
  notice='Alle speeldagen zijn voorbij. Je kunt het seizoen afsluiten.';render();
 }
 function worldMap(){
  const box=card('World Tour',[]);body.append(box);
  tourMap(s,EVENTS.filter(e=>scheduled(s,e)),box,node,button,goToEvent).catch(()=>box.append(node('p','Kaart niet beschikbaar'),button('Kalender',()=>setTab('calendar'))));
 }
 function tourHub(){
  const all=ranking(s),me=all.find(p=>p.id==='P'),rank=me.rank;
  const nickname=input('text',s.profile.nickname||'',{maxlength:24});
  const manager=select([['none','Zelf regelen'],['travel','Reismanager · halve reiskosten'],['bonus','Prestatiemanager · £100 per titel']],s.profile.manager||'none');
  const expenses=input('checkbox','');expenses.checked=!!s.profile.expenses;
  const extended=input('checkbox','');extended.checked=!!s.profile.extended;
  const apply=()=>action(()=>{
   const v=structuredClone(s);Object.assign(v.profile,{nickname:nickname.value.trim(),manager:manager.value,expenses:expenses.checked,extended:extended.checked});save(v);
  });
  const panel=card('Management',[node('p','Saldo '+cash(s.wallet)+' · '+(s.fans||0)+' fans · reizen '+cash(s.travelPaid||0)),field('Podiumnaam',nickname),field('Manager',manager),field('Reis en hotel · maximaal £150 per toernooi',expenses),field('Uitgebreid seizoen · zes extra toernooien',extended),button('Opslaan',apply,'primary'),button('Sponsors',()=>setTab('tour'))]);
  for(const control of [manager,expenses,extended])control.disabled=!!s.active;
  body.append(panel);
  const race=card('Race naar de majors',[node('p','Wereldranking #'+rank+' · '+cash(me.money)+' · te verdedigen '+cash(s.earnings[0]))]);
  for(const [n,title] of [[16,'Masters'],[32,'Grand Slam'],[64,'Top 64 · Tour Card']]){
   const gap=all[n-1].money-me.money+1;
   race.append(node('p',title+' · '+(rank<=n?'Binnen de grens':cash(gap)+' nodig om de grens te passeren')));
  }
  race.append(node('h3',s.profile.country),...all.filter(p=>p.country===s.profile.country).map((p,i)=>node('p',(i+1)+'. '+p.name+' · #'+p.rank)));
  body.append(race);
  const scores=new Map();
  for(const c of s.extra51.champions){
   const value=c.event==='World Championship'?100:['World Matchplay','World Grand Prix','Grand Slam','UK Open','Masters'].includes(c.event)?40:10;
   scores.set(c.championName,(scores.get(c.championName)||0)+value);
  }
  const hall=card('Hall of Fame · GOAT-ranking',[node('p','WK 100 · grote titels 40 · overige titels 10')]);
  for(const [i,[name,points]] of [...scores].sort((a,b)=>b[1]-a[1]).slice(0,10).entries())hall.append(node('p',(i+1)+'. '+name+' · '+points+' punten'));
  if(!scores.size)hall.append(node('p','De eerste winnaar verschijnt na een toernooi.'));
  body.append(hall);
  const rec=s.records8;
  if(rec)body.append(card('Mijn records sinds 8.0',[node('p','Beste gemiddelde '+rec.avg.toFixed(2)+' · hoogste finish '+rec.finish),node('p','Langste winstreeks '+rec.longest+' · negendarters '+rec.nines)]));
  if(s.transfers?.length)body.append(card('Sponsortransfers',s.transfers.map(line=>node('p',line))));

  for(const y of s.yearbook||[]){
   const shirt=node('span','👕 '+y.shirt.label);shirt.style.backgroundColor=y.shirt.body;shirt.style.border='4px solid '+y.shirt.sleeve;shirt.style.padding='6px';
   body.append(card('Seizoen '+y.season,[node('p','#'+y.rank+' · '+y.titles+' titels · '+cash(y.prize)),node('p','Meeste titels · '+(y.best||'—')),shirt]));
  }
 }
 function dashboard(){
  const recent=s.upsets?.[0];
  const last10=data52(s).matches.filter(m=>m.a==='P'||m.b==='P').slice(0,5);
  const event10=s.active?EVENTS.find(e=>e.id===s.active.id):EVENTS.filter(e=>scheduled(s,e)&&qualifies(s,e.id)&&tourDates[e.id]>=careerDay(s)).sort((a,b)=>tourDates[a.id]-tourDates[b.id])[0];
  const front=node('section',null,'season10'),form=node('div',null,'form10');
  front.append(node('small','SEIZOEN '+s.season+'  /  #'+playerRank(s)),node('h2',event10?.name||'Seizoensoverzicht'));
  if(event10)front.append(node('p',tourDates[event10.id]%100+' '+event10.month+' · '+(s.active?'In actie':'Eerstvolgende speelbare toernooi')));
  for(const m of last10){
   const b=node('span',m.w==='P'?'W':'V',m.w==='P'?'won10':'lost10');
   b.title=String(m.a==='P'?m.bName:m.aName)+' '+(m.score||'');form.append(b);
  }
  if(last10.length)front.append(node('small','LAATSTE WEDSTRIJD EERST'),form);
  if(!s.extra60.retired)front.append(button(s.active?'Toernooiboom':'Kalender',()=>setTab(s.active?'bracket':'calendar'),'primary'));
  const ownModes=data52(s).matches.filter(m=>m.a==='P'||m.b==='P');const modeSummary=node('p','Echte invoer: '+ownModes.filter(m=>m.origin==='physical-entry').length+' · digitaal: '+ownModes.filter(m=>m.origin==='digital').length+' · bron onbekend: '+ownModes.filter(m=>!['physical-entry','digital'].includes(m.origin)).length,'muted');front.append(modeSummary);
  body.append(front);
  const intelligenceProfile=bridge.intelligenceProfile?.();
  if(intelligenceProfile){
   try{
    const snapshot=liveProfile(localStorage,intelligenceProfile),plan=readPlan(localStorage,intelligenceProfile);
    const evidence=careerEvidence(snapshot,intelligenceProfile,slot===1?careerKey:careerKey+'-'+slot);
    const content=[node('p','Echte score-invoer: '+evidence.physical+' · digitaal: '+evidence.digital+' · onbekend: '+evidence.unknown)];
    if(plan){
     const progress=planProgress(snapshot,intelligenceProfile,plan);
     content.push(node('p','Trainingsplan: '+progress.completed+'/'+progress.items.length+' oefeningen'));
     const next=progress.items.find(i=>!i.done);
     if(next)content.push(node('p','Volgende oefening: '+taskNames[next.id]));
     if(progress.current.average!==null)content.push(node('p','501 sinds start: '+progress.current.average.toFixed(2)+' ('+progress.current.legs+' vergelijkbare legs)'));
    }else content.push(node('p','Maak een persoonlijk plan in de Personal Coach.'));
    content.push(node('p','Training verandert je virtuele carrière-rating niet automatisch.','muted'),button('Open Personal Coach',()=>bridge.extra('coach')));
    body.append(card('Training & wedstrijdvorm',content));
   }catch(e){body.append(card('Training & wedstrijdvorm',[node('p',e.message),button('Open Personal Coach',()=>bridge.extra('coach'))]));}
  }
  if(s.transfers?.length)body.append(node('p',s.transfers[0]));
  if(!s.active&&!s.extra60.retired)body.append(button('Naar de volgende speeldag',()=>action(advance),'primary'));
  if(!s.active&&s.profile.path==='amateur'&&!s.amateurResult){
   const local=card('Lokale Open · drie rondes',[node('p','Train op je eigen bord. Gooi per ronde 40 uit in zes pijlen.')]);
   const progress=s.localWins||0;
   local.append(node('h3',['Kwartfinale','Halve finale','Finale'][progress]));
   for(const hit of [true,false])local.append(button(hit?'Uit':'Gemist',()=>action(()=>{
    const v=structuredClone(s);
    if(hit)v.localWins=progress+1;
    if(!hit||v.localWins===3){v.amateurResult=hit?'Kampioen':'Uitgeschakeld';v.fans=(v.fans||0)+10*(v.localWins||0);}
    save(v);
   })));
   body.append(local);
  }
  if(recent)body.append(card('DartNews · '+EVENTS.find(e=>e.id===recent.event)?.name,[node('p',recent.text)]));
  if(playerRank(s)>64&&s.cardUntil===s.season)body.append(node('p','Tour Card in gevaar · je staat buiten de top 64.'));

 const x60=careerData60(s);if(x60.retired){body.append(card('Carrière afgesloten',[node('p','Jouw nalatenschap blijft beschikbaar.'),button('Bekijk prijzenkast',()=>setTab('history')),button('Career Multiverse',()=>setTab('universe60'))]));return;}const goals63=node('details',null,'careerGoals63'),goals=objective60(s,playerRank(s));
 const defended=s.trophies.filter(t=>t.season===s.season-1);
 goals63.append(node('summary','Seizoensdoelen · '+goals.filter(o=>o.done).length+'/'+goals.length));
 for(const o of goals){const bar=node('progress');bar.max=o.target;bar.value=o===goals[0]?Math.min(o.target,o.target*o.target/Math.max(1,o.value)):Math.min(o.value,o.target);bar.setAttribute('aria-label',o.name);goals63.append(node('p',(o.done?'✓ ':'○ ')+o.name+' · '+(o===goals[0]?'#'+o.value:o.value+'/'+o.target)),bar);}
 if(defended.length)goals63.append(node('h3','Titelverdediging'),...defended.map(t=>node('p',t.name+' · '+(s.trophies.some(x=>x.season===s.season&&x.name===t.name)?'Titel behouden':s.history.some(x=>x.season===s.season&&x.event===t.name)?'Titel verloren':'Te verdedigen'))));
 const press=ensure51(s).press;
 if(press&&!press.answer)goals63.prepend(button('Persconferentie · '+press.event,()=>setTab('tour')));
  const rank=playerRank(s),total=s.wins+s.losses,metrics=node('div',null,'careerMetrics50');metrics.append(tile('WERELDRANKING','#'+rank),tile('SEIZOEN',s.season),tile('TITELS',s.trophies.length),tile('WINRATE',total?Math.round(s.wins/total*100)+'%':'—'));
 const top=node('div',null,'careerDashTop53'),profile=node('div',null,'careerPlayer53'),copy=node('div',null,'careerPlayerCopy53');copy.append(node('small','JOUW SPELER'),node('h2',s.profile.name),node('p',s.profile.country+' · '+(hasCard64(s)?'Tour Card actief':'Nog geen Tour Card')),node('p','Rankinggeld '+cash(s.earnings[0]+s.earnings[1])+' · '+s.wins+'W / '+s.losses+'L'));profile.append(copy,shirtPreview());top.append(profile);body.append(top,metrics,button('Development Centre · '+digitalSkill(s).rating+' OVR',()=>setTab('training82')),goals63);if(press&&!press.answer)goals63.open=true;const latest=social61(s,ranking(s))[0];const news=node('div',null,'careerNews61');news.append(node('small','DARTSOCIAL / TOUR NIEUWS'),node('h3',latest?latest.name+' wint '+latest.event:'Jouw verhaal begint hier'),node('p',latest?'Seizoen '+latest.season+' · '+(latest.simulated?'AI-toernooi':'Toernooiverslag'):'Speel of simuleer een toernooi om de dartwereld in beweging te krijgen.'),button('Open DartSocial →',()=>setTab('insights'),'primary'));const newsDetails=node('details',null,'careerGoals63');newsDetails.append(node('summary','Laatste tour nieuws'),news);
 if(s.active){renderFixture();const matchPanel=body.lastElementChild;if(matchPanel)matchPanel.append(button('Bekijk bracket →',()=>setTab('bracket')));}
 else{const panel=card('Volgende stap',[node('p',hasCard64(s)?'Kies een evenement in je kalender.':'Verdien je Tour Card via Q-School of speel een open evenement.'),button('Bekijk kalender →',()=>setTab('calendar'),'primary')]);body.append(panel);if(s.bracketHistory53?.length)body.append(card('Laatste toernooi',[node('p',s.bracketHistory53[0].title+' · seizoen '+s.bracketHistory53[0].season),button('Bekijk afgeronde bracket',()=>setTab('bracket'))]));}
 const links=node('div',null,'careerQuick53');for(const [title,desc,id] of [['Wereldranking','Order of Merit','rankings'],['DartSocial','Nieuws, rivalen & uitslagen','insights'],['Prijzenkast','Titels & archief','history'],['Speler','Shirt & profiel','profile']]){const b=button('',()=>setTab(id),'careerQuickTile53');b.append(node('strong',title),node('small',desc),node('span','→'));links.append(b);}body.append(links);body.append(newsDetails);
 }
 function digitalResult(f,g){action(()=>{if(fixture(s)?.key!==f.key||currentMatch())throw Error('Fixture gewijzigd.');const v=structuredClone(s);v.active.parallel=parallelDraw(v,f);const next=recordResult(v,f.key,g.winner===0,{...digitalMetrics(g),origin:'digital'});if(!save(next))throw Error(notice);notice='Digitale uitslag · '+digitalMetrics(g).score+' · '+digitalMetrics(g).avg.toFixed(1)+' AVG';tab='bracket';});}
 function digitalStart(f,mode){if(currentMatch()||f.partner)throw Error('Gebruik echte darts voor een lopende wedstrijd of koppelwedstrijd.');if(mode==='quick'){if(!confirm('Deze wedstrijd simuleren?'))return;digitalResult(f,quick(f,digitalSkill(s).rating));}else arena({f,rating:digitalSkill(s).rating,name:s.profile.name,mode,onDone:g=>digitalResult(f,g)});}
 function training82(){const sk=digitalSkill(s),week=s.season+'-'+Math.floor(((Math.floor(careerDay(s)/100)-1)*31+careerDay(s)%100-1)/7),used=sk.week===week?sk.used:0;const plan=select(['All-rounder','Power Scorer','Clinical Finisher','Ice Cold'],sk.plan);const panel=card('Development Centre',[node('p','OVR '+sk.rating+' · '+sk.xp+' XP · '+used+'/3 trainingen deze week'),field('Ontwikkelingsplan',plan),button('Plan opslaan',()=>action(()=>{const v=structuredClone(s);v.digital82={...digitalSkill(v),plan:plan.value};save(v);}))]);function award(kind,grade){action(()=>{const v=structuredClone(s),k={...digitalSkill(v),grades:{...digitalSkill(v).grades}};if(k.week!==week){k.week=week;k.used=0;}if(k.used>=3)throw Error('Weeklimiet bereikt.');const grades=['F','D','C','B','A'];if(grades.indexOf(grade)>grades.indexOf(k.grades[kind]||'F')||!k.grades[kind])k.grades[kind]=grade;k.used++;k.xp+=([40,70,100,180,250][grades.indexOf(grade)]||40);while(k.xp>=600+k.rating*8&&k.rating<99){k.xp-=600+k.rating*8;k.rating++;}v.digital82=k;save(v);notice=kind+' · '+grade+' · XP opgeslagen';});}for(const kind of ['Scoring','Doubles','Bull']){const row=node('div',null,'careerPanel50');const play=button('Zelf trainen',()=>arena({rating:sk.rating,name:s.profile.name,training:kind,onDone:r=>award(kind,r.grade)}));const sim=button('Simuleer',()=>award(kind,sk.grades[kind]));play.disabled=used>=3;sim.disabled=used>=3||!sk.grades[kind];row.append(node('h3',kind),node('p','Beste beoordeling '+(sk.grades[kind]||'—')),play,sim);panel.append(row);}body.append(panel);}
 function renderFixture(){
  const a=s.active,f=fixture(s);if(!f)return;
  const match=currentMatch(),panel=card(f.event,[node('p','SEIZOEN '+s.season+' · '+(f.night?'Speelavond '+f.night+(a.stage==='playoffs'?' · Play-offs':'')+' · ':'')+f.round),node('p',f.format.label+' · '+f.start+' · '+(f.format.doubleIn?'Double In / ':'')+(f.out==='master'?'Master Out':f.out==='straight'?'Straight Out':'Double Out'))]);
  if(a.stage==='groups'&&a.groupIndex===1){
   const outcomes=qualificationScores(a,f.format.legs),sure=outcomes.filter(row=>row.status==='zeker door').map(row=>row.own+'–'+row.other);
   panel.append(node('p',sure.length?'Zeker door bij '+sure.join(', '):'Plaatsing hangt ook af van het andere duel.'));
   const details=node('details');details.append(node('summary','Alle plaatsingsscenario’s'),node('p','De beste twee gaan door. Eerst tellen gewonnen duels, dan legsaldo. Bij twee gelijke spelers beslist hun onderlinge duel. Bij drie volledig gelijke spelers geldt de oorspronkelijke poulevolgorde.'));
   for(const row of outcomes)details.append(node('p',row.own+'–'+row.other+' · '+row.status));
   panel.append(details);
  }
  const readyLabel=s.profile.nickname||s.profile.name;
  panel.append(button('Spelersaankondiging',()=>{
   const d=node('dialog',null,'qualityDialog');
   d.append(node('small',f.event+' · '+f.round),node('h2',readyLabel),node('p',s.profile.name+' · '+s.profile.country+' · #'+playerRank(s)),node('h3','tegen '+f.opponent),button('Sluiten',()=>d.close()));
   document.body.append(d);d.onclose=()=>d.remove();d.showModal();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}],{duration:420});
  }));
  const stage=a.field.length<=8||f.rank<=8||playerRank(s)<=8;
  const session=stage?'Avondsessie · 20:00 · Hoofdpodium':'Middagsessie · 13:30 · Bord '+(1+Math.floor(a.field.indexOf('P')/2)%8);
  panel.append(node('p',session),node('p',f.form.icon+' Vorm '+(f.form.delta>0?'+':'')+f.form.delta+' · laatste doelgemiddelden '+(f.recent.join(' / ')||'—')));
  const draw=node('details');draw.append(node('summary','Bekijk de loting'));
  const names=new Map(ranking(s).map(p=>[p.id,p.name]));
  for(let i=0;i<a.field.length;i+=2){
   const line=node('p',a.field.slice(i,i+2).map(id=>names.get(id)).join(' – '));draw.append(line);
  }
  if(a.stage!=='groups'&&a.id!=='pl')panel.append(draw);
  draw.ontoggle=()=>{if(draw.open&&!matchMedia('(prefers-reduced-motion: reduce)').matches)Array.from(draw.querySelectorAll('p')).forEach((line,i)=>line.animate([{opacity:0},{opacity:1}],{duration:200,delay:i*65,fill:'backwards'}));};
  const standing=playerRank(s),event=EVENTS.find(e=>e.id===a.id);
  if(!['development','international','exhibition','qschool','worldcup','pl'].includes(a.id)){
   const prize=event.prizes[Math.min(event.prizes.length-1,Math.max(0,Math.log2(a.field.length)-1))]||0;
   if(a.stage!=='groups')panel.append(node('p','Bij winst · minimaal '+cash(prize)+' · geschatte ranking #'+projection60(ranking(s),prize)));
  }
  if(standing>f.rank+25)panel.append(node('p','Underdog · '+(standing-f.rank)+' plaatsen verschil'));
  const rival=headToHead61(s,f.opponentId);
  if(rival.played){const last=playerInfo60(s,f.opponentId).rival[0];panel.append(node('p','Onderling '+rival.wins+'–'+rival.losses+(last?' · vorig duel '+(last.w==='P'?'gewonnen':'verloren')+(last.score?' · '+last.score:'')+' · seizoen '+last.season:'')));}
  const vs=node('div',null,'careerVersus50');vs.append(node('strong',s.profile.name+(f.partner?' & '+f.partner:'')),node('span','VS'),node('strong',f.opponent+(f.opponentPartner?' & '+f.opponentPartner:'')));panel.append(vs,node('p','Wereldranking #'+playerRank(s)+' vs #'+f.rank+' · Doelgemiddelde '+f.avg+(f.opponentCountry?' · '+f.opponentCountry:'')),preview52(f));
  if(match?.done){panel.append(node('p',match.winner===0?'Wedstrijd gewonnen!':'Wedstrijd verloren.'),button('Bevestig uitslag en ga verder',()=>action(()=>capture(match)),'primary'),button('Bekijk uitslag / corrigeer',()=>bridge.review(match)));}
  else if(match)panel.append(button('Hervat wedstrijd',()=>bridge.resume(match),'primary'));
  else panel.append(button(a.matchId?'Hervat fixture (scorebord niet teruggevonden)':'Speel wedstrijd',()=>action(()=>start()),'primary'));
  if(!match&&!a.matchId&&!f.partner){const modes=node('div',null,'dv82modes');modes.append(button('Digitale darts',()=>action(()=>digitalStart(f,'digital')),'primary'),button('Interactieve simulatie',()=>action(()=>digitalStart(f,'live'))),button('Quick Sim',()=>action(()=>digitalStart(f,'quick'))));panel.append(modes);} if(a.results.length){const det=node('details');det.append(node('summary','Gespeelde wedstrijden'));for(const r of a.results.slice().reverse())det.append(node('p',(r.win?'WIN':'LOSS')+' · '+r.opponent+' · '+r.round+(r.avg!==null?' · '+r.avg.toFixed(1)+' AVG':'')));panel.append(det);}
  panel.classList.add('careerFixture53');if(s.active.id==='world')panel.classList.add('worldFixture60');body.append(panel);
 }
 function start(){
  if(saving||!s?.active)return;
  const f=fixture(s);if(!f)throw Error('Geen wedstrijd beschikbaar.');
  if(currentMatch())throw Error('Hervat je bestaande wedstrijd.');
  f.parallel=parallelDraw(s,f);
  saving=true;pending=f;try{const id=bridge.play(f,s.profile);if(!id)throw Error('Scorebord kon niet starten.');const next=JSON.parse(JSON.stringify(s));next.active.parallel=f.parallel;next.active.matchId=id;if(!save(next))throw Error(notice);notice='';}finally{pending=null;saving=false;}
 }
 function attach(g){if(pending){g.career50={parallel:pending.parallel,key:pending.key,partnerAuto:pending.partnerAuto,partnerAvg:pending.partnerAvg,event:pending.event,round:pending.round,tiebreak:!!pending.format.tiebreak};g.botProfile30=null;g.botStyle=pending.botStyle||'consistent';g.avg=pending.avg;}}
 function capture(g){
  if(!s?.active||!g?.done||!g.career50||g.career50.key!==fixture(s)?.key)return false;
  const metrics=bridge.metrics(g),event=s.active.id,next=recordResult(s,g.career50.key,g.winner===0,{...metrics,origin:'physical-entry'});
  if(!save(next))throw Error(notice);
  bridge.lock(g);notice=(g.winner===0?'Gewonnen!':'Verloren.')+' Uitslag verwerkt.';tab='bracket';if(!next.active&&next.history[0]?.result==='Kampioen'){notice='🏆 KAMPIOEN · '+next.history[0].event;tab='victory60';}return true;
 }
 function finish64(g){if(!g?.done||!g.career50)throw Error('Deze wedstrijd is nog niet afgelopen.');if(!isClaimed(g)){if(!capture(g))throw Error('Deze uitslag hoort niet bij de actieve carrièrewedstrijd.');}else{tab=!s.active&&s.history[0]?.result==='Kampioen'?'victory60':'bracket';notice='Uitslag al opgeslagen.';}bridge.show(root);render();return true;}
 function isClaimed(g){return !!g?.career50&&!!s?.claimed?.includes(g.career50.key);}
 function enroll(e,options={}){
  for(const item of EVENTS.filter(item=>scheduled(s,item)&&tourDates[item.id]<=tourDates[e.id]))if(checkReserve(item))return;
  const missed=EVENTS.filter(item=>tourDates[item.id]>=careerDay(s)&&tourDates[item.id]<tourDates[e.id]&&qualifies(s,item.id)&&(!s.extra60?.calendar||s.extra60.calendar.includes(item.id)));
  const d=node('dialog',null,'qualityDialog formatMenu'),content=node('section');
  if(missed.length)d.append(node('p','Bij deelname passeer je '+missed.length+' speelbare toernooien: '+missed.map(x=>x.name).join(', ')+'.'));
  const rounds=[];if(e.id==='grand')rounds.push(['groups','Groepsfase']);
  if(e.id==='pl')rounds.push(['night','Speelavonden']);
  for(let size=e.id==='pl'?4:eventSize61(s,e);size>=2;size/=2)rounds.push(['round'+size,size===2?'Finale':size===4?'Halve finale':size===8?'Kwartfinale':'Laatste '+size]);
  function start(formats){
   action(()=>{const v=beginEvent(s,e.id,options);if(formats)v.active.visitFormats=formats;
    if(save(v)){tab='dashboard';d.close();}});
  }
  function edit(all){
   content.replaceChildren(node('h3',all?'Alle rondes':'Per ronde'));
   const fields=(all?[['all','Alle rondes']]:rounds).map(([key,title])=>{
    const f=input('number',3,{min:1,max:21});content.append(field(title+' · first to (legs)',f));return [key,f];
   });
   content.append(button('Opslaan en toernooi starten',()=>{
    const values={};for(const [key,f] of fields){if(!f.value||!f.reportValidity()){f.focus();return;}values[key]=Number(f.value);}
    start(values);
   },'primary'));
  }
  d.append(node('h2',e.name),content,button('Terug naar kalender',()=>d.close()));
  content.append(button('Speel het normale toernooiformat',()=>{
   const preview=beginEvent(s,e.id,options);
   const labels=rounds.slice(-2).map(([key,title])=>{const v=structuredClone(preview);v.active.field=Array.from({length:Number(key.slice(5))},(_,i)=>i?'B'+i:'P');v.active.stage=e.id==='pl'?'playoffs':e.id==='grand'?'knockout':'normal';v.active.round=Math.log2(eventSize61(s,e)/v.active.field.length);return title+' · '+fixture(v).format.label;});
   content.replaceChildren(node('h3','Weet je het zeker?'),node('p',labels.join(' / ')),button('Start toernooi',()=>start(null),'primary'));
  }),button('Stel zelf in',()=>content.replaceChildren(node('h3','Hetzelfde format voor alle rondes?'),button('Ja, alle rondes',()=>edit(true)),button('Nee, per ronde',()=>edit(false)))));
  document.body.append(d);d.onclose=()=>d.remove();d.showModal();
 }
 let calendarView={};
 function monthGrid(events){
  const today=careerDay(s), year=Number(s.extra60?.era||2026)+s.season-1;
  const key=[slot,s.season,today].join('-');
  if(calendarView.key!==key)calendarView={key,month:Math.floor(today/100),day:today%100};
  const {month,day}=calendarView;
  const label=new Intl.DateTimeFormat('nl-NL',{month:'long',year:'numeric'}).format(new Date(year,month-1,1));
  const panel=card(label,[]),actions=node('div',null,'actions'),grid=node('div',null,'tourMonth');
  const move=n=>{calendarView.month=n;calendarView.day=1;render();};
  const prev=button('‹ Vorige maand',()=>move(month-1)),next=button('Volgende maand ›',()=>move(month+1));
  prev.disabled=month===1;next.disabled=month===12;
  actions.append(prev,button('Vandaag',()=>{calendarView={};render();}),next);
  for(const name of ['Ma','Di','Wo','Do','Vr','Za','Zo'])grid.append(node('b',name));
  const offset=(new Date(year,month-1,1).getDay()+6)%7;
  for(let n=1;n<=new Date(year,month,0).getDate();n++){
   const date=month*100+n,items=events.filter(e=>tourDates[e.id]===date);
   const b=button(String(n),()=>{calendarView.day=n;render();});
   if(n===1)b.style.gridColumnStart=String(offset+1);
   if(date===today)b.setAttribute('aria-current','date');b.setAttribute('aria-pressed',String(day===n));
   b.setAttribute('aria-label',[n,label,...items.map(e=>e.name)].join(' '));
   for(const e of items)b.append(node('small',e.name));
   grid.append(b);
  }
  const upcoming=events.filter(e=>tourDates[e.id]>=today&&!s.completed.includes(e.id)).sort((a,b)=>tourDates[a.id]-tourDates[b.id])[0];
  if(upcoming){const days=date=>Date.UTC(year,Math.floor(date/100)-1,date%100)/86400000;
   const gap=days(tourDates[upcoming.id])-days(today);
   panel.append(node('p',upcoming.name+' · '+(gap===0?'vandaag':gap===1?'morgen':'over '+gap+' dagen'),'nextEvent12'));}
  panel.append(actions,grid);body.append(panel);
  const selected=events.filter(e=>tourDates[e.id]===month*100+day);
  body.append(node('h3',day+' '+label),node('p',selected.length?selected.map(e=>e.name+(e.id==='exhibition'?' · optioneel, geen rankingpunten':'')).join(' · '):'Geen evenement gepland.'));
  return selected;
 }
 function calendar(){
  const filter=select([['all','Alle toernooien'],['ready','Beschikbaar'],['major','Majors'],['pro','ProTour'],['done','Afgerond']],calendarFilter60);filter.onchange=()=>{calendarFilter60=filter.value;render();};const next=card('Seizoen '+s.season,[filter]);body.append(next);
  const selected=monthGrid(EVENTS.filter(e=>scheduled(s,e)&&(calendarFilter60==='all'||calendarFilter60==='ready'&&qualifies(s,e.id)||calendarFilter60==='done'&&s.completed.includes(e.id)||calendarFilter60==='pro'&&!!FEED64[e.id]||calendarFilter60==='major'&&['masters','ukopen','matchplay','grandprix','grand','world','pl','pcfinal','eurofinal'].includes(e.id))));
  if(s.active){renderFixture();body.append(card('Lopend toernooi',[button('Bekijk bracket →',()=>setTab('bracket'),'primary')]));return;}
  for(const e of selected){
   const ready=qualifies(s,e.id),row=node('div',null,'careerEvent50'),description=node('div');description.append(node('small',e.month.toUpperCase()),node('h3',e.name),node('p',e.type==='qualifier'?'Win vier wedstrijden voor een Tour Card · '+s.qAttempts+'/3 pogingen':e.type==='pl'?'16 speelavonden · top 4 naar play-offs':(e.id==='grand'?48:eventSize61(s,e))+' deelnemers · '+(e.prizes[0]?cash(e.prizes[0])+' voor winnaar':'Geen prijzengeld')));
   if(s.profile.weekends&&['grand','international'].includes(e.id))description.append(node('p','Gedeeld speelweekend · kies Grand Slam of WK-kwalificatie.'));
   if(e.id==='pl'&&!ready&&!s.completed.includes(e.id))description.append(node('p','Deelnemers gekozen aan het begin van het seizoen: top 6 + twee uit plek 7–10.','muted'));
   if(FEED64[e.id]){const future=FEED64[e.id].map(id=>EVENTS.find(q=>q.id===id)).filter(Boolean);const links=node('div',null,'qualificationHint64');links.append(node('small','TELT MEE VOOR'));for(const target of future){const q=qualification64(s,target.id);links.append(node('span',target.name+' · '+target.month+(q?' · #'+q.rank+' / top '+q.count:'')));}description.append(links);}if(FINAL64[e.id]){const q=qualification64(s,e.id);description.append(node('p','Kwalificatieranking #'+q.rank+' / top '+q.count+' · '+cash(q.money),'qualificationLine64'));}const controls=node('div',null,'careerEventActions50'),more=node('details',null,'eventMore63');more.append(node('summary','Meer opties'));
   if(e.format==='euro'&&!ready&&!s.completed.includes(e.id)&&tourDates[e.id]>=careerDay(s)&&!s.extra60.retired){
    const attempt=s.euroTrial?.[e.id];
    const current=attempt?.season===s.season?attempt:{season:s.season,wins:0};
    description.append(node('p',current.failed?'Kwalificatie verloren':'Open kwalificatie · win twee legs 501 · '+current.wins+'/2'));
    if(!current.failed)for(const won of [true,false])controls.append(button(won?'Leg gewonnen':'Leg verloren',()=>action(()=>{
     const v=structuredClone(s);v.euroTrial??={};
     const result={season:s.season,wins:current.wins+Number(won),failed:!won};v.euroTrial[e.id]=result;
     if(result.wins===2){v.qualified8??={};v.qualified8[e.id]=v.season;notice='Gekwalificeerd voor '+e.name+'!';}
     save(v);
    })));
   }
   const waiting=reserve(s,e.id,playerRank(s));
   if(!ready&&waiting&&!s.completed.includes(e.id)&&careerDay(s)<=tourDates[e.id]){
    description.append(node('p','Reserve #'+waiting.place+' · '+waiting.chance+'% kans'));
    if(!s.invites?.[e.id])controls.append(button('Controleer afmeldingen',()=>action(()=>checkReserve(e))));
    else description.append(node('p',s.invites[e.id]==='declined'?'Uitnodiging geweigerd':'Geen plek vrijgekomen'));
   }
   if(e.id==='exhibition')description.append(node('p','Minimaal £250 voor deelname · buiten de ranking'));
   if(e.id==='worldcup'&&ready){const partner=countryPartner(s),kind=select([['bot','AI-teamgenoot'],['friend','Lokale vriend']],'bot'),name=input('text','',{maxlength:24,placeholder:'Naam teamgenoot'}),pool=ranking(s).filter(p=>p.id!=='P'&&p.country===s.profile.country),pick=select(pool.map(p=>[p.id,p.name+' · #'+p.rank]),partner.id);name.hidden=true;kind.onchange=()=>{name.hidden=kind.value!=='friend';pick.hidden=kind.value==='friend';};controls.append(field('Teamgenoot',kind),pick,name,button('Deelnemen',()=>enroll(e,{partnerMode:kind.value,partnerName:name.value,partnerId:pick.value}),'primary'));}
   else if(ready)controls.append(button('Deelnemen',()=>enroll(e),'primary'));
   else controls.append(node('span',tourDates[e.id]<careerDay(s)?'Speeldatum voorbij':qualification52(e),'muted'));
   const custom=custom61(s)[e.id];if(custom?.all)description.append(node('p',custom.all.start+' · '+(custom.all.format==='best'?'Best of ':'First to ')+(custom.all.count||custom.all.legs)+' legs · Aangepaste regels','ruleTag61'));const defending=defending60(s,e.name);if(defending)description.append(node('p','Titelverdediger: '+defending.championName,defending.champion==='P'?'careerOwn50':'muted'));more.append(button('Informatie',()=>{eventInfo60(e);},'subtleButton'));if(tourDates[e.id]>=careerDay(s)&&!s.completed.includes(e.id)&&!careerData60(s).retired){more.append(button('Spelregels',()=>rulesDialog61(e)));if(!['qschool','development','international'].includes(e.id)&&(!FINAL64[e.id]||!qualification64(s,e.id).left.length))more.append(button('Fast-forward',()=>{for(const item of EVENTS.filter(item=>scheduled(s,item)&&tourDates[item.id]<=tourDates[e.id]))if(checkReserve(item))return;if(confirm(e.name+' overslaan? Alleen de AI speelt.'))action(()=>{if(save(skipEvent61(s,e.id)))notice=e.name+' gesimuleerd.';});}));}controls.append(more);row.dataset.event62=e.id;const badge=node('div',e.id==='world'?'WC':e.id==='ukopen'?'UK':e.id==='pl'?'PL':e.id==='grandprix'?'GP':e.id==='matchplay'?'MP':e.id==='grand'?'GS':e.name.split(' ').map(x=>x[0]).join('').slice(0,3),'eventBadge62');row.prepend(badge);row.append(description,controls);body.append(row);
  }
  body.append(card('Volgend seizoen',[node('p','Niet-gespeelde evenementen worden afgesloten. Je ranking gebruikt het prijzengeld van de laatste twee seizoenen.'),button('Begin volgend seizoen',()=>{for(const item of EVENTS.filter(item=>scheduled(s,item)))if(checkReserve(item))return;if(confirm('Seizoen '+s.season+' afsluiten en verder naar het volgende?'))action(()=>{if(save(closeSeason60(s)))tab='review60';});})]));
 }
 function rankings(){
  const search=input('search',rankFilter,{placeholder:'Zoek naam of land'}),rows=node('div',null,'careerRanking50');
  function fill(){rows.replaceChildren();let all=ranking(s);if(rankFilter)all=all.filter(p=>(p.name+' '+p.country).toLowerCase().includes(rankFilter.toLowerCase()));const h=node('div',null,'careerRankRow50 careerTableHead50');for(const x of ['#','Speler / land','Rankinggeld','AVG'])h.append(node('b',x));rows.append(h);for(const p of all){const line=node('div',null,'careerRankRow50'+(p.id==='P'?' careerOwn50':''));line.append(node('b',p.rank),button(p.name+' · '+p.country,()=>{selectedPlayer60=p.id;setTab('player60');},'careerPlayerLink60'),node('span',cash(p.money)),node('span',p.id==='P'?'Jij':avg52(p,s.profile.min,s.profile.max,rankAverage(p.rank,s.profile.min,s.profile.max))));rows.append(line);}}
  search.oninput=()=>{rankFilter=search.value;fill();};fill();const d=s.rankDelta64,delta=d&&d.season===s.season?d.before-d.after:null;body.append(card('Order of Merit · #'+playerRank(s),[node('p','201 spelers · fictief rankinggeld over twee seizoenen'),node('p','Te verdedigen bij volgende seizoenswissel: '+cash(s.earnings[0])),node('p',delta===null?'Nog geen recente rankingverandering':delta===0?'Laatste resultaat: ranking onveranderd':'Laatste resultaat: '+(delta>0?'↑ '+delta+' plaatsen gestegen':'↓ '+(-delta)+' plaatsen gedaald')),search,rows]));
 }
 function shop(){
  body.append(card('Career Shop',[node('p','Saldo: '+cash(s.wallet)),node('p','Alle artikelen zijn cosmetisch. Je echte dartspullen en prestaties worden niet beïnvloed. Geen echt geld en geen aankopen buiten het spel.')]));
  const grid=node('div',null,'careerShop50');for(const item of SHOP){const d=card(item.name,[node('p',cash(item.price)+'')]),owned=s.inventory.includes(item.id),b=button(owned?'In bezit':'Kopen',()=>action(()=>{if(save(buy(s,item.id)))notice=item.name+' toegevoegd aan je uitrusting.';}));b.disabled=owned||s.wallet<item.price;d.append(b);grid.append(d);}body.append(grid);
 }
 function shirtPreview(){
  const q=s.profile.shirt,preview=node('div',null,'careerShirt50');preview.style.setProperty('--shirt-body',q.body);preview.style.setProperty('--shirt-sleeve',q.sleeve);preview.style.setProperty('--shirt-accent',q.accent);preview.dataset.pattern=q.pattern;preview.append(node('span',q.label||s.profile.name));return preview;
 }
 function profile(){
  const duo=s.profile.duo||{};
  const mode=select([['solo','Solo'],['friend','Lokale vriend'],['bot','Botpartner']],duo.mode||'solo');
  const partnerName=input('text',duo.name||'',{maxlength:24,placeholder:'Naam teamgenoot'});
  const conflict=input('checkbox');conflict.checked=!!s.profile.weekends;
  body.append(card('Koppelcarrière & kalender',[field('Teamgenoot',mode),field('Naam',partnerName),field('Zelfde speelweekend voor Grand Slam en WK-kwalificatie',conflict),button('Voorkeuren opslaan',()=>action(()=>{
   if(s.active)throw Error('Rond eerst het actieve toernooi af.');
   const v=JSON.parse(JSON.stringify(s));v.profile.duo={mode:mode.value,name:partnerName.value.trim()||'Teamgenoot'};v.profile.weekends=conflict.checked;
   if(save(v))notice='Voorkeuren opgeslagen.';
  }))]));

  const q=s.profile.shirt;const name=input('text',s.profile.name,{maxlength:24}),country=select(COUNTRIES,s.profile.country),min=input('number',s.profile.min,{min:20,max:110}),max=input('number',s.profile.max,{min:20,max:110}),start=input('number',s.profile.start,{min:2,max:1001}),bodyColor=input('color',q.body),sleeve=input('color',q.sleeve),accent=input('color',q.accent),pattern=select([['diagonal','Diagonaal'],['stripe','Strepen'],['plain','Effen']],q.pattern),label=input('text',q.label,{maxlength:16}),preview=shirtPreview();
  const update=()=>{preview.style.setProperty('--shirt-body',bodyColor.value);preview.style.setProperty('--shirt-sleeve',sleeve.value);preview.style.setProperty('--shirt-accent',accent.value);preview.dataset.pattern=pattern.value;preview.firstChild.textContent=label.value||name.value;};
  for(const e of [name,bodyColor,sleeve,accent,pattern,label])e.oninput=update;
  for(const e of [name,country,min,max,start])e.disabled=!!s.active;
  body.append(card('Spelersprofiel',[field('Dartnaam',name),field('Nationaliteit',country),field('Botgemiddelde laag',min),field('Botgemiddelde hoog',max),field('Startscore',start),node('p',s.active?'Profiel en spelregels zijn vastgezet tijdens een actief toernooi.':'Pas je spelregels tussen toernooien aan.','muted')]),card('Ontwerp je eigen dartshirt',[preview,field('Basiskleur',bodyColor),field('Mouwen',sleeve),field('Accent',accent),field('Patroon',pattern),field('Shirtnaam',label),button('Ontwerp en profiel opslaan',()=>action(()=>{const v=JSON.parse(JSON.stringify(s));if(!s.active){if(!name.value.trim())throw Error('Vul een dartnaam in.');const lo=validInt(min,20,110);v.profile={...v.profile,name:name.value.trim().slice(0,24),country:country.value,min:lo,max:validInt(max,lo,110),start:validInt(start,2,1001)};}v.profile.shirt={body:bodyColor.value,sleeve:sleeve.value,accent:accent.value,pattern:pattern.value,label:label.value.trim().slice(0,16)};if(save(v))notice='Opgeslagen.';}),'primary')]));
  body.append(card('Reservekopie',[node('p','Je carrière wordt in deze browser opgeslagen. Gebruik een back-up om hem op een ander apparaat te bewaren.'),button('Download carrière-back-up',()=>{const blob=new Blob([JSON.stringify(s,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='dartvibesnl-career-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}),button('Carrière-back-up importeren',()=>{const f=input('file','',{accept:'.json,application/json'});f.onchange=async()=>{try{if(!f.files?.[0]||f.files[0].size>2000000)throw Error('Kies een JSON-bestand tot 2 MB.');const v=JSON.parse(await f.files[0].text());if(!validateSave51(v))throw Error('Ongeldige carrière-back-up.');if(!confirm('Huidige save vervangen door deze back-up?'))return;v.active&&(v.active.matchId=null);v.saveId51='import-'+Date.now().toString(36);if(save(v)){tab='dashboard';notice='Back-up teruggezet. Een onafgeronde wedstrijd start opnieuw.';}render();}catch(e){notice=e.message;render();}};f.click();}),button('Carrière resetten',()=>{if(confirm('Je volledige carrière wissen? Dit kan niet ongedaan worden gemaakt.')){try{localStorage.removeItem(slot===1?careerKey:careerKey+'-'+slot);s=null;tab='dashboard';notice='Carrière gewist.';render();}catch{notice='Wissen mislukt.';render();}}})]));
 }
 function tour51(){
 const e=ensure51(s),names=new Map(ranking(s).map(p=>[p.id,p.name])),name=id=>names.get(id)||'—';
 const sponsor=card('Sponsorcontract',[node('p',e.sponsor?e.sponsor.name+' · '+e.sponsor.wins+'/'+e.sponsor.goal+' toernooizeges · '+(e.sponsor.paid?'Bonus ontvangen':cash(e.sponsor.bonus)+' bonus'):'Kies één fictieve sponsor per seizoen.')]);if(!e.sponsor||(!s.active&&!e.sponsor.wins&&!e.sponsor.paid))offers52(s,SPONSORS51,playerRank(s)).forEach((v,i)=>sponsor.append(button(v.name+' · '+v.goal+' titels · '+cash(v.bonus),()=>action(()=>save(signSponsor51(s,i))))));if(e.sponsor&&!s.active&&!e.sponsor.paid&&!e.sponsor.negotiated&&!e.sponsor.wins){
  sponsor.append(button('Tegenbod · één extra titel voor 50% meer bonus',()=>action(()=>{
   const v=structuredClone(s),deal=v.extra51.sponsor;
   deal.goal++;deal.bonus=Math.round(deal.bonus*1.5);deal.negotiated=true;save(v);
  })));
 }
 sponsor.append(node('p','Aanbiedingen groeien mee met ranking en reputatie. Wisselen kan tussen toernooien voordat je een contracttitel hebt.','muted'));body.append(sponsor);
 if(e.press&&!e.press.answer)body.append(card('Persconferentie · '+e.press.event,[node('p',e.press.win?'Gefeliciteerd! Wat betekent deze titel voor jou?':'Hoe kijk je terug op je toernooi?'),...['sportief','zelfverzekerd','bescheiden'].map(x=>button(({sportief:'Mijn tegenstander maakte het me lastig.',zelfverzekerd:'Ik ga voor de volgende titel.',bescheiden:'Ik moet nog veel leren.'})[x],()=>action(()=>save(answerPress51(s,x)))))]));
 body.append(card('Reputatie',node('p',String(e.reputation)+' punten · '+(e.press?.answer||'Nog geen interview'))));
 body.append(card('Rankinghistorie',[...e.rankHistory.map(x=>node('p','Seizoen '+x.season+' · #'+x.rank+' · '+cash(x.money))),node('p','Huidig seizoen '+s.season+' · #'+playerRank(s))]));
 body.append(card('Tour-kwalificatie',[button('Bekijk kwalificaties →',()=>setTab('qualification64'))]));
 const rivals=Object.entries(e.rivals).sort((a,b)=>(b[1].wins+b[1].losses)-(a[1].wins+a[1].losses));body.append(card('Rivaliteiten',rivals.length?rivals.map(([id,v])=>node('p',name(id)+' · '+v.wins+'W / '+v.losses+'L'+(v.wins+v.losses>=3?' · RIVAAL':''))):node('p','Speel wedstrijden om rivalen te krijgen.')));
 body.append(card('Statistieken per major',Object.keys(e.majors).length?Object.entries(e.majors).map(([id,v])=>node('p',(EVENTS.find(x=>x.id===id)?.name||id)+' · '+v.wins+'W / '+v.losses+'L · '+(v.darts?(3*v.points/v.darts).toFixed(2):'—')+' AVG · hoogste finish '+v.highest)):node('p','Nog geen resultaten.')));

 const past=node('details');past.append(node('summary','Alle eerdere winnaars'),...e.champions.map(x=>node('p','S'+x.season+' · '+x.event+' · '+(x.championName||name(x.champion))+' verslaat '+(x.finalistName||name(x.finalist)))));body.append(card('Toernooihistorie',past));
 body.append(card('Tour updates',e.retirements.length?e.retirements.slice().reverse().map(x=>node('p','S'+x.season+' · '+x.name+' stopt; nieuwe speler neemt plaats in.')):node('p','AI-spelers ontwikkelen hun vorm per seizoen.')));
 }
 function historyTab(){archive52();}

 function qualification52(e){const r=playerRank(s),c=hasCard64(s);if(s.completed.includes(e.id))return 'Afgerond';if(FINAL64[e.id]){const q=qualification64(s,e.id);return q.left.length?'Speel of simuleer eerst '+q.left.map(id=>EVENTS.find(e=>e.id===id).name).join(' en '):q.money===0?'Nog geen kwalificatieprijzengeld':'#'+q.rank+' / top '+q.count+' · '+cash(q.gap)+' achterstand';}if(['matchplay','grandprix'].includes(e.id))return 'Top 16 wereldranking + top 16 ProTour (simulatie)';if(e.type==='qualifier')return c?'Tour Card behaald':s.profile.youth&&!s.youthGraduated?'Win eerst de Development Tour':'Geen pogingen over';if(e.type==='card')return 'Tour Card nodig';if(e.type==='top16'||e.type==='top32'){const k=e.type==='top16'?16:32;return 'Top '+k+' nodig · '+Math.max(0,r-k)+' plaatsen te gaan';}if(e.type==='world')return 'Tour Card of top 64 · '+Math.max(0,r-64)+' plaatsen te gaan';if(e.type==='pl')return 'Uitnodiging bij de seizoensstart · top 6 + 2 uit 7–10';return 'Niet beschikbaar voor jouw route';}
 function preview52(f){const rows=data52(s).matches.filter(m=>(m.a==='P'||m.b==='P')&&Number.isFinite(m.avg)).slice(0,10),a=rows.length?rows.reduce((n,m)=>n+m.avg,0)/rows.length:null,pr=predict52(a,f.avg),r=ensure51(s).rivals[f.opponentId],d=node('details',null,'dv52-preview');d.append(node('summary','Match Preview & Predictions'),node('p','Jouw recente AVG: '+(a===null?'—':a.toFixed(1))+' · botdoel: '+f.avg),node('p','Head-to-head: '+(r?r.wins+'W / '+r.losses+'L':'eerste duel')),node('p',pr===null?'Nog geen gemeten 5.2-wedstrijden.':'Indicatieve sportvoorspelling: jij '+pr+'% · tegenstander '+(100-pr)+'%. Simpel AVG-model, geen inzetten.'));return d;}
 function insights52(){const x=data52(s),e=ensure51(s),all=ranking(s),names=new Map(all.map(p=>[p.id,p.name])),name=id=>names.get(id)||'Oud-speler',own=x.matches.filter(m=>m.a==='P'||m.b==='P'),latest=own[0],fans=Math.max(0,s.wins*40+s.trophies.length*200+Math.max(0,e.reputation)*15);
 const m=node('div',null,'careerMetrics50');m.append(tile('SEIZOEN',s.season),tile('WERELDRANKING','#'+playerRank(s)),tile('TITELS',s.trophies.length),tile('VIRTUELE FANS',fans));body.append(m);
 body.append(socialView61());
 const feed=node('div',null,'dv52-feed');for(const m of x.matches.slice(0,40)){const ev=EVENTS.find(e=>e.id===m.event);feed.append(node('p','S'+m.season+' · '+(ev?.name||'Tour')+' · '+name(m.w)+' verslaat '+name(m.w===m.a?m.b:m.a)+(m.score?' · '+m.score:''),m.a==='P'||m.b==='P'?'careerOwn50':''));}body.append(card('Live Ticker · geregistreerde uitslagen',x.matches.length?feed:node('p','Speel een wedstrijd om nieuwe uitslagen te zien.')));
 const form=form52(s,all),table=node('div',null,'dv52-feed');form.forEach((r,i)=>table.append(node('p',(i+1)+'. '+r.name+' · '+r.wins+'/'+r.played+' winst · '+r.run.slice().reverse().join(' ')+(r.played<10?' · minder dan 10 duels':''),r.id==='P'?'careerOwn50':'')));body.append(card('Vormranglijst · laatste 10 geregistreerde duels',form.length?table:node('p','Nog geen vormgegevens uit 5.2.')));
 if(fixture(s))body.append(card('Volgende wedstrijd',preview52(fixture(s))));
 body.append(card('Career Milestones',[['Eerste zege',s.wins>=1],['Tour Card',hasCard64(s)],['Eerste titel',s.trophies.length>=1],['Top 64',playerRank(s)<=64],['Top 16',playerRank(s)<=16],['Wereldkampioen',s.trophies.some(t=>t.name==='World Championship')],['50 carrièrezeges',s.wins>=50]].map(([n,ok])=>node('p',(ok?'✓ ':'○ ')+n,ok?'dv52-complete':'muted'))));}
 function archive52(){const e=ensure51(s),x=data52(s),trophy=node('div',null,'dv52-trophies');for(const t of s.trophies.slice().reverse()){const d=node('div',null,'dv52-trophy');d.append(node('span','🏆'),node('b',t.name),node('small','Seizoen '+t.season));trophy.append(d);}body.append(card('Trophy Room',s.trophies.length?trophy:node('p','Nog geen trofeeën.')));
 const hall=new Map();for(const c of e.champions){const n=c.championName||ranking(s).find(p=>p.id===c.champion)?.name||'Onbekend';hall.set(n,(hall.get(n)||0)+1);}body.append(card('Hall of Fame',hall.size?[...hall.entries()].sort((a,b)=>b[1]-a[1]).map(([n,k],i)=>node('p',(i+1)+'. '+n+' · '+k+' titels')):node('p','Nog geen kampioenen.')));
 const years=[...new Set([s.season,...s.history.map(r=>r.season),...e.rankHistory.map(r=>r.season)])].sort((a,b)=>b-a),a=select(years.map(n=>[String(n),'Seizoen '+n]),String(s.season)),b=select(years.map(n=>[String(n),'Seizoen '+n]),String(years[1]||years[0])),cmp=node('div',null,'dv52-compare');
 function compare(){cmp.replaceChildren();for(const n of [Number(a.value),Number(b.value)]){const r=season52(s,n);cmp.append(card('Seizoen '+n,[node('p',r.titles+' titels · '+r.events+' afgeronde events'),node('p',cash(r.prize)+' prijzengeld'),node('p','Ranking: #'+(n===s.season?playerRank(s):r.rank??'—')),node('p',r.played?r.wins+'/'+r.played+' winst · AVG '+(r.avg?.toFixed(1)||'—'):'Geen 5.2-wedstrijdgegevens')]));}}a.onchange=b.onchange=compare;compare();body.append(card('Season Comparison',[field('Seizoen A',a),field('Seizoen B',b),cmp,node('p','Gedetailleerde matchdata wordt vanaf 5.2 bijgehouden.','muted')]));
 const awards=[];for(const year of years){const counts=new Map();for(const t of e.champions.filter(c=>c.season===year)){const n=t.championName||'Onbekend';counts.set(n,(counts.get(n)||0)+1);}const top=[...counts].sort((a,b)=>b[1]-a[1])[0];if(top)awards.push(node('p','S'+year+' · Meeste titels: '+top[0]+' ('+top[1]+')'+(year===s.season?' · voorlopig':'')));}const young=ranking(s).filter(p=>p.id!=='P'&&Number(p.age51)<=23);if(young.length)awards.push(node('p','Jong talent (huidige ranking): '+young[0].name+' · #'+young[0].rank));body.append(card('Career Awards',awards.length?awards:node('p','Nog geen resultaten.')));
 body.append(card('Career Documentary',[node('p',s.profile.name+' speelde '+s.season+' seizoen(en), met '+s.wins+' zeges, '+s.losses+' nederlagen en '+s.trophies.length+' titels.'),...s.history.slice().reverse().slice(-15).map(r=>node('p','S'+r.season+' · '+r.event+' · '+r.result)),...x.legacy.map(r=>node('p','Legacy: '+r.name+' · '+r.season+' seizoenen · '+r.titles+' titels'))]));
 body.append(card('Carrièrearchief',s.history.length?s.history.map(r=>node('p','S'+r.season+' · '+r.event+' · '+r.result+' · '+cash(r.prize)+' · #'+r.rank)):node('p','Nog geen afgeronde toernooien.')));
 const free=[1,2,3,4,5].filter(n=>n!==slot&&!loadSave(n)),choose=select(free.map(n=>[String(n),'Save '+n]),String(free[0]||'')),newName=input('text',s.profile.name,{maxlength:24}),ng=button('Start New Game+ in lege save',()=>action(()=>{const n=Number(choose.value);if(s.active||!free.includes(n)||loadSave(n))throw Error('Rond je toernooi af en kies een lege save.');if(!newName.value.trim())throw Error('Vul een naam in.');if(!confirm('Start een nieuwe generatie? Je oude carrière blijft bewaard.'))return;const old=s,v=createCareer({...s.profile,name:newName.value});v.profile.shirt={...old.profile.shirt,label:newName.value.trim().slice(0,16)};v.profile.youth=!!old.profile.youth;v.saveId51='NG-'+n+'-'+Date.now().toString(36);v.plSelection=selectPremier(v);data52(v).legacy=[...x.legacy,{name:old.profile.name,season:old.season,titles:old.trophies.length,rank:playerRank(old)}];localStorage.setItem(n===1?careerKey:careerKey+'-'+n,JSON.stringify(v));localStorage.setItem(slotKey,String(n));slot=n;s=v;tab='dashboard';notice='New Game+ gestart. Oude save blijft beschikbaar.';}),'primary');ng.disabled=!!s.active||!free.length;body.append(card('New Game+',[node('p','Begin een nieuwe generatie met je oude carrière als legacy. De oorspronkelijke save blijft beschikbaar; ranking en saldo beginnen opnieuw.'),field('Nieuwe dartnaam',newName),field('Lege save',choose),ng]));}
 function editor52(){const all=ranking(s).filter(p=>p.id!=='P'),pick=select(all.map(p=>[p.id,'#'+p.rank+' · '+p.name]),all[0].id),name=input('text','',{maxlength:24}),country=select(COUNTRIES,'Nederland'),avg=input('number','',{min:20,max:110,placeholder:'Automatisch via ranking'}),trait=select([['balanced','Gebalanceerd'],['scorer','Scoring'],['finisher','Dubbels'],['consistent','Constant']],'balanced'),age=input('number',25,{min:18,max:60}),money=input('number',0,{min:0,max:10000000});function fill(){const p=s.field.find(p=>p.id===pick.value);name.value=p.name;country.value=p.country;avg.value=p.customAvg52??'';trait.value=traits61(p);age.value=String(p.age51||22+(Number(p.id.slice(1))-1)%33);money.value=String(p.earnings[0]);}pick.onchange=fill;fill();const b=button('Speler opslaan',()=>action(()=>{if(s.active)throw Error('Rond eerst je toernooi af.');const v=JSON.parse(JSON.stringify(s)),p=v.field.find(p=>p.id===pick.value);if(!name.value.trim())throw Error('Vul een naam in.');p.name=name.value.trim().slice(0,24);p.country=country.value;p.trait61=trait.value;p.age51=validInt(age,18,60);p.earnings[0]=validInt(money,0,10000000);if(avg.value==='')delete p.customAvg52;else p.customAvg52=validInt(avg,20,110);if(save(v))notice='AI-speler opgeslagen.';}),'primary');b.disabled=!!s.active;body.append(card('Universe Creator · Player Editor',[node('p','Bewerk de spelers van jouw eigen fictieve dartwereld. Laat AVG leeg voor automatisch rankingniveau.'),field('Speler',pick),field('Naam',name),field('Land',country),field('Eigen doelgemiddelde',avg),field('Speelstijl',trait),field('Leeftijd (fictief)',age),field('Fictief rankinggeld vorig seizoen',money),b]));body.append(card('Career Difficulty',[node('p','Huidig niveau: '+s.profile.min+'–'+s.profile.max+' AVG. Presets gebruiken dezelfde instellingen als je profiel.'),...[['Amateur',35,50],['Professional',55,80],['Legend',80,105]].map(([n,lo,hi])=>{const b=button(n+' · '+lo+'–'+hi,()=>action(()=>{if(s.active)throw Error('Rond eerst je toernooi af.');const v=JSON.parse(JSON.stringify(s));v.profile.min=lo;v.profile.max=hi;save(v);}));b.disabled=!!s.active;return b;})]));}


 function roundName53(n){return n===2?'Finale':n===4?'Halve finale':n===8?'Kwartfinale':'Laatste '+n;}
 function groupView53(group,names){
  const get=id=>names[id]||'—',table=node('div',null,'careerTable53'),head=node('div',null,'careerGroupRow53 careerGroupHead53');
  ['Speler','W','Legs ±','Punten'].forEach(x=>head.append(node('b',x)));table.append(head);
  const rows=Object.entries(group.table||{}).sort((a,b)=>b[1].wins-a[1].wins||b[1].diff-a[1].diff);
  rows.forEach(([id,r],i)=>{const line=node('div',null,'careerGroupRow53'+(id==='P'?' isMine53':''));line.append(node('strong',(i+1)+'. '+get(id)),node('span',r.wins),node('span',(r.diff>0?'+':'')+r.diff),node('span',r.wins*2));table.append(line);});
  const fixtures=node('div',null,'careerGroupFixtures53');for(const m of group.matches||[])fixtures.append(node('p',get(m.a)+' — '+get(m.b)+' · '+(m.score||('Winst: '+get(m.winner)))));
  if(!fixtures.childNodes.length)fixtures.append(node('p','Nog geen groepsuitslagen.','muted'));
  return card('Groepsfase · top 2 door',[table,fixtures]);
 }
 function bracketDiagram53(draw,names,active){
  const cols=columns53(draw),panel=node('section',null,'careerBracketPanel53');if(!cols.length){panel.append(node('p','Geen bracket beschikbaar.'));return panel;}
  const heading=node('div',null,'bracketTop53');heading.append(node('h3',phaseLabel53(draw.key)),node('p','Goud = jouw route · ✓ = winnaar · — = nog onbekend','muted'));panel.append(heading);
  const matches=cols[0].matches.filter(m=>m.a&&m.b);
  if(matches.length){
   const stage=node('details',null,'draw90'),pair=node('strong'),pos=node('small');let cursor=0;
   pair.setAttribute('aria-live','polite');
   const show=()=>{const m=matches[cursor];pos.textContent=roundName53(cols[0].size)+' · '+(cursor+1)+' / '+matches.length;pair.textContent=(names[m.a]||m.a)+' vs '+(names[m.b]||m.b);};
   stage.append(node('summary','Loting per wedstrijd'),pos,pair,button('Vorige',()=>{cursor=(cursor+matches.length-1)%matches.length;show();}),button('Volgende',()=>{cursor=(cursor+1)%matches.length;show();}));
   const me=matches.findIndex(m=>m.a==='P'||m.b==='P');if(me>=0)stage.append(button('Mijn loting',()=>{cursor=me;show();}));show();panel.append(stage);
  }
  if(draw.partial)panel.append(node('p','Oudere loting niet opgeslagen. Dit schema begint bij de eerste beschikbare ronde.','careerBracketNote53'));
  const scroll=node('div',null,'bracketScroll53');scroll.tabIndex=0;scroll.setAttribute('aria-label','Toernooibracket, horizontaal scrollbaar');
  const board=node('div',null,'bracketBoard53');board.style.setProperty('--rounds53',String(cols.length));board.style.setProperty('--slots53',String(cols[0].matches.length*2));board.style.setProperty('--bodyHeight53',Math.max(150,cols[0].matches.length*94)+'px');
  for(const [ci,r] of cols.entries()){const col=node('div',null,'bracketCol53'),title=node('div',null,'bracketRoundTitle53');title.append(node('strong',roundName53(r.size)),node('small',r.matches.filter(m=>m.winner).length+'/'+r.matches.length+' klaar'));col.append(title);
   const ladder=node('div',null,'bracketLadder53');ladder.style.gridTemplateRows='repeat('+cols[0].matches.length*2+', 1fr)';
   for(const [i,m] of r.matches.entries()){const cell=node('div',null,'bracketCell53'+(ci===cols.length-1?' final53':'')+(i%2===0?' first53':' second53'));const span=2**(ci+1);cell.style.gridRow=(i*span+1)+' / span '+span;
    const match=node('div',null,'bracketMatch53'+(m.a==='P'||m.b==='P'?' mine53':'')+(m.winner?' complete53':'')+(active&&r.size===active.field.length&&!m.winner&&(m.a==='P'||m.b==='P')?' current53':''));
    for(const id of [m.a,m.b]){const row=node('div',null,'bracketPlayer53'+(id==='P'?' self53':'')+(id&&m.winner===id?' winner53':'')+(id&&m.winner&&m.winner!==id?' loser53':'')+(!id?' pending53':''));row.append(node('span',id?(names[id]||id):'Nog te bepalen'),node('b',id&&m.winner===id?'✓':''));match.append(row);}
    if(m.score)match.append(node('small',(m.a==='P'||m.b==='P'?'Jij: ':'')+m.score,'bracketScore53'));cell.append(match);ladder.append(cell);}
   col.append(ladder);board.append(col);
  }scroll.append(board);const zoom=select([['.75','75%'],['1','100%'],['1.25','125%']],'1');zoom.onchange=()=>{board.style.zoom=zoom.value;};panel.append(field('Zoom',zoom),button('Exporteer bracket',()=>{const a=node('a');const blob=new Blob([JSON.stringify({draw,names},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);a.href=url;a.download='dartvibes-bracket.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));if(active){const jump=button('Naar mijn wedstrijd ↓',()=>{const match=board.querySelector('.current53');if(!match)return;const m=match.getBoundingClientRect(),r=scroll.getBoundingClientRect();scroll.scrollLeft+=m.left-r.left-(scroll.clientWidth-m.width)/2;scroll.scrollTop+=m.top-r.top-(scroll.clientHeight-m.height)/2;},'bracketJump53');panel.append(jump);requestAnimationFrame(()=>{if(panel.isConnected&&panel.getClientRects().length)jump.click();});}panel.append(scroll);
  const last=cols.at(-1).matches[0];if(last?.winner)panel.append(node('div','🏆 '+(names[last.winner]||last.winner)+' · '+(draw.key.startsWith('night-')?'Winnaar speelavond':'Winnaar bracket'),'bracketChampion53'));
  return panel;
 }
 function bracketTab53(){
  const a=s.active,all=ranking(s),liveNames=Object.fromEntries(all.map(p=>[p.id,p.name])),history=s.bracketHistory53||[];
  if(!a&&!history.length){body.append(card('Toernooibracket',[node('p','Doe mee aan een toernooi om jouw loting en uitslagen te bekijken.'),button('Naar kalender',()=>setTab('calendar'),'primary')]));return;}
  if(a)renderFixture();
  const picker=select([...(a?[['active','Lopend · '+fixture(s)?.event]]:[]),...history.map((v,i)=>[String(i),v.title+' · S'+v.season])],a?'active':'0'),view=node('div',null,'bracketView53'),choice=card('Toernooischema',[field('Toernooi',picker),view]);choice.classList.add('careerWide53');
  function show(){
   view.replaceChildren();const active=picker.value==='active',arch=active?null:history[Number(picker.value)],names=active?liveNames:arch.names;
   const group=active&&a.groupTable?{table:a.groupTable,matches:a.groupMatches||[]}:arch?.group;
   if(group)view.append(groupView53(group,names));
   const phases=active?[...(a.brackets53||[])]:[...(arch.phases||[])];
   if(active&&a.stage!=='groups'&&!phases.some(x=>x.key===phase53(a))){const fallback=currentDraw53(a);if(fallback)phases.push(fallback);}
   if(phases.length){
    const defaultKey=active&&a.stage!=='groups'?phase53(a):phases.at(-1).key,selectPhase=select(phases.map(x=>[x.key,phaseLabel53(x.key)]),defaultKey),drawHost=node('div',null,'bracketDrawHost53');
    function showDraw(){drawHost.replaceChildren(bracketDiagram53(phases.find(x=>x.key===selectPhase.value),names,active&&selectPhase.value===phase53(a)?a:null));}
    if(phases.length>1)view.append(field('Speelavond / fase',selectPhase));selectPhase.onchange=showDraw;view.append(drawHost);showDraw();
   }else view.append(node('p','Het knock-outschema verschijnt nadat de groepsfase is afgerond.','careerBracketNote53'));
   const standings=active?a.standings:arch?.standings;if(standings){const rows=Object.entries(standings).sort((x,y)=>y[1]-x[1]||(all.find(p=>p.id===x[0])?.rank||999)-(all.find(p=>p.id===y[0])?.rank||999)),tbl=node('div',null,'careerTable53');rows.forEach(([id,n],i)=>{const line=node('div',null,'careerStandRow53'+(id==='P'?' isMine53':''));line.append(node('span',i+1),node('strong',names[id]||id),node('b',n+' pt'));tbl.append(line);});view.append(card('Premier League · top 4 naar play-offs',tbl));}
  }
  picker.onchange=show;body.append(choice);show();
 }



 function rulesDialog61(e){const dlg=node('dialog',null,'qualityDialog rulesDialog61'),r=custom61(s)[e.id]||{},scope=select([['all','Alle rondes'],['early','Vroege rondes'],['quarter','Kwartfinale'],['semi','Halve finale'],['final','Finale'],...(e.id==='grand'?[['groups','Groepsfase'],['knockout','Knockout']]:[]),...(e.id==='pl'?[['night','Speelavonden'],['playoffs','Play-offs']]:[])],'all'),start=input('number',501,{min:2,max:1001}),fmt=select([['first','First to'],['best','Best of']],'first'),legs=input('number',3,{min:1,max:41}),sets=input('number',1,{min:1,max:17}),setFmt=select([['first','First to'],['best','Best of']],'first'),out=select([['double','Double Out'],['master','Master Out'],['straight','Straight Out']],'double'),di=input('checkbox',''),size=select([8,16,32,64,128].map(x=>[String(x),String(x)]),String(eventSize61(s,e))),error=node('p',''),preview=node('p','');const fixed=['pl','grand','worldcup','qschool','development','international','pcfinal','eurofinal'].includes(e.id);size.disabled=fixed;
 function update(){const l=Number(legs.value);preview.textContent=start.value+' · '+(fmt.value==='first'?'First to ':'Best of ')+l+(Number(sets.value)>1?' · '+(setFmt.value==='best'?'Best of ':'First to ')+sets.value+' sets':'')+' · '+out.options?.[out.selectedIndex]?.textContent;}
 function loadRule(){const v=r[scope.value]||r.all||{start:s.profile.start,legs:Math.min(6,e.id==='qschool'?5:6),sets:1,out:'double',doubleIn:e.id==='grandprix'};start.value=String(v.start);fmt.value=v.format||'first';legs.value=String(v.count||v.legs);setFmt.value=v.setFormat||'first';sets.value=String(v.setCount||v.sets);out.value=v.out;di.checked=v.doubleIn;update();}
 scope.onchange=loadRule;for(const c of [start,fmt,legs,setFmt,sets,out])c.oninput=update;loadRule();dlg.append(node('small','CUSTOM TOURNAMENT RULES'),node('h2',e.name),node('p','Persoonlijke regels voor dit toernooi. Oorspronkelijke kwalificatie en prijzen blijven gelden. Speciale groeps- en teamformaten behouden hun deelnemersaantal.'),field('Toepassen op',scope),field('Startscore',start),field('Formaat',fmt),field('Aantal legs (Best of moet oneven zijn)',legs),field('Setformaat',setFmt),field('Aantal sets',sets),field('Finishregel',out),field('Double In',di),field('Deelnemers',size),preview,error,button('Opslaan',()=>{try{const l=Number(legs.value);if(!Number.isInteger(l)||l<1||fmt.value==='best'&&l%2===0)throw Error('Kies een geldig aantal legs.');const v=JSON.parse(JSON.stringify(s));const rule=normalizedRules63({start:Number(start.value),format:fmt.value,count:l,setFormat:setFmt.value,setCount:Number(sets.value),out:out.value,doubleIn:di.checked,size:Number(size.value)});if(!playable62(rule.start,rule.doubleIn?'double':'straight',rule.out))throw Error('Startscore past niet bij deze regels.');setRules61(v,e,scope.value,rule);if(save(v)){dlg.close();notice='Spelregels opgeslagen.';render();}}catch(e){error.textContent=e.message;}},'primary'),button('Originele regels herstellen',()=>{const v=JSON.parse(JSON.stringify(s));delete custom61(v)[e.id];if(save(v)){dlg.close();render();}}),button('Sluiten',()=>dlg.close()));dlg.addEventListener('close',()=>dlg.remove());document.body.append(dlg);dlg.showModal();}
 function socialView61(){const all=ranking(s),map=new Map(all.map(p=>[p.id,p])),posts=social61(s,all),wrap=node('section',null,'dartSocial61');wrap.append(node('div','DARTSOCIAL / TOUR LIVE','socialKicker61'),node('h2','De dartwereld praat.'),node('p','Fictieve berichten gebaseerd op geregistreerde uitslagen in jouw save.','muted'));const responses=careerData60(s).replies61||{};
 function identity(id,name,rank){const p=map.get(id),row=node('div',null,'socialIdentity61'),avatar=node('div',(name||p?.name||'?').slice(0,2).toUpperCase(),'socialAvatar61'),text=node('div',null,'socialPerson61');if(p){text.append(button(p.name,()=>{selectedPlayer60=id;setTab('player60');},'socialName61'),node('small','Wereldranking #'+p.rank+' · '+p.country));if(id!=='P'){const h=headToHead61(s,id);text.append(node('small',h.played+' gespeeld · '+h.wins+' gewonnen · '+h.losses+' verloren'+(h.played>=3?' · RIVAAL':''),'socialH2H61'));}}else text.append(node('strong',name||'Voormalige speler'),node('small',rank?'Wereldranking #'+rank:'Historische speler'));row.append(avatar,text);return row;}
 if(!posts.length)wrap.append(node('p','Nog geen kampioenen. Speel een toernooi of gebruik Fast-forward.'));
 for(const post of posts){const article=node('article',null,'socialPost61');article.append(identity(post.author,post.name,post.rank),node('p','S'+post.season+' · '+post.event+(post.simulated?' · AI-simulatie':''),'socialMeta61'),node('p',post.text,'socialHeadline61'));for(const reply of post.responses){const r=node('div',null,'socialReply61');r.append(identity(reply.id),node('p',reply.text));article.append(r);}for(const reply of responses[post.key]||[]){const r=node('div',null,'socialReply61');r.append(identity('P'),node('p',reply));article.append(r);}const artwork=node('div',null,'phonePostArt63');artwork.append(node('small','TOUR / S'+post.season),node('strong','🏆'),node('b',post.event),node('span',post.name));article.insertBefore(artwork,article.children[2]||null);const likes=careerData60(s).likes63||{},actions=node('div',null,'actions phonePostActions63');const liked=!!likes[post.key];actions.append(button(liked?'♥ Geliket':'♡ Like',()=>action(()=>{const v=JSON.parse(JSON.stringify(s)),x=careerData60(v);x.likes63=x.likes63||{};if(x.likes63[post.key])delete x.likes63[post.key];else x.likes63[post.key]=true;save(v);}),liked?'liked63':'socialReplyBtn61'));const replies=node('details',null,'phoneReplies63');replies.append(node('summary','Reageren'));for(const answer of ['Gefeliciteerd!','Tot het volgende toernooi!','Sterk gespeeld.'])replies.append(button(answer,()=>action(()=>{const v=JSON.parse(JSON.stringify(s)),x=careerData60(v);x.replies61=x.replies61||{};x.replies61[post.key]=[...(x.replies61[post.key]||[]),answer].slice(-3);save(v);}), 'socialReplyBtn61'));actions.append(replies);article.append(actions);wrap.append(article);}
 const retirement=(s.extra51?.retirements||[]).slice(-5).reverse();if(retirement.length){const news=node('div',null,'socialPost61');news.append(node('h3','Tour nieuws'),...retirement.map(r=>node('p','S'+r.season+' · '+r.name+' stopt met darten.')));wrap.append(news);}return wrap;}

 function dvInfo60(){const p=playerInfo60(s,'P'),metrics=node('div',null,'careerMetrics50');metrics.append(tile('WERELDRANKING','#'+playerRank(s)),tile('TOUR CARD',hasCard64(s)?'Actief':'Geen'),tile('GEMETEN AVG',p.avg===null?'—':p.avg.toFixed(2)),tile('TITELS',s.trophies.length));body.append(metrics,card('Career Intelligence',[node('p','Hoogste geregistreerde finish: '+p.finish),node('p','Vorm: '+(p.form||'Nog geen wedstrijden')),node('p','Tour Card geldig t/m seizoen '+s.cardUntil),node('p','Rankinggeld: '+cash(s.earnings[0]+s.earnings[1])),button('Volledig spelersprofiel',()=>{selectedPlayer60='P';setTab('player60');})]),card('Volgende doelen',objective60(s,playerRank(s)).map(o=>node('p',(o.done?'✓ ':'○ ')+o.name+' · '+o.value))));if(s.active)body.append(card('Actieve wedstrijd',[node('p',fixture(s).event+' · '+fixture(s).round),node('p','Tegenstander '+fixture(s).opponent+' · #'+fixture(s).rank),button('Bekijk bracket',()=>setTab('bracket'))]));}
 function player60(){const p=ranking(s).find(x=>x.id===selectedPlayer60)||ranking(s).find(x=>x.id==='P'),v=playerInfo60(s,p.id);body.append(card(p.name,[node('p',p.country+' · wereldranking #'+p.rank),node('p','Rankinggeld '+cash(p.money)),node('p',p.id==='P'?'Jouw carrière':'Speelstijl: '+traits61(p)),node('p',p.id==='P'?'':'Head-to-head: '+headToHead61(s,p.id).played+' gespeeld · '+headToHead61(s,p.id).wins+' gewonnen · '+headToHead61(s,p.id).losses+' verloren'),node('p','Geregistreerde duels '+v.matches+' · '+v.wins+'W / '+(v.matches-v.wins)+'L'),node('p','Geregistreerde titels '+v.titles+' · laatste 5 '+(v.form||'—')),node('p',p.id==='P'?'Gemeten AVG '+(v.avg?.toFixed(2)||'—'):'Doel-AVG '+avg52(p,s.profile.min,s.profile.max,rankAverage(p.rank,s.profile.min,s.profile.max))),button('Terug naar ranking',()=>setTab('rankings'))]),card('Onderlinge duels',v.rival.length?v.rival.map(m=>node('p','S'+m.season+' · '+(EVENTS.find(e=>e.id===m.event)?.name||m.event)+' · '+(m.w==='P'?'Winst':'Verlies')+' · '+(m.score||'Geen score opgeslagen'))):node('p','Geen onderlinge duels opgeslagen.')));}
 function eventInfo60(e){const dlg=node('dialog',null,'qualityDialog');dlg.append(node('h2',e.name),node('p',e.month+' · '+e.field+' spelers · '+e.type),node('h3','Prijzengeld per resultaat'));for(const [i,n] of e.prizes.entries())dlg.append(node('p',(i===0?'Winnaar':i===1?'Finalist':i===2?'Halve finale':'Laatste '+2**i)+' · '+cash(n)+(i<=Math.log2(e.field)?' · indicatieve ranking #'+projection60(ranking(s),['qschool','development','exhibition','pl','worldcup','international'].includes(e.id)?0:n):'')));dlg.append(node('p','Projectie houdt overige rankingbedragen gelijk; geen garantie.'),node('h3','Verwachte deelnemers'),node('p','Dit is een indicatie vooraf; de echte loting verschijnt na deelname.'));const list=node('div',null,'entryList60');const all=ranking(s);const ids=e.id==='pl'?(s.plSelection||[]):entrants64(s,{...e,field:eventSize61(s,e)},qualifies(s,e.id)).filter(p=>p.id!=='P').map(p=>p.id);for(const id of ids){const p=all.find(p=>p.id===id);if(p)list.append(node('p','#'+p.rank+' · '+p.name));}if(e.id!=='pl')list.append(node('p',qualifies(s,e.id)?'Jij · gekwalificeerd':'Jij · niet gekwalificeerd'));if(FEED64[e.id])dlg.append(node('h3','Kwalificatie voor'),...FEED64[e.id].map(id=>{const target=EVENTS.find(q=>q.id===id);return node('p',target.name+' · '+target.month);}));dlg.append(list,button('Sluiten',()=>dlg.close(),'primary'));dlg.addEventListener('close',()=>dlg.remove());document.body.append(dlg);dlg.showModal();}
 function inbox60(){const x=careerData60(s);body.append(card('Career Inbox',x.inbox.length?x.inbox.map(m=>node('p','S'+m.season+' · '+m.title+' — '+m.detail)):node('p','Nog geen berichten.')));if(s.extra51?.press&&!s.extra51.press.answer)body.append(card('Persconferentie',[button('Bekijk persconferentie',()=>setTab('tour'))]));}
 function universe60(){const x=careerData60(s),free=Array.from({length:5},(_,i)=>i+1).filter(i=>i!==slot&&!loadSave(i)),choice=select(free.map(i=>[String(i),'Save '+i]),String(free[0]||'')),make=from=>action(()=>{const n=Number(choice.value);if(!free.includes(n)||loadSave(n))throw Error('Geen lege save beschikbaar.');if(currentMatch()&&!currentMatch().done)throw Error('Rond eerst je huidige wedstrijd af.');const v=branch60(s,Date.now().toString(36),from);localStorage.setItem(n===1?careerKey:careerKey+'-'+n,JSON.stringify(v));notice='Alternatieve carrière opgeslagen in save '+n;});const living=input('checkbox','');living.checked=x.living;living.onchange=()=>action(()=>{const v=snapshot60(s);v.extra60.checkpoints=x.checkpoints;careerData60(v).living=living.checked;save(v);});body.append(card('Living Darts Universe',[node('p','Laat overgeslagen reguliere toernooien aan het einde van het seizoen door AI-spelers afwerken. Dit beïnvloedt hun ranking, niet jouw winst/verlies.'),field('Simuleer overgeslagen toernooien',living),...x.world.slice(0,12).map(m=>node('p','S'+m.season+' · '+m.event+' · '+m.champion))]),card('Career Multiverse',[node('p','Kopieer naar een lege save. Je oude carrière blijft bestaan.'),field('Lege save',choice),button('Kopieer huidige tijdlijn',()=>make(false)),button('Opnieuw vanaf laatste wedstrijd/checkpoint',()=>make(true))]));const check=EVENTS.map(e=>{const c=input('checkbox','');c.checked=!x.calendar||x.calendar.includes(e.id);return [e,c];});body.append(card('Custom Tour',[node('p','Kies welke bestaande toernooien zichtbaar zijn op jouw kalender. Regels blijven gelijk.'),...check.map(([e,c])=>field(e.name,c)),button('Kalender opslaan',()=>action(()=>{if(s.active)throw Error('Rond eerst je toernooi af.');const v=JSON.parse(JSON.stringify(s));saveCalendar60(v,check.filter(z=>z[1].checked).map(z=>z[0].id),EVENTS.map(e=>e.id));save(v);notice='Kalender opgeslagen.';}),'primary')]));if(!x.retired)body.append(card('Career Retirement',[node('p','Sluit deze save af. De statistieken blijven beschikbaar.'),button('Carrière beëindigen',()=>{if(!s.active&&confirm('Carrière definitief afsluiten?'))action(()=>{const v=JSON.parse(JSON.stringify(s));careerData60(v).retired=true;save(v);tab='history';});})]));}
 function review60(){const x=careerData60(s);body.append(card('Season Review',x.review.length?x.review.map(r=>node('p','S'+r.season+' · #'+r.rank+' · '+r.titles+' titels · '+r.objectives.filter(o=>o.done).length+'/'+r.objectives.length+' doelen · '+r.simulated+' AI-toernooien')):node('p','Rond eerst een seizoen af.')));body.append(card('Career Passport',s.trophies.length?s.trophies.map(t=>node('p','🏆 '+t.name+' · S'+t.season)):node('p','Nog geen titels.')));const world=x.world||[];body.append(card('Toernooiarchief · AI-resultaten',world.length?world.map(t=>{const d=node('details');d.append(node('summary','S'+t.season+' · '+t.event+' · '+t.champion));for(const m of t.matches||[])d.append(node('p',(m.aName||m.a)+' vs '+(m.bName||m.b)+' · winnaar '+(m.wName||m.w)));return d;}):node('p','Nog geen gesimuleerde toernooien.')));}
 function victory60(){const h=s.history[0];const cup=node('div','🏆');cup.style.cssText='font-size:64px;text-align:center';body.append(cup);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)cup.animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0)'}],{duration:500});
 body.append(card('🏆 KAMPIOEN',[node('h2',h?.event||'Titel'),node('p',s.profile.name+' · seizoen '+s.season),node('p',cash(h?.prize||0)+' prijzengeld'),button('Bekijk winnende bracket',()=>setTab('bracket'),'primary'),button('Naar overzicht',()=>setTab('dashboard'))]));}

 function extras(){body.append(card('Losse spelmodi',[node('p','Deze modi zijn geen onderdeel van je Road to Glory-save.'),...['Knockout Survival','Ghost Mode','Eigen toernooi','Bot League'].map((name,i)=>button(name,()=>bridge.extra(['survival','ghost','tournament','botleague'][i])))]),card('Technische controle',[button('Test de carrièreregels',()=>{const tests=[...selfTest(),...selfTest51(),...tests52(),...integrationTests53(),...fullTests60(),...fullTests61()],passed=tests.filter(x=>x.pass).length;notice=passed+'/'+tests.length+' carrièreregels geslaagd.';render();})]));}

 function qualificationTab64(){for(const [id,title] of [['pcfinal','Players Championship Order of Merit'],['eurofinal','European Tour Order of Merit']]){const q=qualification64(s,id),table=node('div',null,'careerTable53');const header=node('div',null,'careerStandRow53 careerGroupHead53');header.append(node('b','#'),node('b','Speler'),node('b','Geld'));table.append(header);const show=q.rows.filter(p=>p.tourRank<=q.count||p.id==='P');for(const p of show){const row=node('div',null,'careerStandRow53'+(p.id==='P'?' isMine53':''));row.append(node('span',p.tourRank),node('strong',p.name+(p.tourRank<=q.count&&p.tourMoney>0?' ✓':'')),node('b',cash(p.tourMoney)));table.append(row);}const detail=node('details');detail.append(node('summary','Bekijk kwalificatieranglijst'),table);const status=q.left.length?'Nog te spelen: '+q.left.map(id=>EVENTS.find(e=>e.id===id).name).join(', '):q.eligible?'Gekwalificeerd':'Niet gekwalificeerd';body.append(card(title,[node('p',status),node('p','Jij #'+q.rank+' · top '+q.count+' · '+cash(q.money)+' · grens '+cash(q.cutoff)),detail]));}body.append(card('Andere routes',[node('p','World Matchplay / Grand Prix: top 16 wereldranking plus top 16 resterende ProTour-spelers (vereenvoudigde spelregels).'),node('p','Q-School: alleen zonder Tour Card. Top 64 behoudt de kaart.')]));}
 function rankingForm63(){const all=ranking(s),form=form52(s,all),table=node('div',null,'dv52-feed');form.forEach((r,i)=>table.append(node('p',(i+1)+'. '+r.name+' · '+r.wins+'/'+r.played+' winst · '+r.run.slice().reverse().join(' ')+(r.played<10?' · minder dan 10 duels':''),r.id==='P'?'careerOwn50':'')));body.append(card('Vormranglijst · laatste 10 duels',form.length?table:node('p','Nog geen vormgegevens.')));}
 function milestones63(){body.append(card('Career Milestones',[['Eerste zege',s.wins>=1],['Tour Card',hasCard64(s)],['Eerste titel',s.trophies.length>=1],['Top 64',playerRank(s)<=64],['Top 16',playerRank(s)<=16],['Wereldkampioen',s.trophies.some(t=>t.name==='World Championship')],['50 carrièrezeges',s.wins>=50]].map(([n,ok])=>node('p',(ok?'✓ ':'○ ')+n,ok?'dv52-complete':'muted'))));}
 let phoneScroll63={};function renderPhone63(){const phone=node('section',null,'careerPhone63'),top=node('div',null,'phoneStatus63'),screen=node('div',null,'phoneScreen63'),bottom=node('nav',null,'phoneNav63');top.append(node('span','DV • TOUR'),node('span','●●●  ▰'));const label=tab==='insights'?'DartSocial':tab==='inbox60'?'Berichten':tab==='phoneResults63'?'Uitslagen':tab==='phoneCalendar63'?'Planning':'Pers';phone.append(top,node('h2',label,'phoneTitle63'),screen,bottom);screen.setAttribute('tabindex','0');screen.setAttribute('aria-label',label+' scrollbare inhoud');for(const [id,name,icon] of [['insights','Feed','⌂'],['inbox60','Inbox','✉'],['phoneResults63','Tour','▤'],['phoneCalendar63','Agenda','▦'],['phonePress63','Pers','◇']]){const b=button('',()=>setTab(id),id===tab?'selected':'');b.append(node('strong',icon),node('small',name));b.setAttribute('aria-pressed',String(id===tab));bottom.append(b);}if(tab==='insights'){
  const apps=node('div',null,'actions');
  for(const [name,dest] of [['Management & bank','tourHub'],['Statistieken','dv60'],['Sponsors','tour'],['Agenda','calendar']])apps.append(button(name,()=>setTab(dest)));
  screen.append(apps);
  for(const news of (s.upsets||[]).slice(0,3))screen.append(card('DartNews · S'+news.season,[node('p',news.text)]));
  screen.append(socialView61());
 }
 else if(tab==='inbox60'){const items=careerData60(s).inbox||[];screen.append(node('p','Berichten uit jouw fictieve carrière.','muted'));if(!items.length)screen.append(node('p','Je inbox is leeg.'));for(const m of items)screen.append(card(m.title,[node('small','SEIZOEN '+m.season),node('p',m.detail)]));}
 else if(tab==='phoneResults63'){const x=data52(s),names=new Map(ranking(s).map(p=>[p.id,p.name]));screen.append(node('p','Geregistreerde uitslagen · jouw save','muted'));for(const m of x.matches.slice(0,60))screen.append(card(EVENTS.find(e=>e.id===m.event)?.name||'Tour',[node('p',(m.aName||names.get(m.a)||'Voormalige speler')+' — '+(m.bName||names.get(m.b)||'Voormalige speler')),node('p','Winnaar: '+(m.w===m.a?(m.aName||names.get(m.a)):(m.bName||names.get(m.b)))+(m.score?' · '+m.score:'')),node('small','SEIZOEN '+m.season)]));if(!x.matches.length)screen.append(node('p','Nog geen uitslagen.'));}
 else if(tab==='phoneCalendar63'){screen.append(node('p','Volgende toernooien','muted'));for(const e of EVENTS.filter(e=>scheduled(s,e)&&tourDates[e.id]>=careerDay(s)&&!s.completed.includes(e.id)))screen.append(card(e.name,[node('small',e.month.toUpperCase()),node('p',qualifies(s,e.id)?'Beschikbaar':'Bekijk kwalificatie'),button('Bekijk speeldag',()=>goToEvent(e))]));}
 else{const press=ensure51(s).press;screen.append(card('Persconferentie',[node('p',press?.answer?'Je laatste antwoord is opgeslagen.':press?'Er staat een persmoment klaar.':'Nog geen persmoment.'),button('Open sponsors & pers',()=>setTab('tour'))]));}
 body.append(phone);screen.scrollTop=phoneScroll63[tab]||0;const key=tab;screen.addEventListener('scroll',()=>{phoneScroll63[key]=screen.scrollTop;},{passive:true});}
 function seasonRules63(){const cfg=careerData60(s).seasonRules63||{},start=input('number',cfg.start||s.profile.start,{min:2,max:1001}),fmt=select([['first','First to'],['best','Best of']],cfg.format||'first'),legs=input('number',cfg.count||cfg.legs||5,{min:1,max:41}),sf=select([['first','First to'],['best','Best of']],cfg.setFormat||'first'),sets=input('number',cfg.setCount||cfg.sets||1,{min:1,max:17}),out=select([['double','Double Out'],['master','Master Out'],['straight','Straight Out']],cfg.out||'double'),di=input('checkbox','');di.checked=!!cfg.doubleIn;const saveBtn=button('Opslaan voor hele tour',()=>action(()=>{if(s.active||careerData60(s).retired)throw Error('Pas regels tussen toernooien aan.');const rule=normalizedRules63({start:Number(start.value),format:fmt.value,count:Number(legs.value),setFormat:sf.value,setCount:Number(sets.value),out:out.value,doubleIn:di.checked});if(!playable62(rule.start,rule.doubleIn?'double':'straight',rule.out))throw Error('Startscore past niet bij de spelregels.');const v=JSON.parse(JSON.stringify(s));careerData60(v).seasonRules63=rule;if(save(v))notice='Tourregels opgeslagen. Specifieke toernooiregels hebben voorrang.';}),'primary');saveBtn.disabled=!!s.active||!!careerData60(s).retired;body.append(card('Wedstrijdregels · hele tour',[node('p','Geldt voor toekomstige toernooien in deze save. Specifieke rondes hebben voorrang; groepswedstrijden blijven legs.'),field('Startscore',start),field('Legformaat',fmt),field('Aantal legs',legs),field('Setformaat',sf),field('Aantal sets',sets),field('Finishregel',out),field('Double In',di),saveBtn,button('Standaard tourregels herstellen',()=>action(()=>{if(s.active)throw Error('Rond je toernooi eerst af.');const v=JSON.parse(JSON.stringify(s));delete careerData60(v).seasonRules63;save(v);})),button('Per toernooi instellen',()=>setTab('calendar'))]));}
 function render(){
  status.textContent=notice;headerTitle.textContent='Carrière';dv60.hidden=!!bridge.easyMode?.();headerSub.textContent=s?s.profile.name+' · '+(Number(careerData60(s).era||2026)+s.season-1)+' · Seizoen '+s.season+' · '+s.profile.country:'Maak jouw eigen dartlegende';
  slots.replaceChildren();const choice=select(Array.from({length:5},(_,i)=>{const n=i+1,v=loadSave(n);return [String(n),'Save '+n+' · '+(v?v.profile.name:'Leeg')];}),String(slot));choice.setAttribute('aria-label','Carrière save');slots.append(node('small','CARRIÈRE SAVE'),choice);
  choice.onchange=()=>{const i=Number(choice.value);if(i===slot)return;if(s?.active&&currentMatch()&&!currentMatch().done){notice='Rond je huidige wedstrijd af voordat je van save wisselt.';render();return;}if(s?.active&&currentMatch()?.done&&!isClaimed(currentMatch())){notice='Bevestig eerst de uitslag.';render();return;}slot=i;try{localStorage.setItem(slotKey,String(i));}catch{}s=loadSave(i);tab='dashboard';notice='';render();};
  tabs.replaceChildren();body.replaceChildren();root.dataset.page53=tab;
  if(!s){tabs.hidden=true;createForm();return;}tabs.hidden=false;ensure51(s);data52(s);careerData60(s);

  const pendingInvite=EVENTS.find(e=>s.invites?.[e.id]==='pending');
  if(pendingInvite)showInvite(pendingInvite);
  if(tab==='extras')tab='dashboard';const groups=[['dashboard','Overzicht','⌂',[['dashboard','Overzicht'],['insights','DartSocial']]],['profile','Speler','◎',[['profile','Profiel'],['training82','Training'],['shop','Uitrusting'],['tour','Sponsors'],['tourHub','Management'],['milestones63','Mijlpalen']]],['calendar','Seizoen','▦',[['calendar','Kalender'],['bracket','Toernooischema'],['history','Historie'],['qualification64','Kwalificatie'],['seasonRules63','Regels'],['review60','Seizoen']]],['rankings','Ranglijst','◇',[['rankings','Ranglijst'],['rankingForm63','Vorm'],['player60','Speler'],['worldMap','Wereldtour'],['editor52','Editor'],['universe60','Saves'],['dv60','Carrièreanalyse']]]];const group=groups.find(g=>g[3].some(x=>x[0]===tab))||groups[0];root.dataset.group63=group[0];for(const [id,title,icon] of groups){const b=button('',()=>setTab(id),'careerNav53 careerNav63'+(group[0]===id?' selected':''));b.append(node('span',icon),node('strong',title));b.setAttribute('aria-current',group[0]===id?'page':'false');tabs.append(b);}if(tab==='insights'){renderPhone63();return;}const sub=node('nav',null,'careerSub63');const extra=node('details',null,'careerExtra15'),extraLinks=node('div',null,'careerSub63');
  extra.append(node('summary','Meer carrièreopties'),extraLinks);const core=new Set(['dashboard','insights','profile','training82','calendar','bracket','history','rankings']);
  for(const [id,name] of group[3]){if(id==='victory60'&&tab!==id||id==='player60'&&tab!==id)continue;const b=button(name,()=>setTab(id),tab===id?'selected':'');b.setAttribute('aria-pressed',String(tab===id));if(bridge.easyMode?.()&&!core.has(id)&&tab!==id)extraLinks.append(b);else sub.append(b);}
  if(sub.children.length>1||extraLinks.children.length)body.append(sub);if(extraLinks.children.length){extra.open=bridge.easyMode?.()&&!core.has(tab);body.append(extra);}
  ({training82,dashboard,tourHub,worldMap,calendar,bracket:bracketTab53,rankings,shop,profile,history:historyTab,tour:tour51,editor:editor52,editor52,dv60:dvInfo60,player60,universe60,review60,victory60,rankingForm63:rankingForm63,qualification64:qualificationTab64,milestones63:milestones63,seasonRules63:seasonRules63}[tab]||dashboard)();

 }
 return {open,attach,capture,finish64,isClaimed,refresh:()=>{if(!root.hidden)render();},pending:()=>pending};
}

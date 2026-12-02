import {currentDraw53,columns53,phase53,phaseLabel53} from './bracket53.js';
import {data52,form52,season52,offers52,predict52,avg52,tests52} from './career52.js';

import {COUNTRIES,EVENTS,SHOP,createCareer,ranking,playerRank,rankAverage,qualifies,selectPremier,beginEvent,fixture,recordResult,newSeason,buy,countryPartner,selfTest,ensure51,SPONSORS51,signSponsor51,answerPress51,validateSave51,selfTest51,integrationTests53} from './career-engine.js';
const KEY='dartvibesnl-career50-v1',SLOTKEY='dartvibesnl-career51-slot',cash=n=>'£'+Math.round(n).toLocaleString('en-GB');
const node=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=String(text);if(cls)e.className=cls;return e;};
const button=(text,action,cls='')=>{let b=node('button',text,cls);b.type='button';b.onclick=action;return b;};
const field=(label,control)=>{const l=node('label',label);l.append(control);return l;};
const input=(type,value,attrs={})=>{const e=node('input');e.type=type;e.value=value??'';for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
const select=(values,value)=>{const e=node('select');for(const v of values){const [id,label]=Array.isArray(v)?v:[v,v];e.add(new Option(label,id));}e.value=value;return e;};
const tile=(name,val)=>{const d=node('div',null,'careerMetric50');d.append(node('small',name),node('strong',val));return d;};
function load(slot=1){try{const s=JSON.parse(localStorage.getItem(slot===1?KEY:KEY+'-'+slot)||'null');return s?.version===50&&s.profile&&Array.isArray(s.field)&&s.field.length===200&&Array.isArray(s.claimed)?s:null;}catch{return null;}}
function validInt(input,min,max){const raw=input.value.trim(),n=Number(raw);if(!/^\d+$/.test(raw)||!Number.isInteger(n)||n<min||n>max)throw Error('Kies een heel getal van '+min+' t/m '+max+'.');return n;}
export function createCareerUI(bridge){
 let slot=1;try{slot=Math.max(1,Math.min(5,Number(localStorage.getItem(SLOTKEY))||1));}catch{}let s=load(slot),tab='dashboard',notice='',pending=null,rankFilter='',saving=false;
 const root=node('section',null,'career50 studioSection career53');root.id='career50';root.hidden=true;
 const status=node('p','', 'careerNotice50');status.setAttribute('role','status');
 const body=node('div',null,'careerBody50');
 const heading=node('header',null,'careerHero50 careerHeader53');const headerCopy=node('div',null,'careerHeaderCopy53'),headerTitle=node('h2','Road to Glory'),headerSub=node('p','Jouw dartcarrière');headerCopy.append(node('small','DARTVIBES / CAREER'),headerTitle,headerSub);const slots=node('div',null,'careerSave53');heading.append(headerCopy,slots);const tabs=node('nav',null,'careerMenu53');tabs.setAttribute('aria-label','Carrièrenavigatie');const content=node('div',null,'careerContent53'),layout=node('div',null,'careerLayout53');content.append(status,body);layout.append(tabs,content);root.append(heading,layout);bridge.mount(root);
 function save(next){try{localStorage.setItem(slot===1?KEY:KEY+'-'+slot,JSON.stringify(next));s=next;return true;}catch{notice='Opslaan mislukt. Maak ruimte vrij in je browser.';return false;}}
 function action(fn){try{notice='';fn();}catch(e){notice=e?.message||'Er ging iets mis.';}render();}
 function setTab(t){tab=t;render();}
 function open(t='dashboard'){tab=t;bridge.show(root);render();}
 function createForm(){
  const name=input('text',bridge.nickname()||'',{maxlength:24,placeholder:'Jouw dartnaam'}),country=select(COUNTRIES,'Nederland'),min=input('number',40,{min:20,max:110}),max=input('number',47,{min:20,max:110}),start=input('number',501,{min:2,max:1001});
  const path=select([['pro','Professionele route · Q-School'],['youth','Jeugdroute · Development Tour']],'pro');const form=node('div',null,'careerPanel50');form.append(node('h3','Maak jouw speler'),node('p','Kies je eigen niveau. Ranking #1 gebruikt het hoogste gekozen botgemiddelde, #100 en lager het laagste. Dit zijn doelgemiddelden, geen gegarandeerde scores.'),field('Dartnaam',name),field('Nationaliteit',country),field('Carrièrepad',path),field('Laagste botgemiddelde',min),field('Hoogste botgemiddelde',max),field('Startscore voor alle wedstrijden',start),button('Start mijn carrière',()=>action(()=>{const lo=validInt(min,20,110),hi=validInt(max,lo,110),n=validInt(start,2,1001);const v=createCareer({name:name.value,country:country.value,min:lo,max:hi,start:n});v.profile.youth=path.value==='youth';v.saveId51='S'+slot+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);v.plSelection=selectPremier(v);if(save(v))notice='Welkom op de tour! Begin met Q-School of een open toernooi.';}),'primary'));
  body.append(form,node('p','Fictieve spelers en vereenvoudigde, op professionele toernooien geïnspireerde formats. Prijzengeld, aankopen en trofeeën zijn uitsluitend virtueel. Geen echt geld, accounts of abonnement nodig.','muted'));
 }
 function card(title,content){const d=node('div',null,'careerPanel50');d.append(node('h3',title));if(Array.isArray(content))d.append(...content);else if(content)d.append(content);return d;}
 function currentMatch(){if(!s?.active)return null;return bridge.find(s.active.matchId,fixture(s)?.key);}
 function dashboard(){
 const rank=playerRank(s),total=s.wins+s.losses,metrics=node('div',null,'careerMetrics50');metrics.append(tile('WERELDRANKING','#'+rank),tile('SEIZOEN',s.season),tile('TITELS',s.trophies.length),tile('WINRATE',total?Math.round(s.wins/total*100)+'%':'—'));
 const top=node('div',null,'careerDashTop53'),profile=node('div',null,'careerPlayer53'),copy=node('div',null,'careerPlayerCopy53');copy.append(node('small','JOUW SPELER'),node('h2',s.profile.name),node('p',s.profile.country+' · '+(s.cardUntil>=s.season?'Tour Card actief':'Nog geen Tour Card')),node('p','Rankinggeld '+cash(s.earnings[0]+s.earnings[1])+' · '+s.wins+'W / '+s.losses+'L'));profile.append(copy,shirtPreview());top.append(profile);body.append(top,metrics);
 if(s.active){renderFixture();body.append(card('Toernooibracket',[node('p','Volg de volledige loting, ronde voor ronde.'),button('Open bracket →',()=>setTab('bracket'),'primary')]));}
 else{const panel=card('Volgende stap',[node('p',s.cardUntil>=s.season?'Kies een evenement in je kalender.':'Verdien je Tour Card via Q-School of speel een open evenement.'),button('Bekijk kalender →',()=>setTab('calendar'),'primary')]);body.append(panel);if(s.bracketHistory53?.length)body.append(card('Laatste toernooi',[node('p',s.bracketHistory53[0].title+' · seizoen '+s.bracketHistory53[0].season),button('Bekijk afgeronde bracket',()=>setTab('bracket'))]));}
 const links=node('div',null,'careerQuick53');for(const [title,desc,id] of [['Wereldranking','Order of Merit','rankings'],['Tour Live','Vorm & uitslagen','insights'],['Prijzenkast','Titels & archief','history'],['Speler','Shirt & profiel','profile']]){const b=button('',()=>setTab(id),'careerQuickTile53');b.append(node('strong',title),node('small',desc),node('span','→'));links.append(b);}body.append(links);
 }
 function renderFixture(){
  const a=s.active,f=fixture(s);if(!f)return;
  const match=currentMatch(),panel=card(f.event,[node('p','SEIZOEN '+s.season+' · '+(f.night?'Speelavond '+f.night+(a.stage==='playoffs'?' · Play-offs':'')+' · ':'')+f.round),node('p',f.format.label+' · '+f.start+' · '+(f.format.doubleIn?'Double In / Double Out':'Double Out'))]);
  const vs=node('div',null,'careerVersus50');vs.append(node('strong',s.profile.name+(f.partner?' & '+f.partner:'')),node('span','VS'),node('strong',f.opponent+(f.opponentPartner?' & '+f.opponentPartner:'')));panel.append(vs,node('p','Tegenstander #'+f.rank+' · doelgemiddelde '+f.avg+(f.opponentCountry?' · '+f.opponentCountry:'')),preview52(f));
  if(match?.done){panel.append(node('p',match.winner===0?'Wedstrijd gewonnen!':'Wedstrijd verloren.'),button('Bevestig uitslag en ga verder',()=>action(()=>capture(match)),'primary'),button('Bekijk uitslag / corrigeer',()=>bridge.review(match)));}
  else if(match)panel.append(button('Hervat wedstrijd',()=>bridge.resume(match),'primary'));
  else panel.append(button(a.matchId?'Hervat fixture (scorebord niet teruggevonden)':'Speel wedstrijd',()=>action(()=>start()),'primary'));
  if(a.results.length){const det=node('details');det.append(node('summary','Gespeelde wedstrijden'));for(const r of a.results.slice().reverse())det.append(node('p',(r.win?'WIN':'LOSS')+' · '+r.opponent+' · '+r.round+(r.avg!==null?' · '+r.avg.toFixed(1)+' AVG':'')));panel.append(det);}
  panel.classList.add('careerFixture53');body.append(panel);
 }
 function start(){
  if(saving||!s?.active)return;
  const f=fixture(s);if(!f)throw Error('Geen wedstrijd beschikbaar.');
  if(currentMatch())throw Error('Hervat je bestaande wedstrijd.');
  saving=true;pending=f;try{const id=bridge.play(f,s.profile);if(!id)throw Error('Scorebord kon niet starten.');const next=JSON.parse(JSON.stringify(s));next.active.matchId=id;if(!save(next))throw Error(notice);notice='';}finally{pending=null;saving=false;}
 }
 function attach(g){if(pending){g.career50={key:pending.key,partnerAuto:pending.partnerAuto,partnerAvg:pending.partnerAvg,event:pending.event,round:pending.round,tiebreak:!!pending.format.tiebreak};g.botProfile30=null;g.botStyle='consistent';g.avg=pending.avg;}}
 function capture(g){
  if(!s?.active||!g?.done||!g.career50||g.career50.key!==fixture(s)?.key)return false;
  const metrics=bridge.metrics(g),next=recordResult(s,g.career50.key,g.winner===0,metrics);
  if(!save(next))throw Error(notice);
  bridge.lock(g);notice=(g.winner===0?'Gewonnen!':'Verloren.')+' Uitslag verwerkt.';tab='bracket';return true;
 }
 function isClaimed(g){return !!g?.career50&&!!s?.claimed?.includes(g.career50.key);}
 function calendar(){
  const next=card('Seizoen '+s.season,[node('p','Kies jouw volgende toernooi. Je speelt zelf; alleen AI-duels worden gesimuleerd.')]);body.append(next);
  if(s.active){renderFixture();body.append(card('Lopend toernooi',[button('Bekijk bracket →',()=>setTab('bracket'),'primary')]));return;}
  for(const e of EVENTS){
   const ready=qualifies(s,e.id),row=node('div',null,'careerEvent50'),description=node('div');description.append(node('small',e.month.toUpperCase()),node('h3',e.name),node('p',e.type==='qualifier'?'Win vier wedstrijden voor een Tour Card · '+s.qAttempts+'/3 pogingen':e.type==='pl'?'16 speelavonden · top 4 naar play-offs':(e.id==='grand'?48:e.field)+' deelnemers · '+(e.prizes[0]?cash(e.prizes[0])+' virtueel voor winnaar':'Geen prijzengeld')));
   if(e.id==='pl'&&!ready&&!s.completed.includes(e.id))description.append(node('p','Deelnemers gekozen aan het begin van het seizoen: top 6 + twee uit plek 7–10.','muted'));
   const controls=node('div',null,'careerEventActions50');
   if(e.id==='worldcup'&&ready){const partner=countryPartner(s),kind=select([['bot','AI-teamgenoot'],['friend','Lokale vriend']],'bot'),name=input('text','',{maxlength:24,placeholder:'Naam teamgenoot'}),pool=ranking(s).filter(p=>p.id!=='P'&&p.country===s.profile.country),pick=select(pool.map(p=>[p.id,p.name+' · #'+p.rank]),partner.id);name.hidden=true;kind.onchange=()=>{name.hidden=kind.value!=='friend';pick.hidden=kind.value==='friend';};controls.append(field('Teamgenoot',kind),pick,name,button('Deelnemen',()=>action(()=>{if(save(beginEvent(s,e.id,{partnerMode:kind.value,partnerName:name.value,partnerId:pick.value})))tab='dashboard';}),'primary'));}
   else if(ready)controls.append(button('Deelnemen',()=>action(()=>{if(save(beginEvent(s,e.id)))tab='dashboard';}),'primary'));
   else controls.append(node('span',qualification52(e),'muted'));
   row.append(description,controls);body.append(row);
  }
  body.append(card('Volgend seizoen',[node('p','Niet-gespeelde evenementen worden afgesloten. Je ranking gebruikt het prijzengeld van de laatste twee seizoenen.'),button('Begin volgend seizoen',()=>{if(confirm('Seizoen '+s.season+' afsluiten en verder naar het volgende?'))action(()=>{if(save(newSeason(s)))tab='dashboard';});})]));
 }
 function rankings(){
  const search=input('search',rankFilter,{placeholder:'Zoek naam of land'}),rows=node('div',null,'careerRanking50');
  function fill(){rows.replaceChildren();let all=ranking(s);if(rankFilter)all=all.filter(p=>(p.name+' '+p.country).toLowerCase().includes(rankFilter.toLowerCase()));const h=node('div',null,'careerRankRow50 careerTableHead50');for(const x of ['#','Speler / land','Rankinggeld','AVG'])h.append(node('b',x));rows.append(h);for(const p of all){const line=node('div',null,'careerRankRow50'+(p.id==='P'?' careerOwn50':''));line.append(node('b',p.rank),node('span',p.name+' · '+p.country),node('span',cash(p.money)),node('span',p.id==='P'?'Jij':avg52(p,s.profile.min,s.profile.max,rankAverage(p.rank,s.profile.min,s.profile.max))));rows.append(line);}}
  search.oninput=()=>{rankFilter=search.value;fill();};fill();body.append(card('Order of Merit · #'+playerRank(s),[node('p','201 spelers · fictief rankinggeld over twee seizoenen'),search,rows]));
 }
 function shop(){
  body.append(card('Career Shop',[node('p','Virtueel saldo: '+cash(s.wallet)),node('p','Alle artikelen zijn cosmetisch. Je echte dartspullen en prestaties worden niet beïnvloed. Geen echt geld en geen aankopen buiten het spel.')]));
  const grid=node('div',null,'careerShop50');for(const item of SHOP){const d=card(item.name,[node('p',cash(item.price)+' virtueel')]),owned=s.inventory.includes(item.id),b=button(owned?'In bezit':'Kopen',()=>action(()=>{if(save(buy(s,item.id)))notice=item.name+' toegevoegd aan je uitrusting.';}));b.disabled=owned||s.wallet<item.price;d.append(b);grid.append(d);}body.append(grid);
 }
 function shirtPreview(){
  const q=s.profile.shirt,preview=node('div',null,'careerShirt50');preview.style.setProperty('--shirt-body',q.body);preview.style.setProperty('--shirt-sleeve',q.sleeve);preview.style.setProperty('--shirt-accent',q.accent);preview.dataset.pattern=q.pattern;preview.append(node('span',q.label||s.profile.name));return preview;
 }
 function profile(){
  const q=s.profile.shirt;const name=input('text',s.profile.name,{maxlength:24}),country=select(COUNTRIES,s.profile.country),min=input('number',s.profile.min,{min:20,max:110}),max=input('number',s.profile.max,{min:20,max:110}),start=input('number',s.profile.start,{min:2,max:1001}),bodyColor=input('color',q.body),sleeve=input('color',q.sleeve),accent=input('color',q.accent),pattern=select([['diagonal','Diagonaal'],['stripe','Strepen'],['plain','Effen']],q.pattern),label=input('text',q.label,{maxlength:16}),preview=shirtPreview();
  const update=()=>{preview.style.setProperty('--shirt-body',bodyColor.value);preview.style.setProperty('--shirt-sleeve',sleeve.value);preview.style.setProperty('--shirt-accent',accent.value);preview.dataset.pattern=pattern.value;preview.firstChild.textContent=label.value||name.value;};
  for(const e of [name,bodyColor,sleeve,accent,pattern,label])e.oninput=update;
  for(const e of [name,country,min,max,start])e.disabled=!!s.active;
  body.append(card('Spelersprofiel',[field('Dartnaam',name),field('Nationaliteit',country),field('Botgemiddelde laag',min),field('Botgemiddelde hoog',max),field('Startscore',start),node('p',s.active?'Profiel en spelregels zijn vastgezet tijdens een actief toernooi.':'Pas je spelregels tussen toernooien aan.','muted')]),card('Ontwerp je eigen dartshirt',[preview,field('Basiskleur',bodyColor),field('Mouwen',sleeve),field('Accent',accent),field('Patroon',pattern),field('Shirtnaam',label),button('Ontwerp en profiel opslaan',()=>action(()=>{const v=JSON.parse(JSON.stringify(s));if(!s.active){if(!name.value.trim())throw Error('Vul een dartnaam in.');const lo=validInt(min,20,110);v.profile={...v.profile,name:name.value.trim().slice(0,24),country:country.value,min:lo,max:validInt(max,lo,110),start:validInt(start,2,1001)};}v.profile.shirt={body:bodyColor.value,sleeve:sleeve.value,accent:accent.value,pattern:pattern.value,label:label.value.trim().slice(0,16)};if(save(v))notice='Opgeslagen.';}),'primary')]));
  body.append(card('Reservekopie',[node('p','Je carrière wordt in deze browser opgeslagen. Gebruik een back-up om hem op een ander apparaat te bewaren.'),button('Download carrière-back-up',()=>{const blob=new Blob([JSON.stringify(s,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='dartvibesnl-career-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}),button('Carrière-back-up importeren',()=>{const f=input('file','',{accept:'.json,application/json'});f.onchange=async()=>{try{if(!f.files?.[0]||f.files[0].size>2000000)throw Error('Kies een JSON-bestand tot 2 MB.');const v=JSON.parse(await f.files[0].text());if(!validateSave51(v))throw Error('Ongeldige carrière-back-up.');if(!confirm('Huidige save vervangen door deze back-up?'))return;v.active&&(v.active.matchId=null);v.saveId51='import-'+Date.now().toString(36);if(save(v)){tab='dashboard';notice='Back-up teruggezet. Een onafgeronde wedstrijd start opnieuw.';}render();}catch(e){notice=e.message;render();}};f.click();}),button('Carrière resetten',()=>{if(confirm('Je volledige carrière wissen? Dit kan niet ongedaan worden gemaakt.')){try{localStorage.removeItem(slot===1?KEY:KEY+'-'+slot);s=null;tab='dashboard';notice='Carrière gewist.';render();}catch{notice='Wissen mislukt.';render();}}})]));
 }
 function tour51(){
 const e=ensure51(s),names=new Map(ranking(s).map(p=>[p.id,p.name])),name=id=>names.get(id)||'—';
 const sponsor=card('Sponsorcontract · uitsluitend virtueel',[node('p',e.sponsor?e.sponsor.name+' · '+e.sponsor.wins+'/'+e.sponsor.goal+' toernooizeges · '+(e.sponsor.paid?'Bonus ontvangen':cash(e.sponsor.bonus)+' bonus'):'Kies één fictieve sponsor per seizoen.')]);if(!e.sponsor||(!s.active&&!e.sponsor.wins&&!e.sponsor.paid))offers52(s,SPONSORS51,playerRank(s)).forEach((v,i)=>sponsor.append(button(v.name+' · '+v.goal+' titels · '+cash(v.bonus),()=>action(()=>save(signSponsor51(s,i))))));sponsor.append(node('p','Aanbiedingen groeien mee met ranking en reputatie. Wisselen kan tussen toernooien voordat je een contracttitel hebt.','muted'));body.append(sponsor);
 if(e.press&&!e.press.answer)body.append(card('Persconferentie · '+e.press.event,[node('p',e.press.win?'Gefeliciteerd! Wat betekent deze titel voor jou?':'Hoe kijk je terug op je toernooi?'),...['sportief','zelfverzekerd','bescheiden'].map(x=>button(x,()=>action(()=>save(answerPress51(s,x)))))]));
 body.append(card('Reputatie',node('p',String(e.reputation)+' punten · '+(e.press?.answer||'Nog geen interview'))));
 body.append(card('Rankinghistorie',[...e.rankHistory.map(x=>node('p','Seizoen '+x.season+' · #'+x.rank+' · '+cash(x.money))),node('p','Huidig seizoen '+s.season+' · #'+playerRank(s))]));
 for(const [k,title] of [['pro','Pro Tour Order of Merit'],['euro','European Tour Order of Merit']]){const rows=Object.entries(e.tour[k]).sort((a,b)=>b[1]-a[1]);body.append(card(title,rows.length?rows.map(([id,n],i)=>node('p',(i+1)+'. '+name(id)+' · '+cash(n))):node('p','Nog geen prijzengeld dit seizoen.')));}
 const rivals=Object.entries(e.rivals).sort((a,b)=>(b[1].wins+b[1].losses)-(a[1].wins+a[1].losses));body.append(card('Rivaliteiten',rivals.length?rivals.map(([id,v])=>node('p',name(id)+' · '+v.wins+'W / '+v.losses+'L'+(v.wins+v.losses>=3?' · RIVAAL':''))):node('p','Speel wedstrijden om rivalen te krijgen.')));
 body.append(card('Statistieken per major',Object.keys(e.majors).length?Object.entries(e.majors).map(([id,v])=>node('p',(EVENTS.find(x=>x.id===id)?.name||id)+' · '+v.wins+'W / '+v.losses+'L · '+(v.darts?(3*v.points/v.darts).toFixed(2):'—')+' AVG · hoogste finish '+v.highest)):node('p','Nog geen resultaten.')));

 body.append(card('Toernooihistorie',e.champions.length?e.champions.map(x=>node('p','S'+x.season+' · '+x.event+' · '+(x.championName||name(x.champion))+' verslaat '+(x.finalistName||name(x.finalist)))):node('p','Nog geen toernooien.')));
 body.append(card('Tour updates',e.retirements.length?e.retirements.slice().reverse().map(x=>node('p','S'+x.season+' · '+x.name+' stopt; nieuwe speler neemt plaats in.')):node('p','AI-spelers ontwikkelen hun vorm per seizoen.')));
 }
 function historyTab(){archive52();}

 function qualification52(e){const r=playerRank(s),c=s.cardUntil>=s.season;if(s.completed.includes(e.id))return 'Afgerond';if(e.type==='qualifier')return c?'Tour Card behaald':s.profile.youth&&!s.youthGraduated?'Win eerst de Development Tour':'Geen pogingen over';if(e.type==='card')return 'Tour Card nodig';if(e.type==='top16'||e.type==='top32'){const k=e.type==='top16'?16:32;return 'Top '+k+' nodig · '+Math.max(0,r-k)+' plaatsen te gaan';}if(e.type==='world')return 'Tour Card of top 64 · '+Math.max(0,r-64)+' plaatsen te gaan';if(e.type==='pl')return 'Uitnodiging bij de seizoensstart · top 6 + 2 uit 7–10';return 'Niet beschikbaar voor jouw route';}
 function preview52(f){const rows=data52(s).matches.filter(m=>(m.a==='P'||m.b==='P')&&Number.isFinite(m.avg)).slice(0,10),a=rows.length?rows.reduce((n,m)=>n+m.avg,0)/rows.length:null,pr=predict52(a,f.avg),r=ensure51(s).rivals[f.opponentId],d=node('details',null,'dv52-preview');d.append(node('summary','Match Preview & Predictions'),node('p','Jouw recente AVG: '+(a===null?'—':a.toFixed(1))+' · botdoel: '+f.avg),node('p','Head-to-head: '+(r?r.wins+'W / '+r.losses+'L':'eerste duel')),node('p',pr===null?'Nog geen gemeten 5.2-wedstrijden.':'Indicatieve sportvoorspelling: jij '+pr+'% · tegenstander '+(100-pr)+'%. Simpel AVG-model, geen inzetten.'));return d;}
 function insights52(){const x=data52(s),e=ensure51(s),all=ranking(s),names=new Map(all.map(p=>[p.id,p.name])),name=id=>names.get(id)||'Oud-speler',own=x.matches.filter(m=>m.a==='P'||m.b==='P'),latest=own[0],fans=Math.max(0,s.wins*40+s.trophies.length*200+Math.max(0,e.reputation)*15);
 const m=node('div',null,'careerMetrics50');m.append(tile('SEIZOEN',s.season),tile('WERELDRANKING','#'+playerRank(s)),tile('TITELS',s.trophies.length),tile('VIRTUELE FANS',fans));body.append(m);
 body.append(card('Career Storylines · Social Media Simulator',[node('p',latest?(latest.w==='P'?'Een nieuwe overwinning voor ':'Een nieuwe kans na de nederlaag voor ')+s.profile.name+'.':'De reis naar de top begint.'),node('p',s.cardUntil>=s.season?'Tour Card in bezit.':'De jacht op een Tour Card is begonnen.'),node('p',fans+' fictieve fans · '+s.trophies.length+' titels'),node('p','Fictieve berichten en volgers, alleen lokaal.','muted')]));
 const feed=node('div',null,'dv52-feed');for(const m of x.matches.slice(0,40)){const ev=EVENTS.find(e=>e.id===m.event);feed.append(node('p','S'+m.season+' · '+(ev?.name||'Tour')+' · '+name(m.w)+' verslaat '+name(m.w===m.a?m.b:m.a)+(m.score?' · '+m.score:''),m.a==='P'||m.b==='P'?'careerOwn50':''));}body.append(card('Live Ticker · geregistreerde uitslagen',x.matches.length?feed:node('p','Speel een wedstrijd om nieuwe uitslagen te zien.')));
 const form=form52(s,all),table=node('div',null,'dv52-feed');form.forEach((r,i)=>table.append(node('p',(i+1)+'. '+r.name+' · '+r.wins+'/'+r.played+' winst · '+r.run.slice().reverse().join(' ')+(r.played<10?' · minder dan 10 duels':''),r.id==='P'?'careerOwn50':'')));body.append(card('Vormranglijst · laatste 10 geregistreerde duels',form.length?table:node('p','Nog geen vormgegevens uit 5.2.')));
 if(fixture(s))body.append(card('Volgende wedstrijd',preview52(fixture(s))));
 body.append(card('Career Milestones',[['Eerste zege',s.wins>=1],['Tour Card',s.cardUntil>=s.season],['Eerste titel',s.trophies.length>=1],['Top 64',playerRank(s)<=64],['Top 16',playerRank(s)<=16],['Wereldkampioen',s.trophies.some(t=>t.name==='World Championship')],['50 carrièrezeges',s.wins>=50]].map(([n,ok])=>node('p',(ok?'✓ ':'○ ')+n,ok?'dv52-complete':'muted'))));}
 function archive52(){const e=ensure51(s),x=data52(s),trophy=node('div',null,'dv52-trophies');for(const t of s.trophies.slice().reverse()){const d=node('div',null,'dv52-trophy');d.append(node('span','🏆'),node('b',t.name),node('small','Seizoen '+t.season));trophy.append(d);}body.append(card('Trophy Room',s.trophies.length?trophy:node('p','Nog geen trofeeën.')));
 const hall=new Map();for(const c of e.champions){const n=c.championName||ranking(s).find(p=>p.id===c.champion)?.name||'Onbekend';hall.set(n,(hall.get(n)||0)+1);}body.append(card('Hall of Fame',hall.size?[...hall.entries()].sort((a,b)=>b[1]-a[1]).map(([n,k],i)=>node('p',(i+1)+'. '+n+' · '+k+' titels')):node('p','Nog geen kampioenen.')));
 const years=[...new Set([s.season,...s.history.map(r=>r.season),...e.rankHistory.map(r=>r.season)])].sort((a,b)=>b-a),a=select(years.map(n=>[String(n),'Seizoen '+n]),String(s.season)),b=select(years.map(n=>[String(n),'Seizoen '+n]),String(years[1]||years[0])),cmp=node('div',null,'dv52-compare');
 function compare(){cmp.replaceChildren();for(const n of [Number(a.value),Number(b.value)]){const r=season52(s,n);cmp.append(card('Seizoen '+n,[node('p',r.titles+' titels · '+r.events+' afgeronde events'),node('p',cash(r.prize)+' virtueel prijzengeld'),node('p','Ranking: #'+(n===s.season?playerRank(s):r.rank??'—')),node('p',r.played?r.wins+'/'+r.played+' winst · AVG '+(r.avg?.toFixed(1)||'—'):'Geen 5.2-wedstrijdgegevens')]));}}a.onchange=b.onchange=compare;compare();body.append(card('Season Comparison',[field('Seizoen A',a),field('Seizoen B',b),cmp,node('p','Gedetailleerde matchdata wordt vanaf 5.2 bijgehouden.','muted')]));
 const awards=[];for(const year of years){const counts=new Map();for(const t of e.champions.filter(c=>c.season===year)){const n=t.championName||'Onbekend';counts.set(n,(counts.get(n)||0)+1);}const top=[...counts].sort((a,b)=>b[1]-a[1])[0];if(top)awards.push(node('p','S'+year+' · Meeste titels: '+top[0]+' ('+top[1]+')'+(year===s.season?' · voorlopig':'')));}const young=ranking(s).filter(p=>p.id!=='P'&&Number(p.age51)<=23);if(young.length)awards.push(node('p','Jong talent (huidige ranking): '+young[0].name+' · #'+young[0].rank));body.append(card('Career Awards',awards.length?awards:node('p','Nog geen resultaten.')));
 body.append(card('Career Documentary',[node('p',s.profile.name+' speelde '+s.season+' seizoen(en), met '+s.wins+' zeges, '+s.losses+' nederlagen en '+s.trophies.length+' titels.'),...s.history.slice().reverse().slice(-15).map(r=>node('p','S'+r.season+' · '+r.event+' · '+r.result)),...x.legacy.map(r=>node('p','Legacy: '+r.name+' · '+r.season+' seizoenen · '+r.titles+' titels'))]));
 body.append(card('Carrièrearchief',s.history.length?s.history.map(r=>node('p','S'+r.season+' · '+r.event+' · '+r.result+' · '+cash(r.prize)+' virtueel · #'+r.rank)):node('p','Nog geen afgeronde toernooien.')));
 const free=[1,2,3,4,5].filter(n=>n!==slot&&!load(n)),choose=select(free.map(n=>[String(n),'Save '+n]),String(free[0]||'')),newName=input('text',s.profile.name,{maxlength:24}),ng=button('Start New Game+ in lege save',()=>action(()=>{const n=Number(choose.value);if(s.active||!free.includes(n)||load(n))throw Error('Rond je toernooi af en kies een lege save.');if(!newName.value.trim())throw Error('Vul een naam in.');if(!confirm('Start een nieuwe generatie? Je oude carrière blijft bewaard.'))return;const old=s,v=createCareer({...s.profile,name:newName.value});v.profile.shirt={...old.profile.shirt,label:newName.value.trim().slice(0,16)};v.profile.youth=!!old.profile.youth;v.saveId51='NG-'+n+'-'+Date.now().toString(36);v.plSelection=selectPremier(v);data52(v).legacy=[...x.legacy,{name:old.profile.name,season:old.season,titles:old.trophies.length,rank:playerRank(old)}];localStorage.setItem(n===1?KEY:KEY+'-'+n,JSON.stringify(v));localStorage.setItem(SLOTKEY,String(n));slot=n;s=v;tab='dashboard';notice='New Game+ gestart. Oude save blijft beschikbaar.';}),'primary');ng.disabled=!!s.active||!free.length;body.append(card('New Game+',[node('p','Begin een nieuwe generatie met je oude carrière als legacy. De oorspronkelijke save blijft beschikbaar; ranking en saldo beginnen opnieuw.'),field('Nieuwe dartnaam',newName),field('Lege save',choose),ng]));}
 function editor52(){const all=ranking(s).filter(p=>p.id!=='P'),pick=select(all.map(p=>[p.id,'#'+p.rank+' · '+p.name]),all[0].id),name=input('text','',{maxlength:24}),country=select(COUNTRIES,'Nederland'),avg=input('number','',{min:20,max:110,placeholder:'Automatisch via ranking'});function fill(){const p=s.field.find(p=>p.id===pick.value);name.value=p.name;country.value=p.country;avg.value=p.customAvg52??'';}pick.onchange=fill;fill();const b=button('Speler opslaan',()=>action(()=>{if(s.active)throw Error('Rond eerst je toernooi af.');const v=JSON.parse(JSON.stringify(s)),p=v.field.find(p=>p.id===pick.value);if(!name.value.trim())throw Error('Vul een naam in.');p.name=name.value.trim().slice(0,24);p.country=country.value;if(avg.value==='')delete p.customAvg52;else p.customAvg52=validInt(avg,20,110);if(save(v))notice='AI-speler opgeslagen.';}),'primary');b.disabled=!!s.active;body.append(card('Player Editor',[node('p','Bewerk bestaande fictieve spelers. Laat AVG leeg voor automatisch rankingniveau.'),field('Speler',pick),field('Naam',name),field('Land',country),field('Eigen doelgemiddelde',avg),b]));body.append(card('Career Difficulty',[node('p','Huidig niveau: '+s.profile.min+'–'+s.profile.max+' AVG. Presets gebruiken dezelfde instellingen als je profiel.'),...[['Amateur',35,50],['Professional',55,80],['Legend',80,105]].map(([n,lo,hi])=>{const b=button(n+' · '+lo+'–'+hi,()=>action(()=>{if(s.active)throw Error('Rond eerst je toernooi af.');const v=JSON.parse(JSON.stringify(s));v.profile.min=lo;v.profile.max=hi;save(v);}));b.disabled=!!s.active;return b;})]));}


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
  const heading=node('div',null,'bracketTop53');heading.append(node('h3',phaseLabel53(draw.key)),node('p','Groen = jouw route · ✓ = winnaar · — = nog onbekend','muted'));panel.append(heading);
  if(draw.partial)panel.append(node('p','Oudere loting niet opgeslagen. Dit schema begint bij de eerste beschikbare ronde.','careerBracketNote53'));
  const scroll=node('div',null,'bracketScroll53');scroll.tabIndex=0;scroll.setAttribute('aria-label','Toernooibracket, horizontaal scrollbaar');
  const board=node('div',null,'bracketBoard53');board.style.setProperty('--rounds53',String(cols.length));board.style.setProperty('--slots53',String(cols[0].matches.length*2));board.style.setProperty('--bodyHeight53',Math.max(150,cols[0].matches.length*94)+'px');
  for(const [ci,r] of cols.entries()){const col=node('div',null,'bracketCol53'),title=node('div',null,'bracketRoundTitle53');title.append(node('strong',roundName53(r.size)),node('small',r.matches.filter(m=>m.winner).length+'/'+r.matches.length+' klaar'));col.append(title);
   const ladder=node('div',null,'bracketLadder53');ladder.style.gridTemplateRows='repeat('+cols[0].matches.length*2+', 1fr)';
   for(const [i,m] of r.matches.entries()){const cell=node('div',null,'bracketCell53'+(ci===cols.length-1?' final53':'')+(i%2===0?' first53':' second53'));const span=2**(ci+1);cell.style.gridRow=(i*span+1)+' / span '+span;
    const match=node('div',null,'bracketMatch53'+(m.a==='P'||m.b==='P'?' mine53':'')+(m.winner?' complete53':'')+(active&&r.size===active.field.length&&!m.winner&&(m.a==='P'||m.b==='P')?' current53':''));
    for(const id of [m.a,m.b]){const row=node('div',null,'bracketPlayer53'+(id==='P'?' self53':'')+(id&&m.winner===id?' winner53':'')+(id&&m.winner&&m.winner!==id?' loser53':'')+(!id?' pending53':''));row.append(node('span',id?(names[id]||id):'Nog te bepalen'),node('b',id&&m.winner===id?'✓':''));match.append(row);}
    if(m.score)match.append(node('small',m.score,'bracketScore53'));cell.append(match);ladder.append(cell);}
   col.append(ladder);board.append(col);
  }scroll.append(board);panel.append(scroll);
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

 function extras(){body.append(card('Losse spelmodi',[node('p','Deze modi zijn geen onderdeel van je Road to Glory-save.'),...['Knockout Survival','Ghost Mode','Eigen toernooi','Bot League'].map((name,i)=>button(name,()=>bridge.extra(['survival','ghost','tournament','botleague'][i])))]),card('Technische controle',[button('Test de carrièreregels',()=>{const tests=[...selfTest(),...selfTest51(),...tests52(),...integrationTests53()],passed=tests.filter(x=>x.pass).length;notice=passed+'/'+tests.length+' carrièreregels geslaagd.';render();})]));}
 function render(){
  status.textContent=notice;headerTitle.textContent='Road to Glory';headerSub.textContent=s?s.profile.name+' · Seizoen '+s.season+' · '+s.profile.country:'Maak jouw eigen dartlegende';
  slots.replaceChildren();const choice=select(Array.from({length:5},(_,i)=>{const n=i+1,v=load(n);return [String(n),'Save '+n+' · '+(v?v.profile.name:'Leeg')];}),String(slot));choice.setAttribute('aria-label','Carrière save');slots.append(node('small','CARRIÈRE SAVE'),choice);
  choice.onchange=()=>{const i=Number(choice.value);if(i===slot)return;if(s?.active&&currentMatch()&&!currentMatch().done){notice='Rond je huidige wedstrijd af voordat je van save wisselt.';render();return;}if(s?.active&&currentMatch()?.done&&!isClaimed(currentMatch())){notice='Bevestig eerst de uitslag.';render();return;}slot=i;try{localStorage.setItem(SLOTKEY,String(i));}catch{}s=load(i);tab='dashboard';notice='';render();};
  tabs.replaceChildren();body.replaceChildren();root.dataset.page53=tab;
  if(!s){tabs.hidden=true;createForm();return;}tabs.hidden=false;ensure51(s);data52(s);
  const groups=[['SPELEN',[['dashboard','Overzicht','⌂'],['calendar','Kalender','▦'],['bracket','Bracket','⌘']]],['TOUR',[['rankings','Wereldranking','▤'],['insights','Tour Live','↗'],['tour','Sponsors & tour','◇']]],['MIJN CARRIÈRE',[['history','Archief & prijzen','☆'],['profile','Speler & shirt','○'],['editor','Spelers & niveau','≡'],['shop','Shop','□'],['extras','Extra spellen','+']]]];
  for(const [name,items] of groups){const group=node('div',null,'careerMenuGroup53');group.append(node('small',name));for(const [id,title,icon] of items){const b=button('',()=>setTab(id),'careerNav53'+(tab===id?' selected':''));b.append(node('span',icon),node('strong',title));b.setAttribute('aria-pressed',String(tab===id));group.append(b);}tabs.append(group);}
  ({dashboard,calendar,bracket:bracketTab53,rankings,shop,profile,history:historyTab,tour:tour51,insights:insights52,editor:editor52,extras}[tab]||dashboard)();
 }
 return {open,attach,capture,isClaimed,refresh:()=>{if(!root.hidden)render();},pending:()=>pending};
}

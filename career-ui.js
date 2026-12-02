
import {COUNTRIES,EVENTS,SHOP,createCareer,ranking,playerRank,rankAverage,qualifies,selectPremier,beginEvent,fixture,recordResult,newSeason,buy,countryPartner,selfTest,ensure51,SPONSORS51,signSponsor51,answerPress51,validateSave51,selfTest51} from './career-engine.js';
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
 let slot=1;try{slot=Math.max(1,Math.min(3,Number(localStorage.getItem(SLOTKEY))||1));}catch{}let s=load(slot),tab='dashboard',notice='',pending=null,rankFilter='',saving=false;
 const root=node('section',null,'career50 studioSection');root.id='career50';root.hidden=true;
 const status=node('p','', 'careerNotice50');status.setAttribute('role','status');
 const body=node('div',null,'careerBody50');
 const heading=node('div',null,'careerHero50');heading.append(node('small','DARTVIBESNL 5.1'),node('h2','ROAD TO GLORY'),node('p','Jouw eigen dartcarrière · van Q-School tot wereldkampioen.'));
 const tabs=node('div',null,'careerTabs50');
 const slots=node('div',null,'careerTabs50');root.append(heading,slots,tabs,status,body);bridge.mount(root);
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
  const metrics=node('div',null,'careerMetrics50');metrics.append(tile('WERELDRANKING','#'+playerRank(s)),tile('SEIZOEN',s.season),tile('VIRTUEEL SALDO',cash(s.wallet)),tile('W/L',s.wins+' / '+s.losses));
  body.append(metrics,card(s.profile.name,[node('p',s.profile.country+' · '+(s.cardUntil>=s.season?'Tour Card geldig t/m seizoen '+s.cardUntil:'Nog geen Tour Card')),node('p','Rankinggeld (2 seizoenen): '+cash(s.earnings[0]+s.earnings[1])),node('p','Botniveau '+s.profile.min+'–'+s.profile.max+' AVG · '+s.profile.start+' X01'),shirtPreview()]));
  if(s.active)renderFixture();else body.append(card('Jouw volgende stap',[node('p',s.cardUntil>=s.season?'Kies een toernooi op de kalender.':'Speel Q-School om je Tour Card te verdienen. Je kunt ook deelnemen aan open evenementen.'),button('Bekijk kalender',()=>setTab('calendar'),'primary')]));
  body.append(card('Trofeeën',s.trophies.length?s.trophies.slice().reverse().map(t=>node('p','🏆 '+t.name+' · S'+t.season)):node('p','Nog geen trofeeën. Speel jouw weg naar de top.','muted')));
 }
 function renderFixture(){
  const a=s.active,f=fixture(s);if(!f)return;
  const match=currentMatch(),panel=card(f.event,[node('p','SEIZOEN '+s.season+' · '+(f.night?'Speelavond '+f.night+(a.stage==='playoffs'?' · Play-offs':'')+' · ':'')+f.round),node('p',f.format.label+' · '+f.start+' · '+(f.format.doubleIn?'Double In / Double Out':'Double Out'))]);
  const vs=node('div',null,'careerVersus50');vs.append(node('strong',s.profile.name+(f.partner?' & '+f.partner:'')),node('span','VS'),node('strong',f.opponent+(f.opponentPartner?' & '+f.opponentPartner:'')));panel.append(vs,node('p','Tegenstander #'+f.rank+' · doelgemiddelde '+f.avg+(f.opponentCountry?' · '+f.opponentCountry:'')));
  if(match?.done){panel.append(node('p',match.winner===0?'Wedstrijd gewonnen!':'Wedstrijd verloren.'),button('Bevestig uitslag en ga verder',()=>action(()=>capture(match)),'primary'),button('Bekijk uitslag / corrigeer',()=>bridge.review(match)));}
  else if(match)panel.append(button('Hervat wedstrijd',()=>bridge.resume(match),'primary'));
  else panel.append(button(a.matchId?'Hervat fixture (scorebord niet teruggevonden)':'Speel wedstrijd',()=>action(()=>start()),'primary'));
  const rounds=node('div',null,'careerBracket50');if(a.stage==='groups'){for(const [id,p] of Object.entries(a.groupTable).sort((x,y)=>y[1].wins-x[1].wins||y[1].diff-x[1].diff)){rounds.append(node('p',ranking(s).find(x=>x.id===id).name+' · '+p.wins*2+' pt · legsaldo '+p.diff,id==='P'?'careerOwn50':''));}}else for(let i=0;i<a.field.length;i+=2){const left=ranking(s).find(p=>p.id===a.field[i]),right=ranking(s).find(p=>p.id===a.field[i+1]);const row=node('p',(left?.name||'—')+'  vs  '+(right?.name||'—'),a.field[i]==='P'||a.field[i+1]==='P'?'careerOwn50':'');rounds.append(row);}
  panel.append(node('h4',a.stage==='groups'?'Groepsstand · top 2 door':'Loting · huidige ronde'),rounds);
  if(a.standings){const rows=Object.entries(a.standings).sort((x,y)=>y[1]-x[1]||ranking(s).find(p=>p.id===x[0]).rank-ranking(s).find(p=>p.id===y[0]).rank);panel.append(node('h4','Premier League stand'));rows.forEach(([id,pts],i)=>panel.append(node('p',(i+1)+'. '+ranking(s).find(p=>p.id===id).name+' · '+pts+' punten',id==='P'?'careerOwn50':'')));}
  if(a.results.length){const det=node('details');det.append(node('summary','Gespeelde wedstrijden'));for(const r of a.results.slice().reverse())det.append(node('p',(r.win?'WIN':'LOSS')+' · '+r.opponent+' · '+r.round+(r.avg!==null?' · '+r.avg.toFixed(1)+' AVG':'')));panel.append(det);}
  body.append(panel);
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
  bridge.lock(g);notice=(g.winner===0?'Gewonnen!':'Verloren.')+' Uitslag verwerkt.';if(!s.active)tab='dashboard';else tab='dashboard';return true;
 }
 function isClaimed(g){return !!g?.career50&&!!s?.claimed?.includes(g.career50.key);}
 function calendar(){
  const next=card('Seizoen '+s.season,[node('p','Kies zelf aan welke beschikbare evenementen je meedoet. Geen eigen wedstrijd wordt automatisch gesimuleerd. Alleen wedstrijden tussen fictieve tegenstanders worden berekend.'),node('p','Exhibitions zijn optioneel. Sla niet-gekwalificeerde of ongewenste toernooien gerust over.')]);body.append(next);
  if(s.active){renderFixture();return;}
  for(const e of EVENTS){
   const ready=qualifies(s,e.id),row=node('div',null,'careerEvent50'),description=node('div');description.append(node('small',e.month.toUpperCase()),node('h3',e.name),node('p',e.type==='qualifier'?'Win vier wedstrijden voor een Tour Card · '+s.qAttempts+'/3 pogingen':e.type==='pl'?'16 speelavonden · top 4 naar play-offs':(e.id==='grand'?48:e.field)+' deelnemers · '+(e.prizes[0]?cash(e.prizes[0])+' virtueel voor winnaar':'Geen prijzengeld')));
   if(e.id==='pl'&&!ready&&!s.completed.includes(e.id))description.append(node('p','Deelnemers gekozen aan het begin van het seizoen: top 6 + twee uit plek 7–10.','muted'));
   const controls=node('div',null,'careerEventActions50');
   if(e.id==='worldcup'&&ready){const partner=countryPartner(s),kind=select([['bot','AI-teamgenoot'],['friend','Lokale vriend']],'bot'),name=input('text','',{maxlength:24,placeholder:'Naam teamgenoot'}),pool=ranking(s).filter(p=>p.id!=='P'&&p.country===s.profile.country),pick=select(pool.map(p=>[p.id,p.name+' · #'+p.rank]),partner.id);name.hidden=true;kind.onchange=()=>{name.hidden=kind.value!=='friend';pick.hidden=kind.value==='friend';};controls.append(field('Teamgenoot',kind),pick,name,button('Deelnemen',()=>action(()=>{if(save(beginEvent(s,e.id,{partnerMode:kind.value,partnerName:name.value,partnerId:pick.value})))tab='dashboard';}),'primary'));}
   else if(ready)controls.append(button('Deelnemen',()=>action(()=>{if(save(beginEvent(s,e.id)))tab='dashboard';}),'primary'));
   else controls.append(node('span',s.completed.includes(e.id)?'Afgerond':e.id==='qschool'&&s.cardUntil>=s.season?'Tour Card behaald':'Niet gekwalificeerd','muted'));
   row.append(description,controls);body.append(row);
  }
  body.append(card('Volgend seizoen',[node('p','Niet-gespeelde evenementen worden afgesloten. Je ranking gebruikt het prijzengeld van de laatste twee seizoenen.'),button('Begin volgend seizoen',()=>{if(confirm('Seizoen '+s.season+' afsluiten en verder naar het volgende?'))action(()=>{if(save(newSeason(s)))tab='dashboard';});})]));
 }
 function rankings(){
  const search=input('search',rankFilter,{placeholder:'Zoek naam of land'}),rows=node('div',null,'careerRanking50');
  function fill(){rows.replaceChildren();let all=ranking(s);if(rankFilter)all=all.filter(p=>(p.name+' '+p.country).toLowerCase().includes(rankFilter.toLowerCase()));const h=node('div',null,'careerRankRow50 careerTableHead50');for(const x of ['#','Speler / land','Rankinggeld','AVG'])h.append(node('b',x));rows.append(h);for(const p of all){const line=node('div',null,'careerRankRow50'+(p.id==='P'?' careerOwn50':''));line.append(node('b',p.rank),node('span',p.name+' · '+p.country),node('span',cash(p.money)),node('span',p.id==='P'?'Jij':rankAverage(p.rank,s.profile.min,s.profile.max)));rows.append(line);}}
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
 const sponsor=card('Sponsorcontract · uitsluitend virtueel',[node('p',e.sponsor?e.sponsor.name+' · '+e.sponsor.wins+'/'+e.sponsor.goal+' toernooizeges · '+(e.sponsor.paid?'Bonus ontvangen':cash(e.sponsor.bonus)+' bonus'):'Kies één fictieve sponsor per seizoen.')]);if(!e.sponsor)SPONSORS51.forEach((v,i)=>sponsor.append(button(v.name+' · '+v.goal+' titels · '+cash(v.bonus),()=>action(()=>save(signSponsor51(s,i))))));body.append(sponsor);
 if(e.press&&!e.press.answer)body.append(card('Persconferentie · '+e.press.event,[node('p',e.press.win?'Gefeliciteerd! Wat betekent deze titel voor jou?':'Hoe kijk je terug op je toernooi?'),...['sportief','zelfverzekerd','bescheiden'].map(x=>button(x,()=>action(()=>save(answerPress51(s,x)))))]));
 body.append(card('Reputatie',node('p',String(e.reputation)+' punten · '+(e.press?.answer||'Nog geen interview'))));
 body.append(card('Rankinghistorie',[...e.rankHistory.map(x=>node('p','Seizoen '+x.season+' · #'+x.rank+' · '+cash(x.money))),node('p','Huidig seizoen '+s.season+' · #'+playerRank(s))]));
 for(const [k,title] of [['pro','Pro Tour Order of Merit'],['euro','European Tour Order of Merit']]){const rows=Object.entries(e.tour[k]).sort((a,b)=>b[1]-a[1]);body.append(card(title,rows.length?rows.map(([id,n],i)=>node('p',(i+1)+'. '+name(id)+' · '+cash(n))):node('p','Nog geen prijzengeld dit seizoen.')));}
 const rivals=Object.entries(e.rivals).sort((a,b)=>(b[1].wins+b[1].losses)-(a[1].wins+a[1].losses));body.append(card('Rivaliteiten',rivals.length?rivals.map(([id,v])=>node('p',name(id)+' · '+v.wins+'W / '+v.losses+'L'+(v.wins+v.losses>=3?' · RIVAAL':''))):node('p','Speel wedstrijden om rivalen te krijgen.')));
 body.append(card('Statistieken per major',Object.keys(e.majors).length?Object.entries(e.majors).map(([id,v])=>node('p',(EVENTS.find(x=>x.id===id)?.name||id)+' · '+v.wins+'W / '+v.losses+'L · '+(v.darts?(3*v.points/v.darts).toFixed(2):'—')+' AVG · hoogste finish '+v.highest)):node('p','Nog geen resultaten.')));
 const hall=new Map();for(const x of e.champions)hall.set(x.champion,(hall.get(x.champion)||0)+1);body.append(card('Hall of Fame',hall.size?[...hall.entries()].sort((a,b)=>b[1]-a[1]).map(([id,n])=>node('p','🏆 '+name(id)+' · '+n+' titels')):node('p','Nog geen kampioenen.')));
 body.append(card('Toernooihistorie',e.champions.length?e.champions.map(x=>node('p','S'+x.season+' · '+x.event+' · '+(x.championName||name(x.champion))+' verslaat '+(x.finalistName||name(x.finalist)))):node('p','Nog geen toernooien.')));
 body.append(card('Tour updates',e.retirements.length?e.retirements.slice().reverse().map(x=>node('p','S'+x.season+' · '+x.name+' stopt; nieuwe speler neemt plaats in.')):node('p','AI-spelers ontwikkelen hun vorm per seizoen.')));
 }
 function historyTab(){body.append(card('Carrièrearchief',s.history.length?s.history.map(r=>node('p','S'+r.season+' · '+r.event+' · '+r.result+' · '+cash(r.prize)+' virtueel · #'+r.rank)):node('p','Nog geen afgeronde toernooien.')));}
 function extras(){body.append(card('Losse spelmodi',[node('p','Deze modi zijn geen onderdeel van je Road to Glory-save.'),...['Knockout Survival','Ghost Mode','Eigen toernooi','Bot League'].map((name,i)=>button(name,()=>bridge.extra(['survival','ghost','tournament','botleague'][i])))]),card('Technische controle',[button('Test de carrièreregels',()=>{const tests=[...selfTest(),...selfTest51()],passed=tests.filter(x=>x.pass).length;notice=passed+'/'+tests.length+' carrièreregels geslaagd.';render();})]));}
 function render(){
  status.textContent=notice;slots.replaceChildren();for(let i=1;i<=3;i++){const saved=load(i);slots.append(button('Save '+i+(saved?' · '+saved.profile.name:' · leeg'),()=>{if(i===slot)return;if(s?.active&&currentMatch()&&!currentMatch().done){notice='Rond je huidige wedstrijd af voordat je van save wisselt.';render();return;}if(s?.active&&currentMatch()?.done&&!isClaimed(currentMatch())){notice='Bevestig eerst de uitslag.';render();return;}slot=i;try{localStorage.setItem(SLOTKEY,String(i));}catch{}s=load(i);tab='dashboard';notice='';render();},i===slot?'selected':''));}tabs.replaceChildren();body.replaceChildren();
  if(!s){createForm();return;}ensure51(s);
  for(const [id,title] of [['dashboard','Dashboard'],['calendar','Kalender'],['rankings','Ranking'],['shop','Shop'],['profile','Profiel & shirt'],['history','Archief'],['tour','Tour & sponsors'],['extras','Extra spellen']]){const b=button(title,()=>setTab(id),tab===id?'selected':'');b.setAttribute('aria-pressed',String(tab===id));tabs.append(b);}
  ({dashboard,calendar,rankings,shop,profile,history:historyTab,tour:tour51,extras}[tab]||dashboard)();
 }
 return {open,attach,capture,isClaimed,refresh:()=>{if(!root.hidden)render();},pending:()=>pending};
}

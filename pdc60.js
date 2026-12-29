export const drawPDC60=[];
const PDC_LIVE_URL='https://livescores.pdc.tv/';
const PDC_RANK_URL='https://www.pdc.tv/rankings';
const PDC_CALENDAR_URL='https://livescores.pdc.tv/calendar';
const TABS=[['live','Live'],['schedule','Programma'],['results','Uitslagen'],['rankings','Rankings'],['players','Spelers']];
const STAT_LABELS=['3-dart average','9-dart average','Hoogste finish','180s','140+','100+','Checkoutpercentage','Minste pijlen per leg'];
const photoCache=new Map(),photoPending=new Map();
const text=(v,fallback='—')=>v===null||v===undefined||v===''?fallback:String(v);
const number=(v,d=0)=>v===null||v===undefined||v===''?d:Number.isFinite(Number(v))?Number(v):d;
const fmtAvg=v=>v===null||v===undefined||v===''?'—':Number.isFinite(Number(v))?Number(v).toFixed(2):'—';
const money=v=>v===null||v===undefined||v===''?'—':Number.isFinite(Number(v))?new Intl.NumberFormat('nl-NL',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(Number(v)):'—';
const safeDate=v=>{if(!v)return 'Tijd nog niet bekend';const d=new Date(v);return Number.isNaN(d.getTime())?'Tijd nog niet bekend':new Intl.DateTimeFormat('nl-NL',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(d);};
const normName=v=>String(v||'').trim().replace(/,\s*/g,' ').replace(/\s+/g,' ');
const initials=v=>normName(v).split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'DV';
const stripHtml=v=>String(v||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const COUNTRY_NAMES={'nl':'Netherlands','gb-eng':'England','gb-sco':'Scotland','gb-wls':'Wales','gb-nir':'Northern Ireland','de':'Germany','be':'Belgium','ie':'Ireland','pl':'Poland','au':'Australia','at':'Austria','fr':'France','es':'Spain','se':'Sweden','lv':'Latvia','ca':'Canada','hr':'Croatia','cz':'Czechia','no':'Norway','lt':'Lithuania','si':'Slovenia','ch':'Switzerland'};\nconst countryName=v=>COUNTRY_NAMES[String(v||'').toLowerCase()]||v||'';\nconst flag=v=>({'England':'🏴','Scotland':'🏴','Wales':'🏴','Northern Ireland':'🇬🇧','Netherlands':'🇳🇱','Belgium':'🇧🇪','Germany':'🇩🇪','Ireland':'🇮🇪','Poland':'🇵🇱','Australia':'🇦🇺','Austria':'🇦🇹','France':'🇫🇷','Spain':'🇪🇸','Sweden':'🇸🇪','Latvia':'🇱🇻','Canada':'🇨🇦','Croatia':'🇭🇷','Czechia':'🇨🇿','Czech Republic':'🇨🇿','Norway':'🇳🇴','Lithuania':'🇱🇹','Slovenia':'🇸🇮','Switzerland':'🇨🇭'})[countryName(v)]||'🌍';
function cleanPlayer(p={}){return {id:p.id||p.player_id||p.competitor_id||'',name:normName(p.name||p.full_name||p.competitor?.name),country:countryName(p.country||p.country_name||p.nationality||p.country_code||p.competitor?.country||''),rank:number(p.rank??p.position,0)||null,change:number(p.change,0),prizeMoney:number(p.prizeMoney??p.prize_money??p.prize_money_gbp,NaN),photoUrl:null,stats:p.stats||p.statistics||{}};}
function photoSearch(name){
 const key=normName(name).toLowerCase();
 if(!key)return Promise.resolve(null);
 if(photoCache.has(key))return Promise.resolve(photoCache.get(key));
 if(photoPending.has(key))return photoPending.get(key);
 const promise=(async()=>{
  try{
   const stored=localStorage.getItem('dv-pdc-photo-'+encodeURIComponent(key));
   if(stored){const v=JSON.parse(stored);if(v&&Date.now()-v.savedAt<14*86400000){const hit=v.notFound?null:v;photoCache.set(key,hit);return hit;}}
  }catch{}
  try{
   const url=new URL('https://commons.wikimedia.org/w/api.php');
   url.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:'filetype:bitmap "'+name+'" darts portrait headshot',gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'320',format:'json',origin:'*'}).toString();
   const response=await fetch(url.toString(),{headers:{Accept:'application/json'}});
   if(!response.ok)throw new Error('Photo search unavailable');
   const data=await response.json();
   const pages=Object.values(data.query?.pages||{});
   const tokens=key.split(' ').filter(x=>x.length>2);
   const candidates=pages.map(p=>{
    const info=p.imageinfo?.[0],meta=info?.extmetadata||{},lic=stripHtml(meta.LicenseShortName?.value||'');
    const title=String(p.title||'').toLowerCase();
    const matches=tokens.filter(t=>title.includes(t)).length;
    const allowed=/CC0|CC BY|Public domain|PD-/i.test(lic);
    return {url:info?.thumburl||info?.url,source:info?.descriptionurl||'',license:lic,artist:stripHtml(meta.Artist?.value||meta.Credit?.value||''),title:p.title||'',matches,allowed};
   }).filter(x=>x.url&&x.source&&x.allowed&&x.matches>=Math.min(1,tokens.length));
   candidates.sort((a,b)=>b.matches-a.matches);
   const chosen=candidates[0]||null;
   if(chosen){chosen.savedAt=Date.now();photoCache.set(key,chosen);try{localStorage.setItem('dv-pdc-photo-'+encodeURIComponent(key),JSON.stringify(chosen));}catch{}}
   return chosen;
  }catch{return null;}
 })();
 photoPending.set(key,promise);
 promise.finally(()=>photoPending.delete(key));
 return promise;
}
function playerView(el,player,compact=false){
 const wrap=el('div',undefined,compact?'pdc17-player pdc17-player-compact':'pdc17-player');
 const portrait=el('div',undefined,'pdc17-portrait');
 const img=el('img');img.alt=player.name+' portret';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.onerror=()=>{img.hidden=true;fallback.hidden=false;};
 const fallback=el('span',initials(player.name),'pdc17-initials');
 portrait.append(img,fallback);
 const details=el('div',undefined,'pdc17-player-copy');
 const name=el('strong',text(player.name,'TBD'));
 const meta=el('small',(player.country?flag(player.country)+' '+player.country+' · ':'')+(player.rank?'#'+player.rank+' PDC':'Ranking onbekend'));
 details.append(name,meta);
 wrap.append(portrait,details);
 if(player.photoUrl){img.src=player.photoUrl;fallback.hidden=true;}
 else if(player.name){photoSearch(player.name).then(photo=>{
  if(!photo||!img.isConnected)return;
  img.src=photo.url;fallback.hidden=true;
  const credit=el('small','Foto: '+(photo.artist||'Wikimedia Commons')+' · '+photo.license,'pdc17-photo-credit');
  const link=el('a','Bron/licentie ↗');link.href=photo.source;link.target='_blank';link.rel='noopener noreferrer';link.className='pdc17-photo-source';
  details.append(credit,link);
 }).catch(()=>{});}
 return wrap;
}
function statsOf(p){const s=p?.stats||p?.statistics||{};return {
 average3:s.average_3_darts??s.average3??s.three_dart_average,
 average9:s.average_9_darts??s.average9??s.nine_dart_average,
 highestFinish:s.highest_checkout??s.highest_finish??s.highestCheckout??s.highestFinish,
 maximums:s.scores_180s??s.maximums??s.one_eighties??s.scores180,
 scores140:s.scores_140s_plus??s.scores140??s.one_forties??s.scores140,
 scores100:s.scores_100s_plus??s.scores100??s.one_hundreds??s.scores100,
 checkout:s.checkout_percentage??s.checkoutPercentage??s.checkout,
 minDarts:s.minimum_darts_per_leg??s.min_darts_per_leg??s.minDarts
};}
function matchStatus(m){const s=String(m.status||'').toLowerCase();if(['live','inprogress','in_progress','started'].includes(s))return 'live';if(['ended','closed','complete','completed','finished'].includes(s))return 'finished';return 'upcoming';}
function statusLabel(m){const s=matchStatus(m);return s==='live'?'● LIVE':s==='finished'?'AFGELOPEN':'BINNENKORT';}
function scoreLine(el,m){
 const box=el('div',undefined,'pdc17-scoreline');
 const state=matchStatus(m);
 const hasScore=m.score?.home!==undefined&&m.score?.home!==null&&m.score?.away!==undefined&&m.score?.away!==null;
 const label=state==='upcoming'?'VS':hasScore?String(m.score.home)+'  –  '+String(m.score.away):'Score onbekend';
 const score=el('strong',label,'pdc17-score');
 score.setAttribute('aria-label',state==='upcoming'?'Wedstrijd nog niet begonnen':hasScore?'Wedstrijdstand '+m.score.home+' tegen '+m.score.away:'Wedstrijdstand onbekend');
 box.append(score);
 if(m.bestOf)box.append(el('small','Best of '+m.bestOf));
 return box;
}
function statCell(el,label,value){const c=el('div',undefined,'pdc17-stat');c.append(el('small',label),el('strong',text(value)));return c;}
function detailBlock(el,m){
 const d=el('details',undefined,'pdc17-detail');
 d.append(el('summary','Bekijk wedstrijdstatistieken en scoreverloop'));
 const grid=el('div',undefined,'pdc17-grid');
 for(const [side,p] of [['A',m.home],['B',m.away]]){
  const st=statsOf(p);const card=el('section',undefined,'pdc17-detail-player');card.append(el('h4',text(p?.name,'Speler '+side)));
  const stats=el('div',undefined,'pdc17-grid');
  stats.append(statCell(el,'3-dart average',fmtAvg(st.average3)),statCell(el,'9-dart average',fmtAvg(st.average9)),statCell(el,'Hoogste finish',text(st.highestFinish)),statCell(el,'180s',text(st.maximums)),statCell(el,'140+',text(st.scores140)),statCell(el,'100+',text(st.scores100)),statCell(el,'Checkout %',st.checkout==null?'—':number(st.checkout).toFixed(1)+'%'),statCell(el,'Minste pijlen/leg',text(st.minDarts)));
  card.append(stats);grid.append(card);
 }
 d.append(grid);
 if(Array.isArray(m.timeline)&&m.timeline.length){
  const legs=[];let current=null,legNumber=0;
  const startLeg=()=>{current={number:++legNumber,events:[]};legs.push(current);};
  for(const item of m.timeline){
   if(item.type==='period_start'){if(current&&current.events.length)current=null;startLeg();}
   if(item.type==='dart'){if(!current)startLeg();current.events.push(item);}
   if(item.type==='period_score'){if(!current)startLeg();current.score=item;current=null;}
  }
  const timeline=el('div',undefined,'pdc17-leg-list');
  for(const leg of legs){
   const section=el('section',undefined,'pdc17-leg-timeline');
   section.append(el('h4','Leg '+leg.number));
   const visits=[];
   for(const dart of leg.events){
    const side=dart.competitor,previous=visits[visits.length-1];
    if(!previous||previous.side!==side||previous.darts.length>=3)visits.push({side,darts:[]});
    visits[visits.length-1].darts.push(dart);
   }
   const list=el('ol',undefined,'pdc17-timeline');
   for(const visit of visits){
    const player=visit.side==='home'?m.home?.name:visit.side==='away'?m.away?.name:'Speler';
    const values=visit.darts.map(x=>x.is_bust?'BUST':text(x.dart_score_total,'?'));
    const total=visit.darts.reduce((sum,x)=>sum+(Number(x.dart_score_total)||0),0);
    const tags=[visit.darts.some(x=>x.is_bust)?'BUST':'',visit.darts.some(x=>x.is_gameshot)?'GAME SHOT':''].filter(Boolean).join(' · ');
    list.append(el('li',text(player)+': '+values.join(' · ')+' ('+total+')'+(tags?' · '+tags:'')));
   }
   if(leg.score)list.append(el('li','Legscore: '+text(leg.score.home_score)+' – '+text(leg.score.away_score),'pdc17-leg-score'));
   section.append(list);timeline.append(section);
  }
  if(!legs.length){
   const list=el('ol',undefined,'pdc17-timeline');
   for(const item of m.timeline.filter(x=>x.type==='dart'))list.append(el('li',text(item.competitor==='home'?m.home?.name:m.away?.name)+': '+(item.is_bust?'BUST':text(item.dart_score_total))+(item.is_gameshot?' · GAME SHOT':'')));
   timeline.append(list);
  }
  d.append(el('h4','Scoreverloop per leg en beurt'),timeline);
 }else d.append(el('p','Pijl-voor-pijl scoreverloop is niet geleverd voor deze wedstrijd.','muted'));
 return d;
}
function matchCard(el,btn,m,variant='normal'){
 const card=el('article',undefined,'pdc17-match '+(matchStatus(m)==='live'?'is-live':''));
 const top=el('div',undefined,'pdc17-match-top');
 top.append(el('span',statusLabel(m),'pdc17-match-status'),el('small',safeDate(m.startTime)));
 card.append(top);
 card.append(el('small',text(m.eventName||m.competition,'PDC wedstrijd')+(m.round?' · '+m.round:''),'pdc17-event-label'));
 const body=el('div',undefined,'pdc17-match-body');
 const home=playerView(el,m.home||{},true),away=playerView(el,m.away||{},true);
 const middle=el('div',undefined,'pdc17-match-centre');middle.append(scoreLine(el,m));
 body.append(home,middle,away);card.append(body);
 if(variant!=='compact')card.append(detailBlock(el,m));
 return card;
}
function ageLabel(iso){if(!iso)return 'Geen update bekend';const mins=Math.max(0,Math.floor((Date.now()-new Date(iso).getTime())/60000));return mins<1?'Zojuist bijgewerkt':mins===1?'1 minuut geleden bijgewerkt':mins+' minuten geleden bijgewerkt';}
function validateFeed(data){return !!data&&typeof data==='object'&&Array.isArray(data.rankings);}
export function renderPDC60(root,b){
 const {el,btn}=b;
 const page=el('section',undefined,'pdc17');
 let active='live',feed={matches:[],rankings:[],updatedAt:null,source:null},calendar={matches:[]},loading=false,error='',rankingSearch='',playerSearch='',scheduleFilter='all',dateFilter='';
 const header=el('div',undefined,'pdc17-head');
 const title=el('div');title.append(el('small','DARTVIBESNL / THE NEXT GENERATION','kicker'),el('h2','PDC Live Centre'),el('p','Wedstrijdkaarten, spelers en statistiekweergave, met actuele PDC-informatie via de officiële live scores en kalender.','muted'));
 header.append(title);
 const status=el('div',undefined,'pdc17-status');
 const tabs=el('div',undefined,'pdc17-tabs'),content=el('div',undefined,'pdc17-content');
 function statusRender(){
  status.replaceChildren();
  status.append(el('span','●','pdc17-dot'),el('strong','Gratis modus · officiële PDC-bronnen'));
  status.append(el('p',feed.updatedAt?'De PDC-ranking wordt gratis ingeladen via een periodieke databron. Laatste gegevensupdate: '+safeDate(feed.updatedAt)+'.':'De PDC-ranking wordt ingeladen zodra de gratis gegevenskoppeling is ingesteld. Er worden geen standen verzonnen.','muted'));
  if(error)status.append(el('p',error,'pdc17-error'));
  const link=el('a','Officiële PDC livescores ↗');link.href=PDC_LIVE_URL;link.target='_blank';link.rel='noopener noreferrer';status.append(link);
  const rankLink=el('a','Officiële PDC rankings ↗');rankLink.href=PDC_RANK_URL;rankLink.target='_blank';rankLink.rel='noopener noreferrer';status.append(rankLink);
  const calendarLink=el('a','Officiële PDC-kalender ↗');calendarLink.href=PDC_CALENDAR_URL;calendarLink.target='_blank';calendarLink.rel='noopener noreferrer';status.append(calendarLink);
 }
 function noData(titleText,bodyText){const box=el('div',undefined,'pdc17-empty');box.append(el('strong',titleText),el('p',bodyText,'muted'));return box;}
 function sourceCard(titleText,bodyText,url,label){
  const card=el('article',undefined,'pdc17-source-card');
  card.append(el('small','GRATIS · OFFICIËLE BRON','kicker'),el('h4',titleText),el('p',bodyText,'muted'));
  const link=el('a',label+' ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.className='pdc17-source-link';
  card.append(link);return card;
 }
 function eventType(m){if(m.eventType==='euro'||m.eventType==='major')return m.eventType;const s=(m.eventName||m.competition||'').toLowerCase();if(s.includes('european tour'))return 'euro';if(/world championship|premier league|world matchplay|uk open|world grand prix|grand slam|european championship|players championship finals|world masters|world cup|world series finals|masters/.test(s))return 'major';return 'other';}
 function renderLive(){
  const live=feed.matches.filter(m=>matchStatus(m)==='live');
  const upcoming=feed.matches.filter(m=>matchStatus(m)==='upcoming').sort((a,b)=>String(a.startTime).localeCompare(String(b.startTime)));
  content.append(el('h3','Live wedstrijden'),el('p','De ingebouwde scorefeed is niet gekoppeld in de gratis versie. Gebruik de officiële PDC-livescores voor actuele wedstrijden.','muted'));
  if(live.length){for(const m of live)content.append(matchCard(el,btn,m));}
  else content.append(noData('Geen geverifieerde livewedstrijd gevonden','Er zijn geen livegegevens ingeladen. Open de officiële PDC-livescores via de link hierboven.'));
  if(upcoming.length){content.append(el('h3','Binnenkort'),...upcoming.slice(0,5).map(m=>matchCard(el,btn,m,'compact')));}
 }
 function renderSchedule(){
  content.append(el('h3','Toernooiprogramma'),el('p','Programma van PDC Majors en European Tours. De officiële PDC-pagina is de gratis bron voor actuele informatie.','muted'));
  const controls=el('div',undefined,'pdc17-filters'),kind=el('select');kind.add(new Option('Alle toernooien','all'));kind.add(new Option('Majors','major'));kind.add(new Option('European Tour','euro'));kind.value=scheduleFilter;kind.onchange=()=>{scheduleFilter=kind.value;renderContent();};
  const date=el('input');date.type='date';date.value=dateFilter;date.setAttribute('aria-label','Filter op datum');date.onchange=()=>{dateFilter=date.value;renderContent();};
  controls.append(kind,date);content.append(controls);
  const rows=[...calendar.matches,...feed.matches].filter((m,i,a)=>a.findIndex(x=>x.id===m.id)===i).filter(m=>eventType(m)!=='other').filter(m=>matchStatus(m)!=='finished').filter(m=>scheduleFilter==='all'||eventType(m)===scheduleFilter).filter(m=>!dateFilter||String(m.startTime||'').startsWith(dateFilter)).sort((a,b)=>String(a.startTime).localeCompare(String(b.startTime)));
  if(!rows.length)content.append(noData('Programma nog niet ingeladen','Er is geen betrouwbare gratis kalenderfeed die we zonder toestemming mogen kopiëren. Check het programma rechtstreeks bij de PDC.'),sourceCard('PDC-kalender','Bekijk de officiële toernooikalender en sessie-informatie.','https://livescores.pdc.tv/calendar','Open PDC-kalender'));
  else for(const m of rows)content.append(matchCard(el,btn,m,'compact'));
 }
 function renderResults(){
  const rows=[...calendar.matches,...feed.matches].filter((m,i,a)=>a.findIndex(x=>x.id===m.id)===i).filter(m=>matchStatus(m)==='finished').sort((a,b)=>String(b.startTime).localeCompare(String(a.startTime)));
  content.append(el('h3','Recente uitslagen'),el('p','Afgeronde wedstrijden met eindstand en beschikbare statistieken.','muted'));
  if(!rows.length)content.append(noData('Nog geen uitslagen in DartVibesNL','Zonder een vrije, toegestane uitslagenfeed kunnen we uitslagen niet automatisch overnemen. Bekijk de officiële bron.'),sourceCard('Officiële PDC-uitslagen','De PDC Live Centre bevat de officiële uitslagen zodra wedstrijden zijn afgerond.','https://livescores.pdc.tv/','Bekijk uitslagen'));
  else for(const m of rows)content.append(matchCard(el,btn,m));
 }
 function renderRankings(){
  content.append(el('h3','PDC Order of Merit'),el('p','Officiële wereldranglijst met rankingpositie en prijzengeld.','muted'));
  const search=el('input');search.type='search';search.placeholder='Zoek een speler…';search.value=rankingSearch;search.setAttribute('aria-label','Zoek speler');search.oninput=()=>{rankingSearch=search.value;renderContent();};
  content.append(search);
  const rows=feed.rankings.filter(p=>!rankingSearch||String(p.name||'').toLowerCase().includes(rankingSearch.toLowerCase()));
  if(!rows.length)content.append(noData('Ranking nog niet beschikbaar','De gratis rankingfeed is nog niet geconfigureerd. Laat de eigenaar van DartVibesNL de API-sleutel veilig als GitHub Actions-secret DARTSAPI_KEY instellen. Daarna wordt de ranking automatisch ingeladen.'),sourceCard('Officiële PDC Order of Merit','Bekijk de actuele wereldranglijst en prijzengelden rechtstreeks bij de PDC.','https://www.pdc.tv/rankings','Open PDC-rankings'));
  else{
   const table=el('div',undefined,'pdc17-ranking-list');
   for(const p of rows){const row=el('div',undefined,'pdc17-ranking-row');row.append(el('strong','#'+text(p.rank)),playerView(el,p,true),el('strong',money(p.prizeMoney)));table.append(row);}
   content.append(table);
  }
 }
 function renderPlayers(){
  content.append(el('h3','PDC spelers'),el('p','Spelers uit de officiële wedstrijd- en rankingfeed. Portretfoto’s worden gezocht bij Wikimedia Commons; licentie en fotograaf worden bij de foto vermeld.','muted'));
  const search=el('input');search.type='search';search.placeholder='Zoek speler…';search.value=playerSearch;search.setAttribute('aria-label','Zoek speler');search.oninput=()=>{playerSearch=search.value;renderContent();};
  content.append(search);
  const map=new Map();
  for(const p of feed.rankings)map.set(p.id||p.name,p);
  for(const m of [...feed.matches,...calendar.matches])for(const p of [m.home,m.away])if(p?.name&&!map.has(p.id||p.name))map.set(p.id||p.name,p);
  const players=[...map.values()].filter(p=>!playerSearch||String(p.name||'').toLowerCase().includes(playerSearch.toLowerCase())).sort((a,b)=>number(a.rank,9999)-number(b.rank,9999));
  if(!players.length)content.append(noData('Spelerslijst nog niet ingeladen','Spelers worden pas getoond wanneer een betrouwbare, toegestane databron beschikbaar is. Portretfoto’s uit Wikimedia Commons worden alleen gebruikt als de licentie vermeld kan worden.'),sourceCard('PDC-spelers en profielen','De PDC-site bevat spelersinformatie en officiële profielen.','https://www.pdc.tv/players','Bekijk PDC-spelers'));
  else{const grid=el('div',undefined,'pdc17-player-grid');for(const p of players.slice(0,60)){const card=el('article',undefined,'pdc17-player-card');card.append(playerView(el,p));const st=statsOf(p);const stats=el('div',undefined,'pdc17-player-stats');stats.append(el('span','3-dart avg '+fmtAvg(st.average3)),el('span','Hoogste finish '+text(st.highestFinish)));card.append(stats);grid.append(card);}content.append(grid);}
 }
 function renderContent(){
  tabs.replaceChildren();content.replaceChildren();
  for(const [key,label] of TABS){const control=btn(label,()=>{active=key;renderContent();},active===key?'primary':'');control.setAttribute('aria-pressed',String(active===key));tabs.append(control);}
  if(active==='live')renderLive();else if(active==='schedule')renderSchedule();else if(active==='results')renderResults();else if(active==='rankings')renderRankings();else renderPlayers();
 }
 page.append(header,status,tabs,content);root.append(page);
 statusRender();renderContent();
 fetch('./data/pdc-rankings.json?updated='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Rankingbestand nog niet beschikbaar');return r.json();}).then(data=>{if(!Array.isArray(data.rankings))throw new Error('Ongeldige rankinggegevens');feed.rankings=data.rankings.map(cleanPlayer);feed.updatedAt=data.updatedAt||data.dataAsOf||null;feed.source=data.source||'Darts API';statusRender();renderContent();}).catch(()=>{});
}

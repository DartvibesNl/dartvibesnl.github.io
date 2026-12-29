import fs from 'node:fs/promises';
import path from 'node:path';

const KEY=process.env.SPORTRADAR_API_KEY;
const ACCESS=process.env.SPORTRADAR_ACCESS_LEVEL||'production';
const MODE=process.env.PDC_FEED_MODE||'live';
const ROOT=`https://api.sportradar.com/darts/${ACCESS}/v2/en`;
const OUT=MODE==='calendar'?'data/pdc-calendar.json':'data/pdc-live.json';
if(!KEY){console.log('SPORTRADAR_API_KEY is not configured; leaving the existing feed untouched.');process.exit(0);}
const now=new Date();
const isoDay=d=>d.toISOString().slice(0,10);
async function get(url){
 const r=await fetch(url,{headers:{accept:'application/json','x-api-key':KEY},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw new Error('Sportradar '+r.status+' for '+url);
 return r.json();
}
async function daily(date){
 const url=ROOT+'/schedules/'+date+'/summaries.json?start=0&limit=200';
 const raw=await get(url);
 return Array.isArray(raw.summaries)?raw.summaries:Array.isArray(raw.sport_events)?raw.sport_events:[];
}
function inferType(name){
 const n=String(name||'').toLowerCase();
 if(n.includes('european tour'))return 'euro';
 if(/world championship|premier league|world matchplay|uk open|world grand prix|grand slam|european championship|players championship finals|world masters|world cup|world series finals|masters/.test(n))return 'major';
 return 'other';
}
function statsOf(c){
 const s=c?.statistics||{};
 return {
  average3:s.average_3_darts??s.average3??null,
  highestFinish:s.highest_checkout??null,
  scores180:s.scores_180s??null,
  scores140:s.scores_140s_plus??null,
  scores100:s.scores_100s_plus??null,
  checkoutPercentage:s.checkout_percentage??null,
  checkouts:s.checkouts??null
 };
}
function playerOf(c){
 if(!c)return null;
 return {id:c.id||'',name:String(c.name||'').replace(/,\s*/g,' '),country:c.country||c.country_name||c.nationality||c.country_code||'',rank:null,prizeMoney:null,stats:statsOf(c)};
}
function mapDaily(row){
 const event=row.sport_event||row;
 const ctx=row.sport_event_context||{};
 const status=row.sport_event_status||{};
 const competitors=event.competitors||row.competitors||[];
 const home=competitors.find(c=>c.qualifier==='home')||competitors[0];
 const away=competitors.find(c=>c.qualifier==='away')||competitors[1];
 const competition=ctx.competition?.name||ctx.season?.name||event.name||'PDC';
 const eventName=ctx.season?.name||competition;
 const round=ctx.round?.name||ctx.stage?.phase||'';
 return {
  id:event.id||'',
  competition,
  eventName,
  eventType:inferType(eventName+' '+competition),
  round,
  startTime:event.start_time||event.scheduled||null,
  status:status.status||status.match_status||'upcoming',
  matchStatus:status.match_status||null,
  score:{home:status.home_score??null,away:status.away_score??null},
  winnerId:status.winner_id||null,
  bestOf:event.mode?.best_of||ctx.mode?.best_of||null,
  home:playerOf(home),
  away:playerOf(away),
  statsAvailable:!!(home?.statistics||away?.statistics),
  timeline:[]
 };
}
function rankingArrays(root){
 const found=[];
 const walk=(v,depth=0)=>{
  if(!v||typeof v!=='object'||depth>7)return;
  if(Array.isArray(v)){
   if(v.length&&v.some(x=>x&&typeof x==='object'&&x.competitor&&(x.rank!==undefined||x.prize_money!==undefined)))found.push(v);
   for(const x of v)walk(x,depth+1);
  }else for(const x of Object.values(v))walk(x,depth+1);
 };
 walk(root);return found;
}
function mapRankings(raw){
 const rows=rankingArrays(raw).sort((a,b)=>b.length-a.length)[0]||[];
 return rows.map(row=>{
  const c=row.competitor||{};
  return {id:c.id||'',name:String(c.name||'').replace(/,\s*/g,' '),country:c.country||c.country_name||c.country_code||'',rank:Number(row.rank)||null,prizeMoney:Number(row.prize_money??row.points)||null,stats:{}};
 }).filter(x=>x.name).sort((a,b)=>(a.rank||99999)-(b.rank||99999));
}
function timelineArray(raw){return Array.isArray(raw.timeline)?raw.timeline:Array.isArray(raw.timeline?.events)?raw.timeline.events:Array.isArray(raw.events)?raw.events:[];}
function deriveFromTimeline(events,side){
 let period=0;
 const periods=new Map();
 for(const event of events){
  if(event.type==='period_start'){period++;continue;}
  if(event.type!=='dart'||event.competitor!==side||!Number.isFinite(Number(event.dart_score_total)))continue;
  const key=event.period!==undefined&&event.period!==null?String(event.period):String(period);
  if(key==='0')continue;
  if(!periods.has(key))periods.set(key,[]);
  periods.get(key).push(event);
 }
 const nine=[],completedLegs=[];
 for(const arr of periods.values()){
  arr.sort((a,b)=>String(a.time||'').localeCompare(String(b.time||'')));
  const end=arr.findIndex(e=>e.is_gameshot===true);
  if(end>=0){
   const count=end+1;
   completedLegs.push(count);
   if(count>=9)nine.push(arr.slice(0,9).reduce((sum,e)=>sum+Number(e.dart_score_total),0)/3);
  }
 }
 return {
  average9:nine.length?Number((nine.reduce((a,b)=>a+b,0)/nine.length).toFixed(2)):null,
  minDarts:completedLegs.length?Math.min(...completedLegs):null
 };
}
function enrich(m,summary,timeline){
 const competitors=summary.competitors||summary.sport_event?.competitors||summary.sport_event_status?.competitors||[];
 for(const c of competitors){
  const side=c.qualifier==='home'?'home':c.qualifier==='away'?'away':null;
  if(!side)continue;
  const stats=statsOf(c);
  m[side]={...(m[side]||{}),stats:{...(m[side]?.stats||{}),...stats}};
 }
 const events=timelineArray(timeline).slice().sort((a,b)=>String(a.time||'').localeCompare(String(b.time||'')));
 if(events.length){
  m.timeline=events.map(e=>({
   type:e.type,competitor:e.competitor,period:e.period,
   dart_score:e.dart_score,dart_score_multiplier:e.dart_score_multiplier,
   dart_score_total:e.dart_score_total,is_bust:!!e.is_bust,
   is_checkout_attempt:!!e.is_checkout_attempt,is_gameshot:!!e.is_gameshot,
   home_score:e.home_score,away_score:e.away_score,time:e.time
  }));
  for(const side of ['home','away']){
   const derived=deriveFromTimeline(events,side);
   m[side].stats={...(m[side].stats||{}),average9:derived.average9,minDarts:derived.minDarts};
  }
 }
 const status=summary.sport_event_status||{};
 if(status.home_score!==undefined)m.score.home=status.home_score;
 if(status.away_score!==undefined)m.score.away=status.away_score;
 if(status.status)m.status=status.status;
 return m;
}
async function attachLiveDetails(matches,previousMatches=[]){
 const previous=new Map(previousMatches.map(m=>[m.id,m]));
 for(const m of matches){
  const old=previous.get(m.id);
  if(old?.timeline?.length){m.timeline=old.timeline;m.timelineCheckedAt=old.timelineCheckedAt||old.updatedAt||null;}
  else if(old?.timelineCheckedAt)m.timelineCheckedAt=old.timelineCheckedAt;
  if(m.home&&old?.home?.stats){const merged={...old.home.stats};for(const [k,v] of Object.entries(m.home.stats||{}))if(v!==null&&v!==undefined)merged[k]=v;m.home.stats=merged;}
  if(m.away&&old?.away?.stats){const merged={...old.away.stats};for(const [k,v] of Object.entries(m.away.stats||{}))if(v!==null&&v!==undefined)merged[k]=v;m.away.stats=merged;}
 }
 const candidates=matches.filter(m=>{
  const state=String(m.status).toLowerCase();
  if(['live','inprogress','in_progress','started'].includes(state))return true;
  if(!['ended','closed','complete','completed','finished'].includes(state)||m.timeline?.length)return false;
  return !m.timelineCheckedAt||now-new Date(m.timelineCheckedAt)>60*60*1000;
 }).slice(0,12);
 for(let i=0;i<candidates.length;i+=3){
  await Promise.all(candidates.slice(i,i+3).map(async m=>{
   try{
    const [summary,timeline]=await Promise.all([
     get(ROOT+'/sport_events/'+encodeURIComponent(m.id)+'/summary.json'),
     get(ROOT+'/sport_events/'+encodeURIComponent(m.id)+'/timeline.json')
    ]);
    enrich(m,summary,timeline);
   }catch(e){console.warn('Could not enrich event',m.id,e.message);}
   m.timelineCheckedAt=now.toISOString();
  }));
 }
}
async function writeJson(file,data){
 await fs.mkdir(path.dirname(file),{recursive:true});
 await fs.writeFile(file,JSON.stringify(data,null,2)+'\n','utf8');
}
if(MODE==='calendar'){
 const raw=await get(ROOT+'/seasons.json');
 const seasons=Array.isArray(raw.seasons)?raw.seasons:[];
 const cutoff=new Date(now);cutoff.setUTCDate(cutoff.getUTCDate()-365);
 const relevant=seasons.filter(season=>{
  const name=season.name||season.competition?.name||'';
  const end=season.end_date?new Date(season.end_date):null;
  return !season.disabled&&inferType(name)!=='other'&&(!end||Number.isNaN(end.getTime())||end>=cutoff);
 });
 const collected=[];
 for(const season of relevant){
  let start=0;
  while(true){
   const url=ROOT+'/seasons/'+encodeURIComponent(season.id)+'/summaries.json?start='+start+'&limit=100';
   try{
    const response=await get(url);
    const rows=Array.isArray(response.summaries)?response.summaries:Array.isArray(response.sport_events)?response.sport_events:[];
    collected.push(...rows);
    if(rows.length<100)break;
    start+=rows.length;
    if(start>=1000)break;
   }catch(e){console.warn('Season schedule skipped',season.name||season.id,e.message);break;}
  }
 }
 let matches=collected.map(mapDaily).filter(m=>m.id&&m.eventType!=='other');
 if(!matches.length){
  console.warn('Season summaries returned no matching PDC events; using a 30-day daily-summary fallback.');
  const days=Number(process.env.PDC_CALENDAR_DAYS||30);
  const dates=Array.from({length:days},(_,i)=>{const d=new Date(now);d.setUTCDate(d.getUTCDate()+i);return isoDay(d);});
  const chunks=[];
  for(const d of dates){try{chunks.push(await daily(d));}catch(e){console.warn('Calendar date skipped',d,e.message);chunks.push([]);}}
  matches=chunks.flat().map(mapDaily).filter(m=>m.id&&m.eventType!=='other');
 }
 const unique=[...new Map(matches.map(m=>[m.id,m])).values()].sort((a,b)=>String(a.startTime).localeCompare(String(b.startTime)));
 await writeJson(OUT,{schemaVersion:1,source:'Sportradar Darts API',updatedAt:now.toISOString(),seasonCount:relevant.length,matches:unique});
 console.log('Wrote',unique.length,'matches from',relevant.length,'PDC competition seasons.');
}else{
 const yesterday=new Date(now);yesterday.setUTCDate(yesterday.getUTCDate()-1);
 const [previousRows,todayRows]=await Promise.all([daily(isoDay(yesterday)),daily(isoDay(now))]);
 const matches=[...previousRows,...todayRows].map(mapDaily).filter(m=>m.id);
 matches.sort((a,b)=>{const rank=m=>String(m.status).toLowerCase()==='live'?0:['ended','closed','complete','completed','finished'].includes(String(m.status).toLowerCase())?1:2;return rank(a)-rank(b)||(rank(a)===1?String(b.startTime).localeCompare(String(a.startTime)):String(a.startTime).localeCompare(String(b.startTime)));});
 let previousMatches=[];try{previousMatches=JSON.parse(await fs.readFile('data/pdc-live.json','utf8')).matches||[];}catch{}
 await attachLiveDetails(matches,previousMatches);
 let rankings=[];
 try{
  const existing=JSON.parse(await fs.readFile('data/pdc-live.json','utf8'));
  const age=existing.rankingsUpdatedAt?now-new Date(existing.rankingsUpdatedAt):Infinity;
  if(Array.isArray(existing.rankings)&&age<6*60*60*1000)rankings=existing.rankings;
 }catch{}
 let rankingsUpdatedAt=null;
 if(!rankings.length){
  try{const raw=await get(ROOT+'/rankings.json');rankings=mapRankings(raw);rankingsUpdatedAt=now.toISOString();}
  catch(e){console.warn('Rankings unavailable:',e.message);}
 }
 if(!rankingsUpdatedAt){
  try{const existing=JSON.parse(await fs.readFile('data/pdc-live.json','utf8'));rankingsUpdatedAt=existing.rankingsUpdatedAt||existing.updatedAt||null;}catch{}
 }
 await writeJson(OUT,{schemaVersion:1,source:'Sportradar Darts API',updatedAt:now.toISOString(),rankingsUpdatedAt,matches,rankings});
 console.log('Wrote',matches.length,'daily matches and',rankings.length,'ranking rows.');
}

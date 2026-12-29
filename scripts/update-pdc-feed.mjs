import fs from 'node:fs/promises';
import path from 'node:path';

const API='https://api.dartsapi.com/v1';
const KEY=process.env.DARTS_API_KEY;
const now=new Date();
const day=d=>d.toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+n);return x;};
const roundLabel=value=>String(value||'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const eventType=name=>{
 const n=String(name||'').toLowerCase();
 if(n.includes('european tour'))return 'euro';
 if(/world championship|premier league|world matchplay|world grand prix|uk open|grand slam|european championship|players championship finals|world masters|world series finals|the masters/.test(n))return 'major';
 return 'other';
};
async function get(endpoint){
 const response=await fetch(API+endpoint,{headers:{accept:'application/json',authorization:'Bearer '+KEY},signal:AbortSignal.timeout(20000)});
 if(!response.ok){
  const detail=(await response.text()).slice(0,300);
  throw new Error('Darts API '+response.status+' for '+endpoint+': '+detail);
 }
 return response.json();
}
function player(value={}){
 return {
  id:value.player_id||value.id||'',
  name:String(value.name||'').trim(),
  country:value.country||value.country_code||value.nationality||'',
  rank:null,prizeMoney:null,stats:{}
 };
}
function mapResult(row){
 const winner=player(row.winner),loser=player(row.loser);
 const eventName=row.event?.name||'PDC';
 return {
  id:row.match_id||'',
  competition:eventName,eventName,
  eventType:eventType(eventName),
  round:roundLabel(row.round),
  startTime:row.starts_at||row.finished_at||row.played_on||null,
  status:'finished',
  resultStatus:row.result_status||'final',
  resultConfirmed:row.result_confirmed??null,
  score:{home:row.winner?.score??null,away:row.loser?.score??null},
  winnerId:winner.id,
  home:winner,away:loser,
  statsAvailable:false,
  timeline:[],
  sourceRecord:row.record||'result_only'
 };
}
function mapRanking(row,index){
 const p=row.player||row.competitor||row;
 const position=Number(row.position??row.rank??row.place??index+1);
 return {
  id:p.player_id||p.id||'',
  name:String(p.name||row.name||'').trim(),
  country:p.country||p.country_code||p.nationality||'',
  rank:Number.isFinite(position)?position:index+1,
  prizeMoney:Number(row.prize_money??row.ranking_prize_money??p.prize_money)||null,
  stats:{}
 };
}
function mapEvent(row){
 const name=String(row.name||'');
 return {
  id:row.event_id||'',
  competitionId:row.competition_id||null,
  eventName:name,
  name,
  eventType:eventType(name),
  date:row.date||null,
  startTime:row.date||null,
  organiser:row.organiser||'pdc',
  tier:row.tier||null,
  matches:row.matches??null,
  status:row.status||'scheduled'
 };
}
async function writeJson(file,data){
 await fs.mkdir(path.dirname(file),{recursive:true});
 await fs.writeFile(file,JSON.stringify(data,null,2)+'\n','utf8');
}
async function previous(file){
 try{return JSON.parse(await fs.readFile(file,'utf8'));}catch{return null;}
}
if(!KEY){
 console.log('DARTS_API_KEY is not configured. Free feed was not requested; existing data is left untouched.');
 process.exit(0);
}

const livePath='data/pdc-live.json';
const calendarPath='data/pdc-calendar.json';
const oldLive=await previous(livePath);
const oldCalendar=await previous(calendarPath);
const errors=[];

let results=oldLive?.matches||[];
let rankings=oldLive?.rankings||[];
let resultDate=null,rankingDate=oldLive?.rankingDate||null;
try{
 const raw=await get('/results/yesterday?organiser=pdc&limit=200');
 results=(Array.isArray(raw.data)?raw.data:[]).map(mapResult).filter(m=>m.id&&m.eventType!=='other');
 resultDate=raw.meta?.window?.date||raw.meta?.date||day(addDays(now,-1));
 console.log('Loaded',results.length,'PDC results for',resultDate);
}catch(error){errors.push(error.message);console.warn(error.message);}

try{
 const raw=await get('/order-of-merit');
 const rows=Array.isArray(raw.data?.table)?raw.data.table:Array.isArray(raw.table)?raw.table:[];
 rankings=rows.map(mapRanking).filter(p=>p.name).sort((a,b)=>a.rank-b.rank);
 rankingDate=raw.data?.date||raw.date||day(addDays(now,-1));
 console.log('Loaded',rankings.length,'Order of Merit entries for',rankingDate);
}catch(error){errors.push(error.message);console.warn(error.message);}

if(!results.length&&!rankings.length&&!oldLive){
 throw new Error('The free API returned no usable data. No empty feed was written. '+errors.join(' | '));
}
await writeJson(livePath,{
 schemaVersion:2,
 source:'Darts API · free key',
 updatedAt:now.toISOString(),
 resultDate,
 rankingDate,
 limitations:{
  liveScores:false,
  upcomingFixtures:false,
  matchStatistics:false,
  note:'The free plan supplies yesterday’s results and the PDC Order of Merit. It does not include live scores, upcoming match fixtures or full match statistics.'
 },
 matches:results,
 rankings
});

let events=oldCalendar?.events||[];
let calendarDate=oldCalendar?.calendarDate||null;
try{
 const from=day(now),to=day(addDays(now,365));
 const raw=await get('/calendar?'+new URLSearchParams({from,to,organiser:'pdc',status:'scheduled',limit:'200'}).toString());
 events=(Array.isArray(raw.data)?raw.data:[]).map(mapEvent).filter(e=>e.id&&e.eventType!=='other');
 calendarDate=raw.meta?.data_as_of||now.toISOString();
 console.log('Loaded',events.length,'upcoming PDC major / European Tour events.');
}catch(error){errors.push(error.message);console.warn(error.message);}

await writeJson(calendarPath,{
 schemaVersion:2,
 source:'Darts API · free key',
 updatedAt:now.toISOString(),
 calendarDate,
 limitations:{matchFixtures:false,note:'This free calendar lists tournament dates, not individual player-vs-player fixtures.'},
 events
});

if(errors.length)console.warn('Feed completed with warnings:',errors.join(' | '));

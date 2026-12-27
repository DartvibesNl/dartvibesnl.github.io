import {calculateStatistics,comparableLegs} from '../statistics/engine.js';
import {localDay} from './performance.js';
import {liveReport} from '../integration/live.js';

const goals=['auto','doubles','scoring','finishing','variation'];
const steps={
 doubles:['bob','121','solo'],scoring:['road122','score','solo'],
 finishing:['121','170','bob'],variation:['road122','121','solo'],
 balanced:['road122','bob','121']
};
export const taskNames={bob:'Bob’s 27',121:'121 Challenge',solo:'501 toepassen',road122:'Road to 10',score:'9 min 60+',170:'170 Big Fish'};
const key=profile=>{
 if(typeof profile!=='string'||!/^[A-Za-z0-9_-]+$/.test(profile))throw Error('Ongeldig profiel.');
 return 'dartvibesnl-history'+(profile==='default'?'':'-p-'+profile)+'-intelligence132';
};
const count=n=>Number.isSafeInteger(n)&&n>=0;
const timestamp=t=>Number.isSafeInteger(t)&&t>0;
const iso=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s?Date.parse(s):null;
function cleanStats(s){return {legs:s.legs,average:s.average,doubleRate:s.doubleRate,doubleAttempts:s.doubleAttempts};}
function datedLegs(snapshot,profile,now){return comparableLegs(snapshot,profile).legs.map(x=>x.leg).filter(l=>timestamp(l.timestamp)&&l.timestamp<=now).sort((a,b)=>b.timestamp-a.timestamp||a.id.localeCompare(b.id));}
function sample(snapshot,profile,legs){return cleanStats(calculateStatistics({...snapshot,legs},profile));}
export function createPlan(snapshot,profile,goal='auto',now=Date.now()){
 key(profile);if(!goals.includes(goal)||!timestamp(now))throw Error('Ongeldig trainingsplan.');
 const report=liveReport(snapshot,profile,30,goal,localDay(new Date(now)));
 const baseline=sample(snapshot,profile,datedLegs(snapshot,profile,now).slice(0,10));
 return {version:1,profile,created:now,goal,focus:report.coach.focus,evidence:report.coach.evidence,baseline,steps:[...steps[report.coach.focus]],manual:[]};
}
function validPlan(p,profile){
 const b=p?.baseline;
 return p?.version===1&&p.profile===profile&&timestamp(p.created)&&goals.includes(p.goal)&&Object.hasOwn(steps,p.focus)
 &&JSON.stringify(p.steps)===JSON.stringify(steps[p.focus])&&Array.isArray(p.evidence)&&p.evidence.length<=10&&p.evidence.every(x=>typeof x==='string'&&x.length<=500)
 &&b&&count(b.legs)&&b.legs<=10&&count(b.doubleAttempts)&&[b.average,b.doubleRate].every(x=>x===null||Number.isFinite(x)&&x>=0&&x<=180)
 &&Array.isArray(p.manual)&&new Set(p.manual).size===p.manual.length&&p.manual.every(x=>p.steps.includes(x)&&!['road122','121','solo'].includes(x));
}
export function readPlan(storage,profile){
 const raw=storage.getItem(key(profile));if(raw===null)return null;
 let p;try{p=JSON.parse(raw);}catch{throw Error('Trainingsplan onleesbaar; bestaande gegevens zijn niet gewijzigd.');}
 if(!validPlan(p,profile))throw Error('Trainingsplan ongeldig; bestaande gegevens zijn niet gewijzigd.');
 return p;
}
export function savePlan(storage,profile,plan){
 if(!validPlan(plan,profile))throw Error('Ongeldig trainingsplan.');
 storage.setItem(key(profile),JSON.stringify(plan));return plan;
}
export function markManual(plan,id,done){
 if(!plan.steps.includes(id)||['road122','121','solo'].includes(id))throw Error('Deze oefening wordt automatisch bijgehouden.');
 return {...plan,manual:[...new Set([...plan.manual.filter(x=>x!==id),...(done?[id]:[])])]};
}
function trainingRecords(snapshot,profile,from,to){
 const candidates=[];
 for(const t of snapshot.trainingSessions??[]){
  if(t.profileId!==profile)continue;
  const r=t.record,at=iso(r?.date);
  if(at===null||at<=from||at>to)continue;
  if(t.sourceKey===key(profile).replace(/-intelligence132$/,'-road122')&&Number.isInteger(r.number)&&r.number>=1&&r.number<=20&&count(r.goal)&&r.goal>=10&&r.goal<=1000&&count(r.points)&&r.points>=r.goal&&r.points<=r.goal+2&&count(r.darts)&&r.darts>=Math.ceil(r.goal/3)){
   candidates.push({id:'road:'+r.date,kind:'road122',record:r});
  }
  if(t.sourceKey===key(profile).replace(/-intelligence132$/,'-training62')&&r.kind==='121'&&typeof r.id==='string'&&r.id&&Array.isArray(r.rounds)&&r.rounds.length&&r.rounds.every(x=>Number.isInteger(x.target)&&x.target>=2&&x.target<=170&&typeof x.win==='boolean'&&Number.isInteger(x.darts)&&x.darts>=1&&x.darts<=12)){
   candidates.push({id:'121:'+r.id,kind:'121',record:r});
  }
 }
 const counts=new Map();for(const t of candidates)counts.set(t.id,(counts.get(t.id)||0)+1);
 return candidates.filter(t=>counts.get(t.id)===1);
}
export function planProgress(snapshot,profile,plan,now=Date.now()){
 if(!validPlan(plan,profile))throw Error('Ongeldig trainingsplan.');
 const records=trainingRecords(snapshot,profile,plan.created,now),legs=datedLegs(snapshot,profile,now).filter(l=>l.timestamp>plan.created);
 const current=sample(snapshot,profile,legs.slice(0,10));
 const road=records.filter(r=>r.kind==='road122'),finishes=records.filter(r=>r.kind==='121');
 const rounds=finishes.flatMap(r=>r.record.rounds),wins=rounds.filter(r=>r.win);
 const items=plan.steps.map(id=>{
  if(id==='road122')return {id,done:road.length>0,detail:road.length+' afgeronde sessies',automatic:true};
  if(id==='121')return {id,done:finishes.length>0,detail:finishes.length+' sessies · '+wins.length+'/'+rounds.length+' finishes',automatic:true};
  if(id==='solo')return {id,done:legs.length>0,detail:legs.length+' vergelijkbare 501-legs (solo of wedstrijd)',automatic:true};
  return {id,done:plan.manual.includes(id),detail:'Zelf afvinken; geen betrouwbare tijdregistratie',automatic:false};
 });
 const delta=plan.baseline.legs>=5&&current.legs>=5?current.average-plan.baseline.average:null;
 return {items,completed:items.filter(i=>i.done).length,current,delta,roadCount:road.length,checkout:{sessions:finishes.length,attempts:rounds.length,wins:wins.length,highest:wins.length?Math.max(...wins.map(x=>x.target)):null}};
}
export function careerEvidence(snapshot,profile,careerId){
 const rows=(snapshot.careerResults??[]).filter(r=>r.profileId===profile&&(!careerId||r.careerId===careerId)&&(r.record?.a==='P'||r.record?.b==='P'));
 return {physical:rows.filter(r=>r.origin==='career-physical-entry').length,digital:rows.filter(r=>r.origin==='career-digital').length,unknown:rows.filter(r=>!['career-physical-entry','career-digital'].includes(r.origin)).length};
}

// A suggestion, never a new score or evidence of accuracy. Use valid completed sessions only.
export function adaptiveTraining(snapshot,profile,now=Date.now()){
 const recent=trainingRecords(snapshot,profile,now-30*86400000,now),road=recent.filter(t=>t.kind==='road122'&&t.record.goal===10&&[19,20].includes(t.record.number));
 const roadRows=[20,19].map(number=>{const rows=road.filter(t=>t.record.number===number);return {number,sessions:rows.length,average:rows.length?rows.reduce((sum,t)=>sum+t.record.darts,0)/rows.length:null};});
 const enough=roadRows.every(r=>r.sessions>=3),selected=enough?[...roadRows].sort((a,b)=>b.average-a.average||b.number-a.number)[0]:[...roadRows].sort((a,b)=>a.sessions-b.sessions||b.number-a.number)[0];
 const finish=new Map(),bogeys=new Set([159,162,163,165,166,168,169]);
 for(const r of recent.filter(t=>t.kind==='121').flatMap(t=>t.record.rounds)){if(bogeys.has(r.target))continue;const x=finish.get(r.target)??{target:r.target,attempts:0,wins:0};x.attempts++;x.wins+=Number(r.win);finish.set(r.target,x);}
 const weakest=[...finish.values()].filter(r=>r.attempts>=5&&r.wins/r.attempts<.7).sort((a,b)=>a.wins/a.attempts-b.wins/b.attempts||b.attempts-a.attempts||a.target-b.target)[0]??null;
 return {road:{number:selected.number,goal:10,rows:roadRows,enough},checkout:weakest};
}

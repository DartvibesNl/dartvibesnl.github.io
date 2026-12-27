import {calculateStatistics,comparableLegs} from '../statistics/engine.js';
const DAY=86400000;
export function dayOf(value){
  if(typeof value!=='string')return null;
  let m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value),y,mo,d;
  if(m){[,y,mo,d]=m.map(Number);}else{
    m=/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(value);
    if(!m)return null;[,d,mo,y]=m.map(Number);
  }
  if(y<1900||y>9999||mo<1||mo>12||d<1||d>31)return null;
  const t=Date.UTC(y,mo-1,d),dt=new Date(t);
  return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d?t/DAY:null;
}
export function localDay(date=new Date()){
  return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY;
}
export function slicePeriod(snapshot,profileId,from,to){
  // Quarantine duplicate IDs across the entire snapshot before filtering dates.
  const rows=comparableLegs(snapshot,profileId).legs.map(x=>x.leg);
  const legs=rows.filter(l=>{const day=dayOf(l.date);return day!==null&&day>=from&&day<=to;});
  return {...snapshot,legs};
}
export function periodReport(snapshot,profileId,days,now=localDay()){
  const all=calculateStatistics(snapshot,profileId);
  if(days===0)return {current:all,previous:null,delta:null,unknownDates:comparableLegs(snapshot,profileId).legs.filter(x=>dayOf(x.leg.date)===null).length,trend:[]};
  if(![1,7,30,90,365].includes(days)||!Number.isInteger(now))throw Error('Ongeldige periode.');
  const current=calculateStatistics(slicePeriod(snapshot,profileId,now-days+1,now),profileId);
  const previous=calculateStatistics(slicePeriod(snapshot,profileId,now-days*2+1,now-days),profileId);
  const trend=[];const step=Math.ceil(days/10);
  for(let start=now-days+1;start<=now;start+=step){
    const end=Math.min(now,start+step-1),s=calculateStatistics(slicePeriod(snapshot,profileId,start,end),profileId);
    trend.push({label:new Date(start*DAY).toISOString().slice(5,10),average:s.average,legs:s.legs});
  }
  return {current,previous,delta:current.average===null||previous.average===null?null:current.average-previous.average,unknownDates:comparableLegs(snapshot,profileId).legs.filter(x=>dayOf(x.leg.date)===null).length,trend};
}
export function performanceLab(snapshot,profileId){
  const stats=calculateStatistics(snapshot,profileId),rows=comparableLegs(snapshot,profileId).legs;
  let visits=0,busts=0,score60=0,score100=0,opening=0,openingPoints=0,late=0,latePoints=0;
  let mean=0,m2=0,n=0;
  for(const {leg,sequence} of rows){
    const avg=leg.points*3/leg.darts;n++;const delta=avg-mean;mean+=delta/n;m2+=delta*(avg-mean);
    if(!sequence)continue;
    let seen=0;
    for(const v of sequence){
      visits++;if(v.bust)busts++;if(v.score>=60)score60++;if(v.score>=100)score100++;
      if(v.dartCount===3&&!v.bust&&v.restBefore!=null&&v.restBefore>170){if(seen<9){opening++;openingPoints+=v.score;}else{late++;latePoints+=v.score;}}
      seen+=v.dartCount;
    }
  }
  const pct=(x,y)=>y?100*x/y:null;
  return {stats,visits,bustRate:pct(busts,visits),score60Rate:pct(score60,visits),score100Rate:pct(score100,visits),legVariation:n>=2?Math.sqrt(m2/n):null,openingScoringAverage:opening?openingPoints/opening:null,lateScoringAverage:late?latePoints/late:null,opening,late,
    trainingRecords:(snapshot?.trainingSessions??[]).filter(x=>x.profileId===profileId).length};
}
export function personalCoach(lab,goal='auto'){
  const s=lab.stats;
  const options=['auto','doubles','scoring','finishing','variation'];
  if(!options.includes(goal))throw Error('Onbekend trainingsdoel.');
  const evidence=[];
  let focus=goal;
  if(focus==='auto'){
    if(s.doubleAttempts>=20&&s.doubleRate<25){focus='doubles';evidence.push('Geregistreerde dubbels: '+s.doubleHits+'/'+s.doubleAttempts+'.');}
    else if(lab.visits>=30&&lab.score60Rate<50){focus='scoring';evidence.push('60+ in minder dan de helft van de bekende beurten.');}
    else if(s.legs>=10&&lab.legVariation>=12){focus='variation';evidence.push('De geregistreerde leggemiddelden variëren sterk.');}
    else {focus='balanced';evidence.push('Onvoldoende duidelijke aanwijzingen voor één zwakte; kies een gevarieerde sessie.');}
  }else evidence.push('Door jou gekozen trainingsdoel.');
  const plans={
    doubles:['Around the clock — dubbels','121 — finishing','501 — rustig toepassen'],
    scoring:['Road to 10 — 20 en 19','9 min 60+ — één ronde','501 — scoring toepassen'],
    finishing:['121 — afwisselende finishes','170 Big Fish — checkout-routes','Dubbels — favorieten en lastige vakken'],
    variation:['Road to 10 — rustig ritme','121 — checkout-routine','501 — consistente beurten'],
    balanced:['Road to 10 — 20 en 19','Around the clock — dubbels','121 — finishing']
  };
  return {focus,evidence,drills:plans[focus],note:'Kies één of meer oefeningen naar behoefte; pauzeren of stoppen mag. Advies op basis van beperkte gegevens, geen voorspelling.'};
}

// Dated personal record progression. Group by day rather than inventing times for legacy records.
export function recordTimeline(snapshot,profile,today=localDay()){
 const buckets=new Map();let unknown=0;
 for(const {leg,sequence} of comparableLegs(snapshot,profile).legs){const day=dayOf(leg.date);if(day===null||day>today){unknown++;continue;}const rows=buckets.get(day)??[];rows.push({leg,sequence});buckets.set(day,rows);}
 let best=null,highest=null,maxes=0;const events=[],thresholds=[1,5,10,20,50,100,200,500,1000];
 for(const [day,rows] of [...buckets].sort((a,b)=>a[0]-b[0])){
  const stats=calculateStatistics({legs:rows.map(r=>r.leg),visits:rows.flatMap(r=>r.sequence??[])},profile);
  if(stats.bestLeg!==null&&(best===null||stats.bestLeg<best)){best=stats.bestLeg;events.push({day,kind:'leg',value:best});}
  if(stats.highestFinish!==null&&(highest===null||stats.highestFinish>highest)){highest=stats.highestFinish;events.push({day,kind:'finish',value:highest});}
  const before=maxes;maxes+=stats.maxes??0;for(const value of thresholds)if(before<value&&maxes>=value)events.push({day,kind:'180',value});
 }
 return {events:events.reverse(),unknown,datedLegs:[...buckets.values()].reduce((s,r)=>s+r.length,0)};
}

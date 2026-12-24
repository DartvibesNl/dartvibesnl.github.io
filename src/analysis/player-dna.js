// Player DNA is an internal, versioned sporting scale, not an official ranking.
import {comparableLegs,calculateStatistics} from '../statistics/engine.js';
import {dayOf,localDay} from './performance.js';
const DAY=86400000,asDate=d=>new Date(d*DAY);
const utc=(y,m,d)=>Date.UTC(y,m,d)/DAY;
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
export const skills=[['scoring','Scoring'],['doubles','Dubbels'],['finishing','Finishing'],['consistency','Consistentie'],['pressure','Wedstrijddruk'],['setup','Setup play']];
export const defaultDNA={period:'month',offset:0,filter:'all',from:'',to:'',compare:false,trendMetric:'overall',cardTheme:'auto'};
export function checkedDNA(v){
 const d={...defaultDNA,...v};
 return {period:['week','month','year','all','custom'].includes(d.period)?d.period:'month',offset:Number.isInteger(d.offset)&&d.offset>=0&&d.offset<=520?d.offset:0,filter:['all','match','training'].includes(d.filter)?d.filter:'all',from:dayOf(d.from)!==null?d.from:'',to:dayOf(d.to)!==null?d.to:'',compare:d.compare===true,trendMetric:['overall',...skills.map(([id])=>id)].includes(d.trendMetric)?d.trendMetric:'overall',cardTheme:['auto','gold','blue','green','purple'].includes(d.cardTheme)?d.cardTheme:'auto'};
}
export function dnaRange(settings,today=localDay()){
 const p=checkedDNA(settings),date=asDate(today),y=date.getUTCFullYear(),m=date.getUTCMonth();
 if(p.period==='all')return {from:null,to:null};
 if(p.period==='custom'){const from=dayOf(p.from),to=dayOf(p.to);if(from===null||to===null||from>to||to>today)throw Error('Kies een geldige periode tot en met vandaag.');return {from,to};}
 if(p.period==='week'){const from=today-(date.getUTCDay()+6)%7-p.offset*7;return {from,to:Math.min(today,from+6)};}
 if(p.period==='month'){const from=utc(y,m-p.offset,1);return {from,to:Math.min(today,utc(y,m-p.offset+1,1)-1)};}
 const from=utc(y-p.offset,0,1);return {from,to:Math.min(today,utc(y-p.offset+1,0,1)-1)};
}
export function previousDNA(settings,today=localDay()){
 const p=checkedDNA(settings);if(p.period==='all')return null;
 if(p.period!=='custom')return p.offset>=520?null:{...p,offset:p.offset+1};
 const {from,to}=dnaRange(p,today),span=to-from+1;
 if(asDate(from-span).getUTCFullYear()<1900)return null;
 return {...p,from:asDate(from-span).toISOString().slice(0,10),to:asDate(from-1).toISOString().slice(0,10)};
}
const curve=(value,points)=>{if(value==null)return null;if(value<=points[0][0])return points[0][1];for(let i=1;i<points.length;i++){const [x,y]=points[i],[a,b]=points[i-1];if(value<=x)return clamp(b+(y-b)*(value-a)/(x-a));}return points.at(-1)[1];};
const scoreCurve=[[0,0],[30,30],[40,45],[50,60],[60,70],[70,80],[80,87],[90,94],[100,100]];
const doubleCurve=[[0,0],[10,30],[20,50],[30,65],[40,80],[50,90],[65,100]];
const bogeys=new Set([159,162,163,165,166,168,169]);
const canFinish=n=>n>=2&&n<=170&&!bogeys.has(n);
const stat=(rating,count,min,detail)=>({rating:count>=min&&Number.isFinite(rating)?clamp(rating):null,count,min,detail});
const rate=(a,b)=>b?100*a/b:0;
export function playerDNA(snapshot,profile,settings={},today=localDay()){
 const p=checkedDNA(settings),range=dnaRange(p,today),all=comparableLegs(snapshot,profile).legs;
 const inRange=l=>{const d=dayOf(l.date);return range.from===null?(d===null||d<=today):d!==null&&d>=range.from&&d<=range.to;};
 const relevant=all.filter(({leg})=>inRange(leg)),rows=relevant.filter(({leg})=>p.filter==='all'||leg.gameType===p.filter);
 const ids=new Set(rows.map(({leg})=>leg.id));
 const s=calculateStatistics({...snapshot,legs:rows.map(x=>x.leg)},profile);
 let finishAttempts=0,finishes=0,finishSum=0,setupAttempts=0,setupHits=0,deciders=0,deciderWins=0,mean=0,m2=0,n=0;
 for(const {leg,sequence} of rows){
  const avg=3*leg.points/leg.darts;n++;const delta=avg-mean;mean+=delta/n;m2+=delta*(avg-mean);
  if(leg.decider===true&&typeof leg.win==='boolean'){deciders++;deciderWins+=Number(leg.win);}
  if(!sequence)continue;let rest=501;
  for(const v of sequence){
   const after=rest-v.score;
   if(canFinish(rest)){finishAttempts++;if(after===0&&leg.win===true){finishes++;finishSum+=rest;}}
   if(rest>170&&rest<=350&&v.dartCount===3){setupAttempts++;if(canFinish(after))setupHits++;}
   rest=after;
  }
 }
 const variation=n?Math.sqrt(m2/n):null;
 const combined=s.firstNineLegs>=5;
 const score=combined ? .7*s.average+.3*s.firstNineAverage : s.average;
 const value={
 scoring:stat(curve(score,scoreCurve),s.legs,5,'501 AVG'+(s.firstNineLegs>=5?' (70%) + First 9 (30%)':' · First 9 nog onvoldoende')+' · '+(s.average?.toFixed(1)??'—')),
 doubles:stat(curve(s.doubleRate,doubleCurve),s.doubleAttempts,20,s.doubleHits+'/'+s.doubleAttempts+' geregistreerde dubbelpogingen'),
 finishing:stat(clamp(.7*curve(rate(finishes,finishAttempts),doubleCurve)+.3*(finishes?100*(finishSum/finishes)/170:0)),finishAttempts,10,finishes+'/'+finishAttempts+' beurten vanaf een haalbare finish; geen dubbelpogingen'),
 consistency:stat(variation===null?null:clamp(100-variation*3),n,5,'Spreiding leggemiddelde: '+(variation?.toFixed(1)??'—')+' · geen snelheidsmeting'),
 pressure:stat(rate(deciderWins,deciders),deciders,5,deciderWins+'/'+deciders+' beslissende legs gewonnen · tegenstanderniveau niet gecorrigeerd'),
 setup:stat(rate(setupHits,setupAttempts),setupAttempts,10,setupHits+'/'+setupAttempts+' beurten vanaf 171–350 eindigen op een haalbare finish')
 };
 value.scoring.basis=combined?'avg-first9':'avg';
 const ready=Object.entries(value).filter(([,v])=>v.rating!==null);
 // Only a fixed six-dimension overall is comparable across periods.
 const overall=ready.length===skills.length?clamp(ready.reduce((a,[,v])=>a+v.rating,0)/skills.length):null;
 const order=ready.slice().sort((a,b)=>b[1].rating-a[1].rating);
 const style=overall===null?'Nog onvoldoende gegevens':order[0][1].rating-order.at(-1)[1].rating<=12?'All-Rounder':({scoring:'Power Scorer',doubles:'Double Specialist',finishing:'Clinical Finisher',consistency:'Consistent Player',pressure:'Decider Specialist',setup:'Setup Specialist'})[order[0][0]];
 return {version:1,profile,range,filter:p.filter,legs:ids.size,undated:all.filter(x=>dayOf(x.leg.date)===null).length,unclassified:relevant.filter(x=>!x.leg.gameType).length,overall,style,skills:value,known:ready.length};
}

// Never compare different measurement bases or substitute unknown with zero.
export function compareDNA(current,previous){
 if(!current||!previous||current.profile!==previous.profile||current.filter!==previous.filter||current.version!==previous.version)return null;
 const changes=Object.fromEntries(skills.map(([id,title])=>{
  const a=current.skills[id],b=previous.skills[id];
  const difference=a?.rating!=null&&b?.rating!=null&&a.basis===b.basis?a.rating-b.rating:null;
  return [id,{title,difference,current:a?.rating??null,previous:b?.rating??null,reason:difference===null?(a?.rating==null||b?.rating==null?'Onvoldoende gegevens':'Andere meetbasis'):null}];
 }));
 const overall=current.overall!=null&&previous.overall!=null&&Object.values(changes).every(v=>v.difference!==null)?current.overall-previous.overall:null;
 return {overall,skills:changes};
}
export function dnaHistory(snapshot,profile,settings={},today=localDay(),limit=6){
 const p=checkedDNA(settings),series=[];
 let cursor=p.period==='all'?{...p,period:'month',offset:0}:p;
 for(let i=0;i<Math.max(1,Math.min(12,Number.isInteger(limit)?limit:6))&&cursor;i++){
  const report=playerDNA(snapshot,profile,cursor,today);
  series.push({settings:cursor,report});
  cursor=previousDNA(cursor,today);
 }
 return series.reverse();
}
const adviceBySkill={
 scoring:{game:'road122',exercise:'Road to 10 op 20 of 19',measure:'Treffers op hetzelfde doelvak'},
 doubles:{game:'bob',exercise:'Bob’s 27',measure:'Pogingen en treffers per dubbel'},
 finishing:{game:'121',exercise:'121 Challenge',measure:'Succesvolle finishes per poging'},
 consistency:{game:'consistent60',exercise:'Consistency Challenge',measure:'Spreiding tussen gelijke reeksen'},
 pressure:{game:'pressure',exercise:'Pressure Training',measure:'Gehaalde reststanden; vergelijk dezelfde spelinstellingen'},
 setup:{game:'setup',exercise:'Setup Trainer',measure:'Hoe vaak je een haalbare finish overlaat'}
};
export function dnaFocus(report){
 const measured=skills.filter(([id])=>report?.skills?.[id]?.rating!=null).map(([id,title])=>({id,title,...report.skills[id]}));
 if(measured.length<2)return null;
 const ordered=measured.sort((a,b)=>a.rating-b.rating);
 if(ordered[0].rating===ordered.at(-1).rating)return null;
 const low=ordered[0],high=ordered.at(-1);
 return {low,high,known:measured.length,...adviceBySkill[low.id]};
}

const styleNames={scoring:'Power Scorer',doubles:'Double Specialist',finishing:'Clinical Finisher',consistency:'Consistent Player',pressure:'Decider Specialist',setup:'Setup Specialist'};
const styleThemes={scoring:'gold',doubles:'blue',finishing:'purple',consistency:'green',pressure:'purple',setup:'blue'};
export const cardColors={gold:'#e3c36c',blue:'#85c9ff',green:'#a8df92',purple:'#d8b8ff'};
// A relative sporting profile, not a personality assessment or official grade.
export function dnaStyle(report){
 const measured=skills.filter(([id])=>report?.skills?.[id]?.rating!=null).map(([id,title])=>({id,title,rating:report.skills[id].rating})).sort((a,b)=>b.rating-a.rating);
 if(measured.length<3)return {label:'Stijl nog onbekend',theme:'gold',detail:'Minimaal drie meetbare vaardigheden nodig.',known:measured.length};
 const lead=measured[0],last=measured.at(-1),balanced=lead.rating-last.rating<=12,tied=lead.rating===measured[1].rating;
 return {label:balanced?'Gebalanceerd profiel':tied?'Meerdere sterke onderdelen':styleNames[lead.id],theme:balanced||tied?'gold':styleThemes[lead.id],detail:(measured.length<6?'Voorlopig · ':'')+measured.length+'/6 vaardigheden · '+(balanced?'klein verschil tussen gemeten ratings':tied?'hoogste rating gedeeld':lead.title+' relatief hoogste rating ('+lead.rating+')')+'.',known:measured.length};
}

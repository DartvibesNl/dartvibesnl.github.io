/* Clean Edition — pure statistics and Road to 10 scoring. */
export function average501(history=[],logs=[]){
 const starts=new Map(logs.filter(r=>r?.kind==='x01'&&r.id).map(r=>[r.id,r.start??r.players?.[0]?.start]));
 let darts=0,points=0,legs=0,unknown=0;
 for(const r of history){
  if(!r||!Number.isFinite(r.points)||r.points<0||!Number.isFinite(r.darts)||r.darts<=0)continue;
  const start=r.start??r.game??starts.get(r.id)??(['501','solo'].includes(r.mode)?501:undefined);
  if(!['501','solo','x01','pvp'].includes(r.mode))continue;
  if(start==null){unknown++;continue;}
  if(Number(start)!==501)continue;
  darts+=r.darts;points+=r.points;legs++;
 }
 return {average:darts?3*points/darts:null,legs,unknown};
}
export function roadSettings(raw={}){
 const number=Number(raw.number),goal=Number(raw.goal);
 return {number:Number.isInteger(number)&&number>=1&&number<=20?number:20,goal:Number.isInteger(goal)&&goal>=10&&goal<=1000?goal:10,negative:raw.negative===true};
}
export function roadRun(settings){
 return {...roadSettings(settings),points:0,hits:[],done:false};
}
export function roadHit(run,hit){
 if(run.done||![-1,1,2,3].includes(hit))return run;
 const points=run.negative?run.points+hit:Math.max(0,run.points+hit);
 return {...run,points,done:points>=run.goal,hits:[...run.hits,hit]};
}
export function roadUndo(run){
 return run.hits.slice(0,-1).reduce(roadHit,roadRun(run));
}

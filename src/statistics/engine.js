// Pure, profile-scoped statistics. No storage writes and no inferred coordinates.
const integer=(n,min=0)=>Number.isSafeInteger(n)&&n>=min;
const pct=(a,b)=>b?100*a/b:null;
const average=(p,d)=>d?3*p/d:null;
const validId=id=>typeof id==='string'&&id.length>0;
const unique=rows=>{
  const counts=new Map();
  for(const row of rows)if(validId(row?.id))counts.set(row.id,(counts.get(row.id)||0)+1);
  return rows.filter(row=>validId(row?.id)&&counts.get(row.id)===1);
};
const scores=new Set([0,25,50]);
for(let n=1;n<=20;n++)for(const r of [1,2,3])scores.add(n*r);
const possible=[new Set([0])];
for(let i=1;i<=3;i++)possible.push(new Set([...possible[i-1]].flatMap(n=>[...scores].map(s=>n+s))));
const finishes=new Set();
for(const d of [...Array.from({length:20},(_,i)=>(i+1)*2),50])for(const s of possible[2])finishes.add(d+s);
function eligible(leg){
  if(leg.origin!=='legacy-local'||leg.start!==501||leg.team===true)return false;
  // Older X01 summary rows lack in/out rules or team metadata. Exclude until known.
  if(leg.mode==='x01')return leg.ruleIn==='straight'&&leg.ruleOut==='double'&&leg.team===false;
  return ['501','solo'].includes(leg.mode)
    &&(leg.ruleIn==null||leg.ruleIn==='straight')&&(leg.ruleOut==null||leg.ruleOut==='double');
}
function validLeg(l){
  return integer(l.darts,1)&&integer(l.points)&&l.points<=Math.min(501,60*l.darts)
    &&(l.win!==true||l.points===501)&&(l.win!==false||l.points<=499);
}
function visitSequence(leg,visits){
  const rows=[...visits].sort((a,b)=>a.index-b.index);
  let points=0,darts=0,rest=501;
  for(let i=0;i<rows.length;i++){
    const v=rows[i];
    if(v.index!==i||!integer(v.dartCount,1)||v.dartCount>3||!integer(v.score)
      ||!possible[v.dartCount].has(v.score)||v.bust&&v.score!==0
      ||v.restBefore!=null&&v.restBefore!==rest||rest===0)return null;
    points+=v.score;darts+=v.dartCount;rest-=v.score;
    if(rest<0||rest===1||v.rest!=null&&v.rest!==rest)return null;
    if(v.dartCount<3&&!(i===rows.length-1&&rest===0))return null;
  }
  return points===leg.points&&darts===leg.darts?rows:null;
}
export function comparableLegs(snapshot,profileId){
  if(!validId(profileId))throw Error('Kies een profiel.');
  const rawLegs=(snapshot?.legs??[]).filter(l=>l?.profileId===profileId);
  const legs=unique(rawLegs).filter(l=>eligible(l)&&validLeg(l));
  const visitsByLeg=new Map(), tainted=new Set();
  const rawVisits=(snapshot?.visits??[]).filter(v=>v?.profileId===profileId);
  const goodVisits=unique(rawVisits);
  const goodIds=new Set(goodVisits.map(v=>v.id));
  for(const v of rawVisits)if(!goodIds.has(v.id))tainted.add(v.legId);
  for(const v of goodVisits){
    if(!visitsByLeg.has(v.legId))visitsByLeg.set(v.legId,[]);
    visitsByLeg.get(v.legId).push(v);
  }
  return {rawLegs,legs:legs.map(leg=>({leg,sequence:tainted.has(leg.id)?null:visitSequence(leg,visitsByLeg.get(leg.id)??[])}))};
}
export function calculateStatistics(snapshot,profileId){
  const {rawLegs,legs}=comparableLegs(snapshot,profileId);
  let points=0,darts=0,wins=0,knownOutcomes=0,bestLeg=null,highestFinish=null;
  let doubleAttempts=0,doubleHits=0,doubleLegs=0,firstNinePoints=0,firstNineLegs=0,completeLegs=0,visitCount=0,maxes=0;
  const distribution={'0–59':0,'60–99':0,'100–139':0,'140–179':0,'180':0};
  for(const {leg:l,sequence} of legs){
    points+=l.points;darts+=l.darts;
    if(typeof l.win==='boolean'){knownOutcomes++;if(l.win)wins++;}
    if(l.win===true){
      bestLeg=bestLeg===null?l.darts:Math.min(bestLeg,l.darts);
      if(integer(l.finish,2)&&finishes.has(l.finish))highestFinish=Math.max(highestFinish??0,l.finish);
    }
    if(integer(l.doubleAttempts,1)&&l.doubleAttempts<=l.darts&&integer(l.doubleHits)&&l.doubleHits<=l.doubleAttempts){
      doubleLegs++;doubleAttempts+=l.doubleAttempts;doubleHits+=l.doubleHits;
    }
    if(!sequence)continue;
    completeLegs++;
    let openingDarts=0,openingPoints=0;
    for(const v of sequence){
      visitCount++;
      distribution[v.score===180?'180':v.score>=140?'140–179':v.score>=100?'100–139':v.score>=60?'60–99':'0–59']++;
      if(v.score===180)maxes++;
      if(openingDarts<9){openingDarts+=v.dartCount;openingPoints+=v.score;}
    }
    if(openingDarts===9){firstNineLegs++;firstNinePoints+=openingPoints;}
  }
  return {profileId,legs:legs.length,excludedLegs:rawLegs.length-legs.length,points,darts,
    average:average(points,darts),wins,knownOutcomes,winRate:pct(wins,knownOutcomes),
    highestFinish,bestLeg,firstNineAverage:average(firstNinePoints,9*firstNineLegs),firstNineLegs,
    doubleAttempts,doubleHits,doubleLegs,doubleRate:pct(doubleHits,doubleAttempts),
    completeLegs,visitCount,maxes:completeLegs?maxes:null,distribution:completeLegs?distribution:null};
}

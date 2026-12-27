// RC6: independent, validated helpers. Never infer aim from numeric scores.
const numbers=Array.from({length:20},(_,i)=>i+1);
const doubles=[...numbers.map(n=>['D'+n,2*n]),['Bull',50]];
const segments=[...numbers.map(n=>[String(n),n]),...numbers.map(n=>['T'+n,3*n]),...doubles,['25',25]];
const labels=new Set([...segments.map(x=>x[0]),...numbers.map(n=>'S'+n),'Mis']);
const normalize=h=>/^\d+$/.test(h)&&h!=='25'?'S'+h:h;
export function measuredDoubles(logs=[]){
 const result={},seen=new Set();
 for(const row of Array.isArray(logs)?logs:[]){
  // Koppelgegevens en niet-501/target records zijn geen betrouwbare eigen X01-doelen.
  if(!row||row.kind!=='x01'||row.ruleIn!=='straight'||row.ruleOut!=='double'||!row.id||seen.has(row.id)||row.players?.[0]?.partner||!Array.isArray(row.aims))continue;
  seen.add(row.id);
  for(const a of row.aims){if(!doubles.some(([d])=>d===a?.target)||!labels.has(a.hit))continue;const x=result[a.target]??={attempts:0,hits:0};x.attempts++;x.hits+=Number(normalize(a.hit)===a.target);}
 }
 return result;
}
export function personalRoutes(rest,count,evidence={},standard=null){
 if(!Number.isInteger(rest)||rest<2||rest>170||!Number.isInteger(count)||count<1||count>3)return [];
 if(!Object.values(evidence).some(q=>Number.isInteger(q?.attempts)&&q.attempts>=10))return [];
 const routes=[];
 for(const [d,v] of doubles){
  if(v===rest)routes.push([d]);
  if(count>=2)for(const [a,x] of segments){if(x+v===rest)routes.push([a,d]);if(count===3&&x+v<rest)for(const [b,y] of segments)if(x+y+v===rest)routes.push([a,b,d]);}
 }
 if(!routes.length)return [];
 const shortest=Math.min(...routes.map(r=>r.length)),base=Array.isArray(standard)&&standard.length===shortest?standard.join(' '):'';
 const byDouble=new Map();
 for(const route of routes.filter(r=>r.length===shortest)){
  const end=route.at(-1),q=evidence[end];if(!Number.isInteger(q?.attempts)||q.attempts<10||!Number.isInteger(q.hits)||q.hits<0||q.hits>q.attempts)continue;
  // Only rank the final measured double. Prefer simple singles/triples over double setups.
  const complexity=route.slice(0,-1).reduce((n,s)=>n+(s.startsWith('D')||s==='Bull'?3:s.startsWith('T')?2:1),0);
  const old=byDouble.get(end);if(!old||complexity<old.complexity||route.join(' ')===base)byDouble.set(end,{route,attempts:q.attempts,hits:q.hits,rate:q.hits/q.attempts,complexity});
 }
 return [...byDouble.values()].sort((a,b)=>b.rate-a.rate||b.attempts-a.attempts||a.complexity-b.complexity).slice(0,3);
}
export function customRules(raw){
 const target=Number(raw?.target),turns=Number(raw?.turns),hit=Number(raw?.hit??1),miss=Number(raw?.miss??0),rule=raw?.rule??'atLeast',name=String(raw?.name??'').trim();
 if(!name||name.length>40||!Number.isInteger(target)||target<1||target>180||!Number.isInteger(turns)||turns<1||turns>50||!['atLeast','exact'].includes(rule)||!Number.isInteger(hit)||hit<1||hit>10||!Number.isInteger(miss)||miss<0||miss>10)throw Error('Controleer de spelregels.');
 return {id:raw.id,name,target,turns,rule,hit,miss};
}
export function customResult(rules,visits,possible=()=>true){
 const r=customRules(rules);if(!Array.isArray(visits)||visits.length>r.turns||visits.some(v=>!Number.isInteger(v)||v<0||v>180||!possible(v)))throw Error('Ongeldige score of beurt.');
 const hits=visits.filter(v=>r.rule==='exact'?v===r.target:v>=r.target).length;
 return {hits,score:hits*r.hit-(visits.length-hits)*r.miss,turns:visits.length,done:visits.length===r.turns};
}
export function throwTiming(marks){
 if(!Array.isArray(marks)||marks.length>60||marks.some((x,i)=>!Number.isFinite(x)||x<0||(i>0&&x<=marks[i-1])))throw Error('Markeer momenten in oplopende volgorde.');
 const intervals=marks.slice(1).map((x,i)=>x-marks[i]),mean=intervals.length?intervals.reduce((a,b)=>a+b,0)/intervals.length:null;
 return {count:marks.length,intervals,mean,spread:intervals.length>=2?Math.max(...intervals)-Math.min(...intervals):null};
}
export function qualificationSeeds(t,ranked,count){
 if(![2,4,8].includes(count)||!Array.isArray(t?.matches)||!t.matches.length||t.matches.some(m=>!m.score)||ranked.length<count)throw Error('Rond de hele poule af en kies 2, 4 of 8 spelers.');
 const equal=(a,b)=>a&&b&&a.wins===b.wins&&a.for-a.against===b.for-b.against;
 if(equal(ranked[count-1],ranked[count]))throw Error('Gelijke stand op de kwalificatiegrens: beslis die eerst handmatig.');
 const ordered=ranked.slice(0,count),order=count===8?[0,7,3,4,1,6,2,5]:count===4?[0,3,1,2]:[0,1],seeds=order.map(i=>ordered[i].name);
 if(new Set(seeds.map(n=>n.slice(0,24).toLowerCase())).size!==seeds.length||seeds.some(n=>n.length>24))throw Error('Knock-out ondersteunt bijnamen tot 24 tekens; gebruik unieke korte namen.');
 return seeds;
}

// Motion is not a detected release. This only finds local changes in a small set of frames.
export function motionPeaks(samples){
 if(!Array.isArray(samples)||samples.length<3||samples.length>100||samples.some((s,i)=>!Number.isFinite(s?.time)||s.time<0||!Number.isFinite(s.change)||s.change<0||s.change>255||i>0&&s.time<=samples[i-1].time))return [];
 const ordered=samples.map(s=>s.change).sort((a,b)=>a-b),threshold=Math.max(8,ordered[Math.floor(ordered.length/2)]*2);
 return samples.filter((s,i)=>i>0&&i<samples.length-1&&s.change>threshold&&s.change>=samples[i-1].change&&s.change>samples[i+1].change).sort((a,b)=>b.change-a.change).slice(0,5).sort((a,b)=>a.time-b.time);
}

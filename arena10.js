export function breakdown10(logs){
 const rows=logs.filter(r=>r.kind==='x01'&&r.darts>0&&Number.isFinite(r.score));
 const avg=a=>{const n=a.reduce((s,r)=>s+(r.darts??r.n),0);return n?(3*a.reduce((s,r)=>s+r.score,0)/n).toFixed(2):'—'};
 const groups=fn=>{
  const map=new Map();
  for(const r of rows){const key=fn(r);if(key!=null){if(!map.has(key))map.set(key,[]);map.get(key).push(r);}}
  return [...map].map(([key,a])=>[key,avg(a)+' · '+a.length+' legs']);
 };
 const visits=rows.flatMap(r=>r.visits||[]).filter(v=>v.n>0&&Number.isFinite(v.score));
 const first=rows.flatMap(r=>{let n=0;return (r.visits||[]).filter(v=>(n+=v.n)<=9)});
 const wins=rows.filter(r=>r.win&&r.start===501).sort((a,b)=>a.darts-b.darts);
 const pct=(n,total)=>total?(100*n/total).toFixed(1)+'%':'—';
 const date=r=>{if(r.timestamp10)return new Date(r.timestamp10);const m=String(r.date).match(/^(\d+)[-\/](\d+)[-\/](\d{4})$/);return m?new Date(+m[3],+m[2]-1,+m[1]):null;};
 const deciders=rows.filter(r=>r.pressure30),misses=rows.filter(r=>Number.isInteger(r.missed10));
 const ten=rows.slice(0,10),prev=rows.slice(10,20);
 const diff=Number(avg(ten))-Number(avg(prev));
 const scoring=avg(visits.filter(v=>v.restBefore>170));
 const advice=rows.length<5?'Speel eerst vijf X01-legs voor persoonlijk advies.':Number(scoring)-Number(avg(rows))>10?'Je gemiddelde daalt in de finishfase. Oefen vijf finishes van 41 tot 60.':'Train je regelmaat met tien beurten op de 20.';
 return {count:rows.length,advice,sections:[
 ['Vorm', [['Gemiddelde',avg(rows)],['Eerste negen',avg(first)],['Boven 170 over',scoring],['Laatste tien',avg(ten)],['Tien daarvoor',avg(prev)],['Verschil',rows.length>=20?(diff>0?'+':'')+diff.toFixed(2):'—'],['Geregistreerde gemiste matchdarts',misses.length?misses.reduce((sum,r)=>sum+r.missed10,0):'—'],['Beslissende legs',pct(deciders.filter(r=>r.win).length,deciders.length)]]],
 ['Scoring per beurt',[60,80,100,140,180].map(n=>[n===180?'180':n+'+',pct(visits.filter(v=>v.score>=n).length,visits.length)])],
 ['Gewonnen 501-legs',[15,18,21,24].map(n=>['Binnen '+n+' pijlen',pct(wins.filter(r=>r.darts<=n).length,wins.length)])],
 ['Beste tien 501-legs',wins.slice(0,10).map((r,i)=>[(i+1)+'. '+r.date,r.darts+' pijlen · '+avg([r])])],
 ['Per maand',groups(r=>date(r)?.toLocaleDateString('nl-NL',{month:'long',year:'numeric'}))],
 ['Per weekdag',groups(r=>date(r)?.toLocaleDateString('nl-NL',{weekday:'long'}))],
 ['Tegen de Dartbot',groups(r=>r.botTarget?'Doel '+r.botTarget:null)]
 ]};
}
export function table10(games){
 const map=new Map();
 for(const {names,winner} of games){
  for(const [i,name] of names.entries()){
   const row=map.get(name)||{name,played:0,wins:0};
   row.played++;row.wins+=Number(i===winner);map.set(name,row);
  }
 }
 return [...map.values()].sort((a,b)=>b.wins-a.wins||a.played-b.played||a.name.localeCompare(b.name));
}
export function pressure10(g,canWinSet){
 const live=g.kind==='x01'&&!g.solo&&g.players.length===2;
 const onMatch=live?g.players.map((p,i)=>p.sets+1>=g.firstSets&&
  (g.career50?.tiebreak?canWinSet(g.firstTo,p.legWins+1,g.players[1-i].legWins):p.legWins+1>=g.firstTo)):[false,false];
 const p=g.players[0];
 return {pressure30:onMatch.every(Boolean),missed10:onMatch[0]&&g.ruleOut==='double'?Math.max(0,(p.doubleAttempts||0)-(p.doubleHits||0)):null};
}

/* 6.2: digital sport simulation. Pace is sampled per leg; every hit has a legal board value. */
const hits62=[{h:'Mis',v:0},{h:'25',v:25},{h:'Bull',v:50},...['S','D','T'].flatMap((r,i)=>Array.from({length:20},(_,k)=>({h:r+(k+1),v:(i+1)*(k+1)})))];
const dbl62=h=>h==='Bull'||h.startsWith('D');
const finish62=(h,rule)=>h!=='Mis'&&(rule==='straight'||dbl62(h)||(rule==='master'&&h.startsWith('T')));
const minCache62=new Map();
function minDarts62(rule){if(minCache62.has(rule))return minCache62.get(rule);const a=Array(1002).fill(Infinity);a[0]=0;for(let n=1;n<a.length;n++){for(const {h,v} of hits62){if(v===n&&finish62(h,rule))a[n]=1;else if(v>0&&v<n&&a[n-v]+1<a[n])a[n]=a[n-v]+1;}}minCache62.set(rule,a);return a;}
const clamp62=(n,a,b)=>Math.max(a,Math.min(b,n));
export function targetAvg62(avg,profile){const n=clamp62(Number(avg)||45,20,110);if(!profile)return n;return clamp62(.72*(Number(profile.scoring)||n)+.28*(Number(profile.finishing)||n),20,110);}
export function plannedLeg62(start,avg,style='balanced',ruleIn='straight',ruleOut='double',rng=Math.random,opened=false){
 if(!Number.isInteger(start)||start<1||start>1001)return null;avg=targetAvg62(avg);const min=minDarts62(ruleOut),isOpen=opened||ruleIn!=='double';
 const openingMin=r=>Math.min(...hits62.filter(x=>dbl62(x.h)&&x.v<=r).map(x=>x.v===r?(finish62(x.h,ruleOut)?1:Infinity):1+min[r-x.v]));
 const least=isOpen?min[start]:openingMin(start);if(!Number.isFinite(least))return null;
 const expected=3*start/avg,spread=Math.min(5,Math.max(.5,Math.sqrt(expected)*.29))*(style==='consistent'?.7:1);
 let n=Math.max(least,Math.round(expected+(rng()+rng()-1)*2*spread));n=Math.max(1,n);
 let rest=start,open=isOpen,shots=[];
 for(let k=n;k>0;k--){
  const candidates=hits62.filter(({h,v})=>{
   if(k===1)return v===rest&&finish62(h,ruleOut)&&(open||dbl62(h));
   if(!open){if(v===0)return openingMin(rest)<=k-1;return dbl62(h)&&v<rest&&min[rest-v]<=k-1;}
   return v<rest&&min[rest-v]<=k-1;
  });
  if(!candidates.length)return null;
  const desired=rest/k,weights=candidates.map(({h,v})=>{let w=Math.exp(-Math.abs(v-desired)/(style==='consistent'?8:12));if(h==='Mis')w*=rest<=50?1.5:.65;else if(h.startsWith('D')||h==='Bull')w*=!open?1.3:rest<=50?(style==='finisher'?1.5:1.05):.32;else if(h.startsWith('T'))w*=style==='scorer'?1.5:1.05;else if(h==='25')w*=.7;else if(['S20','S19','S18','S5','S1','S3','S7'].includes(h))w*=1.6;if(rest<=50&&k>1&&v>0&&dbl62(h)&&v!==rest)w*=.65;// Bias legal scoring choices without changing the planned number of darts.
  if(open&&ruleOut==='double'&&k>1&&rest<=40&&rest%2===0){
    if(h==='Mis'||h==='S'+rest/2)w*=18;
  }
  if(open&&rest>170){
    const skill=Math.max(0,Math.min(1,(avg-40)/40));
    if(h==='T20')w*=3+30*skill;
    // Unusual scoring misses stay inside the legal, pace-constrained plan.
    if(h==='D1'||h==='D20'||h==='Mis')w*=.06;
    else if(h.startsWith('D'))w*=.02;
    if(h==='S20')w*=5;
    if(h==='S5'||h==='S1')w*=1+5*(1-skill);
  }
  return Math.max(.0000001,w);});
  let r=rng()*weights.reduce((a,b)=>a+b,0),i=0;while(i<weights.length-1&&(r-=weights[i])>0)i++;let x=candidates[i];
  if(open&&rest>230){
    const s=clamp62((avg-40)/40,0,1),roll=rng();
    const rare=roll<.013-.009*s?'Mis':roll<.028-.020*s?'D20':roll<.033-.024*s?'D1':null;
    if(rare)x=candidates.find(c=>c.h===rare)||x;
  }
  shots.push(x.h);if(!open&&dbl62(x.h))open=true;if(open)rest-=x.v;
 }
 return rest===0?shots:null;
}
export function shotValue62(h){return hits62.find(x=>x.h===h)?.v??0;}
export function validPlan62(plan,start,ruleIn='straight',ruleOut='double'){if(!plan?.length)return false;let rest=start,open=ruleIn!=='double';for(const [i,h] of plan.entries()){if(!hits62.some(x=>x.h===h))return false;if(!open&&dbl62(h))open=true;if(open)rest-=shotValue62(h);if(rest<0||rest===1&&ruleOut!=='straight'||rest===0&&(i!==plan.length-1||!finish62(h,ruleOut)))return false;}return rest===0;}
export function botHitChance62(level,kind,target,style='balanced'){const p=(5+5*clamp62(Number(level)||5,1,15))/100;if(kind!=='cricket')return p;let chance=target.startsWith('S')?Math.min(.9,p+.25):target.startsWith('D')||target==='Bull'?p*.8:p;return clamp62(chance*(style==='finisher'&&dbl62(target)?1.08:style==='scorer'&&target.startsWith('T')?1.08:1),.01,.95);}
export function rng62(seed=62){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function checkoutSummary62(rounds){let wins=0,streak=0,best=0,highest=0;for(const r of rounds){if(r.win){wins++;streak++;best=Math.max(best,streak);highest=Math.max(highest,r.target);}else streak=0;}return {attempts:rounds.length,wins,misses:rounds.length-wins,percentage:rounds.length?100*wins/rounds.length:0,highest,streak,best};}
export function matchRows62(rows){return rows.filter(r=>['x01','501','301','solo','pvp'].includes(r.mode));}
export function botTests62(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}},rng=rng62(20261203);const detail=[];for(const start of [170,301,501,701,1001])for(const avg of [20,32,39,46,47,53,60,67,74,81,88,95,110]){let darts=0,min=Infinity,max=0,valid=true;for(let i=0;i<60;i++){const a=plannedLeg62(start,avg,['balanced','scorer','finisher','consistent'][i%4],'straight','double',rng);if(!validPlan62(a,start)){valid=false;break;}darts+=a.length;const n=3*start/a.length;min=Math.min(min,n);max=Math.max(max,n);}const actual=3*start*60/darts;detail.push({start,avg,actual,min,max,legs:60});t('X01 '+start+' · '+avg+' AVG (60 legs)',()=>valid&&Math.abs(actual-avg)<=Math.max(3,avg*.065));}for(const start of [170,301,501])for(const ruleIn of ['straight','double'])for(const ruleOut of ['straight','double','master'])t(start+' '+ruleIn+' in / '+ruleOut+' out',()=>Array.from({length:25},()=>plannedLeg62(start,47,'consistent',ruleIn,ruleOut,rng)).every(a=>validPlan62(a,start,ruleIn,ruleOut)));t('121: 22/43 en hoogste reeks',()=>{let a=Array.from({length:43},(_,i)=>({win:i<6||i>=7&&i<23,target:121+i}));const s=checkoutSummary62(a);return s.wins===22&&s.misses===21&&s.best===16&&s.highest===143&&Math.abs(s.percentage-51.16279)<.001;});t('Training blijft buiten wedstrijd-AVG',()=>matchRows62([{mode:'121'},{mode:'random'},{mode:'170'},{mode:'score'},{mode:'x01'}]).length===1);t('Clock alle 15 niveaus oplopend',()=>Array.from({length:15},(_,i)=>botHitChance62(i+1,'clock','S20')).every((n,i)=>Math.abs(n-(.1+i*.05))<1e-8));return {tests:out,detail};}

export function playable62(start,ruleIn,ruleOut){if(!Number.isInteger(start)||start<2||start>1001)return false;const a=minDarts62(ruleOut);return ruleIn!=='double'?Number.isFinite(a[start]):hits62.some(x=>dbl62(x.h)&&x.v<=start&&(x.v===start?finish62(x.h,ruleOut):Number.isFinite(a[start-x.v])));}
export function drillReport62(d){const checkout=['ladder','daily','fish','pressure','custom'].includes(d.kind);return checkout?[['Geslaagde finishes',d.score+'/'+d.turns],['Finishpercentage',d.turns?(100*d.score/d.turns).toFixed(2)+'%':'—'],['Hoogste finish',d.highest62||'—'],['Hoogste streak',d.best62||0]]:d.kind==='bob'?[['Eindscore',d.score],['Dubbelhits',d.hits62||0],['Darts',3*d.turns],['Raakpercentage',d.turns?(100*(d.hits62||0)/(3*d.turns)).toFixed(1)+'%':'—']]:d.kind==='99'?[['Totale score',d.score],['Darts',3*d.turns],['Hoogste beurt',d.highest62||0],['100+ scores',d.tons62||0]]:[['Score',d.score],['Darts',d.turns],['Raakpercentage',d.turns?(100*d.score/d.turns).toFixed(1)+'%':'—']];}

// Retain the sampled leg length while taking the available double-out route.
export function followRoute(plan,route){
  if(!route?.length||!plan?.length)return;
  if(plan.length===route.length)plan.splice(0,plan.length,...route);
  if(route.length===2&&route[0]==='S19'&&route[1]==='Bull'&&plan.length>2){
    plan[0]='S19';
    if(plan.length===3)plan.splice(1,2,'Mis','Bull');
    else {
      plan[1]='25';
      plan[2]='S9';
      plan.fill('Mis',3,-1);
      plan[plan.length-1]='D8';
    }
  }
}

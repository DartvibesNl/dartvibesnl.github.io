// Shared X01 aiming and calibrated dart probabilities. No outcome is pre-selected.
const ring=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export const levels95=Array.from({length:15},(_,i)=>20+5*i);
export const value95=h=>h==='Bull'?50:h==='25'?25:h==='Mis'?0:({S:1,D:2,T:3}[h?.[0]]||0)*Number(h?.slice(1)||0);
const doubles95=h=>h==='Bull'||h?.startsWith('D');
const finish95=(h,rule)=>h!=='Mis'&&(rule==='straight'||doubles95(h)||rule==='master'&&h.startsWith('T'));
const segments=['T','S','D'].flatMap(r=>Array.from({length:20},(_,i)=>r+(20-i))).concat('Bull','25');
const possibleRoutes=new Map();
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const double=[.045,.056,.07,.095,.12,.15,.18,.215,.25,.285,.32,.36,.4,.435,.47,.51,.55,.6,.65];
const skill=[.2319,.3137,.4126,.4333,.4675,.4980,.5554,.5981,.6287,.6653,.7080,.7446,.7874,.8313,.8667,.9082,.9473,.9802,1.0181];
function curve(table,avg){
 const x=clamp((Number.isFinite(+avg)?+avg:45)-20,0,90)/5,i=Math.min(table.length-2,Math.floor(x));
 return table[i]+(x-i)*(table[i+1]-table[i]);
}
function finishRank(h,preferred){
 if(h==='D'+preferred)return 0;
 const order=['D16','D20','D18','D12','D10','D8','D4','D2','D1','D14','D6','D9','D17','D19','D15','D13','D11','D7','D5','D3','Bull'];
 return order.includes(h)?order.indexOf(h)+1:0;
}
function routeTable(rule,preferred){
 const key=rule+':'+preferred;if(possibleRoutes.has(key))return possibleRoutes.get(key);
 const table=Array.from({length:4},()=>Array(181).fill(null));
 for(const h of segments){const v=value95(h);if(finish95(h,rule)&&(!table[1][v]||finishRank(h,preferred)<finishRank(table[1][v][0],preferred)))table[1][v]=[h];}
 for(let n=2;n<=3;n++)for(let rest=2;rest<=180;rest++){
   let best=null,rank=Infinity;
   for(const h of segments){
     const left=rest-value95(h),tail=table[n-1][left];if(!tail||left<1||left===1&&rule!=='straight')continue;
     // Prefer single setups, common trebles, then the chosen finishing double.
     const cost=(h.startsWith('S')?0:h.startsWith('T')?25:h==='25'?16:h==='Bull'?40:48)+finishRank(tail.at(-1),preferred)*.7+Math.max(0,20-Number(h.slice(1)||0))*.12;
     if(cost<rank){rank=cost;best=[h,...tail];}
   }
   table[n][rest]=best;
 }
 possibleRoutes.set(key,table);return table;
}
function exact(rest,n,rule,preferred){
 const t=routeTable(rule,preferred);for(let i=1;i<=n;i++)if(t[i][rest])return t[i][rest];return null;
}
export function route95(rest,count,{rule='double',preferred=16,opened=true}={}){
 if(!Number.isInteger(rest)||rest<1||!Number.isInteger(count)||count<1||count>3||!['double','straight','master'].includes(rule))return null;
 preferred=clamp(Math.round(Number(preferred)||16),1,20);
 if(!opened){
   for(const h of ['D'+preferred,'D20','D16',...segments.filter(doubles95)]){
     const left=rest-value95(h);
     if(left===0&&finish95(h,rule))return [h];
     const tail=count>1&&left>0?exact(left,count-1,rule,preferred):null;
     if(tail)return [h,...tail];
   }
   return null;
 }
 if(rest===50&&count>1&&rule==='double')return ['S'+(50-2*(preferred===20?20:16)),'D'+(preferred===20?20:16)];
 if(rest===69&&count===2&&rule==='double')return ['S19','Bull'];
 const path=exact(rest,count,rule,preferred);return path?[...path]:null;
}
export function aim95(rest,n,options={}){
 const {rule='double',preferred=16,opened=true}=options;
 const route=route95(rest,n,options);if(route)return route[0];
 if(!Number.isInteger(rest)||rest<1)return 'Mis';
 if(!opened)return rest>40?'D20':segments.find(h=>doubles95(h)&&value95(h)<rest&&rest-value95(h)>1)||'D20';
 if(rest>230)return 'T20';
 let best='Mis',bestScore=-Infinity;
 for(const h of segments){
   const v=value95(h),left=rest-v;
   if(left<=0||left===1&&rule!=='straight')continue;
   const next=exact(left,3,rule,preferred);
   const directly=exact(left,1,rule,preferred);
   // Maximise useful scoring; avoid bogey leaves when a legal checkout is possible.
   const score=v+(next?100:0)+(directly?120:0)+(h.startsWith('S')&&directly?55:0)+(directly?.[0]==='D'+preferred?28:0)-(h.startsWith('D')?12:0);
   if(score>bestScore){best=h;bestScore=score;}
 }
 return best;
}
export function throw95(target,avg,style='balanced',rng=Math.random,s=curve(skill,avg)){
 if(!segments.includes(target))return 'Mis';
 const n=+target.slice(1),adj=()=>ring[(ring.indexOf(n)+(rng()<.5?19:1))%20];
 const d=clamp(curve(double,avg)*(style==='finisher'?1.08:style==='scorer'?.96:1),.01,.85);
 const r=rng(),level=clamp(s,0,1.25);
 if(target==='Bull')return r<d*.45?'Bull':r<.2+d?'25':'S'+ring[Math.floor(rng()*20)];
 if(target==='25')return r<.06+d*.12?'Bull':r<.4+d*.48?'25':'S'+ring[Math.floor(rng()*20)];
 if(target[0]==='D'){
  if(r<d)return target;
  if(rng()<.58)return 'Mis';
  return 'S'+(rng()<.86?n:adj());
 }
 if(target[0]==='S')return r<clamp(.52+.45*level,0,.99)?target:r<clamp(.85+.14*level,0,.997)?'S'+adj():'Mis';
 if(r<.002)return 'D'+n;
 if(r<.003)return 'D'+adj();
 const miss=.007+.13*Math.max(0,1-level)**3;
 if(r<miss)return 'Mis';
 if(r<miss+.009+.53*level*level*(style==='scorer'?1.035:style==='finisher'?.98:1))return target;
 return 'S'+(rng()<clamp(.16+.75*level,0,.99)?n:adj());
}
// One independent visit, used by checkout training and seeded regression calibration.
export function visit95(rest,avg,{rule='double',ruleIn='straight',opened=ruleIn!=='double',preferred=16,style='balanced',rng=Math.random}={}){
 const before=rest,wasOpen=opened,shots=[],aims=[];
 for(let i=0;i<3;i++){
   const aim=aim95(rest,3-i,{rule,preferred,opened}),h=throw95(aim,avg,style,rng);
   aims.push(aim);shots.push(h);
   if(!opened&&doubles95(h))opened=true;
   const next=rest-(opened?value95(h):0);
   if(next<0||next===1&&rule!=='straight'||next===0&&!finish95(h,rule))return {rest:before,opened:wasOpen,shots,aims,darts:3,bust:true,finish:false,score:0};
   rest=next;
   if(rest===0)return {rest,opened,shots,aims,darts:i+1,bust:false,finish:true,score:before};
 }
 return {rest,opened,shots,aims,darts:3,bust:false,finish:false,score:before-rest};
}

// Diagnostic only: a reproducible sample of independent completed 501 legs.
export function benchmark95(avg,{legs=150,style='balanced',rng=Math.random}={}){
 if(!Number.isFinite(avg)||avg<20||avg>110||!Number.isInteger(legs)||legs<1||legs>500)throw Error('Ongeldige botmeting.');
 let points=0,darts=0,visits=0,busts=0,attempts=0,hits=0,shortest=Infinity,longest=0,sum=0,squares=0;
 for(let i=0;i<legs;i++){
   let rest=501,used=0;
   while(rest){
     if(used>=1500)throw Error('Botmeting kon niet afronden.');
     const turn=visit95(rest,avg,{style,rng});rest=turn.rest;used+=turn.darts;visits++;if(turn.bust)busts++;
     turn.aims.forEach((aim,j)=>{if(doubles95(aim)){attempts++;if(aim===turn.shots[j])hits++;}});
   }
   points+=501;darts+=used;shortest=Math.min(shortest,used);longest=Math.max(longest,used);const a=1503/used;sum+=a;squares+=a*a;
 }
 return {target:avg,average:points*3/darts,legs,darts,visits,busts,doubleAttempts:attempts,doubleHits:hits,shortest,longest,variation:Math.sqrt(Math.max(0,squares/legs-(sum/legs)**2))};
}

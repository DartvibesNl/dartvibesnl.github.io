// Skill is fixed before a leg. Only the aim depends on the remaining score.
const ring=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export const levels95=Array.from({length:15},(_,i)=>20+5*i);
const double=[.045,.056,.07,.095,.12,.15,.18,.215,.25,.285,.32,.36,.4,.435,.47];
const skill=[.2285,.3066,.4063,.4297,.4561,.4951,.5449,.5889,.6162,.6533,.6953,.7344,.7686,.8213,.8516];
function curve(table,avg){
 const x=Math.min(14,Math.max(0,(avg-20)/5)),i=Math.min(13,Math.floor(x));
 return table[i]+(x-i)*(table[i+1]-table[i]);
}
export function aim95(rest,n){
 if(rest===50)return n>1?'S18':'Bull';
 if(rest<=40&&rest%2===0)return 'D'+rest/2;
 if(rest<=60){
  for(const d of [32,40,36,24,16,8,4,2])if(rest>d&&rest-d<=20)return 'S'+(rest-d);
 }
 if(rest<=170){
  if(rest===69&&n===2)return 'S19';
  for(let i=20;i>=1;i--){
   const left=rest-i*3;
   if(left===50||left>=2&&left<=40&&left%2===0)return 'T'+i;
  }
  if(rest===99)return 'T19';
  if([159,162,165,168].includes(rest))return 'T19';
  if([163,166,169].includes(rest))return 'T18';
 }
 return 'T20';
}
export function throw95(target,avg,style='balanced',rng=Math.random,s=curve(skill,avg)){
 const n=+target.slice(1),adj=()=>ring[(ring.indexOf(n)+(rng()<.5?19:1))%20];
 const d=curve(double,avg)*(style==='finisher'?1.04:style==='scorer'?.96:1);
 const r=rng();
 if(target==='Bull'||target==='25')return r<d*.45?'Bull':r<.2+d?'25':'S'+ring[Math.floor(rng()*20)];
 if(target[0]==='D'){
  if(r<d)return target;
  if(rng()<.58)return 'Mis';
  return 'S'+(rng()<.86?n:adj());
 }
 if(target[0]==='S')return r<.52+.45*s?target:r<.85+.14*s?'S'+adj():'Mis';
 if(r<.002)return 'D'+n;
 if(r<.003)return 'D'+adj();
 if(r<.007+.13*(1-s)**3)return 'Mis';
 if(r<.007+.13*(1-s)**3+.009+.53*s*s*(style==='scorer'?1.015:1))return target;
 return 'S'+(rng()<.16+.75*s?n:adj());
}

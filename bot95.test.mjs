import {aim95,throw95,levels95} from './bot95.js';
import {rng62} from './bot62.js';
const value=h=>h==='Bull'?50:h==='Mis'?0:({S:1,D:2,T:3})[h[0]]*Number(h.slice(1));
function run(level,count,skill){
 const rng=rng62(123+level);let darts=0,hits=0,attempts=0;
 for(let leg=0;leg<count;leg++){
  let left=501,used=0;
  while(left){
   const start=left;
   for(let i=3;i&&left;i--){
    const aim=aim95(left,i),h=throw95(aim,level,'balanced',rng,skill);
    if(aim.startsWith('D')){attempts++;if(h===aim)hits++;}
    left-=value(h);used++;
    if(left<0||left===1||left===0&&h[0]!=='D'&&h!=='Bull'){used+=i-1;left=start;break;}
   }
   if(used>900)throw Error('unfinished leg');
  }
  darts+=used;
 }
 return [1503*count/darts,100*hits/attempts];
}
for(const level of levels95){
 if(process.argv.includes('--fit')){
  let a=0,b=1;for(let i=0;i<10;i++){let s=(a+b)/2;if(run(level,1200,s)[0]<level)a=s;else b=s;}
  console.log(level,a.toFixed(4));continue;
 }
 let [avg,d]=run(level,3000);console.log(level,avg.toFixed(2),d.toFixed(1));if(Math.abs(avg-level)>2)process.exitCode=1;
}

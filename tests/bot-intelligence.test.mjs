import test from 'node:test';
import assert from 'node:assert/strict';
import {aim95,route95,visit95,value95,throw95,benchmark95} from '../bot95.js';
import {rng62} from '../bot62.js';
import {quick,simulatedHit82,hit} from '../digital82.js';
const isDouble=h=>h==='Bull'||h.startsWith('D');
const isFinish=(h,r)=>r==='straight'||isDouble(h)||r==='master'&&h.startsWith('T');
const legal=['25','Bull',...['S','D','T'].flatMap(r=>Array.from({length:20},(_,i)=>r+(i+1)))];
const possibleCache=new Map();
function possible(rest,n,rule,opened=true){
 if(n<1||rest<1)return false;
 const key=[rest,n,rule,opened].join(':');if(possibleCache.has(key))return possibleCache.get(key);
 const answer=legal.some(h=>{
  if(!opened&&!isDouble(h))return false;
  const left=rest-value95(h);
  return left===0?isFinish(h,rule):left>0&&(left!==1||rule==='straight')&&possible(left,n-1,rule,true);
 });possibleCache.set(key,answer);return answer;
}
test('route coverage for all common X01 checkouts and all rules, including setup and preferred doubles',()=>{
 for(const rule of ['double','straight','master'])for(let n=1;n<=3;n++)for(let rest=1;rest<=180;rest++){
   const route=route95(rest,n,{rule});
   assert.equal(Boolean(route),possible(rest,n,rule),rule+' '+rest+' '+n);
   if(route){assert.equal(route.reduce((a,h)=>a+value95(h),0),rest);assert.ok(route.length<=n);assert.ok(isFinish(route.at(-1),rule));assert.equal(aim95(rest,n,{rule}),route[0]);}
   else if(rest>1){const next=rest-value95(aim95(rest,n,{rule}));assert.ok(next>0&&(rule==='straight'||next!==1),rule+' '+rest);}
 }
 assert.deepEqual(route95(170,3),['T20','T20','Bull']);
 assert.deepEqual(route95(50,3,{preferred:20}),['S10','D20']);
 assert.equal(aim95(3,1),'S1');assert.equal(aim95(50,1),'Bull');
 assert.deepEqual(route95(40,1,{opened:false}),['D20']);
});
test('all sampled visits respect bust, double-in, finish rules, count and scoring',()=>{
 const rng=rng62(20261223);
 for(const rule of ['double','master','straight'])for(const ruleIn of ['straight','double'])for(const avg of [20,45,90,110])for(const start of [2,3,40,50,121,170,301,501,701,1001]){
   const opened=ruleIn==='straight';
   for(let i=0;i<30;i++){
     const v=visit95(start,avg,{rule,ruleIn,opened,rng});assert.ok(v.darts>=v.shots.length&&v.darts<=3);
     assert.equal(v.score,start-v.rest);
     if(v.bust){assert.equal(v.rest,start);assert.equal(v.opened,opened);assert.equal(v.darts,3);assert.equal(v.finish,false);}
     if(v.finish){assert.equal(v.rest,0);assert.ok(isFinish(v.shots.at(-1),rule));}
     else assert.ok(v.rest>=1);
   }
 }
});
test('synthetic board coordinates preserve every segment and seeded digital match is reproducible',()=>{
 const rng=rng62(99);
 for(const h of ['Mis',...legal])for(let i=0;i<50;i++){
   const s=simulatedHit82(h,rng);assert.equal(s.v,value95(h));assert.equal(s.label,h==='Mis'?'MISS':h==='Bull'?'BULL':h);assert.equal(hit(s.x,s.y).label,s.label);
 }
 const f={start:501,out:'double',format:{legs:5,sets:1},avg:78};
 const a=quick(f,55,rng62(80)),b=quick(f,55,rng62(80));assert.deepEqual(a,b);assert.ok(a.done);assert.equal(a.totalLegs[a.winner],5);
});
test('calibration sample is repeatable and high custom bot levels are distinct, no forced outcomes',()=>{
 const a=benchmark95(60,{legs:150,rng:rng62(132+300)}),b=benchmark95(60,{legs:150,rng:rng62(132+300)});
 assert.deepEqual(a,b);assert.ok(Math.abs(a.average-60)<4);
 const c=benchmark95(90,{legs:500,rng:rng62(132)}),d=benchmark95(110,{legs:500,rng:rng62(132)});
 assert.ok(d.average>c.average+12);assert.ok(a.longest>a.shortest);assert.ok(a.doubleHits<a.doubleAttempts);
 assert.equal(throw95('Mis',90),'Mis');
});

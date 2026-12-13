import assert from 'node:assert/strict';
import {landing} from './flight.js';
import {botTests62,plannedLeg62,rng62} from './bot62.js';
const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const hits=['Bull','25','Mis',...order.flatMap(x=>['S'+x,'D'+x,'T'+x])];
const random=rng62(631);
for(const hit of hits)for(const avg of [20,40,80,110])for(let i=0;i<100;i++){
  const {x,y,outer}=landing(hit,i%2?'D16':'T20',avg,order,random);
  const r=Math.hypot(x-100,y-100);
  const n=order[(20+Math.round(Math.atan2(x-100,100-y)*10/Math.PI))%20];
  const scored=r>85?'Mis':r<3.5?'Bull':r<8?'25':(r>79?'D':r>46&&r<51?'T':'S')+n;
  assert.equal(scored,hit);
  if(hit.startsWith('S'))assert.equal(outer,r>51);
}
function openings(avg){
  const rng=rng62(42),hits=[];
  for(let i=0;i<500;i++)hits.push(...plannedLeg62(501,avg,'balanced','straight','double',rng).slice(0,3));
  return {side:hits.filter(h=>h==='S1'||h==='S5').length,triple:hits.filter(h=>h==='T20').length};
}
const low=openings(40),high=openings(80);
assert(low.side>high.side&&low.triple<high.triple);
const {tests}=botTests62();
assert.deepEqual(tests.filter(t=>!t.pass),[]);
console.log('25200 landings OK',low,high,tests.length,'bot tests OK');
import {followRoute} from './bot62.js';
const plan=['T19','D6'];
followRoute(plan,['S19','Bull']);
assert.deepEqual(plan,['S19','Bull']);

// Regression checks for compact mode, new games and rare scoring outcomes.
import {tests63,tests64,gameFamilies63} from './experience63.js';
import {test70} from './next70.js';
import {validPlan62} from './bot62.js';
const suite86=[...tests63(),...tests64(),...test70()];
assert.deepEqual(suite86.filter(t=>!t.pass),[]);
assert.equal(gameFamilies63.filter(f=>f[5].includes('x01')).length,1);
assert.ok(gameFamilies63.some(f=>f[5].includes('decathlon86')));
for(const avg of [40,80]){
 const rng=rng62(86),rare=new Set();
 let darts=0;
 for(let leg=0;leg<500;leg++){
   const a=plannedLeg62(501,avg,'balanced','straight','double',rng);
   assert.ok(validPlan62(a,501));
   darts+=a.length;
   for(const hit of a.slice(0,3))if(['D1','D20','Mis'].includes(hit))rare.add(hit);
 }
 assert.equal(rare.size,3);
 assert.ok(Math.abs(1503*500/darts-avg)<3);
}
console.log(suite86.length,'practice, career and input checks OK; 1000 additional legs OK');

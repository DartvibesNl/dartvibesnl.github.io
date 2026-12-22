import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateStatistics as calc} from '../src/statistics/engine.js';
import {buildProjection} from '../src/data/migration.js';
const leg=(id,other={})=>({id,profileId:'default',origin:'legacy-local',mode:'501',start:501,points:501,darts:21,win:true,finish:40,...other});
const visit=(legId,index,score,dartCount=3,other={})=>({id:legId+'-'+index,legId,profileId:'default',index,score,dartCount,...other});
const sample=[leg('a'),leg('b',{points:300,darts:18,win:false,finish:0})];
test('weighted average and leg win percentage, not mean of leg averages',()=>{
  const s=calc({legs:sample},'default');
  assert.equal(s.average,3*801/39);assert.equal(s.winRate,50);assert.equal(s.bestLeg,21);assert.equal(s.highestFinish,40);
});
test('empty data is unknown, genuine zero is distinct',()=>{
  const s=calc({},'default');assert.equal(s.average,null);assert.equal(s.winRate,null);assert.equal(s.maxes,null);
  const zero=calc({legs:[leg('z',{points:0,darts:3,win:false})],visits:[visit('z',0,0)]},'default');
  assert.equal(zero.average,0);assert.equal(zero.maxes,0);assert.equal(zero.winRate,0);
});
test('profile, simulation, rules, team and duplicate isolation',()=>{
  const rows=[...sample,leg('a'),leg('p',{profileId:'second'}),leg('virtual',{origin:'career-unclassified'}),leg('301',{start:301}),leg('x',{mode:'x01'}),leg('team',{mode:'x01',ruleIn:'straight',ruleOut:'double',team:true}),leg('pvp',{mode:'pvp'}),leg('xok',{mode:'x01',ruleIn:'straight',ruleOut:'double',team:false})];
  const s=calc({legs:rows},'default');assert.equal(s.legs,2);assert.equal(s.excludedLegs,7);
  assert.equal(calc({legs:rows},'second').legs,1);
});
test('valid complete visit history gives first nine and score distribution',()=>{
  const l=leg('a',{darts:12,finish:41});
  const visits=[180,140,140,41].map((v,i)=>visit('a',i,v));
  const s=calc({legs:[l],visits},'default');
  assert.equal(s.firstNineAverage,460/3);assert.equal(s.firstNineLegs,1);assert.equal(s.maxes,1);
  assert.deepEqual(s.distribution,{'0–59':1,'60–99':0,'100–139':0,'140–179':2,'180':1});
});
test('partial, inconsistent, repeated and wrong-profile visit data is omitted',()=>{
  const l=leg('a',{darts:12});
  const visits=[180,140,140,41].map((v,i)=>visit('a',i,v));
  for(const rows of [visits.slice(0,3),[...visits,visits[0]],visits.map((v,i)=>i===0?{...v,score:179}:v),visits.map((v,i)=>i===0?{...v,profileId:'other'}:v),visits.map((v,i)=>i===0?{...v,rest:100}:v)]){
    const s=calc({legs:[l],visits:rows},'default');assert.equal(s.completeLegs,0);assert.equal(s.firstNineAverage,null);assert.equal(s.maxes,null);assert.equal(s.average,125.25);
  }
});
test('short leg and unknown double attempts do not fabricate opening average or double rate',()=>{
  const l=leg('a',{darts:9,finish:141,doubleAttempts:null,doubleHits:null});
  const s=calc({legs:[l]},'default');assert.equal(s.firstNineAverage,null);assert.equal(s.doubleRate,null);
  const d=calc({legs:[leg('a',{doubleAttempts:3,doubleHits:1}),leg('b',{doubleAttempts:7,doubleHits:0}),leg('c',{doubleAttempts:1,doubleHits:3})]},'default');
  assert.equal(d.doubleRate,10);assert.equal(d.doubleLegs,2);
});
test('invalid wins, impossible scores and unavailable finishes are not records',()=>{
  const s=calc({legs:[leg('bad',{points:400}),leg('bad2',{darts:2}),leg('valid',{finish:169}),leg('unknown',{win:null,points:300,finish:170})]},'default');
  assert.equal(s.legs,2);assert.equal(s.highestFinish,null);assert.equal(s.knownOutcomes,1);
});
test('real Alpha 1 legacy projection merges observations and adds rule metadata without changing raw data',()=>{
  const entries=[{key:'dartvibesnl-history',value:JSON.stringify([{id:'x',mode:'x01',start:501,points:501,darts:12,win:true,finish:41}])},{key:'dartvibesnl-history-coach22',value:JSON.stringify({logs:[{id:'x',kind:'x01',start:501,score:501,darts:12,win:true,checkout:41,ruleIn:'straight',ruleOut:'double',players:[{partner:''}],visits:[180,140,140,41].map(score=>({score,n:3}))}]})}];
  const p=buildProjection(entries);assert.equal(p.legs.length,1);assert.equal(p.legs[0].team,false);assert.equal(calc(p,'default').legs,1);
  assert.deepEqual(p.raw.map(({key,value})=>({key,value})),entries);
});

import {test} from 'node:test';import assert from 'node:assert/strict';
import {measuredDoubles,personalRoutes,customRules,customResult,throwTiming,qualificationSeeds,motionPeaks} from '../src/analysis/upgrade15.js';
import {createRoundRobin,recordResult,standings} from '../src/analysis/platform15.js';
test('personal finish routes use explicit valid double attempts and exclude duplicate, team and missing aim logs',()=>{
 const row={id:'a',kind:'x01',ruleIn:'straight',ruleOut:'double',players:[{partner:''}],aims:[...Array(8).fill({target:'D16',hit:'D16'}),...Array(2).fill({target:'D16',hit:'Mis'}),{target:'D20',hit:'not-known'}]};
 const e=measuredDoubles([row,row,{...row,id:'b',players:[{partner:'X'}]},{...row,id:'c',ruleOut:'master'}]);assert.deepEqual(e,{D16:{attempts:10,hits:8}});
 const r=personalRoutes(80,3,e);assert.deepEqual(r[0].route,['T16','D16']);assert.equal(r[0].rate,.8);
 assert.deepEqual(personalRoutes(169,3,e),[]);assert.deepEqual(personalRoutes(80,1,e),[]);assert.deepEqual(personalRoutes(32,3,{D16:{attempts:9,hits:9}}),[]);
 for(let n=2;n<=170;n++)for(const r of personalRoutes(n,3,{D16:{attempts:10,hits:8},Bull:{attempts:10,hits:5}})){const sum=r.route.reduce((acc,v)=>acc+(v==='Bull'?50:v[0]==='D'?2*Number(v.slice(1)):v[0]==='T'?3*Number(v.slice(1)):Number(v)),0);assert.equal(sum,n);assert.match(r.route.at(-1),/^(D\d+|Bull)$/);}
});
test('existing custom rules migrate to at-least +1/0, exact scoring and penalties',()=>{
 const old={id:1,name:'A',target:60,turns:3};assert.equal(customRules(old).rule,'atLeast');assert.deepEqual(customResult(old,[60,100,20]),{hits:2,score:2,turns:3,done:true});
 const exact={...old,rule:'exact',hit:3,miss:2};assert.equal(customResult(exact,[60,100,20]).score,-1);assert.throws(()=>customResult(exact,[179],n=>n!==179));assert.throws(()=>customResult(old,[60,60,60,60]));
});
test('video timing uses only explicit ordered marks',()=>{assert.equal(throwTiming([]).mean,null);assert.deepEqual(throwTiming([1,3,6]),{count:3,intervals:[2,3],mean:2.5,spread:1});assert.throws(()=>throwTiming([1,1]));});
test('knockout seeds only from completed games, rejects unresolved boundary ties',()=>{
 let t=createRoundRobin(['A','B','C','D'],2,3);assert.throws(()=>qualificationSeeds(t,standings(t),2));
 for(const m of t.matches)t=recordResult(t,m.id,m.a<m.b?3:0,m.a<m.b?0:3);
 assert.deepEqual(qualificationSeeds(t,standings(t),4),['A','D','B','C']);
 assert.deepEqual(qualificationSeeds(t,standings(t),2),['A','B']);
 const rows=standings(t);rows[2]={...rows[2],wins:rows[1].wins,for:rows[1].for,against:rows[1].against};assert.throws(()=>qualificationSeeds(t,rows,2));
});

test('motion suggestions are bounded and calibrated as pixel changes, no release classification',()=>{
 assert.deepEqual(motionPeaks([0,2,20,2,0].map((change,time)=>({change,time}))),[{time:2,change:20}]);assert.deepEqual(motionPeaks([1,1,1].map((change,time)=>({change,time}))),[]);assert.deepEqual(motionPeaks([{time:0,change:999}]),[]);
});

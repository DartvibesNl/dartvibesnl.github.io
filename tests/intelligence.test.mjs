import test from 'node:test';
import assert from 'node:assert/strict';
import {liveProfile} from '../src/integration/live.js';
import {createPlan,readPlan,savePlan,markManual,planProgress,careerEvidence,adaptiveTraining} from '../src/analysis/intelligence.js';
const at=Date.parse('2026-12-23T12:00:00.000Z'), time=n=>new Date(at+n).toISOString();
const leg=(i,n,d=21)=>({id:'leg'+i,mode:'solo',win:true,points:501,darts:d,finish:40,timestamp10:at+n,date:'23-12-2026'});
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
const put=(key,data)=>map.set(key,JSON.stringify(data));
const history='dartvibesnl-history';
test('plan baseline, persistence, real new results, source isolation and legacy preservation',()=>{
 map.clear();put(history,Array.from({length:5},(_,i)=>leg(i,-100-i,30)));
 put('dv63-profiles',[{id:'other',name:'Other'}]);
 put(history+'-p-other',[leg('other',100)]);
 const before=storage.getItem(history);
 const plan=createPlan(liveProfile(storage,'default'),'default','auto',at);
 assert.equal(plan.baseline.legs,5);assert.equal(plan.baseline.average,50.1);
 savePlan(storage,'default',plan);
 assert.equal(storage.getItem(history),before);assert.deepEqual(readPlan(storage,'default'),plan);assert.equal(readPlan(storage,'other'),null);
 put(history,[...JSON.parse(before),...Array.from({length:5},(_,i)=>leg(i+10,100+i,24)),leg('old',-50),leg('future',9999)]);
 put(history+'-road122',{results:[{date:time(50),number:20,goal:10,points:11,darts:5},{date:time(-50),number:20,goal:10,points:10,darts:5}]});
 put(history+'-training62',[{id:'new',kind:'121',date:time(55),rounds:[{target:121,win:true,darts:3},{target:122,win:false,darts:9}]},{id:'old',kind:'121',date:time(-55),rounds:[{target:170,win:true,darts:3}]}]);
 let p=planProgress(liveProfile(storage,'default'),'default',plan,at+1000);
 assert.equal(p.current.legs,5);assert.ok(Math.abs(p.delta-12.525)<1e-8);
 assert.equal(p.roadCount,1);assert.deepEqual(p.checkout,{sessions:1,attempts:2,wins:1,highest:121});
 assert.equal(p.completed,2);
 const marked=markManual(plan,'bob',true);assert.equal(planProgress(liveProfile(storage,'default'),'default',marked,at+1000).completed,3);
 assert.throws(()=>markManual(plan,'road122',true));assert.throws(()=>savePlan(storage,'other',plan));
});
test('unknown dates, duplicate IDs, wrong storage sources and insufficient sample are excluded',()=>{
 map.clear();put(history,[{...leg(1,100),timestamp10:null}]);
 const p=createPlan(liveProfile(storage,'default'),'default','finishing',at);
 const session={id:'a',kind:'121',date:time(100),rounds:[{target:121,win:true,darts:3}]};
 put(history+'-training62',[session,session,{...session,id:'invalid',rounds:[{target:200,win:true,darts:3}]}]);
 put(history+'-lab',{drills:[{...session,id:'bad'}]});
 const result=planProgress(liveProfile(storage,'default'),'default',p,at+1000);
 assert.equal(result.checkout.sessions,0);assert.equal(result.current.legs,0);assert.equal(result.delta,null);
 storage.setItem(history+'-intelligence132','bad');assert.throws(()=>readPlan(storage,'default'));assert.equal(storage.getItem(history+'-intelligence132'),'bad');
});
test('career provenance per profile and save; NPC results excluded',()=>{
 map.clear();
 const career='dartvibesnl-career50-v1';
 const data={version:50,profile:{name:'Example'},field:[],extra52:{matches:[{a:'P',b:'B1',origin:'physical-entry'},{a:'B1',b:'P',origin:'digital'},{a:'P',b:'B2'},{a:'B2',b:'B3',origin:'npc-simulation'}]}};
 put(career,data);put(career+'-2',data);
 let snapshot=liveProfile(storage,'default');
 assert.deepEqual(careerEvidence(snapshot,'default',career),{physical:1,digital:1,unknown:1});
 assert.deepEqual(careerEvidence(snapshot,'default'),{physical:2,digital:2,unknown:2});
 assert.deepEqual(careerEvidence(snapshot,'other'),{physical:0,digital:0,unknown:0});
});

test('adaptive suggestions use recent same-goal sessions, minimum evidence and real checkout outcomes',()=>{
 map.clear();const road=(number,darts,i,goal=10)=>({date:time(-1000-i),number,goal,points:goal,darts});
 put(history+'-road122',{results:[road(20,7,1),road(20,8,2),road(20,9,3),road(19,14,4),road(19,15,5),road(19,16,6),road(20,100,7,30)]});
 put(history+'-training62',[{id:'one',kind:'121',date:time(-100),rounds:[...Array.from({length:5},()=>({target:121,win:false,darts:9})),...Array.from({length:5},()=>({target:120,win:true,darts:6}))]}]);
 const a=adaptiveTraining(liveProfile(storage,'default'),'default',at);assert.equal(a.road.number,19);assert.equal(a.road.enough,true);assert.equal(a.road.rows[0].average,8);assert.equal(a.checkout.target,121);assert.equal(a.checkout.attempts,5);
 assert.equal(adaptiveTraining(liveProfile(storage,'other'),'other',at).checkout,null);
});

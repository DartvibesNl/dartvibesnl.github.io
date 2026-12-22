import test from 'node:test';
import assert from 'node:assert/strict';
import {liveProfile,liveReport} from '../src/integration/live.js';
import {matchCapture,bookedCapture,cameraRows} from '../src/analysis/camera.js';
import {buildProjection} from '../src/data/migration.js';
import {log52} from '../career52.js';
const leg={id:'a',mode:'501',points:501,darts:21,win:true,finish:40,date:'2026-12-23'};
const storage=map=>({getItem:k=>map[k]??null,setItem:()=>{throw Error('must not write');}});
test('live profile only reads known profile keys and never writes',()=>{
 const s=liveProfile(storage({'dartvibesnl-history':JSON.stringify([leg]),'dartvibesnl-history-p-other':JSON.stringify([{...leg,id:'b'}]),'dv63-profiles':JSON.stringify([{id:'other',name:'Other'}])}),'default');
 assert.equal(s.legs.length,1);assert.equal(s.legs[0].profileId,'default');assert.equal(liveReport(s,'default',0,'doubles').coach.gameIds[0],'bob');
});
test('non-default profile remains isolated',()=>{
 const s=liveProfile(storage({'dartvibesnl-history':JSON.stringify([leg]),'dartvibesnl-history-p-other':JSON.stringify([{...leg,id:'b'}]),'dv63-profiles':JSON.stringify([{id:'other',name:'Other'}])}),'other');
 assert.equal(s.legs.length,1);assert.equal(s.legs[0].profileId,'other');
});
test('camera capture must match turn, score, dart count and certainty; no bust capture',()=>{
 const h={label:'T20',point:{x:100,y:52}},b={x:100,y:100},t={x:100,y:20};
 const c=matchCapture([h,h,h],b,t,'turn');assert.equal(c.score,180);assert.equal(bookedCapture(c,'turn',180,3),c);
 for(const args of [['other',180,3,false],['turn',140,3,false],['turn',180,2,false],['turn',180,3,true]])assert.equal(bookedCapture(c,...args),null);
 assert.equal(matchCapture([h,{...h,corrected:true}],b,t,'turn'),null);
});
test('recorded match camera data projects only with individual profile and valid visit',()=>{
 const h={label:'T20',point:{x:100,y:52}},c=matchCapture([h,h,h],{x:100,y:100},{x:100,y:20},'turn');
 const detail={id:'a',kind:'x01',start:501,score:180,darts:3,win:false,ruleIn:'straight',ruleOut:'double',players:[{partner:''}],visits:[{score:180,n:3,rest:321,camera13:c}]};
 const project=()=>buildProjection([{key:'dartvibesnl-history-coach22',value:JSON.stringify({logs:[detail]})}]);
 assert.equal(cameraRows(project(),'default').length,3);detail.visits[0].score=140;assert.equal(cameraRows(project(),'default').length,0);
 detail.visits[0].score=180;detail.players[0].partner='Team';assert.equal(cameraRows(project(),'default').length,0);
});
test('career source provenance is additive; unknown old results are not reclassified',()=>{
 const s={season:1,profile:{name:'Test'},field:[]};
 log52(s,'P','B1','P',{origin:'digital'});log52(s,'P','B1','P',{origin:'physical-entry'});log52(s,'P','B1','P');log52(s,'B1','B2','B1');
 assert.deepEqual(s.extra52.matches.map(x=>x.origin),['npc-simulation','unknown','physical-entry','digital']);
});

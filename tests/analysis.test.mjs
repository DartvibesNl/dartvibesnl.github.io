import test from 'node:test';
import assert from 'node:assert/strict';
import {dayOf,periodReport,performanceLab,personalCoach,recordTimeline} from '../src/analysis/performance.js';
import {cameraKey,confirmedCapture,cameraRows,normalizedPosition} from '../src/analysis/camera.js';
import {careerOverview,previewCareer} from '../src/analysis/career.js';
import {createCareer} from '../career-engine.js';
const l=(id,date,points=300,darts=18)=>({id,date,points,darts,start:501,mode:'501',win:false,origin:'legacy-local',profileId:'default'});
test('strict date validation and timezone-neutral calendar ranges',()=>{
 assert.equal(dayOf('29-2-2024'),dayOf('2024-02-29'));assert.equal(dayOf('31-2-2024'),null);assert.equal(dayOf('12/22/2026'),null);
 const snapshot={legs:[l('a','22-12-2026'),l('b','16-12-2026',400,18),l('c','15-12-2026',200,18),l('unknown','?'),l('duplicate','22-12-2026'),l('duplicate','15-12-2026')]};
 const r=periodReport(snapshot,'default',7,dayOf('2026-12-22'));assert.equal(r.current.legs,2);assert.equal(r.previous.legs,1);assert.equal(r.delta,25);assert.equal(r.unknownDates,1);
});
test('unknown comparison is not zero; empty lab and coach are honest',()=>{
 const r=periodReport({legs:[]},'default',30,dayOf('2026-12-22'));assert.equal(r.delta,null);
 const lab=performanceLab({},'default');assert.equal(lab.bustRate,null);assert.equal(lab.legVariation,null);assert.equal(personalCoach(lab).focus,'balanced');assert.equal(personalCoach(lab,'doubles').focus,'doubles');
});
test('coach uses recorded double attempts, minimum evidence threshold',()=>{
 const a={...l('a','2026-12-22'),doubleAttempts:10,doubleHits:1},b={...l('b','2026-12-22'),doubleAttempts:10,doubleHits:1};
 assert.notEqual(personalCoach(performanceLab({legs:[a]},'default')).focus,'doubles');
 assert.equal(personalCoach(performanceLab({legs:[a,b]},'default')).focus,'doubles');
});
test('camera geometry, uncertainty and manual correction filters',()=>{
 const bull={x:100,y:100},top={x:100,y:20};assert.deepEqual(normalizedPosition(top,bull,top),{x:0,y:-170});
 const cap=confirmedCapture([{label:'T20',point:{x:100,y:52}},{label:'D20',point:top,wire:true},{label:'S20',point:{x:100,y:50},corrected:true}],bull,top,'id');
 assert.equal(cap.points.length,1);assert.equal(confirmedCapture([{label:'Mis'}],bull,top,'other'),null);
 const s={raw:[{key:cameraKey('default'),value:JSON.stringify([cap])}]};assert.equal(cameraRows(s,'default').length,1);assert.equal(cameraRows(s,'p2').length,0);
 s.raw[0].value=JSON.stringify([cap,cap]);assert.equal(cameraRows(s,'default').length,0);
});
test('career overview uses existing career engine and never modifies a save',()=>{
 const s=createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501});
 const snapshot={careerSaves:[{id:'slot',slot:1,profileId:'default',sourceKey:'career',season:1}],raw:[{key:'career',value:JSON.stringify(s)}]};
 const before=JSON.stringify(snapshot),rows=careerOverview(snapshot,'default');assert.equal(rows.length,1);assert.equal(rows[0].rank,201);assert.equal(careerOverview(snapshot,'other').length,0);
 const event=rows[0].events.find(e=>e.eligible&&e.id==='ukopen');assert.ok(event);
 const rowBefore=JSON.stringify(rows[0]);const result=previewCareer(rows[0],event.id);assert.equal(result.origin,'digital-preview');assert.equal(typeof result.win,'boolean');assert.equal(JSON.stringify(rows[0]),rowBefore);assert.equal(JSON.stringify(snapshot),before);
});
test('invalid career is quarantined rather than repaired',()=>{
 const s={careerSaves:[{id:'a',profileId:'default',sourceKey:'bad'}],raw:[{key:'bad',value:'{}'}]};assert.ok(careerOverview(s,'default')[0].error);
});

test('record timeline groups legacy days, excludes undated and other-profile legs',()=>{
 const rows=[{...l('a','2026-12-20'),darts:30,finish:40},{...l('b','2026-12-21'),darts:24,finish:80},{...l('c','2026-12-21'),darts:21,finish:100},{...l('d','2026-12-22'),darts:30,finish:40},{...l('unknown','?'),darts:9,finish:170},{...l('other','2026-12-23'),profileId:'other',darts:9,finish:170}];
 const r=recordTimeline({legs:rows.map(r=>({...r,win:true,points:501}))},'default',dayOf('2026-12-24'));assert.equal(r.unknown,1);assert.equal(r.datedLegs,4);assert.deepEqual(r.events.filter(e=>e.kind==='leg').map(e=>e.value),[21,30]);assert.deepEqual(r.events.filter(e=>e.kind==='finish').map(e=>e.value),[100,40]);
});

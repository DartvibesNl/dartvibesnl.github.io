import test from 'node:test';
import assert from 'node:assert/strict';
import {capture,createBackup,readBackup,buildProjection,validateEntries} from '../src/data/migration.js';
const entry=(key,value)=>({key,value:JSON.stringify(value)});
const base='dartvibesnl-history';
const summary={id:'a',mode:'x01',start:501,points:501,darts:15,win:true,finish:40,date:'22-12-2026',doubleAttempts:2,doubleHits:1};
const detail={id:'a',kind:'x01',matchId:'m1',start:501,score:501,darts:15,win:true,checkout:40,date:'22-12-2026',doubleAttempts:2,doubleHits:1,matchEnd31:true,visits:[{score:60,n:3,rest:441,restBefore:501,hits:['S20','S20','S20']},{score:100,n:3,rest:341,hits:[]}]};
const fixture=()=>[
 entry(base,[summary,{id:'b',mode:'301',points:301,darts:21,win:true,doubleAttempts:0,doubleHits:0}]),
 entry(base+'-coach22',{logs:[detail],match:{done:false}}),
 entry('dv63-profiles',[{id:'p1',name:'Test'}]),
 entry(base+'-p-p1',[summary]),entry(base+'-p-p1-nickname','Andere speler'),
 entry(base+'-lab',{drills:[{kind:'bob',result:'12'},{kind:'bob',result:'12'}],heat:['D20']}),
 entry(base+'-road122',{results:[{number:20,points:10,darts:6}],active:{points:2}}),
 entry('dartvibesnl-career50-v1-p-p1-3',{version:50,profile:{name:'Speler'},field:[],season:2,extra52:{matches:[{a:'P',b:'B1',avg:75}]}}),
 entry('dv60-arcadeResults',[{id:'same-game',score:4},{id:'same-game',score:7}]),
 {key:base+'-settings30',value:'broken-json'}
];
test('merges detailed and summary legs by profile + ID; preserves raw bytes',()=>{
 const f=fixture(),p=buildProjection(f);
 assert.equal(p.legs.length,3);assert.equal(p.matches.length,1);assert.equal(p.matches[0].status,'completed');
 assert.equal(p.visits.length,2);assert.equal(p.darts.length,3);
 assert.ok(p.darts.every(d=>d.position===null));
 assert.equal(p.legs.find(r=>r.legacyId==='b').doubleAttempts,null);
 assert.equal(p.raw.find(r=>r.key===base+'-settings30').value,'broken-json');
 assert.equal(p.profiles.length,2);assert.equal(p.careerSaves[0].slot,3);
 assert.equal(p.careerResults[0].origin,'career-unclassified');assert.equal(p.trainingSessions.length,5);
 assert.equal(p.recovery.length,2);assert.equal(p.conflicts.length,1);
 assert.deepEqual(p.raw.map(({key,value})=>({key,value})),validateEntries(f));
});
test('repeated migration has stable projection IDs and no duplicates',()=>{
 const a=buildProjection(fixture()),b=buildProjection(fixture().reverse());
 for(const key of Object.keys(a).filter(k=>k!=='metadata'))assert.deepEqual(a[key],b[key]);
});
test('conflicts quarantine a leg rather than silently choosing a score',()=>{
 const p=buildProjection([entry(base,[summary]),entry(base+'-coach22',{logs:[{...detail,score:480}]})]);
 assert.equal(p.legs.length,0);assert.equal(p.conflicts[0].reason,'conflicting-leg-id');
 assert.equal(p.raw.length,2);
});
test('same-source duplicate and invalid legs are isolated',()=>{
 const p=buildProjection([entry(base,[summary,summary,{...summary,id:'bad',darts:0},{...summary,id:undefined}])]);
 assert.equal(p.legs.length,0);assert.equal(p.conflicts.length,3);
});
test('explicit missed doubles retained; unknown attempts remain unknown',()=>{
 const p=buildProjection([entry(base,[{...summary,id:'lost',win:false,points:400,doubleAttempts:4,doubleHits:0}])]);
 assert.equal(p.legs[0].doubleHits,0);
});
test('invalid input, orphan profile and account namespace preserved without guessing',()=>{
 const f=[entry(base+'-p-orphan',[summary]),entry('dartvibesnl-account-u1',[summary]),entry(base,{bad:true})];
 const p=buildProjection(f);assert.equal(p.raw.length,3);assert.equal(p.legs.length,0);assert.equal(p.conflicts.length,3);
});
test('backup roundtrip preserves corrupt and Unicode raw data; rejects unrelated and duplicate keys',()=>{
 const f=fixture().concat(entry('dv61-motion','🎯'));
 assert.deepEqual(readBackup(JSON.parse(JSON.stringify(createBackup(f)))),validateEntries(f));
 assert.throws(()=>readBackup({format:'wrong',entries:f}));
 assert.throws(()=>createBackup([...f,f[0]]));
 assert.throws(()=>createBackup([{key:'unrelated',value:'private'}]));
});
test('capture is read only and excludes unrelated keys',()=>{
 const f=fixture().concat({key:'other-app',value:'secret'}),m=new Map(f.map(e=>[e.key,e.value]));
 const storage={get length(){return m.size;},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem(){throw Error('must not write');},removeItem(){throw Error('must not delete');}};
 assert.deepEqual(capture(storage),validateEntries(f.slice(0,-1)));assert.equal(m.size,f.length);
});
test('capture rejects changes and storage errors',()=>{
 let n=0;assert.throws(()=>capture({length:1,key:()=>base,getItem:()=>String(n++)}));
 assert.throws(()=>capture({get length(){throw Error('denied');}}));
});
test('corrupt detail and impossible darts do not invent positions or counts',()=>{
 const p=buildProjection([entry(base+'-coach22',{logs:[{...detail, doubleAttempts:99,doubleHits:2,visits:[{score:600,n:3},{score:60,n:3,hits:['fake']}]}]})]);
 assert.equal(p.legs.length,1);assert.equal(p.legs[0].doubleAttempts,null);
 assert.equal(p.visits.length,1);assert.equal(p.darts.length,0);assert.equal(p.conflicts.length,3);
});

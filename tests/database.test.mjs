import test from 'node:test';
import assert from 'node:assert/strict';
import {writeProjection,migrate,openFoundation} from '../src/data/database.js';
import {STORES,buildProjection} from '../src/data/migration.js';
// Minimal transaction test double: checks sequencing, abort propagation and no commit
// on a simulated write failure. This does not substitute for native browser IDB tests.
function fakeDB({failAsync=false,failSync=false}={}){
 const state=new Map(STORES.map(s=>[s,new Map([['old',{id:'old'}]])]));
 const calls=[];
 return {state,calls,transaction(names,mode){
  assert.deepEqual(names,STORES);assert.equal(mode,'readwrite');
  const staged=new Map([...state].map(([k,v])=>[k,new Map(v)]));let aborted=false;
  const tx={error:null,abort(){if(aborted)return;aborted=true;queueMicrotask(()=>tx.onabort?.());},objectStore(name){
    return {clear(){calls.push('clear:'+name);staged.get(name).clear();},add(row){
      calls.push('add:'+name);
      if(failSync&&name==='raw')throw Error('simulated quota');
      if(staged.get(name).has(row.id)){tx.error=Error('duplicate key');tx.abort();return;}
      staged.get(name).set(row.id,row);
    }};
  }};
  queueMicrotask(()=>{if(aborted)return;if(failAsync){tx.error=Error('simulated asynchronous failure');tx.abort();return;}for(const [k,v] of staged)state.set(k,v);tx.oncomplete?.();});
  return tx;
 }};
}
const entries=[{key:'dartvibesnl-history',value:JSON.stringify([{id:'1',mode:'501',points:501,darts:30}])}];
test('all stores updated in one transaction; repeated migration replaces rows',async()=>{
 const db=fakeDB();await migrate(db,entries);await migrate(db,entries);
 assert.equal(db.state.get('legs').size,1);assert.equal(db.state.get('raw').size,1);assert.equal(db.state.get('metadata').size,1);
 assert.ok(db.calls.includes('clear:recovery'));
});
test('synchronous write failure rejects and leaves previous snapshot intact',async()=>{
 const db=fakeDB({failSync:true});await assert.rejects(migrate(db,entries),/simulated quota/);assert.ok(db.state.get('raw').has('old'));
});
test('asynchronous write failure rejects without falsely reporting success',async()=>{
 const db=fakeDB({failAsync:true});await assert.rejects(migrate(db,entries),/asynchronous failure/);assert.ok(db.state.get('raw').has('old'));
});
test('duplicate primary key aborts the transaction',async()=>{
 const db=fakeDB(),p=buildProjection(entries);p.raw.push(p.raw[0]);
 await assert.rejects(writeProjection(db,p),/duplicate key/);assert.ok(db.state.get('raw').has('old'));
});
test('missing IndexedDB reports an error instead of falling back to destructive writes',async()=>{await assert.rejects(openFoundation(null),/niet beschikbaar/);});

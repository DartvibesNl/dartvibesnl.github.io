import {STORES,buildProjection,validateEntries} from './migration.js';
export const DATABASE='DartVibesNLFoundation';
export const VERSION=1;
export function openFoundation(factory=globalThis.indexedDB,name=DATABASE){
  if(!factory)return Promise.reject(Error('IndexedDB is niet beschikbaar.'));
  return new Promise((resolve,reject)=>{
    const req=factory.open(name,VERSION);
    let blocked=false;
    req.onupgradeneeded=()=>{for(const store of STORES)if(!req.result.objectStoreNames.contains(store))req.result.createObjectStore(store,{keyPath:'id'});};
    req.onerror=()=>reject(req.error||Error('Database openen mislukt.'));
    req.onblocked=()=>{blocked=true;reject(Error('Database is geblokkeerd door een ander tabblad.'));};
    req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
  });
}
function completion(tx){
  return new Promise((resolve,reject)=>{
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error||Error('Database-transactie afgebroken.'));
    tx.onerror=()=>{/* Default abort: no partially written snapshot. */};
  });
}
export async function writeProjection(db,projection){
  const tx=db.transaction(STORES,'readwrite'), done=completion(tx);
  try{
    for(const store of STORES){
      const target=tx.objectStore(store);
      target.clear();
      for(const row of projection[store])target.add(row);
    }
  }catch(e){try{tx.abort();}catch{}await done.catch(()=>{});throw e;}
  await done;
  return projection.metadata[0];
}
export async function migrate(db,entries){
  return writeProjection(db,buildProjection(entries));
}
function readAll(db,store){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(store,'readonly'), req=tx.objectStore(store).getAll();
    let rows;req.onsuccess=()=>{rows=req.result;};
    tx.oncomplete=()=>resolve(rows);
    tx.onabort=()=>reject(tx.error||Error('Lezen afgebroken.'));
    req.onerror=()=>reject(req.error);
  });
}
export async function readSnapshot(db){
  // single transaction locks the raw and metadata snapshot to the same committed revision.
  const tx=db.transaction(['raw','metadata'],'readonly'),done=completion(tx);
  const raw=tx.objectStore('raw').getAll(),meta=tx.objectStore('metadata').get('snapshot');
  await done;
  if(!meta.result)return null;
  return {entries:validateEntries(raw.result.map(({key,value})=>({key,value}))),metadata:meta.result};
}
export const readCollection=(db,name)=>{if(!STORES.includes(name))throw Error('Onbekende collectie.');return readAll(db,name);};

// A reader sees one complete committed revision, even if another tab migrates.
export async function readStatisticsSnapshot(db){
  const names=['profiles','legs','visits','trainingSessions','careerSaves','careerResults','raw','metadata'];
  const tx=db.transaction(names,'readonly'),done=completion(tx);
  const requests=Object.fromEntries(names.map(name=>[name,tx.objectStore(name).getAll()]));
  await done;
  const metadata=requests.metadata.result.find(row=>row.id==='snapshot');
  if(!metadata)return null;
  return {metadata,...Object.fromEntries(names.filter(name=>name!=='metadata').map(name=>[name,requests[name].result]))};
}

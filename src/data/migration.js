import {bookedCapture} from '../analysis/camera.js';
// DartVibesNL 13.0 Alpha 1: a read-only projection of legacy storage.
// Legacy storage remains authoritative. Never write to it from this module.
export const FORMAT = 'dartvibesnl-foundation-v1';
export const STORES = ['raw','profiles','matches','legs','visits','darts','trainingSessions','careerSaves','careerResults','recovery','settings','conflicts','metadata'];
const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const validId = x => typeof x === 'string' && x.length > 0 && x.length <= 256;
const nonneg = x => Number.isSafeInteger(x) && x >= 0;
const starts = x => Number.isSafeInteger(x) && x >= 2 && x <= 1001;
const identity = (...parts) => JSON.stringify(parts);
export const isLegacyKey = k => typeof k === 'string' && /^(dartvibesnl(?:-|$)|dv\d{2}-)/.test(k);
export function capture(storage) {
  function scan() {
    const entries = [];
    for (let i=0;i<storage.length;i++) {
      const key=storage.key(i);
      if (!isLegacyKey(key)) continue;
      const value=storage.getItem(key);
      if (typeof value !== 'string') throw Error('Opslag veranderde tijdens het lezen. Probeer opnieuw.');
      entries.push({key,value});
    }
    return entries.sort((a,b)=>a.key.localeCompare(b.key));
  }
  const a=scan(), b=scan();
  if (JSON.stringify(a)!==JSON.stringify(b)) throw Error('Opslag veranderde tijdens het lezen. Probeer opnieuw.');
  return a;
}
export function validateEntries(entries) {
  if (!Array.isArray(entries)) throw Error('Ongeldige back-up.');
  const seen=new Set();
  for (const e of entries) {
    if (!plain(e)||!isLegacyKey(e.key)||typeof e.value!=='string'||seen.has(e.key)) throw Error('Ongeldige of dubbele opslagsleutel.');
    seen.add(e.key);
  }
  return entries.map(({key,value})=>({key,value})).sort((a,b)=>a.key.localeCompare(b.key));
}
export function createBackup(entries) {
  return {format:FORMAT,createdAt:new Date().toISOString(),entries:validateEntries(entries)};
}
export function readBackup(value) {
  if (!plain(value)||value.format!==FORMAT) throw Error('Geen Foundation Alpha 1-back-up.');
  return validateEntries(value.entries);
}
const legacyModes=new Set(['501','301','solo','pvp','x01']);
const segment=/^(Mis|25|Bull|[SDT](?:[1-9]|1\d|20))$/;
export function buildProjection(input) {
  const entries=validateEntries(input);
  const out=Object.fromEntries(STORES.map(k=>[k,[]]));
  const parsed=new Map();
  function issue(key,reason,detail='') {
    out.conflicts.push({id:identity(key,reason,detail),sourceKey:key,reason,detail});
  }
  for(const entry of entries){
    out.raw.push({id:entry.key,...entry});
    try {parsed.set(entry.key,JSON.parse(entry.value));}
    catch {issue(entry.key,'invalid-json');}
  }
  const profiles=new Map([['default',{id:'default',name:'Hoofdprofiel'}]]);
  const rows=parsed.get('dv63-profiles');
  if(Array.isArray(rows)) for(const p of rows){
    if(plain(p)&&validId(p.id)&&/^[A-Za-z0-9_-]+$/.test(p.id)&&p.id!=='default'&&typeof p.name==='string'){
      if(profiles.has(p.id)) issue('dv63-profiles','duplicate-profile',p.id);
      else profiles.set(p.id,{id:p.id,name:p.name});
    }else issue('dv63-profiles','invalid-profile',String(p?.id??''));
  }
  // Recover the active profile namespace even if its roster entry was lost.
  const active=parsed.get('dv63-active-profile');
  if(validId(active)&&/^[A-Za-z0-9_-]+$/.test(active)&&!profiles.has(active)){
    profiles.set(active,{id:active,name:null});
    issue('dv63-active-profile','missing-profile-metadata',active);
  }
  const prefix='dartvibesnl-history';
  const suff=id=>id==='default'?'':'-p-'+id;
  for(const p of profiles.values()){
    const n=parsed.get(prefix+suff(p.id)+'-nickname');
    out.profiles.push({...p,name:typeof n==='string'&&n?n:p.name,active:p.id===(active??'default')});
  }
  const ids=[...profiles.keys()].filter(x=>x!=='default').sort((a,b)=>b.length-a.length);
  const candidates=new Map(), matches=new Map();
  function profileHistory(key) {
    for(const id of ids){const base=prefix+suff(id);if(key===base||key.startsWith(base+'-'))return {id,suffix:key.slice(base.length)};}
    if(key===prefix||key.startsWith(prefix+'-')&&!key.startsWith(prefix+'-p-'))return {id:'default',suffix:key.slice(prefix.length)};
    return null;
  }
  function candidate(row,source,profile,kind) {
    if(!plain(row)||!validId(row.id)){issue(source,'missing-leg-id',String(row?.date??''));return;}
    const points=kind==='detail'?row.score:row.points;
    const darts=row.darts;
    if(!nonneg(points)||!Number.isSafeInteger(darts)||darts<=0||points>60*darts){issue(source,'invalid-leg',row.id);return;}
    const mode=kind==='detail'?'x01':row.mode;
    const start=starts(row.start)?row.start:starts(row.game)?row.game:starts(row.players?.[0]?.start)?row.players[0].start:mode==='501'||mode==='solo'?501:mode==='301'?301:null;
    const item={profileId:profile,legacyId:row.id,sourceKey:source,source:kind,points,darts,start,mode,
      matchId:validId(row.matchId)?row.matchId:null,win:typeof row.win==='boolean'?row.win:null,
      firstNine:Number.isFinite(row.firstNine)?row.firstNine:Number.isFinite(row.players?.[0]?.firstNine)?row.players[0].firstNine:null,
      finish:nonneg(row.checkout)?row.checkout:nonneg(row.finish)?row.finish:null,
      doubleAttempts:nonneg(row.doubleAttempts)&&row.doubleAttempts>0?row.doubleAttempts:null,
      doubleHits:nonneg(row.doubleHits)&&(row.doubleHits>0||row.doubleAttempts>0)?row.doubleHits:null,
      date:typeof row.date==='string'?row.date:null,timestamp:Number.isFinite(row.timestamp10)?row.timestamp10:null,
      input:kind==='detail'&&Array.isArray(row.visits)&&row.visits.some(v=>Array.isArray(v?.hits)&&v.hits.length)?'segment-or-mixed':'unknown',
      ruleIn:typeof row.ruleIn==='string'?row.ruleIn:null,ruleOut:typeof row.ruleOut==='string'?row.ruleOut:null,
      team:kind==='detail'&&Array.isArray(row.players)&&row.players.length>0?Boolean(row.players[0]?.partner):null,origin:'legacy-local',row};
    const id=identity(profile,row.id);
    if(!candidates.has(id)) candidates.set(id,[]);
    candidates.get(id).push(item);
  }
  function training(source,profile,rows,origin) {
    if(!Array.isArray(rows)){if(rows!==undefined)issue(source,'invalid-training-list');return;}
    // Many old training games reuse game IDs or have no ID. Keep entries source-scoped; no guesswork.
    rows.forEach((row,index)=>{
      if(!plain(row)){issue(source,'invalid-training-row',String(index));return;}
      out.trainingSessions.push({id:identity(source,index),profileId:profile,sourceKey:source,sourceIndex:index,
        legacyId:validId(row.id)?row.id:null,identityQuality:'snapshot-only',origin,kind:row.kind??row.mode??null,date:row.date??null,record:row});
    });
  }
  for(const [key,value] of parsed){
    const p=profileHistory(key);
    if(p){
      const {id:profile,suffix}=p;
      if(suffix===''){
        if(!Array.isArray(value)){issue(key,'invalid-history');continue;}
        const others=[];
        value.forEach(r=>{if(legacyModes.has(r?.mode))candidate(r,key,profile,'history');else others.push(r);});
        training(key,profile,others,'legacy-training');
      }else if(suffix==='-coach22'){
        if(!Array.isArray(value?.logs)){issue(key,'invalid-coach-log');continue;}
        const others=[];
        value.logs.forEach(r=>{if(r?.kind==='x01')candidate(r,key,profile,'detail');else others.push(r);});
        training(key,profile,others,'legacy-training');
        if(plain(value.match))out.recovery.push({id:key,profileId:profile,sourceKey:key,kind:'unified-match',active:value.match.done===false});
      }else if(suffix==='-lab') training(key,profile,value?.drills,'legacy-training');
      else if(suffix==='-extra21') training(key,profile,value?.results,'legacy-training');
      else if(suffix==='-training62') training(key,profile,value,'legacy-training');
      else if(suffix==='-road122'){
        training(key,profile,value?.results,'legacy-training');
        if(value?.active)out.recovery.push({id:key,profileId:profile,sourceKey:key,kind:'road-to-10',active:true});
      }else if(/^-resume21$|^-undo31$|^-battle30$|^-drill86-|^-wk87$/.test(suffix)){
        if(value!==null)out.recovery.push({id:key,profileId:profile,sourceKey:key,kind:suffix,active:null});
      }else out.settings.push({id:key,profileId:profile,sourceKey:key});
      continue;
    }
    const careerBase='dartvibesnl-career50-v1';
    if(key===careerBase||key.startsWith(careerBase+'-')){
      let owner=null,slot=null;
      for(const id of [...ids,'default']){
        const base=careerBase+suff(id);
        if(key===base){owner=id;slot=1;break;}
        if(key.startsWith(base+'-')&&/^[2-5]$/.test(key.slice(base.length+1))){owner=id;slot=Number(key.slice(base.length+1));break;}
      }
      if(owner===null){issue(key,'unknown-career-profile');continue;}
      if(!plain(value)||value.version!==50||!plain(value.profile)||!Array.isArray(value.field)){issue(key,'invalid-career-save');continue;}
      out.careerSaves.push({id:key,profileId:owner,slot,sourceKey:key,season:value.season??null});
      const results=value.extra52?.matches;
      if(Array.isArray(results)) results.forEach((r,i)=>{
        if(plain(r))out.careerResults.push({id:identity(key,i),profileId:owner,careerId:key,sourceKey:key,sourceIndex:i,origin:r.origin==='digital'?'career-digital':r.origin==='physical-entry'?'career-physical-entry':r.origin==='npc-simulation'?'career-npc-simulation':'career-unclassified',record:r});
      });
      continue;
    }
    if(key.startsWith(prefix+'-p-')||key.startsWith('dartvibesnl-account-')){issue(key,'unresolved-namespace');continue;}
    const arcade='dv60-arcadeResults';
    const arcadeOwner=[...ids,'default'].find(id=>key===arcade+suff(id));
    if(arcadeOwner!==undefined)training(key,arcadeOwner,value,'legacy-training');
    else out.settings.push({id:key,profileId:null,sourceKey:key});
  }
  for(const [id,list] of candidates){
    const keys=['points','darts','start','win','matchId','finish','date'];
    const incompatible=keys.some(k=>new Set(list.map(r=>r[k]).filter(x=>x!==null)).size>1);
    // Duplicate IDs *within* one source are ambiguous, even if they look alike.
    if(incompatible||new Set(list.map(r=>r.sourceKey)).size!==list.length){
      issue(id,'conflicting-leg-id',list.map(r=>r.sourceKey).join(' | '));continue;
    }
    const detail=list.find(r=>r.source==='detail'), best=detail??list[0];
    const value=k=>list.find(r=>r[k]!==null&&r[k]!==undefined)?.[k]??null;
    const attempts=value('doubleAttempts'), hits=value('doubleHits');
    const badDoubles=(attempts!==null&&attempts>best.darts)||(hits!==null&&(attempts===null||hits>attempts));
    if(badDoubles)issue(id,'invalid-double-count');
    const leg={id,profileId:best.profileId,legacyId:best.legacyId,sourceKeys:list.map(r=>r.sourceKey),
      points:best.points,darts:best.darts,start:value('start'),mode:best.mode,win:value('win'),
      date:value('date'),timestamp:value('timestamp'),finish:value('finish'),firstNine:value('firstNine'),
      doubleAttempts:badDoubles?null:attempts,
      doubleHits:badDoubles?null:hits,
      origin:'legacy-local',input:best.input,matchId:value('matchId'),ruleIn:value('ruleIn'),ruleOut:value('ruleOut'),team:value('team'),
      gameType:detail&&Array.isArray(detail.row.players)&&detail.row.players.length===1?'training':detail&&Array.isArray(detail.row.players)&&detail.row.players.length>=2?'match':best.mode==='solo'?'training':null,
      decider:detail?.row.pressure30===true&&detail.row.players?.length===2?true:null};
    out.legs.push(leg);
    if(leg.matchId){
      const mid=identity(leg.profileId,leg.matchId);
      if(!matches.has(mid))matches.set(mid,{id:mid,profileId:leg.profileId,legacyId:leg.matchId,legIds:[],status:'unknown',origin:'legacy-local'});
      matches.get(mid).legIds.push(id);
      if(detail?.row.matchEnd31===true||best.row.matchEnd===true)matches.get(mid).status='completed';
    }
    if(Array.isArray(detail?.row.visits))detail.row.visits.forEach((v,i)=>{
      if(!plain(v)||!nonneg(v.score)||!Number.isInteger(v.n)||v.n<1||v.n>3||v.score>60*v.n){issue(id,'invalid-visit',String(i));return;}
      const vid=identity(id,i);
      const camera13=leg.team===false&&v.camera13?bookedCapture(v.camera13,v.camera13.id,v.score,v.n,v.bust===true):null;
      out.visits.push({id:vid,legId:id,profileId:leg.profileId,index:i,score:v.score,dartCount:v.n,bust:v.bust===true,rest:nonneg(v.rest)?v.rest:null,restBefore:nonneg(v.restBefore)?v.restBefore:null,...(camera13?{camera13}:{})});
      if(Array.isArray(v.hits)&&v.hits.length<=v.n&&v.hits.every(h=>typeof h==='string'&&segment.test(h))){
        v.hits.forEach((hit,j)=>out.darts.push({id:identity(vid,j),visitId:vid,legId:id,profileId:leg.profileId,index:j,segment:hit,position:null,source:'legacy-segment'}));
      }else if(Array.isArray(v.hits)&&v.hits.length)issue(id,'invalid-dart-segments',String(i));
    });
  }
  out.matches.push(...matches.values());
  // Stable keys for issues even if equal malformed records occurred repeatedly.
  out.conflicts=out.conflicts.map((c,i)=>({...c,id:identity(c.id,i)}));
  const counts=Object.fromEntries(STORES.filter(x=>x!=='metadata').map(x=>[x,out[x].length]));
  out.metadata.push({id:'snapshot',format:FORMAT,createdAt:new Date().toISOString(),counts,authoritative:false});
  return out;
}

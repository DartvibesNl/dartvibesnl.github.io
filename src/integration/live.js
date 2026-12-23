import {buildProjection,validateEntries} from '../data/migration.js';
import {periodReport,slicePeriod,localDay,performanceLab,personalCoach} from '../analysis/performance.js';
import {cameraRows} from '../analysis/camera.js';
// Only the active guest profile's known namespace is read. No shadow or legacy writes.
export function liveProfile(storage,profileId){
  if(typeof profileId!=='string'||!/^[A-Za-z0-9_-]+$/.test(profileId))throw Error('Ongeldig profiel.');
  const suffix=profileId==='default'?'':'-p-'+profileId;
  const base='dartvibesnl-history'+suffix;
  const keys=['dv63-profiles','dv63-active-profile',base,base+'-coach22',base+'-lab',base+'-extra21',base+'-training62',base+'-road122',base+'-camera13','dv60-arcadeResults'+suffix];
  const career='dartvibesnl-career50-v1'+suffix;
  keys.push(career,...[2,3,4,5].map(n=>career+'-'+n));
  const read=()=>keys.flatMap(key=>{const value=storage.getItem(key);return value===null?[]:[{key,value}];});
  const first=read(),second=read();
  if(JSON.stringify(first)!==JSON.stringify(second))throw Error('Gegevens veranderden; ververs opnieuw.');
  return buildProjection(validateEntries(first));
}
const IDS={
  doubles:['bob','121','solo'],scoring:['road122','score','solo'],finishing:['121','170','bob'],variation:['road122','121','solo'],balanced:['road122','bob','121']
};
export function liveReport(snapshot,profileId,days,goal,now=localDay()){
  const report=periodReport(snapshot,profileId,days,now),data=days?slicePeriod(snapshot,profileId,now-days+1,now):snapshot;
  const lab=performanceLab(data,profileId),coach=personalCoach(lab,goal);
  return {...report,lab,coach:{...coach,gameIds:IDS[coach.focus]},camera:cameraRows(snapshot,profileId)};
}

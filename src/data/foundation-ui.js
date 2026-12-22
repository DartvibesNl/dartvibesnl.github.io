import {capture,createBackup,readBackup,buildProjection} from './migration.js';
import {openFoundation,migrate,readSnapshot} from './database.js';
const $=id=>document.getElementById(id);
let db, busy=false, verified=null;
const buttons=[$('scan'),$('snapshot'),$('backup'),$('restore')];
function status(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function display(meta){
  $('counts').replaceChildren();
  if(!meta){$('counts').textContent='Nog geen schaduwkopie.';return;}
  const labels={raw:'Opslagsleutels',profiles:'Profielen',matches:'Wedstrijdgroepen',legs:'Geldige legs',visits:'Beurten',darts:'Bekende segmenten',trainingSessions:'Trainingsregistraties',careerSaves:'Carrières',careerResults:'Carrièreresultaten',recovery:'Herstelgegevens',settings:'Overige sleutels',conflicts:'Te controleren'};
  for(const [key,label] of Object.entries(labels)){
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=String(meta.counts[key]??0);row.append(dt,dd);$('counts').append(row);
  }
}
function controls(){buttons.forEach(b=>b.disabled=busy);$('restore').disabled=busy||!verified;}
async function task(fn){if(busy)return;busy=true;controls();try{await fn();}catch(e){status(e.message||'Actie mislukt. Oude opslag blijft intact.',true);}finally{busy=false;controls();}}
$('scan').onclick=()=>task(async()=>{
  const p=buildProjection(capture(localStorage));display(p.metadata[0]);status('Voorvertoning van lokale gegevens. Niets geschreven.');
});
$('snapshot').onclick=()=>task(async()=>{
  db??=await openFoundation();
  const meta=await migrate(db,capture(localStorage));display(meta);
  status('Schaduwkopie opgeslagen. De oorspronkelijke gegevens zijn niet aangepast.');
});
$('backup').onclick=()=>task(async()=>{
  // Always export the current source, not a possibly outdated projection.
  const backup=createBackup(capture(localStorage)),url=URL.createObjectURL(new Blob([JSON.stringify(backup)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='DartVibesNL-foundation-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  status('Back-up klaargezet. Bewaar dit bestand privé; het bevat alle lokale profielen.');
});
$('file').onchange=()=>task(async()=>{
  verified=null;const file=$('file').files[0];if(!file)return;
  if(file.size>64*1024*1024)throw Error('Back-up is groter dan 64 MB.');
  verified=readBackup(JSON.parse(await file.text()));
  display(buildProjection(verified).metadata[0]);status('Back-up gevalideerd. Er is nog niets hersteld.');
});
$('restore').onclick=()=>task(async()=>{
  if(!verified)return;
  if(!confirm('Alleen de Foundation-schaduwkopie vervangen? De actieve 12.2-opslag blijft intact.'))return;
  db??=await openFoundation();const meta=await migrate(db,verified);display(meta);
  status('Back-up hersteld in de schaduw database. Het actieve spel gebruikt nog de oorspronkelijke opslag.');
});
controls();
task(async()=>{db=await openFoundation();const snapshot=await readSnapshot(db);display(snapshot?.metadata);status('Klaar. Maak eerst een back-up, voer daarna de migratie uit.');});
window.addEventListener('pagehide',()=>{db?.close();db=null;});

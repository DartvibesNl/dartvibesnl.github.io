import {installCamera} from '../../autoscore.js';
import {openFoundation,readStatisticsSnapshot} from '../data/database.js';
import {cameraKey,confirmedCapture} from './camera.js';
const $=id=>document.getElementById(id);
let key=crypto.randomUUID(),profile=null,saved=false;
function reset(){key=crypto.randomUUID();saved=false;const panel=document.querySelector('.autoScore');panel?.querySelector('[data-act=stop]')?.click();$('camera-score').value='';}
$('next').onclick=reset;
$('profile').onchange=()=>{reset();profile=$('profile').value;};
try{
  const db=await openFoundation(),s=await readStatisticsSnapshot(db);db.close();
  for(const p of s?.profiles??[])$('profile').add(new Option(p.name||p.id,p.id));
  if(!s?.profiles.length)throw Error('Maak eerst een schaduwkopie in Data Foundation.');
  if(s.profiles.some(p=>p.active))$('profile').value=s.profiles.find(p=>p.active).id;
  profile=$('profile').value;$('profile').disabled=false;$('next').disabled=false;$('status').textContent='Klaar voor camera-opname.';
  installCamera({input:$('camera-score'),activeKey:()=>profile?key:null,submit:()=>{},speak:()=>{},canBook:()=>false,onCapture:({hits,bull,top,calibration,key:id})=>{
    if(saved||id!==key)throw Error('Deze opname is al verwerkt. Start een nieuwe opname.');
    const capture=confirmedCapture(hits,bull,top,id,new Date().toISOString(),calibration);if(!capture)throw Error('Geen betrouwbare camera-posities.');
    const storage=cameraKey(profile),raw=localStorage.getItem(storage),rows=JSON.parse(raw??'[]');
    if(!Array.isArray(rows)||rows.some(r=>r.id===id))throw Error('Ongeldige of dubbele camera-opname.');
    if(rows.length>=10000)throw Error('Maximum aantal camera-opnames bereikt. Maak een privéback-up.');
    if(localStorage.getItem(storage)!==raw)throw Error('Opslag veranderde. Probeer opnieuw.');
    localStorage.setItem(storage,JSON.stringify([...rows,capture]));saved=true;
    return capture.points.length+' camera-posities opgeslagen. Maak een nieuwe schaduwkopie.';
  }});
}catch(e){$('status').textContent=e.message;}

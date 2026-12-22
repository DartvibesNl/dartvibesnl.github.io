import {openFoundation,readStatisticsSnapshot} from '../data/database.js';
import {calculateStatistics} from './engine.js';
const $=id=>document.getElementById(id);
const fmt=(n,d=0)=>n===null?'—':n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
function fields(id,rows){
  $(id).replaceChildren();
  for(const [name,value] of rows){
    const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=name;dd.textContent=value;div.append(dt,dd);$(id).append(div);
  }
}
let snapshot=null;
function render(){
  if(!snapshot||!$('profile').value){fields('metrics',[]);fields('distribution',[]);$('coverage').textContent='Geen schaduwkopie of profiel beschikbaar.';return;}
  const s=calculateStatistics(snapshot,$('profile').value);
  fields('metrics',[
    ['501-gemiddelde',fmt(s.average,2)],['Legs',fmt(s.legs)],['Bekende legwinst',s.winRate===null?'—':fmt(s.winRate,1)+'%'],
    ['First 9',fmt(s.firstNineAverage,2)],['Beste gewonnen leg',s.bestLeg===null?'—':fmt(s.bestLeg)+' darts'],
    ['Hoogste finish',fmt(s.highestFinish)],['Geregistreerde dubbels',s.doubleRate===null?'—':fmt(s.doubleRate,1)+'%'],
    ['180 (volledige logs)',fmt(s.maxes)]
  ]);
  fields('distribution',Object.entries(s.distribution??{}).map(([k,v])=>[k,fmt(v)]));
  $('coverage').textContent=s.completeLegs+' / '+s.legs+' legs met volledige beurtlogs · '+s.visitCount+' beurten. First 9: '+s.firstNineLegs+' legs. Dubbels: '+s.doubleLegs+' legs met bekende pogingen ('+s.doubleHits+'/'+s.doubleAttempts+'). Bekende uitslagen: '+s.knownOutcomes+'. Uitgesloten: '+s.excludedLegs+' opgeslagen legs.';
}
async function refresh(){
  $('refresh').disabled=true;$('profile').disabled=true;const previous=$('profile').value;
  let db;
  try{
    db=await openFoundation();snapshot=await readStatisticsSnapshot(db);
    $('profile').replaceChildren();
    for(const p of snapshot?.profiles??[])$('profile').add(new Option(p.name||p.id,p.id));
    if(snapshot?.profiles.some(p=>p.id===previous))$('profile').value=previous;
    else if(snapshot?.profiles.some(p=>p.active))$('profile').value=snapshot.profiles.find(p=>p.active).id;
    $('status').textContent=snapshot?'Schaduwkopie geladen: '+new Date(snapshot.metadata.createdAt).toLocaleString('nl-NL')+'. Maak een nieuwe kopie voor actuele of uitgebreidere data.':'Nog geen schaduwkopie. Maak er eerst een in Data Foundation.';
    render();
  }catch(e){snapshot=null;$('profile').replaceChildren();render();$('status').textContent='Statistieken laden mislukt: '+(e.message||'Onbekende fout');}
  finally{db?.close();$('refresh').disabled=false;$('profile').disabled=!snapshot?.profiles.length;}
}
$('profile').onchange=render;$('refresh').onclick=refresh;refresh();

import {openFoundation,readStatisticsSnapshot} from '../data/database.js';
import {periodReport,slicePeriod,localDay,performanceLab,personalCoach} from '../analysis/performance.js';
import {careerOverview,previewCareer} from '../analysis/career.js';
import {cameraRows,drawHeatmap} from '../analysis/camera.js';
const $=id=>document.getElementById(id);
const fmt=(n,d=0)=>n===null?'—':n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
function fields(id,rows){
  $(id).replaceChildren();
  for(const [name,value] of rows){
    const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=name;dd.textContent=value;div.append(dt,dd);$(id).append(div);
  }
}
let snapshot=null,careers=[];
function render(){
  if(!snapshot||!$('profile').value){fields('metrics',[]);fields('distribution',[]);fields('lab',[]);$('coverage').textContent='Geen schaduwkopie of profiel beschikbaar.';for(const id of ['compare','trend','labnote','heatnote','heatmap','coachreason','coachplan','coachnote'])$(id).replaceChildren();careers=[];$('career').replaceChildren();$('career').disabled=true;renderCareer();return;}
  const profile=$('profile').value,days=Number($('period').value),report=periodReport(snapshot,profile,days);
  const s=report.current;
  fields('metrics',[
    ['501-gemiddelde',fmt(s.average,2)],['Legs',fmt(s.legs)],['Bekende legwinst',s.winRate===null?'—':fmt(s.winRate,1)+'%'],
    ['First 9',fmt(s.firstNineAverage,2)],['Beste gewonnen leg',s.bestLeg===null?'—':fmt(s.bestLeg)+' darts'],
    ['Hoogste finish',fmt(s.highestFinish)],['Geregistreerde dubbels',s.doubleRate===null?'—':fmt(s.doubleRate,1)+'%'],
    ['180 (volledige logs)',fmt(s.maxes)]
  ]);
  fields('distribution',Object.entries(s.distribution??{}).map(([k,v])=>[k,fmt(v)]));
  $('coverage').textContent=s.completeLegs+' / '+s.legs+' legs met volledige beurtlogs · '+s.visitCount+' beurten. First 9: '+s.firstNineLegs+' legs. Dubbels: '+s.doubleLegs+' legs met bekende pogingen ('+s.doubleHits+'/'+s.doubleAttempts+'). Bekende uitslagen: '+s.knownOutcomes+'. Uitgesloten: '+s.excludedLegs+' opgeslagen legs.';
  $('compare').textContent=report.previous?'Vorige periode: '+fmt(report.previous.average,2)+' · verschil: '+fmt(report.delta,2)+' · '+report.unknownDates+' legs zonder bekende datum.':'Kies een periode om opeenvolgende periodes te vergelijken.';
  $('trend').replaceChildren();
  for(const t of report.trend){const row=document.createElement('div');row.className='trendrow';const label=document.createElement('span'),bar=document.createElement('meter'),value=document.createElement('span');label.textContent=t.label;bar.min=0;bar.max=180;bar.value=t.average??0;bar.hidden=t.average===null;value.textContent=fmt(t.average,1)+' ('+t.legs+' legs)';row.append(label,bar,value);$('trend').append(row);}
  const data=days?slicePeriod(snapshot,profile,localDay()-days+1,localDay()):snapshot;
  const lab=performanceLab(data,profile),rate=n=>n===null?'—':fmt(n,1)+'%';
  fields('lab',[['60+ beurten',rate(lab.score60Rate)],['100+ beurten',rate(lab.score100Rate)],['Busts',rate(lab.bustRate)],['Spreiding leggemiddelde',fmt(lab.legVariation,2)],['Openingsscoring',fmt(lab.openingScoringAverage,2)],['Latere scoring',fmt(lab.lateScoringAverage,2)]]);
  $('labnote').textContent=lab.visits+' volledige-logbeurten · '+lab.opening+' vroege en '+lab.late+' latere scoringbeurten boven 170. Trainingsrecords in gehele kopie: '+lab.trainingRecords+' (geen unieke sessietelling).';
  const coach=personalCoach(lab,$('goal').value);$('coachreason').textContent=coach.evidence.join(' ');$('coachnote').textContent=coach.note;$('coachplan').replaceChildren(...coach.drills.map(x=>{const el=document.createElement('li');el.textContent=x;return el;}));
  const cameras=cameraRows(snapshot,profile);$('heatnote').textContent=cameras.length+' bevestigde posities uit camera-opnames (alle datums). Geen posities afgeleid uit scores of simulaties.';drawHeatmap($('heatmap'),cameras);
  const old=$('career').value;careers=careerOverview(snapshot,profile);$('career').replaceChildren(...careers.map(c=>new Option('Slot '+c.slot+' · '+(c.name||c.error),c.id)));if(careers.some(c=>c.id===old))$('career').value=old;$('career').disabled=!careers.length;renderCareer();
}
function renderCareer(){
  const c=careers.find(c=>c.id===$('career').value);$('simulation').textContent='';$('calendar').replaceChildren();$('event').replaceChildren();$('event').disabled=true;$('simulate').disabled=true;
  if(!c||c.error){fields('careerdata',[]);$('calendar').textContent=c?.error||'Geen carrière in deze schaduwkopie.';return;}
  fields('careerdata',[['Seizoen',fmt(c.season)],['Ranking',fmt(c.rank)],['Tour Card',c.card?'Ja':'Nee'],['Gewonnen',fmt(c.wins)],['Verloren',fmt(c.losses)],['Trofeeën',fmt(c.trophies)]]);
  for(const e of c.events){const p=document.createElement('p');p.textContent=e.month+' · '+e.name+' — '+(e.completed?'Afgerond':e.eligible?'Beschikbaar':'Niet beschikbaar');$('calendar').append(p);if(e.eligible)$('event').add(new Option(e.name,e.id));}
  if(c.active){$('event').add(new Option(c.active.event+' · '+c.active.round,'active'));$('calendar').prepend(document.createTextNode('Actieve wedstrijd: '+c.active.opponent+' · '+c.active.round));}
  $('event').disabled=!$('event').options.length;$('simulate').disabled=$('event').disabled;
}
$('career').onchange=renderCareer;
$('simulate').onclick=()=>{try{const r=previewCareer(careers.find(c=>c.id===$('career').value),$('event').value);$('simulation').textContent=r.event+' · '+r.opponent+' · '+(r.win?'Gewonnen':'Verloren')+' · '+r.score+' · '+fmt(r.avg,2)+' gemiddeld (digitale proef).';}catch(e){$('simulation').textContent=e.message;}};
$('period').onchange=render;$('goal').onchange=render;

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

import {liveProfile,liveReport} from './live.js';
import {drawHeatmap} from '../analysis/camera.js';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b;};
const label=(name,control)=>{const l=el('label',name);l.append(control);return l;};
const pick=options=>{const s=el('select');for(const [v,t] of options)s.add(new Option(t,v));return s;};
const number=(n,d=0)=>n==null?'—':Number(n).toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=n=>n==null?'—':number(n,1)+'%';
const fill=(node,rows)=>{node.replaceChildren(...rows.map(([k,v])=>{const d=el('div');d.append(el('small',k),el('strong',v));return d;}));};
export function mountBeta({stats,coach,getProfile,openGame,allowed,openCoach,openCareer,gameName}){
  const root=el('section',null,'dv13-panel');root.id='dv13Performance';
  const heading=el('div',null,'dv13-heading'),title=el('h2','Performance Lab'),period=pick([[0,'Alles'],[7,'7 dagen'],[30,'30 dagen'],[90,'90 dagen'],[365,'365 dagen']]);
  period.id='dv13Period';
  const status=el('p',null,'muted');status.setAttribute('role','status');
  const metrics=el('div',null,'dv13-metrics'),trend=el('div',null,'dv13-trend'),coverage=el('p',null,'muted'),camera=el('div',null,'dv13-heatmap'),heatStatus=el('p',null,'muted');
  const detail=el('details');detail.append(el('summary','Scoreverdeling, trends en camera-heatmap'),trend,coverage,heatStatus,camera);
  const links=el('div',null,'dv13-actions'),cameraLink=el('a','Camera Lab'),backupLink=el('a','Data Foundation / back-up');
  cameraLink.href='./camera-lab.html';cameraLink.target='_blank';cameraLink.rel='noopener';backupLink.href='./foundation.html';backupLink.target='_blank';backupLink.rel='noopener';
  links.append(button('Personal Coach',openCoach),button('Carrière',openCareer),cameraLink,backupLink);
  heading.append(title,label('Periode',period),button('Ververs',()=>refresh()));root.append(heading,status,metrics,detail,links);
  // One new panel; legacy statistics stay available through their existing tabs.
  const anchor=stats.querySelector('.sectionhead');if(anchor)anchor.after(root);else stats.prepend(root);
  const cp=el('section',null,'dv13-panel');cp.id='dv13Coach';const goal=pick([['auto','Automatisch'],['doubles','Dubbels'],['scoring','Scoring'],['finishing','Finishing'],['variation','Consistentie']]);goal.id='dv13Goal';
  const reason=el('p'),games=el('div',null,'dv13-game-list'),note=el('p',null,'muted');cp.append(el('h3','Personal Coach'),label('Trainingsfocus',goal),reason,games,note);coach.prepend(cp);
  function refresh(){
    try{
      const profile=getProfile();if(!profile)throw Error('Geen lokaal profiel beschikbaar.');
      const snapshot=liveProfile(localStorage,profile),r=liveReport(snapshot,profile,Number(period.value),goal.value),s=r.current,l=r.lab;
      status.textContent=s.legs+' vergelijkbare 501-legs · '+(r.delta==null?'geen periodevergelijking':(r.delta>=0?'+':'')+number(r.delta,2)+' t.o.v. vorige periode');
      fill(metrics,[['501 AVG',number(s.average,2)],['First 9',number(s.firstNineAverage,2)],['Dubbels',pct(s.doubleRate)],['Legwinst',pct(s.winRate)],['60+ beurten',pct(l.score60Rate)],['100+ beurten',pct(l.score100Rate)],['Beste leg',s.bestLeg==null?'—':s.bestLeg+' darts'],['Hoogste finish',number(s.highestFinish)],['Spreiding',number(l.legVariation,2)],['Busts',pct(l.bustRate)],['180 (logs)',number(s.maxes)]]);
      trend.replaceChildren(...r.trend.map(t=>{const row=el('div',null,'dv13-trendrow'),bar=el('meter');bar.min=0;bar.max=180;bar.value=t.average??0;bar.hidden=t.average==null;row.append(el('span',t.label),bar,el('span',number(t.average,1)+' · '+t.legs+' legs'));return row;}));
      const dist=el('div',null,'dv13-metrics');fill(dist,Object.entries(s.distribution??{}).map(([k,v])=>[k,String(v)]));trend.append(dist);
      coverage.textContent=s.completeLegs+'/'+s.legs+' legs met volledige beurtlogs · '+s.doubleAttempts+' geregistreerde dubbelpogingen · '+r.unknownDates+' legs zonder datum. Onbekend is geen nul.';
      heatStatus.textContent=r.camera.length+' bevestigde camera-posities (alle datums). Geen bot-, simulatie- of handmatig afgeleide posities.';drawHeatmap(camera,r.camera);
      reason.textContent=r.coach.evidence.join(' ');games.replaceChildren(...r.coach.gameIds.map(id=>button(gameName(id)+' →',()=>{if(allowed())openGame(id);})));note.textContent=r.coach.note;
    }catch(e){status.textContent=e.message;metrics.replaceChildren();trend.replaceChildren();coverage.textContent='';heatStatus.textContent='';camera.replaceChildren();reason.textContent='Advies niet beschikbaar: '+e.message;games.replaceChildren();note.textContent='';}
  }
  period.onchange=refresh;goal.onchange=refresh;
  return {refresh,root,coach:cp};
}

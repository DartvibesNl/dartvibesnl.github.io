/* 5.3 — tournament draws. Only actual engine winners are recorded. */
export function phase53(a){return a.id==='pl'?(a.stage==='playoffs'?'playoffs':'night-'+a.night):a.id==='grand'?'knockout':'main';}
export function phaseLabel53(key){return key==='main'?'Knock-out':key==='knockout'?'Knock-outfase':key==='playoffs'?'Play-offs':key.startsWith('night-')?'Speelavond '+key.slice(6):key;}
export function round53(a,field=a.field){
 if(!a||!Array.isArray(field)||field.length<2||!Number.isInteger(Math.log2(field.length)))return null;
 const phases=a.brackets53||(a.brackets53=[]),key=phase53(a);let phase=phases.find(x=>x.key===key);
 if(!phase){phase={key,initialSize:field.length,partial:!!a.round,rounds:[]};phases.push(phase);}
 let r=phase.rounds.find(x=>x.size===field.length);
 if(!r){r={size:field.length,matches:Array.from({length:field.length/2},(_,i)=>({a:field[2*i],b:field[2*i+1],winner:null,score:''}))};phase.rounds.push(r);}
 return r;
}
export function result53(a,field,x,y,w,score=''){
 const r=round53(a,field),m=r?.matches.find(q=>q.a===x&&q.b===y);if(m&&(w===x||w===y)){m.winner=w;m.score=String(score||'').slice(0,32);}
}
export function currentDraw53(a){
 if(!a||a.stage==='groups')return null;
 const phase=(a.brackets53||[]).find(x=>x.key===phase53(a));if(phase)return phase;
 const tmp={...a,brackets53:[]};round53(tmp,a.field);return tmp.brackets53[0]||null;
}
export function columns53(phase){
 if(!phase||!Number.isInteger(Math.log2(phase.initialSize))||phase.initialSize<2||phase.initialSize>128)return [];
 const out=[];
 for(let size=phase.initialSize;size>=2;size/=2){
  const found=phase.rounds.find(r=>r.size===size),prev=out.at(-1),matches=found?found.matches.map(m=>({...m})):Array.from({length:size/2},(_,i)=>({a:prev?.matches[2*i]?.winner||null,b:prev?.matches[2*i+1]?.winner||null,winner:null,score:''}));
  out.push({size,matches});
 }
 return out;
}
export function archiveDraw53(s,a,champion,title){
 if(!a.brackets53?.length&&!a.groupTable)return;
 const ids=new Set();for(const phase of a.brackets53||[])for(const r of phase.rounds)for(const m of r.matches){ids.add(m.a);ids.add(m.b);}
 for(const id of Object.keys(a.groupTable||{}))ids.add(id);
 ids.add(champion);const names={P:s.profile.name};for(const p of s.field)if(ids.has(p.id))names[p.id]=p.name;
 const list=s.bracketHistory53||(s.bracketHistory53=[]);
 list.unshift({title,season:s.season,champion,names,phases:a.brackets53||[],group:a.groupTable?{table:a.groupTable,matches:a.groupMatches||[],opponents:a.groupOpponents||[]}:null,standings:a.standings||null});
 s.bracketHistory53=list.slice(0,12);
}
export function bracketTests53(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}};
 t('Vier rondes, geen verzonnen namen',()=>{const a={id:'qschool',round:0,field:Array.from({length:16},(_,i)=>i?'B'+i:'P')};round53(a);const c=columns53(currentDraw53(a));return c.length===4&&c[0].matches.length===8&&c[1].matches[0].a===null&&c[3].size===2;});
 t('Winnaar loopt door naar juiste plek',()=>{const a={id:'x',round:0,field:['P','B1','B2','B3']};round53(a);result53(a,a.field,'P','B1','P','5–2 legs');result53(a,a.field,'B2','B3','B3');const c=columns53(currentDraw53(a));return c[1].matches[0].a==='P'&&c[1].matches[0].b==='B3'&&c[0].matches[0].score==='5–2 legs';});
 t('Oude save zonder lotingshistorie',()=>{const a={id:'x',round:2,field:['P','B1']};const d=currentDraw53(a);return d.partial&&d.initialSize===2&&!a.brackets53;});
 t('Premier League avonden gescheiden',()=>{const a={id:'pl',stage:'normal',night:1,round:0,field:['P','B1']};round53(a);a.night=2;round53(a);return a.brackets53.length===2&&currentDraw53(a).key==='night-2';});
 return out;}

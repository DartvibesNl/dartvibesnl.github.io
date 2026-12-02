/* 6.0 additions to original v50 saves. Existing saves remain usable. */
export function careerData60(s){return s.extra60||(s.extra60={inbox:[],world:[],review:[],retired:false,calendar:null,checkpoints:[],era:'2026',living:false});}
export function snapshot60(s){const v=JSON.parse(JSON.stringify(s));if(v.extra60)v.extra60.checkpoints=[];return v;}
export function notify60(s,title,detail){const x=careerData60(s);x.inbox.unshift({season:s.season,title,detail});x.inbox=x.inbox.slice(0,60);}
export function checkpoint60(s){const x=careerData60(s);x.checkpoints=[{label:'Voor '+(s.active?.id||'toernooi')+' · S'+s.season,save:snapshot60(s)}];}
export function branch60(s,token,fromCheckpoint=false){const x=careerData60(s),source=fromCheckpoint?x.checkpoints?.[0]?.save:s;if(!source)throw Error('Geen eerder checkpoint beschikbaar.');const v=snapshot60(source);v.saveId51='branch-'+token;v.claimed=[];if(v.active)v.active.matchId=null;const a=careerData60(v);a.retired=false;a.branchFrom=s.profile.name+' · S'+s.season;notify60(v,'Alternatieve tijdlijn','De oorspronkelijke carrière blijft bewaard.');return v;}
export function objective60(s,rank){const start=s.extra51?.rankHistory?.at(-1)?.rank??201,rows=s.history.filter(r=>r.season===s.season),target=start>64?Math.max(64,start-15):start>32?32:start>16?16:Math.max(1,start-3),wins=rows.filter(r=>r.result==='Kampioen').length;return [{name:'Bereik top '+target,value:rank,target,done:rank<=target},{name:'Win '+(start<=32?2:1)+' titel(s)',value:wins,target:start<=32?2:1,done:wins>=(start<=32?2:1)},{name:'Speel 3 toernooien',value:rows.length,target:3,done:rows.length>=3}];}
export function projection60(ranking,amount){const p=ranking.find(p=>p.id==='P');if(!p)return null;return 1+ranking.filter(q=>q.id!=='P'&&q.money>=p.money+Math.max(0,amount)).length;}
export function playerInfo60(s,id){const rows=(s.extra52?.matches||[]).filter(m=>m.a===id||m.b===id),champ=(s.extra51?.champions||[]).filter(c=>c.champion===id),own=rows.filter(m=>m.a==='P'||m.b==='P'),av=rows.filter(m=>id==='P'&&Number.isFinite(m.avg));return {matches:rows.length,wins:rows.filter(m=>m.w===id).length,titles:champ.length,form:rows.slice(0,5).map(m=>m.w===id?'W':'L').join(' '),avg:av.length?av.reduce((a,m)=>a+m.avg,0)/av.length:null,finish:Math.max(0,...av.map(m=>m.finish||0)),rival:own.slice(0,20)};}
export function defending60(s,event){return (s.extra51?.champions||[]).find(c=>c.event===event&&c.season===s.season-1)||null;}
export function saveCalendar60(s,ids,all){if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(x=>!all.includes(x)))throw Error('Kies minstens één geldig toernooi.');careerData60(s).calendar=ids.slice();}
export function careerTests60(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}};
 t('Oude save krijgt nieuwe gegevens',()=>careerData60({}).retired===false);
 t('Tijdlijn onafhankelijk',()=>{let s={profile:{name:'A'},season:1,claimed:['a'],active:{matchId:'x'}};const v=branch60(s,'B');v.profile.name='B';return s.profile.name==='A'&&s.active.matchId==='x'&&v.active.matchId===null&&v.saveId51==='branch-B';});
 t('Rankingprojectie conservatief bij gelijke stand',()=>projection60([{id:'A',money:100},{id:'P',money:50}],50)===2);
 t('Doelen voor seizoen',()=>objective60({season:1,history:[]},201).length===3);
 t('Calendar valideert',()=>{const s={};saveCalendar60(s,['a'],['a','b']);return careerData60(s).calendar[0]==='a';});
 return out;}

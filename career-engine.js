import {form,remember,seasonSummary} from './tour8.js';
import {careerData60,checkpoint60,notify60,objective60,careerTests60,custom61,eventSize61,setRules61,rulesFor61,headToHead61,social61,traits61,era61,careerTests61} from './career60.js';
import {round53,result53,archiveDraw53,bracketTests53} from './bracket53.js';
import {log52,avg52,offers52} from './career52.js';

/* DartVibesNL 5.0 — local career simulation. All money is fictional. */
export const COUNTRIES=['Nederland','Engeland','Schotland','Wales','België','Duitsland','Ierland','Noord-Ierland','Australië','Canada','Polen','Oostenrijk','Tsjechië','Zweden','Denemarken','Noorwegen','Finland','Spanje','Portugal','Frankrijk','Italië','Japan','Filipijnen','Singapore','Nieuw-Zeeland','VS','Zuid-Afrika','Kroatië','Zwitserland','Rusland'];
const FIRST=['Alex','Jamie','Charlie','Morgan','Sam','Dylan','Robin','Taylor','Casey','Jordan','Luca','Max','Riley','Ben','Noah','Finn','Jesse','Kai','Oliver','Milan'];
const LAST=['Stone','Reed','Baker','Hart','Cross','Lane','North','Wells','Fox','Moss','Hill','Ray','Sparks','Lake','Brooks','Blake','Vale','West','Shaw','King'];
export const EVENTS=[
 {id:'development',name:'Development Tour',month:'Januari',field:16,format:'development',type:'youth',prizes:[2500,1000,500,250,100]},
 {id:'qschool',name:'Q-School',month:'Januari',field:16,format:'qschool',type:'qualifier',prizes:[0,0,0,0,0]},
 {id:'masters',name:'Masters',month:'Januari',field:16,format:'masters',type:'top16',prizes:[60000,30000,17500,10000,5000]},
 {id:'pc1',name:'Players Championship 1',month:'Februari',field:64,format:'pc',type:'card',prizes:[15000,10000,5000,3500,2500,1500,1000]},
 {id:'ukopen',name:'UK Open',month:'Maart',field:64,format:'uk',type:'open',prizes:[110000,50000,30000,15000,10000,5000,2500]},
 {id:'euro',name:'European Tour',month:'Juni',field:32,format:'euro',type:'card',prizes:[30000,12000,8500,6000,4000,2000]},
 {id:'exhibition',name:'Exhibition Night',month:'Juni',field:8,format:'exhibition',type:'optional',prizes:[2000,1000,500,250]},
 {id:'pl',name:'Premier League',month:'Februari–mei',field:8,format:'pl',type:'pl',prizes:[275000,125000,85000,75000,60000,55000,50000,45000]},
 {id:'worldcup',name:'World Cup of Darts',month:'Juni',field:16,format:'cup',type:'cup',prizes:[40000,25000,15000,10000,5000]},
 {id:'matchplay',name:'World Matchplay',month:'Juli',field:32,format:'matchplay',type:'top32',prizes:[200000,100000,50000,30000,15000,10000]},
 {id:'pc2',name:'Players Championship 2',month:'Augustus',field:64,format:'pc',type:'card',prizes:[15000,10000,5000,3500,2500,1500,1000]},
 {id:'eurofinal',name:'European Championship',month:'Oktober',field:32,format:'eurofinal',type:'eurofinal',prizes:[120000,60000,32000,20000,12000,6000]},
 {id:'grandprix',name:'World Grand Prix',month:'Oktober',field:32,format:'gp',type:'top32',prizes:[120000,60000,40000,25000,15000,7500]},
 {id:'grand',name:'Grand Slam',month:'November',field:32,format:'grand',type:'top32',prizes:[150000,70000,50000,25000,12500,8000]},
 {id:'pcfinal',name:'Players Championship Finals',month:'November',field:64,format:'pcfinal',type:'pcfinal',prizes:[120000,60000,30000,15000,10000,6500,3000]},
 {id:'international',name:'International WK Qualifier',month:'November',field:16,format:'qschool',type:'international',prizes:[0,0,0,0,0]},
 {id:'world',name:'World Championship',month:'December',field:64,format:'world',type:'world',prizes:[500000,200000,100000,50000,35000,25000,15000]}
];
export const SHOP=[{id:'darts',name:'Signature darts',price:1200},{id:'flights',name:'Pro flights',price:150},{id:'shafts',name:'Carbon shafts',price:350},{id:'case',name:'Tour case',price:500},{id:'shirt',name:'Signature shirt',price:800},{id:'walkon',name:'Arena walk-on style',price:1000}];
export const rankAverage=(rank,min,max)=>Math.round(min+(max-min)*Math.max(0,Math.min(1,(100-rank)/99)));
const copy=x=>JSON.parse(JSON.stringify(x));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finiteInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const eventOf=id=>EVENTS.find(e=>e.id===id);
export function createCareer(p){
 if(!p||typeof p.name!=='string'||!p.name.trim()||!COUNTRIES.includes(p.country)||!finiteInt(p.min,20,110)||!finiteInt(p.max,p.min,110)||!finiteInt(p.start,2,1001))throw Error('Controleer je profiel en startscore.');
 const field=Array.from({length:200},(_,i)=>({id:'B'+(i+1),name:FIRST[i%FIRST.length]+' '+LAST[Math.floor(i/FIRST.length)],country:COUNTRIES[i<160?i%28:28+(i%2)],earnings:[Math.max(0,Math.round((201-i)**2*12)),0]}));
 return {version:50,season:1,profile:{name:p.name.trim().slice(0,24),country:p.country,min:p.min,max:p.max,start:p.start,shirt:{body:'#182a20',sleeve:'#a9ef39',accent:'#ffffff',pattern:'diagonal',label:p.name.trim().slice(0,16)}},field,earnings:[0,0],wallet:0,cardUntil:0,completed:[],active:null,history:[],trophies:[],inventory:[],wins:0,losses:0,qAttempts:0,plSelection:null,claimed:[]};
}
export function ranking(s){
 const player={id:'P',name:s.profile.name,country:s.profile.country,earnings:s.earnings};
 return [...s.field,player].map(p=>({...p,money:p.earnings[0]+p.earnings[1]})).sort((a,b)=>b.money-a.money||(a.id==='P'?1:b.id==='P'?-1:Number(a.id.slice(1))-Number(b.id.slice(1)))).map((p,i)=>({...p,rank:i+1}));
}
export const playerRank=s=>ranking(s).find(p=>p.id==='P').rank;

/* 6.4 simplified fictional Tour Card and qualification system. */
export function age64(p){return Number.isFinite(p.age51)?p.age51:Number(p.id.slice(1))>128?18+Number(p.id.slice(1))%6:23+Number(p.id.slice(1))%32;}
export function hasCard64(s,p='P'){
 const q=typeof p==='string'?ranking(s).find(x=>x.id===p):p;if(!q)return false;
 return q.id==='P'?s.cardUntil>=s.season||q.rank<=64:q.rank<=64||(Number.isFinite(q.cardUntil64)?q.cardUntil64>=s.season:Number(q.id.slice(1))<=128);
}
export function tourOrder64(s,key='pro'){
 const amounts=s.extra51?.tour?.[key]||{};return ranking(s).map(p=>({...p,tourMoney:Number(amounts[p.id])||0})).sort((a,b)=>b.tourMoney-a.tourMoney||a.rank-b.rank).map((p,i)=>({...p,tourRank:i+1}));
}
export const FEED64={pc1:['pcfinal','matchplay','grandprix'],pc2:['pcfinal','grandprix'],euro:['eurofinal','matchplay','grandprix']};
export const FINAL64={pcfinal:{key:'pro',count:64,feed:['pc1','pc2']},eurofinal:{key:'euro',count:32,feed:['euro']}};
export function qualification64(s,id){
 const f=FINAL64[id];if(!f)return null;const rows=tourOrder64(s,f.key),p=rows.find(p=>p.id==='P'),line=rows[f.count-1],left=EVENTS.filter(e=>scheduled(s,e)&&FEED64[e.id]?.includes(id)).map(e=>e.id).filter(id=>tourDates[id]>=careerDay(s)&&!s.completed.includes(id));
 return {rank:p.tourRank,money:p.tourMoney,cutoff:line.tourMoney,gap:Math.max(0,line.tourMoney-p.tourMoney),count:f.count,left,eligible:p.tourMoney>0&&p.tourRank<=f.count,rows};
}
function majorPool64(s){const all=ranking(s),top=all.slice(0,16),amount=p=>(s.extra51?.tour?.pro?.[p.id]||0)+(s.extra51?.tour?.euro?.[p.id]||0);return top.concat(all.slice(16).sort((a,b)=>amount(b)-amount(a)||a.rank-b.rank).slice(0,16));}
export function entrants64(s,e,includePlayer=true){
 const all=ranking(s),f=FINAL64[e.id];let pool=all;
 if(e.type==='qualifier')pool=all.filter(p=>!hasCard64(s,p));
 else if(e.type==='youth')pool=all.filter(p=>p.id==='P'?s.profile.youth&&!hasCard64(s,p):!hasCard64(s,p)&&age64(p)<=23);
 else if(e.type==='international')pool=all.filter(p=>!hasCard64(s,p)&&p.rank>64);
 else if(e.type==='card')pool=all.filter(p=>hasCard64(s,p));
 else if(f)pool=tourOrder64(s,f.key).slice(0,f.count+(includePlayer?0:1));
 else if(['matchplay','grandprix'].includes(e.id)){pool=majorPool64(s);if(!includePlayer&&pool.some(p=>p.id==='P'))pool=pool.concat(all.find(p=>!pool.some(q=>q.id===p.id)));}
 else if(e.type==='top16')pool=all.slice(0,includePlayer?16:17);
 else if(e.type==='top32')pool=all.slice(0,includePlayer?32:33);
 else if(e.type==='pl')pool=all.filter(p=>s.plSelection?.includes(p.id));
 const out=pool.filter(p=>p.id!=='P').slice(0,Math.max(0,e.field-(includePlayer?1:0)));
 if(includePlayer)out.push(all.find(p=>p.id==='P'));
 return out;
}

// Fictional tour dates, encoded as month * 100 + day.
const extraStops=[
 ['pc3','Players Championship · Wigan','Februari',214,'pc1'],
 ['pc4','Players Championship · Leicester','Maart',321,'pc1'],
 ['pc5','Players Championship · Hildesheim','Augustus',822,'pc1'],
 ['euro2','European Tour · München','April',411,'euro'],
 ['euro3','European Tour · Graz','Mei',516,'euro'],
 ['euro4','European Tour · Antwerpen','September',912,'euro']
];
export const tourDates={development:104,qschool:110,masters:124,pc1:207,pl:219,ukopen:307,euro:607,exhibition:611,worldcup:619,matchplay:718,pc2:808,eurofinal:1010,grandprix:1022,grand:1107,international:1107,pcfinal:1121,world:1215};
for(const [id,name,month,day,source] of extraStops){
 EVENTS.push({...eventOf(source),id,name,month,extra:true});
 tourDates[id]=day;
 FEED64[id]=FEED64[source].filter(target=>day<tourDates[target]);
}
EVENTS.sort((a,b)=>tourDates[a.id]-tourDates[b.id]);
export function scheduled(s,e){
 return (!e.extra||s.profile.extended)&&(!s.extra60?.calendar||s.extra60.calendar.includes(e.id));
}
export function careerDay(s){
 return Math.max(101,s.calendarDay||0,tourDates[s.active?.id]||0,...s.completed.map(id=>tourDates[id]||0));
}
export function qualifies(s,id){
 const e=eventOf(id);if(!e)return false;
 if(!scheduled(s,e)||tourDates[id]<careerDay(s)||s.extra60?.retired||s.completed.includes(id)||s.active)return false;
 if(s.profile.weekends&&s.extra60?.weekendSeason===s.season&&['international','grand'].includes(id)&&s.extra60.weekendEvent!==id)return false;
 if(s.invites?.[id]==='accepted')return true;
 const rank=playerRank(s),card=hasCard64(s);if(FINAL64[id]){const q=qualification64(s,id);return q.eligible&&!q.left.length;}if(['matchplay','grandprix'].includes(id))return majorPool64(s).some(p=>p.id==='P');
 if(e.type==='youth')return !!s.profile.youth&&!card;
 if(e.type==='qualifier')return !card&&s.qAttempts<3&&(!s.profile.youth||s.youthGraduated);
 if(e.type==='card')return card||s.qualified8?.[id]===s.season;
 if(e.type==='top16')return rank<=16;
 if(e.type==='top32')return rank<=32;
 if(e.type==='world')return card||rank<=64||s.extra60?.qualifiedWorld===s.season;
 if(e.type==='international')return !card&&rank>64;
 if(e.type==='pl')return !!s.plSelection?.includes('P');
 if(e.type==='cup')return true;
 return true;
}
export function formatFor(id,round,stage='normal'){
 const e=eventOf(id);if(!e)throw Error('Onbekend toernooi.');
 const left=Math.log2(e.field)-round;
 if(e.extra)id=e.format==='euro'?'euro':'pc1';
 if(id==='world')return {legs:3,sets:left>=5?3:left===4?4:left===3?5:left===2?6:7,doubleIn:false,label:'Best of '+(2*(left>=5?3:left===4?4:left===3?5:left===2?6:7)-1)+' sets · best of 5 legs'};
 if(id==='grandprix'){const sets=left>=4?2:left===3?3:left===2?4:5;return {legs:3,sets,doubleIn:true,label:'First to '+sets+' sets · Double In'};}
 const legs=id==='qschool'||id==='international'?5:id==='pc1'||id==='pc2'?(left>=3?6:left===2?7:8):id==='ukopen'?(left>=5?6:left>=3?10:11):id==='euro'?(left>=3?6:left===2?7:8):id==='pcfinal'||id==='eurofinal'?(left>=4?6:left>=2?10:11):id==='matchplay'?(left>=5?10:left===4?11:left===3?16:left===2?17:18):id==='grand'?(left>=4?5:left===3?10:16):id==='masters'?(left>=3?6:left===2?10:11):id==='worldcup'?(left>=4?4:left>=2?8:10):id==='pl'?(stage==='playoffs'?(left===1?11:10):6):5;
 return {legs,sets:1,doubleIn:false,label:'First to '+legs+' legs'};
}
function shuffle(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function rankOf(s,id){return ranking(s).find(p=>p.id===id);}
function matchAverage(s,p){
 const base=avg52(p,s.profile.min,s.profile.max,rankAverage(p.rank,s.profile.min,s.profile.max));
 return clamp(base+form(s,p).delta,20,110);
}
export function parallelDraw(s,f){
 const a=s.active,rows=[];
 if(a.stage==='groups'||a.field.length<4)return rows;
 const table=new Map(ranking(s).map(p=>[p.id,p]));
 const target=f.format.sets>1?f.format.sets:f.format.legs;
 for(let i=0;i<a.field.length;i+=2){
  const x=table.get(a.field[i]),y=table.get(a.field[i+1]);
  if(!x||!y||x.id==='P'||y.id==='P')continue;
  const chance=clamp(.5+(y.rank-x.rank)/650+(matchAverage(s,x)-matchAverage(s,y))/45,.05,.95);
  const win=Math.random()<chance,loser=Math.floor(Math.random()*target);
  rows.push({a:x.id,b:y.id,first:x.name,second:y.name,winner:win?x.id:y.id,score:[win?target:loser,win?loser:target]});
 }
 return rows;
}
function npcWin(s,a,b,rng,planned){
 const all=ranking(s),x=all.find(p=>p.id===a),y=all.find(p=>p.id===b);
 const ax=matchAverage(s,x),ay=matchAverage(s,y);
 const winner=planned?.winner??(rng()<clamp(.5+(y.rank-x.rank)/650+(ax-ay)/45,.05,.95)?a:b);
 remember(s,x,ax);remember(s,y,ay);
 if(Math.abs(x.rank-y.rank)>=30&&winner===(x.rank>y.rank?a:b)){
  const [under,fav]=winner===a?[x,y]:[y,x];
  s.upsets=[{season:s.season,event:s.active.id,text:under.name+' (#'+under.rank+') verslaat '+fav.name+' (#'+fav.rank+')'},...(s.upsets||[])].slice(0,20);
 }
 log52(s,a,b,winner);return winner;
}
export function selectPremier(s,rng=Math.random){
 if(s.plSelection)return s.plSelection.slice();
 const ranks=ranking(s);return [...ranks.slice(0,6).map(p=>p.id),...shuffle(ranks.slice(6,10).map(p=>p.id),rng).slice(0,2)];
}
export function countryPartner(s,country=s.profile.country){return ranking(s).find(p=>p.id!=='P'&&p.country===country)||ranking(s).at(-1);}
function cupField(s,rng){
 const best=ranking(s).filter(p=>p.id!=='P');const leaders=COUNTRIES.filter(c=>c!==s.profile.country).map(c=>best.find(p=>p.country===c)).filter(Boolean).sort((a,b)=>a.rank-b.rank).slice(0,15);
 return shuffle(['P',...leaders.map(p=>p.id)],rng);
}
function cupTeam(s,id){if(id==='P')return {name:s.profile.country,partner:countryPartner(s)};const p=rankOf(s,id),other=ranking(s).find(x=>x.id!==id&&x.id!=='P'&&x.country===p.country);return {name:p.country,partner:other||p};}
function fieldFor(s,e,rng){if(e.type==='cup')return cupField(s,rng);const pool=entrants64(s,e,true);if(pool.length!==e.field)throw Error('Niet genoeg gekwalificeerde deelnemers voor deze toernooigrootte.');const entrants=pool.map(p=>p.id).sort((a,b)=>rankOf(s,a).rank-rankOf(s,b).rank);const seeds=entrants.slice(0,e.field/2),others=shuffle(entrants.slice(e.field/2),rng);return shuffle(seeds.map((x,i)=>[x,others[i]]),rng).flat();}
export function beginEvent(s,id,options={},rng=Math.random){
 if(!qualifies(s,id))throw Error('Je bent niet gekwalificeerd of hebt al een actief toernooi.');
 const original=eventOf(id),e={...original,field:eventSize61(s,original)},v=copy(s);
 checkpoint60(v);v.calendarDay=tourDates[id];
 if(v.profile.weekends&&['international','grand'].includes(id)){const data=careerData60(v);data.weekendSeason=v.season;data.weekendEvent=id;}
 if(id==='development')v.developmentAttempt51=(v.developmentAttempt51||0)+1;
 if(id==='qschool')v.qAttempts++;
 if(v.profile.expenses){
  const fee=Math.min(v.wallet,v.profile.manager==='travel'?75:150);
  v.wallet-=fee;v.travelPaid=(v.travelPaid||0)+fee;
 }
 const field=id==='pl'?shuffle(v.plSelection,rng):fieldFor(v,e,rng);
 if(field.length!==e.field||new Set(field).size!==field.length||!field.includes('P'))throw Error('Ongeldige deelnemers.');
 v.active={id,round:0,size61:e.field,rules61:copy({...custom61(v)[id],all:{...careerData60(v).seasonRules63,...custom61(v)[id]?.all}}),field,results:[],matchId:null,fixture:1,stage:'normal',night:1,standings:id==='pl'?Object.fromEntries(v.plSelection.map(id=>[id,0])):null,partnerMode:id==='worldcup'&&options.partnerMode==='friend'?'friend':'bot',partnerName:typeof options.partnerName==='string'?options.partnerName.trim().slice(0,24):''};
 if(id==='worldcup'&&options.partnerId){const p=rankOf(v,options.partnerId);if(p&&p.id!=='P'&&p.country===v.profile.country)v.active.partnerId=p.id;}
 if(id==='grand'){const entrants=ranking(v).filter(p=>p.id!=='P').slice(0,47).map(p=>p.id).concat('P').sort((a,b)=>rankOf(v,a).rank-rankOf(v,b).rank);const seeded=entrants.slice(0,16),middle=shuffle(entrants.slice(16,32),rng),bottom=shuffle(entrants.slice(32),rng);const groups=seeded.map((x,i)=>[x,middle[i],bottom[i]]);const own=groups.find(g=>g.includes('P'));Object.assign(v.active,{stage:'groups',field:own,groups,groupOpponents:own.filter(x=>x!=='P'),groupIndex:0,groupTable:Object.fromEntries(own.map(id=>[id,{wins:0,diff:0,legs:0}])),groupMatches:[]});}
 if(v.active.stage!=='groups')round53(v.active);
 return v;
}
export function fixture(s){
 const a=s.active;if(!a||!a.field.includes('P'))return null;
 const i=a.field.indexOf('P'),opponent=a.stage==='groups'?a.groupOpponents[a.groupIndex]:a.field[i^1],p=rankOf(s,opponent),e=eventOf(a.id);
 if(!p||!e)return null;
 let f=formatFor(a.id,a.size61&&a.stage==='normal'&&a.id!=='pl'?Math.max(0,Math.log2(e.field)-Math.log2(a.field.length)):a.round,a.stage);
 if(a.stage==='groups')f={legs:5,sets:1,doubleIn:false,label:'Groepsfase · best of 9 legs'};
 if(a.id==='grand'&&a.stage==='knockout')f={legs:a.field.length>=16?10:16,sets:1,doubleIn:false,label:'First to '+(a.field.length>=16?10:16)+' legs'};
 if(a.id==='matchplay')f={...f,tiebreak:true,label:f.label+' · 2 legs verschil, sudden death na 6 extra legs'};
 if(a.id==='pl'&&a.stage==='playoffs')f={legs:a.field.length===4?10:11,sets:1,doubleIn:false,label:'First to '+(a.field.length===4?10:11)+' legs'};
 f=rulesFor61(s,a,f);
 const stageKey=a.stage==='groups'?'groups':a.id==='pl'&&a.stage!=='playoffs'?'night':'round'+a.field.length;
 const target=a.visitFormats?.all??a.visitFormats?.[stageKey];
 if(target)f={...f,legs:target,count:target,format:'first',sets:1,setCount:1,setFormat:'first',tiebreak:false,label:'First to '+target+' legs'};
 const team=a.id==='worldcup'?cupTeam(s,opponent):null,partner=a.id==='worldcup'?(ranking(s).find(x=>x.id===a.partnerId&&x.country===s.profile.country)||countryPartner(s)):null;
 return {key:(s.saveId51?s.saveId51+':':'')+s.season+':'+a.id+':'+s.qAttempts+':'+(a.id==='development'?(s.developmentAttempt51||0)+':':'')+a.fixture,event:e.name,opponent:p.name,opponentId:p.id,rank:p.rank,avg:matchAverage(s,p),form:form(s,p),recent:p.recentAvg||[],round:a.stage==='groups'?'Groepswedstrijd '+(a.groupIndex+1)+'/2':a.field.length===2?'Finale':a.field.length===4?'Halve finale':a.field.length===8?'Kwartfinale':'Laatste '+a.field.length,format:f,start:f.start,out:f.out,botStyle:traits61(p),partner:a.id==='worldcup'?(a.partnerMode==='friend'?a.partnerName||'Teamgenoot':partner.name):(s.profile.duo?.mode&&s.profile.duo.mode!=='solo'?s.profile.duo.name:''),partnerAuto:a.id==='worldcup'?a.partnerMode==='bot':s.profile.duo?.mode==='bot',partnerAvg:partner?rankAverage(partner.rank,s.profile.min,s.profile.max):Math.round((s.profile.min+s.profile.max)/2),opponentPartner:team?.partner?.name||(s.profile.duo?.mode&&s.profile.duo.mode!=='solo'?'Teamgenoot '+p.name:''),opponentCountry:team?.name||'',night:a.id==='pl'?a.night:null};
}
function credit(s,id,amount,ranked){if(id!=='P'&&ranked&&s.active&&FEED64[s.active.id]){const t=ensure51(s).tour[s.active.id.startsWith('euro')?'euro':'pro'];t[id]=(t[id]||0)+amount;}if(id==='P'){s.wallet+=amount;if(ranked)s.earnings[1]+=amount;}else if(ranked){const p=s.field.find(p=>p.id===id);if(p)p.earnings[1]+=amount;}}
function finishEvent(s,a,champion,placement){
 const e=eventOf(a.id),amount=e.prizes[Math.min(placement,e.prizes.length-1)]||0;
 const ranked=!['qschool','development','exhibition','pl','worldcup','international'].includes(a.id);
 credit(s,'P',amount,ranked);
 s.fans=(s.fans||0)+a.results.filter(r=>r.win).length*10+(champion==='P'?100:0);

 if(s.profile.manager==='bonus'&&champion==='P')s.wallet+=100;
 if(a.id==='development'&&champion==='P')s.youthGraduated=true;
 const extra=ensure51(s);const last=a.results.at(-1),finalist=champion==='P'?(last?.opponentId||null):a.finalist51||null;
 extra.champions.unshift({season:s.season,event:e.name,champion,finalist,championName:rankOf(s,champion)?.name||'—',finalistName:rankOf(s,finalist)?.name||'—'});extra.champions=extra.champions.slice(0,400);
 if(FEED64[a.id]){const tour=a.id.startsWith('euro')?'euro':'pro';extra.tour[tour].P=(extra.tour[tour].P||0)+amount;}
 if(extra.sponsor&&champion==='P'&&a.id!=='qschool'){extra.sponsor.wins++;if(extra.sponsor.wins>=extra.sponsor.goal&&!extra.sponsor.paid){s.wallet+=extra.sponsor.bonus;extra.sponsor.paid=true;}}
 if(!['qschool','development','exhibition'].includes(a.id))extra.press={event:e.name,win:champion==='P',answer:null};
 if(a.id==='qschool'){if(champion==='P')s.cardUntil=s.season+1;else{const p=s.field.find(p=>p.id===champion);if(p)p.cardUntil64=s.season+1;}}
 if(a.id==='international'&&champion==='P')careerData60(s).qualifiedWorld=s.season;
 notify60(s,e.name,champion==='P'?'Kampioen! '+amount+' prijzengeld.':'Toernooi afgerond · '+amount+' prijzengeld.');
 if((a.id!=='qschool'&&a.id!=='development')||champion==='P'||(a.id==='qschool'&&s.qAttempts>=3))s.completed.push(a.id);
 if(champion==='P')s.trophies.push({name:e.name,season:s.season});
 s.history.unshift({event:e.name,season:s.season,bestAvg:Math.max(0,...a.results.map(r=>r.avg||0)),highest:Math.max(0,...a.results.map(r=>r.finish||0)),opponents:a.results.map(r=>r.opponent),result:champion==='P'?'Kampioen':placement===1?'Finalist':placement===2?'Halve finale':placement===3?'Kwartfinale':'Uitgeschakeld',prize:amount,rank:playerRank(s),matches:a.results.length});
 s.history=s.history.slice(0,120);archiveDraw53(s,a,champion,e.name);s.active=null;
}
function simulateToEnd(s,field,rng,onLose){let f=field.slice();while(f.length>1){round53(s.active,f);let next=[];for(let i=0;i<f.length;i+=2){const w=npcWin(s,f[i],f[i+1],rng),l=w===f[i]?f[i+1]:f[i];result53(s.active,f,f[i],f[i+1],w);if(f.length===2&&s.active)s.active.finalist51=l;onLose?.(l,Math.log2(f.length));next.push(w);}f=next;}return f[0];}
function plPoints(a,id,n){a.standings[id]=(a.standings[id]||0)+n;}
function plAward(a,id,placement){plPoints(a,id,[5,3,2,0][placement]||0);}
function endPLNight(s,a,champion,rng){
 plAward(a,champion,0);
 if(a.night<16){a.night++;a.round=0;a.field=shuffle(s.plSelection,rng);round53(a);a.fixture++;a.matchId=null;return;}
 const top=Object.entries(a.standings).sort((x,y)=>y[1]-x[1]||rankOf(s,x[0]).rank-rankOf(s,y[0]).rank).map(x=>x[0]);
 if(!top.slice(0,4).includes('P')){finishEvent(s,a,top[0],top.indexOf('P'));return;}
 a.stage='playoffs';a.round=0;a.field=[top[0],top[3],top[1],top[2]];round53(a);a.fixture++;a.matchId=null;
}
function recordResultBase64(s,key,win,stats={},rng=Math.random){
 const f=fixture(s);if(!f||f.key!==key||typeof win!=='boolean'||s.claimed.includes(key))throw Error('Deze wedstrijd is niet actief of al verwerkt.');
 const v=copy(s),a=v.active,e=eventOf(a.id);checkpoint60(v);
 v.records8??={streak:0,longest:0,nines:0,avg:0,finish:0};
 const records=v.records8;
 records.streak=win?records.streak+1:0;records.longest=Math.max(records.longest,records.streak);
 records.nines+=stats.nines||0;records.avg=Math.max(records.avg,stats.avg||0);records.finish=Math.max(records.finish,stats.finish||0);
 const ranked=!['qschool','development','exhibition','pl','worldcup','international'].includes(a.id);
 remember(v,{id:f.opponentId},f.avg);
 v.claimed.push(key);if(v.claimed.length>800)v.claimed.shift();
 if(win)v.wins++;else v.losses++;log52(v,'P',f.opponentId,win?'P':f.opponentId,stats);
 a.results.push({key,win,opponent:f.opponent,opponentId:f.opponentId,round:f.round,night:f.night,avg:Number.isFinite(stats.avg)?stats.avg:null,score:String(stats.score||'').slice(0,32),finish:Number.isFinite(stats.finish)?stats.finish:0});
 const extra=ensure51(v);const rivalry=extra.rivals[f.opponentId]||(extra.rivals[f.opponentId]={wins:0,losses:0});rivalry[win?'wins':'losses']++;const major=extra.majors[a.id]||(extra.majors[a.id]={wins:0,losses:0,points:0,darts:0,highest:0});major[win?'wins':'losses']++;major.points+=Number.isFinite(stats.points)?Math.max(0,stats.points):0;major.darts+=Number.isFinite(stats.darts)?Math.max(0,stats.darts):0;major.highest=Math.max(major.highest,Number(stats.finish)||0);
 if(a.stage==='groups'){const opponent=f.opponentId,limit=f.format.legs,own=win?limit:clamp(Math.round(Number(stats.ownLegs)||0),0,limit-1),other=win?clamp(Math.round(Number(stats.otherLegs)||0),0,limit-1):limit;groupScore51(a,'P',opponent,own,other);a.groupIndex++;a.fixture++;a.matchId=null;if(a.groupIndex<2)return v;const [x,y]=a.groupOpponents;const w=npcWin(v,x,y,rng);groupScore51(a,x,y,w===x?limit:Math.floor(rng()*limit),w===y?limit:Math.floor(rng()*limit));const ownRanks=orderGroup(a);const pairs=a.groups.filter(g=>!g.includes('P')).map(g=>{const points=Object.fromEntries(g.map(id=>[id,0]));for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)points[npcWin(v,g[i],g[j],rng)]++;return g.slice().sort((x,y)=>points[y]-points[x]||rankOf(v,x).rank-rankOf(v,y).rank).slice(0,2);}).concat([ownRanks.slice(0,2)]);const winners=pairs.map(p=>p[0]),seconds=pairs.map(p=>p[1]);seconds.push(seconds.shift());a.field=winners.flatMap((id,i)=>[id,seconds[i]]);a.stage='knockout';a.round=0;round53(a);if(!ownRanks.slice(0,2).includes('P')){const champion=simulateToEnd(v,a.field,rng,(id,place)=>credit(v,id,e.prizes[Math.min(place,e.prizes.length-1)]||0,ranked));credit(v,champion,e.prizes[0]||0,ranked);finishEvent(v,a,champion,5);return v;}a.stage='knockout';a.round=0;return v;}
 const placement=Math.log2(a.field.length),next=[];round53(a);
 for(let i=0;i<a.field.length;i+=2){
  const x=a.field[i],y=a.field[i+1],plan=a.parallel?.find(row=>row.a===x&&row.b===y),user=x==='P'||y==='P',w=user?(win?'P':x==='P'?y:x):npcWin(v,x,y,rng,plan),loser=w===x?y:x;
  result53(a,a.field,x,y,w,user?stats.score:plan?.score.join('–')||'');if(a.field.length===2)a.finalist51=loser;
  if(loser!=='P'){if(a.id==='pl'&&a.stage==='normal')plAward(a,loser,placement);else credit(v,loser,e.prizes[Math.min(placement,e.prizes.length-1)]||0,ranked);}
  next.push(w);
 }
 delete a.parallel;
 if(a.id==='pl'&&a.stage==='normal'){
  if(!win){plAward(a,'P',placement);const champion=simulateToEnd(v,next,rng,(id,place)=>plAward(a,id,place));endPLNight(v,a,champion,rng);}
  else if(next.length===1)endPLNight(v,a,'P',rng);
  else{a.field=next;a.round++;round53(a);a.fixture++;a.matchId=null;}
  return v;
 }
 if(!win){const champion=simulateToEnd(v,next,rng,(id,place)=>credit(v,id,e.prizes[Math.min(place,e.prizes.length-1)]||0,ranked));credit(v,champion,e.prizes[0]||0,ranked);finishEvent(v,a,champion,placement);}
 else if(next.length===1)finishEvent(v,a,'P',0);
 else{a.field=next;a.round++;round53(a);a.fixture++;a.matchId=null;}
 return v;
}
export function newSeason(s,rng=Math.random){
 if(s.active)throw Error('Rond eerst je actieve toernooi af.');if(s.extra60?.retired)throw Error('Deze carrière is afgesloten.');
 const v=copy(s);const extra=ensure51(v);extra.rankHistory.push({season:v.season,rank:playerRank(v),money:v.earnings[0]+v.earnings[1]});extra.tourHistory.push({season:v.season,tour:copy(extra.tour)});extra.tour={pro:{},euro:{}};extra.sponsor=null;const oldRanks=ranking(v);for(const p of v.field){const r=oldRanks.find(q=>q.id===p.id);if(!Number.isFinite(p.cardUntil64))p.cardUntil64=Number(p.id.slice(1))<=128?v.season:0;if(r.rank<=64)p.cardUntil64=Math.max(p.cardUntil64,v.season+1);}if(playerRank(v)<=64)v.cardUntil=Math.max(v.cardUntil,v.season+1);v.season++;v.earnings=[v.earnings[1],0];v.field.forEach((p,i)=>{p.earnings=[p.earnings[1],0];p.age51=age64(p)+1;p.form51=clamp(Math.round((p.form51||0)+(rng()-.5)*4+(p.age51<27?.4:p.age51>50?-.4:0)),-5,5);if(p.age51>60){delete p.recentAvg;delete p.tourForm;p.retired51=(p.retired51||0)+1;extra.retirements.push({season:v.season,name:p.name});p.name=FIRST[(i+v.season)%FIRST.length]+' '+LAST[(Math.floor(i/20)+v.season)%LAST.length]+' Jr '+p.retired51;p.age51=21;p.form51=0;p.earnings=[0,0];p.cardUntil64=0;delete p.customAvg52;delete p.trait61;delete extra.rivals[p.id];}});const seasonRanks=ranking(v);let activeCards=seasonRanks.filter(p=>hasCard64(v,p)).length;for(const p of seasonRanks){if(activeCards>=128)break;if(p.id==='P'||hasCard64(v,p))continue;const q=v.field.find(q=>q.id===p.id);q.cardUntil64=v.season+1;activeCards++;}extra.retirements=extra.retirements.slice(-200);for(const r of extra.retirements.filter(r=>r.season===v.season))notify60(v,'Pensioen',r.name+' stopt met de tour. Een nieuw talent neemt zijn plek in.');
 v.yearbook=seasonSummary(s,playerRank(s));
 v.transfers=[];
 for(const player of v.field){
  if(v.transfers.length===5)break;
  if(rng()<.08){
   const offers=SPONSORS51.filter(o=>o.name!==player.brand8);
   player.brand8=offers[Math.floor(rng()*offers.length)]?.name||SPONSORS51[0].name;
   v.transfers.push(player.name+' tekent bij '+player.brand8);
  }
 }
 v.invites={};v.calendarDay=101;v.completed=[];v.qAttempts=0;v.plSelection=selectPremier({...v,plSelection:null},rng);notify60(v,'Nieuw seizoen','Seizoen '+v.season+' is begonnen.');return v;
}
export function buy(s,id){const item=SHOP.find(x=>x.id===id);if(!item||s.inventory.includes(id)||s.wallet<item.price)throw Error('Niet beschikbaar of onvoldoende prijzengeld.');const v=copy(s);v.wallet-=item.price;v.inventory.push(id);return v;}
export function selfTest(){
 const out=[];const t=(n,fn)=>{try{out.push({name:n,pass:!!fn()});}catch(e){out.push({name:n,pass:false,error:e.message});}};
 const base=()=>createCareer({name:'Test',country:'Nederland',min:40,max:47,start:501});
 const rng=()=>.42;
 t('rank 1',()=>rankAverage(1,40,47)===47);t('rank 100',()=>rankAverage(100,40,47)===40);
 for(let i=1;i<=200;i++)t('bot rank '+i,()=>rankAverage(i,40,47)>=40&&rankAverage(i,40,47)<=47&&(i===1||rankAverage(i,40,47)<=rankAverage(i-1,40,47)));
 t('201 unieke rankings',()=>new Set(ranking(base()).map(x=>x.id)).size===201);
 t('beginrank',()=>playerRank(base())===201);
 t('Q-School toelating',()=>qualifies(base(),'qschool')&&!qualifies(base(),'pc1'));
 t('kaart na 4 echte overwinningen',()=>{let s=beginEvent(base(),'qschool',{},rng);for(let i=0;i<4;i++)s=recordResult(s,fixture(s).key,true,{},rng);return !s.active&&s.cardUntil===2&&s.wins===4&&qualifies(s,'pc1');});
 t('verloren Q-School opnieuw proberen',()=>{let s=beginEvent(base(),'qschool',{},rng);s=recordResult(s,fixture(s).key,false,{},rng);return qualifies(s,'qschool')&&s.losses===1&&!s.active;});
 t('3 pogingen limiet',()=>{let s=base();for(let i=0;i<3;i++){s=beginEvent(s,'qschool',{},rng);s=recordResult(s,fixture(s).key,false,{},rng);}return !qualifies(s,'qschool')&&s.completed.includes('qschool');});
 t('dubbele verwerking blokkeren',()=>{let s=beginEvent(base(),'ukopen',{},rng),key=fixture(s).key;s=recordResult(s,key,true,{},rng);try{recordResult(s,key,true,{},rng);return false;}catch{return true;}});
 t('prijzengeld en ranking',()=>{let s=beginEvent(base(),'ukopen',{},rng);for(let i=0;i<6;i++)s=recordResult(s,fixture(s).key,true,{},rng);return s.wallet===110000&&s.earnings[1]===110000&&s.trophies.length===1&&playerRank(s)<201;});
 t('shop geen echte betaling',()=>{let s=base();s.wallet=1200;s=buy(s,'darts');return s.wallet===0&&s.inventory.includes('darts');});
 t('shop weigert onvoldoende',()=>{try{buy(base(),'darts');return false;}catch{return true;}});
 t('PL top 6 + twee unieke 7–10',()=>{const s=base(),p=selectPremier(s,rng),r=ranking(s);return p.length===8&&new Set(p).size===8&&r.slice(0,6).every(x=>p.includes(x.id))&&p.slice(6).every(id=>r.slice(6,10).some(x=>x.id===id));});
 t('PL 16 nachten en finale',()=>{let s=base();s.earnings=[9999999,0];s.plSelection=selectPremier(s,rng);s=beginEvent(s,'pl',{},rng);let n=0;while(s.active&&n<60){s=recordResult(s,fixture(s).key,true,{},rng);n++;}return n===50&&!s.active&&s.trophies.some(t=>t.name==='Premier League')&&s.wallet===275000;});
 t('PL eliminatie',()=>{let s=base();s.earnings=[9999999,0];s.plSelection=selectPremier(s,rng);s=beginEvent(s,'pl',{},rng);for(let n=0;s.active&&n<20;n++)s=recordResult(s,fixture(s).key,false,{},rng);return !s.active&&s.losses===16;});
 t('World Cup 16 landen, teamgenoot eigen land',()=>{let s=base();s.profile.country='Rusland';s=beginEvent(s,'worldcup',{},rng);let f=fixture(s);return s.active.field.length===16&&countryPartner(s).country==='Rusland'&&countryPartner(s).rank>150&&!!f.partner&&!!f.opponentPartner&&f.partnerAuto;});
 t('World Cup lokale vriend',()=>{let s=beginEvent(base(),'worldcup',{partnerMode:'friend',partnerName:'Teammate'},rng);return fixture(s).partner==='Teammate'&&!fixture(s).partnerAuto;});
 t('exhibition niet ranking',()=>{let s=beginEvent(base(),'exhibition',{},rng);for(let i=0;i<3;i++)s=recordResult(s,fixture(s).key,true,{},rng);return s.wallet===2000&&s.earnings[1]===0;});
 t('Grand Prix double in',()=>formatFor('grandprix',0).doubleIn);
 t('WK sets',()=>formatFor('world',5).sets===7&&formatFor('world',0).legs===3);
 t('seizoen schuift rankinggeld',()=>{let s=base();s.earnings=[123,456];s=newSeason(s,rng);return s.season===2&&s.earnings[0]===456&&s.earnings[1]===0;});
 t('startscore eigen keuze',()=>fixture(beginEvent(createCareer({name:'A',country:'België',min:40,max:47,start:170}),'ukopen',{},rng)).start===170);
 for(const e of EVENTS)for(let r=0;r<Math.log2(e.field);r++)t(e.id+' format '+r,()=>{let f=formatFor(e.id,r);return finiteInt(f.legs,1,21)&&finiteInt(f.sets,1,9);});
 return out;
}

export const SPONSORS51=[{name:'Vibe Sports',goal:1,bonus:2500},{name:'Neon Arrow',goal:2,bonus:7500},{name:'Arena Elite',goal:3,bonus:15000}];
export function ensure51(s){return s.extra51||(s.extra51={champions:[],rankHistory:[],tourHistory:[],tour:{pro:{},euro:{}},rivals:{},majors:{},retirements:[],sponsor:null,press:null,reputation:0});}
function orderGroup(group){
 const table=group.groupTable;
 const ordered=group.field.slice().sort((x,y)=>table[y].wins-table[x].wins||table[y].diff-table[x].diff);
 for(let start=0;start<ordered.length;){
  const first=table[ordered[start]];
  let end=start+1;
  while(end<ordered.length&&table[ordered[end]].wins===first.wins&&table[ordered[end]].diff===first.diff)end++;
  if(end-start===2){
   const [x,y]=ordered.slice(start,end);
   const duel=group.groupMatches.find(m=>(m.a===x&&m.b===y)||(m.a===y&&m.b===x));
   if(duel?.winner===y){ordered[start]=y;ordered[start+1]=x;}
  }
  start=end;
 }
 return ordered;
}
export function qualificationScores(a,limit){
 if(a.stage!=='groups'||a.groupIndex!==1)return [];
 const [first,opponent]=a.groupOpponents,results=[];
 for(let lost=0;lost<limit;lost++)for(const win of [true,false]){
  const own=win?limit:lost,other=win?lost:limit;
  let qualified=0;
  for(let n=0;n<limit;n++)for(const firstWins of [true,false]){
   const group={field:a.field,groupTable:Object.fromEntries(Object.entries(a.groupTable).map(([id,row])=>[id,{...row}])),groupMatches:[...a.groupMatches]};
   groupScore51(group,'P',opponent,own,other);
   groupScore51(group,first,opponent,firstWins?limit:n,firstWins?n:limit);
   if(orderGroup(group).slice(0,2).includes('P'))qualified++;
  }
  results.push({own,other,status:qualified===2*limit?'zeker door':qualified?'afhankelijk van het andere duel':'uitgeschakeld'});
 }
 return results;
}
function groupScore51(a,x,y,xx,yy){const p=a.groupTable[x],q=a.groupTable[y];p.wins+=Number(xx>yy);q.wins+=Number(yy>xx);p.diff+=xx-yy;q.diff+=yy-xx;p.legs+=xx;q.legs+=yy;a.groupMatches.push({a:x,b:y,winner:xx>yy?x:y,score:xx+'–'+yy+' legs'});}
export function signSponsor51(s,index){const v=copy(s),extra=ensure51(v),offer=offers52(v,SPONSORS51,playerRank(v))[index];if(!offer||(extra.sponsor&&(v.active||extra.sponsor.wins>0||extra.sponsor.paid)))throw Error('Kies één sponsor per seizoen.');extra.sponsor={...offer,wins:0,paid:false};return v;}
export function answerPress51(s,answer){const v=copy(s),e=ensure51(v);if(!e.press||e.press.answer||!['sportief','zelfverzekerd','bescheiden'].includes(answer))throw Error('Geen open persconferentie.');e.press.answer=answer;e.reputation+=answer==='sportief'?2:1;return v;}
export function validateSave51(s){if(!s||s.version!==50||!s.profile||!COUNTRIES.includes(s.profile.country)||typeof s.profile.name!=='string'||!s.profile.name.trim()||!finiteInt(s.profile.min,20,110)||!finiteInt(s.profile.max,s.profile.min,110)||!finiteInt(s.profile.start,2,1001)||!finiteInt(s.season,1,10000)||!Number.isFinite(s.wallet)||s.wallet<0||!Array.isArray(s.field)||s.field.length!==200||new Set(s.field.map(p=>p.id)).size!==200||!s.field.every(p=>typeof p.id==='string'&&p.id.startsWith('B')&&finiteInt(Number(p.id.slice(1)),1,200)&&typeof p.name==='string'&&COUNTRIES.includes(p.country)&&Array.isArray(p.earnings)&&p.earnings.length===2&&p.earnings.every(n=>Number.isFinite(n)&&n>=0))||!Array.isArray(s.earnings)||s.earnings.length!==2||!s.earnings.every(n=>Number.isFinite(n)&&n>=0)||!['completed','history','trophies','inventory','claimed'].every(k=>Array.isArray(s[k])))return false;if(s.active&&(!EVENTS.some(e=>e.id===s.active.id)||!Array.isArray(s.active.field)||!s.active.field.includes('P')||!Array.isArray(s.active.results)||!fixture(s)))return false;return true;}
export function twoClear51(target,a,b){return a>=target&&(a-b>=2||a>=target+3);}
export function selfTest51(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}},base=()=>createCareer({name:'Test',country:'Nederland',min:40,max:47,start:501}),rng=()=>.42;
 t('Matchplay 10–9 gaat door',()=>!twoClear51(10,10,9));t('Matchplay 11–9 klaar',()=>twoClear51(10,11,9));t('Matchplay 13–12 sudden death',()=>twoClear51(10,13,12));
 t('Grand Slam 16 groepen van drie',()=>{let s=base();s.earnings=[1e7,0];s=beginEvent(s,'grand',{},rng);return s.active.groups.length===16&&new Set(s.active.groups.flat()).size===48&&fixture(s).format.legs===5;});
 t('Grand Slam twee eigen groepsduels en 32 knockouts',()=>{let s=base();s.earnings=[1e7,0];s=beginEvent(s,'grand',{},rng);for(let i=0;i<2;i++)s=recordResult(s,fixture(s).key,true,{ownLegs:5,otherLegs:2},rng);return s.active.stage==='knockout'&&s.active.field.length===32&&fixture(s).format.legs===10;});
 t('Grand Slam eliminatie na twee verliezen',()=>{let s=base();s.earnings=[1e7,0];s=beginEvent(s,'grand',{},rng);for(let i=0;i<2;i++)s=recordResult(s,fixture(s).key,false,{ownLegs:0,otherLegs:5},rng);return !s.active;});
 t('Sponsor geld',()=>{let s=signSponsor51(base(),0);s=beginEvent(s,'exhibition',{},rng);for(let i=0;i<3;i++)s=recordResult(s,fixture(s).key,true,{},rng);return s.wallet===4500&&s.extra51.sponsor.paid;});
 t('Rivaliteit en major-statistieken',()=>{let s=beginEvent(base(),'ukopen',{},rng),f=fixture(s);s=recordResult(s,f.key,true,{points:501,darts:21,finish:110},rng);return s.extra51.rivals[f.opponentId].wins===1&&s.extra51.majors.ukopen.highest===110;});
 t('Jeugdroute en Q-School',()=>{let s=base();s.profile.youth=true;if(qualifies(s,'qschool'))return false;s=beginEvent(s,'development',{},rng);for(let i=0;i<4;i++)s=recordResult(s,fixture(s).key,true,{},rng);return s.youthGraduated&&qualifies(s,'qschool');});
 t('Rankinghistorie en kaartverdediging',()=>{let s=base();s.cardUntil=1;s=newSeason(s,rng);return s.extra51.rankHistory.length===1&&qualifies(s,'qschool');});
 t('Back-up validatie',()=>validateSave51(base())&&!validateSave51({...base(),wallet:-1}));
 return out;}

export function integrationTests53(){const out=[...bracketTests53()],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}},base=()=>createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501}),rng=()=>.42;
 t('Q-School echte loting en finale',()=>{let s=beginEvent(base(),'qschool',{},rng);const first=s.active.brackets53[0].rounds[0].matches.map(m=>[m.a,m.b]);for(let i=0;i<4;i++)s=recordResult(s,fixture(s).key,true,{score:'5–2 legs'},rng);const a=s.bracketHistory53[0],rs=a.phases[0].rounds;return a.champion==='P'&&rs.length===4&&rs[0].matches.every(m=>m.winner===m.a||m.winner===m.b)&&JSON.stringify(first)===JSON.stringify(rs[0].matches.map(m=>[m.a,m.b]))&&rs.at(-1).matches[0].winner==='P';});
 t('Verlies archiveert alle gesimuleerde rondes',()=>{let s=beginEvent(base(),'ukopen',{},rng);s=recordResult(s,fixture(s).key,false,{score:'1–6 legs'},rng);const r=s.bracketHistory53[0];return !s.active&&r.phases[0].rounds.length===6&&r.phases[0].rounds.every(q=>q.matches.every(m=>!!m.winner))&&r.champion!=='P';});
 t('Elke volgende ronde komt uit echte winnaars',()=>{let s=beginEvent(base(),'ukopen',{},rng);s=recordResult(s,fixture(s).key,true,{},rng);const [a,b]=s.active.brackets53[0].rounds;return JSON.stringify(a.matches.map(m=>m.winner))===JSON.stringify(b.matches.flatMap(m=>[m.a,m.b]));});
 t('Grand Slam groep blijft bewaard',()=>{let s=base();s.earnings=[1e7,0];s=beginEvent(s,'grand',{},rng);for(let i=0;i<2;i++)s=recordResult(s,fixture(s).key,true,{ownLegs:5,otherLegs:2},rng);return s.active.stage==='knockout'&&s.active.brackets53[0].initialSize===32&&s.active.groupMatches.length===3&&s.active.groupMatches[0].score==='5–2 legs';});
 t('Premier League nieuwe loting per avond',()=>{let s=base();s.earnings=[1e7,0];s.plSelection=selectPremier(s,rng);s=beginEvent(s,'pl',{},rng);s=recordResult(s,fixture(s).key,false,{},rng);return s.active.night===2&&s.active.brackets53.length===2&&s.active.brackets53[0].rounds.length===3;});
 return out;}

/* Simulate skipped events only when Living Universe is explicitly enabled. */
export function closeSeason60(s,rng=Math.random){
 if(s.active||s.extra60?.retired)throw Error('Rond eerst je toernooi af.');
 let v=copy(s),simulated=0;const report={season:v.season,rank:playerRank(v),titles:v.history.filter(r=>r.season===v.season&&r.result==='Kampioen').length,objectives:objective60(v,playerRank(v)),simulated:0};
 if(careerData60(v).living)for(const e of EVENTS.filter(e=>scheduled(v,e)&&tourDates[e.id]>=careerDay(v)&&!v.completed.includes(e.id)&&!['qualifier','international','youth','optional'].includes(e.type)).sort((a,b)=>tourDates[a.id]-tourDates[b.id])){v=skipEvent61(v,e.id,rng);simulated++;}
 const x=careerData60(v);report.simulated=simulated;report.rank=playerRank(v);report.objectives=objective60(v,report.rank);x.review.unshift(report);x.review=x.review.slice(0,30);return newSeason(v,rng);
}
export function fullTests60(){const out=[...careerTests60()],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}},base=()=>createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501}),rng=()=>.42;
 t('International qualifier unlocks WK',()=>{let s=beginEvent(base(),'international',{},rng);for(let i=0;i<4;i++)s=recordResult(s,fixture(s).key,true,{},rng);return qualifies(s,'world')&&s.wallet===0;});
 t('Retirement blocks tournament entry',()=>{let s=base();careerData60(s).retired=true;return !qualifies(s,'ukopen');});
 t('Living universe simulates AI only',()=>{let s=base();careerData60(s).living=true;const v=closeSeason60(s,rng);return v.season===2&&v.extra60.world.length>0&&v.wins===0&&v.losses===0&&v.extra60.review[0].simulated>0;});
 t('Legacy season transition unchanged by default',()=>{const v=closeSeason60(base(),rng);return v.season===2&&v.extra60.review[0].simulated===0;});
 t('Checkpoint before draw',()=>{const v=beginEvent(base(),'ukopen',{},rng);return !v.extra60.checkpoints[0].save.active&&v.active.field.length===64;});
 for(const e of EVENTS){t('6.0 full event path '+e.id,()=>{let s=base();s.profile.extended=!!e.extra;s.earnings=[1e7,0];s.cardUntil=2;if(e.type==='qualifier'||e.type==='youth'||e.type==='international'){s.cardUntil=0;s.earnings=[0,0];}if(e.type==='youth')s.profile.youth=true;if(e.id==='pl')s.plSelection=selectPremier(s,rng);if(FINAL64[e.id]){const f=FINAL64[e.id];s.completed.push(...f.feed);ensure51(s).tour[f.key].P=15000;}s=beginEvent(s,e.id,{},rng);let n=0;while(s.active&&n++<100){const f=fixture(s);if(!f)return false;s=recordResult(s,f.key,true,{avg:65,points:501,darts:23,finish:100,ownLegs:5,otherLegs:2,score:'5–2 legs'},rng);}return !s.active&&s.trophies.some(t=>t.name===e.name)&&s.bracketHistory53?.length>0;});}
 return out;}


export function skipEvent61(s,id,rng=Math.random){
 const original=eventOf(id);if(!original||tourDates[id]<careerDay(s)||s.active||s.completed.includes(id)||s.extra60?.retired)throw Error('Toernooi kan niet worden overgeslagen.');if(['qschool','development','international'].includes(id))throw Error('Deze kwalificatie is persoonlijk.');
 const v=copy(s),e={...original,field:eventSize61(s,original)},x=careerData60(v),all=ranking(v).filter(p=>p.id!=='P'),matches=[],ranked=!['exhibition','pl','worldcup'].includes(id);let finalist=null;
 v.calendarDay=tourDates[id];v.active={id,round:0};const match=(a,b,round)=>{const w=npcWin(v,a,b,rng);matches.push({a,b,w,round,aName:rankOf(v,a)?.name,bName:rankOf(v,b)?.name,wName:rankOf(v,w)?.name});return w;};
 function knockout(field,award=()=>{}){let loser=null;while(field.length>1){let next=[];for(let i=0;i<field.length;i+=2){const a=field[i],b=field[i+1],w=match(a,b,field.length),l=w===a?b:a;award(l,Math.log2(field.length));if(field.length===2)loser=l;next.push(w);}field=next;v.active.round++;}return {winner:field[0],loser};}
 let result;
 if(id==='grand'){const entrants=all.slice(0,48).map(p=>p.id),top=entrants.slice(0,16),middle=shuffle(entrants.slice(16,32),rng),bottom=shuffle(entrants.slice(32),rng),winners=[],seconds=[];for(let i=0;i<16;i++){const group=[top[i],middle[i],bottom[i]],points=Object.fromEntries(group.map(id=>[id,0]));for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)points[match(group[a],group[b],'groups')]++;const order=group.sort((a,b)=>points[b]-points[a]||rankOf(v,a).rank-rankOf(v,b).rank);winners.push(order[0]);seconds.push(order[1]);credit(v,order[2],e.prizes.at(-1)||0,ranked);}seconds.push(seconds.shift());result=knockout(winners.flatMap((id,i)=>[id,seconds[i]]),(l,place)=>credit(v,l,e.prizes[Math.min(place,e.prizes.length-1)]||0,ranked));}
 else if(id==='pl'){const pool=(v.plSelection||[]).filter(id=>id!=='P'&&all.some(p=>p.id===id));for(const p of all)if(pool.length<8&&!pool.includes(p.id))pool.push(p.id);const points=Object.fromEntries(pool.map(id=>[id,0]));for(let n=0;n<16;n++){const q=knockout(shuffle(pool,rng),(l,place)=>{points[l]+=place===1?3:place===2?2:0;});points[q.winner]+=5;}const top=pool.slice().sort((a,b)=>points[b]-points[a]||rankOf(v,a).rank-rankOf(v,b).rank);result=knockout([top[0],top[3],top[1],top[2]]);}
 else{const pool=id==='worldcup'?COUNTRIES.map(c=>all.find(p=>p.country===c)).filter(Boolean).sort((a,b)=>a.rank-b.rank).slice(0,16):entrants64(v,e,false);if(pool.length!==e.field)throw Error('Niet genoeg deelnemers voor deze toernooigrootte.');result=knockout(shuffle(pool.map(p=>p.id),rng),(l,place)=>credit(v,l,e.prizes[Math.min(place,e.prizes.length-1)]||0,ranked));}
 const champion=rankOf(v,result.winner);finalist=result.loser;credit(v,champion.id,e.prizes[0]||0,ranked);ensure51(v).champions.unshift({season:v.season,event:e.name,champion:champion.id,championName:champion.name,finalist,finalistName:rankOf(v,finalist)?.name,simulated:true});v.extra51.champions=v.extra51.champions.slice(0,400);x.world.unshift({season:v.season,event:e.name,champion:champion.name,matches});x.world=x.world.slice(0,25);v.completed.push(id);v.active=null;notify60(v,'Tour nieuws',champion.name+' wint '+e.name+' (AI-simulatie).');return v;
}
export function fullTests61(){const out=[...careerTests61()],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}},base=()=>createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501}),rng=()=>.42;
 t('UK Open 170 First to 3',()=>{let s=base();setRules61(s,eventOf('ukopen'),'all',{start:170,legs:3,sets:1,out:'double',size:32});s=beginEvent(s,'ukopen',{},rng);const f=fixture(s);return f.start===170&&f.format.legs===3&&s.active.field.length===32;});
 t('Eigen finaleregels overschrijven algemene regels',()=>{let s=base();const e=eventOf('ukopen');setRules61(s,e,'all',{start:170,legs:3,sets:1,out:'double',size:8});setRules61(s,e,'final',{start:301,legs:2,sets:2,out:'master',size:8});s=beginEvent(s,e.id,{},rng);for(let i=0;i<2;i++)s=recordResult(s,fixture(s).key,true,{},rng);const f=fixture(s);return f.start===301&&f.format.legs===2&&f.format.sets===2&&f.out==='master';});
 t('Toernooiinstellingen blijven per event',()=>{let s=base();setRules61(s,eventOf('ukopen'),'all',{start:170,legs:3,sets:1,out:'double',size:32});s=beginEvent(s,'qschool',{},rng);return fixture(s).start===501&&fixture(s).format.legs===5;});
 t('Grand Slam custom groepsscore',()=>{let s=base();s.earnings=[1e7,0];setRules61(s,eventOf('grand'),'groups',{start:170,legs:3,sets:1,out:'double'});s=beginEvent(s,'grand',{},rng);s=recordResult(s,fixture(s).key,true,{ownLegs:3,otherLegs:1},rng);return s.active.groupTable.P.legs===3&&s.active.groupTable.P.diff===2;});
 t('Fast-forward verandert geen gebruikersstatistieken',()=>{let s=skipEvent61(base(),'ukopen',rng);return s.completed.includes('ukopen')&&s.wins===0&&s.losses===0&&s.wallet===0&&s.extra51.champions[0].simulated&&s.extra60.world[0].matches.length===63;});
 t('AI Grand Slam speelt 48 groepsduels en 31 knockouts',()=>{let s=skipEvent61(base(),'grand',rng);return s.extra60.world[0].matches.length===79&&s.wins===0;});
 t('AI Premier League speelt 16 avonden en play-offs',()=>{let s=skipEvent61(base(),'pl',rng);return s.extra60.world[0].matches.length===115&&s.completed.includes('pl')&&s.losses===0;});
 t('AI World Cup speelt zonder gebruikersresultaten',()=>{let s=skipEvent61(base(),'worldcup',rng);return s.extra60.world[0].matches.length===15&&s.wallet===0;});
 t('Oude save zonder regels blijft bruikbaar',()=>fixture(beginEvent(base(),'ukopen',{},rng)).start===501);
 t('Tijdperk fictieve historische save',()=>{let s=era61(base(),'1995');return validateSave51(s)&&s.extra60.era==='1995'&&s.field[0].name.includes('1995');});
 return out;}

export function tests64(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}},base=()=>createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501}),rng=()=>.42;
 t('Q-School bevat geen Tour Card-houders',()=>{const s=beginEvent(base(),'qschool',{},rng);return s.active.field.every(id=>!hasCard64(s,id));});
 t('Top 3 kan geen Q-School spelen',()=>{const s=base();s.earnings=[1e7,0];return hasCard64(s)&&!qualifies(s,'qschool');});
 t('PC alleen Tour Card-deelnemers',()=>{const s=base();s.cardUntil=2;const v=beginEvent(s,'pc1',{},rng);return v.active.field.every(id=>hasCard64(v,id));});
 t('Finals kwalificatie vereist beide PC-events en inkomsten',()=>{let s=base();s.cardUntil=2;ensure51(s).tour.pro.P=15000;s.completed=['pc1'];if(qualifies(s,'pcfinal'))return false;s.completed.push('pc2');return qualifies(s,'pcfinal')&&beginEvent(s,'pcfinal',{},rng).active.field.length===64;});
 t('PC toernooigeld telt voor Finals',()=>{let s=base();s.cardUntil=2;s=beginEvent(s,'pc1',{},rng);while(s.active)s=recordResult(s,fixture(s).key,true,{},rng);return qualification64(s,'pcfinal').money===15000&&!qualifies(s,'pcfinal');});
 t('European Tour naar European Championship',()=>{let s=base();s.cardUntil=2;s=beginEvent(s,'euro',{},rng);while(s.active)s=recordResult(s,fixture(s).key,true,{},rng);return qualifies(s,'eurofinal')&&qualification64(s,'eurofinal').money===30000;});
 t('Top 64 behoudt Tour Card bij seizoenswissel',()=>{let s=base();s.earnings=[0,1e7];s=newSeason(s,rng);return hasCard64(s)&&s.cardUntil>=s.season;});
 return out;}

export function recordResult(s,key,win,stats={},rng=Math.random){const before=playerRank(s),v=recordResultBase64(s,key,win,stats,rng);v.rankDelta64={before,after:playerRank(v),season:v.season,event:s.active.id};return v;}

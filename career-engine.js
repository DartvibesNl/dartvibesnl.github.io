
/* DartVibesNL 5.0 — local career simulation. All money is fictional. */
export const COUNTRIES=['Nederland','Engeland','Schotland','Wales','België','Duitsland','Ierland','Noord-Ierland','Australië','Canada','Polen','Oostenrijk','Tsjechië','Zweden','Denemarken','Noorwegen','Finland','Spanje','Portugal','Frankrijk','Italië','Japan','Filipijnen','Singapore','Nieuw-Zeeland','VS','Zuid-Afrika','Kroatië','Zwitserland','Rusland'];
const FIRST=['Alex','Jamie','Charlie','Morgan','Sam','Dylan','Robin','Taylor','Casey','Jordan','Luca','Max','Riley','Ben','Noah','Finn','Jesse','Kai','Oliver','Milan'];
const LAST=['Stone','Reed','Baker','Hart','Cross','Lane','North','Wells','Fox','Moss','Hill','Ray','Sparks','Lake','Brooks','Blake','Vale','West','Shaw','King'];
export const EVENTS=[
 {id:'qschool',name:'Q-School',month:'Januari',field:16,format:'qschool',type:'qualifier',prizes:[0,0,0,0,0]},
 {id:'masters',name:'Masters',month:'Januari',field:16,format:'masters',type:'top16',prizes:[60000,30000,17500,10000,5000]},
 {id:'pc1',name:'Players Championship 1',month:'Februari',field:64,format:'pc',type:'card',prizes:[15000,10000,5000,3500,2500,1500,1000]},
 {id:'ukopen',name:'UK Open',month:'Maart',field:64,format:'uk',type:'open',prizes:[110000,50000,30000,15000,10000,5000,2500]},
 {id:'euro',name:'European Tour',month:'April',field:32,format:'euro',type:'card',prizes:[30000,12000,8500,6000,4000,2000]},
 {id:'exhibition',name:'Exhibition Night',month:'Mei',field:8,format:'exhibition',type:'optional',prizes:[2000,1000,500,250]},
 {id:'pl',name:'Premier League',month:'Februari–mei',field:8,format:'pl',type:'pl',prizes:[275000,125000,85000,75000,60000,55000,50000,45000]},
 {id:'worldcup',name:'World Cup of Darts',month:'Juni',field:16,format:'cup',type:'cup',prizes:[40000,25000,15000,10000,5000]},
 {id:'matchplay',name:'World Matchplay',month:'Juli',field:32,format:'matchplay',type:'top32',prizes:[200000,100000,50000,30000,15000,10000]},
 {id:'pc2',name:'Players Championship 2',month:'Augustus',field:64,format:'pc',type:'card',prizes:[15000,10000,5000,3500,2500,1500,1000]},
 {id:'grandprix',name:'World Grand Prix',month:'Oktober',field:32,format:'gp',type:'top32',prizes:[120000,60000,40000,25000,15000,7500]},
 {id:'grand',name:'Grand Slam',month:'November',field:32,format:'grand',type:'top32',prizes:[150000,70000,50000,25000,12500,8000]},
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
export function qualifies(s,id){
 const e=eventOf(id);if(!e)return false;
 if(s.completed.includes(id)||s.active)return false;
 const rank=playerRank(s),card=s.cardUntil>=s.season;
 if(e.type==='qualifier')return !card&&s.qAttempts<3;
 if(e.type==='card')return card;
 if(e.type==='top16')return rank<=16;
 if(e.type==='top32')return rank<=32;
 if(e.type==='world')return card||rank<=64;
 if(e.type==='pl')return !!s.plSelection?.includes('P');
 if(e.type==='cup')return true;
 return true;
}
export function formatFor(id,round,stage='normal'){
 const e=eventOf(id);if(!e)throw Error('Onbekend toernooi.');
 const left=Math.log2(e.field)-round;
 if(id==='world')return {legs:3,sets:left>=5?3:left===4?4:left===3?5:left===2?6:7,doubleIn:false,label:'Best of '+(2*(left>=5?3:left===4?4:left===3?5:left===2?6:7)-1)+' sets · best of 5 legs'};
 if(id==='grandprix'){const sets=left>=4?2:left===3?3:left===2?4:5;return {legs:3,sets,doubleIn:true,label:'First to '+sets+' sets · Double In'};}
 const legs=id==='qschool'?5:id==='pc1'||id==='pc2'?(left>=3?6:left===2?7:8):id==='ukopen'?(left>=5?6:left>=3?10:11):id==='euro'?(left>=3?6:left===2?7:8):id==='matchplay'?(left>=5?10:left===4?11:left===3?16:left===2?17:18):id==='grand'?(left>=4?5:left===3?10:16):id==='masters'?(left>=3?6:left===2?10:11):id==='worldcup'?(left>=4?4:left>=2?8:10):id==='pl'?(stage==='playoffs'?(left===1?11:10):6):5;
 return {legs,sets:1,doubleIn:false,label:'First to '+legs+' legs'};
}
function shuffle(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function rankOf(s,id){return ranking(s).find(p=>p.id===id);}
function npcWin(s,a,b,rng){const x=rankOf(s,a),y=rankOf(s,b);const ar=x?.rank||200,br=y?.rank||200;return rng()<clamp(.5+(br-ar)/350,.15,.85)?a:b;}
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
function fieldFor(s,e,rng){return e.type==='cup'?cupField(s,rng):shuffle(['P',...ranking(s).filter(p=>p.id!=='P').slice(0,e.field-1).map(p=>p.id)],rng);}
export function beginEvent(s,id,options={},rng=Math.random){
 if(!qualifies(s,id))throw Error('Je bent niet gekwalificeerd of hebt al een actief toernooi.');
 const e=eventOf(id),v=copy(s);
 if(id==='qschool')v.qAttempts++;
 const field=id==='pl'?shuffle(v.plSelection,rng):fieldFor(v,e,rng);
 if(field.length!==e.field||new Set(field).size!==field.length||!field.includes('P'))throw Error('Ongeldige deelnemers.');
 v.active={id,round:0,field,results:[],matchId:null,fixture:1,stage:'normal',night:1,standings:id==='pl'?Object.fromEntries(v.plSelection.map(id=>[id,0])):null,partnerMode:id==='worldcup'&&options.partnerMode==='friend'?'friend':'bot',partnerName:typeof options.partnerName==='string'?options.partnerName.trim().slice(0,24):''};
 return v;
}
export function fixture(s){
 const a=s.active;if(!a||!a.field.includes('P'))return null;
 const i=a.field.indexOf('P'),opponent=a.field[i^1],p=rankOf(s,opponent),e=eventOf(a.id);
 if(!p||!e)return null;
 let f=formatFor(a.id,a.round,a.stage);
 if(a.id==='pl'&&a.stage==='playoffs')f={legs:a.field.length===4?10:11,sets:1,doubleIn:false,label:'First to '+(a.field.length===4?10:11)+' legs'};
 const team=a.id==='worldcup'?cupTeam(s,opponent):null,partner=a.id==='worldcup'?countryPartner(s):null;
 return {key:s.season+':'+a.id+':'+s.qAttempts+':'+a.fixture,event:e.name,opponent:p.name,opponentId:p.id,rank:p.rank,avg:rankAverage(p.rank,s.profile.min,s.profile.max),round:a.field.length===2?'Finale':a.field.length===4?'Halve finale':a.field.length===8?'Kwartfinale':'Laatste '+a.field.length,format:f,start:s.profile.start,partner:a.id==='worldcup'?(a.partnerMode==='friend'?a.partnerName||'Teamgenoot':partner.name):'',partnerAuto:a.id==='worldcup'&&a.partnerMode==='bot',partnerAvg:partner?rankAverage(partner.rank,s.profile.min,s.profile.max):0,opponentPartner:team?.partner?.name||'',opponentCountry:team?.name||'',night:a.id==='pl'?a.night:null};
}
function credit(s,id,amount,ranked){if(id==='P'){s.wallet+=amount;if(ranked)s.earnings[1]+=amount;}else if(ranked){const p=s.field.find(p=>p.id===id);if(p)p.earnings[1]+=amount;}}
function finishEvent(s,a,champion,placement){
 const e=eventOf(a.id),amount=e.prizes[Math.min(placement,e.prizes.length-1)]||0;
 const ranked=!['qschool','exhibition','pl','worldcup'].includes(a.id);
 credit(s,'P',amount,ranked);
 if(a.id==='qschool'&&champion==='P')s.cardUntil=s.season+1;
 if(a.id!=='qschool'||champion==='P'||s.qAttempts>=3)s.completed.push(a.id);
 if(champion==='P')s.trophies.push({name:e.name,season:s.season});
 s.history.unshift({event:e.name,season:s.season,result:champion==='P'?'Kampioen':placement===1?'Finalist':placement===2?'Halve finale':placement===3?'Kwartfinale':'Uitgeschakeld',prize:amount,rank:playerRank(s),matches:a.results.length});
 s.history=s.history.slice(0,120);s.active=null;
}
function simulateToEnd(s,field,rng,onLose){let f=field.slice();while(f.length>1){let next=[];for(let i=0;i<f.length;i+=2){const w=npcWin(s,f[i],f[i+1],rng);onLose?.(w===f[i]?f[i+1]:f[i],Math.log2(f.length));next.push(w);}f=next;}return f[0];}
function plPoints(a,id,n){a.standings[id]=(a.standings[id]||0)+n;}
function plAward(a,id,placement){plPoints(a,id,[5,3,2,0][placement]||0);}
function endPLNight(s,a,champion,rng){
 plAward(a,champion,0);
 if(a.night<16){a.night++;a.round=0;a.field=shuffle(s.plSelection,rng);a.fixture++;a.matchId=null;return;}
 const top=Object.entries(a.standings).sort((x,y)=>y[1]-x[1]||rankOf(s,x[0]).rank-rankOf(s,y[0]).rank).map(x=>x[0]);
 if(!top.slice(0,4).includes('P')){finishEvent(s,a,top[0],top.indexOf('P'));return;}
 a.stage='playoffs';a.round=0;a.field=[top[0],top[3],top[1],top[2]];a.fixture++;a.matchId=null;
}
export function recordResult(s,key,win,stats={},rng=Math.random){
 const f=fixture(s);if(!f||f.key!==key||typeof win!=='boolean'||s.claimed.includes(key))throw Error('Deze wedstrijd is niet actief of al verwerkt.');
 const v=copy(s),a=v.active,e=eventOf(a.id),ranked=!['qschool','exhibition','pl','worldcup'].includes(a.id);
 v.claimed.push(key);if(v.claimed.length>800)v.claimed.shift();
 if(win)v.wins++;else v.losses++;
 a.results.push({key,win,opponent:f.opponent,round:f.round,night:f.night,avg:Number.isFinite(stats.avg)?stats.avg:null,score:String(stats.score||'').slice(0,32)});
 const placement=Math.log2(a.field.length),next=[];
 for(let i=0;i<a.field.length;i+=2){
  const x=a.field[i],y=a.field[i+1],user=x==='P'||y==='P',w=user?(win?'P':x==='P'?y:x):npcWin(v,x,y,rng),loser=w===x?y:x;
  if(loser!=='P'){if(a.id==='pl'&&a.stage==='normal')plAward(a,loser,placement);else credit(v,loser,e.prizes[Math.min(placement,e.prizes.length-1)]||0,ranked);}
  next.push(w);
 }
 if(a.id==='pl'&&a.stage==='normal'){
  if(!win){plAward(a,'P',placement);const champion=simulateToEnd(v,next,rng,(id,place)=>plAward(a,id,place));endPLNight(v,a,champion,rng);}
  else if(next.length===1)endPLNight(v,a,'P',rng);
  else{a.field=next;a.round++;a.fixture++;a.matchId=null;}
  return v;
 }
 if(!win){const champion=simulateToEnd(v,next,rng,(id,place)=>credit(v,id,e.prizes[Math.min(place,e.prizes.length-1)]||0,ranked));credit(v,champion,e.prizes[0]||0,ranked);finishEvent(v,a,champion,placement);}
 else if(next.length===1)finishEvent(v,a,'P',0);
 else{a.field=next;a.round++;a.fixture++;a.matchId=null;}
 return v;
}
export function newSeason(s,rng=Math.random){
 if(s.active)throw Error('Rond eerst je actieve toernooi af.');
 const v=copy(s);v.season++;v.earnings=[v.earnings[1],0];v.field.forEach(p=>{p.earnings=[p.earnings[1],0];});
 v.completed=[];v.qAttempts=0;v.plSelection=selectPremier({...v,plSelection:null},rng);return v;
}
export function buy(s,id){const item=SHOP.find(x=>x.id===id);if(!item||s.inventory.includes(id)||s.wallet<item.price)throw Error('Niet beschikbaar of onvoldoende virtueel prijzengeld.');const v=copy(s);v.wallet-=item.price;v.inventory.push(id);return v;}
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
 t('virtueel prijzengeld en ranking',()=>{let s=beginEvent(base(),'ukopen',{},rng);for(let i=0;i<6;i++)s=recordResult(s,fixture(s).key,true,{},rng);return s.wallet===110000&&s.earnings[1]===110000&&s.trophies.length===1&&playerRank(s)<201;});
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

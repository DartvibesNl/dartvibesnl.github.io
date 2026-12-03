/* 6.0 pure helpers — no network, no wagers, no fabricated records */
export function caller60(part,base=1.22,volume=65,intensity=1,arena=true){
 const s=String(part).toLowerCase().replace(/[^a-z ]/g,'').trim(),small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
 const words=n=>n<20?small[n]:n<100?tens[Math.floor(n/10)]+(n%10?' '+small[n%10]:''):'one hundred'+(n>100?' and '+words(n-100):'');
 const n=s==='no score'?0:Array.from({length:181},(_,i)=>i).find(i=>words(i)===s);
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),i=arena&&(n!==undefined||/game shot/i.test(s))?clamp(Number(intensity)||0,0,1):0,high=n===undefined?(/game shot/i.test(s)?.85:0):Math.max(0,Math.min(1,(n-30)/150));
 return {score:n,rate:clamp(base*(1-i*.17*high),.85,2),volume:clamp(volume/100*(1-i*.52*(1-high)),0,1),pitch:1+i*high*.06};
}
export function localDate60(value){if(typeof value!=='string')return null;const m=value.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);if(m){const d=new Date(+m[3],+m[2]-1,+m[1]);return Number.isFinite(+d)?d:null;}const d=new Date(value);return Number.isFinite(+d)?d:null;}
export function period60(kind,now=new Date(),offset=0){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(kind==='week'){d.setDate(d.getDate()-((d.getDay()+6)%7)+offset*7);const end=new Date(d);end.setDate(end.getDate()+7);return [d,end];}const y=d.getFullYear(),m=d.getMonth();return kind==='month'?[new Date(y,m+offset,1),new Date(y,m+offset+1,1)]:[new Date(y+offset,0,1),new Date(y+offset+1,0,1)];}
export function wrapped60(rows,kind,now=new Date(),offset=0){const [from,to]=period60(kind,now,offset),valid=rows.filter(r=>{const d=localDate60(r.date);return d&&d>=from&&d<to;}),sum=k=>valid.reduce((a,r)=>a+(Number(r[k])||0),0),darts=sum('darts'),points=sum('points'),attempts=sum('doubleAttempts'),hits=sum('doubleHits'),wins=valid.filter(r=>r.win===true&&['501','301','solo','pvp','x01'].includes(r.mode)),best=wins.filter(r=>r.darts&&r.points===501).map(r=>r.darts);return {from,to,records:valid.length,darts,points,avg:darts?3*points/darts:null,maxes:sum('maxes'),finish:Math.max(0,...valid.map(r=>Number(r.finish)||0)),best:best.length?Math.min(...best):null,doubles:attempts?100*hits/attempts:null,wins:wins.length};}
export const games60=[
 ['chase180','180 Chase','Scoring','Tel je beurten tot de eerste 180.'],['bingo60','Score Bingo','Scoring','Raak alle vijf scores: 45, 60, 81, 100, 140.'],['ton60','100+ Challenge','Scoring','Tien beurten: elke score van 100 of meer telt.'],['consistent60','Consistency Challenge','Scoring','Vijf beurten: probeer de spreiding zo klein mogelijk te houden.'],['double60','Double or Nothing / Streak','Dubbels','Registreer elke pijl op je gekozen dubbel.'],['perfect60','9-Darter Challenge','Checkouts','501 in maximaal negen pijlen, dubbel uit.'],['boss60','Boss Battle','Arcade','Versla een serie scoredoelen in maximaal tien beurten.']];
export function gameState60(id){return {id,turns:[],done:false,score:0,rest:501,darts:0,streak:0,best:0};}
export function gameStep60(old,n,finish=false,used=3){if(old.done)throw Error('Game afgelopen.');if(!Number.isInteger(n)||n<0||n>180)throw Error('Kies een geldige score.');const s={...old,turns:[...old.turns,n]},t=s.turns.length;
 switch(s.id){
 case 'chase180':s.score=t;s.done=n===180||t>=50;break;
 case 'bingo60':s.score=[45,60,81,100,140].filter(x=>s.turns.includes(x)).length;s.done=s.score===5||t>=30;break;
 case 'ton60':s.score=s.turns.filter(x=>x>=100).length;s.done=t>=10;break;
 case 'consistent60':s.score=Math.max(...s.turns)-Math.min(...s.turns);s.done=t>=5;break;
 case 'double60':if(n>1)throw Error('Kies raak of mis.');s.streak=n?s.streak+1:0;s.best=Math.max(s.best,s.streak);s.score=s.best;s.done=t>=20;break;
 case 'perfect60':if(!Number.isInteger(used)||used<1||used>3||s.darts+used>9)throw Error('Ongeldig aantal pijlen.');s.darts+=used;if(n<=s.rest&&s.rest-n!==1&&(n!==s.rest||finish))s.rest-=n;s.score=s.rest;s.done=s.rest===0||s.darts>=9;break;
 case 'boss60':s.score=old.score+Number(n>=[60,80,100,120,140][old.score]);s.done=s.score>=5||t>=10;break;
 default:throw Error('Onbekende game');}return s;}
export function lab60(a,b,n,legs,rng=Math.random){a=Math.max(20,Math.min(110,a));b=Math.max(20,Math.min(110,b));n=Math.max(1,Math.min(1000,Math.round(n)));legs=Math.max(1,Math.min(15,Math.round(legs)));let wins=0,total=0;const p=a/(a+b);for(let i=0;i<n;i++){let x=0,y=0;while(x<legs&&y<legs){if(rng()<p)x++;else y++;}wins+=Number(x>y);total+=x+y;}return {wins,losses:n-wins,matches:n,mean:total/n};}
export function coreTests60(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}};
 t('Caller 26 < 60 < 100 < 140 < 180 volume',()=>{let a=['twenty six','sixty','one hundred','one hundred and forty','one hundred and eighty!'].map(x=>caller60(x));return a.every((v,i)=>!i||v.volume>=a[i-1].volume)&&a[4].volume>a[1].volume;});
 t('Caller 180 langzamer dan 60 maar niet extreem',()=>caller60('one hundred and eighty!').rate<caller60('sixty').rate&&caller60('one hundred and eighty!').rate>=1);
 t('Caller respecteert maximum en classic',()=>caller60('one hundred and eighty!',1,30).volume<=.3&&caller60('sixty',1,30,1,false).rate===1);
 t('Geen score verwarren met require',()=>caller60('You require one hundred and forty').score===undefined&&caller60('You require one hundred and forty',1,65).volume===.65);
 t('Week maandag en jaargrens',()=>period60('week',new Date(2026,0,1))[0].getDate()===29);
 t('Wrapped gewogen gemiddelde',()=>wrapped60([{date:'1-12-2026',darts:3,points:60},{date:'2-12-2026',darts:6,points:180}],'month',new Date(2026,11,2)).avg===80);
 t('Perfect leg',()=>{let s=gameState60('perfect60');s=gameStep60(s,180);s=gameStep60(s,180);s=gameStep60(s,141,true);return s.done&&s.rest===0&&s.darts===9;});
 t('Geen straight out in perfect leg',()=>gameStep60({...gameState60('perfect60'),rest:40},40,false).rest===40);
 t('Double streak reset',()=>[1,1,0,1].reduce((s,n)=>gameStep60(s,n),gameState60('double60')).best===2);
 t('Bingo unieke scores',()=>[60,60,45,81,100,140].reduce((s,n)=>gameStep60(s,n),gameState60('bingo60')).done);
 t('Lab deterministisch',()=>lab60(60,40,100,3,()=>.1).wins===100);
 return out;}

export function remaining61(rest,target,rule='double',valid=()=>true){if(!Number.isInteger(rest)||!Number.isInteger(target)||target<0||target>rest)throw Error('Kies een geldige resterende score.');const n=rest-target;if(n>180||!valid(n))throw Error('Onmogelijke score met drie darts.');if(target===1&&rule!=='straight')throw Error('Je kunt niet op 1 overblijven.');return n;}
export function queue61(pending,parts){const a=[...pending];for(const raw of parts){const s=String(raw);if(/you require/i.test(s)){for(let i=a.length-1;i>=0;i--)if(/you require/i.test(a[i]))a.splice(i,1);}else if(!/match point/i.test(s)){for(let i=a.length-1;i>=0;i--)if(/you require/i.test(a[i]))a.splice(i,1);}a.push(s);}return a;}
export function coreTests61(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}};t('501 naar 361 = 140',()=>remaining61(501,361)===140);t('Zelfde restant = no score',()=>remaining61(60,60)===0);t('Onmogelijke 179 geweigerd',()=>{try{remaining61(501,322,'double',n=>n!==179);return false;}catch{return true;}});t('Bust naar 1 geweigerd',()=>{try{remaining61(40,1);return false;}catch{return true;}});t('Twee maximums blijven in wachtrij',()=>queue61(['One hundred and eighty!','You require 141'],['One hundred and eighty!','You require 60']).join('|')==='One hundred and eighty!|One hundred and eighty!|You require 60');t('180 circa normale snelheid',()=>caller60('one hundred and eighty!',1.22).rate>=1&&caller60('one hundred and eighty!',1.22).rate<1.22);return out;}

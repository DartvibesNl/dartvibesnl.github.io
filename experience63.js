/* 6.3 Experience: common menu model, shared match rules and measured simulations. */
export const careerGroups63=[
 ['dashboard','Overzicht','⌂',[['dashboard','Dashboard'],['dv60','Mijn prestaties'],['victory60','Titelresultaat']]],
 ['calendar','Toernooien','▦',[['calendar','Kalender'],['bracket','Bracket']]],
 ['rankings','Wereldranking','▤',[['rankings','Order of Merit'],['player60','Spelersprofiel'],['rankingForm63','Vormranglijst']]],
 ['insights','Smartphone','▣',[['insights','DartSocial'],['inbox60','Inbox'],['phoneResults63','Uitslagen'],['phoneCalendar63','Planning'],['phonePress63','Pers']]],
 ['history','Mijn carrière','☆',[['history','Archief & prijzen'],['review60','Seizoensreview'],['tour','Sponsors & tour'],['profile','Speler & shirt'],['shop','Uitrusting'],['milestones63','Mijlpalen']]],
 ['universe60','Instellingen','⚙',[['universe60','Saves & universum'],['editor','Spelers bewerken'],['seasonRules63','Toernooiregels']]]
];
export function careerGroup63(tab){return careerGroups63.find(g=>g[3].some(p=>p[0]===tab))||careerGroups63[0];}
export const gameFamilies63=[
 ['x01','play','501','X01','501 · 301 · 170 · eigen regels',['x01']],
 ['clock22','play','20','Around the Clock','Solo, lokaal of dartbot',['clock22']],
 ['cricket22','play','///','Cricket / Tactics','Sluit nummers en scoor punten',['cricket22']],
 ['party63','play','✦','Party Games','Shanghai en Killer',['shanghai','killer']],
 ['tournament63','play','♜','Toernooien','Eigen toernooi of Bot League',['tournament','botleague63']],
 ['scenario63','play','↗','Scenario & uitdagingen','Comebacks · Ghost · Survival',['scenario63','ghost','survival','boss60']],
 ['121','checkout','121','121 Challenge','Klassieke checkouttraining',['121']],
 ['fish63','checkout','170','Big Fish','170 Challenge en 170 Race',['170','fish']],
 ['random','checkout','?','Random Checkout','Solo of Battle',['random']],
 ['ladder63','checkout','↗','Checkout Ladder','Ladder · Pressure · 5 niveaus',['ladder','pressure','ladder60']],
 ['checkout63','checkout','✓','Checkout School','Daily · eigen finish · IQ · setup',['daily','custom','iq','setup','calc']],
 ['doubles63','double','D20','Dubbels','Bob’s 27 · Double Trouble · Streak',['bob','trouble','double60']],
 ['target22','double','◎','Target Practice','Kies jouw doel en aantal pijlen',['target22']],
 ['clocktrain63','double','20','Around the Clock','Singles, dubbels, triples en bull',['clock22']],
 ['scoring63','score','180','Scoring Training','30 · 99 · 100 pijlen en scoredoelen',['score','99','hundred','ton60','consistent60','bingo60','chase180']],
 ['jdc','score','JDC','JDC Challenge','57 darts',['jdc']],
 ['halfeit','score','½','Halve-It','Negen doelvakken',['halfeit']],
 ['coach','learn','◇','Training Planner','Doelen, playlists en voorbereiding',['coach']],
 ['academy63','learn','✓','Darts Academy','Lessen en oefeningen',['academy63']],
 ['creator63','learn','+','Mijn trainingen','Eigen checkout-, target- en scoringregels',['creator63']]
];
export const scenarios63=[
 {id:'comeback',name:'The Comeback',description:'501 · 2–6 achter · First to 8',start:501,own:2,other:6,firstTo:8,avg:47},
 {id:'decider',name:'The Decider',description:'501 · 4–4 · First to 5',start:501,own:4,other:4,firstTo:5,avg:55},
 {id:'bigfish',name:'Big Fish Shootout',description:'170 · 0–1 achter · First to 2',start:170,own:0,other:1,firstTo:2,avg:47},
 {id:'double',name:'Double Pressure',description:'40 · 2–2 · First to 3',start:40,own:2,other:2,firstTo:3,avg:40}
];
export function format63(mode,count,limit=21){const n=Number(count);if(!['first','best'].includes(mode)||!Number.isInteger(n)||n<1||n>(mode==='best'?2*limit-1:limit)||mode==='best'&&n%2===0)throw Error(mode==='best'?'Best of moet oneven zijn (1–'+(limit*2-1)+').':'First to moet tussen 1 en '+limit+' liggen.');return {mode,count:n,win:mode==='best'?(n+1)/2:n,label:(mode==='best'?'Best of ':'First to ')+n};}
export function normalizedRules63(raw){const legs=format63(raw.format||'first',raw.count??raw.legs,21),sets=format63(raw.setFormat||'first',raw.setCount??raw.sets??1,9);return {...raw,legs:legs.win,sets:sets.win,format:legs.mode,count:legs.count,setFormat:sets.mode,setCount:sets.count};}
export function highlights63(rows){const own=rows.map(r=>r.players?.[0]).filter(Boolean),visits=own.flatMap(p=>p.visits||[]),darts=own.reduce((n,p)=>n+(p.darts||0),0),points=own.reduce((n,p)=>n+(p.points||0),0),att=own.reduce((n,p)=>n+(p.doubleAttempts||0),0),hit=own.reduce((n,p)=>n+(p.doubleHits||0),0);return {avg:darts?3*points/darts:null,darts,finish:Math.max(0,...own.map(p=>p.checkout||p.checkoutScore||0)),high:Math.max(0,...visits.map(v=>v.score||0)),tons:visits.filter(v=>v.score>=100).length,maxes:visits.filter(v=>v.score===180).length,doubles:att?100*hit/att:null,wins:rows.filter(r=>r.winnerIndex===0).length,best:Math.min(Infinity,...rows.filter(r=>r.winnerIndex===0&&r.players?.[0]?.darts>0).map(r=>r.players[0].darts))};}
export function botLab63(plan,start,a,b,n,legs,rng=Math.random){start=Number(start);a=Number(a);b=Number(b);n=Number(n);legs=Number(legs);if(![170,301,501,701,1001].includes(start)||![a,b].every(v=>Number.isFinite(v)&&v>=20&&v<=110)||!Number.isInteger(n)||n<1||n>300||!Number.isInteger(legs)||legs<1||legs>9)throw Error('Kies geldige simulatie-instellingen.');const data=[{points:0,darts:0,legWins:0,matchWins:0,finish:0,maxes:0},{points:0,darts:0,legWins:0,matchWins:0,finish:0,maxes:0}];let total=0;for(let i=0;i<n;i++){let score=[0,0];while(score[0]<legs&&score[1]<legs){const plans=[a,b].map(avg=>plan(start,avg,'balanced','straight','double',rng));if(plans.some(p=>!p))throw Error('Geen geldig botplan.');const first=(i+score[0]+score[1])%2,turns=plans.map(p=>Math.ceil(p.length/3)),win=turns[0]===turns[1]?first:turns[0]<turns[1]?0:1;score[win]++;data[win].legWins++;total++;for(let j=0;j<2;j++){const played=j===win?plans[j]:plans[j].slice(0,Math.min(plans[j].length,3*Math.max(0,turns[win]-Number(win===first))));const val=h=>h==='Bull'?50:h==='25'?25:h==='Mis'?0:Number(h.slice(1))*({S:1,D:2,T:3}[h[0]]||0);data[j].points+=played.reduce((s,h)=>s+val(h),0);data[j].darts+=played.length;for(let k=0;k<played.length;k+=3)if(played.slice(k,k+3).reduce((s,h)=>s+val(h),0)===180)data[j].maxes++;if(j===win)data[j].finish=Math.max(data[j].finish,played.slice(3*Math.floor((played.length-1)/3)).reduce((s,h)=>s+val(h),0));}}data[score[0]>score[1]?0:1].matchWins++;}return {matches:n,legs:total,bots:data.map(x=>({...x,avg:x.darts?3*x.points/x.darts:null}))};}
export function tests63(){const out=[],t=(name,f)=>{try{out.push({name,pass:!!f()});}catch(e){out.push({name,pass:false,error:e.message});}};t('Six career destinations',()=>careerGroups63.length===6&&new Set(careerGroups63.flatMap(g=>g[3].map(p=>p[0]))).size===careerGroups63.flatMap(g=>g[3]).length);t('Player page keeps ranking selected',()=>careerGroup63('player60')[0]==='rankings');t('Inbox under smartphone',()=>careerGroup63('inbox60')[0]==='insights');t('No 9-darter menu link',()=>!gameFamilies63.some(x=>x[5].includes('perfect60')));t('All family IDs unique',()=>new Set(gameFamilies63.map(x=>x[0])).size===gameFamilies63.length);for(let n=1;n<=21;n++)t('First to '+n,()=>format63('first',n).win===n);for(let n=1;n<=41;n+=2)t('Best of '+n,()=>format63('best',n).win===(n+1)/2);t('Reject even best of',()=>{try{format63('best',4);return false;}catch{return true;}});t('Best of 5 legs / best of 7 sets',()=>{const f=normalizedRules63({format:'best',count:5,setFormat:'best',setCount:7});return f.legs===3&&f.sets===4;});t('Scenario initial legs legal',()=>scenarios63.every(s=>s.own<s.firstTo&&s.other<s.firstTo&&s.start>=2));t('Highlight aggregate',()=>{const r=highlights63([{players:[{points:501,darts:30,checkout:40,visits:[{score:180}]}],winnerIndex:0},{players:[{points:240,darts:18,visits:[{score:100}]}],winnerIndex:1}]);return r.avg===3*741/48&&r.maxes===1&&r.high===180&&r.finish===40&&r.best===30;});return out;}

// One local resume point and a compact result history per game and player profile.
export function miniSession(id,ctx,panel,area,read,restore,draw,start){
 const {element:E,button:B,storage='guest'}=ctx;
 const key=storage+'-mini86-'+id;
 const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(key+k))??f;}catch{return f;}};
 const put=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v));}catch{notice.textContent='Opslaan lukt niet. Houd dit scherm open.';}};
 const bar=E('div'),notice=E('small'),undo=B('↶ Vorige beurt',()=>{
   if(!stack.length)return;
   if(ended)put('-log',get('-log',[]).filter(x=>x.run!==run));
   ended=false;restore(stack.pop());draw();save();historyView();
 });
 let stack=[],run='',ended=false;
 const save=()=>{undo.disabled=!stack.length;put('',ended?null:{run,state:read(),stack:stack.slice(-16)});};
 const begin=()=>{panel.dataset.playing141='true';stack=[];run=Date.now().toString(36);ended=false;area.removeEventListener('click',capture,true);area.addEventListener('click',capture,true);save();};
 function capture(e){
   if(ended||!e.target.closest('button'))return;
   const before=JSON.stringify(read());
   area.addEventListener('click',()=>{
     if(ended||before!==JSON.stringify(read())){stack.push(JSON.parse(before));if(stack.length>80)stack.shift();save();}
   },{once:true});
 }
 function result(label,points=null){
   if(ended)return;
   ended=true;
   const log=[{run,label,points},...get('-log',[]).filter(x=>x.run!==run)].slice(0,30);
   put('-log',log);save();historyView();
   const best=Math.max(...log.map(x=>x.points).filter(Number.isFinite));
   if(Number.isFinite(best))area.append(E('p','Persoonlijk record · '+best));
   area.append(B('Nog een keer',()=>{start();},'primary'));
 }
 panel.classList.add('mini86');bar.className='miniBar86';undo.disabled=true;
 const saved=get('',null);
 const hist=E('details');hist.append(E('summary','Laatste vijf resultaten'));
 function historyView(){
 const log=get('-log',[]);
 hist.replaceChildren(E('summary','Laatste vijf resultaten'));
 for(const item of log.slice(0,5))hist.append(E('p',item.label));
 if(!log.length)hist.append(E('p','Nog geen resultaten.'));
 }
 historyView();bar.append(undo,hist,notice);panel.insertBefore(bar,area.nextSibling);
 if(saved?.state){
   const resume=B('Verder spelen',()=>{panel.dataset.playing141='true';run=saved.run;stack=saved.stack;restore(saved.state);area.addEventListener('click',capture,true);draw();save();resume.remove();},'primary');
   panel.insertBefore(resume,area);
   area.addEventListener('click',()=>resume.remove(),{once:true});
 }
 return {begin,result};
}

const events=[
 ['Scoring','Drie pijlen, vul je totale score in.',180],
 ['Shanghai','Op 7 · punten op 7. S7 + D7 + T7 geeft 42.',42],
 ['JDC-sprint','Eén pijl per dubbel op D10, D11 en D12. Hoeveel raak?',3],
 ['121','Finish 121 binnen negen pijlen.',9],
 ['Bull','Drie pijlen · groene bull 25, rode bull 50.',150],
 ['Dubbels','Drie pijlen op D16. Hoeveel raak?',3],
 ['Big Fish','Finish 170 binnen negen pijlen.',9],
 ['Around the Clock','Ga van 1 naar 2 naar 3 in drie pijlen. Hoeveel doelen gehaald?',3],
 ['Triples','Drie pijlen op T19. Hoeveel raak?',3],
 ['Finish onder druk','Gooi 40 uit in maximaal drie pijlen.',3]
];
export function decathlon(ctx){
 const {dialog,button:B,element:E,valid,possible}=ctx;
 const d=dialog('DartVibes Tienkamp','Tien korte onderdelen · maximaal 100 punten per onderdeel. Iedereen krijgt dezelfde opdrachten.');
 const a=E('section'),names=E('input');names.placeholder='Namen, gescheiden door komma’s';names.value='Speler 1';names.setAttribute('aria-label','Spelers');
 let game;
 const sum=p=>p.scores.reduce((a,b)=>a+b,0);
 function start(){
   const list=names.value.split(',').map(s=>s.trim().slice(0,24)).filter(Boolean);
   if(!list.length||list.length>8||new Set(list).size!==list.length){names.setCustomValidity('Kies 1 tot 8 verschillende namen.');names.reportValidity();return;}
   game={t:0,players:list.map(name=>({name,scores:[]}))};session.begin();draw();
 }
 function draw(){
   const {players,t}=game,n=Math.floor(t/players.length),p=players[t%players.length];
   names.value=players.map(q=>q.name).join(', ');
   a.replaceChildren();
   if(n===events.length){
     const ranking=players.slice().sort((x,y)=>sum(y)-sum(x));
     for(const q of ranking){
       const best=Math.max(...q.scores),weak=Math.min(...q.scores);
       a.append(E('h3',q.name+' · '+sum(q)+'/1000'),E('p',best===weak?'Alle onderdelen gelijk.':'Sterkste · '+events[q.scores.indexOf(best)][0]+' / Oefenen · '+events[q.scores.indexOf(weak)][0]));
       const list=E('details');list.append(E('summary','Punten per onderdeel'));
       q.scores.forEach((v,i)=>list.append(E('p',events[i][0]+' · '+v)));a.append(list);
     }
     session.result(ranking.map(q=>q.name+' '+sum(q)).join(' / '),sum(ranking[0]));return;
   }
   const [label,desc,max]=events[n];
   a.append(E('small','ONDERDEEL '+(n+1)+' / 10'),E('h3',label+' · '+p.name),E('p',desc),E('p',players.map(q=>q.name+' '+sum(q)).join('   /   ')));
   function add(points){p.scores.push(Math.round(points));game.t++;draw();}
   if([3,6,9].includes(n)){
     const target=[121,170,40][[3,6,9].indexOf(n)],min=target===40?1:3;
     for(let i=min;i<=max;i++)if(i>3||possible(target,i,'straight','double',true))a.append(B('Uit in '+i,()=>add(100-(i-min)*10)));
     a.append(B('Niet uit',()=>add(0)));
   }else if(n===0){
     const input=E('input');input.inputMode='numeric';input.placeholder='0–180';input.setAttribute('aria-label','Score');
     a.append(input,B('Score invullen',()=>{if(!/^\d{1,3}$/.test(input.value)||!valid.has(+input.value)){input.setCustomValidity('Ongeldige score');input.reportValidity();return;}add(+input.value/max*100);},'primary'));
   }else{
     const step=n===1?7:n===4?25:1;
     for(let i=0;i<=max;i+=step)a.append(B(String(i),()=>add(i/max*100)));
   }
 }
 a.append(ctx.roster12?ctx.roster12(names,8,','):names,B('Start tienkamp',start,'primary'));d.append(a,B('Sluiten',()=>d.close()));
 const session=miniSession('decathlon',ctx,d,a,()=>game,x=>game=x,draw,start);d.showModal();
}

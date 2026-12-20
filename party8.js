import {miniSession} from './mini86.js';
import {valid70,minFinish70} from './next70.js';
export const party=[
 ['mystery8','Mystery Checkout','Vijf verrassingsfinishes, drie pijlen per finish.'],
 ['king8','King of the Board','De winnaar blijft staan. Wie wint als eerste drie rondes?'],
 ['elimination8','Elimination 501','Na vijf beurten valt de hoogste restscore af. Bij gelijkstand volgt een beslissende beurt.'],
 ['random8','Randomiser','Vijf legs met wisselende startscores en finishregels.'],
 ['bingo8','Bingo Mix','Streep alle negen opdrachten af.'],
 ['shoot8','Penalty Shootout','Iedere ronde een andere dubbel. Bij gelijkspel krijgt ieder één extra pijl.'],
 ['lives8','Last Man Standing','Vijf levens per speler. Raak het doel met drie pijlen of verlies een leven.']
];
export function playParty(id,ctx){
 const {dialog,button,element}=ctx;
 const [,title,desc]=party.find(row=>row[0]===id);
 const panel=dialog(title,desc),area=element('section'),message=element('p');
 panel.append(area,message,button('Sluiten',()=>panel.close()));panel.showModal();
 const pick=element('input');pick.value='Speler 1, Speler 2, Speler 3';pick.setAttribute('aria-label','Spelers, gescheiden door komma’s');
 let players=[],turn=0,round=1,score=0,rule='',target=0,contenders=[];
 const choose=items=>items[Math.floor(Math.random()*items.length)];
 let tiles=[],checked=[],king='',streak=0,best=0;
 const read=()=>({players,turn,round,score,rule,target,tiles,checked,king,streak,best,names:pick.value,indices:contenders.map(p=>players.indexOf(p))});
 const restore=x=>{
   ({players,turn,round,score,rule,target,tiles,checked,king,streak,best}=x);pick.value=x.names;
   contenders=x.indices.map(i=>players[i]);
 };
 const session=miniSession(id,ctx,panel,area,read,restore,draw,()=>{setup();area.querySelector('button.primary').click();});
 const finish=text=>{area.replaceChildren(element('h3',text));session.result(text,id==='king8'?best:id==='mystery8'?score:null);};
 function setup(){
  area.replaceChildren();message.textContent='';turn=score=0;round=1;
  if(['king8','elimination8','lives8'].includes(id))area.append(element('p','2–8 spelers'),ctx.roster12?ctx.roster12(pick,8,','):pick);
  else pick.value='Speler 1, Speler 2';
  area.append(button('Start spel',()=>{
   const names=pick.value.split(',').map(n=>n.trim()).filter(Boolean);
   if(names.length<2||names.length>8||new Set(names).size!==names.length){message.textContent='Vul twee tot acht verschillende namen in.';return;}
   king='';streak=best=0;checked=[];
   const pool=['T20','60+','D16','Bull','T19','100+','D20','25','Finish 40','D8','T18','80+','D10','D12','T17','D18'];
   tiles=Array.from({length:9},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
   players=names.map(name=>({name,points:0,rest:501,lives:5,shots:[]}));contenders=players.slice();newRound();session.begin();
  },'primary'));
 }
 function newRound(){
  turn=0;
  if(id==='random8'){
   target=choose([101,170,201,301,501]);rule=choose(['Double out','Straight out']);players.forEach(p=>p.rest=target);
  }
  if(id==='lives8')target=choose(round<=2?['S20','S19','S18']:round<=5?['D16','D20','25']:['T19','T20','Bull']);
  if(id==='mystery8')target=choose(Array.from({length:110},(_,i)=>i+61).filter(n=>minFinish70(n)));
  draw();
 }
 function draw(){
  area.replaceChildren();message.textContent='';
  const p=contenders[turn];
  if(id==='bingo8'){
   const grid=element('div');grid.className='bingo86';
   for(const name of tiles){
    const done=checked.includes(name),b=button((done?'✓ ':'')+name,()=>{checked.push(name);if(++score===9)finish('Bingo!');else draw();});b.disabled=done;grid.append(b);
   }area.append(grid);return;
  }
  if(id==='mystery8'){
   area.append(element('h3','Ronde '+round+'/5 · '+target+' uit'));
   area.querySelector('h3').className='reveal86';
   for(const hit of [true,false])area.append(button(hit?'Uit':'Gemist',()=>{score+=Number(hit);if(round++===5)finish(score+' van 5 uit');else newRound();}));return;
  }
  area.append(element('p',players.map(q=>q.name+' · '+(id==='lives8'?q.lives:id==='elimination8'?q.rest:q.points)).join(' / ')));
  if(id==='elimination8'){
    const worst=Math.max(...contenders.map(q=>q.rest)),alert=element('p','Gevarenzone · '+contenders.filter(q=>q.rest===worst).map(q=>q.name).join(' / '));
    alert.className='danger86';area.append(alert);
  }
  if(id==='king8'){
   area.append(element('p',king?'♛ '+king+' · '+streak+' op rij · record '+best:'Wie pakt de kroon?'));
   area.append(element('h3','Wie wint de leg?'));
   for(const q of players.slice(0,2))area.append(button(q.name,()=>{streak=king===q.name?streak+1:1;king=q.name;best=Math.max(best,streak);if(++q.points===3)return finish(q.name+' wint! · reeks '+best);players.push(players.splice(players[0]===q?1:0,1)[0]);draw();}));return;
  }
  area.append(element('h3',p.name+' · ronde '+round));
  if(id==='shoot8'||id==='lives8'){
   if(id==='shoot8')for(const q of players)area.append(element('p',q.name+' '+q.shots.map(hit=>hit?'🟢':'🔴').join(' ')));
   area.append(element('p',id==='shoot8'?'Eén pijl op D'+[16,20,10,8,18,12,4,1][(round-1)%8]:'Drie pijlen op '+target));
   for(const hit of [true,false])area.append(button(hit?'Raak':'Mis',()=>{
    if(id==='shoot8'){p.points+=Number(hit);p.shots.push(hit);}else if(!hit)p.lives--;
    if(++turn<contenders.length)return draw();
    if(id==='shoot8'&&round>=5&&players[0].points!==players[1].points)return finish((players[0].points>players[1].points?players[0]:players[1]).name+' wint!');
    if(id==='lives8'){
     if(players.every(q=>q.lives===0))players.forEach(q=>q.lives=1);
     players=players.filter(q=>q.lives>0);contenders=players.slice();
     if(players.length===1)return finish(players[0].name+' wint!');
    }
    round++;newRound();
   }));return;
  }
  const input=element('input');input.inputMode='numeric';input.placeholder='0–180';input.setAttribute('aria-label','Beurtscore');
  area.append(element('p',p.rest+' over · '+(rule||'Double out')),input,button('Score bevestigen',()=>{
   const n=Number(input.value),rest=p.rest-n,doubled=rule!=='Straight out';
   if(!/^\d{1,3}$/.test(input.value)||!valid70.has(n)){message.textContent='Ongeldige score';return;}
   if(rest===0&&doubled&&(!minFinish70(n)||!confirm('Uitgegooid op een dubbel?'))){message.textContent='Controleer je finish. Gebruik Bust bij een mislukte finish.';return;}
   if(rest>=0&&!(doubled&&rest===1))p.rest=rest;
   if(p.rest===0){
    if(id==='elimination8'||++p.points===3)return finish(p.name+' wint!');
    round++;players.reverse();contenders=players.slice();newRound();return;
   }
   next();
  },'primary'),button('Bust',next));
 }
 function next(){
  if(++turn<contenders.length)return draw();
  turn=0;
  if(id==='random8')return draw();
  if(round%5===0){
   const worst=Math.max(...contenders.map(p=>p.rest));
   contenders=contenders.filter(p=>p.rest===worst);
   if(contenders.length>1){draw();message.textContent='Gelijkspel · beslissende beurt';return;}
   players=players.filter(p=>p!==contenders[0]);contenders=players.slice();
   if(players.length===1)return finish(players[0].name+' wint!');
  }
  round++;draw();
 }
 setup();
}

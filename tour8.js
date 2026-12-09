export function startPath(s,path){
 s.profile.path=path;
 s.profile.youth=path==='youth';
 const rank={superstar:16,underdog:128,comeback:90,instant:100}[path];
 if(rank){
  s.earnings[0]=s.field[rank-1].earnings[0]+1;
  s.cardUntil=s.season+(path==='comeback'?0:1);
 }
 s.tourSeed=Math.floor(Math.random()*4294967296);
}
function random(s,key){
 let hash=s.tourSeed??12345;
 for(const c of key)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 hash=Math.imul(hash^(hash>>>16),0x45d9f3b);
 return ((hash^(hash>>>16))>>>0)/4294967296;
}
export function form(s,p){
 const id=p.id+'-'+(p.retired51||0)+'-'+s.season;
 const event=id+'-'+s.active?.id;
 const duration=random(s,id+'duration');
 const count=p.tourForm?.event===event?p.tourForm.count:0;
 const span=random(s,event+'span')<.5?2:3;
 const key=duration<.5?event+'-'+count:duration<.8?event+'-run'+Math.floor(count/span):duration<.95?event:id+'-block'+Math.floor(s.completed.length/3);
 const roll=random(s,key+'level'),intensity=random(s,key+'strength');
 const delta=roll<.05?-12+Math.floor(intensity*5):roll<.22?-7+Math.floor(intensity*5):roll<.75?-2+Math.floor(intensity*5):roll<.91?3+Math.floor(intensity*5):roll<.98?8+Math.floor(intensity*5):13+Math.floor(intensity*6);
 return {delta,event,count,icon:delta>=13?'🚀':delta>=8?'🔥':delta>=3?'🟢':delta<=-8?'🥶':delta<=-3?'🔴':'⚪'};
}
export function remember(s,p,avg){
 const player=s.field.find(v=>v.id===p.id);
 const {event,count}=form(s,player);
 player.tourForm={event,count:count+1};
 player.recentAvg=[avg,...(player.recentAvg||[])].slice(0,5);
}
export function reserve(s,id,rank){
 const cutoff={masters:16,matchplay:32,grandprix:32,grand:32}[id];
 const place=rank-cutoff;
 if(!(place>=1&&place<=5))return null;
 const chance=[0,90,75,50,25,10][place];
 const roll=random(s,'reserve-'+s.season+id);
 return {place,chance,invited:roll*100<chance};
}
export function seasonSummary(s,rank){
 const rows=s.history.filter(r=>r.season===s.season);
 const titles=rows.filter(r=>r.result==='Kampioen').length;
 const summary={season:s.season,rank,titles,prize:rows.reduce((n,r)=>n+r.prize,0),shirt:{...s.profile.shirt}};
 const wins=new Map();
 for(const entry of s.extra51?.champions||[])if(entry.season===s.season)wins.set(entry.championName,(wins.get(entry.championName)||0)+1);
 summary.best=[...wins].sort((a,b)=>b[1]-a[1])[0]?.[0];
 return [summary,...(s.yearbook||[])].slice(0,50);
}

const cities={
 London:[-.13,51.5,'world'],Blackpool:[-3.05,53.8,'matchplay'],Wigan:[-2.6,53.55,'pc3','pc1'],
 Leicester:[-1.13,52.64,'grandprix','pc4'],Graz:[15.44,47.07,'euro3'],Hildesheim:[9.95,52.15,'pc5','qschool'],
 München:[11.58,48.14,'euro2'],Antwerpen:[4.4,51.22,'euro4'],Dortmund:[7.46,51.51,'eurofinal'],
 Frankfurt:[8.68,50.11,'worldcup'],Rotterdam:[4.48,51.92,'pl'],Wolverhampton:[-2.13,52.58,'grand'],
 Minehead:[-3.48,51.2,'ukopen','pcfinal'],Amsterdam:[4.9,52.37,'euro'],MiltonKeynes:[-.76,52.04,'masters','development','pc2'],
 Sydney:[151.2,-33.87,'exhibition'],Dubai:[55.27,25.2,'international']
};
export async function tourMap(s,events,box,node,button,go){
 const {default:land}=await import('./land8.js');
 const canvas=node('canvas'),out=node('div'),choices=node('div');
 canvas.width=1000;canvas.height=500;canvas.style.width='100%';
 canvas.setAttribute('aria-label','Toernooien op de wereldkaart. Kies een stad onder de kaart.');
 const ctx=canvas.getContext('2d');
 let europe=true,selected='London';
 function draw(){
  const scale=europe?30:1000/360;
  const point=(x,y)=>[500+(x-(europe?6:0))*scale,250-(y-(europe?51:0))*scale];
  ctx.fillStyle='#102236';ctx.fillRect(0,0,1000,500);ctx.fillStyle='#375b68';
  for(const ring of land){
   ctx.beginPath();for(const [x,y] of ring)ctx.lineTo(...point(x/10,y/10));ctx.fill();
  }
  choices.replaceChildren();out.replaceChildren();
  const pins=[];
  for(const [city,[x,y,...ids]] of Object.entries(cities)){
   const stops=events.filter(e=>ids.includes(e.id));if(!stops.length)continue;
   const played=s.history.filter(r=>stops.some(e=>e.name===r.event));
   const [px,py]=point(x,y);
   if(px<0||py<0||px>1000||py>500)continue;
   const result=played.some(r=>r.result==='Kampioen')?'🏆':played.some(r=>r.result==='Finalist')?'🥈':played.length?'●':'○';
   ctx.fillStyle=result==='🏆'?'#86efac':result==='🥈'?'#facc15':played.length?'#fb7185':'#fff';
   ctx.beginPath();ctx.arc(px,py,city===selected?11:6,0,Math.PI*2);ctx.fill();
   pins.push({city,px,py});
   choices.append(button(result+' '+city,()=>{selected=city;draw();},city===selected?'selected':''));
   if(city===selected){
    out.append(node('h3',city),...stops.map(e=>button(e.name,()=>go(e))));
    for(const r of played){
     const result=node('details');result.append(node('summary','S'+r.season+' · '+r.event+' · '+r.result+' · £'+r.prize));
     if(r.opponents)result.append(node('p','Beste gemiddelde '+r.bestAvg.toFixed(2)+' · hoogste finish '+r.highest),node('p',r.opponents.join(' · ')));
     out.append(result);
    }
   }
  }
  canvas.onclick=ev=>{
   const rect=canvas.getBoundingClientRect();
   const distance=p=>Math.hypot(p.px-ev.offsetX*1000/rect.width,p.py-ev.offsetY*500/rect.height);
   const pin=pins.sort((a,b)=>distance(a)-distance(b))[0];
   if(pin&&distance(pin)<36){selected=pin.city;draw();}
  };
 }
 box.append(button('Europa / wereld',()=>{europe=!europe;selected='London';draw();}),canvas,out,choices,node('small','Spelkalender · voorbeeldlocaties · kaartdata Natural Earth'));
 draw();
}

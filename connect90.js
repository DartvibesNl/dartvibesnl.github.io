// Only the public scoreboard travels to the paired display.
export function display90({dialog,button,element,read,host,code}){
 const d=dialog(host?'TV koppelen':'Live scorebord','Gebruik alleen een vertrouwd apparaat. De directe verbinding via PeerJS kan je IP-adres delen. Houd beide schermen open.');
 d.classList.add('live87','tv90');
 const status=element('p'),body=element('div'),id='dv-tv-'+code;
 let peer,channel,interval,deadline,stopped=false,previous='',busy=false;
 function stop(){
  stopped=true;clearInterval(interval);clearTimeout(deadline);
  channel?.close();peer?.destroy();peer=channel=null;
 }
 function fail(){
  if(stopped)return;stop();
  status.textContent='Verbinding verbroken. Controleer het netwerk en koppel opnieuw.';
  launch.textContent='Opnieuw koppelen';launch.hidden=false;busy=false;
 }
 function receive(s){
  if(!Array.isArray(s?.players)||s.players.length>2)return;
  const cards=element('main',undefined,'scores87');
  for(const p of s.players){
   if(!p||!Number.isInteger(p.rest))return;
   const col=element('article');
   col.append(element('h3',String(p.name).slice(0,40)),element('strong',String(p.rest)),element('h3',String(p.route).slice(0,22)),element('p',p.legs+' legs · '+p.sets+' sets'),element('p','Laatste beurt · '+String(p.last).slice(0,25)));
   const st=p.stats,fmt=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=180?v.toFixed(1):'—';
   if(st)col.append(element('p','AVG '+fmt(st.avg)+' · First 9 '+fmt(st.firstNine)+' · Dubbels '+fmt(st.doubles)+(Number.isFinite(st.doubles)?'%':'')));
   cards.append(col);
  }
  status.textContent=s.done?'Eindstand':'Leg '+s.leg+' · '+String(s.turn).slice(0,40);
  body.replaceChildren(cards);
 }
 function wire(c){
  if(channel){c.on('open',()=>c.close());return;}
  channel=c;
  c.on('open',()=>{
   clearTimeout(deadline);
   if(!host){status.textContent='Gekoppeld';return;}
   previous='';d.querySelector('.continue90').hidden=false;status.textContent='Gekoppeld';body.replaceChildren();
   function push(){
    const snapshot=read();if(!snapshot){stop();return;}
    const key=JSON.stringify(snapshot);
    if(key!==previous&&c.open){c.send(snapshot);previous=key;}
   }
   push();interval=setInterval(push,350);
  });
  if(!host)c.on('data',receive);
  c.on('error',fail);c.on('close',fail);
 }
 async function start(){
  if(busy)return;busy=true;stopped=false;launch.hidden=true;status.textContent='Verbinden…';
  try{
   if(!window.Peer)await import('./peer87.js');
   if(stopped)return;
   peer=new window.Peer(host?id:'dv-screen-'+crypto.randomUUID(),{debug:0});
   peer.on('error',fail);
   peer.on('connection',c=>{if(host)wire(c);else c.close();});
   peer.on('open',async()=>{
    if(!host){wire(peer.connect(id,{reliable:true}));return;}
    clearTimeout(deadline);status.textContent='Scan op je tweede apparaat en druk daar op Koppelen.';
    const url=new URL(location.pathname,location.origin);url.hash='tv='+code;
    const field=element('input');field.readOnly=true;field.value=url.href;
    body.replaceChildren(field,button('Link kopiëren',async()=>{try{await navigator.clipboard.writeText(url.href);}catch{field.select();}}));
    try{const {qrcode}=await import('./qr87.js');const qr=qrcode(0,'M');qr.addData(url.href);qr.make();const img=new Image();img.alt='TV koppelen';img.src=qr.createDataURL(6,24);if(!channel)body.prepend(img);}catch{}
   });
   deadline=setTimeout(fail,20000);
  }catch{fail();}
 }
 const launch=button(host?'Privélink maken':'Koppelen',start,'primary');
 d.append(status,body,launch);
 if(!host)d.append(button('Volledig scherm',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{status.textContent='Gebruik volledig scherm in je browser.';}}));
 d.append(button('Sluiten',()=>d.close()));d.addEventListener('close',()=>{if(d.returnValue!=='keep')stop();});d.showModal();
 return stop;
}

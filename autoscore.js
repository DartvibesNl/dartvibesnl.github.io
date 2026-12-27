import {calibrateBoard,createVision,projectPoint,segmentAt} from './src/analysis/vision.js';
import {cameraZoomLevels,requestedZoom,nativeZoomTarget,displayZoom,zoomChanged,cameraFrameSize,cameraGeometryChanged,cameraFailureMessage} from './src/analysis/camera-zoom151.js';
const sectors = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export function readHit(point, bull, top) {
  const x = point.x-bull.x, y = point.y-bull.y;
  const r = 170*Math.hypot(x,y)/Math.hypot(top.x-bull.x,top.y-bull.y);
  const a = Math.atan2(y,x)-Math.atan2(top.y-bull.y,top.x-bull.x);
  const n = sectors[(Math.round(a*10/Math.PI)+40)%20];
  const ring = r > 170 ? 'Mis' : r < 6.35 ? 'Bull' : r < 15.9 ? '25' : r >= 162 ? 'D' : r >= 99 && r <= 107 ? 'T' : 'S';
  const value = ring==='Mis'?0:ring==='Bull'?50:ring==='25'?25:n*(ring==='T'?3:ring==='D'?2:1);
  const wire = [6.35,15.9,99,107,162,170].some(k=>Math.abs(k-r)<2) ||
    (r>16 && r*Math.sin((0.5-Math.abs(a*10/Math.PI-Math.round(a*10/Math.PI)))*Math.PI/10)<2);
  return {label: ['S','D','T'].includes(ring)?ring+n:ring,value,wire};
}

export function installCamera({input,activeKey,speak,canBook,onCapture,onInvalidate,sessionKey}){
 const panel=document.createElement('details');panel.className='autoScore camera133';
 panel.innerHTML='<summary>AutoScore · Achtercamera</summary><div class="cameraControls"><button type="button" data-act="start">Camera starten</button><button type="button" data-act="stop">Stop</button><button type="button" data-act="close">Stop & sluiten</button><span data-rear>Achtercamera</span><label>Punt wijst in beeld <select data-dir><option value="down">omlaag</option><option value="up">omhoog</option><option value="left">links</option><option value="right">rechts</option></select></label></div><div class="cameraControls"><label>Beeldzoom <select data-zoom><option value="1">1×</option><option value="1.5">1,5×</option><option value="2">2×</option><option value="2.5">2,5×</option><option value="3">3×</option></select></label><output data-zoom-status aria-live="polite"></output><output data-quality>Camera uit</output></div><div class="cameraViewport"><canvas hidden aria-label="Camerabeeld: markeer de kalibratiepunten of het dartpunt"></canvas></div><p role="status">Zet de camera stil en recht voor het bord. Beelden blijven op je apparaat.</p><div class="cameraControls"><button type="button" data-act="calibrate">Opnieuw kalibreren</button><button type="button" data-act="base">Leeg bord vastleggen</button><button type="button" data-act="detect">Detecteer pijl</button><button type="button" data-act="point">Punt aanwijzen</button></div><div class="cameraControls"><label>Handmatige pijl <select data-manual></select></label><button type="button" data-act="add">Pijl toevoegen</button><button type="button" data-act="miss">Mis / bounce-out</button><button type="button" data-act="undo">Laatste pijl verwijderen</button></div><div class="hitList" aria-live="polite"></div><div class="cameraControls"><button type="button" data-act="apply">Score overnemen</button><button type="button" data-act="photo" hidden>Bewaar bordfoto</button></div><p class="cameraNote133">Controleer de segmenten en boek zelf. Gecorrigeerde of onzekere posities tellen niet mee voor de heatmap.</p>';
 input.closest('.voiceEntry29').after(panel);
 const dock=document.createElement('div');dock.className='cameraDock133';dock.hidden=true;
 const reopen=document.createElement('button'),off=document.createElement('button');
 reopen.type=off.type='button';reopen.textContent='Camera actief';off.textContent='Stop camera';
 dock.append(reopen,off);panel.after(dock);
 reopen.onclick=()=>{panel.open=true;};off.onclick=()=>stop(applied&&confirmed);
 const rear=panel.querySelector('[data-rear]'),zoom=panel.querySelector('[data-zoom]'),zoomStatus=panel.querySelector('[data-zoom-status]'),quality=panel.querySelector('[data-quality]');
 let zoomQueue=Promise.resolve(),zoomTicket=0,zooming=false;
 const zoomChoices=document.createElement('div');zoomChoices.className='cameraZoom151';zoomChoices.setAttribute('role','group');zoomChoices.setAttribute('aria-label','Snel inzoomen');
 for(const z of cameraZoomLevels.filter(Number.isInteger)){const b=document.createElement('button');b.type='button';b.textContent=String(z).replace('.',',')+'×';b.dataset.zoomValue=String(z);b.setAttribute('aria-label','Zoom '+b.textContent);b.onclick=()=>{zoom.value=String(z);void applyZoom();};zoomChoices.append(b);}
 zoom.closest('.cameraControls').append(zoomChoices);
 function previewZoom(z){
  view.style.setProperty('--camera-zoom',z);view.classList.toggle('zoomed133',z>1.001);
  // Center the visible board; the original detection image is never cropped.
  const ticket=zoomTicket;requestAnimationFrame(()=>{
   if(ticket!==zoomTicket||view.hidden)return;
   const bull=calibration?.bull??points[0],x=bull?bull.x/view.width:.5,y=bull?bull.y/view.height:.5;
   viewport.scrollLeft=Math.max(0,view.offsetWidth*x-viewport.clientWidth/2);
   viewport.scrollTop=Math.max(0,view.offsetHeight*y-viewport.clientHeight/2);
  });
 }
 function applyZoom(){
  const requested=requestedZoom(zoom.value),track=stream?.getVideoTracks()[0],ticket=++zoomTicket,token=epoch;
  zoomChoices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.zoomValue)===requested)));
  if(!track){previewZoom(requested);zoomStatus.textContent=requested+'× bij starten';return Promise.resolve();}
  let caps;try{caps=track.getCapabilities?.()?.zoom;}catch{}
  const target=nativeZoomTarget(requested,caps);
  const native=target!==null&&typeof track.applyConstraints==='function';
  // Pure display zoom is instant when no camera constraint operation is pending.
  if(!native&&!zooming){previewZoom(displayZoom(requested,actualZoom));zoomStatus.textContent=requested+'× beeldzoom';return Promise.resolve();}
  // Give immediate visual feedback, but do not use frames or stale calibration until the camera settles.
  previewZoom(displayZoom(requested,actualZoom));zooming=true;zoomStatus.textContent=requested+'× instellen…';render();
  zoomQueue=zoomQueue.catch(()=>{}).then(async()=>{
   if(token!==epoch||ticket!==zoomTicket)return;
   const before=track.getSettings?.().zoom??actualZoom;
   try{if(native&&zoomChanged(before,target))await track.applyConstraints({advanced:[{zoom:target}]});}catch{}
   if(token!==epoch||ticket!==zoomTicket)return;
   const actual=track.getSettings?.().zoom??before;
   if(zoomChanged(before,actual)||zoomChanged(actualZoom,actual)){actualZoom=actual;if(calibration||points.length){resetCalibration();say('Camerazoom gewijzigd. Kalibreer opnieuw; controleer een eventueel ingevoerde score.');}else prev=null;}
   const digital=displayZoom(requested,actual);previewZoom(digital);
   zoomStatus.textContent=actual>requested+.05?actual+'× camera (lager niet beschikbaar)':!native&&actual===1?requested+'× beeldzoom':digital>1.01?requested+'× (camera '+actual+'× + beeldzoom)':actual+'× camera';
  }).catch(()=>{if(token===epoch&&ticket===zoomTicket){resetCalibration();zoomStatus.textContent='Zoom niet bevestigd';say('Camerazoom kon niet worden gecontroleerd. Kalibreer opnieuw of gebruik handmatige invoer.');}}).finally(()=>{if(token===epoch&&ticket===zoomTicket){zooming=false;render();}});
  return zoomQueue;
 }
 zoom.onchange=()=>{void applyZoom();};
 let actualZoom=1;
 if(typeof onCapture==='function'){
  const button=document.createElement('button');button.type='button';button.dataset.act='capture13';button.textContent='Bevestig camera-waarnemingen';panel.querySelector('[data-act=apply]').before(button);
 }
 // Split the controls into the approved setup/live/diagnostics navigation.
 const groups=[...panel.querySelectorAll('.cameraControls')],tabBar=document.createElement('nav');
 tabBar.className='cameraTabs133';tabBar.setAttribute('aria-label','Camera');
 const setup=document.createElement('div'),live=document.createElement('div'),diag=document.createElement('div'),workspace=document.createElement('div');
 const menu={setup,live,diag};let cameraTab='setup';
 workspace.className='cameraWorkspace133';setup.className='cameraPane133';live.className='cameraPane133';diag.className='cameraPane133';
 const viewport=panel.querySelector('.cameraViewport'),status=panel.querySelector('[role=status]'),hitList=panel.querySelector('.hitList');
 const configure=document.createElement('div');configure.className='cameraControls';
 configure.append(rear,panel.querySelector('[data-dir]').closest('label'),getMenu('calibrate'),getMenu('base'));
 const calibrationBox=document.createElement('section');calibrationBox.className='cameraCalibration151';
 const calibrationLabel=document.createElement('strong');calibrationLabel.dataset.calibrationStep='';const meter=document.createElement('progress');meter.max=5;meter.value=0;meter.setAttribute('aria-label','Kalibratiepunten');
 const calibrationUndo=document.createElement('button');calibrationUndo.type='button';calibrationUndo.textContent='Vorig kalibratiepunt';calibrationUndo.dataset.act='calibrationUndo';
 calibrationBox.append(calibrationLabel,meter,calibrationUndo);setup.append(calibrationBox,configure);
 const liveActions=document.createElement('div');liveActions.className='cameraControls';
 liveActions.append(getMenu('detect'),getMenu('point'));
 live.append(hitList,liveActions,groups[3],groups[4]);
 diag.append(document.createTextNode(' De beeldkwaliteit is een indicatie; controleer het bord en de punt bij twijfel.'));
 const diagInfo=document.createElement('output');diagInfo.setAttribute('aria-live','polite');const steadyInfo=document.createElement('p');steadyInfo.dataset.stability='';diag.prepend(diagInfo,steadyInfo);
 const selectTab=(name)=>{
  cameraTab=name;for(const [id,pane] of Object.entries(menu))pane.hidden=id!==name;
  tabBar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cameraTab===name)));
  workspace.dataset.cameraTab=name;diagInfo.textContent=quality.textContent;
 };
 function getMenu(act){return panel.querySelector('[data-act='+act+']');}
 for(const [id,label] of [['setup','Instellen'],['live','Live scoren'],['diag','Diagnostiek']]){
  const b=document.createElement('button');b.type='button';b.dataset.cameraTab=id;b.textContent=label;b.onclick=()=>selectTab(id);tabBar.append(b);
 }
 groups[0].after(tabBar);groups[1].after(status,workspace);workspace.append(viewport,setup,live,diag);
 groups[2].remove();selectTab('setup');
 const view=panel.querySelector('canvas'),screen=view.getContext('2d'),camera=document.createElement('video');camera.muted=true;camera.playsInline=true;
 const sample=document.createElement('canvas'),ctx=sample.getContext('2d',{willReadFrequently:true});
 const get=act=>panel.querySelector('[data-act='+act+']'),say=s=>panel.querySelector('[role=status]').textContent=s;
 const labels=['Mis','25','Bull',...['S','D','T'].flatMap(r=>sectors.map(n=>r+n))],manual=panel.querySelector('[data-manual]');
 labels.forEach(label=>manual.add(new Option(label,label)));manual.value='S20';
 const value=label=>label==='Mis'?0:label==='25'?25:label==='Bull'?50:Number(label.slice(1))*(label[0]==='T'?3:label[0]==='D'?2:1);
 const prompts=['Tik op het midden van de bull.','Tik op de buitenrand van D20 (boven).','Tik op de buitenrand van D6 (rechts).','Tik op de buitenrand van D3 (onder).','Tik op de buitenrand van D11 (links).'];
 let sourceGeometry=null,lastFrameAt=0,frameInterrupted=false;
 let opening=false,stream=null,timer,epoch=0,points=[],calibration=null,vision=null,empty=null,base=null,prev=null,stable=0,shots=[],key=null,removed=false,pointMode=false,review=null,confirmed=false,internalInput=false,applied=false,session=null,diagnosticTick=0;
 panel.querySelector('[data-dir]').onchange=()=>{
  if(shots.length){resetCalibration();say('Richting gewijzigd. Kalibreer opnieuw en vul de huidige beurt handmatig in.');}
 };
 const total=()=>shots.reduce((s,h)=>s+h.value,0),sameTurn=()=>Boolean(key)&&key===activeKey();
 const canAdd=()=>!zooming&&!frameInterrupted&&Boolean(base)&&sameTurn()&&!removed&&!applied&&shots.length<3&&!(input.readOnly&&confirmed);
 function invalidate(){confirmed=false;onInvalidate?.();}
 function setInput(){
  if(!sameTurn())return;
  internalInput=true;try{input.value=String(total());input.dispatchEvent(new Event('input',{bubbles:true}));}finally{internalInput=false;}
 }
 input.addEventListener('input',()=>{if(!internalInput)invalidate();});
 function render(write=false){
  const row=panel.querySelector('.hitList');row.replaceChildren();
  meter.value=calibration?5:points.length;calibrationLabel.textContent=!stream?(opening?'Camera wordt gestart…':'Start de achtercamera'):zooming?'Zoom wijzigen…':calibration?(base?'5/5 · Klaar voor herkenning':'5/5 · Leg het lege bord vast'):'Kalibratie '+points.length+'/5 · '+prompts[points.length];
  calibrationUndo.disabled=!stream||zooming||!!calibration||!points.length;
  get('start').disabled=opening||!!stream;
  zoomChoices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.zoomValue)===requestedZoom(zoom.value))));
  shots.forEach((h,i)=>{
    const item=document.createElement('label'),select=document.createElement('select');item.className='cameraHit133';
    const name=document.createElement('small');name.textContent='Pijl '+(i+1)+(h.corrected?' · handmatig':h.wire?' · controle':' · '+(h.confidence||'camera'));
    select.setAttribute('aria-label','Corrigeer pijl '+(i+1));labels.forEach(l=>select.add(new Option(l,l)));select.value=h.label;select.disabled=zooming||!sameTurn()||input.readOnly&&confirmed;
    select.onchange=()=>{if(!sameTurn())return;applied=false;invalidate();const l=select.value;Object.assign(h,{label:l,value:value(l),wire:false,corrected:true});render(true);};
    item.append(name,select);if(h.wire){const b=document.createElement('button');b.type='button';b.textContent='Bevestig dit vak';b.disabled=zooming||!sameTurn()||input.readOnly&&confirmed;b.onclick=()=>{if(!sameTurn())return;invalidate();applied=false;h.wire=false;h.corrected=true;render(true);};item.append(b);}row.append(item);
  });
  const result=document.createElement('strong');result.textContent=shots.length+' / 3 · '+total()+' punten';row.append(result);
  for(const a of ['detect','point','add','miss'])get(a).disabled=!canAdd();
  get('undo').disabled=zooming||!sameTurn()||!shots.length||removed||input.readOnly&&confirmed;
  get('base').disabled=zooming||!calibration||!prev;get('calibrate').disabled=zooming||!stream;
  get('apply').disabled=zooming||!sameTurn()||!shots.length;get('photo').hidden=!shots.length||!stream;
  const capture=get('capture13');if(capture)capture.disabled=zooming||!sameTurn()||!shots.length||confirmed||shots.every(h=>h.corrected||h.wire||!h.point);
  if(write&&input.readOnly)setInput();
  dock.hidden=!stream||panel.open;reopen.textContent='Camera actief · '+shots.length+'/3 · '+total();
 }
 function stop(preserve=false){
  if(!preserve)invalidate();epoch++;zoomTicket++;zoomQueue=Promise.resolve();sourceGeometry=null;lastFrameAt=0;frameInterrupted=false;opening=false;zooming=false;actualZoom=1;zoomStatus.textContent=requestedZoom(zoom.value)+'× bij starten';clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;camera.srcObject=null;
  dock.hidden=true;steadyInfo.textContent='';quality.textContent='Camera uit';selectTab('setup');session=null;applied=false;view.hidden=true;calibration=vision=empty=base=prev=null;points=[];shots=[];key=null;stable=0;removed=pointMode=false;review=null;render();say('Camera uit.');
 }
 function resetCalibration(){
  selectTab('setup');applied=false;invalidate();points=[];calibration=vision=empty=base=null;prev=null;shots=[];key=null;removed=pointMode=false;review=null;stable=0;if(input.readOnly)input.value='';render();say(prompts[0]);
 }
 function add(h,frame){
  if(!canAdd())return;
  invalidate();shots.push(h);base=frame||prev||base;review=null;pointMode=false;render(true);if(shots.length===3)speak?.(total());
 }
 function detect(frame,showNone=false){
  if(!base||!vision||!frame||!activeKey())return;
  const clean=vision.compare(frame,empty);
  if(!clean.exposure&&vision.alignment(empty,frame).moved){
   resetCalibration();say('Bord of camera mogelijk verschoven. Kalibreer opnieuw. '+prompts[0]);return;
  }
  if(!sameTurn()){
   if(clean.quiet){invalidate();key=activeKey();shots=[];base=frame;removed=pointMode=false;applied=false;review=null;render(input.readOnly);say('Bord leeg. Klaar voor jouw volgende beurt.');}
   else say('Wacht op een leeg bord voor de volgende beurt.');
   return;
  }
  if(shots.some(h=>h.point)&&!vision.compare(base,empty).quiet&&clean.quiet&&!removed){
   removed=true;base=frame;render();say('Pijlen verwijderd. Controleer en neem de score over.');return;
  }
  if(!canAdd()||pointMode)return;
  const r=vision.detect(base,frame,panel.querySelector('[data-dir]').value,empty);
  if(r.status==='removed'){removed=true;base=frame;render();say(r.reason+' Controleer de beurt.');return;}
  if(r.status==='none'){if(showNone)say('Geen nieuwe pijl gevonden.');return;}
  if(r.status==='uncertain'){review=r;say(r.reason);return;}
  if(r.status==='review'){
   // An uncertain point is a suggestion, not a confirmed observation.
   add({...r,wire:true},frame);say('Pijl '+shots.length+' · '+r.label+'? '+r.reason);return;
  }
  add({...r,wire:false},frame);say('Pijl '+shots.length+' · '+r.label+' · controleer het totaal.');
 }
 function overlay(){
  screen.drawImage(sample,0,0);
  screen.font='bold 14px sans-serif';screen.lineWidth=2;
  for(const [i,p] of points.entries()){screen.strokeStyle='#e7c56e';screen.beginPath();screen.arc(p.x,p.y,5,0,Math.PI*2);screen.stroke();screen.fillStyle='white';screen.fillText(String(i+1),p.x+8,p.y);}
  for(const [i,h] of shots.entries())if(h.point){
    screen.strokeStyle=h.wire||h.corrected?'#ffb14d':'#b8f34e';screen.beginPath();screen.arc(h.point.x,h.point.y,7,0,2*Math.PI);screen.stroke();screen.fillStyle='white';screen.fillText(String(i+1)+' '+h.label,h.point.x+9,h.point.y);
  }
  if(review?.point){screen.strokeStyle='#ffb14d';screen.beginPath();screen.arc(review.point.x,review.point.y,9,0,2*Math.PI);screen.stroke();}
 }
 function tick(){
  if(!stream)return;
  if(document.hidden||(sessionKey?(!session||sessionKey()!==session):!panel.getClientRects().length)){stop();return;}
  if(zooming){lastFrameAt=performance.now();return;}
  if(camera.readyState<2||camera.videoWidth<1||camera.videoHeight<1){
   if(!frameInterrupted&&performance.now()-lastFrameAt>4000){frameInterrupted=true;resetCalibration();quality.textContent='Geen actief beeld';say('Camerabeeld onderbroken. Wacht op herstel of vul de beurt handmatig in.');}
   return;
  }
  const width=camera.videoWidth,height=camera.videoHeight;
  const geometryChanged=cameraGeometryChanged(sourceGeometry,width,height);
  if(geometryChanged||frameInterrupted){
   const size=cameraFrameSize(width,height);
   if(!size){stop();say('Cameraresolutie te laag.');return;}
   if(sourceGeometry&&Math.abs(width/height-sourceGeometry.width/sourceGeometry.height)>.02){stop();say('Beeldrichting gewijzigd. Start opnieuw en kalibreer.');return;}
   sourceGeometry={width,height};frameInterrupted=false;sample.width=view.width=size.width;sample.height=view.height=size.height;
   resetCalibration();say('Camerabeeld gewijzigd of hersteld. Kalibreer opnieuw. '+prompts[0]);
  }
  lastFrameAt=performance.now();
  // Do not stretch, crop, mirror or zoom the calibration image.
  ctx.drawImage(camera,0,0,sample.width,sample.height);
  const frame=ctx.getImageData(0,0,sample.width,sample.height).data;
  if(vision&&++diagnosticTick%6===0){
   const q=vision.quality(frame);
   quality.textContent=view.width+'×'+view.height+' · '+(q.brightness<45?'Te donker':q.glare>.4?'Veel glare':q.detail<2?'Weinig detail':'Beeld OK')+' · helderheid '+q.brightness+'/255';diagInfo.textContent=quality.textContent;
  }
  if(vision&&prev){
   const q=vision.compare(prev,frame);stable=q.quiet?Math.min(stable+1,60):0;
   steadyInfo.textContent=q.exposure?'Belichting verandert · wacht':stable>=3?'Beeld stabiel · controle mogelijk':'Beweging · wacht tot het beeld stil is';
   // Retry one uncertain reading on the same steady frame sequence, never a confirmed dart.
   if(base&&(stable===3||stable===6&&review&&sameTurn()||stable>3&&activeKey()!==key&&activeKey()))detect(frame);
  }
  prev=frame;if(panel.open)overlay();
  if(calibration&&!base)get('base').disabled=false;
 }
 view.onclick=e=>{
  const r=view.getBoundingClientRect(),p={x:(e.clientX-r.left)*view.width/r.width,y:(e.clientY-r.top)*view.height/r.height};
  if(!stream||zooming||frameInterrupted)return;
  if(!calibration){points.push(p);if(points.length<5){render();say(prompts[points.length]);return;}
   try{calibration=calibrateBoard(points,view.width,view.height);vision=createVision(calibration);render();say('Kalibratie klaar. Verwijder de pijlen en leg het lege bord vast.');}
   catch(err){points=[];calibration=vision=null;render();say(err.message+' '+prompts[0]);}return;
  }
  if(pointMode&&canAdd()){
   const boardPoint=projectPoint(p,calibration),h=segmentAt(boardPoint);
   if(!h)return;add({...h,point:p,corrected:true,wire:false},prev);say('Handmatig punt toegevoegd. Geen heatmap-positie.');return;
  }
  const i=shots.findIndex(h=>h.point&&Math.hypot(h.point.x-p.x,h.point.y-p.y)<15);if(i>=0)panel.querySelectorAll('.hitList select')[i]?.focus();
 };
 panel.onclick=async e=>{
  const act=e.target.closest('button')?.dataset.act;if(!act)return;
  if(act==='stop'){stop(applied&&confirmed);return;}
  if(act==='close'){panel.open=false;stop();return;}
  if(act==='start'){
   stop();const token=epoch;session=sessionKey?.()??null;
   if(sessionKey&&!session){say('Start eerst een geldige wedstrijd of opname.');return;}
   opening=true;render();say('Achtercamera wordt gestart…');
   try{
    if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera vereist HTTPS en een ondersteunde browser.');
    if(navigator.mediaDevices.getSupportedConstraints&&!navigator.mediaDevices.getSupportedConstraints().facingMode)throw Error('Deze browser kan de achtercamera niet selecteren.');
    const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{exact:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
    if(epoch!==token||!panel.open||document.hidden||(sessionKey&&sessionKey()!==session)){media.getTracks().forEach(t=>t.stop());if(epoch===token)stop();return;}
    const facing=media.getVideoTracks()[0]?.getSettings?.().facingMode;if(facing&&facing!=='environment'){media.getTracks().forEach(t=>t.stop());throw Error('Alleen de achtercamera is toegestaan.');}
    opening=false;stream=media;camera.srcObject=media;await camera.play();if(epoch!==token)return;
    const size=cameraFrameSize(camera.videoWidth,camera.videoHeight);
    if(!size)throw Error('Cameraresolutie te laag.');
    sourceGeometry={width:camera.videoWidth,height:camera.videoHeight};lastFrameAt=performance.now();sample.width=view.width=size.width;sample.height=view.height=size.height;
    media.getVideoTracks().forEach(t=>t.addEventListener('ended',()=>{if(epoch===token){stop();say('Camera-verbinding verbroken.');}}));
    actualZoom=stream.getVideoTracks()[0]?.getSettings?.().zoom??1;view.hidden=false;await applyZoom();if(epoch!==token)return;timer=setInterval(tick,150);render();say(prompts[0]);
   }catch(err){if(epoch===token){stop();say('Achtercamera niet beschikbaar. '+cameraFailureMessage(err));}}return;
  }
  if(zooming)return;
  if(act==='calibrationUndo'&&stream&&!calibration&&points.length){points.pop();render();say(prompts[points.length]);return;}
  if(act==='calibrate'&&stream){resetCalibration();return;}
  if(act==='base'&&calibration&&prev){
   if(input.readOnly&&confirmed){say('Start een nieuwe camera-opname via de knop onder deze sectie.');return;}
   if(!activeKey()){say('Start eerst je eigen beurt.');return;}
   if(stable<2){say('Wacht tot de camera en het lege bord stil zijn.');return;}
   invalidate();empty=base=prev;key=activeKey();shots=[];applied=false;removed=pointMode=false;review=null;selectTab('live');render();say('Leeg bord vastgelegd. Gooi één pijl per herkenning.');return;
  }
  if(act==='detect'&&canAdd()){if(stable<2){say('Wacht tot het beeld stil is.');return;}detect(prev,true);return;}
  if(act==='point'&&canAdd()){pointMode=!pointMode;say(pointMode?'Tik op het daadwerkelijke inslagpunt.':'Automatische detectie hervat.');return;}
  if((act==='miss'||act==='add')&&canAdd()){
   const label=act==='miss'?'Mis':manual.value;add({label,value:value(label),corrected:true,wire:false},prev);say('Handmatige pijl toegevoegd.');return;
  }
  if(act==='undo'&&sameTurn()&&shots.length&&!removed){
   applied=false;invalidate();shots.pop();base=prev;review=null;render(true);say('Pijl verwijderd uit de score. Voeg zo nodig het juiste vak handmatig toe.');return;
  }
  if(act==='capture13'&&sameTurn()&&shots.length&&onCapture){
   try{const msg=onCapture({hits:shots.map(h=>({...h})),bull:calibration.bull,top:calibration.rim[0],calibration,key});confirmed=true;render();say(msg||'Waarnemingen bevestigd.');}catch(err){say(err.message||'Opslaan mislukt.');}return;
  }
  if(act==='photo'&&shots.length&&stream){
   const shot=document.createElement('canvas');shot.width=view.width;shot.height=view.height;const c=shot.getContext('2d');c.drawImage(view,0,0);const a=document.createElement('a');a.href=shot.toDataURL();a.download='DartVibesNL-beurt.png';a.click();return;
  }
  if(act==='apply'&&sameTurn()&&shots.length){
   // No automatic booking. An uncertain or incomplete suggestion can never silently advance a match.
   if(shots.some(h=>h.wire)){say('Corrigeer eerst de onzekere segmenten.');return;}
   if(canBook&&!canBook(total(),shots.length)&&!input.readOnly){say('Nog geen volledige beurt of geldige finish.');return;}
   setInput();speak?.(total());
   if(!input.readOnly){applied=true;panel.open=false;render();say('Score overgenomen. Boek zelf; camera blijft actief.');}
   else say('Score voorgesteld. Bevestig betrouwbare camera-waarnemingen om ze op te slaan.');
  }
 };
 panel.ontoggle=()=>{if(!panel.open&&(opening||!sessionKey&&stream)){stop();return;}render();};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(stream||opening))stop();});
 window.addEventListener('pagehide',()=>stop());
 render();
 return panel;
}

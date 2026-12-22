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
export function installCamera({input, activeKey, submit, speak, canBook, onCapture, onInvalidate}) {
  const panel=document.createElement('details');
  panel.className='autoScore';
  panel.innerHTML='<summary>📷 AutoScore BETA</summary><div class="cameraControls"><button data-act="start">Camera starten</button><button data-act="stop">Stop</button><label>Punt wijst in beeld <select><option value="down">omlaag</option><option value="up">omhoog</option><option value="left">links</option><option value="right">rechts</option></select></label></div><canvas width="360" height="270" hidden></canvas><p role="status">Zet de camera stil en recht voor het bord.</p><div class="cameraControls"><button data-act="base">Leeg bord vastleggen</button><button data-act="detect">Detecteer pijl</button><button data-act="miss">Mis / bounce-out</button></div><div class="hitList"></div><label><input type="checkbox"> Score invullen bij het pakken van de pijlen</label><button data-act="apply">Score overnemen</button><button data-act="photo" hidden>Bewaar bordfoto</button>';
  input.closest('.voiceEntry29').after(panel);
  if(typeof onCapture==='function'){
    const button=document.createElement('button');button.type='button';button.dataset.act='capture13';button.textContent='Bevestig camera-waarnemingen';panel.append(button);
  }
  const view=panel.querySelector('canvas'), screen=view.getContext('2d'), camera=document.createElement('video');
  camera.muted=true;camera.playsInline=true;
  const sample=document.createElement('canvas'), ctx=sample.getContext('2d',{willReadFrequently:true});
  const say=s=>panel.querySelector('[role=status]').textContent=s;
  let stream, timer, epoch=0, bull, top, empty, base, prev, stable=0, hits=[],zoom, key, pending, removed=false;
  const photo=panel.querySelector('[data-act=photo]');
  const total=()=>hits.reduce((s,h)=>s+h.value,0);
  const labels=['Mis','25','Bull',...['S','D','T'].flatMap(r=>sectors.map(n=>r+n))];
  function update(announce=false){
    const row=panel.querySelector('.hitList');
    row.replaceChildren();
    hits.forEach((h,i)=>{
      const select=document.createElement('select');
      select.setAttribute('aria-label','Corrigeer pijl '+(i+1));
      for(const label of labels)select.add(new Option(label,label));
      select.value=h.label;select.disabled=key!==activeKey();
      select.onchange=()=>{
        if(key!==activeKey())return;
        onInvalidate?.();const l=select.value;
        Object.assign(h,{label:l,wire:false,corrected:true,value:l==='Mis'?0:l==='Bull'?50:l==='25'?25:Number(l.slice(1))*(l[0]==='T'?3:l[0]==='D'?2:1)});
        update(true);
      };
      row.append(select);
    });
    if(hits.length){
      row.append(document.createTextNode(' = '+total()));
      input.value=String(total());input.dispatchEvent(new Event('input',{bubbles:true}));
      if(announce)speak(total());
    }
  }
  function stop(){
    onInvalidate?.();epoch++;clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;camera.srcObject=null;
    view.hidden=true;empty=base=prev=bull=top=zoom=null;hits=[];update();say('Camera uit.');
  }
  function delta(a,b){return Math.abs(a-b);}
  function changes(a,b){
    const points=[],radius=Math.hypot(top.x-bull.x,top.y-bull.y)*1.08;
    for(let y=Math.max(0,Math.floor(bull.y-radius));y<Math.min(sample.height,bull.y+radius);y++)
      for(let x=Math.max(0,Math.floor(bull.x-radius));x<Math.min(sample.width,bull.x+radius);x++){
        if((x-bull.x)**2+(y-bull.y)**2>radius**2)continue;
        const i=(y*sample.width+x)*4;
        if(delta(a[i],b[i])+delta(a[i+1],b[i+1])+delta(a[i+2],b[i+2])>105)points.push({x,y});
      }
    return points;
  }
  function snapPhoto(){
    const saved=document.createElement('canvas');saved.width=view.width;saved.height=view.height;
    const c=saved.getContext('2d');c.drawImage(sample,0,0);c.fillStyle='#10231d';c.fillRect(0,0,saved.width,32);c.fillStyle='#fff';c.font='bold 17px sans-serif';c.fillText('DartVibesNL  ·  '+hits.map(h=>h.label).join(' + ')+' = '+total(),8,22);
    pending=saved.toDataURL();photo.hidden=false;
  }
  function detect(frame,manual=false){
    if(!base||!activeKey())return;
    if(activeKey()!==key){if(changes(frame,empty).length<8){hits=[];base=frame;key=activeKey();removed=false;update();}return;}
    const points=changes(frame,base);
    if(points.length<8){if(manual)say('Geen nieuwe pijl gevonden.');return;}
    if(removed)return;
    if(hits.length && changes(frame,empty).length<8){
      removed=true;
      if(panel.querySelector('[type=checkbox]').checked && !hits.some(h=>h.wire) && canBook(total(),hits.length))submit();
      base=frame;say('Bord leeg · controleer de score op het scorebord.');return;
    }
    if(hits.length>=3||points.length>Math.hypot(top.x-bull.x,top.y-bull.y)**2*.14)return;
    const direction=panel.querySelector('select').value;
    const coord=p=>direction==='down'?p.y:direction==='up'?-p.y:direction==='right'?p.x:-p.x;
    points.sort((a,b)=>coord(b)-coord(a));
    const tip=points.slice(0,Math.max(3,Math.ceil(points.length*.035)));
    const point={x:tip.reduce((s,p)=>s+p.x,0)/tip.length,y:tip.reduce((s,p)=>s+p.y,0)/tip.length};
    const h={...readHit(point,bull,top),point};
    onInvalidate?.();hits.push(h);base=frame;zoom={point,time:performance.now()};update(hits.length===3);
    say(h.wire?'Dicht bij de draad. Controleer pijl '+hits.length+'.':'Pijl '+hits.length+' · '+h.label);
    snapPhoto();
  }
  function tick(){
    if(!stream||camera.readyState<2)return;
    if(!panel.open||document.hidden||!panel.getClientRects().length){stop();return;}
    ctx.drawImage(camera,0,0,sample.width,sample.height);
    const frame=ctx.getImageData(0,0,sample.width,sample.height).data;
    if(base&&prev){stable=changes(frame,prev).length<8?stable+1:0;if(stable===2 || (stable>2 && activeKey()!==key && activeKey()))detect(frame);}
    prev=frame;
    screen.drawImage(sample,0,0);
    for(const [i,h] of hits.entries())if(h.point){
      screen.strokeStyle='#c2ff48';screen.lineWidth=2;screen.beginPath();screen.arc(h.point.x,h.point.y,6,0,2*Math.PI);screen.stroke();
      screen.fillStyle='white';screen.fillText(String(i+1),h.point.x+7,h.point.y);
    }
    const age=performance.now()-(zoom?.time??-Infinity);
    if(age>=300&&age<1100){const {x,y}=zoom.point;screen.drawImage(view,Math.max(0,Math.min(view.width/2,x-view.width/4)),Math.max(0,Math.min(view.height/2,y-view.height/4)),view.width/2,view.height/2,0,0,view.width,view.height);}
  }
  view.onclick=e=>{
    const rect=view.getBoundingClientRect(),p={x:(e.clientX-rect.left)*view.width/rect.width,y:(e.clientY-rect.top)*view.height/rect.height};
    if(base){if(performance.now()-(zoom?.time??-Infinity)<1100)return;const i=hits.findIndex(h=>h.point&&Math.hypot(h.point.x-p.x,h.point.y-p.y)<14);panel.querySelectorAll('.hitList select')[i]?.focus();return;}
    if(!bull){bull=p;say('Tik op de buitenrand van dubbel 20.');}
    else if(Math.hypot(p.x-bull.x,p.y-bull.y)>20){top=p;say('Haal de pijlen eruit en kies Leeg bord vastleggen.');}
  };
  panel.onclick=async e=>{
    const act=e.target.dataset.act;if(!act)return;
    if(act==='stop'){stop();return;}
    if(act==='capture13'&&typeof onCapture==='function'){
      if(!bull||!top||!hits.length||key!==activeKey()){say('Geen geldige waarnemingen voor deze beurt.');return;}
      try{say(onCapture({hits:hits.map(h=>({...h})),bull:{...bull},top:{...top},key})||'Waarnemingen opgeslagen.');}catch(err){say(err.message||'Opslaan mislukt.');}
      return;
    }
    if(act==='photo'&&pending){const a=document.createElement('a');a.href=pending;a.download='DartVibesNL-beurt.png';a.click();return;}
    if(act==='start'){
      stop();const token=epoch;
      try{const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
        if(epoch!==token||!panel.open){media.getTracks().forEach(t=>t.stop());return;}
        stream=media;camera.srcObject=media;await camera.play();if(epoch!==token)return;
        sample.width=view.width=360;sample.height=view.height=Math.round(360*camera.videoHeight/camera.videoWidth);
        view.hidden=false;timer=setInterval(tick,120);say('Tik op het midden van de bull.');
      }catch{if(epoch===token){stop();say('Camera niet beschikbaar. Controleer je cameratoestemming.');}}return;
    }
    if(!top||!prev){say('Start de camera en kalibreer eerst.');return;}
    if(act==='base'){onInvalidate?.();empty=base=prev;key=activeKey();hits=[];removed=false;update();say('Klaar voor de eerste pijl.');}
    if(act==='detect')detect(prev,true);
    if(act==='miss'&&base&&key===activeKey()&&hits.length<3){onInvalidate?.();hits.push({label:'Mis',value:0});update(hits.length===3);snapPhoto();}
    if(act==='apply'&&hits.length&&key===activeKey()){update();if(!removed)snapPhoto();speak(total());say('Controleer het totaal en bevestig op het scorebord.');}
  };
  panel.ontoggle=()=>{if(!panel.open)stop();};window.addEventListener('pagehide',stop);
}


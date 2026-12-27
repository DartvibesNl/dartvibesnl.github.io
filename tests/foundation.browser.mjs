// Run from the repository root with Playwright available (see FOUNDATION.md).
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const browserName=process.env.BROWSER_ENGINE||'chromium';
const engine=createRequire(import.meta.url)('playwright')[browserName];
assert.ok(engine,'Unknown browser '+browserName);
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{
  try{
    const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!path.startsWith(root+sep))throw Error('not found');
    const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
    const bytes=await readFile(path);res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});res.end(bytes);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=await engine.launch({headless:true,...(browserName==='chromium'?{...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']}: {})});
  const context=await browser.newContext({viewport:{width:360,height:800},acceptDownloads:true});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port+'/foundation.html';
  // First-time Camera Lab entry no longer requires a shadow backup.
  await page.goto(url.replace('foundation.html','camera-lab.html'));
  await page.getByText('Klaar voor camera-opname.').waitFor();
  assert.equal(await page.locator('#profile').inputValue(),'default');
  await page.goto(url);await page.getByText('Klaar. Maak eerst').waitFor();
  const key='dartvibesnl-history';
  const sample=[{id:'one',mode:'501',points:501,darts:21,win:true,finish:40}];
  await page.evaluate(({key,sample})=>{localStorage.setItem(key,JSON.stringify(sample));localStorage.setItem('other-app','leave intact');},{key,sample});
  await page.locator('#scan').click();await page.getByText('Niets geschreven.',{exact:false}).waitFor();
  assert.equal(await page.evaluate(async()=>{const {openFoundation,readSnapshot}=await import('/src/data/database.js');const db=await openFoundation(),s=await readSnapshot(db);db.close();return s;}),null);
  await page.locator('#snapshot').click();await page.getByText('Schaduwkopie opgeslagen.',{exact:false}).waitFor();
  await page.locator('#snapshot').click();await page.getByText('Schaduwkopie opgeslagen.',{exact:false}).waitFor();
  const before=await page.evaluate(async()=>{const {openFoundation,readSnapshot,readCollection}=await import('/src/data/database.js');const db=await openFoundation();const data={snapshot:await readSnapshot(db),legs:await readCollection(db,'legs')};db.close();return data;});
  assert.equal(before.legs.length,1);assert.equal(before.snapshot.entries.length,1);
  const statsUrl=url.replace('foundation.html','statistics.html');
  await page.goto(statsUrl);await page.getByText('Schaduwkopie geladen:',{exact:false}).waitFor();
  assert.equal(await page.locator('#metrics div').filter({hasText:'501-gemiddelde'}).locator('dd').textContent(),'71,57');
  assert.equal(await page.locator('#metrics div').filter({hasText:'First 9'}).locator('dd').textContent(),'—');
  for(const width of [320,360,390,430,768,1366,1920]){
    await page.setViewportSize({width,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'statistics horizontal overflow '+width);
  }
  await page.locator('#refresh').click();await page.getByText('Schaduwkopie geladen:',{exact:false}).waitFor();
  await page.goto(url);await page.getByText('Klaar. Maak eerst').waitFor();

  // Force a real IndexedDB ConstraintError, after clear/add operations were queued.
  const rollback=await page.evaluate(async()=>{
    const {openFoundation,readSnapshot,writeProjection}=await import('/src/data/database.js');
    const {buildProjection}=await import('/src/data/migration.js');
    const db=await openFoundation(),old=await readSnapshot(db);
    const bad=buildProjection([{key:'dartvibesnl-history',value:'[]'}]);bad.raw.push(bad.raw[0]);
    let aborted=false;try{await writeProjection(db,bad);}catch{aborted=true;}
    const same=JSON.stringify(old)===JSON.stringify(await readSnapshot(db));db.close();return {aborted,same};
  });
  assert.deepEqual(rollback,{aborted:true,same:true});
  const download=page.waitForEvent('download');await page.locator('#backup').click();const dl=await download;
  const bytes=await readFile(await dl.path());const backup=JSON.parse(bytes);assert.equal(backup.entries[0].value,JSON.stringify(sample));
  const restoreBackup={...backup,entries:[{key,value:'[]'}]};
  await page.locator('#file').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(restoreBackup))});
  await page.getByText('Back-up gevalideerd.',{exact:false}).waitFor();
  page.once('dialog',d=>d.accept());await page.locator('#restore').click();await page.getByText('Back-up hersteld in de schaduw database.',{exact:false}).waitFor();
  const after=await page.evaluate(async({key})=>{const {openFoundation,readSnapshot,readCollection}=await import('/src/data/database.js');const db=await openFoundation(),data={snapshot:await readSnapshot(db),legs:await readCollection(db,'legs'),original:localStorage.getItem(key),other:localStorage.getItem('other-app')};db.close();return data;},{key});
  assert.equal(after.legs.length,0);assert.equal(after.snapshot.entries[0].value,'[]');assert.equal(after.original,JSON.stringify(sample));assert.equal(after.other,'leave intact');
  await page.reload();await page.getByText('Klaar. Maak eerst').waitFor();
  for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[768,1024],[1366,768],[1920,1080]]){
    await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
  }
  await page.goto(statsUrl);await page.getByText('Schaduwkopie geladen:',{exact:false}).waitFor();
  assert.equal(await page.locator('#metrics div').filter({hasText:'501-gemiddelde'}).locator('dd').textContent(),'—');
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),JSON.stringify(sample));
  // Test all new views with synthetic data; never request a physical camera.
  await page.evaluate(async()=>{
    const {createCareer}=await import('/career-engine.js');
    const {cameraKey,confirmedCapture}=await import('/src/analysis/camera.js');
    const date=new Date().toLocaleDateString('nl-NL');
    localStorage.setItem('dartvibesnl-history',JSON.stringify([{id:'one',mode:'501',points:501,darts:21,win:true,finish:40,date}]));
    const career=createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501});
    localStorage.setItem('dartvibesnl-career50-v1',JSON.stringify(career));
    const cap=confirmedCapture([{label:'T20',point:{x:100,y:52}}],{x:100,y:100},{x:100,y:20},'camera-demo');
    localStorage.setItem(cameraKey('default'),JSON.stringify([cap]));
  });
  await page.goto(url);await page.getByText('Klaar. Maak eerst').waitFor();
  await page.locator('#snapshot').click();await page.getByText('Schaduwkopie opgeslagen.',{exact:false}).waitFor();
  await page.goto(statsUrl);await page.getByText('Schaduwkopie geladen:',{exact:false}).waitFor();
  await page.locator('#period').selectOption('7');assert.ok((await page.locator('#compare').textContent()).includes('Vorige periode'));
  await page.locator('#goal').selectOption('doubles');assert.ok((await page.locator('#coachplan').textContent()).includes('dubbels'));
  assert.equal(await page.locator('#heatmap svg').count(),1);
  assert.ok((await page.locator('#careerdata').textContent()).includes('201'));
  const careerBefore=await page.evaluate(()=>localStorage.getItem('dartvibesnl-career50-v1'));
  await page.locator('#event').selectOption('ukopen');await page.locator('#simulate').click();
  assert.ok((await page.locator('#simulation').textContent()).includes('digitale proef'));
  assert.equal(await page.evaluate(()=>localStorage.getItem('dartvibesnl-career50-v1')),careerBefore);
  await page.goto(statsUrl.replace('statistics.html','camera-lab.html'));await page.getByText('Klaar voor camera-opname.').waitFor();
  assert.equal(await page.locator('[data-act=capture13]').count(),1);
  for(const width of [320,360,430,768,1366]){await page.setViewportSize({width,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'camera overflow '+width);}
  // Camera Alpha: actual controls and media lifecycle, synthetic pixels only.
  await page.setViewportSize({width:1366,height:900});
  await page.locator('.camera133 summary').click();
  assert.equal(await page.locator('[data-act=base]').isEnabled(),false);
  if(browserName==='chromium'){
    await page.evaluate(()=>{
      const fixture=document.createElement('canvas');fixture.width=fixture.height=480;const c=fixture.getContext('2d');
      let mode=0;const paint=()=>{c.fillStyle='rgb(115,115,115)';c.fillRect(0,0,480,480);c.fillStyle='rgb(240,240,240)';if(mode>0)c.fillRect(238,90,5,48);if(mode>1)c.fillRect(404,198,5,43);};
      const draw=(second=false)=>{mode=second?2:1;paint();};const clear=()=>{mode=0;paint();};paint();const stream=fixture.captureStream(12);const timer=setInterval(paint,90);stream.getVideoTracks()[0].addEventListener('ended',()=>clearInterval(timer));
      Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async constraints=>{window.cameraConstraints15=constraints;return stream;}});
      window.cameraFixture133={draw,clear,stream};
    });
    await page.locator('[data-act=start]').click();
    await page.getByText('Tik op het midden van de bull.',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.cameraConstraints15.video.facingMode.exact),'environment');
    assert.equal(await page.locator('[data-device]').count(),0);
    const canvas=page.locator('.camera133 canvas');
    const box0=await canvas.boundingBox();await canvas.click({position:{x:box0.width/2,y:box0.height/2}});
    assert.equal(await page.locator('.cameraCalibration151 progress').getAttribute('value'),'1');
    await page.getByRole('button',{name:'Vorig kalibratiepunt'}).click();
    assert.equal(await page.locator('.cameraCalibration151 progress').getAttribute('value'),'0');

    for(const [x,y] of [[240,240],[240,70],[410,240],[240,410],[70,240]]){const box=await canvas.boundingBox();await canvas.click({position:{x:x*box.width/480,y:y*box.height/480}});}
    await page.getByText('Kalibratie klaar.',{exact:false}).waitFor();
    await page.waitForTimeout(700);await page.locator('[data-act=base]').click();
    await page.getByText('Leeg bord vastgelegd.',{exact:false}).waitFor();
    await page.evaluate(()=>window.cameraFixture133.draw());
    await page.waitForFunction(()=>document.querySelector('#camera-score').value==='60');
    await page.evaluate(()=>window.cameraFixture133.draw(true));
    await page.waitForFunction(()=>document.querySelector('#camera-score').value==='72');
    await page.locator('[data-act=miss]').click();
    assert.equal(await page.locator('#camera-score').inputValue(),'72');
    await page.locator('[data-act=capture13]').click();
    await page.getByText('2 camera-posities opgeslagen.',{exact:false}).waitFor();
    const cap=await page.evaluate(()=>JSON.parse(localStorage.getItem('dartvibesnl-history-camera13')).at(-1));
    assert.deepEqual(cap.points.map(p=>p.segment),['T20','D6']);
    assert.ok(cap.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
    await page.locator('#next').click();
    await page.evaluate(()=>window.cameraFixture133.clear());
    await page.getByText('Bord leeg. Klaar voor jouw volgende beurt.').waitFor();
    await page.getByRole('button',{name:'Zoom 3×',exact:true}).click();
    assert.equal(await page.locator('[data-zoom]').inputValue(),'3');
    assert.equal(await canvas.evaluate(el=>el.classList.contains('zoomed133')),true);
    assert.equal(await canvas.evaluate(el=>el.style.getPropertyValue('--camera-zoom')),'3');
    await page.locator('[data-zoom]').selectOption('1');
    await page.evaluate(()=>window.cameraFixture133.draw());
    await page.waitForFunction(()=>document.querySelector('#camera-score').value==='60');
    assert.equal(await page.evaluate(()=>window.cameraFixture133.stream.getTracks().every(t=>t.readyState==='live')),true);
    await page.locator('[data-act=stop]').click();
    assert.equal(await page.evaluate(()=>window.cameraFixture133.stream.getTracks().every(t=>t.readyState==='ended')),true);
    // A native zoom-capable synthetic track verifies the constraints path and no restart.
    await page.evaluate(()=>{
      const fixture=document.createElement('canvas');fixture.width=fixture.height=480;const c=fixture.getContext('2d');c.fillRect(0,0,480,480);
      const stream=fixture.captureStream(12),track=stream.getVideoTracks()[0];let z=1;window.zoomCalls15=0;
      Object.defineProperty(track,'getSettings',{value:()=>({facingMode:'environment',zoom:z})});
      Object.defineProperty(track,'getCapabilities',{value:()=>window.noZoomCaps15?{}:({zoom:{min:1,max:3,step:.5}})});
      Object.defineProperty(track,'applyConstraints',{value:async constraints=>{window.zoomPending15=true;await new Promise(r=>setTimeout(r,350));z=constraints.advanced[0].zoom;window.zoomPending15=false;}});
      Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{window.zoomCalls15++;return stream;}});
      window.nativeZoom15={stream,track,fixture};setInterval(()=>c.fillRect(0,0,480,480),90);
    });
    await page.locator('[data-act=start]').click();await page.getByText('Tik op het midden van de bull.',{exact:true}).waitFor();
    for(const [x,y] of [[240,240],[240,70],[410,240],[240,410],[70,240]]){const box=await canvas.boundingBox();await canvas.click({position:{x:x*box.width/480,y:y*box.height/480}});}
    await page.getByText('Kalibratie klaar.',{exact:false}).waitFor();
    await page.getByRole('button',{name:'Zoom 3×',exact:true}).click();
    assert.equal(await page.locator('[data-act=base]').isEnabled(),false);
    await page.waitForFunction(()=>document.querySelector('[data-zoom-status]').textContent==='3× camera');
    assert.equal(await page.locator('.cameraCalibration151 progress').getAttribute('value'),'0');
    assert.equal(await page.locator('[data-act=base]').isEnabled(),false);

    assert.equal(await page.evaluate(()=>window.nativeZoom15.track.getSettings().zoom),3);
    await page.locator('[data-zoom]').selectOption('1');await page.waitForFunction(()=>document.querySelector('[data-zoom-status]').textContent==='1× camera');
    assert.equal(await page.evaluate(()=>window.zoomCalls15),1);
    await page.getByRole('button',{name:'Zoom 3×',exact:true}).click();
    await page.getByRole('button',{name:'Zoom 1×',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('[data-zoom-status]').textContent==='1× camera');
    assert.equal(await page.evaluate(()=>window.nativeZoom15.track.getSettings().zoom),1);
    // Loss of reported zoom capability while a native constraint is pending
    // must not strand the controls in a permanently disabled state.
    await page.getByRole('button',{name:'Zoom 3×',exact:true}).click();
    await page.waitForFunction(()=>window.zoomPending15);
    await page.evaluate(()=>{window.noZoomCaps15=true;document.querySelector('[data-zoom-value="2"]').click();});
    await page.waitForFunction(()=>!document.querySelector('[data-zoom-status]').textContent.includes('instellen'));
    assert.equal(await page.locator('[data-act=calibrate]').isEnabled(),true);
    await page.evaluate(()=>{window.noZoomCaps15=false;});
    await page.locator('[data-zoom]').selectOption('1');await page.waitForFunction(()=>document.querySelector('[data-zoom-status]').textContent==='1× camera');
    for(const [x,y] of [[240,240],[240,70],[410,240],[240,410],[70,240]]){const box=await canvas.boundingBox();await canvas.click({position:{x:x*box.width/480,y:y*box.height/480}});}
    await page.getByText('Kalibratie klaar.',{exact:false}).waitFor();
    await page.evaluate(()=>{window.nativeZoom15.fixture.width=640;window.nativeZoom15.fixture.height=640;});
    await page.waitForFunction(()=>document.querySelector('.camera133 canvas').width===640);
    assert.equal(await page.locator('.cameraCalibration151 progress').getAttribute('value'),'0');
    assert.equal(await page.locator('[data-act=base]').isEnabled(),false);
    await page.locator('[data-act=stop]').click();
    // Pending camera permission cannot leak an active stream after pressing Stop.
    await page.evaluate(()=>{
      const fixture=document.createElement('canvas');fixture.width=fixture.height=480;const stream=fixture.captureStream(5);
      window.pendingCamera151=stream;Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>new Promise(resolve=>{window.resolveCamera151=()=>resolve(stream);})});
    });
    await page.locator('[data-act=start]').click();await page.getByText('Achtercamera wordt gestart…',{exact:true}).waitFor();
    assert.equal(await page.locator('[data-act=start]').isEnabled(),false);
    await page.locator('[data-act=stop]').click();await page.evaluate(()=>window.resolveCamera151());
    await page.waitForFunction(()=>window.pendingCamera151.getTracks().every(t=>t.readyState==='ended'));
    // Reject a front-facing track even if a browser returns one.
    await page.evaluate(()=>{
      const c=document.createElement('canvas');c.width=c.height=480;c.getContext('2d').fillRect(0,0,480,480);const stream=c.captureStream(5);
      Object.defineProperty(stream.getVideoTracks()[0],'getSettings',{value:()=>({facingMode:'user'})});window.front15=stream;
      Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>stream});
    });
    await page.locator('[data-act=start]').click();await page.getByText(/Alleen de achtercamera is toegestaan/).waitFor();
    assert.equal(await page.evaluate(()=>window.front15.getTracks().every(t=>t.readyState==='ended')),true);
    console.log('PASS: synthetic video stream, five-step calibration, automatic T20+D6, miss, confirmed-only positions, camera stopped.');
  }else{
    assert.equal(await page.locator('[data-act=start]').isEnabled(),true);
    await page.locator('[data-act=stop]').click();
    await page.getByText('Camera uit.',{exact:true}).waitFor();
  }
  // Native main-app smoke test: existing game module, navigation and active-profile integration.
  await page.evaluate(()=>localStorage.setItem('dartvibesnl-language',JSON.stringify('nl')));
  await page.goto(statsUrl.replace('statistics.html','index.html'));
  await page.locator('#dv13Performance').waitFor({state:'attached'});
  await page.locator('#statsNav').click();
  await page.locator('#dv13Performance').waitFor({state:'visible'});
  await page.locator('#dv13Performance').getByText('71,57',{exact:true}).waitFor();
  await page.locator('#dv13Period').selectOption('7');
  await page.locator('#dv13Performance').getByRole('button',{name:'Personal Coach'}).click();
  await page.locator('#dv13Coach').waitFor({state:'visible'});
  if(!await page.locator('#coachPlan151').evaluate(e=>e.open))await page.locator('#coachPlan151 > summary').click();
 await page.locator('#dv13Goal').selectOption('doubles');
  assert.equal(await page.locator('#dv13Coach .dv13-game-list button').count(),3);
  await page.locator('#dv13Coach .dv13-game-list button').first().click();
  assert.equal(await page.locator('#dv13Coach').isVisible(),false);
  for(const width of [360,768,1366]){await page.setViewportSize({width,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'main app horizontal overflow '+width);}
  await page.locator('#statsNav').click();
  await page.locator('#dv13Performance').getByRole('button',{name:'Carrière',exact:true}).click();
  await page.locator('#career50').waitFor({state:'visible'});
  assert.ok((await page.locator('#career50').textContent()).includes('Test'));
  assert.deepEqual(await page.locator('#career50 .careerNav63 strong').allTextContents(),['Overzicht','Speler','Seizoen','Ranglijst']);
  for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:800});assert.ok(await page.locator('#career50 .careerMenu53').evaluate(e=>e.scrollWidth<=e.clientWidth+2),'career nav overflow '+width);}
  assert.equal(await page.locator('#career50 .careerDV60').isVisible(),false);
  await page.locator('#career50 .careerNav63').filter({hasText:'Ranglijst'}).click();
  await page.locator('#career50 .careerExtra15 > summary').click();
  await page.locator('#career50 .careerExtra15').getByRole('button',{name:'Editor',exact:true}).click();
  await page.locator('#career50').getByText('Universe Creator · Player Editor',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('dartvibesnl-career50-v1')),careerBefore);
  await page.locator('#statsNav').click();
  await page.locator('#dv13Performance').getByText('71,57',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS: Lab, Personal Coach and live Career navigation preserve existing save.');
  console.log('PASS: echte IndexedDB migratie, herhaling, transaction rollback, export, import, herstel, reload, originele opslag zeven viewports, statistieken en lege statistieken na herstel.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

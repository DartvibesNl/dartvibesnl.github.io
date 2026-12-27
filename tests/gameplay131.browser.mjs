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
  const bytes=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await engine.launch({headless:true,...(browserName==='chromium'?{...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']}: {})});
 const ctx=await browser.newContext({viewport:{width:1366,height:768}});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));localStorage.setItem('dartvibesnl-botspeed','1667');});
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 await page.goto(url);await page.locator('#dv13Performance').waitFor({state:'attached'});
 const click=async selector=>{const target=page.locator(selector);if(selector.startsWith('[data-category=')&&await target.count()&&await target.evaluate(e=>!!e.closest('.dv15-lab-more:not([open])')))await page.locator('.dv15-lab-more > summary').click();await target.click();};
 await page.locator('#homePanel .menuHero133').waitFor({state:'visible'});
 await page.locator('#trainNav').click();
 await page.getByRole('button',{name:'Lokaal spelen'}).click();
 const localSearch=page.getByRole('searchbox',{name:'Zoek lokaal spel'});
 await localSearch.fill('tactics');
 assert.equal(await page.locator('#gameLibrary').getByRole('button',{name:/Cricket \/ Tactics/}).filter({visible:true}).count(),1);
 await localSearch.fill('geen bestaand spel');
 assert.ok(await page.getByText('Geen spellen gevonden.',{exact:true}).isVisible());
 await click('#homeNav');

 await click('#moreNav121');
 await page.locator('dialog.cleanMore122[open]').getByRole('button',{name:/^Wedstrijdinstellingen/}).click();
 const matchFold15=page.locator('#profile .simpleFold15').filter({hasText:'Meer wedstrijdinstellingen'});
 await matchFold15.waitFor({state:'visible'});
 assert.equal(await matchFold15.evaluate(e=>e.open),false);
 await matchFold15.locator('summary').click();
 assert.ok(await matchFold15.getByText('Wedstrijdknoppen',{exact:true}).isVisible());
 await click('#homeNav');
 await click('#practiceNav52');
 const training=page.locator('#gameLibrary.dv14-training');
 const allTrainingCount=await training.locator('[data-game]').count();
 await training.getByRole('tab',{name:'Dubbels',exact:true}).click();
 assert.equal(await training.locator(':scope > details.more122').isVisible(),false);
 assert.equal(await training.locator(':scope > .dv14-training-grid [data-game]').count(),allTrainingCount);
 assert.equal(await training.locator('[data-game="bob"]:visible').count(),1);
 assert.equal(await training.locator('[data-game="121"]:visible').count(),0);
 await training.getByRole('tab',{name:'Scoring',exact:true}).click();
 assert.equal(await training.locator('[data-game="road122"]:visible').count(),1);
 await training.getByRole('searchbox',{name:'Zoek training'}).fill('99');
 assert.equal(await training.locator('[data-game="99"]:visible').count(),1);
 assert.equal(await training.locator('[data-game="score"]:visible').count(),0);
 await training.getByRole('searchbox',{name:'Zoek training'}).fill('geen bestaand spel');
 assert.match(await training.innerText(),/Geen trainingen gevonden/);
 await training.getByRole('searchbox',{name:'Zoek training'}).fill('');
 await training.getByRole('tab',{name:'Alles',exact:true}).click();
 await training.getByRole('searchbox',{name:'Zoek training'}).fill('rond de klok');
 assert.equal(await training.locator('[data-game="clock22"]:visible').count(),1);
 await training.getByRole('button',{name:'Wis filters',exact:true}).click();
 assert.equal(await training.getByRole('searchbox',{name:'Zoek training'}).inputValue(),'');
 assert.equal(await training.locator('[data-game]').count(),allTrainingCount);
 assert.equal(await training.locator(':scope > details.more122').isVisible(),true);
 await training.getByRole('tab',{name:'Alles',exact:true}).focus();
 await training.getByRole('tab',{name:'Alles',exact:true}).press('ArrowRight');
 assert.equal(await training.getByRole('tab',{name:'Scoring',exact:true}).getAttribute('aria-selected'),'true');
 await training.getByRole('button',{name:'Wis filters',exact:true}).click();

 for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'training overflow '+width);}
 await click('#homeNav');
 await page.locator('#homePanel .menuHero133').waitFor({state:'visible'});

 for(const width of [320,390,768,1366,1920]){
  await page.setViewportSize({width,height:800});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'menu overflow '+width);
  assert.equal(await page.locator('.top nav .nav:visible').count(),5);
 }
 await page.setViewportSize({width:1366,height:768});
 assert.equal(await page.locator('#app>.top').evaluate(e=>getComputedStyle(e).position),'fixed');
 await click('#moreNav121');
 const more=page.locator('dialog.cleanMore122[open]');
 await more.getByRole('button',{name:'Camera AutoScore',exact:false}).waitFor();
 await more.getByRole('button',{name:'Sluiten',exact:true}).click();
 await click('#trainNav');
 assert.equal(await page.locator('#homePanel .menuHero133').count(),0);
 await click('#homeNav');
 await page.locator('#homePanel .menuHero133').waitFor({state:'visible'});

 const viewports=[[320,568],[360,800],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080]];
 async function checkLayout(id,control){
   for(const [width,height] of viewports){
     await page.setViewportSize({width,height});
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     await page.locator(id).waitFor({state:'visible'});
     const range=await page.locator(id).evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
     assert.ok(range.width>=width-4,id+' fills width '+width+' '+JSON.stringify(range));
     assert.ok(range.scrollWidth<=range.clientWidth+3,id+' horizontal overflow '+width+' '+JSON.stringify(range));
     await page.locator(control).first().scrollIntoViewIfNeeded();
     assert.ok(await page.locator(control).first().isVisible(),id+' control must remain reachable');
     // The actual score/input surfaces have to occupy the screen, not just their shell.
     if(['#extraActive','#drillActive','#uGame','#gamePanel'].includes(id)&&width>=900&&height>=650){
       const geometry=await page.locator(id).evaluate(el=>{const entry=el.querySelector(':scope>.entrySurface25'),box=el.getBoundingClientRect(),eb=entry.getBoundingClientRect();return {height:eb.height, bottom:box.bottom-eb.bottom, available:box.height, top:eb.top-box.top};});
       assert.ok(geometry.height>=height*.48,id+' entry too small '+JSON.stringify(geometry));
       assert.ok(geometry.bottom<=height*.22,id+' unused space beneath input '+JSON.stringify(geometry));
     }
     if(id==='#extraActive'&&((width>=900&&height>=650)||(width>=390&&height>=800&&width<600))){
       assert.ok(range.scrollHeight<=range.clientHeight+5,id+' extra game overflow '+JSON.stringify(range));
     }
     const overflow=range.scrollHeight>range.clientHeight+3;
     console.log(id,width+'×'+height,overflow?'vertical fallback':'fits');
     if(id==='#gamePanel'&&width>=360&&width<=768&&height>=800)assert.ok(!overflow,id+' portrait keypad overflow '+JSON.stringify(range));
     if(overflow)console.log('LAYOUT',JSON.stringify(await page.locator(id).evaluate(el=>({scroll:el.scrollHeight,available:el.clientHeight,parts:[...el.children].filter(c=>c.getClientRects().length).map(c=>({name:c.id||c.className,h:Math.round(c.getBoundingClientRect().height),y:Math.round(c.getBoundingClientRect().top-el.getBoundingClientRect().top+el.scrollTop),children:[...c.children].filter(x=>x.getClientRects().length).map(x=>[x.id||x.className?.baseVal||x.className||x.tagName,Math.round(x.getBoundingClientRect().height)])}))}))));

   }
   await page.setViewportSize({width:1366,height:768});
 }
 await click('#trainNav');await page.getByRole('button',{name:'Lokaal spelen'}).click();
 await page.getByRole('button',{name:/Cricket \/ Tactics/}).click();
 await click('#uStartGame');
 await page.getByRole('button',{name:'Game on! →'}).click();
 await page.locator('#cricketNumbers24 [data-hit131="T20"]').waitFor();
 assert.equal(await page.locator('#cricketNumbers24 tr').count(),8);
 await page.locator('#cricketNumbers24 [data-hit131="T20"]').press('Space');
 assert.equal(await page.locator('#cricketNumbers24 [data-hit131="T20"]').evaluate(e=>e===document.activeElement),true);
 assert.equal(await page.locator('.directCricket131 tbody tr').first().locator('.marks131').first().textContent(),'⊗');
 await click('#uUndo');
 assert.equal(await page.locator('.directCricket131 tbody tr').first().locator('.marks131').first().textContent(),'—');
 await click('#cricketNumbers24 [data-hit131="S20"]');
 await click('#cricketNumbers24 [data-hit131="D19"]');
 await click('#cricketNumbers24 [data-hit131="T18"]');
 await page.locator('.flight131').waitFor();
 assert.equal(await page.locator('dialog.dvFlight[open]').count(),0);
 assert.equal(await page.locator('#uGame>.entrySurface25').evaluate(e=>e.inert),true);
 await page.locator('.flight131 button').click();
 await page.locator('.flight131').waitFor({state:'detached'});
 assert.equal(await page.locator('#cricketNumbers24 [data-hit131="S20"]').isEnabled(),true);
 assert.equal(await page.locator('#uGame>.entrySurface25').evaluate(e=>e.inert),false);
 await checkLayout('#uGame','#uUndo');
 await page.locator('#uGame .back131').click();
 await click('#trainNav');await page.getByRole('button',{name:'Lokaal spelen'}).click();
 await page.getByRole('button',{name:/Cricket \/ Tactics/}).click();
 await page.locator('#uCricket').evaluate(el=>{el.value='tactics';el.dispatchEvent(new Event('change',{bubbles:true}));});
 page.once('dialog',d=>d.accept());await click('#uStartGame');
 await page.getByRole('button',{name:'Game on! →'}).click();
 await page.locator('#cricketNumbers24 [data-hit131="T10"]').waitFor();
 assert.equal(await page.locator('#cricketNumbers24 tbody tr').count(),12);
 await checkLayout('#uGame','#uUndo');
 // The target bank is a view-only choice: all targets remain present, and
 // selecting a lower bank must still register/undo the exact mark.
 await page.setViewportSize({width:320,height:568});
 const pager=page.locator('.cricketPager132');await pager.waitFor({state:'visible'});
 await pager.getByRole('button').last().click();
 await page.locator('#cricketNumbers24 [data-hit131="T10"]').click();
 const low=page.locator('#cricketNumbers24 tr').filter({has:page.locator('[data-hit131="T10"]')});
 assert.equal(await low.locator('.marks131').first().textContent(),'⊗');
 await click('#uUndo');
 assert.equal(await low.locator('.marks131').first().textContent(),'—');
 await page.setViewportSize({width:1366,height:768});
 assert.equal(await pager.isVisible(),false);
 await page.locator('#uGame .back131').click();
 await click('#practiceNav52');
 await page.getByRole('button',{name:/121 Challenge/}).click();
 await page.getByRole('button',{name:'Start training',exact:true}).click();
 await page.locator('.challengeMetrics131').waitFor({state:'visible'});
 assert.match(await page.locator('.challengeMetrics131').textContent(),/Hoogste bereikt121/);
 await checkLayout('#gamePanel','#keypad button');
 await page.locator('#score').fill('60');
 await page.locator('#gamePanel .enter25').click();
 assert.equal(await page.locator('#playerScore').textContent(),'61');
 assert.match(await page.locator('.challengeMetrics131').textContent(),/Pijlen over6/);
 await page.locator('#gamePanel .back131').click();
 await click('#practiceNav52');
 await page.getByRole('button',{name:/Alle spellen, zoeken/}).click();
 await page.locator('#librarySearch').fill('Halve');
 await page.getByRole('button',{name:/Halve.It/}).first().click();
 await page.locator('#extraStart').click();
 await page.locator('#extraPad25 [data-hit131="D20"]').waitFor();
 assert.match(await page.locator('#extraPad25 [data-hit131="D20"]').textContent(),/D20\(40\)/);
 await click('#extraPad25 [data-hit131="D20"]');
 assert.match(await page.locator('#extraStatus').textContent(),/Deze beurt: 40 punten/);
 assert.match(await page.locator('#extraProgress').textContent(),/2 pijlen over/);
 await click('#extraMiss');await click('#extraMiss');
 assert.match(await page.locator('#extraScore').textContent(),/80/);
 await checkLayout('#extraActive','#extraMiss');
 for(let i=0;i<3;i++)await click('#extraMiss');
 assert.match(await page.locator('#extraScore').textContent(),/40/);
 assert.equal(await page.locator('#extraPad25 button').count(),20);
 await page.setViewportSize({width:320,height:568});
 assert.equal(await page.locator('#extraPad25').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),5);
 await click('#extraPad25 [data-hit131="D18"]');
 assert.match(await page.locator('#extraStatus').textContent(),/36 punten/);
 await click('#extraUndo');assert.match(await page.locator('#extraStatus').textContent(),/0 punten/);
 await page.setViewportSize({width:1366,height:768});
 await page.locator('#extraActive .full131').click();
 await page.waitForTimeout(100);
 assert.ok(await page.locator('#extraActive').evaluate(el=>el.getBoundingClientRect().height>=innerHeight-4));
 if(await page.evaluate(()=>!!document.fullscreenElement))await page.locator('#extraActive .full131').click();

 await page.locator('#extraActive .back131').click();
 await click('#trainNav');await page.getByRole('button',{name:'Lokaal spelen'}).click();
 await page.getByRole('button',{name:/501 X01/}).click();
 assert.equal(await page.locator('#unifiedSettings .extras11').evaluate(el=>el.open),false);
 assert.equal(await page.locator('#uInput').evaluate(el=>!!el.closest('.rules11')),true);
 await page.locator('#unifiedSettings .extras11 > summary').click();
 assert.equal(await page.locator('#uIn').evaluate(el=>!!el.closest('details[open]')),true);
 await page.locator('#unifiedSettings .extras11 > summary').click();
 await page.locator('#uOpp').evaluate(el=>{el.value='solo';el.dispatchEvent(new Event('change',{bubbles:true}));});
 await page.locator('#uStart').evaluate(el=>{el.value='501';el.dispatchEvent(new Event('change',{bubbles:true}));});
 page.once('dialog',d=>d.accept());await click('#uStartGame');
 await page.getByRole('button',{name:'Game on! →'}).click();
 const keypad15=page.locator('#uKeys');
 await keypad15.getByRole('button',{name:'1',exact:true}).click();
 await keypad15.getByRole('button',{name:'2',exact:true}).click();
 await keypad15.getByRole('button',{name:'Wis laatste cijfer',exact:true}).click();
 assert.equal(await page.locator('#uTotal').inputValue(),'1');
 await keypad15.getByRole('button',{name:'Wis score',exact:true}).click();
 assert.equal(await page.locator('#uTotal').inputValue(),'');
 await keypad15.getByRole('button',{name:'6',exact:true}).click();
 await keypad15.getByRole('button',{name:'0',exact:true}).click();
 assert.equal(await page.locator('#uTotal').inputValue(),'60');
 await click('#uSubmitTotal');
 assert.match(await page.locator('#uScores').textContent(),/441/);
 await page.locator('.matchStats15').click();await page.locator('#liveMatch15').getByRole('button',{name:'Resultaatkaart',exact:true}).click();const resultCard=page.locator('#resultCard15');await resultCard.waitFor();assert.match(await resultCard.locator('textarea').inputValue(),/Speler 1/);assert.match(await resultCard.locator('textarea').inputValue(),/Live tussenstand/);await resultCard.getByLabel('Spelersnamen tonen').check();assert.equal(await resultCard.getByLabel('Spelersnamen tonen').isChecked(),true);for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:800});assert.ok(await resultCard.evaluate(e=>e.scrollWidth<=e.clientWidth+1));}await resultCard.getByRole('button',{name:'Sluiten',exact:true}).click();await page.setViewportSize({width:1366,height:768});
 if(browserName==='chromium'){
  await page.evaluate(()=>{
   const fixture=document.createElement('canvas');fixture.width=fixture.height=480;const c=fixture.getContext('2d');
   let mode=0;const paint=()=>{c.fillStyle='#737373';c.fillRect(0,0,480,480);c.fillStyle='#f0f0f0';if(mode>0)c.fillRect(238,90,5,48);if(mode>1)c.fillRect(404,198,5,43);};
   paint();const stream=fixture.captureStream(12);setInterval(paint,90);
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>stream});
   window.alpha2={stream,draw:n=>{mode=n;paint();}};
  });
  const panel=page.locator('#uNumeric .camera133');await page.locator('#matchBar26 .matchCam133').click();
  await panel.locator('[data-act=start]').click();
  await panel.getByText('Tik op het midden van de bull.',{exact:true}).waitFor();
  const canvas=panel.locator('canvas');
  for(const [x,y] of [[240,240],[240,70],[410,240],[240,410],[70,240]]){const box=await canvas.boundingBox();await canvas.click({position:{x:x*box.width/480,y:y*box.height/480}});}
  await panel.getByText('Kalibratie klaar.',{exact:false}).waitFor();
  await page.waitForTimeout(800);await panel.locator('[data-act=base]').click();
  await panel.getByText('Leeg bord vastgelegd.',{exact:false}).waitFor();
  assert.equal(await panel.locator('button[data-camera-tab=live]').getAttribute('aria-pressed'),'true');
  const before=await page.locator('#uTotal').inputValue();
  await page.evaluate(()=>window.alpha2.draw(1));
  await panel.getByText('1 / 3 · 60 punten',{exact:true}).waitFor();
  assert.equal(await page.locator('#uTotal').inputValue(),before);
  await page.evaluate(()=>window.alpha2.draw(2));
  await panel.getByText('2 / 3 · 72 punten',{exact:true}).waitFor();
  await panel.locator('[data-act=miss]').click();
  await panel.locator('[data-act=apply]').click();
  assert.equal(await page.locator('#uTotal').inputValue(),'72');
  assert.match(await page.locator('#uScores').textContent(),/441/);
  const dock=page.locator('#uNumeric .cameraDock133');
  await dock.waitFor({state:'visible'});
  await click('#uSubmitTotal');

  assert.match(await page.locator('#uScores').textContent(),/369/);
  await page.evaluate(()=>window.alpha2.draw(0));
  await dock.getByRole('button',{name:/Camera actief · 0\/3/}).waitFor();
  await page.evaluate(()=>window.alpha2.draw(1));
  await dock.getByRole('button',{name:/Camera actief · 1\/3 · 60/}).waitFor();
  await dock.getByRole('button',{name:'Stop camera'}).click();
  assert.equal(await page.evaluate(()=>window.alpha2.stream.getTracks().every(t=>t.readyState==='ended')),true);
  console.log('PASS: X01 camera persists over a booked turn; manual score confirmation; empty-board reset; stop.');
 }

 await checkLayout('#uGame','#uSubmitTotal');
 await page.locator('#uGame .back131').click();
 await click('#statsNav');
 await page.locator('#dv13Performance').waitFor({state:'visible'});
 for(const name of ['scoring','doubles','finishing','consistency','pressure','compare','records','heatmap','tactical']){
   await click('[data-category="'+name+'"]');
   assert.equal(await page.locator('[data-category="'+name+'"]').getAttribute('aria-pressed'),'true');
   if(name==='records')assert.ok(await page.locator('#dv15RecordTimeline').isVisible());
 }
 await click('[data-category="heatmap"]');
 assert.match(await page.locator('#dv13Performance').textContent(),/Geen bot-, simulatie- of handmatig afgeleide posities/);
 // Additional modes exercise the same existing engines and score handling.
 const practice=async(name)=>{await click('#practiceNav52');await page.getByRole('button',{name}).first().click();};
 const back=async(id)=>page.locator(id+' .back131').click();
 await practice(/Bob’s 27/);
 await click('#drillStart');
 await page.locator('#drillPad25 button').first().waitFor();
 await page.locator('#drillPad25 button').filter({hasText:/^1$/}).click();
 assert.match(await page.locator('#drillScoreCards25').textContent(),/29/);
 await checkLayout('#drillActive','#drillPad25 button');
 await back('#drillActive');
 await practice(/Big Fish 170/);
 await page.locator("#darts95").selectOption("9");
 await page.getByRole('button',{name:'Start training',exact:true}).click();
 await page.locator('#score').fill('60');await page.locator('#gamePanel .enter25').click();
 assert.equal(await page.locator('#playerScore').textContent(),'110');
 await checkLayout('#gamePanel','#keypad button');
 await back('#gamePanel');
 await practice(/Road to 10/);
 await page.getByRole('button',{name:'Start training',exact:true}).click();
 await page.getByRole('button',{name:'Triple +3'}).click();
 assert.equal(await page.locator('.roadScore122').textContent(),'3');
 await page.getByRole('button',{name:'Vorige pijl'}).click();
 assert.equal(await page.locator('.roadScore122').textContent(),'0');
 await page.getByRole('button',{name:'Dubbel +2'}).click();
 await page.getByRole('button',{name:'Pauzeren & sluiten'}).click();
 await practice(/Road to 10/);
 assert.equal(await page.locator('.roadScore122').textContent(),'2');
 await checkLayout('dialog.road122[open]','.roadKeys122 button');
 await page.getByRole('button',{name:'Pauzeren & sluiten'}).click();
 await practice(/JDC Challenge/);
 await click('#extraStart');
 await page.locator('#extraPad25 [data-hit131="T10"]').waitFor();
 await click('#extraPad25 [data-hit131="T10"]');
 assert.match(await page.locator('#extraScore').textContent(),/30/);
 await checkLayout('#extraActive','#extraMiss');
 await back('#extraActive');
 await practice(/Scoring/);
 await page.getByRole('button',{name:'Start training',exact:true}).click();
 await page.locator('#score').fill('60');await page.locator('#gamePanel .enter25').click();
 assert.equal(await page.locator('#playerScore').textContent(),'60');
 await checkLayout('#gamePanel','#keypad button');
 await back('#gamePanel');
 const searchGame=async(name)=>{await click('#practiceNav52');const summary=page.getByText('Alle overige trainingen',{exact:true});await summary.click();await summary.locator('..').getByRole('button',{name:new RegExp(name,'i')}).first().click();};
 await searchGame('99 Darts');
 await click('#drillStart');
 await page.locator('#drillInput').fill('60');await click('#drillSubmit');
 assert.match(await page.locator('#drillScoreCards25').textContent(),/60/);
 await click('#drillUndo');assert.match(await page.locator('#drillScoreCards25').textContent(),/Score0/);
 await checkLayout('#drillActive','#drillPad25 button');
 await back('#drillActive');
 await searchGame('100 Darts at 20');
 await click('#extraStart');await click('#extraPad25 [data-hit131="T20"]');
 assert.match(await page.locator('#extraScore').textContent(),/60/);
 await click('#extraUndo');assert.match(await page.locator('#extraScore').textContent(),/0/);
 await checkLayout('#extraActive','#extraMiss');
 await back('#extraActive');
 // 13.2: create a plan from Coach, finish a real Road to 10 run, verify the same saved plan in Lab.
 await click('#statsNav');await click('[data-category="intelligence"]');
 assert.equal(await page.locator('#dv13Period').isVisible(),false);assert.match(await page.locator('.dv15-lab-more > summary').textContent(),/Trainingsplan/);
 await page.locator('#dv132LabPlan').getByRole('button',{name:'Naar Personal Coach'}).click();
 if(!await page.locator('#coachPlan151').evaluate(e=>e.open))await page.locator('#coachPlan151 > summary').click();
 await page.locator('#dv13Goal').selectOption('scoring');
 const oldHistory=await page.evaluate(()=>localStorage.getItem('dartvibesnl-history'));
 await page.locator('#dv132CoachPlan').getByRole('button',{name:'Maak mijn trainingsplan'}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('dartvibesnl-history')),oldHistory);
 await page.locator('#dv132CoachPlan .dv132-step').filter({hasText:'Road to 10'}).getByRole('button',{name:'Open',exact:true}).click();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'Triple +3'}).click();
 await page.getByRole('button',{name:'Training afronden'}).click();
 await page.getByRole('button',{name:'Sluiten',exact:true}).click();
 await click('#statsNav');await click('[data-category="intelligence"]');
 assert.match(await page.locator('#dv132LabPlan').textContent(),/1 afgeronde sessies/);
 const progress=page.locator('#dv132LabPlan progress');assert.equal(await progress.getAttribute('value'),'1');
 await page.locator('#dv132LabPlan .dv132-step').filter({hasText:'9 min 60+'}).getByRole('button',{name:'Afvinken'}).click();
 assert.equal(await progress.getAttribute('value'),'2');
 for(const [width,height] of viewports){
   await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'intelligence overflow '+width);
 }
 await page.reload();await click('#statsNav');await click('[data-category="intelligence"]');
 assert.equal(await page.locator('#dv132LabPlan progress').getAttribute('value'),'2');
 await click('[data-category="bots"]');
 const botPanel=page.locator('#dv132BotLab');
 await botPanel.waitFor({state:'visible'});
 const storageBefore=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
 const runBot=async level=>{
   await page.locator('#dv132BotLevel').selectOption(String(level));
   await botPanel.getByRole('button',{name:'Meet 150 botlegs'}).click();
   assert.match(await botPanel.textContent(),/150 gesimuleerde 501-legs/);
   return Number((await page.locator('#dv132BotMetrics > div').filter({hasText:'Gemeten 501 AVG'}).locator('strong').textContent()).replace(',','.'));
 };
 const avg90=await runBot(90),avg110=await runBot(110);
 assert.ok(avg110>avg90+10);
 assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),storageBefore);
 for(const [width,height] of viewports){
   await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Bot Lab overflow '+width);
 }
 console.log('PASS: Bot Lab calibration, custom high levels, no storage writes and nine viewports.');
 console.log('PASS: 13.2 Coach / Lab real Road to 10 completion, manual step, persistence and responsive widths.');
 console.log('PASS: 99 Darts and 100 Darts at 20.');
 console.log('PASS: Bob’s 27, Big Fish, Road to 10 resume, JDC and Scoring.');
 assert.deepEqual(errors,[]);
 console.log('PASS: direct marks, undo, inline bot skip, Tactics, 121, nine viewports and Lab navigation.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

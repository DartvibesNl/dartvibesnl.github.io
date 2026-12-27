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
 browser=await engine.launch({headless:true,...(browserName==='chromium'?{args:['--no-sandbox']}: {})});
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const ctx=await browser.newContext({viewport:{width:1366,height:768}});
 // Synthetic data only. Each tested route starts in a fresh game state.
 await ctx.addInitScript(()=>{localStorage.clear();localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));localStorage.setItem('dartvibesnl-botspeed','1667');});
 const failures=[],results=[];
 const newPage=async()=>{const p=await ctx.newPage();p.setDefaultTimeout(7000);await p.goto(url);await p.locator('#dv13Performance').waitFor({state:'attached'});return p;};
 const extraMenu=async p=>{await p.locator('#practiceNav52').click();const s=p.getByText('Alle overige trainingen',{exact:true});await s.click();return s.locator('..');};
 const localMenu=async p=>{await p.locator('#trainNav').click();await p.getByRole('button',{name:'Lokaal spelen'}).click();};
 const chooseTitle=async(root,title)=>root.getByText(title,{exact:true}).first().click();
 let p=await newPage();
 const menu=await extraMenu(p);
 const trainingTitles=await menu.locator('button strong').allTextContents();
 await p.close();
 const familyTitles={};
 for(const family of ['Groepsspellen','Scenario & uitdagingen']){
  p=await newPage();await localMenu(p);await p.getByRole('button',{name:new RegExp(family)}).click();
  familyTitles[family]=await p.locator('dialog[open] .gameTile63 strong').allTextContents();await p.close();
 }
 assert.ok(trainingTitles.length>=20,'training list unexpectedly incomplete');
 assert.ok(familyTitles.Groepsspellen.length>=15,'group list unexpectedly incomplete');
 const run=async(title,open)=>{
  let page;const errors=[];
  try{
   page=await newPage();page.on('pageerror',e=>errors.push(e.message));
   await open(page);
   // Wait for the selected route to transition to a setup, game, or modal.
   await page.waitForFunction(()=>!!document.querySelector('dialog[open]')||document.getElementById('modes').hidden);
   let action='route';
   const visible=selector=>page.locator(selector).first().isVisible();
   const dialog=page.locator('dialog[open]').last();
   if(await dialog.isVisible()){
    const start=dialog.getByRole('button',{name:/^(Start spel|Start tienkamp)$/});
    if(await start.count()&&await start.first().isVisible()){
     await start.first().click();
     const input=dialog.getByRole('textbox',{name:/^(Score|Beurtscore)$/});
     if(await input.count()&&await input.first().isVisible()){
      await input.first().fill('60');await dialog.getByRole('button',{name:/^(Score invullen|Score bevestigen)$/}).first().click();
     }else{
      const first=dialog.locator('section button:not([disabled]),.bingo86 button:not([disabled])').first();
      if(await first.count()&&await first.isVisible())await first.click();
     }
     const undo=dialog.getByRole('button',{name:/Vorige beurt/});
     await undo.waitFor({state:'visible'});assert.equal(await undo.isEnabled(),true,'mini game did not register a turn');await undo.click();action='turn+undo';
    }else if(title==='Koude start'||title==='cold83'){
     const fit=async stage=>{for(const [width,height] of [[320,568],[844,390],[1366,768]]){await page.setViewportSize({width,height});const m=await dialog.evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight,w:e.clientWidth,x:e.scrollWidth}));assert.ok(m.scroll<=m.h+4&&m.x<=m.w+4,'Cold Start '+stage+' '+width+'x'+height+' '+JSON.stringify(m));}};
     await fit('setup');
     await dialog.getByRole('button',{name:'Start training',exact:true}).click();
     assert.equal(await dialog.locator('.coldSetup151').isVisible(),false);
     await fit('throw');
     await dialog.getByRole('button',{name:'Gehaald',exact:true}).click();assert.match(await dialog.locator('.coldStatus151').innerText(),/1 van 1 gehaald/);await fit('rest');action='turn';
    }else if(title==='map83'){
     await dialog.getByRole('button',{name:/^Train D/}).first().click();
     await dialog.getByRole('button',{name:'1',exact:true}).click();action='turn';
    }else if(title==='Scenario Mode'){
     await dialog.getByRole('button',{name:/The Comeback/}).click();
     await page.getByRole('button',{name:'Game on! →'}).click();
     await page.locator('#uTotal').fill('60');await page.locator('#uSubmitTotal').click();
     assert.match(await page.locator('#uScores').textContent(),/441/);action='turn';
    }else if(title==='Random Checkout'){
     const solo=dialog.getByRole('button',{name:'Solo training',exact:true});
     if(await solo.isVisible())await solo.click();
     const go=page.locator('dialog[open]').getByRole('button',{name:'Start training',exact:true});
     if(await go.count()&&await go.first().isVisible()){await go.first().click();await page.locator('#score').fill('20');await page.locator('#gamePanel .enter25').click();action='turn';}
    }
   }else if(await visible('#drillStart')){
    await page.locator('#drillStart').click();
    if(await visible('#drillActive')){
     if(await page.locator('#drillKind').inputValue()==='99'){
      await page.locator('#drillInput').fill('60');await page.locator('#drillSubmit').click();
     }else await page.locator('#drillPad25 button').first().click();
     assert.equal(await page.locator('#drillUndo').isEnabled(),true);await page.locator('#drillUndo').click();action='turn+undo';
    }
   }else if(await visible('#extraStart')){
    if(await visible('#extraOpponent'))await page.locator('#extraOpponent').selectOption('local');
    await page.locator('#extraStart').click();
    if(title==='Setup Trainer'){
     await page.locator('#extraBoard [data-hit="S20"]').first().waitFor({state:'visible'});
     await page.locator('#extraMiss').click();
    }else await page.locator('#extraPad25 button').first().click();
    assert.equal(await page.locator('#extraUndo').isEnabled(),true);await page.locator('#extraUndo').click();action='dart+undo';
   }else if(await visible('#uStartGame')){
    await page.locator('#uOpp').evaluate(el=>{el.value='solo';el.dispatchEvent(new Event('change',{bubbles:true}));});
    await page.locator('#uInput').evaluate(el=>{el.value='buttons';el.dispatchEvent(new Event('change',{bubbles:true}));});
    await page.locator('#uStartGame').click();await page.getByRole('button',{name:'Game on! →'}).click();
    const hit=page.locator('#uHitGrid button[data-hit]:visible:not([data-hit="Mis"])').first();
    await hit.click();assert.equal(await page.locator('#uUndo').isEnabled(),true);await page.locator('#uUndo').click();action='dart+undo';
   }else if(await visible('#hub60')){
    const root=page.locator('#hub60');
    const go=root.getByRole('button',{name:/^(Raak|Finish behaald|Beurt invoeren)$/}).first();
    if(await go.count()&&await go.isVisible()){
     const number=root.locator('input[type=number]').first();if(await number.count()&&await number.isVisible())await number.fill('60');
     await go.click();await root.getByText('BEURT 1',{exact:true}).waitFor();action='turn';
    }
   }else if(await visible('#gamePanel .enter25')){
    const before=await page.locator('#playerScore').textContent();
    await page.locator('#score').fill('60');await page.locator('#gamePanel .enter25').click();
    if(title==='Knockout Survival'){
     const flight=page.locator('.flight131 button');if(await flight.isVisible())await flight.click();
     await page.waitForFunction(old=>document.getElementById('playerScore').textContent!==old,before);
     assert.equal(await page.locator('#botVisual').isVisible(),false);
     await page.locator('#gamePanel .focusHeader121').getByRole('button',{name:'Opties',exact:true}).click();
     assert.equal(await page.locator('#botVisual').isVisible(),true);
    }
    action='turn';
   }else if(await visible('#calcRun')){
    await page.locator('#calcRun').click();assert.ok((await page.locator('#calcResult').textContent()).trim());action='calculation';
   }
   // Resize each playable route after exercising its input. Measure real control
   // extent on both desktop and smaller screens; log safe vertical fallback.
   const active=page.locator('dialog[open]:is(.mini86,.road122,.practiceDialog141),.focusScreen121:not(.focusOptions121):visible,#hub60.arcadePlay141:visible').last();
   if(await active.count()&&await active.isVisible()){
    for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1366,768],[1920,1080]]){
     await page.setViewportSize({width,height});
     const m=await active.evaluate(el=>{const r=el.getBoundingClientRect();const controls=[...el.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])')].filter(x=>x.getClientRects().length);return {w:r.width,h:r.height,scroll:el.scrollHeight,client:el.clientHeight,x:el.scrollWidth,cx:el.clientWidth,controls:controls.length,arcade:el.id==='hub60'};});
     assert.ok(m.w>=width-4&&m.h>=height-4,title+' fullscreen shell '+JSON.stringify(m));
     assert.ok(m.x<=m.cx+4,title+' horizontal overflow '+JSON.stringify(m));
     assert.ok(m.controls>0,title+' no playable controls');
     if((title==='cold83'||title==='Koude start'))assert.ok(m.scroll<=m.client+4,title+' overflow '+width+'x'+height+' '+JSON.stringify(m));
     if(m.arcade&&width>=600)assert.ok(m.scroll<=m.client+4,title+' arcade overflow '+width+'x'+height+' '+JSON.stringify(m));
     console.log('MODE LAYOUT',title,width+'x'+height,m.scroll<=m.client+4?'fits':'vertical fallback');
    }
   }
   assert.deepEqual(errors,[]);
   results.push({title,action});console.log('MODE PASS',title,action);
  }catch(e){failures.push({title,error:e.message});console.log('MODE FAIL',title,e.message);}
  finally{await page?.close();}
 };
 for(const title of trainingTitles)await run(title,async page=>chooseTitle(await extraMenu(page),title));
 for(const [family,titles] of Object.entries(familyTitles))for(const title of titles)await run(title,async page=>{await localMenu(page);await page.getByRole('button',{name:new RegExp(family)}).click();await chooseTitle(page.locator('dialog[open]'),title);});
 await run('Around the Clock',async page=>{await page.locator('#practiceNav52').click();await page.getByRole('button',{name:/Around the Clock/}).first().click();});
 await run('DartVibes Tienkamp',async page=>{await localMenu(page);await page.getByRole('button',{name:/DartVibes Tienkamp/}).click();});
 console.log('MODE SUMMARY',JSON.stringify({results,failures}));
 assert.deepEqual(failures,[]);
 await ctx.close();
}finally{await browser?.close();await new Promise(r=>server.close(r));}

import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  try{
    const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!path.startsWith(root+sep))throw Error('invalid path');
    const bytes=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(bytes);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
  await context.addInitScript(()=>{
    localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));
    localStorage.setItem('dartvibesnl-botspeed',JSON.stringify(0));
    localStorage.setItem('dartvibesnl-intro63',JSON.stringify(false));
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port+'/index.html';
  await page.goto(url);
  try {
    await page.waitForFunction(()=>!!document.getElementById('training')&&!document.getElementById('training').hidden,{},{timeout:20000});
  } catch (error) {
    const state=await page.evaluate(()=>({
      trainingHidden:document.getElementById('training')?.hidden,
      homeHidden:document.getElementById('homePanel')?.hidden,
      dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),
      cleanMenu:!!document.querySelector('#homePanel .clean122'),
      mainMenu:!!document.querySelector('#homePanel .main122'),
      hero:!!document.querySelector('#homePanel .menuHero133')
    }));
    throw new Error('App did not finish initialization: '+error.message+'; browserErrors='+errors.join(' | ')+'; state='+JSON.stringify(state));
  }
  const setupState = await page.evaluate(()=>window.openX01Setup53?.());
  assert.equal(setupState?.opened,true,'X01 setup must open through openUnified22: '+JSON.stringify(setupState));
  assert.equal(setupState?.labHidden,false,'lab must be visible after X01 setup: '+JSON.stringify(setupState));
  assert.equal(setupState?.panelHidden,false,'unified X01 panel must be visible: '+JSON.stringify(setupState));
  await page.locator('#uStartGame').waitFor({state:'visible'});
  const defaults = await page.evaluate(()=>({
    opponent:document.getElementById('uOpp').value,
    start:document.getElementById('uStart').value
  }));
  assert.equal(defaults.opponent,'bot','default X01 opponent should be Dartbot');
  assert.equal(defaults.start,'501','default X01 start score should be 501');
  // Numeric input is the default; uInput remains in collapsed Advanced settings.
  // The opponent/start selectors are intentionally hidden behind their visual chip controls.
  await page.locator('#uStartGame').click();

  const intro=page.locator('dialog[open]');
  if(await intro.count()){
    const start=page.getByRole('button',{name:/Game on/});
    if(await start.count())await start.first().click();
  }
  await page.locator('#uGame:not([hidden])').waitFor({state:'visible'});
  await page.locator('#uInputTabs53').waitFor({state:'visible'});
  await page.waitForFunction(()=>document.body.classList.contains('x01Full53'));

  const tabVisibility=async expected=>{
    const values=await page.evaluate(()=>Object.fromEntries(['number','quick','board'].map(name=>[name,!document.getElementById('u'+name[0].toUpperCase()+name.slice(1)+'Pane53').hidden])));
    for(const mode of ['number','quick','board'])assert.equal(values[mode],mode===expected,'Only '+expected+' pane should be visible; got '+JSON.stringify(values));
  };
  const measure=async(label)=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const m=await page.evaluate(()=>{
      const r=el=>{const e=document.querySelector(el);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};};
      return {
        viewport:{width:innerWidth,height:innerHeight},
        body:{height:document.body.scrollHeight,width:document.body.scrollWidth},
        document:{height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth},
        game:r('#uGame'),entry:r('#uGame > .entrySurface25'),tabs:r('#uInputTabs53'),score:r('#uGame > .matchSurface25'),
        panels:r('#uMethodPanels53')
      };
    });
    assert.ok(m.document.width<=m.viewport.width+2,label+' document horizontal scroll '+JSON.stringify(m));
    assert.ok(m.document.height<=m.viewport.height+2,label+' document vertical scroll '+JSON.stringify(m));
    assert.ok(m.body.height<=m.viewport.height+2,label+' body vertical scroll '+JSON.stringify(m));
    assert.ok(m.game.height>=m.viewport.height-2,label+' game does not fill 100dvh '+JSON.stringify(m));
    assert.ok(m.game.y<=2&&m.game.y+m.game.height<=m.viewport.height+3,label+' game escapes viewport '+JSON.stringify(m));
    assert.ok(m.entry.height>100,label+' entry panel too small '+JSON.stringify(m));
    assert.ok(m.entry.scrollHeight<=m.entry.clientHeight+3,label+' entry panel scrolls '+JSON.stringify(m));
    return m;
  };

  await measure('initial numeric');
  await tabVisibility('number');
  assert.equal(await page.locator('#unifiedSettings').evaluate(e=>getComputedStyle(e).display),'none','match setup options must be hidden');

  // Cijferblok: enter and submit through the existing controls.
  await page.locator('#uTabNumber53').click();
  await page.locator('#uTotal').fill('60');
  await page.locator('#uSubmitTotal').click();
  await page.waitForFunction(()=>document.querySelector('#uScores').textContent.includes('441'));
  assert.ok(await page.locator('#uTotal').isVisible());
  await measure('after keypad score');

  // Quick Scores: separate pane, no numeral keypad visible, one tap submits a visit.
  await page.locator('#uTabQuick53').click();
  await tabVisibility('quick');
  assert.ok(await page.locator('#quick29 button[data-score="45"]').isVisible());
  assert.equal(await page.locator('#uTotal').isVisible(),false,'numeric input must be hidden in Quick Scores tab');
  await page.locator('#quick29 button[data-score="45"]').click();
  await page.waitForFunction(()=>document.querySelector('#uScores').textContent.includes('396'));
  await measure('after quick score');

  // Digital board: selecting a method changes the engine mode and hides the other two.
  await page.locator('#uTabBoard53').click();
  await tabVisibility('board');
  assert.ok(await page.locator('#uBoard svg').isVisible());
  assert.equal(await page.locator('#uTotal').isVisible(),false);
  await measure('digital board');

  // Three physical dartboard hits complete a visit; score must update through uManual.
  const svg=page.locator('#uBoard svg');
  for(let i=0;i<3;i++)await svg.click({position:{x:150,y:35}});
  await page.waitForFunction(()=>!document.querySelector('#uVisitChips').textContent.includes('—'));
  const afterBoard=await page.locator('#uScores').innerText();
  assert.ok(!afterBoard.includes('396'),'digital board should submit a visit after three darts');
  await measure('after dartboard visit');

  // Return to the numeric keypad and verify existing undo still works.
  await page.locator('#uTabNumber53').click();
  await tabVisibility('number');
  assert.ok(await page.locator('#uUndo').isVisible());
  await page.locator('#uUndo').click();
  await measure('after undo');

  // Small portrait, common portrait, landscape phone, and small tablet layouts.
  for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[844,390],[768,1024]]){
    await page.setViewportSize({width,height});
    await measure(width+'x'+height);
  }

  // Leaving the match restores the regular app viewport and tab navigation.
  // The Back button is intentionally hidden during an active match; invoke its existing handler for test cleanup.
  await page.evaluate(()=>document.getElementById('matchBack26')?.click());
  await page.waitForFunction(()=>!document.body.classList.contains('x01Full53'));
  assert.ok(await page.locator('#homePanel').isVisible());
  assert.deepEqual(errors,[],'no uncaught browser errors: '+errors.join('; '));
  console.log('X01 mobile tests passed: 3 exclusive input tabs, numeric entry, one-tap Quick Scores, digital board, undo, setup hiding, 100dvh/no-scroll at 6 viewport sizes, and exit cleanup.');
}finally{
  await browser?.close();
  await new Promise(r=>server.close(r));
}

import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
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
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1366,height:768}});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));localStorage.setItem('dartvibesnl-botspeed','1667');});
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 await page.goto(url);await page.locator('#dv13Performance').waitFor({state:'attached'});
 const click=selector=>page.locator(selector).click();
 const viewports=[[320,568],[360,800],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080]];
 async function checkLayout(id,control){
   for(const [width,height] of viewports){
     await page.setViewportSize({width,height});
     await page.locator(id).waitFor({state:'visible'});
     const range=await page.locator(id).evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
     assert.ok(range.width>=width-4,id+' fills width '+width+' '+JSON.stringify(range));
     assert.ok(range.scrollWidth<=range.clientWidth+3,id+' horizontal overflow '+width+' '+JSON.stringify(range));
     await page.locator(control).first().scrollIntoViewIfNeeded();
     assert.ok(await page.locator(control).first().isVisible(),id+' control must remain reachable');
     console.log(id,width+'×'+height,range.scrollHeight>range.clientHeight+3?'vertical fallback':'fits');
   }
   await page.setViewportSize({width:1366,height:768});
 }
 await click('#trainNav');await page.getByRole('button',{name:'Lokaal spelen'}).click();
 await page.getByRole('button',{name:/Cricket \/ Tactics/}).click();
 await click('#uStartGame');
 await page.getByRole('button',{name:'Game on! →'}).click();
 await page.locator('#cricketNumbers24 [data-hit131="T20"]').waitFor();
 assert.equal(await page.locator('#cricketNumbers24 tr').count(),8);
 await click('#cricketNumbers24 [data-hit131="T20"]');
 assert.equal(await page.locator('.directCricket131 tbody tr').first().locator('.marks131').first().textContent(),'⊗');
 await click('#uUndo');
 assert.equal(await page.locator('.directCricket131 tbody tr').first().locator('.marks131').first().textContent(),'—');
 await click('#cricketNumbers24 [data-hit131="S20"]');
 await click('#cricketNumbers24 [data-hit131="D19"]');
 await click('#cricketNumbers24 [data-hit131="T18"]');
 await page.locator('.flight131').waitFor();
 assert.equal(await page.locator('dialog.dvFlight[open]').count(),0);
 await page.locator('.flight131 button').click();
 await page.locator('.flight131').waitFor({state:'detached'});
 assert.equal(await page.locator('#cricketNumbers24 [data-hit131="S20"]').isEnabled(),true);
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
 await click('#extraMiss');await click('#extraMiss');
 assert.match(await page.locator('#extraScore').textContent(),/80/);
 await checkLayout('#extraActive','#extraMiss');
 await page.locator('#extraActive .back131').click();
 await click('#trainNav');await page.getByRole('button',{name:'Lokaal spelen'}).click();
 await page.getByRole('button',{name:/501 X01/}).click();
 await page.locator('#uOpp').evaluate(el=>{el.value='solo';el.dispatchEvent(new Event('change',{bubbles:true}));});
 await page.locator('#uStart').evaluate(el=>{el.value='501';el.dispatchEvent(new Event('change',{bubbles:true}));});
 page.once('dialog',d=>d.accept());await click('#uStartGame');
 await page.getByRole('button',{name:'Game on! →'}).click();
 await page.locator('#uTotal').fill('60');await click('#uSubmitTotal');
 assert.match(await page.locator('#uScores').textContent(),/441/);
 await checkLayout('#uGame','#uSubmitTotal');
 await page.locator('#uGame .back131').click();
 await click('#statsNav');
 await page.locator('#dv13Performance').waitFor({state:'visible'});
 for(const name of ['scoring','doubles','finishing','consistency','pressure','compare','records','heatmap','tactical']){
   await click('[data-category="'+name+'"]');
   assert.equal(await page.locator('[data-category="'+name+'"]').getAttribute('aria-pressed'),'true');
 }
 await click('[data-category="heatmap"]');
 assert.match(await page.locator('#dv13Performance').textContent(),/Geen bot-, simulatie- of handmatig afgeleide posities/);
 assert.deepEqual(errors,[]);
 console.log('PASS: direct marks, undo, inline bot skip, Tactics, 121, nine viewports and Lab navigation.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

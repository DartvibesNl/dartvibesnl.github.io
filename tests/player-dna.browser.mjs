import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const engineName=process.env.BROWSER_ENGINE||'chromium',engine=createRequire(import.meta.url)('playwright')[engineName];
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await engine.launch({headless:true,...(engineName==='chromium'?{args:['--no-sandbox']}: {})});
 const page=await browser.newPage({viewport:{width:1366,height:768},acceptDownloads:true});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.locator('#dv13Performance').waitFor({state:'attached'});
 await page.evaluate(()=>{
  localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));
  localStorage.setItem('dv63-profiles',JSON.stringify([{id:'other',name:'Test'}]));
  const date=new Date().toLocaleDateString('nl-NL');
  const logs=Array.from({length:5},(_,i)=>({id:'dna-'+i,kind:'x01',start:501,date,score:501,darts:18,win:true,checkout:41,ruleIn:'straight',ruleOut:'double',winnerIndex:0,opponent:'Bot',aims:[],bounces:0,hits:[],players:[{name:'Test',start:501,points:501,darts:18,maxes:0,checkout:41,visits:[140,60,60,100,100,41].map(score=>({score,n:3}))},{name:'Bot',start:501,points:420,darts:18,maxes:0,visits:Array.from({length:6},()=>({score:70,n:3}))}],pressure30:true,doubleAttempts:4,doubleHits:1,visits:[140,60,60,100,100,41].map(score=>({score,n:3}))}));
  localStorage.setItem('dartvibesnl-history-coach22',JSON.stringify({logs,favorites:[],playlist:[],prep:{},match:null}));
 });
 await page.reload();
 const open=async()=>{await page.locator('#statsNav').click();await page.locator('[data-category="dna"]').click();await page.locator('#dv142DNA').waitFor({state:'visible'});};
 await open();const dna=page.locator('#dv142DNA');
 assert.match(await dna.innerText(),/6\/6 vaardigheden/);assert.match(await dna.locator('.dv142-ovr strong').textContent(),/^\d+$/);
 assert.equal(await dna.locator('.dv142-measure:not(.dv142-missing)').first().isVisible(),false);
 await dna.locator('#dv142Evidence').check();assert.equal(await dna.locator('.dv142-measure:not(.dv142-missing)').first().isVisible(),true);await dna.locator('#dv142Evidence').uncheck();
 const raw=await page.evaluate(()=>localStorage.getItem('dartvibesnl-history-coach22'));
 await dna.locator('#dv142Period').selectOption('week');
 await dna.locator('#dv144Theme').selectOption('blue');assert.equal(await dna.locator('.dv142-card').first().evaluate(e=>e.style.getPropertyValue('--dna-accent')),'#85c9ff');assert.match(await dna.locator('#dv146Career').innerText(),/Simulaties tellen niet mee/);
 assert.equal(await dna.locator('.dv143-barline').count(),6);await dna.locator('#dv143Metric').selectOption('scoring');assert.match(await dna.locator('.dv143-barline').last().innerText(),/5 legs/);assert.ok(await dna.locator('#dv143Insights button').first().isVisible());
 await dna.locator('#dv142Compare').check();assert.equal(await dna.locator('.dv142-card').count(),2);assert.equal(await dna.locator('.dv143-delta').count(),7);
 await dna.getByRole('button',{name:'‹ Vorige'}).click();assert.equal(await dna.locator('.dv142-ovr strong').first().textContent(),'—');
 await dna.getByRole('button',{name:'Volgende ›'}).click();assert.match(await dna.locator('.dv142-ovr strong').first().textContent(),/^\d+$/);
 await dna.locator('#dv142Filter').selectOption('training');assert.equal(await dna.locator('.dv142-ovr strong').first().textContent(),'—');
 await dna.locator('#dv142Filter').selectOption('all');
 const download=page.waitForEvent('download');await dna.getByRole('button',{name:/Download spelerskaart/}).click();assert.equal((await download).suggestedFilename(),'DartVibesNL-Player-DNA.png');
 for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1366,768],[1920,1080]]){
  await page.setViewportSize({width,height});
  const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('#dv142DNA *')].filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().right>innerWidth+2).slice(0,15).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),right:Math.round(e.getBoundingClientRect().right)}))}));
  assert.ok(layout.scroll<=width+2,'DNA horizontal overflow '+width+' '+JSON.stringify(layout));assert.deepEqual(layout.overflow,[],'DNA elements beyond viewport '+width);
 }
 await page.reload();await open();assert.equal(await dna.locator('#dv142Period').inputValue(),'week');assert.equal(await dna.locator('#dv142Compare').isChecked(),true);assert.equal(await dna.locator('#dv143Metric').inputValue(),'scoring');assert.equal(await dna.locator('#dv144Theme').inputValue(),'blue');
 assert.equal(await page.evaluate(()=>localStorage.getItem('dartvibesnl-history-coach22')),raw);
 await page.locator('#homeNav').click();await page.getByText('Meer darttools',{exact:true}).click();await page.locator('#moreTools15').getByText('Wedstrijdkaart maken',{exact:true}).click();
 const picker=page.locator('#resultPicker151');await picker.getByRole('button',{name:/Test vs Bot/}).first().click();const card=page.locator('#resultCard15');
 await card.waitFor();const result=await card.getByRole('textbox',{name:'Resultaat als tekst'}).inputValue();assert.match(result,/Opgeslagen legs/);assert.match(result,/Speler 1/);assert.doesNotMatch(result,/Test|Bot/);
 await card.getByRole('button',{name:'Sluiten',exact:true}).click();assert.equal(await page.evaluate(()=>localStorage.getItem('dartvibesnl-history-coach22')),raw);

 await page.evaluate(()=>localStorage.setItem('dv63-active-profile',JSON.stringify('other')));await page.reload();await open();assert.equal(await dna.locator('#dv142Period').inputValue(),'month');assert.equal(await dna.locator('.dv142-ovr strong').textContent(),'—');assert.ok(await dna.locator('.dv142-missing').first().isVisible());
 assert.deepEqual(errors,[]);console.log('PASS: Player DNA evidence, period/history/filter, comparison, export, six viewports, persistence/isolation and no score writes.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

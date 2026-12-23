import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const engineName=process.env.BROWSER_ENGINE||'chromium';
const engine=createRequire(import.meta.url)('playwright')[engineName];
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream'});res.end(await readFile(path));}catch{res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await engine.launch({headless:true,...(engineName==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}:{})});
 const page=await browser.newPage({viewport:{width:360,height:740}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));let acceptDialog=true;page.on('dialog',d=>acceptDialog?d.accept():d.dismiss());
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 await page.goto(url);await page.locator('#dv13Performance').waitFor({state:'attached'});
 await page.evaluate(()=>{localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));localStorage.setItem('dv63-profiles',JSON.stringify([{id:'other',name:'Test'}]));});await page.reload();
 const open=async()=>{await page.locator('#statsNav').click();await page.locator('#dv13Performance').getByRole('button',{name:'Personal Coach',exact:true}).click();await page.locator('#dv14Input').waitFor();};
 const ask=async text=>{await page.locator('#dv14Input').fill(text);await page.locator('#dv14Send').click();};
 await open();await ask('Mijn pijlen gaan laag in het bord');assert.match(await page.locator('#dv14Messages').innerText(),/achterkant/);
 await page.reload();await open();await ask('Onder de triple 20');assert.match(await page.locator('#dv14Messages').innerText(),/derde/);await ask('Vooral de derde pijl');assert.match(await page.locator('#dv14Messages').innerText(),/Verander nog geen materiaal/);
 for(const width of [320,360,768,1366]){await page.setViewportSize({width,height:740});assert.ok(await page.evaluate(()=>{const e=document.querySelector('#dv14Chat');return e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1;}),'overflow '+width);}
 await ask('Wat is de aftand naar de bull naar de oche?');const facts=page.locator('#dv14Messages .dv14-coach').last();assert.match(await facts.innerText(),/2,93 m/);assert.match(await facts.innerText(),/2,37 m/);assert.ok(await facts.locator('a[href^="https://"]').count());
 await ask('En softtip?');assert.match(await page.locator('#dv14Messages .dv14-coach').last().innerText(),/2,44 m/);
 await ask('Hoe gooi ik 170 uit?');assert.match(await page.locator('#dv14Messages .dv14-coach').last().innerText(),/T20 → T20 → Bull/);
 await ask('<img src=x onerror=alert(1)>');assert.equal(await page.locator('#dv14Messages img').count(),0);
 const key='dartvibesnl-coachchat14-default';const original=await page.evaluate(k=>localStorage.getItem(k),key);assert.ok(original);
 await page.evaluate(()=>localStorage.setItem('dv63-active-profile',JSON.stringify('other')));await page.reload();await open();assert.doesNotMatch(await page.locator('#dv14Messages').innerText(),/Onder de triple/);await ask('dubbels');await page.getByRole('button',{name:'Wis gesprek'}).click();assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),original);assert.equal(await page.evaluate(()=>localStorage.getItem('dartvibesnl-coachchat14-other')),null);
 await page.evaluate(()=>localStorage.setItem('dv63-active-profile',JSON.stringify('default')));await page.reload();await open();assert.match(await page.locator('#dv14Messages').innerText(),/Onder de triple/);
 await page.locator('#dv13Goal').selectOption('doubles');assert.equal(await page.locator('#dv13Coach .dv13-game-list button').count(),3);assert.deepEqual(errors,[]);
 await ask('Ik heb vandaag een toernooi, wat kan ik oefenen?');assert.match(await page.locator('#dv14Messages').innerText(),/Voor je toernooi/);
 assert.equal(await page.locator('#dv14Tournament').getByRole('button',{name:'Ging slecht'}).count(),0);
 // Simulate reopening on the next local calendar day without changing the runner clock.
 await page.evaluate(k=>{const c=JSON.parse(localStorage.getItem(k));c.tournament.day--;localStorage.setItem(k,JSON.stringify(c));},key);
 await page.reload();await open();assert.match(await page.locator('#dv14Messages').innerText(),/Hoe ging je toernooi/);
 await page.locator('#dv14Tournament').getByRole('button',{name:'Ging slecht'}).click();assert.match(await page.locator('#dv14Messages').innerText(),/Waar ging het vooral mis/);
 await page.locator('#dv14Tournament').getByRole('button',{name:'Dubbels',exact:true}).click();assert.match(await page.locator('#dv14Messages').innerText(),/Bob’s 27/);
 const planKey='dartvibesnl-history-intelligence132';
 await page.locator('#dv14Tournament').getByRole('button',{name:'Opslaan in Mijn trainingsplan'}).click();
 const plan=await page.evaluate(k=>localStorage.getItem(k),planKey);assert.equal(JSON.parse(plan).goal,'doubles');assert.match(JSON.parse(plan).evidence[0],/Zelfgerapporteerde/);
 acceptDialog=false;await page.locator('#dv14Tournament').getByRole('button',{name:'Opslaan in Mijn trainingsplan'}).click();assert.equal(await page.evaluate(k=>localStorage.getItem(k),planKey),plan);acceptDialog=true;
 await page.reload();await open();assert.equal(await page.locator('#dv14Tournament').getByRole('button',{name:'Ging slecht'}).count(),0);assert.match(await page.locator('#dv14Tournament').innerText(),/Voorgesteld plan: dubbels/);assert.deepEqual(errors,[]);
 console.log('PASS: tournament preparation, next-day follow-up, debrief and confirmed plan persistence.');
 console.log('PASS: coach conversation, persistence, profile isolation, delete, safe rendering, 4 viewport widths, legacy coach.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
assert.ok(process.env.DARTVIBES_BASELINE,'Provide a checkout of the released 15.1 baseline');
const baseline=resolve(process.env.DARTVIBES_BASELINE),current=resolve('.');
let root=baseline,browser;
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  const file=path===root?resolve(root,'index.html'):path;
  if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',key='dartvibesnl-history-coach22';
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1366,height:768}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const load=async()=>page.locator('#dv13Performance').waitFor({state:'attached'});
 const save=async()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const score=async(n,rest)=>{await page.locator('#uTotal').fill(String(n));await page.locator('#uSubmitTotal').click();assert.match(await page.locator('#uScores').textContent(),new RegExp(String(rest)));};
 const back=async()=>{await page.locator('#uGame .back131').click();await page.locator('#homeNav').click();};
 const resume=async(rest)=>{await page.getByRole('button',{name:'Wedstrijd hervatten',exact:true}).first().click();assert.match(await page.locator('#uScores').textContent(),new RegExp(String(rest)));};
 await page.goto(url);await load();assert.match(await page.title(),/15\.1/);
 await page.evaluate(async()=>{
  const {createCareer}=await import('/career-engine.js');
  localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));
  localStorage.setItem('dartvibesnl-history',JSON.stringify([{id:'old',mode:'501',points:501,darts:21,win:true,finish:40,date:new Date().toLocaleDateString('nl-NL')}]));
  localStorage.setItem('dartvibesnl-career50-v1',JSON.stringify(createCareer({name:'Test',country:'Nederland',min:40,max:50,start:501})));
  localStorage.setItem('dartvibesnl-history-p-other',JSON.stringify([{id:'other',mode:'501',points:501,darts:24}]));
  localStorage.setItem('unrelated-stability-key','keep');
  await navigator.serviceWorker.register('./sw60.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;
 });
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.reload();await load();
 const preserved=['dartvibesnl-history','dartvibesnl-career50-v1','dartvibesnl-history-p-other','unrelated-stability-key'];
 const snapshot=()=>page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),preserved);
 await page.locator('#trainNav').click();
 await page.getByRole('button',{name:'Lokaal spelen'}).click();
 await page.getByRole('button',{name:/501 X01/}).click();
 for(const [id,value] of [['#uOpp','solo'],['#uStart','501'],['#uInput','number']])await page.locator(id).evaluate((e,v)=>{if([...e.options].some(o=>o.value===v))e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));},value);
 await page.locator('#uStartGame').click();await page.getByRole('button',{name:'Game on! →'}).click();
 await score(60,441);const old=await save(),before=await snapshot(),oldCaches=await page.evaluate(()=>caches.keys());
 assert.equal(old.match.players[0].rest,441);
 assert.ok(oldCaches.some(k=>k.startsWith('dartvibes60-')));
 root=current;
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
 await page.locator('#update101').waitFor({state:'attached',timeout:45000});
 assert.match(await page.title(),/15\.1/);assert.match(await page.locator('#uScores').textContent(),/441/);
 const upgradedCaches=await page.evaluate(()=>caches.keys());
 assert.ok(upgradedCaches.includes('dartvibes60-v161a1'));assert.ok(oldCaches.some(k=>upgradedCaches.includes(k)&&k.startsWith('dartvibes60-')));
 await back();await page.locator('#update101').click();await page.waitForFunction(()=>document.title.includes('16.1'));await load();
 assert.deepEqual(await snapshot(),before);assert.equal((await save()).match.id,old.match.id);await resume(441);
 await back();await context.setOffline(true);await page.goto(url+'?utm_source=offline-test');await load();assert.match(await page.title(),/16\.1/);
 await resume(441);await score(45,396);await back();await page.reload();await load();await resume(396);
 assert.equal((await save()).match.players[0].rest,396);
 assert.ok(!(await page.evaluate(async()=>(await (await caches.open('dartvibes60-v161a1')).keys()).map(r=>r.url))).some(u=>u.includes('offline-test')));
 await context.setOffline(false);
 await page.evaluate(k=>{window.originalSet151=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name===k)throw new DOMException('Test quota','QuotaExceededError');return window.originalSet151.call(this,name,value);};},key);
 await score(60,336);await page.locator('#saveWarning151').waitFor({state:'visible'});assert.equal((await save()).match.players[0].rest,396);
 await page.evaluate(()=>{Storage.prototype.setItem=window.originalSet151;});await score(60,276);
 assert.equal((await save()).match.players[0].rest,276);assert.equal(await page.locator('#saveWarning151').count(),0);
 assert.deepEqual(await snapshot(),before);assert.deepEqual(errors,[]);
 console.log('15.1 → 15.2: live upgrade preserves old saves; offline resume and storage failure recovery passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

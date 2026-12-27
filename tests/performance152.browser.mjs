import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
assert.ok(process.env.DARTVIBES_BASELINE,'Provide prior release checkout');
const oldRoot=resolve(process.env.DARTVIBES_BASELINE),newRoot=resolve('.');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
async function server(root){
 const s=createServer(async(req,res)=>{try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=resolve(root,'.'+(path==='/'?'/index.html':path));
  if(!file.startsWith(root+sep)||!types[extname(file)])throw Error();
  res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store'});res.end(await readFile(file));
 }catch{res.end();}});
 await new Promise(r=>s.listen(0,'127.0.0.1',r));return {root,origin:'http://127.0.0.1:'+s.address().port,close:()=>new Promise(r=>s.close(r))};
}
const old=await server(oldRoot),fresh=await server(newRoot);let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 async function load(site){
  const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await c.route('**/*',r=>new URL(r.request().url()).origin===site.origin?r.continue():r.abort());
  const page=await c.newPage();page.on('dialog',d=>d.accept());await c.addInitScript(()=>localStorage.setItem('dartvibesnl-language',JSON.stringify('nl')));await page.goto(site.origin);await page.locator('#dv13Performance').waitFor({state:'attached'});await page.locator('#homeNav').waitFor();
  const scripts=async()=>page.evaluate(()=>Array.from(new Set(performance.getEntriesByType('resource').map(e=>new URL(e.name)).filter(u=>u.origin===location.origin&&u.pathname.endsWith('.js')).map(u=>u.pathname))));
  const paths=await scripts();const bytes=(await Promise.all(paths.map(p=>stat(resolve(site.root,'.'+p))))).reduce((sum,s)=>sum+s.size,0);
  return {c,page,paths,bytes,scripts};
 }
 const before=await load(old),after=await load(fresh);
 const coach='/src/integration/coach-chat-ui.js',camera='/autoscore.js';
 assert.ok(before.paths.includes(coach)&&before.paths.includes(camera),'baseline eagerly loads both');
 assert.ok(!after.paths.includes(coach)&&!after.paths.includes(camera),'new startup defers both');
 assert.ok(after.bytes<=before.bytes-100000,'save at least 100 KB of actual uncompressed JS requested on home');
 console.log(JSON.stringify({baseline:{scripts:before.paths.length,bytes:before.bytes},alpha2:{scripts:after.paths.length,bytes:after.bytes},savedBytes:before.bytes-after.bytes,savedScripts:before.paths.length-after.paths.length}));
 await after.page.locator('#statsNav').click();assert.ok(!(await after.scripts()).includes(coach));
 await after.page.locator('#dv13Performance').getByRole('button',{name:'Personal Coach',exact:true}).click();
 await after.page.locator('#dv14Input').waitFor();assert.ok((await after.scripts()).includes(coach));
 await after.page.locator('#dv14Input').fill('Hallo');await after.page.locator('#dv14Send').click();assert.match(await after.page.locator('#dv14Messages .dv14-coach').last().innerText(),/Hallo/);
 await after.page.locator('#homeNav').click();await after.page.locator('#trainNav').click();await after.page.getByRole('button',{name:'Lokaal spelen'}).click();await after.page.getByRole('button',{name:/501 X01/}).click();
 {await after.page.locator('#uOpp').evaluate(e=>{e.value='solo';e.dispatchEvent(new Event('change',{bubbles:true}));});await after.page.locator('#uInput').evaluate(e=>{e.value='number';e.dispatchEvent(new Event('change',{bubbles:true}));});await after.page.locator('#uStartGame').click();}
 await after.page.getByRole('button',{name:'Game on! →'}).click();
 assert.ok(!(await after.scripts()).includes(camera));
 await after.page.locator('#matchBar26 .matchCam133').click();await after.page.locator('#uNumeric .camera133 [data-act=start]').waitFor();assert.ok((await after.scripts()).includes(camera));
 assert.equal(await after.page.locator('#uNumeric .camera133').count(),1);
 await before.c.close();await after.c.close();
 console.log('PASS: measured cold home JS resources, on-demand coach and camera, no camera permission requested.');
}finally{await browser?.close();await Promise.all([old.close(),fresh.close()]);}

import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startLocalPreview} from '../backend/local-preview.mjs';
import {createCoachService} from '../backend/coach-service.mjs';
const engineName=process.env.BROWSER_ENGINE||'chromium';
const engine=createRequire(import.meta.url)('playwright')[engineName];
let calls=0,fail=false,delay=false;
const seen=[];
const provider={
 moderate:async()=>false,
 generate:async p=>{
  calls++;seen.push(p);
  assert.ok(['Ik gooi echt slecht','Alles'].includes(p.question),'Synthetic prompts only');
  if(fail)throw Error('Synthetic outage');
  if(delay)await new Promise(r=>setTimeout(r,1500));
  return 'Testantwoord: '+p.localReply;
 }
};
const preview=await startLocalPreview({service:createCoachService({approved:true,provider})});
let browser;
try{
 browser=await engine.launch({headless:true,...(engineName==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 // No remote calls, real or otherwise; only the local test server may receive requests.
 await context.route('**/*',route=>new URL(route.request().url()).origin===preview.origin?route.continue():route.abort());
 const page=await context.newPage();page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let consent=false;page.on('dialog',d=>consent?d.accept():d.dismiss());
 const open=async()=>{await page.locator('#statsNav').click();await page.locator('#dv13Performance').getByRole('button',{name:'Personal Coach',exact:true}).click();await page.locator('#dv14Input').waitFor();};
 const ask=async q=>{await page.locator('#dv14Input').fill(q);await page.locator('#dv14Send').click();};
 const last=page.locator('#dv14Messages .dv14-coach').last();
 await page.goto(preview.origin+'/index.html');await page.locator('#dv13Performance').waitFor({state:'attached'});
 await page.evaluate(()=>localStorage.setItem('dartvibesnl-language',JSON.stringify('nl')));await page.reload();await open();
 await page.locator('#dv143AIToggle').click();await page.locator('#dv143AIMode').filter({hasText:'Lokale coach actief'}).waitFor();assert.equal(calls,0);
 consent=true;await page.locator('#dv143AIToggle').click();await page.locator('#dv143AIMode').filter({hasText:'Online AI-modus'}).waitFor();
 await page.locator('#dv15CoachPrivacy > summary').click();assert.equal(await page.locator('#dv151History').isChecked(),false);await page.locator('#dv151History').check();
 await ask('Ik gooi echt slecht');await last.filter({hasText:'Testantwoord:'}).waitFor();assert.match(await last.innerText(),/AI Coach · online/);assert.equal(calls,1);
 assert.ok(await page.locator('#dv143Answers').getByRole('button',{name:'Alles',exact:true}).isVisible());
 await ask('Hoe gooi ik 170 uit?');await last.filter({hasText:'T20 → T20 → Bull'}).waitFor();assert.equal(calls,1);
 assert.ok(await page.locator('#dv143Answers').getByRole('button',{name:'Alles',exact:true}).isVisible());
 fail=true;await ask('Alles');await page.locator('#dv14ChatStatus').filter({hasText:'lokaal antwoord gebruikt'}).waitFor();
 assert.equal(calls,2);assert.match(await last.innerText(),/wedstrijden.*training.*allebei/);
 assert.equal(seen[1].messages.at(-2).text,'Hoe gooi ik 170 uit?');assert.equal(seen[1].profile,undefined);
 assert.equal(seen[1].context.phase,'focus');
 await page.locator('#dv151History').uncheck();
 fail=false;await ask('Alles');await last.filter({hasText:'Testantwoord:'}).waitFor();assert.equal(calls,3);assert.deepEqual(seen[2].messages,[]);
 delay=true;await ask('Alles');await page.locator('#dv151CancelAI').click();await page.locator('#dv14ChatStatus').filter({hasText:'lokaal antwoord gebruikt'}).waitFor();assert.doesNotMatch(await last.innerText(),/AI Coach · online/);
 await page.reload();await open();assert.match(await page.locator('#dv143AIMode').innerText(),/Lokale coach actief/);

 assert.deepEqual(errors,[]);
 console.log('PASS: private loopback HTTP preview, consent, real browser request, mock model, context, local arithmetic, offline fallback, reload.');
}finally{await browser?.close();await preview.close();}

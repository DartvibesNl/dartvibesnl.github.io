import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {startLocalPreview} from '../backend/local-preview.mjs';
const engineName=process.env.BROWSER_ENGINE||'chromium',engine=createRequire(import.meta.url)('playwright')[engineName];const server=await startLocalPreview();let browser;
try{browser=await engine.launch({headless:true,...(engineName==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}:{})});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.goto(server.origin);await page.locator('#dv13Performance').waitFor({state:'attached'});await page.evaluate(()=>localStorage.setItem('dartvibesnl-language',JSON.stringify('nl')));await page.reload();
 assert.equal(await page.locator('html').getAttribute('data-dart-view'),'easy');
 assert.deepEqual(await page.locator('[data-home-tile]').evaluateAll(nodes=>nodes.map(n=>n.dataset.homeTile)),['training','coach','stats']);
 assert.equal(await page.locator('#moreTools15').evaluate(e=>e.open),false);
 assert.equal(await page.locator('#splash90').evaluate(e=>getComputedStyle(e).display),'none');
 // Global search opens established routes from Easy mode, and local feedback
 // never writes a profile or automatically includes match details.
 await page.locator('#moreNav121').click();
 await page.locator('dialog.cleanMore122[open]').getByRole('button',{name:'Zoeken',exact:true}).click();
 const search=page.locator('dialog.command61[open]');
 await search.getByRole('searchbox').fill('achtercamera zoom');
 await search.getByRole('button',{name:/Camera AutoScore/}).waitFor();
 await search.getByRole('searchbox').fill('nietbestaandezoekterm');assert.equal(await search.locator('.commandResult61').count(),0);
 await search.getByRole('searchbox').fill('bug suggestie');await search.getByRole('searchbox').press('Enter');
 const feedback=page.locator('#feedback152'),beforeFeedback=await page.evaluate(()=>JSON.stringify(localStorage));
 await feedback.getByRole('button',{name:'Kopieer feedback'}).waitFor();assert.equal(await feedback.getByRole('button',{name:'Kopieer feedback'}).isEnabled(),false);
 await feedback.getByLabel('Onderwerp').selectOption('Camera');
 await feedback.getByLabel('Wat gebeurde er?',{exact:true}).fill('Zoom reageert niet.');
 const preview=feedback.getByLabel('Voorbeeld van je feedback');
 assert.match(await preview.inputValue(),/Onderwerp: Camera/);assert.doesNotMatch(await preview.inputValue(),/Technische info|Spelcontrole/);
 await feedback.getByLabel('Schermformaat en online/offline toevoegen (optioneel)').check();assert.match(await preview.inputValue(),/Technische info:/);
 for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:740});assert.ok(await feedback.evaluate(e=>e.scrollWidth<=e.clientWidth+2));}
 await page.setViewportSize({width:390,height:844});await feedback.getByRole('button',{name:'Sluiten',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),beforeFeedback);

 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/src/integration/platform15-ui.js'))),false,'specialist UI is not loaded on home');
 assert.deepEqual(await page.locator('#moreTools15 > h2').allTextContents(),['Spelen & toernooien','Training & coach','Statistieken & analyse','Materiaal & camera']);
 await page.locator('#trainNav').click();
 const play=page.locator('#homePanel .dv14-play-menu');
 await play.waitFor();assert.equal(await play.locator(':scope > details.more122').count(),1);
 await play.locator('#moreTools15 > summary').click();
 assert.equal(await play.locator('#moreTools15').getByText('Instellingen',{exact:true}).count(),1);
 await play.locator('#moreTools15').getByText('Instellingen',{exact:true}).click();
 for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:740});const nav=page.locator('#profile .profileTabs63');assert.ok(await nav.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.equal(await nav.getByRole('button').count(),4);}
 await page.locator('#profile .profileTabs63').getByRole('button',{name:'App & data',exact:true}).click();assert.equal(await page.locator('#profile .installShortcut64').isVisible(),false);
 assert.equal(await page.locator('#profile .profileTabs63 [aria-current=page]').innerText(),'App & data');
 await page.locator('#homeNav').click();
 await page.locator('#moreNav121').click();
 const more=page.locator('dialog.cleanMore122[open]');
 for(const name of ['Ontdekken','PDC Centre','Wrapped','Tools'])assert.equal(await more.getByText(name,{exact:true}).count(),0);
 assert.equal(await more.getByText('Camera AutoScore',{exact:true}).count(),1);
 assert.equal(await more.getByText('DartVibes Lab',{exact:true}).count(),1);
 const sponsorBefore=await page.evaluate(()=>JSON.stringify(localStorage));const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Over DartVibesNL & sponsoring'}).click();const sponsor=await popupPromise;
 await sponsor.getByRole('heading',{name:'Samenwerkingen'}).waitFor();
 for(const width of [320,390,768,1366]){await sponsor.setViewportSize({width,height:740});assert.ok(await sponsor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'sponsor overflow '+width);}
 assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),sponsorBefore);
 assert.match(await sponsor.locator('main').innerText(),/geen openbaar zakelijk contactadres/);
 await sponsor.close();await page.locator('dialog.cleanMore122[open]').getByRole('button',{name:'Sluiten',exact:true}).click();

 await page.locator('#moreNav121').click();await page.getByRole('button',{name:'Uitgebreide weergave inschakelen'}).click();assert.equal(await page.locator('html').getAttribute('data-dart-view'),'advanced');assert.equal(await page.locator('[data-home-tile]').count(),6);
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-dart-view'),'advanced');
 await page.evaluate(()=>localStorage.setItem('dv63-active-profile',JSON.stringify('easy-test')));await page.reload();assert.equal(await page.locator('html').getAttribute('data-dart-view'),'easy');
 await page.evaluate(()=>localStorage.setItem('dv63-active-profile',JSON.stringify('default')));await page.reload();assert.equal(await page.locator('html').getAttribute('data-dart-view'),'advanced');
 await page.locator('#moreNav121').click();await page.getByRole('button',{name:'Eenvoudige weergave inschakelen'}).click();assert.equal(await page.locator('html').getAttribute('data-dart-view'),'easy');
 assert.equal(await page.locator('[data-home-tile]').count(),3);
 await page.locator('#moreNav121').click();await page.getByText('Back-up en installatie',{exact:true}).click();
 await page.locator('#dataEntry151').getByRole('button',{name:'Back-ups en feedback openen'}).click();
 const data=page.locator('#dataPanel');await data.waitFor({state:'visible'});assert.equal(await data.locator('#backupExport').count(),1);assert.equal(await data.locator('#foundationLink').count(),1);
 await page.locator('#homeNav').click();await page.getByText('Meer darttools',{exact:true}).click();await page.locator('#moreTools15').getByText('Wedstrijdkaart maken',{exact:true}).click();
 const picker=page.locator('#resultPicker151');await picker.getByText('Nog geen opgeslagen X01-legs met spelersgegevens.').waitFor();await picker.getByRole('button',{name:'Sluiten',exact:true}).click();
 await page.locator('#homeNav').click();
 await page.locator('#statsNav').click();const legacyStats=page.locator('#statsLegacy15');assert.equal(await legacyStats.evaluate(e=>e.open),false);await legacyStats.locator(':scope > summary').click();await legacyStats.getByRole('button',{name:'Geschiedenis',exact:true}).click();assert.ok(await legacyStats.getByText('Match Archive',{exact:true}).isVisible());
 await page.locator('#dv13Performance').getByRole('button',{name:'Personal Coach',exact:true}).click();assert.equal(await page.locator('#coachLegacy15').evaluate(e=>e.open),false);await page.locator('#dv14Input').waitFor();
 await page.locator('#homeNav').click();
 await page.getByRole('button',{name:'Start hier',exact:true}).click();const intro=page.locator('#launchIntro15');await intro.getByRole('button',{name:'Speel 501',exact:true}).waitFor();const beforeDemo=await page.evaluate(()=>JSON.stringify(localStorage));await intro.getByRole('button',{name:'Demonstratie',exact:true}).click();const demo=page.locator('#demo15');await demo.getByRole('slider').fill('5');assert.match(await demo.innerText(),/0 over/);await demo.getByRole('button',{name:'Performance Lab',exact:true}).click();assert.match(await demo.innerText(),/100.20/);await demo.getByRole('button',{name:'Coach',exact:true}).click();assert.match(await demo.innerText(),/geen live AI-antwoord/);await demo.getByRole('button',{name:'Sluiten',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),beforeDemo);
 await page.getByText('Meer darttools',{exact:true}).click();await page.getByRole('button',{name:'Werpvideo Lab'}).click();const throwLab=page.locator('#throwLab15');await throwLab.getByRole('button',{name:'Markeer loslaten'}).click();assert.match(await throwLab.innerText(),/Open eerst een video/);await throwLab.getByRole('button',{name:'Sluiten',exact:true}).click();
 await page.getByRole('button',{name:'Eigen training maken'}).click();await page.getByRole('button',{name:'Eigen scoringchallenge →',exact:true}).click();const creator=page.locator('#hub60');await creator.getByLabel('Naam',{exact:true}).fill('Exact 60');await creator.getByLabel('Doelscore').fill('60');await creator.getByLabel('Regel').selectOption('exact');await creator.getByLabel('Beurten',{exact:true}).fill('2');await creator.getByRole('button',{name:'Opslaan',exact:true}).click();await creator.getByRole('button',{name:'Spelen',exact:true}).click();await creator.getByLabel('Beurtscore').fill('60');await creator.getByRole('button',{name:'Beurt invoeren'}).click();await creator.getByLabel('Beurtscore').fill('100');await creator.getByRole('button',{name:'Beurt invoeren'}).click();assert.match(await creator.innerText(),/2\/2 beurten · 1 punten/);await page.locator('#homeNav').click();
 await page.getByRole('button',{name:'Startscherm aanpassen',exact:true}).click();const customize=page.locator('dialog[open]').filter({hasText:'Startscherm aanpassen'});
 await customize.getByLabel('Smart Rivals',{exact:true}).check();await customize.getByLabel('Dart Academy',{exact:true}).check();await customize.getByLabel('Camera AutoScore',{exact:true}).uncheck();await customize.getByRole('button',{name:'Smart Rivals omhoog',exact:true}).click();await customize.getByRole('button',{name:'Opslaan',exact:true}).click();
 await page.reload();await page.locator('[data-home-tile="rivals"]').waitFor();assert.equal(await page.locator('[data-home-tile="camera"]').count(),0);
 await page.locator('[data-home-tile="rivals"]').click();const rival=page.locator('dialog[open]').filter({hasText:'Smart Rivals'});await rival.getByRole('button',{name:'Gelijkwaardig · 45 AVG',exact:true}).click();assert.equal(await page.locator('#uBotLevel').inputValue(),'6');await page.locator('#homeNav').click();
 await page.locator('[data-home-tile="academy"]').click();const academy=page.locator('#hub60');await academy.getByRole('button',{name:'Spelregels',exact:true}).click();await academy.locator('.card60').filter({hasText:'Cricket'}).getByRole('button',{name:'3',exact:true}).click();assert.match(await academy.innerText(),/1 \/ 14 lessen behaald/);await page.locator('#homeNav').click();
 await page.getByText('Meer darttools',{exact:true}).click();await page.getByRole('button',{name:'Materiaal vergelijken'}).click();const d=page.locator('#platform15');await d.waitFor();assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/src/integration/platform15-ui.js'))),true);
 for(const [brand,model,weight] of [['Test A','One','24'],['Test B','Two','22']]){await d.getByRole('button',{name:'Set toevoegen'}).click();assert.equal(await d.locator('form details').evaluate(e=>e.open),false);await d.getByLabel('Merk',{exact:true}).first().fill(brand);await d.getByLabel('Model',{exact:true}).fill(model);await d.getByLabel('Gewicht (g)',{exact:true}).first().fill(weight);await d.getByLabel('Eigen grip (1–5)').fill('4');await d.getByRole('button',{name:'Opslaan',exact:true}).click();}
 assert.equal(await d.getByRole('checkbox',{name:'Vergelijken'}).count(),2);for(const box of await d.getByRole('checkbox',{name:'Vergelijken'}).all())await box.check();assert.match(await d.innerText(),/overeenkomst/);
 await d.getByRole('button',{name:'Toernooi',exact:true}).click();await d.getByText('Mijn toernooien (0)',{exact:true}).click();await d.getByLabel('Naam toernooi').fill('Testtoernooi');await d.getByLabel('Datum',{exact:true}).fill('2027-01-03');await d.getByRole('button',{name:'Evenement opslaan'}).click();await d.getByText('Testtoernooi',{exact:true}).waitFor();await d.getByLabel('Spelers (bijnaam)').fill('A\nB\nC');await d.getByRole('button',{name:'Maak poule'}).click();assert.equal(await d.getByRole('button',{name:'Bewaar uitslag'}).count(),3);await d.locator('.p15-item').filter({hasText:'Ronde 1'}).locator('input').first().fill('3');await d.locator('.p15-item').filter({hasText:'Ronde 1'}).locator('input').last().fill('1');await d.getByRole('button',{name:'Bewaar uitslag'}).first().click();assert.equal(await d.getByRole('button',{name:'Ranglijst',exact:true}).count(),0);assert.match(await d.innerText(),/1\/1 winst/);await d.getByRole('button',{name:'Toernooi overzicht (TV)'}).click();assert.match(await d.innerText(),/opgeslagen tussenstand/);await d.getByRole('button',{name:'Terug naar beheer'}).click();await d.getByRole('button',{name:'Analyse',exact:true}).click();assert.match(await d.innerText(),/Wedstrijdanalyse/);await d.getByRole('button',{name:'Live stats & TV',exact:true}).click();assert.match(await d.innerText(),/Match Stats Live/);for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:740});assert.ok(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1));}await d.getByRole('button',{name:'Sluiten',exact:true}).click();await page.reload();await page.getByText('Meer darttools',{exact:true}).click();await page.getByRole('button',{name:'Materiaal vergelijken'}).click();await d.waitFor({state:'visible'});assert.equal(await d.getByRole('checkbox',{name:'Vergelijken'}).count(),2);await d.getByRole('button',{name:'Toernooi',exact:true}).click();await d.getByText('Mijn toernooien (1)',{exact:true}).click();await d.getByText('Testtoernooi',{exact:true}).waitFor();await d.getByRole('button',{name:'Materiaal',exact:true}).click();await d.getByRole('button',{name:'A/B materiaaltest',exact:true}).click();await page.locator('#dv14EquipmentForm').waitFor({state:'visible'});assert.deepEqual(errors,[]);console.log('PASS: platform tabs, comparison, local tournament standings, reload and responsive dialog.');
}finally{await browser?.close();await server.close();}

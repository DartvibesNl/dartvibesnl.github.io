import test from 'node:test';
import assert from 'node:assert/strict';
import {playerDNA,dnaRange,previousDNA,checkedDNA} from '../src/analysis/player-dna.js';
import {dayOf} from '../src/analysis/performance.js';
import {buildProjection} from '../src/data/migration.js';
import {coachTurn,emptyChat} from '../src/analysis/coach-chat.js';
const today=dayOf('2026-12-24');
const l=(id,extra={})=>({id,profileId:'default',origin:'legacy-local',mode:'x01',start:501,ruleIn:'straight',ruleOut:'double',team:false,points:501,darts:18,win:true,date:'2026-12-22',doubleAttempts:4,doubleHits:1,gameType:'match',decider:true,...extra});
const rows=Array.from({length:5},(_,i)=>l('l'+i));
const visits=rows.flatMap(r=>[140,60,60,100,100,41].map((score,index)=>({id:r.id+'-'+index,legId:r.id,profileId:'default',index,score,dartCount:3})));
const sample={legs:rows,visits};
test('calendar periods, custom validation, historical navigation',()=>{
 assert.deepEqual(dnaRange({period:'week'},today),{from:dayOf('2026-12-21'),to:today});
 assert.deepEqual(dnaRange({period:'month',offset:1},today),{from:dayOf('2026-11-01'),to:dayOf('2026-11-30')});
 assert.equal(dnaRange({period:'year'},today).from,dayOf('2026-01-01'));
 assert.deepEqual(dnaRange({period:'all'},today),{from:null,to:null});
 assert.throws(()=>dnaRange({period:'custom',from:'2026-12-25',to:'2026-12-26'},today));
 assert.equal(previousDNA({period:'custom',from:'2026-12-21',to:'2026-12-24'},today).from,'2026-12-17');
 assert.equal(checkedDNA({offset:-2,filter:'bad'}).offset,0);
});
test('all six ratings derived only from sufficient recorded evidence',()=>{
 const before=JSON.stringify(sample),r=playerDNA(sample,'default',{period:'week'},today);
 assert.equal(r.known,6);assert.ok(r.overall>=0&&r.overall<=100);assert.equal(r.skills.doubles.count,20);assert.equal(r.skills.pressure.rating,100);assert.equal(r.skills.finishing.count,10);assert.equal(r.skills.setup.count,10);assert.equal(JSON.stringify(sample),before);
 const empty=playerDNA({},'default',{},today);assert.equal(empty.overall,null);assert.equal(empty.known,0);
});
test('scope, dates, duplicates, unknown classification and simulation excluded',()=>{
 const s={legs:[...rows,l('other',{profileId:'other'}),l('sim',{origin:'career-digital'}),l('old',{date:'2026-11-20'}),l('unknown',{date:null,gameType:null}),l('training',{gameType:'training'}),l('duplicate'),l('duplicate')],visits};
 assert.equal(playerDNA(s,'default',{period:'week',filter:'match'},today).legs,5);
 assert.equal(playerDNA(s,'default',{period:'week',filter:'training'},today).legs,1);
 assert.equal(playerDNA(s,'default',{period:'all'},today).legs,8);
 assert.equal(playerDNA(s,'other',{period:'all'},today).legs,1);
 assert.equal(playerDNA(s,'default',{period:'week'},today).skills.pressure.count,6);
 assert.equal(playerDNA({legs:rows},'default',{},today).skills.finishing.rating,null);
});
test('projection tags documented actual solo, match and decider evidence',()=>{
 const row={id:'a',kind:'x01',start:501,darts:15,score:501,win:true,checkout:61,ruleIn:'straight',ruleOut:'double',players:[{},{}],pressure30:true};
 const p=buildProjection([{key:'dartvibesnl-history-coach22',value:JSON.stringify({logs:[row,{...row,id:'b',players:[{}]}]})}]);
 assert.equal(p.legs[0].gameType,'match');assert.equal(p.legs[0].decider,true);assert.equal(p.legs[1].gameType,'training');assert.equal(p.legs[1].decider,null);
});
test('greetings and compound input, DNA questions, tournament and health preserved',()=>{
 let r=coachTurn(emptyChat(),'Hallo!',null,today);assert.match(r.chat.messages.at(-1).text,/Hallo!/);
 r=coachTurn(r.chat,'Hallo coach, ik gooi 55 gemiddeld',null,today);assert.equal(r.chat.reportedAverage.value,55);
 r=coachTurn(r.chat,'Goedemorgen',null,today);assert.match(r.chat.messages.at(-1).text,/Hallo!/);
 r=coachTurn(r.chat,'Wat is mijn Player DNA deze week?',null,today,{development:{profile:'default',snapshot:sample}});assert.match(r.chat.messages.at(-1).text,/5 vergelijkbare 501-legs/);
 r=coachTurn(emptyChat(),'Hallo, ik heb pijn tijdens het darten',null,today);assert.match(r.chat.messages.at(-1).text,/pauzeer/);
});
test('history and comparisons never interpret missing data or another scoring basis as zero',async()=>{
 const {compareDNA,dnaHistory}=await import('../src/analysis/player-dna.js');
 const current=playerDNA(sample,'default',{period:'week'},today),previous=playerDNA(sample,'default',{period:'week',offset:1},today);
 assert.equal(compareDNA(current,previous).overall,null);assert.equal(compareDNA(current,previous).skills.scoring.difference,null);
 const same=compareDNA(current,current);assert.equal(same.overall,0);assert.equal(same.skills.scoring.difference,0);
 const otherBasis={...current,skills:{...current.skills,scoring:{...current.skills.scoring,basis:'avg'}}};
 assert.equal(compareDNA(current,otherBasis).skills.scoring.reason,'Andere meetbasis');
 assert.equal(compareDNA(current,otherBasis).overall,null);
 assert.equal(compareDNA(current,{...current,filter:'training'}),null);
 const series=dnaHistory(sample,'default',{period:'week'},today);
 assert.equal(series.length,6);assert.equal(series[0].report.overall,null);assert.equal(series.at(-1).report.overall,current.overall);
 assert.equal(dnaHistory(sample,'default',{period:'all'},today).at(-1).settings.period,'month');
});
test('training focus and coach questions use recorded ratings and existing games',async()=>{
 const {dnaFocus}=await import('../src/analysis/player-dna.js');
 const r=playerDNA(sample,'default',{period:'week'},today),f=dnaFocus(r);
 assert.ok(f.low.rating<f.high.rating);assert.ok(f.game);assert.equal(dnaFocus(playerDNA({},'default',{},today)),null);
 const opts={development:{profile:'default',snapshot:sample}};
 const advice=coachTurn(emptyChat(),'Wat moet ik trainen volgens mijn Player DNA?',null,today,opts);
 assert.match(advice.chat.messages.at(-1).text,/meetbare DNA-vaardigheden/);assert.equal(advice.game,f.game);
 const change=coachTurn(emptyChat(),'Is mijn Player DNA beter dan vorige week?',null,today,opts);
 assert.match(change.chat.messages.at(-1).text,/Nog geen vergelijkbare ratings/);
});
test('style and card settings do not invent evidence or break old preferences',async()=>{
 const {dnaStyle}=await import('../src/analysis/player-dna.js');
 assert.equal(dnaStyle(playerDNA({},'default',{},today)).label,'Stijl nog onbekend');
 const report=playerDNA(sample,'default',{period:'week'},today);
 assert.equal(dnaStyle(report).known,6);
 assert.equal(checkedDNA({cardTheme:'blue'}).cardTheme,'blue');assert.equal(checkedDNA({cardTheme:'bad'}).cardTheme,'auto');
 const partial={skills:{scoring:{rating:80},doubles:{rating:50},finishing:{rating:30}}};
 assert.match(dnaStyle(partial).detail,/Voorlopig/);assert.equal(dnaStyle(partial).label,'Power Scorer');
 partial.skills.doubles.rating=80;assert.equal(dnaStyle(partial).label,'Meerdere sterke onderdelen');
});
test('plan proposals use shared plan and do not write data; career count stays separate',()=>{
 const snapshot={...sample,careerResults:[{profileId:'default',origin:'career-digital',record:{a:'P'}},{profileId:'default',origin:'career-physical-entry',record:{b:'P'}},{profileId:'other',origin:'career-digital',record:{a:'P'}}]};
 const options={development:{snapshot,profile:'default'}},before=JSON.stringify(snapshot);
 let r=coachTurn(emptyChat(),'Maak een trainingsplan voor dubbels',null,today,options);
 assert.equal(r.planGoal,'doubles');assert.deepEqual(r.games,['bob','121','solo']);assert.match(r.chat.messages.at(-1).text,/niet vanzelf vervangen/);
 r=coachTurn(r.chat,'Heeft carrière simulatie invloed op mijn DNA rating?',null,today,options);
 assert.match(r.chat.messages.at(-1).text,/1 digitale resultaten/);assert.match(r.chat.messages.at(-1).text,/5 vergelijkbare 501-legs/);
 assert.equal(JSON.stringify(snapshot),before);
});

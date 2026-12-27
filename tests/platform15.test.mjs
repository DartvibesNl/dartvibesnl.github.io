import {test} from 'node:test';import assert from 'node:assert/strict';
import {equipmentEntry,equipmentRows,equipmentMatch,createRoundRobin,recordResult,standings,readPlatform,savePlatform,matchIntelligence,liveMatchStats,resultCardData,tournamentEvent} from '../src/analysis/platform15.js';
const a=equipmentEntry({id:'a',brand:'Test A',model:'One',weight:24,grip:4,price:50,list:'owned',position:'rear'});
const b=equipmentEntry({id:'b',brand:'Test B',model:'Two',weight:22,grip:4,price:'',list:'test',position:'rear'});
test('catalogue exact filters and unknown price sorted last; no fabricated numbers',()=>{assert.equal(b.price,null);assert.deepEqual(equipmentRows([b,a],{sort:'price'}).map(x=>x.id),['a','b']);assert.deepEqual(equipmentRows([a,b],{brand:'Test B',grip:4,weight:22}).map(x=>x.id),['b']);assert.equal(equipmentMatch(a,b,['grip','position']).score,100);assert.equal(equipmentMatch(a,b,['length']).score,null);assert.equal(equipmentMatch(a,b,['grip','weight']).score,90);});
test('local tournament round robin, bye, board waves and correction',()=>{let t=createRoundRobin(['A','B','C','D','E'],2,3);assert.equal(t.matches.length,10);assert.equal(new Set(t.matches.map(m=>[m.a,m.b].sort().join())).size,10);for(const r of new Set(t.matches.map(m=>m.round))){const round=t.matches.filter(m=>m.round===r);assert.equal(new Set(round.flatMap(m=>[m.a,m.b])).size,round.length*2);}assert.throws(()=>recordResult(t,'m0',2,2));t=recordResult(t,'m0',3,1);assert.equal(standings(t)[0].wins,1);t=recordResult(t,'m0',1,3);assert.equal(standings(t).reduce((s,p)=>s+p.wins,0),1);assert.throws(()=>createRoundRobin(['A','a']));});
test('platform save per profile, preserves unrelated data and reloads valid result',()=>{const m=new Map([['legacy','original']]);const st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};const t=recordResult(createRoundRobin(['A','B'],1,3),'m0',3,0);savePlatform(st,'default',{version:1,equipment:[a,b],tournament:t});assert.equal(readPlatform(st,'default').tournament.matches[0].score[0],3);assert.equal(readPlatform(st,'other').equipment.length,0);assert.equal(m.get('legacy'),'original');assert.throws(()=>savePlatform(st,'default',{version:1,equipment:[a,a]}));});
test('match intelligence and live stats avoid invented coverage',()=>{assert.deepEqual(matchIntelligence({legs:[],visits:[]},'default'),{legs:0,matches:0,early:null,late:null,finishes:[]});const s=liveMatchStats([{players:[{points:180,darts:9,visits:[{score:60,n:3},{score:60,n:3},{score:60,n:3}]}]}],0);assert.equal(s.avg,60);assert.equal(s.firstNine,60);assert.equal(s.doubles,null);assert.deepEqual(s.bands,[3,0,0,0]);});

test('result card defaults to anonymized names; records only completed legs and known stats',()=>{
 const game={players:[{name:'Private A'},{name:'Private B'}]},rows=[{winnerIndex:0,players:[{points:501,darts:15,checkout:81},{points:450,darts:15}]},{live:true,players:[{points:60,darts:3},{points:0,darts:0}]}];
 const card=resultCardData(game,rows);
 assert.equal(card.title,'Live tussenstand');assert.equal(card.completed,1);assert.deepEqual(card.players.map(p=>p.name),['Speler 1','Speler 2']);assert.deepEqual(card.players.map(p=>p.legs),[1,0]);assert.equal(card.players[0].highest,81);assert.equal(card.players[1].highest,null);assert.equal(resultCardData({...game,done:true},rows,true).players[0].name,'Private A');assert.equal(resultCardData({...game,archive:true},rows).title,'Opgeslagen legs');assert.equal(resultCardData(game,[]).players[0].avg,null);
});
test('180 count is restored only with complete nonnegative counters',()=>{
 const game={players:[{name:'A'}]},rows=[{winnerIndex:0,players:[{points:501,darts:15,maxes:1}]},{live:true,players:[{points:180,darts:3,maxes:1}]}];
 assert.equal(resultCardData(game,rows).players[0].maxes,2);
 assert.equal(resultCardData(game,[...rows,{players:[{points:60,darts:3}]}]).players[0].maxes,null);
 assert.equal(resultCardData(game,[]).players[0].maxes,null);
 assert.equal(resultCardData(game,[{players:[{maxes:0}]}]).players[0].maxes,0);
});

test('event journal migrates legacy saves, validates dates, preserves equipment and isolates profiles',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 savePlatform(storage,'old',{version:1,equipment:[a],tournament:null});
 const old=readPlatform(storage,'old');assert.deepEqual(old.events,[]);
 const e=tournamentEvent({id:'e1',title:'Open',date:'2027-01-03',result:'planned',note:'Round one'});
 savePlatform(storage,'old',{...old,events:[e]});
 assert.deepEqual(readPlatform(storage,'old').events,[e]);assert.deepEqual(readPlatform(storage,'old').equipment,[a]);assert.deepEqual(readPlatform(storage,'other').events,[]);
 assert.throws(()=>tournamentEvent({...e,date:'2027-02-31'}));assert.throws(()=>savePlatform(storage,'old',{...old,events:[e,e]}));
 assert.deepEqual(readPlatform(storage,'old').events,[e]);
});

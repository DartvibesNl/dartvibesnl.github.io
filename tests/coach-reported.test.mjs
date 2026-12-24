import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat,clearChat} from '../src/analysis/coach-chat.js';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-24');
const last=r=>r.chat.messages.at(-1).text;
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('specific user report, clarification, reload, target and actual drills',()=>{
 let r=coachTurn(emptyChat(),'Ik gooi 55 gemiddeld',null,day);assert.match(last(r),/55 gemiddeld/);assert.match(last(r),/wedstrijden of tijdens het trainen/);assert.equal(r.chat.reportedAverage.value,55);
 r=coachTurn(r.chat,'In wedstrijden',null,day);assert.equal(r.chat.reportedAverage.basis,'match');assert.match(last(r),/hoeveel legs/);
 const s=storage();saveChat(s,'default',r.chat);r=coachTurn(readChat(s,'default'),'8',null,day);assert.equal(r.chat.reportedAverage.legs,8);assert.match(last(r),/8 legs/);
 r=coachTurn(r.chat,'Ik wil naar 60',null,day);assert.equal(r.chat.reportedAverage.target,60);assert.match(last(r),/5 punten verschil/);
 r=coachTurn(r.chat,'Wat moet ik oefenen?',null,day);assert.deepEqual(r.games,['road122','bob']);
 r=coachTurn(r.chat,'Dubbels',null,day);assert.equal(r.game,'bob');assert.equal(r.chat.topic,'doubles');
 assert.equal(readChat(s,'other').reportedAverage,null);clearChat(s,'default');assert.equal(readChat(s,'default').reportedAverage,null);
});
test('decimals, self-reported change and actual stored data remain separate',()=>{
 const report={lab:{stats:{average:52.4,legs:12}}};
 let r=coachTurn(emptyChat(),'Ik gooi 55,5 gemiddeld',report,day);assert.match(last(r),/55,5 gemiddeld/);assert.match(last(r),/apart 52,4 gemiddeld over 12/);
 r=coachTurn(r.chat,'Ik gooi normaal 55 gemiddeld maar vandaag 40 gemiddeld',report,day);assert.equal(r.chat.reportedAverage.previous,55);assert.equal(r.chat.reportedAverage.value,40);assert.match(last(r),/15 punten lager/);assert.match(last(r),/geen trend/);
 r=coachTurn(r.chat,'Ik gooi 555 gemiddeld',report,day);assert.equal(r.chat.reportedAverage.value,40);assert.match(last(r),/tussen 0 en 180/);
 assert.equal(report.lab.stats.average,52.4);
});
test('goal-first, brief replies, normal calculations, tournament and health guards survive',()=>{
 let r=coachTurn(emptyChat(),'Ik wil 60 gemiddeld',null,day);assert.equal(r.chat.reportedAverage.target,60);assert.equal(r.chat.reportedAverage.value,null);
 r=coachTurn(r.chat,'55',null,day);assert.equal(r.chat.reportedAverage.value,55);assert.equal(r.chat.reportedAverage.target,60);
 r=coachTurn(r.chat,'Is dat goed?',null,day);assert.match(last(r),/55 gemiddeld/);
 r=coachTurn(r.chat,'Nieuw onderwerp',null,day);assert.equal(r.chat.reportedAverage,null);
 assert.match(last(coachTurn(emptyChat(),'Wat is mijn gemiddelde als ik 501 in 18 darts uitgooi?',null,day)),/83,50/);
 assert.match(last(coachTurn(emptyChat(),'Ik heb pijn maar ik gooi 55 gemiddeld',null,day)),/pauzeer/);
 const t=coachTurn(emptyChat(),'Ik heb morgen een toernooi en gooi 55 gemiddeld',null,day);assert.equal(t.chat.tournament.day,day+1);
});
test('does not turn a generic definition into a personal recorded average',()=>{
 const r=coachTurn(emptyChat(),'Wat betekent 55 gemiddeld?',null,day);assert.equal(r.chat.reportedAverage,null);assert.match(last(r),/per drie darts/);
 const simple=coachTurn(emptyChat(),'55 gemiddeld',null,day);assert.equal(simple.chat.reportedAverage.value,55);
});

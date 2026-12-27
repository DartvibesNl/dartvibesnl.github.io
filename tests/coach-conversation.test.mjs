import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat} from '../src/analysis/coach-chat.js';
import {dayOf} from '../src/analysis/performance.js';
const last=r=>r.chat.messages.at(-1).text;
const report={lab:{stats:{legs:12,average:52.4,firstNineAverage:61.5,doubleRate:25,doubleHits:5,doubleAttempts:20,highestFinish:121},legVariation:10},coach:{focus:'doubles',evidence:['5 van 20 dubbels.']}};
const day=dayOf('2026-12-24');
test('contrast, specific targets and contextual exercise rationale/alternative',()=>{
 let r=coachTurn(emptyChat(),'Mijn scoring gaat goed maar ik mis veel dubbels',report,day);
 assert.equal(r.chat.topic,'doubles');assert.equal(r.game,'bob');assert.match(last(r),/5\/20/);
 r=coachTurn(r.chat,'Vooral D16 en D20',report,day);assert.match(last(r),/D16 en D20/);
 r=coachTurn(r.chat,'Waarom juist die',report,day);assert.match(last(r),/pogingen en treffers per dubbel/);
 r=coachTurn(r.chat,'Die is saai',report,day);assert.equal(r.game,'map83');
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};saveChat(storage,'default',r.chat);
 r=coachTurn(readChat(storage,'default'),'Ik heb maar 8 minuten',report,day);assert.match(last(r),/8 minuten/);assert.match(last(r),/Dubbelkaart/);assert.equal(r.game,'map83');
 r=coachTurn(r.chat,'Waarom juist die',report,day);assert.match(last(r),/Dubbelkaart/);
 r=coachTurn(r.chat,'Die is saai',report,day);assert.equal(r.game,'double60');
 r=coachTurn(r.chat,'Nieuw onderwerp',report,day);assert.equal(r.chat.exercise,null);

});
test('checkout followups use verified routes and do not assume context after switching topics',()=>{
 const options={routeFor:(rest,n)=>rest===100&&n===2?['T20','D20']:rest===80&&n===2?['T20','D10']:rest===100&&n===3?['T20','D20']:null};
 let r=coachTurn(emptyChat(),'Hoe gooi ik 100 uit?',report,day,options);assert.match(last(r),/T20 → D20/);
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};saveChat(storage,'default',r.chat);
 r=coachTurn(readChat(storage,'default'),'En met 2 pijlen?',report,day,options);assert.match(last(r),/100 uitgooien met maximaal 2/);
 r=coachTurn(r.chat,'En 80?',report,day,options);assert.match(last(r),/80 uitgooien met maximaal 2/);
 r=coachTurn(r.chat,'En met 1 pijl?',report,day,options);assert.match(last(r),/niet uit te gooien/);
 r=coachTurn(r.chat,'Mijn dubbels gaan slecht',report,day,options);r=coachTurn(r.chat,'En 80?',report,day,options);assert.doesNotMatch(last(r),/80 uitgooien/);
});
test('saved notebook goal is used only when requested, not hallucinated; report missing data is explicit',()=>{
 const options={development:{notebook:{notes:[{kind:'Doel',text:'Dubbels beter raken'}]}}};
 let r=coachTurn(emptyChat(),'Maak een training op basis van mijn doelen',null,day,options);assert.match(last(r),/opgeslagen dartdoel/);assert.match(last(r),/geen betrouwbare/);assert.equal(r.game,'bob');
 r=coachTurn(r.chat,'Waar waren we?',report,day,options);assert.match(last(r),/actieve trainingsonderwerp is dubbels/);
 r=coachTurn(r.chat,'Beter',report,day,options);assert.match(last(r),/eigen terugblik/);
 r=coachTurn(emptyChat(),'Gebruik mijn doelen',report,day,{});assert.match(last(r),/nog geen opgeslagen dartdoel/);
});
test('main focus can be identified from natural reports while existing tournament and factual handling survive',()=>{
 let r=coachTurn(emptyChat(),'Ik gooi steeds 26',report,day);assert.match(last(r),/lage beurten/);assert.equal(r.chat.topic,'scoring');
 r=coachTurn(emptyChat(),'Ik ben zenuwachtig tijdens een wedstrijd',report,day);assert.match(last(r),/wedstrijdspanning/);
 r=coachTurn(emptyChat(),'Ik heb morgen een toernooi',report,day);r=coachTurn(r.chat,'Ging slecht',report,day+2);r=coachTurn(r.chat,'Scoring ging goed maar dubbels waren slecht',report,day+2);assert.equal(r.chat.tournament.goal,'doubles');
 r=coachTurn(emptyChat(),'Mijn arm doet pijn maar ik mis veel dubbels',report,day);assert.match(last(r),/pauzeer/);assert.equal(r.game,null);
});

test('common typo and ambiguous multiple goals are handled without guessing',()=>{
 let r=coachTurn(emptyChat(),'Ik mis veel dubels',report,day);assert.equal(r.game,'bob');assert.match(last(r),/Bedoel je dubbels/);
 r=coachTurn(emptyChat(),'Ik wil beter worden in dubbels en finishing',report,day);assert.match(last(r),/meerdere trainingsdoelen/);assert.equal(r.game,undefined);
 r=coachTurn(emptyChat(),'Waarom?',report,day);assert.doesNotMatch(last(r),/pogingen en treffers/);
});

test('personal stats distinguish complete coverage, zero, unknown and generic facts',()=>{
 const measured={...report,lab:{...report.lab,stats:{...report.lab.stats,firstNineLegs:8,completeLegs:9,maxes:3}}};
 for(const q of ['Hoeveel 180s heb ik gegooid?','Hoeveel 180’s heb ik?','Wat is mijn aantal 180s?']){
  const r=coachTurn(emptyChat(),q,measured,day);assert.match(last(r),/Geregistreerde 180’s: 3 in 9 van 12/);
 }
 const first=coachTurn(emptyChat(),'Hoe goed is mijn first 9?',measured,day);assert.match(last(first),/61,5 over 8/);
 for(const q of ['Hoeveel 180s heb ik gegooid?','Hoe goed is mijn first 9?'])assert.match(last(coachTurn(emptyChat(),q,report,day)),/onbekend/);
 const zero={...measured,lab:{stats:{...measured.lab.stats,maxes:0}}};assert.match(last(coachTurn(emptyChat(),'Hoeveel 180s heb ik gegooid?',zero,day)),/180’s: 0/);
 assert.match(last(coachTurn(emptyChat(),'Wat betekent first 9?',measured,day)),/eerste negen/);
 assert.match(last(coachTurn(emptyChat(),'Wat is mijn gemiddelde als ik 501 in 18 darts uitgooi?',measured,day)),/83,50/);
});
test('explains a verified impossible three-dart finish and acknowledges reported adjacent misses',()=>{
 let r=coachTurn(emptyChat(),'Waarom is 169 onmogelijk?',report,day);assert.match(last(r),/119/);assert.match(last(r),/129/);assert.equal(r.game,'calc');
 for(const q of ['Waarom is 162 onmogelijk?','Waarom is 168 een bogey?'])assert.match(last(coachTurn(emptyChat(),q,report,day)),/bogey/);
 r=coachTurn(emptyChat(),'Mijn darts zitten steeds in de 5 en 1',report,day);assert.match(last(r),/Mik je eigenlijk op de 20/);assert.match(last(r),/oorzaak niet vaststellen/);assert.equal(r.game,'road122');
});
test('legacy chat without selected exercise loads and unrelated topics cannot borrow a drill',()=>{
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 const old=emptyChat();delete old.exercise;saveChat(s,'default',old);assert.equal(readChat(s,'default').exercise,null);
 let r=coachTurn(emptyChat(),'Welke training past bij mij?',report,day);assert.equal(r.chat.exercise,'bob');
 r=coachTurn(r.chat,'Die is saai',report,day);assert.equal(r.chat.exercise,'map83');
 r=coachTurn(r.chat,'Mijn gemiddelde?',report,day);assert.equal(r.chat.topic,'scoring');assert.notEqual(r.chat.exercise,'map83');
});

test('brief follow-up retains the selected drill; no context asks for a focus',()=>{
 let r=coachTurn(emptyChat(),'Mijn scoring gaat goed maar ik mis veel dubbels',report,day);
 r=coachTurn(r.chat,'Hoe dan?',report,day);assert.equal(r.game,'bob');assert.match(last(r),/Bob/);
 r=coachTurn(emptyChat(),'Ik heb 8 minuten om te trainen',{},day);assert.match(last(r),/8 minuten/);assert.match(last(r),/scoring, dubbels of finishing/);
});
test('concrete next step uses game rules, including after reload',()=>{
 let r=coachTurn(emptyChat(),'Mijn scoring gaat goed maar ik mis veel dubbels',report,day);
 r=coachTurn(r.chat,'Hoe begin ik?',report,day);assert.equal(r.game,'bob');assert.match(last(r),/drie pogingen/);
 r=coachTurn(emptyChat(),'Ik wil beter worden in scoring',report,day);
 r=coachTurn(r.chat,'Hoe dan?',report,day);assert.equal(r.game,'road122');assert.match(last(r),/Single \+1/);
});

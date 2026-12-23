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
 r=coachTurn(r.chat,'Ik heb maar 8 minuten',report,day);assert.match(last(r),/8 minuten/);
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

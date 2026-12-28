import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat,chatKey} from '../src/analysis/coach-chat.js';
const day=20800,turn=(c,q)=>coachTurn(c,q,null,day),last=r=>r.chat.messages.at(-1).text;
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('normal average is a separate baseline, survives reload and supports informal replies',()=>{
 let r=turn(emptyChat(),'Ik gooi 55 gemidelt');assert.match(last(r),/normale niveau/);
 r=turn(r.chat,'45');assert.equal(r.chat.reportedAverage.normal,45);assert.equal(r.chat.reportedAverage.value,55);assert.match(last(r),/10 punten hoger/);
 const storage=store();saveChat(storage,'default',r.chat);
 r=turn(readChat(storage,'default'),'wedstrijden');r=turn(r.chat,'12');assert.equal(r.chat.reportedAverage.legs,12);assert.equal(r.chat.reportedAverage.normal,45);
 r=turn(r.chat,'meestal 60');assert.equal(r.chat.reportedAverage.value,55);assert.match(last(r),/5 punten lager/);
 r=turn(r.chat,'normaal -5');assert.equal(r.chat.reportedAverage.normal,60);assert.match(last(r),/tussen 0 en 180/);
});
test('custom timed session combines focus, respects time, supports shorter follow-up and saves no scores',()=>{
 let r=turn(emptyChat(),'maak een traingsschema');assert.match(last(r),/Hoeveel tijd/);
 r=turn(r.chat,'20');assert.match(last(r),/welk onderdeel/);
 const s=store();saveChat(s,'default',r.chat);
 r=turn(readChat(s,'default'),'dubbels en finishing');assert.deepEqual(r.games,['bob','121']);assert.equal(r.chat.session.minutes,20);assert.equal(r.planGoal,undefined);
 assert.equal([...last(r).matchAll(/• (\d+) min/g)].reduce((a,m)=>a+Number(m[1]),0),20);
 r=turn(r.chat,'korter');assert.equal(r.chat.session.minutes,10);assert.match(last(r),/10 min/);
 r=turn(r.chat,'scoring liever');assert.deepEqual(r.games,['road122']);
});
test('week plan, limited time and old saved chat compatibility',()=>{
 let r=turn(emptyChat(),'maak een weekplan voor scoring');r=turn(r.chat,'half uur');assert.match(last(r),/rustdagen/);assert.equal(r.chat.session.minutes,30);
 r=turn(emptyChat(),'maak een trainingsschema voor 2 minuten');r=turn(r.chat,'alles');assert.match(last(r),/2 minuten/);
 const storage=store(),old=emptyChat();delete old.session;storage.setItem(chatKey('default'),JSON.stringify(old));assert.equal(readChat(storage,'default').session,null);
});
test('pain, arm stiffness, tiredness and follow-up outrank game and tournament intent',()=>{
 for(const q of ['Mijn arm doet zeer','Ik heb last van mijn arm en morgen een toernooi','Mijn pols is stijf','Mijn schouder steekt','Ik heb een beetje last aan mijn elleboog','Ik ben moe']){
  let r=turn(emptyChat(),q);assert.equal(r.game,null,q);assert.equal(r.generativeEligible,false,q);assert.match(last(r),/pauze|stop/i,q);assert.equal(r.chat.session,null);
 }
 let r=turn(emptyChat(),'Mijn arm doet zeer');r=turn(r.chat,'Kan ik toch trainen?');assert.equal(r.game,null);assert.match(last(r),/volwassene/);
 r=turn(r.chat,'Maak een trainingsschema');assert.equal(r.game,null);assert.equal(r.games,undefined);
 r=turn(emptyChat(),'Ik heb last van mijn dubbels');assert.equal(r.game,'bob');
});
test('additional concrete dart questions receive relevant local advice',()=>{
 for(const [q,expected] of [
  ['Hoe moet ik mijn dartbord draaien?',/nummerring|draaien/],
  ['Wat als T20 geblokkeerd is?',/T19|57/],
  ['Ik wil oefenen zonder score',/doelvak|score/],
  ['Wat kan ik doen als de bot te sterk is?',/bot|niveau/]
 ])assert.match(last(turn(emptyChat(),q)),expected,q);
});

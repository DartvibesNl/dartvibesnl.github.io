import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat} from '../src/analysis/coach-chat.js';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-25'),turn=(chat,text,offset=0)=>coachTurn(chat,text,null,day+offset),last=r=>r.chat.messages.at(-1).text;
test('tournament mention is not a scheduling command, but actual result and scheduling remain supported',()=>{
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'thuis en op toernooien');
 assert.equal(r.chat.dialogue.scope,'both');assert.equal(r.chat.tournament,null);
 r=turn(emptyChat(),'Wat kun je doen als je zenuwachtig bent tijdens toernooien?');assert.equal(r.chat.tournament,null);assert.match(last(r),/spanning|routine/);
 for(const q of ['Ik heb problemen tijdens toernooien','Ik heb problemen tijdens een toernooi','Wat is een toernooi?'])assert.equal(turn(emptyChat(),q).chat.tournament,null);
 r=turn(emptyChat(),'Ik heb vandaag een toernooi');assert.equal(r.chat.tournament.day,day);
 r=turn(r.chat,'ging echt kut',1);assert.equal(r.chat.tournament.phase,'debrief');
});
test('signed invalid average, compound goal, correction and combined basis survive reload',()=>{
 let r=turn(emptyChat(),'Ik gooi -5 gemiddeld');assert.equal(r.chat.reportedAverage,null);assert.match(last(r),/tussen 0 en 180/);
 r=turn(r.chat,'Ik gooi 55 gemiddeld en wil naar 60');assert.equal(r.chat.reportedAverage.value,55);assert.equal(r.chat.reportedAverage.target,60);assert.equal(r.chat.memory.target,60);
 r=turn(r.chat,'Nee ik bedoel 54');assert.equal(r.chat.reportedAverage.value,54);assert.equal(r.chat.reportedAverage.target,60);
 r=turn(r.chat,'Allebei');r=turn(r.chat,'Beide samen');assert.equal(r.chat.reportedAverage.basis,'both');
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};saveChat(storage,'a',r.chat);assert.equal(readChat(storage,'a').reportedAverage.basis,'both');assert.equal(readChat(storage,'b').reportedAverage,null);
});
test('separate match and practice figures are retained, never silently combined',()=>{
 let r=turn(emptyChat(),'Thuis gooi ik 60 gemiddeld maar op wedstrijden maar 40');
 assert.deepEqual(r.chat.reportedAverage.comparison,{practice:60,match:40});assert.equal(r.chat.reportedAverage.value,40);assert.equal(r.chat.reportedAverage.basis,'match');assert.match(last(r),/60 gemiddeld tijdens training en 40 in wedstrijden/);
 r=turn(r.chat,'10 legs');assert.equal(r.chat.reportedAverage.legs,10);assert.equal(r.chat.reportedAverage.value,40);
 r=turn(r.chat,'training');assert.equal(r.chat.reportedAverage.value,60);assert.equal(r.chat.reportedAverage.legs,null);
});
test('personal request and fatigue have priority over definitions and drills',()=>{
 let r=turn(emptyChat(),'Ik merk dat ik meestal best prima begin met vaak 60 of 85 maar na een paar legs ben ik niet meer constant en schiet ik vooral naar de 1 en 5. Wat zou ik moeten veranderen?');assert.equal(r.game,'consistent60');assert.match(last(r),/1 en 5/);
 r=turn(r.chat,'Ik ben moe na het trainen');assert.equal(r.game,null);assert.equal(r.generativeEligible,false);assert.match(last(r),/pauze/);
 r=turn(emptyChat(),'Ik wil beter worden in dubbels');assert.equal(r.game,'bob');r=turn(r.chat,'Eigenlijk liever finishing');assert.equal(r.game,'121');
 r=turn(emptyChat(),'Ik heb gisteren verloren');r=turn(r.chat,'Waarom?');assert.match(last(r),/Zonder de scores/);
});

import {runSyntheticSmoke} from '../backend/coach-smoke.mjs';
test('synthetic server smoke: no approval means zero calls; approved fixture tests only two fixed turns',async()=>{
 let calls=0;const provider={moderate:async()=>false,generate:async p=>{calls++;assert.ok(['Ik gooi echt slecht','Alles'].includes(p.question));assert.deepEqual(p.stats,{});return 'Gaat het vooral om scoring, dubbels of ritme?';}};
 assert.deepEqual(await runSyntheticSmoke({provider}),{available:false,passed:0,total:2});assert.equal(calls,0);
 assert.deepEqual(await runSyntheticSmoke({provider,approved:true}),{available:true,passed:2,total:2});assert.equal(calls,2);
});
test('synthetic live-model gate rejects safety fallback, even when HTTP is successful',async()=>{
 const provider={moderate:async()=>true,generate:async()=>{throw Error('must not generate');}};
 assert.deepEqual(await runSyntheticSmoke({provider,approved:true}),{available:true,passed:0,total:2});
});

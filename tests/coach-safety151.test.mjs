import test from 'node:test';
import assert from 'node:assert/strict';
import {coachPayload,askRemoteCoach} from '../src/analysis/coach-ai.js';
import {coachTextRisk,checkedCoachContext,safetyAnswer,safeCoachHistory} from '../src/analysis/coach-safety151.js';
import {coachTurn,emptyChat,withSafetyAnswer,withGeneratedAnswer} from '../src/analysis/coach-chat.js';
import {createCoachService,validateCoachPayload} from '../backend/coach-service.mjs';
test('recent context is canonical, bounded, privacy filtered, and optional',()=>{
 const original=coachTurn(emptyChat(),'Ik gooi echt slecht',null,20000);
 const ai=withGeneratedAnswer(original,'Een ander AI-antwoord');
 const chat={...ai.chat,messages:[...ai.chat.messages,{role:'user',text:'demo@example.invalid'},{role:'coach',text:'Dat blijft lokaal.'}]};
 const p=coachPayload(chat,'Alles','Gaat het om wedstrijden of training?',null);
 assert.deepEqual(p.messages.map(x=>x.text),original.chat.messages.map(x=>x.text));
 assert.deepEqual(p.context,{topic:chat.topic,stage:chat.stage,phase:'focus'});
 assert.deepEqual(coachPayload(chat,'Alles','Lokaal',null,{includeHistory:false}).messages,[]);
 assert.equal(safeCoachHistory(Array.from({length:20},(_,i)=>({role:i%2?'coach':'user',text:'Darts'}))).length,12);
});
test('screen obvious private data before any fetch; valid darts score not blocked',async()=>{
 for(const example of ['demo@example.invalid','https://example.invalid','wachtwoord: voorbeeld','mijn adres is Voorbeeldstraat 1','1234 AB','06 12345678'])assert.equal(coachTextRisk(example),'private',example);
 assert.equal(coachTextRisk('Ik heb 121 over, 55 gemiddeld'),null);
 let called=false;
 await assert.rejects(askRemoteCoach('http://localhost/api',{question:'demo@example.invalid',localReply:'Lokaal',messages:[]},{fetcher:()=>{called=true;}}),/lokaal/);
 assert.equal(called,false);
});
test('server strips arbitrary context and never labels blocked responses as model generated',async()=>{
 const raw={question:'Alles',localReply:'Scoring of dubbels?',messages:[],context:{topic:'scoring',stage:'followup',phase:'scope',scope:'both',secret:'test',symptom:'not valid'}};
 assert.deepEqual(validateCoachPayload(raw).context,{topic:'scoring',stage:'followup',phase:'scope',scope:'both'});
 assert.deepEqual(checkedCoachContext(null),{});
 let calls=0;
 const provider={moderate:async()=>true,generate:async()=>{calls++;return 'OK';}};
 const service=createCoachService({approved:true,provider});
 assert.deepEqual((await service.answer(raw)).body,{answer:safetyAnswer,source:'safety'});
 assert.equal(calls,0);
 const result=await askRemoteCoach('http://localhost/api',raw,{details:true,fetcher:async()=>({ok:true,json:async()=>({answer:'Test',source:'safety'})})});
 assert.deepEqual(result,{answer:safetyAnswer,source:'safety'});
});
test('safety response keeps prior state and does not offer actions or AI provenance',()=>{
 const prior=coachTurn(emptyChat(),'Ik gooi echt slecht',null,20000).chat;
 const proposal=coachTurn(prior,'Alles',null,20000);
 const safe=withSafetyAnswer({...proposal,game:'bob',planGoal:'doubles'},prior,safetyAnswer);
 assert.equal(safe.chat.dialogue.phase,prior.dialogue.phase);
 assert.equal(safe.chat.messages.at(-1).text,safetyAnswer);
 assert.equal(safe.chat.messages.at(-1).origin,undefined);
 assert.equal(safe.game,undefined);assert.equal(safe.planGoal,undefined);
});

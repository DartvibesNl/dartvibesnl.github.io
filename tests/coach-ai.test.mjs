import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachEndpoint,coachPayload,askRemoteCoach,coachAvailable} from '../src/analysis/coach-ai.js';
import {coachTurn,emptyChat,withGeneratedAnswer,saveChat,readChat} from '../src/analysis/coach-chat.js';
import {createCoachService,createOpenAIProvider,validateCoachPayload} from '../backend/coach-service.mjs';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-25');
const report={lab:{stats:{legs:3,average:55,doubleAttempts:10,doubleHits:3,doubleRate:30,privateName:'Storm',rawScoreHistory:[501]}}};
const payload={messages:[],question:'Ik gooi slecht',localReply:'Wat ging vooral mis?',stats:{average:55}};
const fake=()=>({moderate:async()=>false,generate:async p=>'Je vraagt: '+p.question+'. Gaat het vooral om scoring of dubbels?'});
test('public GitHub site does not send anything to an unconfigured endpoint',async()=>{
 assert.equal(coachEndpoint(new URL('https://dartvibesnl.github.io/')),null);
 assert.equal(coachEndpoint(new URL('http://127.0.0.1:8787/')),'http://127.0.0.1:8787/api/dart-coach');
 assert.equal(await coachAvailable(null,()=>{throw Error('must not fetch')}),false);
 assert.equal(await coachAvailable('http://local/api',async()=>({ok:true,json:async()=>({available:false})})),false);
});
test('payload bounded and contains neither profile id, notebook nor raw scores',()=>{
 let chat=emptyChat();for(let i=0;i<8;i++)chat=coachTurn(chat,'Ik mis veel dubbels',report,day).chat;
 const p=coachPayload(chat,'Alles','Lokale coach',report);
 assert.equal(p.messages.length,12);assert.deepEqual(p.stats,{legs:3,average:55,doubleAttempts:10,doubleHits:3,doubleRate:30});
 assert.equal(p.question,'Alles');assert.doesNotMatch(JSON.stringify(p),/privateName|rawScoreHistory|notebook/);
 assert.equal(validateCoachPayload({...p,profile:'secret'}).profile,undefined);
 assert.throws(()=>validateCoachPayload({...payload,question:'x'.repeat(501)}));
});
test('real language model response may replace prose, but local state/actions and facts stay authoritative',()=>{
 let r=coachTurn(emptyChat(),'Ik gooi echt slecht',report,day);
 assert.equal(r.generativeEligible,true);
 const ai=withGeneratedAnswer(r,'Dat klinkt lastig. Is het scoring, dubbels of ritme?');
 assert.equal(ai.chat.messages.at(-1).origin,'ai');assert.equal(ai.chat.messages.at(-1).localText,r.chat.messages.at(-1).text);
 assert.equal(ai.game,r.game);
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 saveChat(storage,'a',ai.chat);assert.equal(readChat(storage,'b').messages.length,0);
 r=coachTurn(readChat(storage,'a'),'Alles',report,day);assert.equal(r.chat.dialogue.phase,'scope');assert.match(r.chat.messages[1].text,/Dat klinkt lastig/);
 const fact=coachTurn(r.chat,'Hoe gooi ik 170 uit?',report,day,{routeFor:()=>['T20','T20','Bull']});
 assert.equal(fact.generativeEligible,false);assert.equal(withGeneratedAnswer(fact,'123').chat.messages.at(-1).text,fact.chat.messages.at(-1).text);
 const health=coachTurn(r.chat,'Ik heb pijn',report,day);assert.equal(health.generativeEligible,false);
 const event=coachTurn(r.chat,'Ik heb morgen een toernooi',report,day);assert.equal(event.generativeEligible,false);
});
test('backend off by default, moderation before and after generation, rate limits and invalid requests',async()=>{
 let call=0;const provider={moderate:async()=>false,generate:async()=>{call++;return 'Oefen een paar dubbels.'}};
 const off=createCoachService({provider});assert.equal((await off.answer(payload)).status,503);assert.equal(call,0);
 const service=createCoachService({provider,approved:true,maxPerMinute:1,maxPerDay:2,clock:()=>1000});
 assert.equal((await service.answer({})).status,400);
 assert.equal((await service.answer({...payload,question:'test@example.com'})).status,200);assert.equal(call,0);
 assert.equal((await service.answer(payload)).body.answer,'Oefen een paar dubbels.');assert.equal(call,1);
 assert.equal((await service.answer(payload)).status,429);
 let generated=false;
 const input=createCoachService({approved:true,provider:{moderate:async()=>true,generate:async()=>{generated=true;return 'test';}}});
 assert.equal((await input.answer(payload)).status,200);assert.equal(generated,false);
 let mods=0;
 const output=createCoachService({approved:true,provider:{moderate:async()=>++mods===2,generate:async()=> 'Niet tonen'}});
 assert.notEqual((await output.answer(payload)).body.answer,'Niet tonen');
 const broken=createCoachService({approved:true,provider:{moderate:async()=>{throw Error('provider down')},generate:async()=> 'test'}});
 assert.equal((await broken.answer(payload)).status,503);
});
test('provider sends approved bounded request with server-only credential and no stored response',async()=>{
 const calls=[];const provider=createOpenAIProvider({apiKey:'mock-secret',model:'test-model',fetcher:async(url,options)=>{
  const body=JSON.parse(options.body);calls.push({url,body,options});
  return {ok:true,json:async()=>url.endsWith('moderations')?{results:[{flagged:false}]}:{status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'Ik begrijp het. Welke dubbel mis je?'}]}]}};
 }});
 const service=createCoachService({provider,approved:true});const result=await service.answer(payload);
 assert.match(result.body.answer,/Welke dubbel/);assert.equal(calls.length,3);assert.equal(calls[1].body.store,false);assert.equal(calls[1].body.max_output_tokens,900);
 assert.equal(calls[1].options.headers.Authorization,'Bearer mock-secret');assert.doesNotMatch(JSON.stringify(calls[1].body),/mock-secret/);
 assert.match(calls[1].body.instructions,/hoogstens één/);
});
test('browser adapter rejects malformed responses and handles outages',async()=>{
 const endpoint='http://localhost/api/dart-coach';
 assert.equal(await askRemoteCoach(endpoint,payload,{fetcher:async(url,opts)=>{assert.equal(opts.method,'POST');assert.equal(JSON.parse(opts.body).question,payload.question);return {ok:true,json:async()=>({answer:'  Een antwoord.  ',source:'model'})};}}),'Een antwoord.');
 await assert.rejects(askRemoteCoach(endpoint,payload,{fetcher:async()=>({ok:false})}));
 await assert.rejects(askRemoteCoach(endpoint,payload,{fetcher:async()=>({ok:true,json:async()=>({answer:'Geen bron'})})}),/Onbekende antwoordbron/);
 await assert.rejects(askRemoteCoach(endpoint,payload,{fetcher:async()=>({ok:true,json:async()=>({answer:'x'.repeat(1701)})})}));
});
test('initial AI focus survives a factual detour, save/reload and local fallback',()=>{
 const opts={routeFor:()=>['T20','T20','Bull']};
 const initial=coachTurn(emptyChat(),'Ik gooi echt slecht',report,day,opts);
 assert.equal(initial.chat.dialogue.phase,'focus');
 const ai=withGeneratedAnswer(initial,'Wat ging vooral mis: scoring, dubbels of ritme?');
 const detour=coachTurn(ai.chat,'Hoe gooi ik 170 uit?',report,day,opts);
 assert.equal(detour.generativeEligible,false);assert.equal(detour.chat.dialogue.phase,'focus');
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 saveChat(storage,'a',detour.chat);
 for(const q of ['Alles','geen idee','bijna alles']){
  const next=coachTurn(readChat(storage,'a'),q,report,day,opts);
  assert.equal(next.chat.dialogue.phase,'scope');assert.match(next.chat.messages.at(-1).text,/wedstrijden.*training.*allebei/);
 }
 const specific=coachTurn(readChat(storage,'a'),'Dubbels',report,day,opts);
 assert.equal(specific.game,'bob');assert.equal(specific.chat.dialogue.phase,'review');
 const stop=coachTurn(readChat(storage,'a'),'Nieuw onderwerp',report,day,opts);assert.equal(stop.chat.dialogue,null);
});

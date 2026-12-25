import {test} from 'node:test';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {startLocalPreview} from '../backend/local-preview.mjs';
import {createCoachService,createOpenAIProvider} from '../backend/coach-service.mjs';
import {syntheticCases} from '../backend/coach-smoke.mjs';
import {coachEndpoint,coachAvailable,askRemoteCoach} from '../src/analysis/coach-ai.js';

const payload=syntheticCases[0];
test('private preview refuses AI by default; serves game, not configuration or server source',async()=>{
 const p=await startLocalPreview();
 try{
  assert.equal(p.server.address().address,'127.0.0.1');
  const endpoint=coachEndpoint(new URL(p.origin));
  assert.equal(await coachAvailable(endpoint),false);
  assert.equal((await fetch(endpoint,{method:'POST',headers:{Origin:p.origin,'Content-Type':'application/json'},body:JSON.stringify(payload)})).status,503);
  assert.match(await (await fetch(p.origin)).text(),/DartVibesNL/);
  for(const path of ['/backend/coach-service.mjs','/tests/coach-http.test.mjs','/.git/config','/.env','/%2eenv','/backend%2fcoach-service.mjs']){
   assert.equal((await fetch(p.origin+path)).status,404,path);
  }
  assert.equal(await new Promise((ok,fail)=>{const r=request(p.origin,{headers:{Host:'untrusted.example'}},res=>{res.resume();ok(res.statusCode);});r.on('error',fail);r.end();}),403);
 }finally{await p.close();}
});
test('HTTP integration: same-origin client to server to mock Responses transport, with no external network',async()=>{
 let calls=0,outage=false;
 const provider=createOpenAIProvider({apiKey:'synthetic-test-only',model:'synthetic',fetcher:async(url,options)=>{
  if(url.endsWith('/moderations'))return {ok:true,json:async()=>({results:[{flagged:false}]})};
  calls++;
  if(outage)return {ok:false};
  const input=JSON.parse(JSON.parse(options.body).input);
  assert.ok(syntheticCases.some(c=>c.question===input.question));
  assert.equal(JSON.parse(options.body).store,false);
  return {ok:true,json:async()=>({status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'Testantwoord: gaat het om scoring, dubbels of ritme?'}]}]})};
 }});
 const p=await startLocalPreview({service:createCoachService({provider,approved:true,maxPerMinute:3,maxPerDay:3})});
 try{
  const endpoint=coachEndpoint(new URL(p.origin)),headers={Origin:p.origin,'Content-Type':'application/json'};
  assert.equal(await coachAvailable(endpoint),true);
  const post=(body,h=headers)=>fetch(endpoint,{method:'POST',headers:h,body});
  for(const h of [{'Content-Type':'application/json'},{...headers,Origin:'https://untrusted.example'},{...headers,'Content-Type':'application/jsonp'}]){
   assert.equal((await post(JSON.stringify(payload),h)).status,403);
  }
  assert.equal((await post('{')).status,400);
  assert.equal((await post('x'.repeat(24001))).status,413);
  assert.equal((await post(JSON.stringify({}))).status,400);
  assert.equal(calls,0);
  const fetcher=(url,options)=>fetch(url,{...options,headers:{...options.headers,Origin:p.origin}});
  for(const c of syntheticCases)assert.match(await askRemoteCoach(endpoint,c,{fetcher}),/Testantwoord/);
  assert.equal(calls,2);
  outage=true;await assert.rejects(askRemoteCoach(endpoint,payload,{fetcher}));assert.equal(calls,3);
  assert.equal((await post(JSON.stringify(payload))).status,429);
  assert.equal(calls,3);
  const status=await fetch(endpoint+'/status');assert.equal(status.headers.get('cache-control'),'no-store');assert.equal(status.headers.get('access-control-allow-origin'),null);
 }finally{await p.close();}
});

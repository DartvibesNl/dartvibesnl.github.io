import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../sw60.js',import.meta.url),'utf8');
const origin='https://dartvibes.test';
function fixture(){
 const handlers={},entries=new Map(),fetches=[],writes=[];
 let offline=false,failCache=false;
 const cache={
  async match(req,opts){if(failCache)throw Error('cache unavailable');const key=typeof req==='string'?new URL(req,origin).href:req.url;return entries.get(key)?.clone()??(opts?.ignoreSearch?entries.get(key.split('?')[0])?.clone():undefined);},
  async put(req,res){entries.set(req.url,res.clone());writes.push(req.url);},
  async addAll(paths){for(const path of paths)entries.set(new URL(path,origin).href,new Response('cached '+path));}
 };
 const self={registration:{scope:origin+'/'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 runInNewContext(source,{URL,Response,self,location:{origin},caches:{open:async()=>{if(failCache)throw Error();return cache;},keys:async()=>[],delete:async()=>{}},fetch:async req=>{fetches.push(req.url);if(offline)throw Error('offline');return new Response('fresh '+req.url);}});
 const event=async (name,request)=>{const wait=[],e={request,waitUntil:p=>wait.push(p),respondWith:p=>e.response=p};handlers[name](e);const response=await e.response;await Promise.all(wait);return response;};
 const request=(path,mode='same-origin',method='GET')=>({url:new URL(path,origin).href,method,mode});
 return {entries,fetches,writes,event,request,offline:()=>offline=true,failCache:()=>failCache=true};
}
test('versioned application assets are cached immediately; HTML and unversioned scripts check network',async()=>{
 const f=fixture();await f.event('install');
 assert.ok(f.entries.has(origin+'/sponsors.html'));
 assert.equal(await (await f.event('fetch',f.request('/game.js?v=151b2'))).text(),'cached ./game.js?v=151b2');
 assert.equal(f.fetches.length,0);
 assert.match(await (await f.event('fetch',f.request('/index.html','navigate'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/src/integration/online-invite.js'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/game.js?v=NEW'))).text(),/^fresh/);
 assert.equal(f.fetches.length,3);assert.equal(f.writes.length,3);
 f.offline();
 assert.match(await (await f.event('fetch',f.request('/index.html?from=install','navigate'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/sponsors.html','navigate'))).text(),/^cached/);
 assert.equal((await f.event('fetch',f.request('/unknown'))).status,503);
});
test('API, cross-origin and write requests bypass worker; cache denial still permits network',async()=>{
 const f=fixture();await f.event('install');
 for(const req of [f.request('/api/coach'),f.request('https://other.invalid/app.js'),f.request('/index.html','same-origin','POST')])assert.equal(await f.event('fetch',req),undefined);
 assert.equal(f.fetches.length,0);f.failCache();assert.match(await (await f.event('fetch',f.request('/game.js?v=151b2'))).text(),/^fresh/);
 f.offline();assert.equal((await f.event('fetch',f.request('/game.js?v=151b2'))).status,503);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const source=readFileSync(new URL('../sw60.js',import.meta.url),'utf8');
const origin='https://dartvibes.test',current='dartvibes60-v152a2';
function fixture(){
 const handlers={},entries=new Map(),fetches=[],writes=[],groups=new Map(),deleted=[],requests=[];
 let offline=false,failCache=false,failInstall=false,serverError=false;
 const keyOf=req=>typeof req==='string'?new URL(req,origin).href:req.url;
 const prior='dartvibes60-v150rc6';
 const oldEntries=new Map([[origin+'/game.js?v=150rc6',new Response('old exact')],[origin+'/game.js',new Response('old unversioned')],[origin+'/secret?v=150rc6',new Response('old unknown')]]);
 groups.set('other-app',new Map());groups.set('dartvibes60-older',new Map());groups.set(prior,oldEntries);groups.set(current,entries);
 const cacheFor=name=>{if(failCache)throw Error('cache unavailable');const map=groups.get(name)||new Map();groups.set(name,map);return {
  async match(req){if(failCache)throw Error('cache unavailable');return map.get(keyOf(req))?.clone();},
  async put(req,res){const key=keyOf(req);map.set(key,res.clone());writes.push(key);},
  async addAll(paths){if(failInstall)throw Error('missing asset');for(const req of paths){requests.push(req);map.set(keyOf(req),new Response('cached ./'+keyOf(req).slice(origin.length+1)));}}
 };};
 const self={registration:{scope:origin+'/'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 runInNewContext(source,{URL,Request,Response,self,location:{origin},caches:{open:async name=>cacheFor(name),keys:async()=>[...groups.keys()],delete:async name=>{deleted.push(name);return groups.delete(name);}},fetch:async req=>{fetches.push(req.url);if(offline)throw Error('offline');return new Response('fresh '+req.url,{status:serverError?503:200});}});
 const event=async (name,request)=>{const wait=[],e={request,waitUntil:p=>wait.push(p),respondWith:p=>e.response=p};handlers[name](e);const response=await e.response;await Promise.all(wait);return response;};
 const request=(path,mode='same-origin',method='GET')=>({url:new URL(path,origin).href,method,mode});
 return {entries,fetches,writes,groups,deleted,requests,event,request,offline:()=>offline=true,failCache:()=>failCache=true,failInstall:()=>failInstall=true,serverError:()=>serverError=true};
}
test('exact assets cache-first; public HTML and unversioned scripts check network; query and unknown URLs do not grow the cache',async()=>{
 const f=fixture();await f.event('install');
 assert.ok(f.entries.has(origin+'/sponsors.html'));assert.ok(f.requests.every(req=>req.cache==='reload'));
 assert.equal(await (await f.event('fetch',f.request('/game.js?v=152a2'))).text(),'cached ./game.js?v=152a2');
 assert.equal(f.fetches.length,0);
 assert.match(await (await f.event('fetch',f.request('/index.html','navigate'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/src/integration/online-invite.js'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/game.js?v=NEW'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/index.html?join=private-test','navigate'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/unknown'))).text(),/^fresh/);
 assert.equal(f.fetches.length,5);assert.equal(f.writes.length,2);
 assert.ok(![...f.entries.keys()].some(k=>k.includes('private-test')||k.includes('NEW')||k.endsWith('/unknown')));
 f.offline();
 assert.match(await (await f.event('fetch',f.request('/index.html?from=install','navigate'))).text(),/^fresh/);
 assert.match(await (await f.event('fetch',f.request('/sponsors.html','navigate'))).text(),/^cached/);
 assert.equal((await f.event('fetch',f.request('/unknown'))).status,503);
});
test('API, cross-origin and write requests bypass worker; cache denial still permits network',async()=>{
 const f=fixture();await f.event('install');
 for(const req of [f.request('/api/coach'),f.request('https://other.invalid/app.js'),f.request('/index.html','same-origin','POST')])assert.equal(await f.event('fetch',req),undefined);
 assert.equal(f.fetches.length,0);f.failCache();assert.match(await (await f.event('fetch',f.request('/game.js?v=152a2'))).text(),/^fresh/);
 f.offline();assert.equal((await f.event('fetch',f.request('/game.js?v=152a2'))).status,503);
});
test('upgrade keeps only one previous app cache and unrelated caches; only previous exact public versions can be read',async()=>{
 const f=fixture();await f.event('install');await f.event('activate');
 assert.deepEqual(f.deleted,['dartvibes60-older']);assert.ok(f.groups.has('other-app'));assert.ok(f.groups.has(current));
 f.offline();assert.equal(await (await f.event('fetch',f.request('/game.js?v=150rc6'))).text(),'old exact');
 assert.equal((await f.event('fetch',f.request('/secret?v=150rc6'))).status,503);
 assert.equal((await f.event('fetch',f.request('/game.js?v=150rc6','navigate'))).status,503);
 assert.equal((await f.event('fetch',f.request('/game.js'))).status,503);
});
test('incomplete install does not replace existing cache; network 5xx uses known public fallback',async()=>{
 const f=fixture();f.failInstall();await assert.rejects(f.event('install'),/missing asset/);assert.ok(f.groups.has('dartvibes60-v150rc6'));assert.ok(!f.groups.has(current));
 const g=fixture();await g.event('install');g.serverError();assert.match(await (await g.event('fetch',g.request('/index.html','navigate'))).text(),/^cached/);
 assert.equal((await g.event('fetch',g.request('/unknown'))).status,503);
});
test('every release asset exists, and all static ES module imports are represented in the precache',()=>{
 const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),assets=new Set([...source.split('const assetURLs=')[0].matchAll(/'\.\/([^']*)'/g)].map(m=>m[1]));
 for(const file of assets){const path=file.split('?')[0];assert.ok(existsSync(resolve(root,path)),path);}
 for(const file of assets){const path=file.split('?')[0];if(!path.endsWith('.js'))continue;const content=readFileSync(resolve(root,path),'utf8');
  for(const [,dependency] of content.matchAll(/(?:from\s+|import\s*\()\s*['"](\.[^'"]+)['"]/g)){const target=resolve(root,dirname(path),dependency).slice(root.length+1);assert.ok(assets.has(target),path+' imports missing '+target);}
 }
});

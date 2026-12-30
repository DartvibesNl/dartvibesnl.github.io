const CACHE='dartvibes60-v161a1',ASSETS=['./sponsors.html','./sponsors.css','./src/analysis/camera-zoom151.js','./src/analysis/coach-safety151.js','./src/analysis/search151.js','./src/analysis/feedback152.js','./src/analysis/upgrade15.js','./src/analysis/launch15.js','./platform15.css?v=160a1','./src/analysis/platform15.js','./src/integration/platform15-ui.js','./src/analysis/coach-ai.js','./src/analysis/coach-dialogue143.js','./src/analysis/coach-plan142.js','./src/analysis/coach-memory142.js','./player142.css?v=160a1','./src/analysis/player-dna.js','./src/integration/player-dna-ui.js','./src/analysis/coach-social142.js','./gameplay141.css?v=160a1','./menu133.css?v=160a1','./gameplay133.css','./gameplay132.css','./gameplay131.css','./beta13.css?v=160a1','./src/integration/online-invite.js','./src/analysis/coach-personal160.js','./src/analysis/coach-personal160.js?v=161a1','./src/analysis/coach-session152.js','./src/analysis/coach-chat.js','./src/analysis/coach-chat.js?v=161a1','./src/analysis/coach-reported.js','./src/analysis/coach-reflection.js','./src/analysis/coach-conversation.js','./src/analysis/coach-knowledge.js','./src/analysis/coach-games.js','./src/analysis/coach-development.js','./src/integration/coach-development-ui.js','./src/analysis/coach-tournament.js','./src/integration/coach-chat-ui.js','./src/integration/coach-chat-ui.js?v=161a1','./src/integration/live.js','./src/integration/beta-ui.js','./src/integration/beta-ui.js?v=161a1','./camera-lab.html','./src/analysis/intelligence.js','./src/analysis/performance.js','./src/analysis/career.js','./src/analysis/vision.js','./src/analysis/camera.js','./src/analysis/camera-ui.js','./statistics.html','./src/statistics/engine.js','./src/statistics/statistics-ui.js','./foundation.html','./src/data/migration.js','./src/data/database.js','./src/data/foundation-ui.js','./src/data/foundation.css','./','./index.html','./styles.css','./redesign52.css','./career53.css','./theme60.css','./game.js?v=161a1','./gold11.css?v=122','./clean122.js','./arena10.js','./mark10.svg','./flight.js','./flight.js?v=160a1','./autoscore.js','./autoscore.js?v=160a1','./club-games.js','./core60.js','./bot62.js','./bot95.js','./score95.css?v=121','./experience63.js','./theme63.css','./mobile64.css','./mobile70.css','./arena90.css','./connect90.js','./next70.js','./menu61.js','./hub60.js','./pdc60.js?v=170a5','./game.js?v=161a2','./navigation53.js?v=5301','./navigation53.css?v=5301','./x01-setup53.js?v=5301','./x01-setup53.css?v=5301','./x01-mobile53.js?v=5301','./x01-mobile53.css?v=5301','./pdc60.js','./score8.js','./mini86.js','./qr87.js','./peer87.js','./party8.js','./tour8.js','./land8.js','./career-ui.js','./career-ui.js?v=160a1','./digital82.js','./career-engine.js','./career60.js','./career52.js','./bracket53.js','./match-tools51.js','./manifest60.webmanifest','./app-icon.svg','./icon192.png','./icon512.png'];
// Only known public app assets belong in Cache Storage. Invitation/tracking
// URLs are never stored as separate cache keys; session data stays in local storage.
const assetURLs=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
const assetPaths=new Set([...assetURLs].map(url=>new URL(url).pathname));
const versioned=new Set([...assetURLs].filter(url=>new URL(url).searchParams.has('v')));
const owned=k=>k.startsWith('dartvibes60-');
async function previousCaches(){return (await caches.keys()).filter(k=>owned(k)&&k!==CACHE);}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Refresh HTTP cache during the atomic install; a missing asset rejects installation.
 try{await cache.addAll([...assetURLs].map(url=>new Request(url,{cache:'reload'})));}catch(error){await caches.delete(CACHE).catch(()=>{});throw error;}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // A still-open tab can ask for its previous exact versioned files. Keep one
 // previous complete app cache, never unrelated caches or arbitrary stale HTML.
 const older=await previousCaches();
 await Promise.all(older.slice(0,-1).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||url.pathname.startsWith('/api/'))return;
 const canonical=new URL(url.href);canonical.search='';canonical.hash='';
 const key=assetURLs.has(url.href)?url.href:req.mode==='navigate'&&assetURLs.has(canonical.href)?canonical.href:null;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE).catch(()=>null);
  if(cache&&versioned.has(url.href)){const hit=await cache.match(url.href).catch(()=>null);if(hit)return hit;}
  // Exact older versioned URLs only; never supply an older unversioned module.
  if(req.mode!=='navigate'&&assetPaths.has(url.pathname)&&url.searchParams.has('v')&&[...url.searchParams].length===1&&!versioned.has(url.href)){
   try{for(const name of (await previousCaches()).reverse()){const old=await caches.open(name);const hit=await old.match(url.href);if(hit)return hit;}}catch{}
  }
  const fallback=async()=>key&&cache?await cache.match(key).catch(()=>null):null;
  try{
   const response=await fetch(req,{cache:'no-cache'});
   if(response.ok&&cache&&key===url.href){const clone=response.clone();e.waitUntil(cache.put(key,clone).catch(()=>{}));}
   if(response.status>=500){const hit=await fallback();if(hit)return hit;}
   return response;
  }catch{return await fallback()||new Response('Offline',{status:503});}
 })());
});

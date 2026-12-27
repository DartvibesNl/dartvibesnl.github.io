const CACHE='dartvibes60-v151-b3',ASSETS=['./sponsors.html','./sponsors.css','./src/analysis/camera-zoom151.js','./src/analysis/coach-safety151.js','./src/analysis/search151.js','./src/analysis/upgrade15.js','./src/analysis/launch15.js','./platform15.css?v=151b3','./src/analysis/platform15.js','./src/integration/platform15-ui.js','./src/analysis/coach-ai.js','./src/analysis/coach-dialogue143.js','./src/analysis/coach-plan142.js','./src/analysis/coach-memory142.js','./player142.css?v=151b3','./src/analysis/player-dna.js','./src/integration/player-dna-ui.js','./src/analysis/coach-social142.js','./gameplay141.css?v=151b3','./menu133.css?v=151b3','./gameplay133.css','./gameplay132.css','./gameplay131.css','./beta13.css?v=151b3','./src/integration/online-invite.js','./src/analysis/coach-chat.js','./src/analysis/coach-reported.js','./src/analysis/coach-reflection.js','./src/analysis/coach-conversation.js','./src/analysis/coach-knowledge.js','./src/analysis/coach-games.js','./src/analysis/coach-development.js','./src/integration/coach-development-ui.js','./src/analysis/coach-tournament.js','./src/integration/coach-chat-ui.js','./src/integration/coach-chat-ui.js?v=151b3','./src/integration/live.js','./src/integration/beta-ui.js','./src/integration/beta-ui.js?v=151b3','./camera-lab.html','./src/analysis/intelligence.js','./src/analysis/performance.js','./src/analysis/career.js','./src/analysis/vision.js','./src/analysis/camera.js','./src/analysis/camera-ui.js','./statistics.html','./src/statistics/engine.js','./src/statistics/statistics-ui.js','./foundation.html','./src/data/migration.js','./src/data/database.js','./src/data/foundation-ui.js','./src/data/foundation.css','./','./index.html','./styles.css','./redesign52.css','./career53.css','./theme60.css','./game.js?v=151b3','./gold11.css?v=122','./clean122.js','./arena10.js','./mark10.svg','./flight.js','./flight.js?v=151b3','./autoscore.js','./club-games.js','./core60.js','./bot62.js','./bot95.js','./score95.css?v=121','./experience63.js','./theme63.css','./mobile64.css','./mobile70.css','./arena90.css','./connect90.js','./next70.js','./menu61.js','./hub60.js','./pdc60.js','./score8.js','./mini86.js','./qr87.js','./peer87.js','./party8.js','./tour8.js','./land8.js','./career-ui.js','./career-ui.js?v=151b3','./digital82.js','./career-engine.js','./career60.js','./career52.js','./bracket53.js','./match-tools51.js','./manifest60.webmanifest','./app-icon.svg','./icon192.png','./icon512.png'];
const versioned=new Set(ASSETS.filter(path=>path.includes('?v=')).map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dartvibes60-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||url.pathname.startsWith('/api/'))return;
 e.respondWith((async()=>{
  // Exact versioned URLs only. HTML and unversioned modules must still check the network.
  const cache=await caches.open(CACHE).catch(()=>null);
  if(cache&&versioned.has(url.href)){const hit=await cache.match(req).catch(()=>null);if(hit)return hit;}
  try{
   const response=await fetch(req,{cache:'no-cache'});
   if(response.ok&&cache){const clone=response.clone();e.waitUntil(cache.put(req,clone).catch(()=>{}));}
   return response;
  }catch{
   const fallback=await cache?.match(req,{ignoreSearch:req.mode==='navigate'}).catch(()=>null);
   return fallback||new Response('Offline',{status:503});
  }
 })());
});

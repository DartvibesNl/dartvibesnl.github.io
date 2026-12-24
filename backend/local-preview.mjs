// Local-only preview; never listen on a public interface. Real model stays disabled unless
// an adult operator has reviewed data protection and enabled the service explicitly.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {createCoachService,createOpenAIProvider,handleCoachRequest} from './coach-service.mjs';
const port=Number(process.env.PORT)||8787,host='127.0.0.1',origin='http://'+host+':'+port;
const root=fileURLToPath(new URL('../',import.meta.url));
const approved=process.env.COACH_AI_REVIEWED==='true';
const provider=approved&&process.env.OPENAI_API_KEY&&process.env.COACH_AI_MODEL?createOpenAIProvider({apiKey:process.env.OPENAI_API_KEY,model:process.env.COACH_AI_MODEL}):null;
const service=createCoachService({approved,provider});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
createServer(async(req,res)=>{
 if(req.headers.host!==host+':'+port){res.writeHead(403);return res.end();}
 if(req.url?.startsWith('/api/'))return handleCoachRequest(req,res,service,{origin});
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 try{
  const path=decodeURIComponent(new URL(req.url,origin).pathname);
  if(path.split('/').some(s=>s.startsWith('.'))||/^\/(backend|tests)(\/|$)/.test(path))throw Error();
  const file=resolve(root,'.'+(path==='/'?'/index.html':path));
  if(!file.startsWith(resolve(root)+sep)||!types[extname(file)])throw Error();
  const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);
 }catch{res.writeHead(404);res.end();}
}).listen(port,host,()=>console.log('DartVibesNL lokale preview: '+origin+' · AI '+(service.available?'beschikbaar':'uitgeschakeld')));

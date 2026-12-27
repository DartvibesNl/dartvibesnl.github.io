import {coachTextRisk,localCoachContext,safeCoachHistory,safetyAnswer} from './coach-safety151.js';
// Optional remote language model. Offline scoring and deterministic coaching always remain usable.
// Production origin is deliberately unset until a reviewed backend is deployed.
const DEPLOYED_COACH_ORIGIN='';
const LOCAL_HOSTS=new Set(['localhost','127.0.0.1','[::1]']);
export function coachEndpoint(location=globalThis.location){
 if(!location)return null;
 if(LOCAL_HOSTS.has(location.hostname))return new URL('/api/dart-coach',location.origin).href;
 if(DEPLOYED_COACH_ORIGIN)return new URL('/api/dart-coach',DEPLOYED_COACH_ORIGIN).href;
 return null;
}
export function coachPayload(chat,draft,localReply,report,{includeHistory=true}={}){
 const s=report?.lab?.stats;
 const stats={};
 for(const k of ['legs','average','firstNineAverage','firstNineLegs','doubleAttempts','doubleHits','doubleRate','highestFinish'])if(Number.isFinite(s?.[k]))stats[k]=s[k];
 return {messages:safeCoachHistory(chat.messages,includeHistory),context:localCoachContext(chat),question:String(draft).slice(0,500),localReply:String(localReply).slice(0,1700),stats};
}
export async function askRemoteCoach(endpoint,payload,{fetcher=globalThis.fetch,signal,details=false}={}){
 if([payload.question,payload.localReply,...payload.messages.map(m=>m.text)].some(coachTextRisk))throw Error('Vraag blijft lokaal.');
 const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin',cache:'no-store',signal});
 if(!response.ok)throw Error('AI-verbinding niet beschikbaar.');
 const body=await response.json();
 if(typeof body?.answer!=='string'||!body.answer.trim()||body.answer.length>1700)throw Error('Ongeldig AI-antwoord.');
 let source=body.source??'model';if(!['model','safety'].includes(source))throw Error('Onbekende antwoordbron.');
 if(coachTextRisk(body.answer))source='safety';
 const answer=source==='safety'?safetyAnswer:body.answer.trim();
 return details?{answer,source}:answer;
}
export async function coachAvailable(endpoint,fetcher=globalThis.fetch){
 if(!endpoint)return false;
 try{const r=await fetcher(endpoint+'/status',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(3000)});return r.ok&&(await r.json()).available===true;}catch{return false;}
}

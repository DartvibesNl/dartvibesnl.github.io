// Fixed synthetic smoke check: no player chat, user data or profile is read or sent.
// Does not activate the browser or publish an endpoint. Only an authorized server operator
// runs it after confirming the configured provider, privacy/retention and billing limits.
import {createCoachService} from './coach-service.mjs';
import {coachConfiguration,configuredCoachProvider} from './coach-config.mjs';

export const syntheticCases=Object.freeze([
 {question:'Ik gooi echt slecht',localReply:'Wat ging vooral mis: scoring, dubbels of ritme?',messages:[],stats:{}},
 {question:'Alles',localReply:'Gaat het vooral slecht tijdens wedstrijden, training of allebei?',messages:[{role:'user',text:'Ik gooi echt slecht'},{role:'coach',text:'Wat ging vooral mis: scoring, dubbels of ritme?'}],stats:{}}
]);
export async function runSyntheticSmoke({provider,approved=false}={}){
 const service=createCoachService({provider,approved,maxPerMinute:2,maxPerDay:2});
 if(!service.available)return {available:false,passed:0,total:syntheticCases.length};
 let passed=0;
 for(const p of syntheticCases){
  const r=await service.answer(p);
  // A nonempty service-generated answer that is not the fixed safety fallback.
  if(r.status===200&&r.body.source==='model'&&typeof r.body.answer==='string'&&r.body.answer.length>0&&r.body.answer.length<=1700&&!/^Ik kan deze vraag niet veilig beantwoorden/.test(r.body.answer))passed++;
 }
 return {available:true,passed,total:syntheticCases.length};
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1]){
 const configuration=coachConfiguration(process.env);
 const approved=configuration.reviewed,provider=configuredCoachProvider(process.env);
 const result=await runSyntheticSmoke({provider,approved:approved&&process.argv.includes('--check-live')});
 // Never echo model output, credential or any request body to logs.
 console.log(JSON.stringify({...result,configuration,networkVerified:result.available&&result.passed===result.total}));
 if(!result.available||result.passed!==result.total)process.exitCode=1;
}

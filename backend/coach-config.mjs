// Server-only preflight. Exposes no key, model name, user content or endpoint.
// Configuration is not proof of provider access; only the synthetic smoke
// routine may verify the live model after an authorized operator approves it.
import {createOpenAIProvider} from './coach-service.mjs';
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
export function coachConfiguration(env={}){
 const reviewed=env.COACH_AI_REVIEWED==='true',credentialsPresent=nonempty(env.OPENAI_API_KEY),modelPresent=nonempty(env.COACH_AI_MODEL);
 return {reviewed,credentialsPresent,modelPresent,configured:reviewed&&credentialsPresent&&modelPresent,networkVerified:false};
}
export function configuredCoachProvider(env={},fetcher=globalThis.fetch){
 const status=coachConfiguration(env);
 return status.configured?createOpenAIProvider({apiKey:env.OPENAI_API_KEY.trim(),model:env.COACH_AI_MODEL.trim(),fetcher}):null;
}

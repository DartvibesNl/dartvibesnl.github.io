import test from 'node:test';
import assert from 'node:assert/strict';
import {coachConfiguration,configuredCoachProvider} from '../backend/coach-config.mjs';
test('configuration is redacted and does not claim network verification',()=>{
 const env={COACH_AI_REVIEWED:'true',OPENAI_API_KEY:'synthetic-secret',COACH_AI_MODEL:'synthetic-model'};
 const status=coachConfiguration(env);
 assert.equal(status.configured,true);assert.equal(status.networkVerified,false);
 assert.doesNotMatch(JSON.stringify(status),/synthetic-secret|synthetic-model/);
 assert.ok(configuredCoachProvider(env,()=>{throw Error('No network during configuration');}));
 for(const overrides of [{COACH_AI_REVIEWED:'false'},{OPENAI_API_KEY:'   '},{COACH_AI_MODEL:''}]){
  assert.equal(configuredCoachProvider({...env,...overrides}),null);
 }
});

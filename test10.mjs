import {careerData60} from './career60.js';
import assert from 'node:assert/strict';
import * as C from './career-engine.js';
import {aim,tests82} from './digital82.js';
import {aim95} from './bot95.js';
import {rng62} from './bot62.js';
import {breakdown10,table10,pressure10} from './arena10.js';
for(const n of [3,2,1]){
 assert.equal(aim95(50,n),n>1?'S18':'Bull');
 for(const rule of ['double','master','straight'])assert.equal(aim(50,n,rule).v,n>1?18:50);
}
assert.equal(aim95(32,2),'D16');
assert.equal(aim95(49,2),'S17');
assert.equal(aim95(69,2),'S19');
assert.equal(breakdown10([]).count,0);
assert.equal(breakdown10([{kind:'x01',score:501,start:501,darts:15,win:true,visits:[]}]).sections[0][1][0][1],'100.20');
console.log('Routes & metrics OK',tests82());
for(const name of ['selfTest','selfTest51','integrationTests53','fullTests60','fullTests61','tests64']){
 const rows=C[name]();console.log(name,rows.length,JSON.stringify(rows.filter(r=>!r.pass)).slice(0,175));assert.ok(rows.every(r=>r.pass));
}
let s=C.createCareer({name:'Test',country:'Nederland',min:30,max:80,start:501});
const rng=rng62(741);
careerData60(s).living=true;
for(let i=0;i<3;i++){s=C.closeSeason60(s,rng);assert.equal(s.season,i+2);console.log('Season',i+1,s.extra60.review[0].simulated)}
assert.deepEqual(table10([{names:['A','B'],winner:1},{names:['B','C'],winner:0}])[0],{name:'B',played:2,wins:2});
import {coreTests60,coreTests61} from './core60.js';
import {test70} from './next70.js';
import {tests63,tests64} from './experience63.js';
import {tests52} from './career52.js';
for(const suite of [coreTests60,coreTests61,test70,tests63,tests64,tests52]){
 const rows=suite();console.log(suite.name,rows.length);assert.ok(rows.every(r=>r.pass??r[1]));
}
const match={kind:'x01',ruleOut:'double',firstTo:3,firstSets:2,players:[{legWins:2,sets:1,doubleAttempts:3,doubleHits:1},{legWins:2,sets:1}]};
assert.deepEqual(pressure10(match),{pressure30:true,missed10:2});
match.players[1].legWins=1;assert.equal(pressure10(match).pressure30,false);
match.players[0].sets=0;assert.equal(pressure10(match).missed10,null);

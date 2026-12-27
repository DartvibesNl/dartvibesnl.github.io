import test from 'node:test';
import assert from 'node:assert/strict';
import {academyLessons,academyProgress,defaultHomeTiles,homePreferences,rivalOptions,displayHomePreferences,viewPreference,easyHomeTiles} from '../src/analysis/launch15.js';
import {dayOf} from '../src/analysis/performance.js';
test('home defaults preserve original menu and custom order remains safe',()=>{
 const d=homePreferences(null);assert.deepEqual(d.visible,defaultHomeTiles);assert.equal(d.records,true);
 const c=homePreferences({order:['rivals','training','rivals','bad'],visible:['rivals','academy','bad'],records:false});
 assert.deepEqual(c.order.slice(0,2),['rivals','training']);assert.equal(c.order.length,10);assert.deepEqual(c.visible,['rivals','academy']);assert.equal(c.records,false);
 assert.deepEqual(homePreferences({visible:[]}).visible,[]);
});
test('rival levels use profile-scoped recent valid 501 data and quantize safely',()=>{
 const day=dayOf('2026-12-27'),legs=Array.from({length:5},(_,i)=>({id:String(i),profileId:'default',origin:'legacy-local',mode:'solo',start:501,points:501,darts:30,win:true,date:'2026-12-25'}));
 const result=rivalOptions({legs},'default',day);assert.equal(result.measured,50.1);assert.deepEqual(result.options.map(x=>x.average),[45,50,55]);assert.deepEqual(result.options.map(x=>x.level),[6,7,8]);
 assert.equal(rivalOptions({legs},'other',day).measured,null);assert.deepEqual(rivalOptions({legs:[]},'default',day).options.map(x=>x.average),[40,45,50]);
});
test('academy retains first six historical lesson indices and checks valid completion',()=>{
 assert.deepEqual(academyLessons.slice(0,6).map(x=>x[0]),['Beginner','Amateur','Club Player','Semi-Pro','Professional','Legend']);
 assert.equal(academyLessons.length,14);assert.deepEqual(academyProgress([1,4,4,13,-1,99,'2']),[1,4,13]);
 assert.ok(academyLessons.every(l=>l[3].length===3&&Number.isInteger(l[4])&&l[4]>=0&&l[4]<3));
});

test('automatic easy view uses only three default tiles, and explicit choices survive both modes',()=>{
 assert.equal(viewPreference(null),'easy');assert.equal(viewPreference('corrupt'),'easy');assert.equal(viewPreference('advanced'),'advanced');
 assert.deepEqual(displayHomePreferences(null).visible,easyHomeTiles);
 assert.deepEqual(displayHomePreferences(null,'advanced').visible,defaultHomeTiles);
 assert.equal(displayHomePreferences(null,'easy',false).records,false);
 assert.deepEqual(displayHomePreferences({records:false},'easy').visible,easyHomeTiles);
 const explicit={visible:['camera','rivals'],order:['rivals','camera'],records:false};
 assert.deepEqual(displayHomePreferences(explicit,'easy'),displayHomePreferences(explicit,'advanced'));
 assert.deepEqual(displayHomePreferences({visible:[]}).visible,[]);
});

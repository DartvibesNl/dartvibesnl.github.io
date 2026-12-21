import test from 'node:test';
import assert from 'node:assert/strict';
import {average501,roadSettings,roadRun,roadHit,roadUndo} from './clean122.js';
test('weighted 501 average: exclude 301 and unknown X01',()=>{
 const r=average501([{mode:'501',points:501,darts:30},{mode:'x01',id:'a',points:250,darts:12},{mode:'x01',id:'b',points:301,darts:9},{mode:'x01',points:400,darts:15},{mode:'pvp',game:501,points:200,darts:15},{mode:'score',points:900,darts:30}],[{kind:'x01',id:'a',start:501},{kind:'x01',id:'b',start:301}]);
 assert.equal(r.average,951*3/57);assert.equal(r.legs,3);assert.equal(r.unknown,1);
});
test('new records include explicit start and no-history displays null',()=>{
 assert.equal(average501([]).average,null);
 assert.equal(average501([{mode:'x01',start:501,points:501,darts:30}]).average,50.1);
});
test('Road to 10 single double triple and miss',()=>{
 const r=[1,2,3,-1,3,2].reduce(roadHit,roadRun({goal:10,number:20}));
 assert.equal(r.points,10);assert.equal(r.hits.length,6);assert.equal(r.done,true);
 assert.equal(roadHit(r,3),r);
 assert.equal(roadUndo(r).points,8);
});
test('negative allowed and not allowed',()=>{
 assert.equal(roadHit(roadRun({negative:true}),-1).points,-1);
 assert.equal(roadHit(roadRun({negative:false}),-1).points,0);
});
test('settings validation and overshoot',()=>{
 assert.deepEqual(roadSettings({number:25,goal:0}),{number:20,goal:10,negative:false});
 assert.equal([3,3,3,3].reduce(roadHit,roadRun({goal:10,number:19})).done,true);
});
test('undo floor and replay',()=>{
 const a=[-1,2,-1,-1,1].reduce(roadHit,roadRun({negative:false}));
 assert.equal(a.points,1);assert.equal(roadUndo(a).points,0);
});

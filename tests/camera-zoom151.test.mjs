import test from 'node:test';
import assert from 'node:assert/strict';
import {requestedZoom,nativeZoomTarget,displayZoom,zoomChanged,cameraZoomLevels} from '../src/analysis/camera-zoom151.js';
test('only the five supported 1–3× levels are accepted',()=>{
 assert.deepEqual(cameraZoomLevels,[1,1.5,2,2.5,3]);
 for(const x of ['3','1.5',2])assert.equal(requestedZoom(x),Number(x));
 for(const x of [0,4,NaN,'invalid',null])assert.equal(requestedZoom(x),1);
});
test('native zoom respects device min, max and step without exceeding available range',()=>{
 assert.equal(nativeZoomTarget(3,{min:1,max:2,step:.5}),2);
 assert.equal(nativeZoomTarget(1,{min:1.5,max:3,step:.5}),1.5);
 assert.equal(nativeZoomTarget(2,{min:1,max:3,step:.3}),1.9);
 assert.equal(nativeZoomTarget(3,{min:1,max:3,step:0}),3);
 for(const caps of [null,{}, {min:0,max:3},{min:3,max:1}])assert.equal(nativeZoomTarget(3,caps),null);
});
test('digital fallback scales display only and never zooms out below native geometry',()=>{
 assert.equal(displayZoom(3,1),3);
 assert.equal(displayZoom(3,2),1.5);
 assert.equal(displayZoom(1,2),1);
 assert.equal(displayZoom(3,NaN),3);
 assert.equal(zoomChanged(1,1.0001),false);
 assert.equal(zoomChanged(1,1.5),true);
});
import {cameraFrameSize,cameraGeometryChanged,cameraFailureMessage} from '../src/analysis/camera-zoom151.js';
test('resolution changes invalidate old camera geometry, even with unchanged aspect ratio',()=>{
 assert.deepEqual(cameraFrameSize(1280,720),{width:720,height:405});
 assert.deepEqual(cameraFrameSize(480,480),{width:480,height:480});
 assert.equal(cameraFrameSize(120,80),null);
 assert.equal(cameraFrameSize(0,0),null);
 assert.equal(cameraGeometryChanged({width:1280,height:720},640,360),true);
 assert.equal(cameraGeometryChanged({width:1280,height:720},1280,720),false);
 assert.equal(cameraGeometryChanged(null,640,360),false);
});
test('camera failures are actionable and do not echo raw device details',()=>{
 assert.match(cameraFailureMessage({name:'NotAllowedError'}),/toestemming/);
 assert.match(cameraFailureMessage({name:'OverconstrainedError'}),/achtercamera/);
 assert.doesNotMatch(cameraFailureMessage({name:'Error',message:'Device ABC-123'}),/ABC-123/);
});

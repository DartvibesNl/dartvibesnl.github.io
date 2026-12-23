import test from 'node:test';
import assert from 'node:assert/strict';
import {calibrateBoard,createVision,projectPoint,segmentAt} from '../src/analysis/vision.js';
import {confirmedCapture,matchCapture,bookedCapture} from '../src/analysis/camera.js';
const w=480,h=480,bull={x:240,y:240},top={x:240,y:70},taps=[bull,top,{x:410,y:240},{x:240,y:410},{x:70,y:240}];
const c=calibrateBoard(taps,w,h),vision=createVision(c);
const frame=(gray=115)=>{const a=new Uint8ClampedArray(w*h*4);for(let i=0;i<a.length;i+=4){a[i]=a[i+1]=a[i+2]=gray;a[i+3]=255;}return a;};
function line(a,x,y1,y2,width=3){for(let y=y1;y<=y2;y++)for(let dx=-width;dx<=width;dx++){const i=(y*w+x+dx)*4;a[i]=a[i+1]=a[i+2]=240;}return a;}
test('five-point perspective calibration, ordered board geometry and invalid taps',()=>{
 for(const [i,p] of taps.entries()){const expected=[{x:0,y:0},{x:0,y:-170},{x:170,y:0},{x:0,y:170},{x:-170,y:0}][i];const q=projectPoint(p,c);assert.ok(Math.hypot(q.x-expected.x,q.y-expected.y)<1e-8);}
 const perspective=p=>({x:(p.x*.96+p.y*.1+35)/(1+.0005*p.x),y:(p.y*.89+25)/(1+.0005*p.x)});
 const pc=calibrateBoard(taps.map(perspective),w,h);
 const q=projectPoint(perspective({x:240,y:137}),pc);assert.ok(Math.hypot(q.x,q.y+103)<1e-7);
 assert.throws(()=>calibrateBoard([bull,taps[2],top,taps[3],taps[4]],w,h));
 assert.throws(()=>calibrateBoard([{x:250,y:250},...taps.slice(1)],w,h));
 assert.throws(()=>calibrateBoard(taps.map(p=>({x:p.x/3,y:p.y/3})),w,h));
});
test('all twenty numbers, double and triple rings, bulls, wire and miss',()=>{
 const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
 order.forEach((n,i)=>{const a=i*Math.PI/10;for(const [r,prefix] of [[70,'S'],[103,'T'],[166,'D']]){const v=segmentAt({x:r*Math.sin(a),y:-r*Math.cos(a)});assert.equal(v.label,prefix+n);assert.equal(v.wire,false);}});
 assert.equal(segmentAt({x:0,y:0}).label,'Bull');assert.equal(segmentAt({x:0,y:10}).label,'25');
 assert.equal(segmentAt({x:0,y:-171}).label,'Mis');assert.equal(segmentAt({x:0,y:-107}).wire,true);
});
test('one new dart at a time: actual pixel changes, no duplicates, second new dart, removal',()=>{
 const empty=frame(),first=line(empty.slice(),240,90,137,2),second=line(first.slice(),406,198,240,2);
 const a=vision.detect(empty,first,'down');assert.equal(a.status,'detected',JSON.stringify(a));assert.equal(a.label,'T20');assert.equal(a.value,60);
 assert.equal(vision.detect(first,first,'down').status,'none');
 const b=vision.detect(first,second,'down');assert.equal(b.status,'detected',JSON.stringify(b));assert.equal(b.label,'D6');
 assert.equal(vision.compare(empty,empty).quiet,true);assert.equal(vision.compare(second,empty).quiet,false);
});
test('lighting, wide obstruction, wrong direction, multiple darts and near-wire changes are not confident',()=>{
 const a=frame();
 assert.equal(vision.detect(a,frame(155)).status,'uncertain');
 const wide=a.slice();for(let y=150;y<300;y++)for(let x=150;x<300;x++){const i=(y*w+x)*4;wide[i]=wide[i+1]=wide[i+2]=240;}
 assert.equal(vision.detect(a,wide).status,'uncertain');
 assert.equal(vision.detect(a,line(a.slice(),240,90,137,2),'right').status,'uncertain');
 assert.equal(vision.detect(a,line(line(a.slice(),240,90,137,2),406,198,240,2)).status,'uncertain');
 assert.equal(vision.detect(a,line(a.slice(),240,90,133,2)).status,'review');
});
test('perspective positions retained only for confirmed consistent hits, corrected and uncertain excluded',()=>{
 const a=frame(),r=vision.detect(a,line(a.slice(),240,90,137,2));
 const cap=confirmedCapture([r],bull,top,'one',undefined,c);assert.equal(cap.points.length,1);assert.equal(cap.points[0].segment,'T20');
 assert.equal(confirmedCapture([{...r,label:'D20'}],bull,top,'one',undefined,c),null);
 assert.equal(matchCapture([r,{...r,corrected:true}],bull,top,'one',c),null);
 const booked=matchCapture([r],bull,top,'one',c);assert.equal(bookedCapture(booked,'one',60,1,false),booked);assert.equal(bookedCapture(booked,'one',60,3,false),null);
});
test('Alpha 2: partial dart removal is not a new dart and mixed change is uncertain',()=>{
 const empty=frame(),a=line(empty.slice(),240,90,137,2),b=line(a.slice(),406,198,240,2);
 assert.equal(vision.detect(b,a,'down',empty).status,'removed');
 assert.equal(vision.detect(a,b,'down',empty).label,'D6');
 const other=line(empty.slice(),406,198,240,2);
 assert.equal(vision.detect(a,other,'down',empty).status,'uncertain');
 assert.equal(vision.occupancy(a,empty,empty).empty,true);
});
test('Alpha 2: dark shadow and backwards wide endpoint require review, never heatmap',()=>{
 const empty=frame(),shadow=empty.slice();
 for(let y=90;y<=137;y++)for(let x=238;x<=242;x++){const i=(y*w+x)*4;shadow[i]=shadow[i+1]=shadow[i+2]=35;}
 const r=vision.detect(empty,shadow,'down',empty);
 assert.equal(r.status,'review');assert.equal(r.confidence,'controle');
 assert.equal(confirmedCapture([r],bull,top,'shadow',undefined,c),null);
 const flight=line(empty.slice(),240,90,137,1);
 for(let y=130;y<=137;y++)for(let x=234;x<=246;x++){const i=(y*w+x)*4;flight[i]=flight[i+1]=flight[i+2]=240;}
 assert.equal(vision.detect(empty,flight,'down',empty).status,'review');
});
test('Alpha 2: distributed anchor motion, diagnostics and no movement from a single dart',()=>{
 const textured=frame(),shifted=frame();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,g=(Math.floor(x/4)+Math.floor(y/4))%2?70:190,j=(Math.floor((x+4)/4)+Math.floor(y/4))%2?70:190;
  textured[i]=textured[i+1]=textured[i+2]=g;shifted[i]=shifted[i+1]=shifted[i+2]=j;
 }
 assert.equal(vision.alignment(textured,shifted).moved,true);
 assert.equal(vision.alignment(textured,line(textured.slice(),240,90,137,2)).moved,false);
 assert.equal(vision.alignment(frame(),frame()).moved,false);
 assert.equal(vision.quality(frame(20)).brightness,20);
 assert.ok(vision.quality(textured).detail>2);
});

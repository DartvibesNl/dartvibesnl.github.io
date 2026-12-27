import test from 'node:test';
import assert from 'node:assert/strict';
import {feedbackReport} from '../src/analysis/feedback152.js';
test('report contains only explicit description, category and optional technical data',()=>{
 const raw={category:'Camera',description:'Zoom reageert niet',expected:'Na klikken 3×',profile:'private',room:'secret',match:{rest:32},width:390,height:844,online:true};
 const report=feedbackReport(raw);
 assert.match(report,/Onderwerp: Camera/);assert.match(report,/Zoom reageert niet/);
 assert.doesNotMatch(report,/390|private|secret|32|Technische info/);
 assert.match(feedbackReport({...raw,technical:true}),/390 × 844 · online/);
});
test('report rejects blank description and limits arbitrary fields',()=>{
 assert.throws(()=>feedbackReport({description:'  '}),/Beschrijf/);
 const report=feedbackReport({description:'x'.repeat(2000),category:'secret',expected:'y'.repeat(600)});
 assert.match(report,/Andere feedback/);assert.doesNotMatch(report,/secret/);assert.ok(!report.includes('x'.repeat(1001)));assert.ok(!report.includes('y'.repeat(501)));
});

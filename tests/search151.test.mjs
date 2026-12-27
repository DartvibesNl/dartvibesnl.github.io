import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesGame,normalizeSearch} from '../src/analysis/search151.js';
test('normalizes spelling, punctuation and accents',()=>assert.equal(normalizeSearch(' Bob’s 27 – Één '),'bobs 27 een'));
test('common Dutch and English aliases resolve established game IDs',()=>{
 for(const [q,id] of [['rond de klok','clock22'],['ATC','clock22'],['HALVE IT','halfeit'],['Bob’s 27','bob'],['tactics','cricket22'],['501','x01'],['big fish','170'],['eigen training maken','creator63']])assert.ok(matchesGame(q,{id}),q);
});
test('multiword queries require every token; no accidental score matches',()=>{
 assert.ok(matchesGame('checkout 121',{id:'121',category:'checkout'}));
 assert.equal(matchesGame('99',{id:'score',category:'score'}),false);
 assert.equal(matchesGame('geen bestaand spel',{id:'121',category:'checkout'}),false);
 assert.equal(matchesGame('***',{id:'121'}),false);
 assert.ok(matchesGame('   ',{id:'121'}));
});
test('category search handles both locales without duplicate routes',()=>{
 assert.ok(matchesGame('doubles',{id:'bob',category:'double'}));
 assert.ok(matchesGame('dubbels',{id:'clock22',category:'double'}));
 assert.ok(!matchesGame('dubbels',{id:'road122',category:'score'}));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {dartPoints,dartColor,halfTargets,halfResult,halfAim,standardHalf,extraHalf} from './input123.js';
test('point labels and board colors',()=>{
 assert.equal(dartPoints('D18'),36);assert.equal(dartPoints('T18'),54);
 assert.equal(dartPoints('Bull'),50);assert.equal(dartPoints('25'),25);
 assert.equal(dartColor('S20'),'black');assert.equal(dartColor('S1'),'white');
 assert.equal(dartColor('D20'),'red');assert.equal(dartColor('T19'),'green');
 assert.equal(dartColor('Mis'),null);
});
test('same colour requires three exact hits',()=>{
 assert.equal(halfResult('same',['T20','D18','Bull']),146);
 assert.equal(halfResult('same',['S20','S18','S13']),51);
 assert.equal(halfResult('same',['S20','S18','Mis']),0);
 assert.equal(halfResult('same',['S20','D20','T20']),0);
});
test('different colours and exact score',()=>{
 assert.equal(halfResult('different',['T20','T19','S20']),137);
 assert.equal(halfResult('different',['T20','D18','S20']),0);
 assert.equal(halfResult('exact',['T20','S5','Mis']),65);
 assert.equal(halfResult('exact',['T20','25','Mis']),85);
 assert.equal(halfResult('exact',['T20','T19','S4']),121);
 assert.equal(halfResult('exact',['T20','T20','Mis']),0);
});
test('old games retain nine targets; configured games get twelve',()=>{
 assert.equal(halfTargets({}).length,9);assert.equal(halfTargets({halfRounds123:[...standardHalf,...extraHalf]}).length,12);
 assert.equal(halfResult(20,['T20','D20','S19']),100);assert.equal(halfResult('D',['D18','T20','Mis']),36);
 assert.equal(halfResult('Bull',['Bull','25','S20']),75);
 assert.equal(halfAim('same',['T20']),'T20');assert.equal(halfAim('different',['T20','T19']),'S20');
});

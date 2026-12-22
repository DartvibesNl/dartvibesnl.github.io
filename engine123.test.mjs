import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as input from './input123.js';
import {valid70} from './next70.js';
const source=readFileSync(new URL('./game.js',import.meta.url),'utf8');
const range=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from)+from.length));
const actual=[
 range('function face(hit)','function setupTarget28'),
 range('function applyExtraHit(g,hit)','$(\'extraMiss\').onclick'),
 range('function uAdvance(g)','function uBotTarget(g,p)'),
 range('function addDraft123(state,hit,redraw)','function cricketPad123(g)'),
 range('function halfTotal123(g,n)','const renderExtra123=')
].join('\n');
function setup(kind,rounds,bot=false){
 const players=[0,1].map((i)=>({name:'Test '+i,score:kind==='halfeit'?40:0,rest:501,points:0,totalMarks:0,turn:[],hits:kind==='cricket'?[]:0,aims:[],darts:0,marks:{},opened:true,turnNo:0,roundScore:0,bot:bot&&i===1,num:i+1,lives:3}));
 const game={id:'test',kind,active:0,round:0,halfRounds123:rounds,players,bot,level:5,variant:'cricket',done:false,legDone:false};
 const undo=[],heat=[],botHeat=[];
 const ctx=vm.createContext({...input,valid70,hitValue:input.dartPoints,ext:{game,results:[],double:{}},lab:{heat},v2:{botHeat},extraUndo:undo,entryDraft123:{},activeExtra:kind,cricketGames:['cricket','tactics'],xGames:['doublein','masterout','handicap'],boardOrder:[20,1,18,4,13],simulateHit:aim=>aim,rememberBot:h=>botHeat.push(...h),showFlight:(_f,_n,_l,_v,done)=>done(),queueMicrotask:f=>f(),saveLab(){},saveExtra(){},renderExtra(){},$(){return{}},uFinishLeg(g,w){g.legDone=true;g.winner=w;}});
 vm.runInContext(actual,ctx);
 return {ctx,g:game,undo,heat,botHeat};
}
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
function draft(env,hits,limit=3){
 const {ctx,g,undo}=env;
 ctx.flushDraft123('extra',{hits,limit},g,ctx.extraThrow,()=>undo,()=>g,()=>false);
}
test('real Halve-It engine: both players play all twelve rounds, including colour and exact totals',()=>{
 const env=setup('halfeit',[...input.standardHalf,...input.extraHalf]);const {g}=env;
 const hits=input.standardHalf.map(n=>typeof n==='number'?['S'+n,'D'+n,'T'+n]:n==='D'?['D20','D10','D5']:n==='T'?['T20','T19','T18']:['25','Bull','25']);
 hits.push(['T20','D18','Bull'],['T20','T19','S20'],['T20','S5','Mis']);
 const expected=40+hits.reduce((score,h,i)=>score+input.halfResult(g.halfRounds123[i],h),0);
 for(const visit of hits){draft(env,visit);draft(env,visit);}
 assert.equal(g.done,true);assert.equal(g.round,12);assert.equal(g.players[0].score,expected);assert.equal(g.players[1].score,expected);assert.equal(g.players[0].darts,36);assert.equal(env.undo.length,24);
});
test('real draft sends missing darts as zero, misses halve score, commits are undoable as one',()=>{
 const env=setup('halfeit',[20,19]);draft(env,['D20']);
 assert.equal(env.g.players[0].score,80);same(env.g.players[0].halfHistory123[0].hits,['D20','Mis','Mis']);
 assert.equal(env.g.active,1);assert.equal(env.undo.length,1);assert.equal(env.undo[0].game.players[0].score,40);
 draft(env,[]);assert.equal(env.g.players[1].score,20);assert.equal(env.g.round,1);assert.equal(env.undo.length,2);
});
test('real Half-It exact input: invalid score ignored; 65, 85 and 121+ accepted',()=>{
 const env=setup('halfeit',['exact','exact']);const {ctx,g}=env;
 ctx.halfTotal123(g,179);assert.equal(g.players[0].darts,0);
 ctx.halfTotal123(g,65);ctx.halfTotal123(g,85);
 assert.equal(g.players[0].score,105);assert.equal(g.players[1].score,125);assert.equal(g.round,1);
 ctx.halfTotal123(g,121);ctx.halfTotal123(g,120);
 assert.equal(g.players[0].score,226);assert.equal(g.players[1].score,62);assert.equal(g.done,true);
});
test('real Halve-It engine bot: replies once and records both visits in a single undo snapshot',()=>{
 const env=setup('halfeit',['same','different','exact'],true);
 draft(env,['T20','T20','T20']);
 assert.equal(env.g.round,1);assert.equal(env.g.active,0);assert.equal(env.g.players[0].score,220);assert.equal(env.g.players[1].score,220);assert.equal(env.botHeat.length,3);assert.equal(env.undo.length,1);
 draft(env,['T20','T19','S20']);assert.equal(env.g.players[1].score,357);assert.equal(env.g.round,2);assert.equal(env.botHeat.length,6);
});
test('real Cricket engine: turfs, overflow points, closed targets, both players, early finish',()=>{
 const {ctx,g,undo}=setup('cricket');
 const commit=(hits)=>ctx.flushDraft123('u',{hits,limit:3},g,h=>{undo.push({game:structuredClone(g)});ctx.uApply(g,h);},()=>undo,()=>g,()=>false);
 commit(['T20','D20']);assert.equal(g.players[0].marks[20],3);assert.equal(g.players[0].points,40);assert.equal(g.active,1);
 commit(['T20']);assert.equal(g.players[1].marks[20],3);assert.equal(g.players[1].points,0);assert.equal(g.active,0);
 commit(['T20','T19','T18']);assert.equal(g.players[0].points,40);assert.equal(g.players[0].marks[19],3);assert.equal(g.players[0].marks[18],3);assert.equal(undo.length,3);
 commit([]);commit(['T17','T16','T15']);commit([]);commit(['Bull','25','T20']);
 assert.equal(g.legDone,true);assert.equal(g.winner,0);assert.equal(g.players[0].darts,11);
});
test('real Tactics includes targets 10 through 20',()=>{
 const {ctx,g}=setup('cricket');g.variant='tactics';same(ctx.uCricketTargets(g),[20,19,18,17,16,15,14,13,12,11,10,'Bull']);ctx.uApply(g,'T10');assert.equal(g.players[0].marks[10],3);
});
test('real JDC engine: 57 darts with Shanghai bonuses and double targets',()=>{
 const env=setup('jdc');const {ctx,g}=env;g.players.splice(1);
 for(let i=0;i<57;i++){const t=ctx.jdcTarget(i);ctx.applyExtraHit(g,t.type==='double'?t.n:['S','D','T'][i%3]+t.n);}
 assert.equal(g.done,true);assert.equal(g.players[0].darts,57);assert.equal(g.players[0].score,6*(10+11+12+13+14+15)+600+1100+6*(15+16+17+18+19+20)+600);
});
test('real 100 darts stops at dart 100 without filling an extra turn',()=>{
 const env=setup('hundred');env.g.players.splice(1);
 for(let i=0;i<33;i++)draft(env,['T20','S20','D20']);draft(env,['T20'],1);
 assert.equal(env.g.done,true);assert.equal(env.g.players[0].darts,100);assert.equal(env.g.players[0].score,4020);
});
test('real staged draft can edit an existing dart and never exceeds its limit',()=>{
 const {ctx}=setup('halfeit');const state={hits:[],edit:-1,limit:3};
 for(const h of ['S20','D18','T20','Bull'])ctx.addDraft123(state,h,()=>{});same(state.hits,['S20','D18','T20']);
 state.edit=1;ctx.addDraft123(state,'Bull',()=>{});same(state.hits,['S20','Bull','T20']);assert.equal(state.edit,-1);
});
test('real Shanghai: single double triple on the same target wins immediately',()=>{
 const env=setup('shanghai');draft(env,['S1','D1','T1']);assert.equal(env.g.done,true);assert.equal(env.g.winner,0);assert.equal(env.g.players[0].score,6);
});
test('real Killer: establish own double, eliminate opponent and stop on winning dart',()=>{
 const env=setup('killer');draft(env,['D1','D2','D2']);assert.equal(env.g.players[0].killer,true);assert.equal(env.g.players[1].lives,1);
 draft(env,[]);draft(env,['D2','D2','D2']);assert.equal(env.g.done,true);assert.equal(env.g.winner,0);assert.equal(env.g.players[0].darts,4);
});
test('real Double Trouble: fifteen darts on five changing doubles',()=>{
 const env=setup('trouble');const {g}=env;g.players.splice(1);g.weak=['D20','D1','D18','D4','D13'];
 for(let i=0;i<5;i++){const target=g.weak[i];draft(env,[target,target,target]);}
 assert.equal(g.done,true);assert.equal(g.players[0].score,15);assert.equal(g.players[0].darts,15);
});
test('legacy Halve-It saves without new settings still finish after nine rounds',()=>{
 const env=setup('halfeit');delete env.g.halfRounds123;env.g.players.splice(1);env.g.round=8;env.g.players[0].score=123;draft(env,['Bull']);assert.equal(env.g.players[0].score,173);assert.equal(env.g.done,true);assert.equal(env.g.round,9);
});
test('draft grouping works across bounded 120-entry undo history',()=>{
 const env=setup('halfeit',[20,19]);for(let i=0;i<120;i++)env.undo.push({id:i});draft(env,['T20','D20','S20']);
 assert.equal(env.undo.at(-1).game.players[0].score,40);assert.equal(env.undo.filter(s=>s.game).length,1);assert.equal(env.g.players[0].score,160);
});

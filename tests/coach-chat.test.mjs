import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyChat,coachTurn,chatKey,readChat,saveChat,clearChat} from '../src/analysis/coach-chat.js';
import {capture,createBackup,readBackup} from '../src/data/migration.js';
const storage=()=>{const m=new Map();return {get length(){return m.size;},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const last=r=>r.chat.messages.at(-1).text;
const report={lab:{stats:{legs:12,average:52.4,firstNineAverage:61.5,doubleRate:25,doubleHits:5,doubleAttempts:20,highestFinish:121},legVariation:10},coach:{focus:'doubles',evidence:['5 van 20 dubbels.']}};
test('ambiguous low darts and stored followups distinguish impact from angle',()=>{
 let r=coachTurn(emptyChat(),'Mijn pijlen gaan laag in het bord');assert.equal(r.chat.stage,'clarify');assert.match(last(r),/achterkant/);
 const s=storage();saveChat(s,'default',r.chat);r=coachTurn(readChat(s,'default'),'Onder de triple 20');assert.equal(r.chat.stage,'frequency');assert.match(last(r),/derde/);
 r=coachTurn(r.chat,'Vooral de derde pijl');assert.equal(r.game,'road122');assert.match(last(r),/Verander nog geen materiaal/);
});
test('angle and setup clarification does not diagnose or prescribe',()=>{
 let r=coachTurn(emptyChat(),'Mijn pijlen gaan laag');r=coachTurn(r.chat,'De achterkant hangt laag');assert.equal(r.chat.topic,'angle');assert.match(last(r),/oorzaak onbekend/);
 r=coachTurn(r.chat,'Intermediate shafts en standaard flights');assert.match(last(r),/één variabele/);assert.equal(r.chat.stage,'test');
 r=coachTurn(r.chat,'groepering');assert.match(last(r),/gelijke korte serie/);
});
test('real stats and exercises, unknown is not zero',()=>{
 let r=coachTurn(emptyChat(),'Ik mis veel dubbels',report);assert.match(last(r),/5\/20/);assert.equal(r.game,'bob');
 r=coachTurn(emptyChat(),'Mijn gemiddelde?',report);assert.match(last(r),/52,4/);assert.match(last(r),/12 vergelijkbare/);
 r=coachTurn(emptyChat(),'Welke training past bij mij?',report);assert.equal(r.game,'bob');assert.match(last(r),/5 van 20/);
 r=coachTurn(emptyChat(),'dubbels',{lab:{stats:{doubleAttempts:0}}});assert.match(last(r),/onbekend/);
});
test('profiles, back-up, deletion and corrupt data are isolated',()=>{
 const s=storage();s.setItem('dartvibesnl-history','[]');const a=coachTurn(emptyChat(),'dubbels').chat;saveChat(s,'default',a);assert.deepEqual(readChat(s,'default'),a);assert.deepEqual(readChat(s,'other'),emptyChat());
 const backup=readBackup(createBackup(capture(s)));assert.ok(JSON.stringify(backup).includes(chatKey('default')));
 s.setItem(chatKey('other'),'{');assert.throws(()=>readChat(s,'other'));assert.deepEqual(readChat(s,'default'),a);clearChat(s,'default');assert.equal(s.getItem('dartvibesnl-history'),'[]');assert.equal(s.getItem(chatKey('other')),'{');
});
test('bounded memory, input validation, user text not interpreted as instructions',()=>{
 let c=emptyChat();for(let i=0;i<30;i++)c=coachTurn(c,'hoi '+i).chat;assert.equal(c.messages.length,24);assert.equal(c.messages[0].text,'hoi 18');assert.throws(()=>coachTurn(c,' '));assert.throws(()=>coachTurn(c,'a'.repeat(501)));assert.throws(()=>chatKey('../x'));
 const r=coachTurn(c,'<script>alert(1)</script>');assert.equal(r.chat.messages.at(-2).text,'<script>alert(1)</script>');assert.match(last(r),/specifieker/);
});

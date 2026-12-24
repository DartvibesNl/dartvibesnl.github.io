import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat,clearChat} from '../src/analysis/coach-chat.js';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-24');
const turn=(c,t)=>coachTurn(c,t,null,day),last=r=>r.chat.messages.at(-1).text;
test('match outcome and tailored follow-up, separate future event',()=>{
 let r=turn(emptyChat(),'Ik heb morgen een toernooi');r=turn(r.chat,'Ik heb 3-2 verloren');
 assert.match(last(r),/3–2/);assert.equal(r.chat.reflection.outcome,'loss');assert.equal(r.chat.tournament.phase,'scheduled');
 r=turn(r.chat,'Dubbels');assert.equal(r.game,'bob');assert.match(last(r),/Bob’s 27/);
 r=turn(r.chat,'Ik heb 4-1 gewonnen');assert.equal(r.chat.reflection.outcome,'win');
});
test('reported doubles counts and percentage are not fabricated',()=>{
 let r=turn(emptyChat(),'Ik heb 3 van de 20 dubbels geraakt');assert.match(last(r),/15%/);
 r=turn(r.chat,'Ik miste 15 dubbels');assert.equal(r.chat.reflection.hits,null);r=turn(r.chat,'3 geraakt');
 assert.match(last(r),/16,7%/);assert.equal(r.chat.reflection.attempts,18);
 r=turn(r.chat,'Ik gooi 25% dubbels');assert.match(last(r),/25%/);r=turn(r.chat,'20 pogingen');assert.equal(r.chat.reflection.attempts,20);assert.equal(r.chat.reflection.hits,null);
});
test('self-reported finishes, route checking and impossible double-out',()=>{
 let r=turn(emptyChat(),'Ik heb 124 uitgegooid');assert.match(last(r),/In hoeveel pijlen/);
 r=turn(r.chat,'3 pijlen');assert.equal(r.chat.reflection.darts,3);
 r=turn(r.chat,'T20 T16 D8');assert.match(last(r),/route klopt/);
 r=turn(r.chat,'Ik checkte 169 in 3 pijlen');assert.match(last(r),/kan niet/);
 r=turn(emptyChat(),'Ik heb bijna 170 uitgegooid');assert.equal(r.chat.reflection,null);
 r=turn(emptyChat(),'Ik checkte 109 in 2 pijlen');assert.match(last(r),/kan niet/);
});
test('maximum counts and forms, explicit questions remain distinct',()=>{
 let r=turn(emptyChat(),'Ik gooi 55 gemiddeld');r=turn(r.chat,'Ik gooide vandaag 2 180’s');assert.equal(r.chat.reportedAverage,null);
 r=turn(r.chat,'5 legs');assert.match(last(r),/2 keer 180 over 5 legs/);
 r=turn(r.chat,'Hoeveel 180s heb ik gegooid?');assert.match(last(r),/onbekend/);
 r=turn(r.chat,'Ik kan opeens niet meer darten');assert.match(last(r),/Eén mindere sessie/);
 r=turn(r.chat,'Scoring');assert.equal(r.game,'road122');
 r=turn(r.chat,'Ik heb pijn en gooi slecht');assert.match(last(r),/pauzeer/);
});
test('reflection survives reload and is scoped to profile, no history writes',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 let r=turn(emptyChat(),'Ik miste 15 dubbels');saveChat(storage,'default',r.chat);
 assert.equal(m.size,1);assert.equal(readChat(storage,'other').reflection,null);
 r=turn(readChat(storage,'default'),'3 geraakt');assert.match(last(r),/16,7%/);
 clearChat(storage,'default');assert.equal(readChat(storage,'default').reflection,null);
});

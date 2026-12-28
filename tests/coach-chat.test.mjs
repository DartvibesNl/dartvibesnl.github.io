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
 let c=emptyChat();for(let i=0;i<50;i++)c=coachTurn(c,'hoi '+i).chat;assert.equal(c.messages.length,80);assert.equal(c.messages[0].text,'hoi 10');assert.throws(()=>coachTurn(c,' '));assert.throws(()=>coachTurn(c,'a'.repeat(501)));assert.throws(()=>chatKey('../x'));
 const r=coachTurn(c,'<script>alert(1)</script>');assert.equal(r.chat.messages.at(-2).text,'<script>alert(1)</script>');assert.match(last(r),/specifieker/);
});

import {tournamentPrompt,tournamentSchedule} from '../src/analysis/coach-tournament.js';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-23');
test('tournament preparation uses stats, survives reload and follows up next day',()=>{
 let r=coachTurn(emptyChat(),'Ik heb vandaag een toernooi, wat kan ik het beste oefenen?',report,day);assert.equal(r.chat.tournament.day,day);assert.equal(r.game,'bob');assert.match(last(r),/Bob’s 27/);assert.equal(tournamentPrompt(r.chat.tournament,day),null);
 const s=storage();saveChat(s,'default',r.chat);const saved=readChat(s,'default');assert.match(tournamentPrompt(saved.tournament,day+1),/Hoe ging je toernooi/);assert.equal(tournamentPrompt(readChat(s,'other').tournament,day+1),null);
 r=coachTurn(saved,'Ging slecht',report,day+1);assert.equal(r.chat.tournament.phase,'debrief');assert.match(last(r),/Waar ging het vooral mis/);assert.equal(tournamentPrompt(r.chat.tournament,day+1),null);
 r=coachTurn(r.chat,'Scoring ging goed maar ik miste veel dubbels',report,day+1);assert.equal(r.chat.tournament.goal,'doubles');assert.equal(r.game,'bob');assert.match(last(r),/Zelf|jouw terugblik/);assert.match(last(r),/Mijn trainingsplan/);assert.equal(tournamentPrompt(r.chat.tournament,day+2),null);
});
test('unknown date, tomorrow, rescheduling and cancellation avoid false followups',()=>{
 let r=coachTurn(emptyChat(),'Ik heb een toernooi wat kan ik oefenen?',report,day);assert.equal(r.chat.tournament.confirmed,false);assert.match(tournamentPrompt(r.chat.tournament,day+1),/al gespeeld/);
 r=coachTurn(r.chat,'Morgen',report,day);assert.equal(r.chat.tournament.day,day+1);assert.equal(tournamentPrompt(r.chat.tournament,day+1),null);assert.ok(tournamentPrompt(r.chat.tournament,day+2));
 r=coachTurn(r.chat,'Nog niet gespeeld, verplaatst naar 27 december 2026',report,day+2);assert.equal(r.chat.tournament.day,day+4);assert.equal(tournamentPrompt(r.chat.tournament,day+4),null);
 r=coachTurn(r.chat,'Afgelast',report,day+3);assert.equal(r.chat.tournament.phase,'cancelled');assert.equal(tournamentPrompt(r.chat.tournament,day+10),null);
});
test('tournament memory persists independently of bounded chat and old saves migrate',()=>{
 const s=storage();s.setItem(chatKey('default'),JSON.stringify({version:1,topic:'general',stage:'none',messages:[]}));assert.equal(readChat(s,'default').tournament,null);
 let r=coachTurn(readChat(s,'default'),'Toernooi morgen',report,day);for(let n=0;n<50;n++)r=coachTurn(r.chat,'Hoi '+n,report,day);assert.equal(r.chat.messages.length,80);assert.equal(r.chat.tournament.day,day+1);
 saveChat(s,'default',r.chat);assert.ok(tournamentPrompt(readChat(s,'default').tournament,day+2));clearChat(s,'default');assert.equal(readChat(s,'default').tournament,null);
});
test('good and mixed results, specific scoring, finishing, pressure, and unknown',()=>{
 for(const [text,goal] of [['Ik scoorde te weinig','scoring'],['Finishing','finishing'],['Zenuwen en spanning','variation'],['Afwisselend','auto']]){
  let r=coachTurn(emptyChat(),'Ik heb vandaag een toernooi',report,day);r=coachTurn(r.chat,'Ging wisselend',report,day+1);r=coachTurn(r.chat,text,report,day+1);assert.equal(r.chat.tournament.goal,goal,text);
 }
 let r=coachTurn(emptyChat(),'Ik heb vandaag een toernooi',report,day);r=coachTurn(r.chat,'Ging goed',report,day+1);assert.match(last(r),/Wat werkte het beste/);r=coachTurn(r.chat,'Weet niet',report,day+1);assert.match(last(r),/eerste op een finish/);assert.equal(r.chat.tournament.phase,'debrief');
});
test('typed sports preferences persist across unrelated turns and are independently erasable',()=>{
 const s=storage();let r=coachTurn(emptyChat(),'Mijn favoriete dubbel is D16',report,day);
 r=coachTurn(r.chat,'Mijn doelgemiddelde is 60',report,day);
 r=coachTurn(r.chat,'Ik gooi met 24 gram',report,day);
 r=coachTurn(r.chat,'Ik gebruik intermediate shafts',report,day);
 r=coachTurn(r.chat,'Wat is de afstand van bull tot oche?',report,day);
 saveChat(s,'default',r.chat);assert.deepEqual(readChat(s,'default').memory,{favorite:16,target:60,weight:24,shaft:'intermediate'});
 assert.equal(readChat(s,'other').memory.favorite,null);
 r=coachTurn(readChat(s,'default'),'Wat weet je over mijn darten?',report,day);assert.match(last(r),/D16/);assert.match(last(r),/24 g/);
 r=coachTurn(r.chat,'Mijn favoriete dubbel is D99',report,day);assert.equal(r.chat.memory.favorite,16);
 r=coachTurn(r.chat,'Hoe kan ik beter worden?',report,day);assert.match(last(r),/60 gemiddeld/);
 r=coachTurn(r.chat,'Wis coachgeheugen',report,day);assert.equal(r.chat.memory.favorite,null);assert.ok(r.chat.messages.length>2);
});
test('new informal coaching language, health prioritization and older conversations',()=>{
 let r=coachTurn(emptyChat(),'Haai',report,day);assert.match(last(r),/Hallo!/);
 r=coachTurn(r.chat,'Mijn darts gaan steeds links',report,day);assert.match(last(r),/naast je doelvak/);
 r=coachTurn(r.chat,'Ik gooi steeds 26',report,day);assert.match(last(r),/lage beurten/i);
 r=coachTurn(r.chat,'Ik heb pijn en wil een trainingsplan',report,day,{development:{profile:'default',snapshot:{}}});assert.match(last(r),/pauzeer/);assert.equal(r.planGoal,undefined);
 const s=storage();s.setItem(chatKey('default'),JSON.stringify({version:1,topic:'general',stage:'none',messages:[]}));assert.equal(readChat(s,'default').memory.weight,null);
});
test('beta goal comparison uses saved measured sample separately and supports targeted deletion',()=>{
 let r=coachTurn(emptyChat(),'Ik wil 60 gemiddeld',report,day);assert.equal(r.chat.memory.target,60);
 r=coachTurn(r.chat,'Ik gooi 55 gemiddeld',report,day);assert.equal(r.chat.memory.target,60);
 r=coachTurn(r.chat,'Hoe ver ben ik van mijn doel?',report,day);
 assert.match(last(r),/60/);assert.match(last(r),/opgeslagen 501-gemiddelde/);assert.match(last(r),/zelfgemelde gemiddelde.*55/);
 r=coachTurn(r.chat,'Hoe ver ben ik van mijn doel?',null,day);assert.match(last(r),/geen betrouwbare opgeslagen 501-legs/);
 r=coachTurn(r.chat,'Mijn favoriete dubbel is D16',report,day);
 r=coachTurn(r.chat,'Vergeet mijn doelgemiddelde',report,day);assert.equal(r.chat.memory.target,null);assert.equal(r.chat.memory.favorite,16);
 r=coachTurn(r.chat,'Hoe ver ben ik van mijn doel?',report,day);assert.match(last(r),/nog geen doelgemiddelde/);
});

test('optional tournament calendar follows the existing scheduled event, focus and date',()=>{
 const r=coachTurn(emptyChat(),'Ik heb morgen een toernooi, vooral dubbels',report,day);
 const event=r.chat.tournament;assert.equal(event.prepFocus,'doubles');assert.equal(tournamentSchedule(event,day).length,2);assert.equal(tournamentSchedule(event,day)[1].title,'Toernooidag');assert.deepEqual(tournamentSchedule(event,day+2),[]);
 const longer={...event,day:day+30};const rows=tournamentSchedule(longer,day);assert.equal(rows.length,7);assert.equal(rows[0].day,day+24);assert.equal(rows.find(x=>x.game==='bob').game,'bob');assert.equal(rows.filter(x=>x.game===null).length,4);
 const s=storage();saveChat(s,'default',r.chat);assert.equal(readChat(s,'default').tournament.prepFocus,'doubles');
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat,chatKey} from '../src/analysis/coach-chat.js';
import {checkedPersonal,personalChoices} from '../src/analysis/coach-personal160.js';
const day=20800,turn=(c,q,report=null,d=day)=>coachTurn(c,q,report,d),last=r=>r.chat.messages.at(-1).text;
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('guided coaching from a qualitative statement, no recorded legs and no guessed rate',()=>{
 const s=store();s.setItem('dartvibesnl-history','[]');
 let r=turn(emptyChat(),'Ik ben selcht op dubbels');assert.match(last(r),/geen 501-potje/);assert.match(last(r),/Welke dubbels/i);assert.equal(r.chat.personal.rate,null);
 assert.deepEqual(personalChoices(r.chat),['D16','D20','Alles','Weet ik niet']);
 r=turn(r.chat,'D16 en D20');assert.match(last(r),/Hoe lang dart je gemiddeld op een dag/);assert.deepEqual(r.chat.personal.targets,[16,20]);
 saveChat(s,'default',r.chat);r=turn(readChat(s,'default'),'2 uur');
 assert.equal(r.chat.personal.usualMinutes,120);assert.equal(r.chat.personal.phase,'frequency');assert.match(last(r),/Hoe vaak per week/);assert.deepEqual(personalChoices(r.chat),['1 keer per week','2 keer per week','3 keer per week','4 keer per week','Wisselt']);
 r=turn(r.chat,'3 keer per week');assert.equal(r.chat.personal.weeklySessions,3);assert.equal(r.chat.personal.blockMinutes,45);assert.match(last(r),/D16, D20/);assert.match(last(r),/PERSOONLIJK WEEKSHEMA/);assert.match(last(r),/Sessie 3/);assert.deepEqual(r.games,['bob','map83','121']);assert.equal(r.planGoal,undefined);
 saveChat(s,'default',r.chat);assert.equal(s.getItem('dartvibesnl-history'),'[]');assert.equal(readChat(s,'other').personal.average,null);
 r=turn(readChat(s,'default'),'korter');assert.equal(r.chat.personal.blockMinutes,22);assert.equal(r.chat.personal.usualMinutes,120);
 r=turn(r.chat,'Ging beter');assert.match(last(r),/Wat merkte je/);r=turn(r.chat,'Meer treffers');assert.match(last(r),/niet een automatisch gemeten resultaat/);
 r=turn(r.chat,'Wat was mijn trainingsschema?');assert.match(last(r),/22 min/);assert.equal(r.chat.personal.usualMinutes,120);
});
test('reported average, normal level and double percentage remain distinct across topics and reload',()=>{
 const s=store();
 let r=turn(emptyChat(),'Ik gooi 55 gemiddeld');r=turn(r.chat,'45');
 r=turn(r.chat,'Ik raak 4 van de 20 dubbels');assert.equal(r.chat.personal.average,55);assert.equal(r.chat.personal.normal,45);assert.equal(r.chat.personal.rate,20);assert.equal(r.chat.personal.hits,4);assert.equal(r.chat.personal.attempts,20);
 r=turn(r.chat,'Ik ben slecht op dubbels');r=turn(r.chat,'Alles');r=turn(r.chat,'20 minuten');assert.equal(r.chat.personal.phase,'frequency');
 r=turn(r.chat,'2 keer per week');assert.equal(r.chat.personal.phase,'goal');assert.match(last(r),/concreet gemiddelde/);
 r=turn(r.chat,'60 gemiddeld');assert.equal(r.chat.personal.goalAverage,60);assert.match(last(r),/Zelfgemeld gemiddelde: 55/);assert.match(last(r),/Zelfgemeld dubbelpercentage: 20%/);assert.match(last(r),/Doelgemiddelde dat je zelf noemde: 60/);
 saveChat(s,'default',r.chat);r=turn(readChat(s,'default'),'Wat is mijn gemiddelde?');assert.match(last(r),/zelfgemelde gemiddelde is 55/i);
 r=turn(r.chat,'Wis coachgeheugen');assert.deepEqual(r.chat.personal,checkedPersonal(null));
});
test('unknowns are optional; explicit personal plan asks focus and time, no score requirements',()=>{
 let r=turn(emptyChat(),'Maak mijn persoonlijke trainingsplan');assert.match(last(r),/Welk onderdeel/);
 r=turn(r.chat,'Scoring');assert.match(last(r),/Hoe lang dart je/);
 r=turn(r.chat,'Weet ik niet');assert.equal(r.chat.personal.usualMinutes,null);assert.equal(r.chat.personal.phase,'frequency');
 r=turn(r.chat,'Wisselt');assert.equal(r.chat.personal.weeklySessions,null);assert.equal(r.chat.personal.blockMinutes,15);assert.deepEqual(r.games,['road122','99']);
 r=turn(emptyChat(),'Ik mis veel dubbels');r=turn(r.chat,'Alles');assert.match(last(r),/Hoe lang dart je/);
 r=turn(r.chat,'0');assert.equal(r.chat.personal.blockMinutes,0);assert.equal(r.games,undefined);assert.match(last(r),/rustdag/);
});
test('training inputs are bounded; health, new topic, tournament and factual questions keep priority',()=>{
 let r=turn(emptyChat(),'Ik ben slecht op dubbels');r=turn(r.chat,'Alles');
 r=turn(r.chat,'Wat is de afstand tot de oche?');assert.match(last(r),/2,37 m/);
 r=turn(r.chat,'Maak een persoonlijk trainingsplan voor dubbels');r=turn(r.chat,'Mijn arm doet zeer');assert.equal(r.game,null);assert.equal(r.chat.personal.phase,null);assert.equal(r.generativeEligible,false);assert.match(last(r),/pauzeer/);
 r=turn(emptyChat(),'Ik dart elke dag 3 sessies van 30 minuten');assert.equal(r.chat.personal.usualMinutes,90);assert.match(last(r),/Welk onderdeel/);r=turn(r.chat,'Scoring');assert.equal(r.chat.personal.blockMinutes,45);assert.equal(r.chat.personal.weeklySessions,7);assert.match(last(r),/maximaal vier gerichte sessies/);
 r=turn(r.chat,'Ik heb morgen een toernooi');r=turn(r.chat,'Ging slecht',null,day+2);assert.equal(r.chat.tournament.phase,'debrief');
 const s=store(),old=emptyChat();delete old.personal;s.setItem(chatKey('default'),JSON.stringify(old));assert.deepEqual(readChat(s,'default').personal,checkedPersonal(null));
});
test('manual mixed average/rate are not inferred or fabricated',()=>{
 let r=turn(emptyChat(),'Ik gooi 55 gemiddeld en ik raak 15% van de dubbels');assert.equal(r.chat.personal.average,55);assert.equal(r.chat.personal.rate,15);assert.equal(r.chat.personal.attempts,null);
 r=turn(r.chat,'Ik ben slecht op dubbels');assert.equal(r.chat.personal.rate,15);
 r=turn(r.chat,'Wis zelfgemelde gegevens');assert.deepEqual(r.chat.personal,checkedPersonal(null));
});
test('natural percentage words, context resumption and measured stats remain separate',()=>{
 let r=turn(emptyChat(),'Ik raak 20 procent op de dubbels');assert.equal(r.chat.personal.rate,20);
 r=turn(r.chat,'Ik ben slecht op dubbels');r=turn(r.chat,'D16');r=turn(r.chat,'Hoe hoog hangt het dartbord?');assert.match(last(r),/1,73/);
 r=turn(r.chat,'Waar waren we?');assert.match(last(r),/Hoe lang dart je/);r=turn(r.chat,'15 minuten');assert.match(last(r),/Hoe vaak per week/);r=turn(r.chat,'2 keer per week');assert.match(last(r),/20%/);
 r=turn(r.chat,'Ik gooi 55 gemiddeld');r=turn(r.chat,'Wat is mijn gemiddelde?',{lab:{stats:{legs:12,average:52.4}}});assert.match(last(r),/52,4/);assert.match(last(r),/zelfgemelde gemiddelde is 55/i);
});

test('extended self-reported player profile captures goal, schedule, experience and playing context',()=>{
 let r=turn(emptyChat(),'Ik gooi 55 gemiddeld en ik wil naar 60');
 assert.equal(r.chat.personal.average,55);assert.equal(r.chat.personal.goalAverage,60);
 r=turn(r.chat,'Ik dart al 3 jaar, train 3 keer per week bij een club');
 assert.equal(r.chat.personal.experienceMonths,36);assert.equal(r.chat.personal.weeklySessions,3);assert.equal(r.chat.personal.level,'club');
 const summary=(awaitless=>awaitless)(r.chat.personal);
 assert.equal(summary.experienceMonths,36);
 assert.match(last(r),/legs|Wat gooi|Hoeveel/);
});
test('weekly frequency parser supports daily, every other day and spelled-out numbers',()=>{
 let r=turn(emptyChat(),'Ik train 4 keer per week');assert.equal(r.chat.personal.weeklySessions,4);
 r=turn(emptyChat(),'Ik dart om de dag');assert.equal(r.chat.personal.weeklySessions,3);
 r=turn(emptyChat(),'Ik train drie keer per week');assert.equal(r.chat.personal.weeklySessions,3);
 r=turn(emptyChat(),'Ik speel dagelijks bij een club');assert.equal(r.chat.personal.weeklySessions,7);assert.equal(r.chat.personal.level,'club');
});
test('detailed weekly plan uses real exercise routes and caps structured sessions',()=>{
 let r=turn(emptyChat(),'Maak mijn persoonlijke trainingsplan voor dubbels');
 r=turn(r.chat,'Scoring en dubbels'); // focus is clarified as a balanced priority
 r=turn(r.chat,'30 minuten');
 assert.equal(r.chat.personal.phase,'frequency');
 r=turn(r.chat,'5 keer per week');
 assert.equal(r.chat.personal.weeklySessions,5);
 assert.match(last(r),/maximaal vier gerichte sessies/);
 assert.match(last(r),/Sessie 4/);
 assert.deepEqual(r.games,['road122','bob','121','consistent60']);
});

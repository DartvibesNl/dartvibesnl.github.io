import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coachTurn,emptyChat,readChat,saveChat,clearChat} from '../src/analysis/coach-chat.js';
import {checkedDialogue,dialogueChoices} from '../src/analysis/coach-dialogue143.js';
import {dayOf} from '../src/analysis/performance.js';
const day=dayOf('2026-12-25'),report={lab:{stats:{legs:12,average:55,doubleRate:25,doubleAttempts:20,doubleHits:5}},coach:{focus:'doubles',evidence:['5 van 20 dubbels.']}};
const turn=(c,t,opts={})=>coachTurn(c,t,report,day,opts),last=r=>r.chat.messages.at(-1).text;
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('realistic uncertain conversation across reload, each answer advances exactly one question',()=>{
 let r=turn(emptyChat(),'Ik gooi echt slecht');
 assert.match(last(r),/Wat ging vooral mis/);assert.ok(dialogueChoices(r.chat).includes('Alles'));
 r=turn(r.chat,'Alles');assert.equal(r.chat.dialogue.phase,'scope');assert.match(last(r),/wedstrijden.*training.*allebei/);
 r=turn(r.chat,'Allebei');assert.equal(r.chat.dialogue.phase,'duration');assert.equal(r.chat.dialogue.scope,'both');
 const s=storage();saveChat(s,'default',r.chat);assert.equal(readChat(s,'other').dialogue,null);
 r=turn(readChat(s,'default'),'Al een paar dagen');assert.equal(r.chat.dialogue.phase,'symptom');assert.equal(r.chat.dialogue.duration,'recent');
 r=turn(r.chat,'Weet ik niet');assert.equal(r.chat.dialogue.phase,'review');assert.deepEqual(r.games,['road122','bob','121']);assert.match(last(r),/één oefening/);
 r=turn(r.chat,'Ging beter');assert.match(last(r),/jouw terugblik/);assert.equal(r.chat.dialogue.phase,'review');
 r=turn(r.chat,'Nog steeds slecht');assert.match(last(r),/geen duidelijk verschil/);assert.equal(r.chat.dialogue.phase,'review');
 r=turn(r.chat,'Andere oefening');assert.deepEqual(r.games,['map83','consistent60','ladder']);
 r=turn(r.chat,'Nieuw onderwerp');assert.equal(r.chat.dialogue,null);
});
test('broad, uncertain and colloquial replies do not fall back or loop',()=>{
 for(const t of ['alles','Alles eigenlijk','allemaal','bijna alles','gwn alles','alles bro','alles gaat slecht','beetje van alles','alle drie','alles een beetje','ik weet het niet','weet ik niet','geen idee man','idk','nee eigenlijk niet']){
  let r=turn(emptyChat(),'Ik gooi echt slecht');r=turn(r.chat,t);
  assert.equal(r.chat.dialogue?.phase,'scope',t+' '+last(r));assert.doesNotMatch(last(r),/Kun je iets specifieker/);
 }
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'Alles');r=turn(r.chat,'Alles');r=turn(r.chat,'Alles');
 assert.equal(r.chat.dialogue.phase,'review');assert.equal(r.games.length,3);
});
test('specific symptoms, corrections, comparisons and no fabricated measurements',()=>{
 for(const [text,game] of [['Ik kom niet op een finish','road122'],['Ik kom wel op een finish maar mis dubbels','bob'],['Finishing routes','121'],['Wisselend ritme','consistent60']]){
  let r=turn(emptyChat(),'Alles gaat slecht met darten');r=turn(r.chat,'Niet in wedstrijden maar tijdens training');assert.equal(r.chat.dialogue.scope,'practice');
  r=turn(r.chat,'Al 2 weken');assert.equal(r.chat.dialogue.duration,'longer');r=turn(r.chat,text);assert.equal(r.game,game,text+' '+last(r));assert.match(last(r),/aparte meting/);
 }
 let r=turn(emptyChat(),'Gisteren ging het beter');assert.match(last(r),/geen|zonder/i);assert.equal(r.chat.dialogue.phase,'scope');
 r=turn(r.chat,'Ik raakte 3 van de 20 dubbels');assert.equal(r.chat.dialogue,null);assert.match(last(r),/15%/);
});
test('tournament uncertainty asks once then offers balanced plan, with distinct focus alternatives',()=>{
 let r=coachTurn(emptyChat(),'Ik heb vandaag een toernooi',report,day);
 r=coachTurn(r.chat,'Ging slecht',report,day+1);r=coachTurn(r.chat,'Alles',report,day+1);
 assert.equal(r.chat.tournament.probe,true);assert.match(last(r),/eerste op een finish/);
 const saved=r.chat;r=coachTurn(saved,'Weet ik niet',report,day+1);assert.equal(r.chat.tournament.goal,'auto');assert.match(last(r),/Mijn trainingsplan/);
 r=coachTurn(saved,'Ik kwam niet op een finish',report,day+1);assert.equal(r.chat.tournament.goal,'scoring');
 r=coachTurn(saved,'Ik kwam wel op een finish',report,day+1);assert.equal(r.chat.tournament.goal,'doubles');
});
test('contextual short replies and old average/reflection paths',()=>{
 let r=turn(emptyChat(),'Ik mis veel dubbels');r=turn(r.chat,'Alles');assert.match(last(r),/geen enkele specifieke dubbel/);assert.deepEqual(r.games,['bob','map83']);
 r=turn(emptyChat(),'Mijn pijlen gaan laag');r=turn(r.chat,'Beide');assert.match(last(r),/invalshoek/);
 r=turn(emptyChat(),'Mijn darts zitten steeds in de 5 en 1');r=turn(r.chat,'Ja');assert.match(last(r),/links \(5\).*rechts \(1\)/);
 r=turn(emptyChat(),'Ik gooi 55 gemiddeld');r=turn(r.chat,'Allebei');assert.match(last(r),/55 gemiddeld/);assert.equal(r.chat.reportedAverage.value,55);
 r=turn(emptyChat(),'Ik miste 15 dubbels');r=turn(r.chat,'Weet ik niet');assert.match(last(r),/niets invullen/);
});
test('health, factual routes, unrelated questions and old chat compatibility',()=>{
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'Ik heb pijn');assert.equal(r.chat.dialogue,null);assert.match(last(r),/pauzeer/);
 r=turn(emptyChat(),'Alles');r=turn(r.chat,'Hoe gooi ik 170 uit?',{routeFor:()=>['T20','T20','Bull']});assert.match(last(r),/170 uitgooien/);assert.equal(r.chat.dialogue.phase,'scope');
 const s=storage(),c=emptyChat();delete c.dialogue;saveChat(s,'default',c);assert.equal(readChat(s,'default').dialogue,null);
 assert.equal(checkedDialogue({phase:'invented',symptom:'scoring'}),null);assert.equal(checkedDialogue({phase:'scope',scope:'secret'}).scope,null);
 clearChat(s,'default');assert.equal(readChat(s,'default').dialogue,null);
});
test('clarification, recap, direct plan generation and context after a question',()=>{
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'Wat bedoel je?');assert.match(last(r),/thuis oefent/);assert.equal(r.chat.dialogue.phase,'scope');
 r=turn(r.chat,'Training');r=turn(r.chat,'Ik snap het niet');assert.equal(r.chat.dialogue.phase,'duration');assert.match(last(r),/weken/);
 r=turn(r.chat,'Vandaag');r=turn(r.chat,'Dubbels');assert.equal(r.chat.dialogue.phase,'review');assert.equal(r.game,'bob');
 r=turn(r.chat,'Waar waren we?');assert.match(last(r),/training.*vandaag.*dubbels/);
 r=turn(r.chat,'Ja');assert.equal(r.game,'bob');assert.equal(r.chat.dialogue.phase,'review');
 r=turn(r.chat,'Maak een trainingsplan',{development:{profile:'default',snapshot:{legs:[],visits:[]}}});assert.equal(r.planGoal,'doubles');
});
test('Alpha 2: slang, misspellings and compound answers preserve each stated detail',()=>{
 for(const word of ['alles eig','ik mis alles','ik raak niks','alles lukt niet','alles eigelijk','alles zowat','kweenie','geen id']){
  let r=turn(emptyChat(),'Ik gooi echt slecht');r=turn(r.chat,word);
  assert.equal(r.chat.dialogue?.phase,'scope',word+' '+last(r));
 }
 let r=turn(emptyChat(),'Ik gooi kut');assert.equal(r.chat.dialogue.phase,'scope');
 r=turn(r.chat,'thuis tijdens trainning sinds 2 weken en ik mis dubbells');
 assert.equal(r.chat.dialogue.phase,'review');assert.equal(r.chat.dialogue.scope,'practice');assert.equal(r.chat.dialogue.duration,'longer');assert.equal(r.game,'bob');
 r=turn(emptyChat(),'Ik gooi slecht in wedstrijden sinds een week, scoring gaat goed maar ik mis dubbels');
 assert.equal(r.chat.dialogue?.scope,'match');assert.equal(r.chat.dialogue?.duration,'recent');assert.equal(r.game,'bob');
});
test('Alpha 2: a fact detour survives reload, and the previous training can be resumed',()=>{
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'training');
 r=turn(r.chat,'Hoe gooi ik 170 uit?',{routeFor:()=>['T20','T20','Bull']});
 assert.match(last(r),/170 uitgooien/);assert.equal(r.chat.dialogue.phase,'duration');
 const s=storage();saveChat(s,'default',r.chat);r=turn(readChat(s,'default'),'Ga verder');
 assert.match(last(r),/training/);assert.equal(r.chat.dialogue.phase,'duration');
 r=turn(r.chat,'Vandaag');r=turn(r.chat,'Scoring is goed maar dubbels slecht');
 assert.equal(r.game,'bob');assert.equal(r.chat.dialogue.symptom,'doubles');
});
test('Alpha 2: review responds to the actual answer, varies exercises, and respects stop',()=>{
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'training');r=turn(r.chat,'vandaag');r=turn(r.chat,'dubbels');
 r=turn(r.chat,'andere oefening');assert.equal(r.game,'map83');
 r=turn(r.chat,'ja');assert.equal(r.game,'map83');
 r=turn(r.chat,'andere oefening');assert.equal(r.game,'double60');
 r=turn(r.chat,'Ging beter');assert.ok(dialogueChoices(r.chat).includes('Meer treffers'));
 r=turn(r.chat,'Meer treffers');assert.match(last(r),/gerichte|gericht|verschil/);assert.equal(r.chat.dialogue.reviewStep,'result');
 r=turn(r.chat,'Nog steeds slecht');assert.ok(dialogueChoices(r.chat).includes('Even stoppen'));
 r=turn(r.chat,'Zelfde oefening');assert.equal(r.game,'double60');
 r=turn(r.chat,'Even stoppen');assert.equal(r.chat.dialogue,null);
});
test('Alpha 2: context correction and old persisted review state are safe',()=>{
 let r=turn(emptyChat(),'Alles');r=turn(r.chat,'Geen idee');r=turn(r.chat,'training');
 assert.equal(r.chat.dialogue.scope,'practice');assert.equal(r.chat.dialogue.phase,'duration');
 r=turn(r.chat,'vandaag');r=turn(r.chat,'al twee weken');assert.equal(r.chat.dialogue.duration,'longer');assert.equal(r.chat.dialogue.phase,'symptom');
 const d=checkedDialogue({phase:'review',symptom:'doubles'});assert.equal(d.reviewStep,'result');
 assert.equal(checkedDialogue({phase:'review',reviewStep:'unsupported'}).reviewStep,'result');
});

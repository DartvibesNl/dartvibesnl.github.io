import {test} from 'node:test';
import assert from 'node:assert/strict';
import {knowledgeAnswer,knowledgeSources} from '../src/analysis/coach-knowledge.js';
import {coachTurn,emptyChat,readChat,saveChat,chatKey} from '../src/analysis/coach-chat.js';
const ask=(s,options)=>knowledgeAnswer(s,options);const text=s=>ask(s)?.text||'';
test('board setup: Dutch typo, diagonal, height, face not wall, soft-tip distinction',()=>{
 for(const q of ['Wat is de aftand naar de bull naar de oche?','Hoe ver is de oche?','Hoe hoog moet mijn dartbord hangen?','Wat is de diagonale afstand van de bull tot de oche?']){
  const a=ask(q);assert.match(a.text,/1,73 m/);assert.match(a.text,/2,37 m/);assert.match(a.text,/2,93 m/);assert.match(a.text,/niet vanaf de muur/);assert.ok(a.sources.includes('ndbSetup'));
 }
 assert.match(text('En softtip?'),/2,44 m/);assert.match(text('Hoe hoog hangt een elektronisch dartbord?'),/2,984 m/);assert.match(text('Wat is het verschil tussen steel-tip en soft-tip?'),/2,44 m/);
 assert.match(text('Hoe groot is de bull?'),/12,7 mm/);assert.match(text('Hoe breed is een triple?'),/8 mm/);
});
test('scoring, rules and vocabulary',()=>{
 for(const [q,pattern] of [['Wat is een bust?',/terug naar 32/],['Hoeveel punten is T19?',/57 punten/],['Hoeveel punten is D18?',/36 punten/],['Hoeveel punten is de bull?',/50/],['Wat is de hoogste finish?',/170/],['Wat is de maximale score?',/180/],['Welke bogey nummers zijn er?',/159, 162, 163, 165, 166, 168 en 169/],['Wat is een 9-darter?',/141/],['Wat is de volgorde op het bord?',/20, 1, 18, 4/],['Hoeveel gram mag een dart maximaal zijn?',/50 gram/],['Wat is de betekenis van een bounce-out?',/nul/],['Wat is een Robin Hood?',/geen bordscore/]])assert.match(text(q),pattern,q);
});
test('game modes and material definitions with actionable links',()=>{
 for(const [q,game] of [['Hoe speel ik Cricket?','cricket'],['Wat zijn Tactics regels?','tactics'],['Hoe speel je Halve-It?','halfeit'],['Wat is Shanghai?','shanghai'],['Wat is Bob’s 27?','bob'],['Hoe werkt Around the Clock?','clock22'],['Hoe werkt 121?','121'],['Hoe werkt Road to 10?','road122'],['Hoe werkt JDC Challenge?','jdc']])assert.equal(ask(q)?.game,game,q);
 for(const q of ['Wat is een barrel?','Wat is tungsten?','Wat is shaftlengte?','Wat is K-Flex?','Wat is release?','Wat is het zwaartepunt?'])assert.ok(ask(q)?.text,q);
 assert.match(text('Wat is first 9 average?'),/eerste negen/);assert.match(text('Wat is mijn gemiddelde als ik 501 in 18 darts uitgooi?'),/83,50/);assert.match(text('Wat is dubbelpercentage?'),/25%/);
});
test('checkout requests reuse provided calculator, validate total, end double, count and bogey',()=>{
 const calls=[];const routeFor=(rest,count)=>{calls.push([rest,count]);return rest===121?['T20','T11','D14']:rest===50?['Bull']:rest===159?null:['T20','S20','D20'];};
 assert.match(ask('Hoe gooi ik 121 uit?',{routeFor}).text,/T20 → T11 → D14/);assert.deepEqual(calls.at(-1),[121,3]);
 assert.match(ask('Hoe gooi ik 50 uit in 1 dart?',{routeFor}).text,/Bull/);assert.deepEqual(calls.at(-1),[50,1]);
 assert.match(ask('Kan ik 159 uitgooien?',{routeFor}).text,/geen double-out-route/);
 assert.match(ask('Ik sta op 42 met 2 darts',{routeFor:()=>['T20','D1']}).text,/geen geldige route/);
 assert.match(ask('Hoe gooi ik 121 uit in twee pijlen?',{routeFor}).text,/niet uit te gooien/);
 assert.match(ask('Hoe gooi ik 85 uit?',{routeFor:()=>['T20','25']}).text,/geen geldige route/);
 assert.match(ask('Hoe gooi ik 85 uit?').text,/niet beschikbaar/);
 assert.match(ask('Hoe gooi ik 41 uit?',{routeFor:()=>['S9','D16']}).text,/S9 → D16/);
});
test('source links whitelist, legacy chat and real conversational state intact',()=>{
 let c=coachTurn(emptyChat(),'Mijn pijlen gaan laag').chat;assert.equal(c.stage,'clarify');
 c=coachTurn(c,'Wat is de afstand naar de bull naar de oche?').chat;assert.equal(c.stage,'clarify');assert.ok(c.messages.at(-1).sources.every(id=>knowledgeSources[id].url.startsWith('https://')));
 c=coachTurn(c,'Onder de triple 20').chat;assert.equal(c.stage,'frequency');
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};saveChat(storage,'default',c);assert.deepEqual(readChat(storage,'default'),c);
 const invalid=JSON.parse(m.get(chatKey('default')));invalid.messages[1].sources=['javascript:alert(1)'];assert.throws(()=>saveChat(storage,'default',invalid));
 assert.equal(ask('Ik mis veel dubbels'),null);assert.equal(ask('Wat is mijn gemiddelde?'),null);assert.equal(ask('Ik heb een toernooi, wat moet ik oefenen?'),null);
 assert.match(text('Wie is nu wereldkampioen?'),/geen live/);
});

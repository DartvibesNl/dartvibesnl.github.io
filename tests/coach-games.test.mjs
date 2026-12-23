import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {clubGames} from '../club-games.js';
import {games60} from '../core60.js';
import {gameFamilies63} from '../experience63.js';
import {buildCoachCatalog,coachGameAnswer,searchCoachGames} from '../src/analysis/coach-games.js';
import {coachTurn,emptyChat} from '../src/analysis/coach-chat.js';
// Read the actual menu array literals, not a separately maintained list of game IDs.
const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const literal=name=>runInNewContext(source.match(new RegExp(`const ${name}=(\\[[\\s\\S]*?\\n\\]);`))[1],Object.create(null));
const library=[...literal('library21'),...literal('newLibrary22'),...games60.map(([id,title,category,rules])=>[id,title,({Checkouts:1,Dubbels:2,Scoring:3,Arcade:7})[category],rules,'arcade61'])];
const catalog=buildCoachCatalog(library,clubGames,gameFamilies63);
const ask=text=>coachGameAnswer(text,catalog);
test('current game families, club and arcade routes all have unique rule entries',()=>{
 assert.ok(catalog.length>=60,catalog.length+' modes');assert.equal(new Set(catalog.map(g=>g.id)).size,catalog.length);
 for(const id of new Set([...gameFamilies63.flatMap(f=>f[5]),...clubGames.map(g=>g[0]),...games60.map(g=>g[0]),'road122','world87','online87'])){const entry=catalog.find(g=>g.id===id);assert.ok(entry?.rules&&entry?.focus,id);}
 assert.ok(!catalog.some(g=>g.id==='perfect60'));assert.throws(()=>buildCoachCatalog(library,clubGames,[['f',0,0,0,0,['missing-mode']]]));
});
test('all catalog titles are recognized as rule questions',()=>{
 for(const g of catalog){const a=ask('Hoe speel ik '+g.title+'?');assert.ok(a?.game||a?.games?.length,g.title);assert.equal(a.game,g.id,g.title);}
});
test('actual engine differences and searchable rules',()=>{
 assert.match(ask('Hoe werkt Bob’s 27?').text,/bull/);assert.match(ask('Hoe werkt Pressure Training?').text,/volgende restdoel/);
 assert.match(ask('Hoe speel ik WK spelen?').text,/128 spelers/);assert.match(ask('Hoe werkt Road to 10?').text,/mis −1/);assert.match(ask('Hoe werkt 99 Darts?').text,/45 darts/);
 assert.ok(searchCoachGames(catalog,'dartgolf').some(g=>g.id==='golf'));assert.ok(searchCoachGames(catalog,'','Dubbels').every(g=>g.category==='Dubbels'));
 assert.deepEqual(ask('Wat is het verschil tussen Cricket en Tactics?').games,['cricket','tactics']);
 const advice=ask('Welk spel raad je aan voor dubbels?');assert.deepEqual(advice.games,['bob','map83','double60']);assert.match(advice.text,/Dubbelkaart/);
});
test('game catalog does not hijack equipment, calculations or personal/tournament context',()=>{
 for(const q of ['Mijn gemiddelde?','Wat is mijn 501 gemiddelde?','Hoe gooi ik 170 uit?','Wat is de afstand van de bull tot de oche bij 501?','Ik heb vandaag een toernooi, wat kan ik oefenen?','Mijn pijlen gaan laag'])assert.equal(ask(q),null,q);
 const r=coachTurn(emptyChat(),'Hoe werkt Dartgolf?',null,20000,{catalog});assert.equal(r.game,'golf');assert.match(r.chat.messages.at(-1).text,/Negen holes/);
 const c=coachTurn(emptyChat(),'Wat is het verschil tussen Cricket en Tactics?',null,20000,{catalog});assert.deepEqual(c.games,['cricket','tactics']);
});

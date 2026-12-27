import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readNotebook,saveNotebook,notebookKey,addNote,removeNote,archiveTournament,addTrial,removeTrial,trialReport,recordQuiz,progressReview,reviewMatches,matchReview,quizQuestions,developmentAnswer,matchReplay,trialSeries,journalNotes} from '../src/analysis/coach-development.js';
import {dayOf} from '../src/analysis/performance.js';
import {coachTurn,emptyChat} from '../src/analysis/coach-chat.js';
import {capture,createBackup,readBackup} from '../src/data/migration.js';
const at=Date.parse('2026-12-24T12:00:00Z'),today=dayOf('2026-12-24');
const store=()=>{const m=new Map();return {get length(){return m.size;},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const l=(id,date,darts,more={})=>({id,profileId:'default',origin:'legacy-local',mode:'solo',start:501,points:501,darts,win:true,finish:40,date,timestamp:Date.parse(date+'T12:00:00Z'),doubleAttempts:5,doubleHits:1,...more});
test('progress uses weighted comparable windows, minimum sample and profile separation',()=>{
 const legs=[...Array.from({length:5},(_,i)=>l('before'+i,'2026-11-15',30)),...Array.from({length:5},(_,i)=>l('after'+i,'2026-12-20',24)),l('wrong','2026-12-20',9,{profileId:'other'}),l('sim','2026-12-20',9,{origin:'career-digital'})];
 const r=progressReview({legs,visits:[]},'default',today);assert.equal(r.current.legs,5);assert.equal(r.previous.legs,5);assert.equal(r.current.average,62.625);assert.equal(r.previous.average,50.1);assert.ok(Math.abs(r.avgDelta-12.525)<1e-8);assert.equal(r.doubleDelta,0);assert.equal(r.goal,'doubles');
 assert.equal(progressReview({legs:legs.slice(0,1)},'default',today).avgDelta,null);
});
test('match review groups only eligible real local legs, separate unknown from zero',()=>{
 const leg=l('a','2026-12-23',9,{matchId:'m',finish:141,doubleAttempts:1,doubleHits:1});
 const visits=[180,180,141].map((score,index)=>({id:'v'+index,profileId:'default',legId:'a',index,score,dartCount:3,bust:false,restBefore:[501,321,141][index],rest:[321,141,0][index]}));
 const snapshot={legs:[leg,l('b','2026-12-23',24,{matchId:'m',doubleAttempts:null,doubleHits:null}),l('c','2026-12-22',21,{matchId:'c'}),l('x','2026-12-24',9,{matchId:'m',profileId:'other'})],visits};
 const matches=reviewMatches(snapshot,'default');assert.equal(matches.length,2);const r=matchReview(snapshot,'default','match:m');assert.equal(r.stats.legs,2);assert.equal(r.stats.completeLegs,1);assert.equal(r.scoring,2);assert.equal(r.checkout,1);assert.equal(r.missed,0);assert.equal(r.stats.highestFinish,141);assert.match(r.note,/niet vast te stellen/);assert.equal(matchReview(snapshot,'default','match:missing'),null);
 const empty=matchReview({legs:[l('z','2026-12-24',24,{doubleAttempts:null,doubleHits:null})]},'default','leg:z');assert.equal(empty.missed,null);assert.equal(empty.stats.completeLegs,0);
});
test('notebook, tournament archive and material trials persist per profile without touching saves',()=>{
 const s=store();s.setItem('dartvibesnl-history','[]');let n=readNotebook(s,'default');n=addNote(n,'Doel','D16 beter oefenen',at,'note1');n=addNote(n,'Materiaal','24 gram',at,'note2');
 const event={phase:'complete',day:today,outcome:'bad',goal:'doubles'};n=archiveTournament(n,event,at,'event1');assert.equal(archiveTournament(n,event,at,'event2').notes.length,3);
 n=addTrial(n,{a:'Short',b:'Medium',change:'shaftlengte',target:'T20',darts:30,hitsA:8,hitsB:12},at,'trial1');const r=trialReport(n.trials[0]);assert.equal(r.rateB,40);assert.match(r.summary,/geen bewijs/);n=recordQuiz(n,10,12,at);saveNotebook(s,'default',n);assert.deepEqual(readNotebook(s,'default'),n);assert.equal(readNotebook(s,'other').notes.length,0);assert.equal(s.getItem('dartvibesnl-history'),'[]');assert.match(JSON.stringify(readBackup(createBackup(capture(s)))),/coachnotebook14-default/);
 assert.equal(removeTrial(removeNote(n,'note1'),'trial1').trials.length,0);assert.throws(()=>addTrial(n,{a:'A',b:'B',change:'x',target:'T20',darts:10,hitsA:11,hitsB:1},at,'bad'));assert.throws(()=>addNote(n,'Doel','',at,'bad'));s.setItem(notebookKey('other'),'{');assert.throws(()=>readNotebook(s,'other'));assert.equal(s.getItem(notebookKey('other')),'{');
});
test('chat uses explicit notebook draft and review actions, quiz answers are valid',()=>{
 const n=addNote(readNotebook(store(),'default'),'Doel','D16 verbeteren',at,'abc');const a=coachTurn(emptyChat(),'Onthoud dat ik D16 wil oefenen',null,today,{development:{notebook:n}});assert.equal(a.labTab,'notebook');assert.equal(a.noteDraft,'ik D16 wil oefenen');assert.match(developmentAnswer('Wat is mijn doel?',{notebook:n}).text,/D16 verbeteren/);assert.equal(developmentAnswer('Analyseer mijn laatste wedstrijd',{snapshot:{legs:[]},profile:'default'}).labTab,'review');assert.equal(developmentAnswer('Quiz me').labTab,'quiz');assert.equal(quizQuestions.length,12);assert.ok(quizQuestions.every(q=>q[1].length===3&&q[2]>=0&&q[2]<=2));
});

test('existing replay, notebook and repeated material trials are extended without new storage',()=>{
 const leg=l('x','2026-12-23',9,{finish:141});const visits=[180,180,141].map((score,index)=>({id:'v'+index,profileId:'default',legId:'x',index,score,dartCount:3,bust:false}));
 const r=matchReplay({legs:[leg],visits},'default','leg:x');assert.deepEqual(r[0].visits.map(v=>v.rest),[321,141,0]);assert.equal(matchReplay({legs:[leg]},'default','leg:x')[0].visits,null);
 let n=readNotebook(store(),'default');n=addNote(n,'Doel','D16 beter oefenen',at,'n1');n=addNote(n,'Materiaal','24 gram',at+1,'n2');assert.equal(journalNotes(n.notes,{query:'d16'})[0].id,'n1');assert.equal(journalNotes(n.notes,{kind:'Materiaal'}).length,1);
 for(const [id,darts,hitsA,hitsB,target] of [['a',30,10,15,'T20'],['b',60,20,45,'T20'],['c',30,5,10,'D16']])n=addTrial(n,{a:'Short',b:'Medium',change:'shaftlengte',target,darts,hitsA,hitsB},at,id);
 const groups=trialSeries(n.trials);assert.equal(groups.length,2);assert.equal(groups[0].tests,2);assert.equal(groups[0].darts,90);assert.equal(groups[0].rateB,100*60/90);
});

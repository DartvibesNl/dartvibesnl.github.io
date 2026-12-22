import {EVENTS,playerRank,hasCard64,qualifies,scheduled,fixture,validateSave51,beginEvent} from '../../career-engine.js';
import {quick,skill,metrics} from '../../digital82.js';
export function careerOverview(snapshot,profileId){
  return (snapshot?.careerSaves??[]).filter(x=>x.profileId===profileId).map(row=>{
    try{
      const data=JSON.parse(snapshot.raw.find(x=>x.key===row.sourceKey)?.value??'null');
      if(!validateSave51(data))return {...row,error:'Save niet volledig valideerbaar'};
      const s=structuredClone(data);
      return {...row,name:s.profile.name,rank:playerRank(s),card:hasCard64(s),wins:s.wins??null,losses:s.losses??null,trophies:s.trophies.length,active:fixture(s),events:EVENTS.filter(e=>scheduled(s,e)).map(e=>({id:e.id,name:e.name,month:e.month,completed:s.completed.includes(e.id),eligible:qualifies(s,e.id)})),state:s};
    }catch{return {...row,error:'Save niet volledig leesbaar'};}
  });
}
export function previewCareer(row,eventId){
  if(!row?.state||row.error)throw Error('Geen geldige carrière geselecteerd.');
  const original=structuredClone(row.state);
  const s=original.active?original:beginEvent(original,eventId);
  const f=fixture(s);
  if(!f||f.partner||f.opponentPartner)throw Error('Alleen individuele wedstrijden zijn beschikbaar in de digitale preview.');
  if(!Number.isInteger(f.start)||f.start<2||f.start>1001||!Number.isInteger(f.format?.legs)||f.format.legs<1||f.format.legs>100||!Number.isInteger(f.format?.sets)||f.format.sets<1||f.format.sets>30||!Number.isFinite(f.avg)||f.avg<10||f.avg>120)throw Error('Niet-ondersteund wedstrijdformaat voor de preview.');
  const rating=skill(s).rating;
  if(!Number.isFinite(rating)||rating<20||rating>110)throw Error('Ongeldige digitale rating.');
  const game=quick(f,rating);
  return {event:f.event,opponent:f.opponent,round:f.round,win:game.winner===0,...metrics(game),origin:'digital-preview'};
}

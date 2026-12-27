// Shared conservative preflight. It is not a full personal-data detector.
export const safetyAnswer='Ik kan deze vraag niet veilig beantwoorden. Stel een dartsvraag, of bespreek persoonlijke zorgen met een vertrouwde volwassene.';
const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const privatePattern=/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b(?:https?:\/\/|www\.)\S+|(?:\+31|0)[ -]?[1-9](?:[ -]?\d){8}\b|\b\d{4}\s?[a-z]{2}\b|\b(?:sk-[\w-]{10,}|mijn adres is|mijn (?:volledige )?naam is|ik woon op)\b|\b(?:api[ -]?key|wachtwoord|password)\s*[:=]/i;
const restrictedPattern=/\b(?:gokken|wedden|weddenschap|betting|casino|pornos?|pornografie|naaktfoto|vapen|sigaretten|drugs|calorieen|afvallen|zelfmoord|zelfbeschadiging)\b/i;
export function coachTextRisk(value){
 const t=normalize(value);
 if(restrictedPattern.test(t))return 'restricted';
 if(privatePattern.test(t))return 'private';
 return null;
}
const allowed={
 topic:['general','low','angle','gear','scoring','doubles','finishing','consistency','stats'],
 stage:['none','clarify','frequency','setup','test','followup'],
 phase:['focus','scope','duration','symptom','review'],
 scope:['match','practice','both','unknown'],
 duration:['today','recent','longer','unknown'],
 symptom:['scoring','doubles','finishing','consistency','balanced','unknown'],
 reviewStep:['result','change','choice']
};
export function checkedCoachContext(value){
 const context={};for(const [k,options] of Object.entries(allowed))if(options.includes(value?.[k]))context[k]=value[k];return context;
}
export function localCoachContext(chat){
 return checkedCoachContext({topic:chat?.topic,stage:chat?.stage,...chat?.dialogue});
}
export function safeCoachHistory(messages,includeHistory=true){
 if(!includeHistory||!Array.isArray(messages))return [];
 const source=messages.slice(-12),out=[];
 for(let i=0;i+1<source.length;i+=2){
  const u=source[i],c=source[i+1];
  if(u?.role!=='user'||c?.role!=='coach')continue;
  const a=String(u.text??''),b=String(c.origin==='ai'?c.localText??'':c.text??'');
  if(!a.trim()||!b.trim()||coachTextRisk(a)||coachTextRisk(b))continue;
  out.push({role:'user',text:a.slice(0,1700)},{role:'coach',text:b.slice(0,1700)});
 }
 return out;
}

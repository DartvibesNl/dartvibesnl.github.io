// Explicit, local-only report. Never collect storage, scoreboards, invite
// tokens, full URLs, user agents, names or profile IDs automatically.
export const feedbackCategories=Object.freeze(['Spel & score','Camera','Online spelen','Coach','Menu & instellingen','Statistieken','Andere feedback']);
export function feedbackReport({category,description,expected,technical=false,width,height,online,version='15.2 Alpha 1'}={}){
 const clean=(v,n)=>String(v??'').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'').trim().slice(0,n);
 const text=clean(description,1000);if(!text)throw Error('Beschrijf wat er gebeurde.');
 const lines=['DartVibesNL '+version,'Onderwerp: '+(feedbackCategories.includes(category)?category:'Andere feedback'),'Wat gebeurde er?',text];
 const exp=clean(expected,500);if(exp)lines.push('Wat verwachtte je?',exp);
 if(technical===true&&Number.isFinite(width)&&Number.isFinite(height))lines.push('Technische info: '+Math.round(width)+' × '+Math.round(height)+' · '+(online?'online':'offline'));
 return lines.join('\n');
}

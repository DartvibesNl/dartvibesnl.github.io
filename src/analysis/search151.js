const aliases = {
 x01:'501 301 701 1001 wedstrijd match solo bot dartbot', cricket22:'cricket tactics tactiek turven marks',
 clock22:'atc rond de klok rond de wereld around the clock', road122:'road to 10 weg naar 10 tien punten 20 19',
 bob:"bobs bob's 27 bob’s 27 doubles dubbels", halfeit:'halve it halve-it halveren helft',
 '121':'finishing finish checkout uitgooien', '170':'big fish finishing finish checkout uitgooien',
 random:'willekeurige checkout finish finishing', target22:'doelvak precisie target practice',
 trouble:'double trouble dubbels', double60:'dubbelreeks double streak', cold83:'cold start koude start',
 map83:'dubbelkaart double map', score:'scoring score punten', calc:'finishcalculator checkout calculator',
 pressure:'druktraining pressure training', creator63:'eigen training maken custom creator'
};
export const normalizeSearch = value => String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const groups={checkout:'finishing finish finishes checkout checkouts uitgooien',double:'dubbels dubbel doubles double precisie',score:'scoring score punten',learn:'academy leren planner'};
export function matchesGame(query,{id='',title='',category='',description=''}={}){
 const q=normalizeSearch(query);
 if(!q)return !String(query??'').trim();
 const hay=normalizeSearch([title,id,aliases[id],groups[category],description].filter(Boolean).join(' '));
 return q.split(' ').every(token=>hay.includes(token));
}

// Search the existing routes, never create new games. Exact titles first, then
// title prefixes, title tokens and finally aliases/descriptions.
export function rankRoutes(query,routes,limit=35){
 const q=normalizeSearch(query);
 if(!q&&String(query??'').trim())return [];
 const unique=new Map();
 for(const route of routes){
  if(!route?.id||!route.title||unique.has(route.id)||!matchesGame(q,route))continue;
  const title=normalizeSearch(route.title),tokens=q.split(' ');
  const rank=!q?0:title===q?4:title.startsWith(q)?3:tokens.every(t=>title.includes(t))?2:1;
  unique.set(route.id,{route,rank});
 }
 return [...unique.values()].sort((a,b)=>b.rank-a.rank).slice(0,limit).map(x=>x.route);
}

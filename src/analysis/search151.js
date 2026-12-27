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

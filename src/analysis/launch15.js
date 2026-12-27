import {calculateStatistics} from '../statistics/engine.js';
import {slicePeriod,localDay} from './performance.js';
export const homeTileIds=['training','online','coach','stats','career','camera','rivals','academy','equipment','121'];
export const defaultHomeTiles=homeTileIds.slice(0,6);
export function homePreferences(raw){
 const clean=a=>Array.isArray(a)?[...new Set(a.filter(x=>homeTileIds.includes(x)))]:null;
 const order=clean(raw?.order)??[...homeTileIds],visible=clean(raw?.visible)??[...defaultHomeTiles];
 return {version:1,order:[...order,...homeTileIds.filter(x=>!order.includes(x))],visible,records:typeof raw?.records==='boolean'?raw.records:true};
}
// Easy is the default for every profile, independent of screen size.
export const easyHomeTiles=['training','coach','stats'];
export const viewPreference=raw=>raw==='advanced'?'advanced':'easy';
export function displayHomePreferences(raw,view='easy',records=true){
 // Explicitly saved layouts remain authoritative in both views.
 return homePreferences(raw&&typeof raw==='object'?{records,...raw,visible:Array.isArray(raw.visible)?raw.visible:viewPreference(view)==='easy'?easyHomeTiles:defaultHomeTiles}:{records,visible:viewPreference(view)==='easy'?easyHomeTiles:defaultHomeTiles});
}
export function rivalOptions(snapshot,profile,today=localDay()){
 const stats=calculateStatistics(slicePeriod(snapshot,profile,today-29,today),profile);
 const base=stats.legs>=5&&Number.isFinite(stats.average)?Math.max(20,Math.min(90,Math.round(stats.average/5)*5)):45;
 return {measured:stats.legs>=5?stats.average:null,legs:stats.legs,options:[['Relaxed',-5],['Gelijkwaardig',0],['Uitdaging',5]].map(([name,n])=>{const average=Math.max(20,Math.min(90,base+n));return {name,average,level:(average-15)/5};})};
}
// Previous six lesson indices remain stable for existing saves.
export const academyLessons=[
 ['Beginner','Een leg 501 eindigt bij double-out op precies nul met een dubbel.','Welke dubbel is 40?',['D20','D10','D5'],0,'clock22','basis'],
 ['Amateur','Bouw de score af naar een handige dubbel.','Welke finish is 32?',['D8','D16','D20'],1,'121','finish'],
 ['Club Player','Een triple telt driemaal.','Wat scoort T20?',['20','60','40'],1,'99','scoring'],
 ['Semi-Pro','Plan eerst de triple en daarna de dubbel.','Welke route is 80?',['T20 D10','T20 D20','T19 D10'],0,'170','finish'],
 ['Professional','170 is de hoogste double-out checkout met drie darts.','Welke route klopt?',['T20 T20 Bull','T20 T19 Bull','T19 T19 Bull'],0,'iq','finish'],
 ['Legend','Een perfecte 501-leg duurt negen darts.','Na 180 en 180, hoeveel blijft over?',['140','141','161'],1,'121','scoring'],
 ['Veilig spelen','De werpbaan moet vrij zijn voordat je gooit.','Wanneer haal je de darts uit het bord?',['Tijdens de beurt van iemand anders','Pas wanneer de werpbaan vrij is en niemand gooit','Terwijl de volgende speler al gooit'],1,'clock22','basis'],
 ['Bull','De buitenbull is 25 en de binnenbull is 50.','Wat scoren twee buitenbulls samen?',['25','50','100'],1,'target22','scoring'],
 ['Bust','Bij double-out is 1 over niet geldig.','Je staat op 32 en scoort 31. Wat gebeurt er?',['Je beurt vervalt, terug naar 32','Je gaat naar 1','Je wint'],0,'121','regels'],
 ['Cricket','Een single, dubbel en triple tellen als één, twee en drie marks.','Hoeveel marks sluit een nummer?',['2','3','4'],1,'cricket','regels'],
 ['Setup','Kies een vertrouwde dubbel indien mogelijk.','Je staat op 52. Welke single laat D16 over?',['S16','S12','S20'],2,'setup','finish'],
 ['Bogey','Niet elke restscore is in drie darts dubbel uit te gooien.','Welke score is een bogey?',['170','169','160'],1,'iq','finish'],
 ['Gemiddelde','Het 3-dartgemiddelde is punten gedeeld door pijlen, maal drie.','501 uit in 30 darts is welk gemiddelde?',['50,1','60,1','45,0'],0,'solo','scoring'],
 ['Halve-It','Een ronde zonder geldige treffer halveert je score.','Je staat op 100 en mist het doel drie keer. Hoeveel blijft over?',['100','75','50'],2,'halfeit','regels']
];
export function academyProgress(raw){return Array.isArray(raw)?[...new Set(raw.filter(i=>Number.isInteger(i)&&i>=0&&i<academyLessons.length))]:[];}

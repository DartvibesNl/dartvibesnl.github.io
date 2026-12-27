// 15.0 alpha: bounded local tools, no account, payments, public ranking or guessed data.
import {comparableLegs} from '../statistics/engine.js';
const text=(v,max=80)=>typeof v==='string'?v.trim().slice(0,max):'';
const num=(v,min,max)=>v!==''&&v!=null&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
const choices=['catalog','owned','test','wishlist','tested'];
const fields={weight:[12,50],grip:[1,5],price:[0,10000],length:[20,90],diameter:[3,20],tungsten:[0,100]};
const allowedId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id);
export function equipmentEntry(raw){
 if(!allowedId(raw?.id)||!text(raw.brand)||!text(raw.model))throw Error('Vul merk en model in.');
 const out={id:raw.id,brand:text(raw.brand),model:text(raw.model),list:choices.includes(raw.list)?raw.list:'catalog',type:['steel','soft'].includes(raw.type)?raw.type:'unknown',position:['front','middle','rear','all'].includes(raw.position)?raw.position:'unknown',shape:text(raw.shape),gripType:text(raw.gripType),source:text(raw.source,160),priceDate:text(raw.priceDate,10),shaft:text(raw.shaft),flight:text(raw.flight),point:text(raw.point)};
 for(const [k,[a,b]] of Object.entries(fields)){out[k]=num(raw[k],a,b);if(raw[k]!==''&&raw[k]!=null&&(out[k]===null||k==='grip'&&!Number.isInteger(out[k])))throw Error('Ongeldige waarde: '+k);}
 return out;
}
export function equipmentRows(rows,{query='',brand='',list='',grip=null,weight=null,sort='brand'}={}){
 const q=text(query).toLowerCase();
 return rows.map(equipmentEntry).filter(r=>(!q||(r.brand+' '+r.model).toLowerCase().includes(q))&&(!brand||r.brand===brand)&&(!list||r.list===list)&&(grip===null||r.grip===Number(grip))&&(weight===null||r.weight===Number(weight))).sort((a,b)=>{
  if(['weight','price','grip'].includes(sort)){if(a[sort]==null)return b[sort]==null?a.model.localeCompare(b.model):1;if(b[sort]==null)return -1;return (a[sort]-b[sort])||a.model.localeCompare(b.model);}
  return a.brand.localeCompare(b.brand)||a.model.localeCompare(b.model);
 });
}
export function equipmentMatch(a,b,selected=['grip','weight','position','shape','gripType']){
 a=equipmentEntry(a);b=equipmentEntry(b);let total=0,known=0;
 for(const k of [...new Set(selected)]){if(!['weight','grip','position','shape','gripType','type','length','diameter','tungsten'].includes(k))continue;const x=a[k],y=b[k];if(x==null||y==null||x===''||y===''||x==='unknown'||y==='unknown')continue;known++;
  const range={weight:10,grip:4,length:20,diameter:5,tungsten:100}[k];total+=range?Math.max(0,1-Math.abs(x-y)/range):Number(x.toLowerCase()===y.toLowerCase());}
 return {score:known?Math.round(100*total/known):null,known,total:[...new Set(selected)].length};
}
export function createRoundRobin(names,boards=1,firstTo=3){
 names=names.map(n=>text(n,32)).filter(Boolean);if(names.length<2||names.length>16||new Set(names.map(n=>n.toLowerCase())).size!==names.length)throw Error('Gebruik 2–16 unieke spelersnamen.');
 if(!Number.isInteger(boards)||boards<1||boards>8||!Number.isInteger(firstTo)||firstTo<1||firstTo>15)throw Error('Ongeldige instellingen.');
 const rotation=names.map((name,i)=>({name,id:'p'+i}));if(rotation.length%2)rotation.push(null);
 const matches=[];for(let round=1;round<rotation.length;round++){let board=0;for(let i=0;i<rotation.length/2;i++){const a=rotation[i],b=rotation.at(-i-1);if(a&&b){matches.push({id:'m'+matches.length,a:a.id,b:b.id,round,board:board%boards+1,wave:Math.floor(board/boards)+1,score:null});board++;}}rotation.splice(1,0,rotation.pop());}
 return {players:names.map((name,i)=>({name,id:'p'+i})),boards,firstTo,matches};
}
export function recordResult(t,id,a,b){
 if(!Number.isInteger(a)||!Number.isInteger(b)||Math.min(a,b)<0||Math.max(a,b)!==t.firstTo||a===b||!t.matches.some(m=>m.id===id))throw Error('Voer een geldige eindstand in.');
 return {...t,matches:t.matches.map(m=>m.id===id?{...m,score:[a,b]}:m)};
}
export function standings(t){
 const rows=t.players.map(p=>({...p,played:0,wins:0,for:0,against:0}));const map=new Map(rows.map(r=>[r.id,r]));
 for(const m of t.matches){if(!m.score)continue;const [a,b]=m.score,x=map.get(m.a),y=map.get(m.b);if(!x||!y)continue;x.played++;y.played++;x.for+=a;x.against+=b;y.for+=b;y.against+=a;if(a>b)x.wins++;else y.wins++;}
 return rows.sort((a,b)=>b.wins-a.wins||(b.for-b.against)-(a.for-a.against)||a.name.localeCompare(b.name));
}
export function matchIntelligence(snapshot,profile){
 const rows=comparableLegs(snapshot,profile).legs;const groups=new Map();
 for(const r of rows){if(!r.leg.matchId)continue;const k=r.leg.matchId;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 let earlyPoints=0,earlyDarts=0,latePoints=0,lateDarts=0,covered=0;const finish=new Map();
 for(const {sequence} of rows){if(!sequence)continue;for(const v of sequence){if(v.restBefore>1&&v.restBefore<=170){const r=finish.get(v.restBefore)??{rest:v.restBefore,attempts:0,hits:0};r.attempts++;if(v.rest===0)r.hits++;finish.set(v.restBefore,r);}}}
 for(const g of groups.values()){if(g.length<2||g.some(r=>!Number.isFinite(r.leg.timestamp))||new Set(g.map(r=>r.leg.timestamp)).size!==g.length)continue;g.sort((a,b)=>a.leg.timestamp-b.leg.timestamp);const a=g[0].leg,b=g.at(-1).leg;earlyPoints+=a.points;earlyDarts+=a.darts;latePoints+=b.points;lateDarts+=b.darts;covered++;}
 return {legs:rows.length,matches:covered,early:earlyDarts?3*earlyPoints/earlyDarts:null,late:lateDarts?3*latePoints/lateDarts:null,finishes:[...finish.values()].sort((a,b)=>b.attempts-a.attempts||a.rest-b.rest).slice(0,12)};
}
export function liveMatchStats(rows,index){
 const ps=rows.flatMap(r=>{const p=r.players?.[index];return !p?[]:[{...p,checkout:p.checkout??p.checkoutScore,...(index===0?{doubleAttempts:p.doubleAttempts??r.doubleAttempts,doubleHits:p.doubleHits??r.doubleHits}:{})}];});let points=0,darts=0,first=0,firstN=0,attempts=0,hits=0,highest=null,visits=0;const bands=[0,0,0,0];
 for(const p of ps){if(Number.isFinite(p.points)&&Number.isFinite(p.darts)&&p.darts>0){points+=p.points;darts+=p.darts;}let firstNine=p.firstNine;if(!Number.isFinite(firstNine)&&p.firstDarts===9)firstNine=p.firstPoints/3;if(!Number.isFinite(firstNine)&&p.darts>=9){let n=0,v=0;for(const turn of p.visits??[]){const d=turn.n??turn.dartCount;if(!Number.isInteger(d)||d<1||d>3||!Number.isInteger(turn.score)||n+d>9)break;n+=d;v+=turn.score;if(n===9){firstNine=v/3;break;}}}if(Number.isFinite(firstNine)&&p.darts>=9){first+=firstNine;firstN++;}if(Number.isInteger(p.doubleAttempts)&&p.doubleAttempts>0&&Number.isInteger(p.doubleHits)&&p.doubleHits<=p.doubleAttempts&&p.doubleHits>=0){attempts+=p.doubleAttempts;hits+=p.doubleHits;}if(Number.isFinite(p.checkout)&&p.checkout>0)highest=Math.max(highest??0,p.checkout);for(const v of p.visits??[]){if(!Number.isInteger(v.score)||v.score<0||v.score>180)continue;visits++;if(v.score>=60)bands[0]++;if(v.score>=100)bands[1]++;if(v.score>=140)bands[2]++;if(v.score===180)bands[3]++;}}
 return {avg:darts?3*points/darts:null,firstNine:firstN?first/firstN:null,doubles:attempts?100*hits/attempts:null,highest,bands:visits?bands:null};
}
export function platformKey(profile){if(!allowedId(profile))throw Error('Geen profiel.');return 'dartvibesnl-platform15-'+profile;}
export function tournamentEvent(raw){
 const date=raw?.date, title=text(raw?.title), result=raw?.result;
 if(!allowedId(raw?.id)||!title||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||!['planned','played','cancelled'].includes(result))throw Error('Vul een geldige naam, datum en status in.');
 return {id:raw.id,title,date,result,note:text(raw.note,240)};
}
export function readPlatform(storage,profile){const raw=storage.getItem(platformKey(profile));if(raw===null)return {version:1,equipment:[],tournament:null,events:[]};const v=JSON.parse(raw);if(v?.version!==1||!Array.isArray(v.equipment)||v.equipment.length>300)throw Error('Platformgegevens beschadigd.');const equipment=v.equipment.map(equipmentEntry);if(new Set(equipment.map(e=>e.id)).size!==equipment.length)throw Error('Dubbele materiaalsets.');let tournament=null;if(v.tournament){const t=v.tournament;tournament=createRoundRobin(t.players.map(p=>p.name),t.boards,t.firstTo);if(t.matches.length!==tournament.matches.length)throw Error('Ongeldige wedstrijden.');for(const m of t.matches)if(m.score)tournament=recordResult(tournament,m.id,...m.score);}const events=v.events===undefined?[]:v.events;if(!Array.isArray(events)||events.length>300)throw Error("Ongeldig toernooilogboek.");const checked=events.map(tournamentEvent);if(new Set(checked.map(e=>e.id)).size!==checked.length)throw Error("Dubbele evenementen.");return {version:1,equipment,tournament,events:checked};}
export function savePlatform(storage,profile,v){const key=platformKey(profile);const candidate=JSON.stringify(v);readPlatform({getItem:()=>candidate},profile);storage.setItem(key,candidate);}

// Share only explicitly chosen display names and recorded match data.
export function resultCardData(game,rows,showNames=false){
 const completed=rows.filter(r=>!r.live&&Number.isInteger(r.winnerIndex)&&r.winnerIndex>=0&&r.winnerIndex<game.players.length);
 const players=game.players.map((p,i)=>{
  const stats=liveMatchStats(rows,i),legs=rows.map(r=>r.players?.[i]);
  const maxes=legs.length&&legs.every(v=>Number.isInteger(v?.maxes)&&v.maxes>=0)?legs.reduce((sum,v)=>sum+v.maxes,0):null;
  return {name:showNames?String(p.name??'').trim().slice(0,40)||'Speler '+(i+1):'Speler '+(i+1),
   legs:completed.filter(r=>r.winnerIndex===i).length,avg:stats.avg,highest:stats.highest,maxes};
 });
 return {title:game.done?'Wedstrijdresultaat':game.archive?'Opgeslagen legs':'Live tussenstand',completed:completed.length,players};
}

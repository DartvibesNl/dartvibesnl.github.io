import {measuredDoubles,personalRoutes,throwTiming,motionPeaks} from './src/analysis/upgrade15.js';
import {homePreferences,rivalOptions,displayHomePreferences,viewPreference} from './src/analysis/launch15.js';
import {inviteUrl,parseInvite,nickname as onlineNickname,validRoom,validOnlineState,joinRequest,onlinePeerOptions,onlineRetryDelay,onlineConnectionMessage} from './src/integration/online-invite.js';
import {breakdown10,table10,pressure10} from './arena10.js';
import {decathlon} from './mini86.js';
import {landing} from './flight.js?v=160a1';
import {levels95,throw95,aim95,route95,visit95} from './bot95.js';
import {replay as replayFlight} from './flight.js?v=160a1';
import {activityCalendar} from './score8.js';
import {matchCapture,bookedCapture} from './src/analysis/camera.js';
let cameraPending13=null;
const cameraKey13=g=>[g.id,g.legNo,g.active,g.players[g.active].turnNo].join('/');
import { clubGames, playClubGame } from './club-games.js';
import {parse70,valid70,minFinish70,test70} from './next70.js';
import {caller60,coreTests60,remaining61,queue61,coreTests61,games60} from './core60.js';
import {installMenu61} from './menu61.js';
import {gameFamilies63,scenarios63,format63,highlights63,tests63,careerResult64,tests64} from './experience63.js';
import {plannedLeg62,targetAvg62,botHitChance62,checkoutSummary62,matchRows62,botTests62,playable62,drillReport62} from './bot62.js';
import {install60} from './hub60.js';
import {encode52,decode52,tests52} from './career52.js';
import {createCareerUI} from './career-ui.js?v=160a1';
import {twoClear51,selfTest,selfTest51,integrationTests53,fullTests60,fullTests61} from './career-engine.js';
import {installTools51,toolTests51} from './match-tools51.js';
const auth={getUser:async()=>null,signInWithRedirect:async()=>{throw Error('Online accounts zijn nog niet beschikbaar op deze website.');},signOut:async()=>{}};
const api={get:async()=>{throw Error('Cloudservice niet beschikbaar');},post:async()=>{throw Error('Cloudservice niet beschikbaar');},delete:async()=>{throw Error('Cloudservice niet beschikbaar');}};

const $ = id => document.getElementById(id);
const modes = {
  501: '501 vs Dartbot',
  121: '121 Challenge',
  170: 'Big Fish 170',
  score: 'Scoring Training',
  301: '301 vs Dartbot',
  solo: '501 Solo',
  random: 'Random Checkout',
  pvp: 'Speler vs Speler',
  x01: 'X01 · aangepaste wedstrijd',
};
const hits = [
  0,
  25,
  50,
  ...Array.from({ length: 20 }, (_, i) => i + 1),
  ...Array.from({ length: 20 }, (_, i) => 2 * (i + 1)),
  ...Array.from({ length: 20 }, (_, i) => 3 * (i + 1)),
];
const doubles = [50, ...Array.from({ length: 20 }, (_, i) => 2 * (i + 1))];
const possible = [new Set([0])];
for (let n = 1; n <= 3; n++)
  possible.push(
    new Set([...possible[n - 1]].flatMap(x => hits.map(y => x + y)))
  );
let legWins=0,legLosses=0;
let mode = '501',
  state,
  snapshots = [],
  history = [];
let challengeTarget=121, challengeFloor=2, safehouseMode='off', fixedFloor=121, roundUndo=null, challengeOutcome='';
const isMatch = () => mode === '501' || mode === '301';
const isCheckout = () => mode === '121' || mode === '170' || mode === 'random';
let randomTarget=0, randomAttempts=0, randomWins=0, randomOutcome='';
var opts95;
const dartLimit=()=>mode==='170'?(opts95?.darts||9):mode==='random'?Number($('randomDarts').value):mode==='121'?Number($('challengeDarts23').value):9;
function pickRandom(previous=0){
  const ranges={easy:[2,60],medium:[61,100],hard:[101,170],all:[2,170]};
  const [min,max]=ranges[$('randomRange').value]||ranges.medium;
  const pool=[];
  for(let n=min;n<=max;n++){
    if(n!==previous&&checkoutRoute(n,3)&&(!(mode==='random'&&opts95?.filter)|| (opts95.filter===2?checkoutRoute(n,2):!checkoutRoute(n,2)))){
      pool.push(n);
      const misses=mode==='random'?Number(lab?.misses86?.[n])||0:0;
      for(let j=0;j<Math.min(3,misses);j++)pool.push(n);
    }
  }
  return pool[Math.floor(Math.random()*pool.length)]||min;
}
function resetRandom(){
  randomAttempts=0;
  randomWins=0;
  randomOutcome='';
  randomTarget=pickRandom(randomTarget);
}
function advanceRandom(){
  const previous={state,snapshots,target:challengeTarget,floor:challengeFloor,outcome:challengeOutcome,randomTarget,randomAttempts,randomWins,randomOutcome,misses86:{...lab.misses86}};
  lab.misses86??={};lab.misses86[randomTarget]=state.win?0:Math.min(3,1+(lab.misses86[randomTarget]||0));saveLab();
  randomAttempts++;
  if(state.win)randomWins++;
  randomOutcome=state.win?'Checkout! '+randomTarget+' in '+state.darts+' darts.':'Gemist: '+randomTarget+'.';
  if(opts95?.limit&&randomAttempts>=opts95.limit){$('message').textContent='Klaar · '+randomWins+' / '+randomAttempts;render();return;}
  randomTarget=pickRandom(randomTarget);
  start();
  roundUndo=previous;
  $('message').textContent='Nieuwe finish: '+randomTarget+'.';
  render();
}
const targets = [
  ...[20,19,18,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1].map(n => ({name:'T'+n, value:n*3})),
  ...Array.from({length:20},(_,i)=>({name:String(20-i),value:20-i})),
  {name:'25',value:25},{name:'Bull',value:50},
  ...Array.from({length:20},(_,i)=>({name:'D'+(20-i),value:2*(20-i)}))
];
const finishing = [20,16,18,12,10,8,4,2,1,19,17,15,14,13,11,9,7,6,5,3].map(n=>({name:'D'+n,value:2*n})).concat({name:'Bull',value:50});
const routeCache=new Map();
function checkoutRoute(rest,count=3){
  if(!Number.isInteger(rest)||rest<2||rest>170||count<1)return null;
  const custom=settings30?.routes?.[rest];if(custom&&custom.length<=count&&routeValid30(rest,custom))return custom.slice();
  const key=rest+":"+count+":"+preferredDoubles().join(",")+":"+readLocal('dartvibesnl-checkout-style','safe');
  if(!routeCache.has(key))routeCache.set(key,computeRoute(rest,count));
  return routeCache.get(key);
}
function computeRoute(rest,count=3){
  if(!Number.isInteger(rest)||rest<2||rest>170||count<1)return null;
  const direct=finishing.find(d=>d.value===rest);if(direct)return [direct.name];
  const clean={41:['9','D16'],42:['10','D16'],43:['3','D20'],44:['12','D16'],45:['13','D16'],46:['6','D20'],47:['7','D20'],48:['16','D16'],49:['9','D20'],51:['11','D20'],52:['12','D20'],53:['13','D20'],54:['14','D20'],55:['15','D20'],56:['16','D20'],57:['17','D20'],58:['18','D20'],59:['19','D20'],60:['20','D20'],61:['T15','D8'],62:['T10','D16'],63:['T13','D12'],64:['T16','D8'],65:['T19','D4'],66:['T10','D18'],67:['T17','D8'],68:['T20','D4'],69:['T19','D6'],70:['T18','D8'],71:['T13','D16'],72:['T16','D12'],73:['T19','D8'],74:['T14','D16'],75:['T17','D12'],76:['T20','D8'],77:['T19','D10'],78:['T18','D12'],79:['T19','D11'],80:['T20','D10'],81:['T19','D12'],82:['T14','D20'],83:['T17','D16'],84:['T20','D12'],85:['T15','D20'],86:['T18','D16'],87:['T17','D18'],88:['T16','D20'],89:['T19','D16'],90:['T18','D18'],91:['T17','D20'],92:['T20','D16'],93:['T19','D18'],94:['T18','D20'],95:['T19','D19'],96:['T20','D18'],97:['T19','D20'],98:['T20','D19'],99:['T19','10','D16'],100:['T20','D20'],101:['T20','9','D16'],102:['T20','10','D16'],103:['T19','6','D20'],104:['T18','18','D16'],105:['T20','13','D16'],106:['T20','10','D18'],107:['T19','10','D20'],108:['T20','16','D16'],109:['T20','9','D20'],110:['T20','10','D20'],111:['T20','11','D20'],112:['T20','12','D20'],113:['T20','13','D20'],114:['T20','14','D20'],115:['T20','15','D20'],116:['T20','16','D20'],117:['T20','17','D20'],118:['T20','18','D20'],119:['T19','T10','D16'],120:['T20','20','D20'],121:['T20','T11','D14'],122:['T18','T18','D7'],123:['T19','T16','D9'],124:['T20','T16','D8'],125:['25','T20','D20'],126:['T19','T19','D6'],127:['T20','T17','D8'],128:['T18','T14','D16'],129:['T19','T16','D12'],130:['T20','T18','D8'],131:['T20','T13','D16'],132:['T20','T16','D12'],133:['T20','T19','D8'],134:['T20','T14','D16'],135:['25','T20','Bull'],136:['T20','T20','D8'],137:['T19','T16','D16'],138:['T20','T18','D12'],139:['T19','T14','D20'],140:['T20','T20','D10'],141:['T20','T19','D12'],142:['T20','T14','D20'],143:['T20','T17','D16'],144:['T20','T20','D12'],145:['T20','T15','D20'],146:['T20','T18','D16'],147:['T20','T17','D18'],148:['T20','T20','D14'],149:['T20','T19','D16'],150:['T20','T18','D18'],151:['T20','T17','D20'],152:['T20','T20','D16'],153:['T20','T19','D18'],154:['T20','T18','D20'],155:['T20','T19','D19'],156:['T20','T20','D18'],157:['T20','T19','D20'],158:['T20','T20','D19'],160:['T20','T20','D20'],161:['T20','T17','Bull'],164:['T20','T18','Bull'],167:['T20','T19','Bull'],170:['T20','T20','Bull']};
  if(rest===69&&count===2)return ['19','Bull'];
  const fixed=clean[rest];
  if(count>=2&&rest>=41&&rest<=60){const preferred=preferredDoubles()[0];if(preferred&&preferred!=='Bull'){const d=finishing.find(x=>x.name===preferred),single=d&&rest-d.value;if(single>=1&&single<=20)return [String(single),d.name];}}
  if(fixed&&fixed.length<=count&&routeValid30(rest,fixed))return fixed.slice();
  let best=null,quality=-Infinity;
  function consider(list,d){
    const hits=list.map(x=>x.name);
    let merit=100*(3-list.length)+Math.max(-8,8-3*doublePriority(d.name));
    for(let i=0;i<list.length-1;i++){
      const a=list[i],single=/^\d+$/.test(a.name),t=a.name.startsWith('T');
      merit+=single?20:t?Math.min(16,a.value/4):a.name==='25'?8:-8;
      if(t&&a.value<30)merit-=12;
      if(t&&rest<=60)merit-=40;
    }
    if(d.name==='Bull')merit-=4;
    if(merit>quality){quality=merit;best=hits;}
  }
  for(const d of finishing){
    if(count>=2)for(const a of targets)if(a.value+d.value===rest)consider([a,d],d);
    if(count>=3)for(const a of targets)for(const b of targets)if(a.value+b.value+d.value===rest)consider([a,b,d],d);
  }
  return best;
}
let user=null, ready=false, busy=false, queue=[];
const profileId63=String(readLocal('dv63-active-profile','default'));const profileSuffix63=profileId63==='default'?'':('-p-'+profileId63.replace(/[^a-zA-Z0-9_-]/g,''));
function storageKey(){return (user?'dartvibesnl-account-'+user.userId:'dartvibesnl-history')+profileSuffix63;}
function nickname(){return String(readLocal(storageKey()+'-nickname','')||'').slice(0,24);}
function newId(){return Date.now().toString(36)+Math.random().toString(36).slice(2);}
function readLocal(key,fallback){
  try {const v=JSON.parse(localStorage.getItem(key)||'null');return v??fallback;} catch {return fallback;}
}
// Preserve the existing storage format. Warn on failed writes instead of
// pretending a score or setting was saved, and do not reload over unsaved state.
const unsaved151=new Set();
function saveWarning151(){
 if(!unsaved151.size)return;
 if(!$('saveWarning151')){
  const box=document.createElement('aside');box.id='saveWarning151';box.setAttribute('role','alert');
  const message=document.createElement('span');message.textContent=document.documentElement.lang==='en'?'Saving failed. Keep this page open; some progress may be lost on reload. Free up storage and try again.':'Opslaan mislukt. Houd deze pagina open; voortgang kan verloren gaan bij herladen. Maak opslagruimte vrij en probeer opnieuw.';
  const close=document.createElement('button');close.type='button';close.textContent=document.documentElement.lang==='en'?'Dismiss':'Begrepen';close.onclick=()=>box.remove();box.append(message,close);document.body.append(box);
 }
}
function writeLocal(key,value){
  try {localStorage.setItem(key,JSON.stringify(value));unsaved151.delete(key);if(!unsaved151.size)$('saveWarning151')?.remove();return true;}catch{unsaved151.add(key);queueMicrotask(saveWarning151);return false;}
}

const speechSupported='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let callerEnabled=speechSupported && readLocal('dartvibesnl-caller',true)!==false;
let savedStyle=readLocal('dartvibesnl-caller-style','arena');
let callerStyle=savedStyle==='classic'?'classic':'arena';
let callerVoice=String(readLocal('dartvibesnl-caller-voice','')||'');
let callerVolume=Math.max(0,Math.min(100,Number(readLocal('dartvibesnl-caller-volume',65))||0));
let audioContext=null, effectNodes=[], bannerTimer=null, callGeneration=0;
function refreshVoices(){
  const select=$('callerVoice');
  select.replaceChildren(new Option('Automatische stem',''));
  if(!speechSupported)return;
  const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en'));
  voices.forEach(v=>select.add(new Option(v.name+' · '+v.lang,v.voiceURI)));
  select.value=voices.some(v=>v.voiceURI===callerVoice)?callerVoice:'';
  const profile=$('callerVoice27');if(profile){profile.replaceChildren(new Option('Automatic · English',''),...voices.map(v=>new Option(v.name+' · '+v.lang,v.voiceURI)));profile.value=select.value;}
}
function updateCaller(){
  $('callerToggle').textContent=callerEnabled?'🔊 Mastercaller: aan':'🔇 Mastercaller: uit';
  $('callerToggle').setAttribute('aria-pressed',String(callerEnabled));
  $('callerToggle').disabled=!speechSupported;
  ['callerTest','callerStyle','callerVolume'].forEach(id=>$(id).disabled=!callerEnabled);
  $('callerVoice').disabled=!speechSupported||!callerEnabled;
  $('callerStyle').value=callerStyle;
  $('callerVolume').value=String(callerVolume);
  $('callerStatus').textContent=callerEnabled?'Mastercaller · '+(callerStyle==='arena'?'Arena':'Classic'):'Mastercaller uit';
}
function scoreWords(n){
  const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  if(n===0)return 'No score';
  if(n<20)return small[n];
  if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+small[n%10]:'');
  if(n===180)return 'One hundred and eighty!';
  if(n<200)return 'one hundred'+(n>100?' and '+scoreWords(n-100):'');
  return String(n);
}
function stopCaller(){
  callGeneration++;
  if(speechSupported)window.speechSynthesis.cancel();
  effectNodes.forEach(node=>{try{node.stop();}catch{}});
  effectNodes=[];
  clearTimeout(bannerTimer);
  $('arenaBanner').hidden=true;
}
function showArena(title,sub){
  clearTimeout(bannerTimer);
  $('arenaTitle').textContent=title;
  $('arenaSub').textContent=sub;
  $('arenaBanner').hidden=false;
  bannerTimer=setTimeout(()=>$('arenaBanner').hidden=true,2200);
}
function arenaSound(big){
  if(callerVolume===0)return;
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return;
    audioContext=audioContext||new Ctx();
    if(audioContext.state==='suspended')void audioContext.resume().catch(()=>{});
    const ctx=audioContext, now=ctx.currentTime;
    const duration=big?1.45:.85;
    // Original synthesized applause-like arena texture. No audio files or external services.
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const t=i/ctx.sampleRate;
      const envelope=Math.min(1,t/.09)*Math.max(0,1-t/duration);
      data[i]=(Math.random()*2-1)*envelope*(.45+.55*Math.abs(Math.sin(t*82)));
    }
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    noise.buffer=buffer;
    filter.type='bandpass';filter.frequency.value=1050;filter.Q.value=.7;
    gain.gain.value=(Number(readLocal('dartvibesnl-crowd',65))/100)*.11;
    noise.connect(filter);filter.connect(gain);gain.connect(ctx.destination);
    effectNodes.push(noise);noise.start(now);
    noise.onended=()=>{effectNodes=effectNodes.filter(n=>n!==noise);noise.disconnect();filter.disconnect();gain.disconnect();};
    const notes=big?[196,247,294]:[220,294];
    notes.forEach((hz,i)=>{
      const osc=ctx.createOscillator(),env=ctx.createGain(),t=now+i*.09;
      osc.type='triangle';osc.frequency.value=hz;
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(.035*Number(readLocal('dartvibesnl-effects',65))/100,t+.025);
      env.gain.exponentialRampToValueAtTime(.0001,t+.4);
      osc.connect(env);env.connect(ctx.destination);
      effectNodes.push(osc);osc.start(t);osc.stop(t+.42);
      osc.onended=()=>{effectNodes=effectNodes.filter(n=>n!==osc);osc.disconnect();env.disconnect();};
    });
  }catch{}
}
function speakPart(part,generation,done){
  if(!speechSupported){done();return;}
  try{
    const arena=callerStyle==='arena';
    const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en'));
    const voice=voices.find(v=>v.voiceURI===callerVoice)
      ||voices.find(v=>v.lang.toLowerCase()==='en-gb'&&/natural|enhanced|premium|neural/i.test(v.name))
      ||voices.find(v=>v.lang.toLowerCase()==='en-gb'&&/george|daniel|ryan|arthur|male/i.test(v.name)&&!/female/i.test(v.name))
      ||voices.find(v=>v.lang.toLowerCase()==='en-gb'&&v.localService)
      ||voices.find(v=>v.lang.toLowerCase()==='en-gb')
      ||voices.find(v=>v.localService)||voices[0];
    const maximum=/one hundred and eighty/i.test(part);
    const finish=/game shot/i.test(part);
    const high=/^one hundred/i.test(part);
    const text=maximum&&!/you require/i.test(part)?'One hundred and eighty!':finish?part.replace(/game shot/i,'Game shot!'):part;
    const u=new SpeechSynthesisUtterance(text);
    u.lang=voice?.lang||'en-GB';
    if(voice)u.voice=voice;
    const rate=Number(readLocal('dartvibesnl-caller-rate27',1.22));
    const style60=caller60(part,rate,callerVolume,Number(readLocal('dv60-intensity',100))/100,arena);u.rate=style60.rate;u.pitch=style60.pitch;u.volume=style60.volume;
    u.onend=()=>{if(generation===callGeneration)done();};
    u.onerror=e=>{if(generation===callGeneration)done();};
    window.speechSynthesis.speak(u);
  }catch{done();}
}
function announce(parts){
  if(!callerEnabled||!parts.length)return;
  stopCaller();
  const generation=callGeneration;
  $('callerStatus').textContent='Caller: '+parts.join('. ');
  const arena=callerStyle==='arena';
  const big=parts.some(p=>/one hundred and eighty/i.test(p));
  const gameShot=parts.some(p=>/game shot/i.test(p));
  if(arena&&(big||gameShot)){
    arenaSound(big);
    showArena(big?'180!':'GAME SHOT!',big?'MAXIMUM':'CHECKOUT');
  }
  let index=0;
  function next(){
    if(generation!==callGeneration||!callerEnabled||index>=parts.length)return;
    const part=parts[index++];
    speakPart(part,generation,next);
  }
  next();
}
$('callerToggle').addEventListener('click',()=>{
  callerEnabled=!callerEnabled;
  writeLocal('dartvibesnl-caller',callerEnabled);
  if(!callerEnabled)stopCaller();
  updateCaller();
  if(callerEnabled)announce(['Mastercaller on']);
});
$('callerStyle').addEventListener('change',()=>{
  callerStyle=$('callerStyle').value;
  writeLocal('dartvibesnl-caller-style',callerStyle);
  stopCaller();updateCaller();
});
$('callerVoice').addEventListener('change',()=>{
  callerVoice=$('callerVoice').value;
  writeLocal('dartvibesnl-caller-voice',callerVoice);
  stopCaller();
});
$('callerVolume').addEventListener('input',()=>{
  callerVolume=Number($('callerVolume').value);
  writeLocal('dartvibesnl-caller-volume',callerVolume);
  if(callerVolume===0)stopCaller();
});
$('callerTest').addEventListener('click',()=>announce(['One hundred and eighty!','Game shot!']));
if(speechSupported){
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged',refreshVoices);
}
updateCaller();

function persist(){
  const local=writeLocal(storageKey(),history);
  if(user){
    const queued=writeLocal(storageKey()+'-pending',queue);
    void sync();
    return local&&queued;
  }
  return local;
}
function status(text){$('accountStatus').textContent=text;}
async function sync(){
  if(!user||busy||!ready)return;
  busy=true;
  $('syncBtn').disabled=true;
  $('logoutBtn').disabled=true;
  status('Account verbonden · synchroniseren…');
  try{
    while(queue.length){
      const op=queue[0];
      if(op.kind==='add')await api.post('/api/training',op.record);
      else await api.delete('/api/training/'+encodeURIComponent(op.id));
      queue.shift();
      writeLocal(storageKey()+'-pending',queue);
    }
    const result=await api.get('/api/training');
    if(!Array.isArray(result.data?.history))throw new Error('Ongeldig antwoord');
    // Keep sessions added while the read was in flight.
    history=result.data.history;
    for(const op of queue){
      history=history.filter(x=>x.id!==(op.kind==='add'?op.record.id:op.id));
      if(op.kind==='add')history.unshift(op.record);
    }
    writeLocal(storageKey(),history);
    if(!$('stats').hidden)stats();
    if(!$('homePanel').hidden)homeStats();
    status(queue.length?'Account verbonden · resultaten wachten op synchronisatie.':'Account verbonden · resultaten gesynchroniseerd.');
  }catch{
    status('Synchronisatie mislukt. Je resultaten blijven in deze browser; druk op Synchroniseren om opnieuw te proberen.');
  }finally{
    busy=false;
    $('syncBtn').disabled=false;
    $('logoutBtn').disabled=false;
  }
}
async function initialize(){
  try{
    user=await auth.getUser();
    ready=true;
    history=readLocal(storageKey(),[]);
    if(!Array.isArray(history))history=[];
    if(user){
      queue=readLocal(storageKey()+'-pending',[]);
      if(!Array.isArray(queue))queue=[];
      $('loginBtn').hidden=true;
      $('logoutBtn').hidden=false;
      $('syncBtn').hidden=false;
      $('storageDescription').textContent='Je accountresultaten worden privé opgeslagen. Maximaal 500 cloudresultaten; gastresultaten blijven apart.';
      status('Account verbonden.');
    }else{
      $('loginBtn').disabled=false;
      $('loginBtn').hidden=true;$('storageDescription').textContent='Resultaten worden lokaal in deze browser opgeslagen.';status('Lokale editie · alles wordt op dit apparaat bewaard.');
    }
  }catch{
    user=null;ready=true;
    history=readLocal(storageKey(),[]);
    if(!Array.isArray(history))history=[];
    $('loginBtn').disabled=false;
    status('Aanmelding tijdelijk niet beschikbaar. Je kunt als gast trainen of opnieuw proberen.');
  }
  $('training').hidden=false;
  $('statsNav').disabled=false;
  $('trainNav').disabled=false;
  $('nickname').value=nickname();
  $('pvpName1').value=nickname();
  loadLab();
  loadPreferences();
  loadExtra();
  loadCoach22();loadMatchPrefs23();loadExtras29();load30();coachChatRestore160();
  restoringGame=true;start();restoringGame=false;
  navigate('home');
  updateResume();setupLanguage23();invite83();
  if(user)void sync();
}
$('loginBtn').addEventListener('click',async()=>{
  $('loginBtn').disabled=true;
  try{await auth.signInWithRedirect({scope:'openid offline_access'});}
  catch{status('Aanmelden mislukt. Probeer opnieuw.');$('loginBtn').disabled=false;}
});
$('logoutBtn').addEventListener('click',async()=>{
  if(queue.length && !confirm('Er zijn nog niet gesynchroniseerde resultaten op dit apparaat. Toch uitloggen?'))return;
  $('logoutBtn').disabled=true;
  try{await auth.signOut();location.reload();}
  catch{status('Uitloggen mislukt. Probeer opnieuw.');$('logoutBtn').disabled=false;}
});
$('syncBtn').addEventListener('click',sync);
function validChallengeTarget28(target,direction=1){
  const floor=Math.min(170,Math.max(2,challengeFloor));
  const clamped=Math.min(170,Math.max(floor,target));
  if(dartLimit()!==3)return clamped;
  for(let n=clamped;n>=floor&&n<=170;n+=direction)if(checkoutRoute(n,3))return n;
  for(let n=clamped;n>=floor&&n<=170;n-=direction)if(checkoutRoute(n,3))return n;
  return 170;
}
function start() {
  roundUndo=null;
  if(mode==='121')challengeTarget=validChallengeTarget28(challengeTarget);
  state = {
    rest: mode === 'score' ? 0 : mode === 'solo' ? 501 : mode === '121' ? challengeTarget : mode==='random'?randomTarget:mode==='pvp'?501:Number(mode),
    bot: mode === '301' ? 301 : 501,
    botDarts: 0,
    botPoints: 0,
    firstPoints: 0,
    firstDarts: 0,
    tons: 0,
    points: 0,
    darts: 0,
    maxes: 0,
    turns: 0,
    done: false,
    win: false,
    finish: 0,
    visits:[],botHits:[],playerHits:[],
    doubleAttempts:0,doubleHits:0,
    log: [],
    id: null,
  };
  if(mode==='121')state.challenge62={started:Date.now(),rounds:[],last:null,ended:false,duel86:!!$('race86')?.checked};
  if(mode==='pvp'){
    state.pvp={
      names:[$('pvpName1').value.trim()||nickname()||'Speler 1',$('pvpName2').value.trim()||'Speler 2'],
      partners:[$('pvpPartner1').value.trim(),$('pvpPartner2').value.trim()],pairTurns:[0,0],sets:[0,0],firstSets:Number($('pvpSets').value),matchId:newId(),
      game:Number($('pvpGame').value),firstTo:Number($('pvpFirstTo').value),
      wins:[0,0],active:0,starter:0,matchDone:false,players:[],
    };
    resetPvpLeg(state.pvp);
  }
  snapshots = [];
  $('message').textContent = 'Voer je eerste score in.';
  $('score').value = '';
  $('used').value = '3';
  $('double').checked = false;
  render();
}
function resetPvpLeg(p){
  p.players=Array.from({length:2},()=>({rest:p.game,points:0,darts:0,maxes:0,tons:0,firstPoints:0,firstDarts:0,finish:0,doubleAttempts:0,doubleHits:0}));
  p.pairTurns=[0,0];state.id=null;
  p.active=p.starter;
  state.done=false;state.turns=0;state.log=[];
  snapshots=[];
}
function pvpTeam(p,i){return p.names[i]+(p.partners[i]?' & '+p.partners[i]:'');}
function pvpThrower(p,i){return p.partners[i]&&p.pairTurns[i]%2?p.partners[i]:p.names[i];}
function renderPvp(){
  const p=state.pvp,a=p.players[p.active];
  $('pvpSettings').hidden=false;
  $('legBar').hidden=false;
  $('legCount').textContent=p.wins[0]+' — '+p.wins[1]+' legs · '+p.sets[0]+' — '+p.sets[1]+' sets';
  $('nextLeg').hidden=!state.done||p.matchDone;
  $('botPanel').hidden=false;
  $('playerLabel').textContent=pvpTeam(p,0);
  $('otherLabel').textContent=pvpTeam(p,1);
  $('playerScore').textContent=p.players[0].rest;
  $('otherScore').textContent=p.players[1].rest;
  $('pvpTurn').textContent=p.matchDone?pvpTeam(p,p.active)+' wint de wedstrijd!':state.done?pvpTeam(p,p.active)+' wint de leg!':pvpThrower(p,p.active)+' is aan de beurt';
  for(let i=0;i<2;i++){
    const player=p.players[i],el=$('pvpStats'+(i+1));
    el.hidden=false;
    el.textContent=(player.darts?(3*player.points/player.darts).toFixed(2):'0.00')+' avg · '+player.darts+' darts · '+player.maxes+' × 180';
  }
  const cards=$('playerScore').parentElement.parentElement;
  cards.classList.add('pvpBoard');
  $('playerScore').parentElement.classList.toggle('activePlayer',p.active===0);
  $('otherScore').parentElement.classList.toggle('activePlayer',p.active===1);
  $('avg').textContent=a.darts?(3*a.points/a.darts).toFixed(2):'0.00';
  $('darts').textContent=a.darts;
  $('maxes').textContent=a.maxes;
  $('firstNine').textContent=a.firstDarts?(3*a.firstPoints/a.firstDarts).toFixed(2):'—';
  $('botAvg').textContent=p.players[1-p.active].darts?(3*p.players[1-p.active].points/p.players[1-p.active].darts).toFixed(2):'—';
  $('tons').textContent=a.tons;
  $('checkoutHelp').hidden=state.done||a.rest>170;
  const route=checkoutRoute(a.rest,3);
  $('checkoutRoute').textContent=route?route.join('  ·  '):'Geen checkout in deze beurt; speel voor een dubbel.';
  const started=state.turns>0||p.wins[0]+p.wins[1]>0;
  ['pvpName1','pvpName2','pvpGame','pvpFirstTo','pvpSets','pvpPartner1','pvpPartner2'].forEach(id=>$(id).disabled=started);
  $('pvpStart').hidden=started;
  $('restart').textContent=p.matchDone?'Rematch':'Nieuwe wedstrijd';
  $('botAvg').parentElement.firstChild.textContent='Andere speler avg ';
}
function render() {
  $('gameTitle').textContent = modes[mode];
  $('pvpSettings').hidden=mode!=='pvp';
  $('pvpStats1').hidden=true;$('pvpStats2').hidden=true;
  $('playerScore').parentElement.parentElement.classList.remove('pvpBoard');
  $('playerScore').parentElement.classList.remove('activePlayer');
  $('otherScore').parentElement.classList.remove('activePlayer');
  $('botAvg').parentElement.firstChild.textContent='Bot avg ';
  $('restart').textContent='Nieuwe training';
  $('levelLabel').hidden = !isMatch();
  $('customBot').hidden=$('level').value!=='custom';
  $('legBar').hidden=!isMatch()&&mode!=='solo';
  $('legCount').textContent=isMatch()?legWins+' — '+legLosses:String(legWins);
  $('nextLeg').hidden=!(isMatch()||mode==='solo')||!state.done;
  $('challengeSettings').hidden=mode!=='121';
  $('randomSettings').hidden=mode!=='random';
  $('randomTarget').textContent=randomTarget;
  $('randomRecord').textContent=randomWins+'/'+randomAttempts;
  $('randomPercent').textContent=(randomAttempts?Math.round(100*randomWins/randomAttempts):0)+'%';
  $('randomOutcome').textContent=randomOutcome;
  $('randomRange').disabled=state.turns>0;
  $('randomDarts').disabled=state.turns>0;
  $('challengeTarget').textContent=challengeTarget;$('challengeStart23').disabled=state.turns>0;$('challengeDarts23').disabled=state.turns>0;
  $('safehouseDisplay').textContent=safehouseMode==='off'?'Uit':String(challengeFloor);
  $('safehouseMode').value=safehouseMode;
  $('safehouseMode').disabled=state.turns>0;
  $('safehouseField').hidden=safehouseMode!=='fixed';
  $('safehouseValue').value=fixedFloor;
  $('safehouseValue').disabled=state.turns>0;
  $('safehouseHint').textContent=safehouseMode==='off'?'Zonder safehouse kun je terugzakken tot 2.':safehouseMode==='fixed'?'Je zakt nooit onder je gekozen minimumscore.':'Finish in 1, 2 of 3 darts en die doelscore wordt je nieuwe ondergrens.';
  $('challengeOutcome').textContent=challengeOutcome;
  if(mode==='121'){
    const limit=dartLimit(),groups=[];
    for(let i=0;i<limit;i+=3)groups.push(Array.from({length:Math.min(3,limit-i)},(_,j)=>i+j<state.darts?'●':'○').join(''));
    $('challengeDartProgress').textContent=groups.join(' | ')+' · '+Math.max(0,limit-state.darts)+' pijlen over';
  }
  $('botPanel').hidden = mode === 'solo';
  $('firstNine').textContent = state.firstDarts ? (3*state.firstPoints/state.firstDarts).toFixed(2) : '—';
  $('botAvg').textContent = state.botDarts ? (3*state.botPoints/state.botDarts).toFixed(2) : '—';
  $('tons').textContent = state.tons;
  $('checkoutHelp').hidden = state.done || mode === 'score' || state.rest > 170;
  const route=checkoutRoute(state.rest, isCheckout()?Math.min(3,dartLimit()-state.darts):3);
  $('checkoutRoute').textContent=route?route.join('  ·  '):'Geen checkout in deze beurt; speel voor een dubbel.';
  $('keypad').querySelectorAll('button').forEach(b=>b.disabled=state.done);
  $('playerLabel').textContent =
    (nickname()||'JIJ')+(mode==='score'?' / TOTAAL':' / RESTEREND');
  $('playerScore').textContent = state.rest;
  $('otherLabel').textContent =
    isMatch()
      ? 'DARTBOT / RESTEREND'
      : mode === 'score'
        ? 'BEURTEN OVER'
        : 'DARTS OVER';
  $('otherScore').textContent =
    isMatch()
      ? state.bot
      : mode === 'score'
        ? Math.max(0, (opts95?.turns||10) - state.turns)
        : Math.max(0, dartLimit() - state.darts);
  $('avg').textContent = state.darts
    ? ((3 * state.points) / state.darts).toFixed(2)
    : '0.00';
  $('darts').textContent = state.darts;
  $('maxes').textContent = state.maxes;
  $('doubleLabel').hidden = mode === 'score';
  $('used').disabled = mode === 'score' || state.done;
  $('score').disabled = state.done;
  $('double').disabled = state.done;
  $('turnForm').querySelector('button').disabled = state.done;
  $('quick')
    .querySelectorAll('button')
    .forEach(b => (b.disabled = state.done));
  $('undo').disabled = !snapshots.length && !roundUndo;
  $('turnLog').textContent = state.log.slice(-6).reverse().join('  ·  ');
  if(mode==='pvp')renderPvp();
  renderBoardGame();
  render21Game();refreshLegacy29();
  $('doubleAttemptsLabel').hidden=mode==='score'||state.done||(mode==='pvp'?state.pvp.players[state.pvp.active].rest:state.rest)>170;
  renderTraining62();
}
function canFinish(score, n) {
  return doubles.some(d => possible[n - 1].has(score - d));
}
function impactSound86(bounce){
 if(!settings30.impact86||settings30.hitVolume87===0)return;
 try{
   const ctx=audioContext??=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
   const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
   osc.type=bounce?'sine':'triangle';osc.frequency.setValueAtTime(bounce?1450:245,now);
   osc.frequency.exponentialRampToValueAtTime(bounce?580:68,now+.07);
   gain.gain.setValueAtTime(.12*(settings30.hitVolume87??65)/100,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.11);
   osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.12);
 }catch{}
}
function showFlight(frames,name,avg,current,done=()=>{},panel=$('gamePanel')){
  const speed=Number(quality23.speed);
  if(speed&&!settings30.performance&&frames.length)queueMicrotask(()=>{
    if(current())replayFlight(frames,name,speed,makeBoard(),boardOrder,avg,current,done,panel,impactSound86,settings30.zoom87);
  });
  else done();
}
function botRoute(rest,count,preferred=16){
  return route95(rest,count,{preferred});
}
function botVisit() {
  const opening=state.bot;
  const level=$('level').value==='custom'?Math.max(20,Math.min(110,Number($('customBot').value)||55)):Number($('level').value);
  let left=opening,used=0;
  const darts=[],frames=[];
  const recorded=ghostRun?.visits[state.turns-1];
  const replay=recorded?(recorded.hits?.length===recorded.n?recorded.hits:decomposeScore(recorded.score,recorded.n,recorded.double)):[];
  for(let i=0;i<3;i++){
    const route=botRoute(left,3-i);
    const target=aim95(left,3-i,{preferred:Number(settings30.double10)||16});
    const hit=recorded?(replay[i]||'Mis'):throw95(target,level,prefs.botStyle);
    const next=left-hitValue(hit);
    darts.push(hit);used++;
    frames.push({hit,route:recorded?null:route,aim:target,before:left,after:next});
    if(next<0||next===1||(next===0&&!isDoubleHit(hit))){left=opening;frames.at(-1).after='Bust · '+opening;used=3;break;}
    left=next;
    if(left===0)break;
  }
  showFlight(frames,recorded?'Ghost':'Dartbot',level,()=>state?.botHits===darts);
  state.botHits=darts;state.botVisitScore=opening-left;
  state.bot=left;state.botDarts+=used;state.botPoints+=opening-left;
  rememberBot(darts);
  return opening-left;
}
function complete(win) {
  if(isMatch()||mode==='solo'){if(win)legWins++;else legLosses++;}
  state.done = true;
  state.win = win;
  if(mode==='121')return;
  state.id = Date.now().toString(36) + Math.random().toString(36).slice(2);
  history.unshift({
    id: state.id,
    timestamp10:Date.now(),
    doubleAttempts:state.doubleAttempts||0,doubleHits:state.doubleHits||0,
    mode,
    win,
    points: state.points,
    darts: state.darts,
    maxes: state.maxes,
    finish: state.finish,
    firstNine: state.firstDarts ? 3*state.firstPoints/state.firstDarts : null,
    tons: state.tons,
    date: new Date().toLocaleDateString('nl-NL'),
  });
  recordFinished(win);
  if(user)queue.push({kind:'add',record:history[0]});
  if (!persist())
    $('message').textContent +=
      ' Opslag niet beschikbaar; gegevens blijven alleen tijdens deze sessie.';
}
function submitPvp(){
  const p=state.pvp,a=p.players[p.active],raw=$('score').value,score=Number(raw),n=Number($('used').value);
  if(raw===''||!Number.isInteger(score)||!possible[n]?.has(score)){
    $('message').textContent='Ongeldige score voor dit aantal darts.';return;
  }
  const next=a.rest-score;
  const bust=next<0||next===1||(next===0&&(!$('double').checked||!canFinish(score,n)));
  if(n<3&&next!==0&&!bust){$('message').textContent='Gebruik 3 darts voor een gewone beurt.';return;}
  snapshots.push(JSON.parse(JSON.stringify(state)));
  const used=bust?3:n;
  if(a.darts<9){
    a.firstDarts+=used;
    a.firstPoints+=bust?0:score;
  }
  a.darts+=used;state.turns++;
  const name=pvpThrower(p,p.active);
  const attempts=Number($('doubleAttempts').value||0);
  a.doubleAttempts+=Math.min(n,Math.max(!bust&&next===0?1:0,attempts));
  if(!bust&&next===0){a.doubleHits++;a.finish=score;}
  let message=name+': '+(bust?'Bust':score);
  if(!bust){
    a.rest=next;a.points+=score;
    if(score===180)a.maxes++;
    if(score>=100)a.tons++;
  }
  const calls=[bust?'Bust. No score':scoreWords(score)];
  if(a.rest===0){
    p.wins[p.active]++;
    state.done=true;
    const setWon=p.wins[p.active]>=p.firstTo;
    if(setWon)p.sets[p.active]++;
    p.matchDone=p.sets[p.active]>=p.firstSets;
    p.setEnded=setWon;
    message=pvpTeam(p,p.active)+(p.matchDone?' wint de wedstrijd!':setWon?' wint de set!':' wint de leg!');
    if(setWon&&!p.matchDone)calls.push('Set won!');
    const own=p.players[0];
    if(own.darts>0){
      state.id=newId();
      const record={id:state.id,mode:'pvp',win:p.active===0,points:own.points,darts:own.darts,maxes:own.maxes,finish:own.finish,firstNine:own.firstDarts?3*own.firstPoints/own.firstDarts:null,tons:own.tons,date:new Date().toLocaleDateString('nl-NL'),opponent:pvpTeam(p,1),matchId:p.matchId,matchWon:p.matchDone&&p.active===0,matchEnd:p.matchDone,legScore:p.wins.join('–')+' / '+p.sets.join('–'),game:p.game,doubleAttempts:own.doubleAttempts,doubleHits:own.doubleHits};
      history.unshift(record);
      if(user)queue.push({kind:'add',record});
      persist();
    }
    calls.push('Game shot!');
    if(p.matchDone)calls.push('Match won!');
  }else{
    p.pairTurns[p.active]++;p.active=1-p.active;message+=' · '+pvpThrower(p,p.active)+' is aan de beurt.';
  }
  state.log.push(message);
  $('message').textContent=message;
  $('score').value='';$('double').checked=false;$('used').value='3';$('doubleAttempts').value='';
  render();announce(calls);
}
function submit(e) {
  if($('gamePanel').classList.contains('animating131')){e.preventDefault();return;}
  e.preventDefault();
  if (state.done) return;
  if(mode==='pvp'){submitPvp();return;}
  const raw = $('score').value,
    score = Number(raw),
    n = mode === 'score' ? 3 : Number($('used').value);
  if ((raw === ''&&!isCheckout()) || !Number.isInteger(score) || !possible[n]?.has(score)) {
    $('message').textContent = 'Ongeldige score voor dit aantal darts.';
    return;
  }
  if (isCheckout() && n > dartLimit() - state.darts) {
    $('message').textContent = 'Je hebt minder darts over.';
    return;
  }
  if (
    mode !== 'score' &&
    n < 3 &&
    score !== state.rest &&
    !(isCheckout() && n === dartLimit() - state.darts)
  ) {
    $('message').textContent = 'Gebruik 3 darts voor een gewone beurt.';
    return;
  }
  snapshots.push(JSON.parse(JSON.stringify(state)));
  const previousPoints=state.points;
  const previousRest64=state.rest;
  const previousDarts=state.darts;
  state.turns++;
  state.darts += n;
  let message = 'Score ' + score + ' verwerkt.';
  let botCall=null;
  let busted=false;
  if (mode === 'score') {
    state.rest += score;
    state.points += score;
    if (score === 180) state.maxes++;
    if (state.turns === (opts95?.turns||10)) {
      message = 'Training afgerond! Totaal: ' + state.rest;
    }
  } else {
    const next = state.rest - score;
    if (
      next < 0 ||
      next === 1 ||
      (next === 0 && (!$('double').checked || !canFinish(score, n)))
    ) {
      busted=true;
      message = 'Bust! Score blijft ' + state.rest + '.';
    } else {
      state.rest = next;
      state.points += score;
      if (score === 180) state.maxes++;
      if (next === 0) {
        state.finish = score;
        message = 'Checkout! Training gewonnen.';
      }
    }
    if (state.rest !== 0 && isMatch()) {
      const bot = botVisit();
      botCall=bot;
      message += ' Bot: ' + bot + '.';
      if (state.bot === 0) message = 'Dartbot wint deze leg.';
    }
    if (isCheckout() && state.rest !== 0 && state.darts >= dartLimit())
      message += ' Geen darts meer. Probeer opnieuw.';
  }
  if(mode!=='score'){
    const success=!busted&&state.rest===0;
    state.doubleAttempts+=Math.min(n,Math.max(success?1:0,Number($('doubleAttempts').value||0)));
    if(success)state.doubleHits++;
  }
  $('doubleAttempts').value='';
  state.visits.push({score:state.points-previousPoints,entered:score,n,double:!busted&&state.rest===0,rest:state.rest,restBefore:previousRest64,bust:busted,hits:boardSubmitting?pendingBoardHits.slice():[]});
  if(mode==='121'){const x=state.challenge62||(state.challenge62={started:Date.now(),rounds:[],last:null,ended:false});x.last={entered:score,counted:state.points-previousPoints,bust:busted,rest:state.rest,restBefore:previousRest64};}
  if(boardSubmitting)state.playerHits.push(...pendingBoardHits);
  if(previousDarts<9){
    state.firstPoints+=state.points-previousPoints;
    state.firstDarts+=n;
  }
  if(state.points-previousPoints>=100)state.tons++;
  state.log.push(message);
  $('message').textContent = message;
  if (mode === 'score' && state.turns === (opts95?.turns||10)) complete(true);
  else if (
    mode !== 'score' &&
    (state.rest === 0 ||
      state.bot === 0 ||
      (isCheckout() && state.darts >= dartLimit()))
  )
    complete(state.rest === 0);
  const calls=[busted?'Bust. No score':scoreWords(score)];
  if(mode!=='score'&&state.rest===0)calls.push('Game shot!');
  if(botCall!==null){
    calls.push(scoreWords(botCall));
    if(state.bot===0)calls.push('Game shot and the match!');
  }
  if(mode==='score'&&state.done)calls.push('Training complete.');
  if(isCheckout()&&mode!=='121'&&state.done&&!state.win)calls.push('Checkout missed.');
  if(!state.done&&mode!=='score'&&mode!=='121')appendRequire23(calls,state.rest);
  announce(calls);
  if(mode==='121'&&state.done){
    advanceChallenge();
    return;
  }
  if(mode==='random'&&state.done){
    advanceRandom();require23(state.rest);
    return;
  }
  $('score').value = '';
  $('double').checked = false;
  $('used').value = '3';
  render();
}
function advanceChallenge(){
  const previous={state,snapshots,target:challengeTarget,floor:challengeFloor,outcome:challengeOutcome};
  const session=JSON.parse(JSON.stringify(state.challenge62||{started:Date.now(),rounds:[],last:null,ended:false}));session.rounds.push({target:challengeTarget,win:state.win,darts:state.darts});
  const won=state.win;
  if(session.duel86)race86(session,challengeTarget,won);
  if(won&&challengeTarget>=(opts95?.goal||170)){state.challenge62=session;endTraining62();return;}
  if(won&&safehouseMode==='auto'&&state.darts<=3){
    challengeFloor=Math.max(challengeFloor,challengeTarget);
  }
  challengeTarget=validChallengeTarget28(Math.min(opts95?.goal||170,challengeTarget+(won?(opts95?.plus||1):-(opts95?.minus??1))),won?1:-1);
  challengeOutcome='';
  start();state.challenge62=session;
  roundUndo=previous;
  $('message').textContent='Nieuwe ronde: '+challengeTarget+'.';
  render();
}
function resetChallenge(){
  challengeFloor=safehouseMode==='fixed'?fixedFloor:2;
  challengeTarget=Math.max(clampInt($('challengeStart23').value,2,170,121),challengeFloor);
  challengeOutcome='';
}
function configureSafehouse(){
  if(mode!=='121'||state.turns>0)return;
  safehouseMode=$('safehouseMode').value;
  const val=Number($('safehouseValue').value);
  if(Number.isInteger(val)&&val>=2&&val<=170)fixedFloor=val;
  challengeFloor=safehouseMode==='fixed'?fixedFloor:safehouseMode==='auto'?challengeFloor:2;
  challengeTarget=Math.max(challengeTarget,challengeFloor);
  challengeOutcome='Instelling aangepast.';
  start();
}
function undo() {
  if(!snapshots.length&&roundUndo){
    const previous=roundUndo;
    roundUndo=null;
    state=previous.state;
    snapshots=previous.snapshots;
    challengeTarget=previous.target;
    challengeFloor=previous.floor;
    challengeOutcome=previous.outcome;
    if(mode==='random'){
      if(previous.misses86){lab.misses86=previous.misses86;saveLab();}
      randomTarget=previous.randomTarget;
      randomAttempts=previous.randomAttempts;
      randomWins=previous.randomWins;
      randomOutcome=previous.randomOutcome;
    }
  }
  if (!snapshots.length) return;
  if (state.id) {
    if(isMatch()||mode==='solo'){if(state.win)legWins=Math.max(0,legWins-1);else legLosses=Math.max(0,legLosses-1);}
    history = history.filter(x => x.id !== state.id);
    if(user)queue.push({kind:'delete',id:state.id});
    persist();
  }
  if(state.id)undoFinished(state.id);
  state = snapshots.pop();
  if(mode==='pvp'){stopCaller();$('score').value='';$('double').checked=false;$('used').value='3';}
  $('message').textContent = 'Vorige beurt teruggedraaid.';
  render();
}
function stats() {
  const selected=$('statsFilter').value;
  const visible=matchRows62(history).filter(x=>selected==='all'||x.mode===selected);
  const recent=visible.slice(0,12).reverse();
  $('progressChart').replaceChildren();
  if(!recent.length)$('progressChart').textContent='Rond een training af om je progressie te zien.';
  recent.forEach((x,i)=>{
    const value=x.darts?3*x.points/x.darts:0;
    const bar=document.createElement('div');
    bar.className='progressBarRow';
    const label=document.createElement('span');
    label.textContent=String(i+1);
    const track=document.createElement('div');
    const fill=document.createElement('div');
    fill.style.width=Math.max(0,Math.min(100,value/180*100))+'%';
    track.append(fill);
    const number=document.createElement('b');
    number.textContent=value.toFixed(2);
    bar.append(label,track,number);
    $('progressChart').append(bar);
  });
  const p = visible.reduce((a, x) => a + x.points, 0),
    d = visible.reduce((a, x) => a + x.darts, 0),
    maxes = visible.reduce((a, x) => a + x.maxes, 0),
    finish = Math.max(0, ...visible.map(x => x.finish));
  $('summary').replaceChildren();
  [
    ['Gemiddelde', d ? ((p * 3) / d).toFixed(2) : '0.00'],
    ['180’s', maxes],
    ['Hoogste finish', finish],
    ['Sessies', visible.length],
    ['Checkouts', visible.filter(x => x.finish > 0).length],
  ].forEach(([label, value]) => {
    const el = document.createElement('div'),
      b = document.createElement('b');
    el.textContent = label;
    b.textContent = value;
    el.append(b);
    $('summary').append(el);
  });
  const won501=visible.filter(x=>(['501','solo'].includes(x.mode)||x.mode==='pvp'&&x.game===501)&&x.win&&x.darts>0);
  renderExtraStats(visible);
  renderAdvancedStats(visible);
  $('personalRecords').replaceChildren();
  [['Beste gemiddelde',visible.length?Math.max(...visible.map(x=>x.darts?3*x.points/x.darts:0)).toFixed(2):'—'],['Snelste 501 leg',won501.length?Math.min(...won501.map(x=>x.darts))+' darts':'—'],['Hoogste checkout',finish||'—']].forEach(([label,value])=>{
    const el=document.createElement('div'),b=document.createElement('b');el.textContent=label;b.textContent=value;el.append(b);$('personalRecords').append(el);
  });
  $('badges').replaceChildren();
  [
    ['Eerste sessie', history.length > 0],
    ['180 Club', history.some(x=>x.maxes>0)],
    ['Ton Plus', history.some(x=>x.finish>=100)],
    ['Big Fish', history.some(x=>x.finish===170)],
    ['18-darter',history.some(x=>(x.mode==='501'||x.mode==='solo')&&x.win&&x.darts<=18)],
    ['80+ avg',matchRows62(history).some(x=>x.darts>0&&3*x.points/x.darts>=80)],
  ].forEach(([label, yes]) => {
    const el = document.createElement('div');
    el.className = 'achievement'+(yes?' unlocked':'');
    const icon=document.createElement('span'),name=document.createElement('b'),sub=document.createElement('small');
    icon.textContent=yes?'◆':'◇';name.textContent=label;sub.textContent=yes?'Behaald':'Nog te behalen';el.append(icon,name,sub);
    $('badges').append(el);
  });
  $('history').replaceChildren();
  if (!visible.length)
    $('history').textContent = 'Nog geen afgeronde trainingen.';
  visible.forEach(x => {
    const el = document.createElement('div');
    el.className = 'historyRow';
    el.textContent =
      x.date +
      ' • ' +
      modes[x.mode] +(x.mode==='pvp'?' vs '+x.opponent+' · '+x.legScore:'') +
      ' • ' +
      (x.mode === 'score' ? 'Afgerond' : x.win ? 'Gewonnen' : 'Niet gewonnen') +
      ' • ' +
      ((x.points * 3) / x.darts).toFixed(2) +
      ' avg • ' +
      x.maxes +
      ' × 180';
    $('history').append(el);
  });
}
function homeStats(){
  $('homeNumbers').replaceChildren();
  const rows=matchRows62(history),darts=rows.reduce((a,x)=>a+x.darts,0),points=rows.reduce((a,x)=>a+x.points,0);
  [['3-DART AVG',darts?(3*points/darts).toFixed(2):'—'],['180’S',rows.reduce((a,x)=>a+x.maxes,0)],['WEDSTRIJDLEGS',rows.length]].forEach(([name,value])=>{
    const el=document.createElement('div'),label=document.createElement('span'),b=document.createElement('strong');
    label.textContent=name;b.textContent=value;el.append(label,b);$('homeNumbers').append(el);
  });
}
function navigate(page){
  if(ready&&wanted70&&page!=='training'&&page!=='lab')stopVoice70();
  if(!ready)return;
  $('training').hidden=page==='stats'||page==='profile'||page==='lab';
  $('lab').hidden=page!=='lab';
  $('homePanel').hidden=page!=='home';
  $('modes').hidden=page!=='home';
  $('gamePanel').hidden=page!=='training';
  $('stats').hidden=page!=='stats';
  $('profile').hidden=page!=='profile';
  for(const [key,id] of [['home','homeNav'],['training','trainNav'],['stats','statsNav'],['profile','profileNav'],['lab','labNav']]){
    $(id).classList.toggle('active',key===page);
    if(key===page)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  if(page==='home'){homeStats();renderLibrary();updateResume();}
  if(page==='stats')stats();
  if(page==='profile')$('profileTitle').textContent=nickname()||(user?'Mijn account':'Gastspeler');
  if(page==='lab'){renderLab();renderCareer();renderExtra();renderReplay();}
  if(page!=='lab')$('lab').classList.remove('singlePanel');
  if(page==='home'||page==='stats'||page==='profile')window.scrollTo({top:0,behavior:'instant'});
  updateAwake29();
}
function selectMode(newMode,configured=false){
  if(!configured&&!restoringGame&&['121','170','score','random'].includes(newMode)){setup95(newMode);return;}

  if(newMode!==mode||configured){
    mode=newMode;legWins=0;legLosses=0;
    careerRun=null;ghostRun=null;
    if(mode==='121'){resetChallenge();challengeOutcome='';}
    if(mode==='random'&&(!randomTarget||configured))resetRandom();
    $('modes').querySelectorAll('button[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===mode));
    start();
  }
  navigate('training');render21Game();if(mode!=='121'&&mode!=='score'&&mode!=='pvp'&&!state.done)require23(state.rest);
}
$('modes').addEventListener('click',e=>{
  const button=e.target.closest('button[data-mode]');
  if(button){const id=button.dataset.mode;if(!openUnified22(id))selectMode(id);}
});
$('startTraining').addEventListener('click',()=>openUnified22('x01'));
$('backHome').addEventListener('click',()=>{if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});$('gamePanel').classList.remove('expanded');$('fullscreenBtn').textContent='⛶ Fullscreen';navigate('home');});
$('nextLeg').addEventListener('click',()=>{
  if(mode!=='pvp'){const special={league:'leagueStart',survival:'survivalStart',world:'worldStart',career:'careerStart'}[careerRun];if(special){$(special).click();return;}start();return;}
  const p=state.pvp;
  if(!state.done||p.matchDone)return;
  p.starter=1-p.starter;
  if(p.setEnded){p.wins=[0,0];p.setEnded=false;}
  resetPvpLeg(p);
  $('message').textContent=p.names[p.active]+' begint de nieuwe leg.';
  $('score').value='';$('double').checked=false;$('used').value='3';
  render();
});
$('pvpStart').addEventListener('click',()=>{if(mode==='pvp')start();});
$('pvpRename').addEventListener('click',()=>{
  if(mode!=='pvp'||state.pvp.matchDone)return;
  const name=prompt('Nieuwe bijnaam tegenstander',state.pvp.names[1]);
  if(name&&name.trim()){
    state.pvp.names[1]=name.trim().slice(0,24);
    $('pvpName2').value=state.pvp.names[1];render();
  }
});
$('level').addEventListener('change',()=>{$('customBot').hidden=$('level').value!=='custom';});
$('nicknameForm').addEventListener('submit',e=>{
  e.preventDefault();const name=$('nickname').value.trim().slice(0,24);
  writeLocal(storageKey()+'-nickname',name);
  $('pvpName1').value=name;$('profileTitle').textContent=name||(user?'Mijn account':'Gastspeler');
  $('nicknameStatus').textContent='Spelersnaam opgeslagen op dit apparaat.';
  if(mode!=='pvp')render();
});
$('themeToggle').addEventListener('click',()=>{
  const light=!document.documentElement.classList.contains('light');
  document.documentElement.classList.toggle('light',light);writeLocal('dartvibesnl-light',light);
  $('themeToggle').textContent=light?'Donkere modus':'Lichte modus';
});
if(readLocal('dartvibesnl-light',false)){document.documentElement.classList.add('light');$('themeToggle').textContent='Donkere modus';}
$('fullscreenBtn').addEventListener('click',async()=>{
  const game=$('gamePanel');
  if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});return;}
  if(game.classList.contains('expanded')){game.classList.remove('expanded');$('fullscreenBtn').textContent='⛶ Fullscreen';return;}
  try{if(!game.requestFullscreen)throw Error('unsupported');await game.requestFullscreen();game.scrollTop=0;}
  catch{game.classList.add('expanded');game.scrollTop=0;$('fullscreenBtn').textContent='× Sluiten';}
});
document.addEventListener('fullscreenchange',()=>{$('fullscreenBtn').textContent=document.fullscreenElement?'× Sluiten':'⛶ Fullscreen';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('gamePanel').classList.remove('expanded');if(!document.fullscreenElement)$('fullscreenBtn').textContent='⛶ Fullscreen';}});
$('turnForm').addEventListener('submit', submit);
$('statsFilter').addEventListener('change',stats);
$('keypad').addEventListener('click',e=>{
  const button=e.target.closest('button[data-key]');
  if(!button||state.done)return;
  const key=button.dataset.key, input=$('score');
  if(key==='clear')input.value='';
  else if(key==='back')input.value=input.value.slice(0,-1);
  else if(input.value.length<3)input.value=(input.value+key).replace(/^0+(?=\d)/,'');
});
$('quick').addEventListener('click', e => {
  const b = e.target.closest('button[data-score]');
  if (b) {
    $('score').value = b.dataset.score;
    $('score').focus();
  }
});
$('undo').addEventListener('click', undo);
$('restart').addEventListener('click',()=>{
  if(mode==='pvp'&&state.turns>0&&!state.pvp.matchDone&&!confirm('Huidige wedstrijd opnieuw beginnen?'))return;
  if(mode==='121'){if(state.challenge62?.rounds.length&&!state.challenge62.ended&&!confirm('Huidige 121-sessie opnieuw beginnen? Sla de resultaten eerst op via Training beëindigen.'))return;resetChallenge();}
  if(mode==='random')resetRandom();
  legWins=0;legLosses=0;
  start();
});
$('safehouseMode').addEventListener('change',configureSafehouse);
$('safehouseValue').addEventListener('change',configureSafehouse);
$('randomRange').addEventListener('change',()=>{resetRandom();start();});
$('randomDarts').addEventListener('change',()=>{resetRandom();start();});
$('homeNav').addEventListener('click',()=>navigate('home'));
$('trainNav').addEventListener('click',()=>{if(coach22.match&&!coach22.match.done){showLabCard($('unifiedPanel'));$('uKind').value=coach22.match.kind;configureU();$('unifiedPanel').classList.add('playing22');renderU();}else navigate('play52');});
$('statsNav').addEventListener('click',()=>navigate('stats'));
$('profileNav').addEventListener('click',()=>navigate('profile'));
$('labNav').addEventListener('click',()=>navigate('lab'));
$('training').hidden=true;
$('statsNav').disabled=true;
$('trainNav').disabled=true;
function renderExtraStats(visible){
  const box=$('formStats');box.replaceChildren();
  const values=[5,10,20].map(n=>{
    const v=visible.slice(0,n),d=v.reduce((s,x)=>s+x.darts,0);
    return ['Laatste '+n+' sessies',d?(3*v.reduce((s,x)=>s+x.points,0)/d).toFixed(2):'—'];
  });
  const a=visible.reduce((s,x)=>s+(x.doubleAttempts||0),0),hits=visible.reduce((s,x)=>s+(x.doubleHits||0),0);
  values.push(['Geregistreerde dubbels',a?(100*hits/a).toFixed(1)+'% ('+hits+'/'+a+')':'—']);
  for(const [label,value] of values){const el=document.createElement('div'),strong=document.createElement('b');el.textContent=label;strong.textContent=value;el.append(strong);box.append(el);}
  const groups=new Map();
  for(const x of history.filter(x=>x.mode==='pvp'&&x.matchEnd)){
    const key=x.opponent||'Tegenstander',v=groups.get(key)||[0,0];v[x.matchWon?0:1]++;groups.set(key,v);
  }
  $('h2h').replaceChildren();
  if(!groups.size)$('h2h').textContent='Nog geen afgeronde wedstrijden tegen vrienden.';
  for(const [name,v] of groups){const row=document.createElement('p');row.textContent=name+' · '+v[0]+' gewonnen / '+v[1]+' verloren';$('h2h').append(row);}
}
$('exportStats').addEventListener('click',()=>{
  const safe=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'").replace(/"/g,'""')+'"';
  const columns=['date','mode','win','points','darts','maxes','finish','opponent','legScore','doubleAttempts','doubleHits'];
  const csv=[columns.join(','),...history.map(x=>columns.map(k=>safe(x[k])).join(','))].join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='dartvibes-statistieken.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  $('exportStatus').textContent='CSV aangemaakt.';
});
$('copyCard').addEventListener('click',async()=>{
  const matchRows=matchRows62(history),d=matchRows.reduce((s,x)=>s+x.darts,0),p=matchRows.reduce((s,x)=>s+x.points,0);
  const card='DartVibesNL | '+(nickname()||'Darter')+'\n3-dart avg: '+(d?(3*p/d).toFixed(2):'—')+'\n180s: '+matchRows.reduce((s,x)=>s+x.maxes,0)+'\nHoogste finish: '+Math.max(0,...matchRows.map(x=>x.finish))+'\nWedstrijdlegs: '+matchRows.length;
  try{await navigator.clipboard.writeText(card);$('exportStatus').textContent='Spelerskaart gekopieerd.';}catch{$('exportStatus').textContent=card;}
});
let lab={drills:[],heat:[],goal:{},tournament:null},drill=null,drillUndo=[];
const ruleText={
  pressure:'Tien checkoutpogingen. Start 61; succes +10, gemist −5. Drie darts per poging.',
  fish:'Finish 170 binnen drie darts. Probeer vijf keer te finishen in zo weinig mogelijk pogingen.',
  iq:'Leer geldige routes. Vul vakken in zoals T20 D20 of 20 T20 D20.',
  custom:'Kies zelf een finish en aantal pogingen van drie darts.',
  bob:'Start op 27. Gooi 3 darts op D1 t/m D20 en bull. Elke treffer levert de dubbelwaarde op; 0 treffers kost één dubbelwaarde.',
  clock:'Eén dart per invoer. Raak achtereenvolgens 1 t/m 20. Tel het aantal benodigde darts.',
  '99':'33 beurten van 3 darts. Gooi op de 20 en voer de werkelijke score in.',
  ladder:'Begin bij 41. Finish in maximaal 3 darts; bij succes door naar de volgende haalbare finish, anders herhalen.',
  daily:'Elke dag een vaste finish uit 61–170. Vijf pogingen van maximaal 3 darts.'
};
function loadLab(){
  const data=readLocal(storageKey()+'-lab',null);
  if(data&&Array.isArray(data.drills)&&Array.isArray(data.heat))lab=data;
  $('goalAvg').value=lab.goal?.avg||60;$('goalDate').value=lab.goal?.date||'';$('goalPlan').value=lab.goal?.plan||'';
  drill=null;drillUndo=[];loadV2();renderLab();
}
function saveLab(){writeLocal(storageKey()+'-lab',lab);}
function dayTarget(){const date=new Date(),day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;const list=Array.from({length:110},(_,i)=>i+61).filter(n=>checkoutRoute(n,3));return list[day%list.length];}
function drillLabel(){
  if(!drill)return '';
  if(drill.kind==='bob')return drill.target===21?'Bull':'D'+drill.target;
  if(drill.kind==='clock')return 'Raak '+drill.target;
  if(drill.kind==='99')return 'Gooi op de 20';
  return 'Finish '+drill.target;
}
function renderLab(){
  $('drillRules').textContent=ruleText[$('drillKind').value];
  $('customDrillSettings').hidden=$('drillKind').value!=='custom';
  $('drillActive').hidden=!drill;
  if(drill){
    $('drillTarget').textContent=drillLabel();
    $('drillProgress').textContent='Score '+drill.score+' · '+drill.turns+' beurten / pogingen';
    $('drillInputLabel').firstChild.textContent=drill.kind==='99'?({hits:'Treffers (0–3) ',ring:'Ringpunten (S=1, D=2, T=3) '}[drill.count95]||'Beurtscore '):drill.kind==='bob'?'Aantal geraakte dubbels ':'Succes? 0 = nee, 1 = ja ';
    $('drillInput').max=drill.kind==='99'?({hits:3,ring:9}[drill.count95]||180):drill.kind==='bob'?3:1;
    $('drillUndo').disabled=!drillUndo.length;
  }
  $('drillHistory').replaceChildren();
  lab.drills.slice(0,8).forEach(x=>{const p=document.createElement('p');p.className='muted';p.textContent=x.date+' · '+x.kind+' · '+x.result;$('drillHistory').append(p);});
  const recent=matchRows62(history).slice(0,10),d=recent.reduce((a,x)=>a+x.darts,0),avg=d?3*recent.reduce((a,x)=>a+x.points,0)/d:0;
  $('smartTip').textContent=!d?'Rond een training af voor advies.':avg<(lab.goal?.avg||60)?'Advies: oefen scoring en checkouts afwisselend; huidig gemiddelde '+avg.toFixed(1)+'.':'Advies: je recente gemiddelde haalt je doel. Oefen ook verschillende dubbels.';
  renderHeat();renderTournament();renderDrillPad25();
}
$('drillKind').addEventListener('change',()=>{$('drillRules').textContent=ruleText[$('drillKind').value];$('customDrillSettings').hidden=$('drillKind').value!=='custom';$('iqOptions').hidden=true;});
$('drillStart').addEventListener('click',()=>{
  const kind=$('drillKind').value;
  $('iqOptions').hidden=kind!=='iq';
  if(kind==='iq'){if($('iq95').checked){$('iqOptions').hidden=true;quiz95();return;}drill=null;newIQ();renderLab();return;}
  const target=kind==='ladder'?($('ladder95').value==='pro'?101:$('ladder95').value==='even'?42:41):kind==='daily'?dayTarget():kind==='fish'?170:kind==='pressure'?61:kind==='custom'?Math.max(2,Math.min(170,Math.round(Number($('customTarget').value)||81))):1;
  if(kind==='custom'&&!checkoutRoute(target,3)){$('drillResult').textContent='Kies een haalbare finish in drie darts.';return;}
  drill={kind,rival95:kind==='fish'?Number($('fish95').value):0,bot95:0,target:kind==='bob'&&$('reverse95').checked?21:target,reverse:$('reverse95').checked,practice:$('practice95').checked,peak:27,ladder:$('ladder95').value,short:$('short95').checked,count95:$('count95').value,score:kind==='bob'?27:0,turns:0,limit:Math.max(1,Math.min(30,Math.round(Number($('customAttempts').value)||10)))};
  drillUndo=[];persistDrill86();$('drillResult').textContent='';$('drillInput').value=0;renderLab();
});
$('drillSubmit').addEventListener('click',()=>{
  if(!drill)return;
  const raw=$('drillInput').value,n=Number(raw),max=Number($('drillInput').max);
  if(raw===''||!Number.isInteger(n)||n<0||n>max||(drill.kind==='99'&&(!drill.count95||drill.count95==='score')&&(!possible[3].has(n)||n%20!==0))){$('drillResult').textContent='Ongeldige invoer.';return;}
  drillUndo.push({...drill});drill.inputs86=[...(drill.inputs86||[]),n];drill.turns++;if(['ladder','daily','fish','pressure','custom'].includes(drill.kind)){drill.streak62=n?(drill.streak62||0)+1:0;drill.best62=Math.max(drill.best62||0,drill.streak62);if(n)drill.highest62=Math.max(drill.highest62||0,drill.target);}else if(drill.kind==='bob')drill.hits62=(drill.hits62||0)+n;else if(drill.kind==='99'){drill.highest62=Math.max(drill.highest62||0,n);drill.tons62=(drill.tons62||0)+Number(n>=100);}
  let done=false;
  if(drill.kind==='bob'){const val=drill.target===21?50:drill.target*2;drill.score+=n?n*val:-val;drill.peak=Math.max(drill.peak||27,drill.score);drill.target+=drill.reverse?-1:1;done=drill.target>21||drill.target<1||(!drill.practice&&drill.score<0);}
  if(drill.kind==='clock'){drill.score+=n;drill.target+=n;done=drill.target>20;}
  if(drill.kind==='99'){drill.score+=n;done=drill.turns>=(drill.short?15:33);}
  if(drill.kind==='ladder'){drill.score+=n;if(n){do{drill.target+=drill.ladder==='even'?2:1;}while(drill.target<=170&&!checkoutRoute(drill.target,3));}done=drill.target>({sprint:100,even:120}[drill.ladder]||170);}
  if(drill.kind==='daily'){drill.score+=n;done=drill.turns>=5;if(done)daily95();}
  if(drill.kind==='pressure'){drill.score+=n;drill.target=Math.max(2,Math.min(170,drill.target+(n?10:-5)));while(!checkoutRoute(drill.target,3))drill.target--;done=drill.turns>=10;}
  if(drill.kind==='fish'){
    drill.score+=n;
    if(drill.rival95){
      if(visit95(170,drill.rival95).finish)drill.bot95++;
    }
    done=drill.score>=5||drill.bot95>=5;
  }
  if(drill.kind==='custom'){drill.score+=n;done=drill.turns>=drill.limit;}
  if(done){recordDrill86(drill);const result=drill.kind==='99'?thirds95(drill):drill.kind==='bob'?bobStats95(drill):drill.kind==='clock'?drill.turns+' darts':drill.kind==='fish'?drill.turns+' pogingen · '+drill.score+' finishes'+(drill.rival95?' tegen '+drill.bot95:''):String(drill.score);lab.drills.unshift({date:new Date().toLocaleDateString('nl-NL'),kind:drill.kind,result,report62:drillReport62(drill)});lab.drills=lab.drills.slice(0,100);saveLab();$('drillResult').textContent='Afgerond · '+result;drill=null;drillUndo=[];}
  persistDrill86();$('drillInput').value=0;renderLab();
});
$('drillUndo').addEventListener('click',()=>{if(drillUndo.length){drill=drillUndo.pop();persistDrill86();renderLab();}});
$('goalForm').addEventListener('submit',e=>{e.preventDefault();lab.goal={avg:Number($('goalAvg').value),date:$('goalDate').value,plan:$('goalPlan').value};saveLab();$('goalStatus').textContent='Doel en planning lokaal opgeslagen.';renderLab();});
for(let n=1;n<=20;n++)$('heatNumber').add(new Option(String(n),String(n)));
function heatAdd(hit){lab.heat.push(hit);lab.heat=lab.heat.slice(-20000);saveLab();renderHeat();}
function renderHeat(){
  const grid=$('heatGrid');grid.replaceChildren();
  const source=$('heatSource').value==='bot'?v2.botHeat:$('heatSource').value==='last'?v2.lastHits:lab.heat;
  const counts={};for(const hit of source)counts[hit]=(counts[hit]||0)+1;
  paintHeat(counts,source.length);
  const max=Math.max(1,...Object.values(counts));
  for(const key of [...['S','D','T'].flatMap(band=>Array.from({length:20},(_,i)=>band+(i+1))),'Bull','25','Mis']){
    const el=document.createElement('div');el.textContent=key+' · '+(counts[key]||0);el.style.background='rgba(234,200,91,'+(.06+.65*(counts[key]||0)/max)+')';grid.append(el);
  }
}
$('heatAdd').addEventListener('click',()=>heatAdd($('heatBand').value+$('heatNumber').value));
$('heatBull').addEventListener('click',()=>heatAdd('Bull'));
$('heat25').addEventListener('click',()=>heatAdd('25'));
$('heatMiss').addEventListener('click',()=>heatAdd('Mis'));
$('heatUndo').addEventListener('click',()=>{lab.heat.pop();saveLab();renderHeat();});
$('heatSource').addEventListener('change',renderHeat);
function koRound(names){const matches=[];for(let i=0;i<names.length;i+=2)matches.push({a:names[i],b:names[i+1]||null,winner:names[i+1]?null:names[i]});return matches;}
$('tournamentStart').addEventListener('click',()=>{
  const names=$('tournamentNames').value.split(/\r?\n/).map(x=>x.trim().slice(0,24)).filter(Boolean);
  if(names.length<2||names.length>16||new Set(names.map(x=>x.toLowerCase())).size!==names.length){$('tournamentBoard').textContent='Gebruik 2–16 unieke bijnamen.';return;}
  if($('tournamentShuffle52').checked)for(let i=names.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[names[i],names[j]]=[names[j],names[i]];}
  if(lab.tournament&&!confirm('Bestaand toernooischema vervangen? De poule in Toernooi Center blijft bewaard.'))return;
  const type=$('tournamentType').value,matches=type==='ko'?koRound(names):names.flatMap((a,i)=>names.slice(i+1).map(b=>({a,b,winner:null})));
  lab.tournament={type,names,round:1,matches,completed:[],title52:$('tournamentName52').value.trim().slice(0,40)||'Eigen toernooi',legs52:clampInt($('tournamentLegs52').value,1,25,3)};saveLab();renderTournament();
});
function renderTournament(){
  const box=$('tournamentBoard');box.replaceChildren();const t=lab.tournament;if(!t)return;
  const title=document.createElement('h3');title.textContent=(t.title52||'Eigen toernooi')+' · '+(t.type==='ko'?'Ronde '+t.round:'Poule')+' · first to '+(t.legs52||3)+' legs (handmatige uitslagen)';box.append(title);
  t.matches.forEach((m,i)=>{
    const row=document.createElement('div');row.className='tournamentRow';
    const name=document.createElement('span');name.textContent=m.a+' vs '+(m.b||'bye');row.append(name);
    if(m.winner){const won=document.createElement('b');won.textContent=m.winner+' ✓';row.append(won);}
    else for(const player of [m.a,m.b]){const btn=document.createElement('button');btn.textContent=player;btn.addEventListener('click',()=>{m.winner=player;saveLab();renderTournament();});row.append(btn);}
    box.append(row);
  });
  if(t.type==='pool'){
    const rankings=t.names.map(name=>({name,wins:t.matches.filter(m=>m.winner===name).length})).sort((a,b)=>b.wins-a.wins);
    for(const entry of rankings){const row=document.createElement('p');row.textContent=entry.name+' · '+entry.wins+' gewonnen';box.append(row);}
  }else if(t.matches.every(m=>m.winner)){
    const winners=t.matches.map(m=>m.winner);
    if(winners.length===1){const p=document.createElement('h2');p.textContent='Kampioen: '+winners[0];box.append(p);}
    else{const next=document.createElement('button');next.textContent='Volgende ronde';next.addEventListener('click',()=>{t.completed.push(t.matches);t.matches=koRound(winners);t.round++;saveLab();renderTournament();});box.append(next);}
  }
}


const boardOrder=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const allHitNames=['Mis','25','Bull',...['S','D','T'].flatMap(b=>boardOrder.map(n=>b+n))];
const hitValue=h=>h==='Bull'?50:h==='25'?25:h==='Mis'?0:Number(h.slice(1))*(h[0]==='D'?2:h[0]==='T'?3:1);
const isDoubleHit=h=>h==='Bull'||h.startsWith('D');
const normalizeHit=h=>/^\d+$/.test(h)&&h!=='25'?'S'+h:h;
function simulateHit(target,p,rng=Math.random){
  if(rng()<p)return target;
  if(target==='Bull')return rng()<.45?'25':'S'+boardOrder[Math.floor(rng()*20)];
  if(target==='25')return rng()<.10?'Bull':'S'+boardOrder[Math.floor(rng()*20)];
  const n=Number(target.slice(1)),i=boardOrder.indexOf(n),r=rng();
  if(target.startsWith('S'))return r<.12?'Mis':'S'+boardOrder[(i+(rng()<.5?19:1))%20];
  if(r<.55)return 'S'+n;
  if(r<.7)return 'Mis';
  return 'S'+boardOrder[(i+(rng()<.5?19:1))%20];
}
function decomposeScore(total,n,lastDouble){
  const search=(remaining,k)=>{
    if(k===1){const h=allHitNames.find(h=>hitValue(h)===remaining&&(!lastDouble||isDoubleHit(h)));return h?[h]:null;}
    for(const hit of allHitNames){if(hitValue(hit)>remaining)continue;const sub=search(remaining-hitValue(hit),k-1);if(sub)return [hit,...sub];}
    return null;
  };
  return search(total,n)||[];
}
const svgNS='http://www.w3.org/2000/svg';
function svgNode(tag,attrs={},text){
  const e=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  if(text!==undefined)e.textContent=text;return e;
}
const point=(r,a)=>[100+r*Math.sin(a),100-r*Math.cos(a)];
function bandPath(r1,r2,a,b){
  const [x1,y1]=point(r2,a),[x2,y2]=point(r2,b),[x3,y3]=point(r1,b),[x4,y4]=point(r1,a);
  return 'M'+x1+' '+y1+' A'+r2+' '+r2+' 0 0 1 '+x2+' '+y2+' L'+x3+' '+y3+' A'+r1+' '+r1+' 0 0 0 '+x4+' '+y4+' Z';
}
function makeBoard(onHit=null){
  const svg=svgNode('svg',{viewBox:'0 0 200 200',role:'img','aria-label':'Digitaal dartbord'});
  svg.classList.add('dartSvg');
  svg.append(svgNode('circle',{cx:100,cy:100,r:99,fill:'#131619'}));
  const add=(node,name)=>{
    node.dataset.hit=name;
    if(onHit){node.style.cursor='pointer';node.addEventListener('click',()=>onHit(name));node.append(svgNode('title',{},name));}
    svg.append(node);
  };
  boardOrder.forEach((n,i)=>{
    const a=(i-.5)*Math.PI/10,b=(i+.5)*Math.PI/10,light=i%2===1;
    [[.1,46,'S',light?'#e7d9bb':'#25282a'],[46,51,'T',light?'#248359':'#b73539'],[51,79,'S',light?'#e7d9bb':'#25282a'],[79,85,'D',light?'#248359':'#b73539']].forEach(([r1,r2,band,color])=>add(svgNode('path',{d:bandPath(r1,r2,a,b),fill:color,stroke:'#92918a','stroke-width':.42}),band+n));
    const [x,y]=point(92,i*Math.PI/10);svg.append(svgNode('text',{x,y,fill:'#f7f7f5','font-size':9,'text-anchor':'middle','dominant-baseline':'central','pointer-events':'none'},n));
  });
  add(svgNode('circle',{cx:100,cy:100,r:8,fill:'#248359',stroke:'#c2b9a2','stroke-width':.5}),'25');
  add(svgNode('circle',{cx:100,cy:100,r:3.5,fill:'#b73539',stroke:'#c2b9a2','stroke-width':.5}),'Bull');
  svg.append(svgNode('g',{'pointer-events':'none',class:'boardMarks'}));return svg;
}
function hitPosition(hit){
  if(hit==='Bull')return [100,100];if(hit==='25')return [100,94];if(hit==='Mis')return [15,150];
  const i=boardOrder.indexOf(Number(hit.slice(1))),r=hit[0]==='T'?48.5:hit[0]==='D'?82:65;
  return point(r,Math.max(0,i)*Math.PI/10);
}
function markBoard(svg,hits){
  const marks=svg.querySelector('.boardMarks');marks.replaceChildren();
  hits.forEach((hit,i)=>{const [x,y]=hitPosition(hit);marks.append(svgNode('circle',{cx:x+(i%3-1)*1.5,cy:y,r:3.6,fill:'#ffde54',stroke:'#131619','stroke-width':1.4}));});
}
const miniCache=new Map();
function renderMinis(id,hits){
  const box=$(id);if(!miniCache.has(id)){
    const entries=[];
    for(let i=0;i<3;i++){const wrap=document.createElement('div'),label=document.createElement('small'),svg=makeBoard(),value=document.createElement('b');label.textContent='PIJL '+(i+1);wrap.append(label,svg,value);box.append(wrap);entries.push({svg,value});}
    miniCache.set(id,entries);
  }
  miniCache.get(id).forEach(({svg,value},i)=>{const hit=hits[i];markBoard(svg,hit?[hit]:[]);value.textContent=hit?hit+' · '+hitValue(hit):'—';});
}
let v2={botHeat:[],lastHits:[],ghosts:[],career:{wins:0,losses:0,world:0,trophies:[]},records:[]},careerRun=null,ghostRun=null,pendingBoardHits=[],boardSubmitting=false,clock=null,clockUndo=[];
function loadV2(){
  const v=readLocal(storageKey()+'-v2',null);
  if(v&&Array.isArray(v.botHeat)&&Array.isArray(v.ghosts))v2={...v2,...v};
}
function saveV2(){writeLocal(storageKey()+'-v2',v2);}
function rememberBot(hits){v2.botHeat.push(...hits);v2.botHeat=v2.botHeat.slice(-10000);saveV2();}
const playerSvg=makeBoard(addBoardHit);$('playerBoard').append(playerSvg);
function addBoardHit(hit){
  if(!state||state.done||pendingBoardHits.length>=3)return;
  pendingBoardHits.push(hit);renderBoardEntry();
}
function renderBoardEntry(){
  markBoard(playerSvg,pendingBoardHits);
  $('dartChips').textContent=pendingBoardHits.map(h=>h+' ('+hitValue(h)+')').join('  ·  ')||'Klik op het geraakte vak.';
  $('boardSubmit').disabled=!pendingBoardHits.length||!state||state.done;
  $('boardStatus').textContent='Totaal '+pendingBoardHits.reduce((s,h)=>s+hitValue(h),0);
}
function renderBoardGame(){
  $('botVisual').hidden=!isMatch();
  if(isMatch()){
    renderMinis('botBoards',state.botHits||[]);
    $('botVisitTotal').textContent=(state.botVisitScore||0)+' punten';
  }
  $('dartInputPanel').hidden=state.done;
  if(!state.done)renderBoardEntry();
  if($('liveGraphPanel').open)renderLiveGraph();
  if(careerRun)$('gameTitle').textContent=careerRun==='career'?'Career · '+ranks[Math.min(5,Math.floor(v2.career.wins/3))]:careerRun==='world'?'WK · '+Math.min(5,v2.career.world+1):careerRun==='league'?'Premier League':careerRun==='survival'?'Knockout Survival':'Ghost Mode';
}
$('boardMiss').addEventListener('click',()=>addBoardHit('Mis'));
$('boardUndo').addEventListener('click',()=>{pendingBoardHits.pop();renderBoardEntry();});
$('boardSubmit').addEventListener('click',()=>{
  if(!pendingBoardHits.length||state.done)return;
  const seq=pendingBoardHits.slice(),total=seq.reduce((s,h)=>s+hitValue(h),0),old=state,turns=state.turns;
  const rest=mode==='pvp'?state.pvp.players[state.pvp.active].rest:state.rest;
  if(mode!=='score'){
    let left=rest;
    for(let i=0;i<seq.length;i++){
      left-=hitValue(seq[i]);
      if(left<=1){if(i!==seq.length-1){$('boardStatus').textContent='Stop bij bust of checkout; verwijder extra pijlen.';return;}break;}
    }
  }else if(seq.length!==3){$('boardStatus').textContent='Voer drie pijlen in.';return;}
  $('score').value=total;$('used').value=seq.length;$('double').checked=isDoubleHit(seq.at(-1));
  boardSubmitting=true;try{submit({preventDefault(){}});}finally{boardSubmitting=false;}
  if(state!==old||state.turns!==turns){
    lab.heat.push(...seq);lab.heat=lab.heat.slice(-20000);
    if(state!==old||state.done)v2.lastHits=old.playerHits.length?old.playerHits.slice(-1000):seq;
    saveLab();saveV2();pendingBoardHits=[];renderBoardEntry();
  }else $('boardStatus').textContent=$('message').textContent;
});
$('turnForm').addEventListener('submit',()=>{pendingBoardHits=[];renderBoardEntry();});
for(const id of ['restart','nextLeg','undo','modes'])$(id).addEventListener('click',()=>{pendingBoardHits=[];renderBoardEntry();});
$('labShortcut').addEventListener('click',()=>navigate('lab'));
const heatSvg=makeBoard(hit=>{if($('heatSource').value!=='player')$('heatSource').value='player';heatAdd(hit);});$('heatBoard').append(heatSvg);
function paintHeat(counts,total){
  const max=Math.max(1,...Object.values(counts));
  heatSvg.querySelectorAll('[data-hit]').forEach(el=>{
    const n=counts[el.dataset.hit]||0;el.style.opacity=total?String(.22+.78*n/max):'1';
  });
  markBoard(heatSvg,Object.entries(counts).filter(([h,n])=>n===max&&h!=='Mis').map(([h])=>h));
}
for(let n=1;n<=15;n++)$('clockLevel').add(new Option('Level '+n+' · '+(5+5*n)+'% per pijl',String(n)));
const clockSvg=makeBoard(clockThrow);$('clockBoard').append(clockSvg);
function renderClock(){
  $('clockGame').hidden=!clock;if(!clock)return;
  $('clockPlayer').textContent=clock.player>20?'✓':clock.player;$('clockBot').textContent=clock.bot>20?'✓':clock.bot;
  $('clockPlayerStats').textContent=clock.pHits+'/'+clock.pDarts+' · '+(clock.pDarts?Math.round(100*clock.pHits/clock.pDarts):0)+'%';
  $('clockBotStats').textContent=clock.bHits+'/'+clock.bDarts+' · '+(clock.bDarts?Math.round(100*clock.bHits/clock.bDarts):0)+'%';
  $('clockChips').textContent=clock.turn.join(' · ')||'Gooi op '+Math.min(clock.player,20);
  markBoard(clockSvg,clock.turn);renderMinis('clockBoards',clock.botTurn);
  $('clockResult').textContent=clock.done?(clock.player>20?'Gewonnen!':'Dartbot wint.'):'Jouw beurt · '+(3-clock.turn.length)+' pijlen over';
  $('clockHit').disabled=clock.done;$('clockMiss').disabled=clock.done;$('clockUndo').disabled=!clockUndo.length;
}
$('clockStart').addEventListener('click',()=>{
  clock={player:1,bot:1,pHits:0,bHits:0,pDarts:0,bDarts:0,turn:[],botTurn:[],done:false,level:Number($('clockLevel').value),id:newId()};clockUndo=[];renderClock();
});
function clockThrow(hit){
  if(!clock||clock.done)return;
  clockUndo.push(JSON.parse(JSON.stringify(clock)));
  clock.turn.push(hit);clock.pDarts++;lab.heat.push(hit);lab.heat=lab.heat.slice(-20000);saveLab();
  if(Number(hit.slice(1))===clock.player&&/^[SDT]/.test(hit)){clock.player++;clock.pHits++;}
  if(clock.player>20)clock.done=true;
  else if(clock.turn.length===3){
    clock.botTurn=[];
    for(let i=0;i<3&&clock.bot<=20;i++){
      const target='S'+clock.bot;
      const h=simulateHit(target,(5+5*clock.level)/100);
      clock.botTurn.push(h);clock.bDarts++;
      if(h===target){clock.bot++;clock.bHits++;}
    }
    rememberBot(clock.botTurn);clock.turn=[];
    if(clock.bot>20)clock.done=true;
  }
  if(clock.done){lab.drills.unshift({id:clock.id,date:new Date().toLocaleDateString('nl-NL'),kind:'Clock vs bot L'+clock.level,result:(clock.player>20?'Winst':'Verlies')+' · '+clock.pDarts+' darts'});saveLab();}
  renderClock();
}
$('clockMiss').addEventListener('click',()=>clockThrow('Mis'));
$('clockHit').addEventListener('click',()=>{if(clock)clockThrow('S'+clock.player);});
$('clockUndo').addEventListener('click',()=>{
  if(!clockUndo.length)return;
  if(clock.done)lab.drills=lab.drills.filter(x=>x.id!==clock.id);
  const old=clockUndo.pop(),removed=clock.bDarts-old.bDarts;
  if(removed>0)v2.botHeat.splice(-removed);
  lab.heat.pop();saveLab();saveV2();clock=old;renderClock();
});
const ranks=['Amateur','Pub Player','Club Player','County Player','Professional','World Champion'];
const rankLevels=[30,40,50,60,75,90];
function renderCareer(){
  const k=v2.career,rank=Math.min(5,Math.floor(k.wins/3));
  $('careerRank').textContent=ranks[rank]+' · '+k.wins+' wins';
  $('careerProgress').textContent=rank<5?'Nog '+(3*(rank+1)-k.wins)+' winstlegs tot volgende rank.':'Hoogste rank bereikt.';
  $('worldProgress').textContent='WK: '+Math.min(5,k.world||0)+'/5 gewonnen rondes';
  $('trophies').textContent=k.trophies.length?k.trophies.join(' · '):'Nog geen trofeeën.';
  const select=$('ghostSelect');select.replaceChildren();
  v2.ghosts.forEach(g=>select.add(new Option(g.date+' · '+g.darts+' darts · '+g.avg+' avg',g.id)));
  $('ghostStart').disabled=!v2.ghosts.length;
  const l=v2.career.league||{played:0,wins:0},s=v2.career.survival||{run:0,best:0};
  $('leagueProgress').textContent=l.played+'/7 matches · '+(l.wins*2)+' punten';
  $('survivalProgress').textContent=s.run+' op rij · record '+s.best;
}
function beginSpecial(kind,level,ghost=null){
  selectMode('501');careerRun=kind;ghostRun=ghost;
  $('level').value='custom';$('customBot').value=level;legWins=0;legLosses=0;start();
}
$('careerStart').addEventListener('click',()=>beginSpecial('career',rankLevels[Math.min(5,Math.floor(v2.career.wins/3))]));
$('worldStart').addEventListener('click',()=>{if(v2.career.world>=5){v2.career.world=0;saveV2();}beginSpecial('world',[40,50,60,75,90][v2.career.world]||40);});
$('ghostStart').addEventListener('click',()=>{const g=v2.ghosts.find(x=>x.id===$('ghostSelect').value);if(g)beginSpecial('ghost',45,g);});
function recordFinished(win){
  const before=JSON.parse(JSON.stringify(v2.career));
  if(careerRun==='career'){if(win)v2.career.wins++;else v2.career.losses++;}
  if(careerRun==='league'){const l=v2.career.league||(v2.career.league={played:0,wins:0});l.played++;if(win)l.wins++;if(l.played===7&&l.wins>=5)v2.career.trophies.push('Premier League winnaar');}
  if(careerRun==='survival'){const s=v2.career.survival||(v2.career.survival={run:0,best:0});s.run=win?s.run+1:0;s.best=Math.max(s.best,s.run);}
  const previous=history.slice(1).filter(x=>x.mode===mode),current=history[0];
  if(current&&win&&previous.length&&current.darts&&3*current.points/current.darts>Math.max(...previous.map(x=>x.darts?3*x.points/x.darts:0)))$('message').textContent+=' · Nieuw persoonlijk record!';
  if(careerRun==='world'){
    if(win){v2.career.world++;if(v2.career.world===5)v2.career.trophies.push('WK kampioen');}
    else v2.career.world=0;
  }
  const rank=Math.min(5,Math.floor(v2.career.wins/3));if(rank>0&&!v2.career.trophies.includes(ranks[rank]))v2.career.trophies.push(ranks[rank]);
  if(win&&['501','solo'].includes(mode)&&state.visits.length&&!ghostRun){
    v2.ghosts.unshift({id:state.id,visits:state.visits,date:new Date().toLocaleDateString('nl-NL'),darts:state.darts,avg:(3*state.points/state.darts).toFixed(1)});v2.ghosts=v2.ghosts.slice(0,20);
  }
  v2.records.unshift({id:state.id,before,visits:state.visits||[]});v2.records=v2.records.slice(0,250);
  if(state.playerHits.length)v2.lastHits=state.playerHits.slice(-1000);
  saveV2();
}
function undoFinished(id){
  const record=v2.records.find(x=>x.id===id);
  if(record){v2.career=record.before;v2.records=v2.records.filter(x=>x.id!==id);}
  v2.ghosts=v2.ghosts.filter(x=>x.id!==id);saveV2();
}
let iqTarget=0;
function newIQ(){
  iqTarget=pickRandom(iqTarget);$('iqQuestion').textContent='Hoe finish je '+iqTarget+' in maximaal drie darts?';
  $('iqAnswer').value='';$('iqFeedback').textContent='';
}
$('iqCheck').addEventListener('click',()=>{
  if(!iqTarget)return;
  const hits=$('iqAnswer').value.trim().toUpperCase().split(/[ ,+]+/).map(x=>x==='BULL'?'Bull':normalizeHit(x));
  const correct=hits.length<=3&&hits.every(h=>allHitNames.includes(h))&&isDoubleHit(hits.at(-1))&&hits.reduce((s,h)=>s+hitValue(h),0)===iqTarget;
  const route=checkoutRoute(iqTarget,3),total=hits.filter(h=>allHitNames.includes(h)).reduce((s,h)=>s+hitValue(h),0);
  const reason=hits.length>3?'Je hebt maximaal drie pijlen.':hits.some(h=>!allHitNames.includes(h))?'Onbekend vak. Gebruik bijvoorbeeld S20, T19 of D16.':!isDoubleHit(hits.at(-1))?'Eindig op een dubbel of de rode bull.':'Je route telt op tot '+total+' in plaats van '+iqTarget+'.';
  $('iqFeedback').textContent=correct?'Juist! Volgende finish:':reason+' Probeer '+route.join(' → ')+'. Zo laat je '+hitValue(normalizeHit(route.at(-1)))+' over voor '+route.at(-1)+'.';
  if(correct){lab.drills.unshift({date:new Date().toLocaleDateString('nl-NL'),kind:'Checkout IQ',result:String(iqTarget)});saveLab();iqTarget=pickRandom(iqTarget);$('iqQuestion').textContent='Volgende finish: '+iqTarget;$('iqAnswer').value='';}
});
function renderLiveGraph(){
  const box=$('liveGraph');box.replaceChildren();if(!state?.visits?.length){box.textContent='Nog geen beurten.';return;}
  let points=0,darts=0;for(const [i,v] of state.visits.entries()){
    points+=v.score;darts+=v.n;const row=document.createElement('div');row.className='visitBar';
    const bar=document.createElement('span');bar.style.width=Math.min(100,(3*points/darts)/180*100)+'%';
    const label=document.createElement('b');label.textContent=(i+1)+' · '+(3*points/darts).toFixed(1);row.append(bar,label);box.append(row);
  }
}
$('liveGraphPanel').addEventListener('toggle',renderLiveGraph);
$('stageToggle').addEventListener('click',()=>{$('gamePanel').classList.toggle('stageView');$('stageToggle').textContent=$('gamePanel').classList.contains('stageView')?'Normale weergave':'Stage mode';});
$('walkPlay').addEventListener('click',()=>announce(['Welcome to the oche!']));
function renderAdvancedStats(visible){
  const avg=visible.filter(x=>x.darts>0).map(x=>3*x.points/x.darts),mean=avg.length?avg.reduce((s,x)=>s+x,0)/avg.length:0;
  const deviation=avg.length?Math.sqrt(avg.reduce((s,x)=>s+(x-mean)**2,0)/avg.length):0;
  let streak=0;for(const x of visible){if(!x.win)break;streak++;}
  const box=$('advancedStats');box.replaceChildren();
  [['Winstreeks',streak],['Spreiding avg',avg.length?deviation.toFixed(1):'—'],['Road to 60',Math.min(100,Math.round(mean/60*100))+'%']].forEach(([key,value])=>{const el=document.createElement('div'),b=document.createElement('b');el.textContent=key;b.textContent=value;el.append(b);box.append(el);});
  const ids=new Set(visible.map(x=>x.id)),visits=v2.records.filter(r=>ids.has(r.id)).flatMap(r=>r.visits);
  const counts=[60,100,140,180].map((n,i)=>visits.filter(x=>x.score>=n&&(i===3||x.score<[100,140,180][i])).length);
  renderMonthly();renderAnalytics22();
  $('scoreDistribution').textContent='Scoreverdeling (nieuwe beurten): '+['60–99','100–139','140–179','180'].map((n,i)=>n+': '+counts[i]).join(' · ');
}
$('matchCard').addEventListener('click',()=>{
  if(!matchRows62(history).length){$('exportStatus').textContent='Speel eerst een wedstrijdleg.';return;}
  const x=matchRows62(history)[0],canvas=document.createElement('canvas');canvas.width=1080;canvas.height=720;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#11151a';ctx.fillRect(0,0,1080,720);ctx.fillStyle='#f3d54b';ctx.fillRect(0,0,18,720);
  ctx.font='bold 34px sans-serif';ctx.fillText('DARTVIBESNL / MATCH CARD',64,92);
  ctx.fillStyle='#ffffff';ctx.font='bold 100px sans-serif';ctx.fillText((3*x.points/x.darts).toFixed(2),64,250);ctx.font='30px sans-serif';ctx.fillText('3-DART AVERAGE',70,300);
  ctx.font='bold 48px sans-serif';ctx.fillText(x.maxes+' × 180',64,420);ctx.fillText('Finish '+x.finish,64,495);
  ctx.font='28px sans-serif';ctx.fillText((modes[x.mode]||x.mode)+' · '+x.darts+' darts · '+x.date,64,625);
  const a=document.createElement('a');a.download='dartvibes-match.png';a.href=canvas.toDataURL('image/png');a.click();
});

const groups21=['Wedstrijden','Checkouts','Dubbels','Scoring','Tactisch','Jouw dartscarrière','Tools','Arcade'];
const library21=[
 ['501','501 vs Dartbot',0,'Bouw 501 af tot nul; eindig op een dubbel of bull.','base'],
 ['301','301 vs Dartbot',0,'Bouw 301 af tot nul; dubbel uit.','base'],
 ['solo','501 Solo',0,'501 alleen; dubbel uit.','base'],
 ['pvp','Speler vs Speler / koppels',0,'Lokaal 301/501, legs en sets. Optionele partners wisselen per beurt.','base'],
 ['doublein','201 Double In',0,'Begin met een dubbel en finish met een dubbel. Pijlen voor de openingsdubbel tellen niet.','extra'],
 ['masterout','301 Master Out',0,'301 afbouwen, eindig met dubbel, triple of bull.','extra'],
 ['handicap','Handicap Mode',0,'Kies verschillende startscores voor een eerlijke wedstrijd; dubbel uit.','extra'],
 ['121','121 Challenge',1,'Kies je dartlimiet, stappen en safehouse.','base'],
 ['170','Big Fish 170',1,'Finish 170 binnen 9 darts.','base'],
 ['random','Random Checkout',1,'Wisselende haalbare finishes; kies bereik en aantal darts.','base'],
 ['ladder','Checkout Ladder',1,'Vanaf 41: finish binnen 3 darts, daarna volgende haalbare finish.','drill'],
 ['daily','Daily Challenge',1,'Vijf pogingen op de dagelijkse finish.','drill'],
 ['pressure','Pressure Training',1,'Tien pogingen van drie darts; succes +10, gemist −5.','drill'],
 ['fish','170 Race',1,'Finish 170 vijf keer in zo weinig mogelijk pogingen.','drill'],
 ['custom','Custom Checkout',1,'Kies zelf finish en aantal pogingen.','drill'],
 ['iq','Checkout IQ',1,'Voer geldige checkoutroutes in.','drill'],
 ['setup','Setup Trainer',1,'Laat je favoriete dubbel over in twee pijlen of minder; tien rondes.','extra'],
 ['bob',"Bob’s 27",2,'Start 27; drie darts per dubbel, treffers leveren dubbelwaarde op, alle drie missen kost dubbelwaarde.','drill'],
 ['trouble','Double Trouble',2,'Vijf zwakke dubbels, drie darts per dubbel.','extra'],
 ['clock','Around the Clock',2,'Raak 1–20 in volgorde, tel darts.','drill'],
 ['clockbot','Around the Clock vs Dartbot',2,'Race 1–20 tegen de bot, levels 1–15 met 10–80% kans per pijl.','clock'],
 ['score','Scoring Training',3,'Tien beurten van drie darts; zo hoog mogelijk scoren.','base'],
 ['99','99 Darts',3,'33 beurten op 20; voer je score in.','drill'],
 ['hundred','100 Darts at 20',3,'100 pijlen op 20; singles, dubbels, triples en missers tellen.','extra'],
 ['jdc','JDC Challenge',3,'57 darts: Shanghai 10–15, één pijl op D1–D20 en bull, Shanghai 15–20. Shanghai +100, dubbel +50, bull +100.','extra'],
 ['halfeit','Halve-It',3,'Start 40. Drie pijlen per doel: 20,19,dubbel,18,17,triple,16,15,bull. Geen treffer: halve score.','extra'],
 ['shanghai','Shanghai',4,'Nummers 1–7. Alleen het doelnummer telt. Single, dubbel én triple in één beurt wint direct. Anders hoogste score.','extra'],
 ['cricket','Cricket',4,'Sluit 15–20 en bull met drie marks. S/D/T = 1/2/3, bull 1/2. Extra marks scoren zolang de ander niet gesloten heeft. Sluit alles én sta niet achter.','extra'],
 ['tactics','Tactics',4,'Cricket met 10–20 en bull. Sluit alles en sta niet achter.','extra'],
 ['killer','Killer',4,'2–8 lokale spelers: unieke nummers, drie levens. Raak je eigen dubbel om Killer te worden, dan kost een dubbel op een ander nummer een leven. Laatste speler wint.','extra'],
 ['career','Road to Glory',5,'Bouw je eigen carrière op: Q-School, wereldranking en toernooien.','career'],
 ['world','World Championship',5,'Win vijf steeds moeilijkere 501-rondes.','career'],
 ['league','Premier League',5,'Zeven 501-matches, twee punten per winst. Vijf wins of meer: trofee.','career'],
 ['survival','Knockout Survival',5,'Steeds sterkere bots; bij verlies eindigt je reeks.','career'],
 ['ghost','Ghost Mode',5,'Speel tegen een eerder geregistreerde 501-leg.','career'],
 ['tournament','Toernooi',5,'Maak een knock-out of round-robin met lokale spelers.','tool'],
 ['calc','Checkout Calculator',6,'Bereken geldige finishes met jouw favoriete dubbel.','tool'],
 ['replay','Herhaling & Wedstrijdverslag',6,'Bekijk nieuw opgeslagen legs en beurtanalyse.','tool'],
 ['heat','Handmatig trefferslogboek',6,'Handmatig geregistreerde vakken, geen camera-posities.','tool'],
 ['goal','Trainingsplanner',6,'Bewaar je trainingsdoel en plan.','tool']
];
const entry21=id=>library21.find(g=>g[0]===id)||newLibrary22.find(g=>g[0]===id);
let librarySection52='all';
let prefs={first:'D20',second:'D16',accent:'#f6d54d',favorite:'solo',opponents:[],botName:'Dartbot',botStyle:'balanced'},libraryGroup=-1,restoringGame=false,activeExtra='cricket';
let ext={results:[],double:{},game:null},extraUndo=[],replayIndex=0;
function preferredDoubles(){return [prefs.first,prefs.second].filter(Boolean);}
function doublePriority(name){if(readLocal('dartvibesnl-checkout-style','safe')==='bull'&&name==='Bull')return -1;const i=preferredDoubles().indexOf(name);return i<0?2:i;}
function loadPreferences(){
  const p=readLocal(storageKey()+'-prefs21',null);if(p&&typeof p==='object')prefs={...prefs,...p};
  for(const id of ['favDouble','secondDouble'])$(id).replaceChildren(new Option('Geen voorkeur',''),...Array.from({length:20},(_,i)=>new Option('D'+(i+1),'D'+(i+1))),new Option('Bull','Bull'));
  $('favDouble').value=prefs.first;$('secondDouble').value=prefs.second;$('accentColor').value=prefs.accent;
  $('favoriteGame').replaceChildren(...visibleLibrary22().filter(g=>g[4]!=='tool').map(g=>new Option(g[1],g[0])));
  $('favoriteGame').value=prefs.favorite;$('opponentProfiles').value=(prefs.opponents||[]).join('\n');
  $('botName').value=prefs.botName;$('botStyle').value=prefs.botStyle;applyPreferences();
}
function applyPreferences(){
  document.documentElement.style.setProperty('--yellow',/^#[0-9a-f]{6}$/i.test(prefs.accent)?prefs.accent:'#f6d54d');
  $('opponentPicker').replaceChildren(new Option('Kies bijnaam',''),...(prefs.opponents||[]).map(n=>new Option(n,n)));routeCache.clear();
}
function savePreferences(){writeLocal(storageKey()+'-prefs21',prefs);applyPreferences();}
$('savePreferences').addEventListener('click',()=>{
  prefs.first=$('favDouble').value;prefs.second=$('secondDouble').value;prefs.accent=$('accentColor').value;prefs.favorite=$('favoriteGame').value;
  prefs.opponents=[...new Set($('opponentProfiles').value.split(/\r?\n/).map(x=>x.trim().slice(0,24)).filter(Boolean))].slice(0,20);
  savePreferences();$('prefStatus').textContent='Voorkeuren lokaal opgeslagen.';
});
for(const id of ['botName','botStyle'])$(id).addEventListener('change',()=>{prefs.botName=$('botName').value.trim().slice(0,24)||'Dartbot';prefs.botStyle=$('botStyle').value;savePreferences();if(state)render();});
$('opponentPicker').addEventListener('change',()=>{if(!$('opponentPicker').value)return;$('pvpName2').value=$('opponentPicker').value;if(mode==='pvp'&&state.turns===0)start();});
function renderLibrary(){
  const tabs=$('libraryTabs'),root=$('gameLibrary'),q=$('librarySearch').value.trim().toLowerCase();
  tabs.replaceChildren();root.replaceChildren();
  const all=visibleLibrary22().filter(g=>librarySection52==='practice'?[1,2,3,4,7].includes(g[2]):librarySection52==='play'?g[2]===0:true),categoryMode=libraryGroup===-1&&!q&&!onlyFavorites22;
  $('modes').classList.toggle('categoryOverview26',categoryMode);
  $('modes').classList.toggle('categoryList26',!categoryMode);
  const namesEn=['Matches','Checkouts','Doubles','Scoring','Tactical','Your darts career','Tools','Arcade'];
  const nameAt=i=>isEn23()?namesEn[i]:groups21[i];
  const icons=['501','170','D20','180','///','🏆','⚙','★'];
  function choose(i){libraryGroup=i;onlyFavorites22=false;$('favoriteQuick').textContent=tr23('Favorieten','Favorites');$('librarySearch').value='';renderLibrary();window.scrollTo({top:0,behavior:'instant'});}
  if(categoryMode){
    if(librarySection52==='all'&&renderTiles30(root,choose))return;
    const grid=document.createElement('div');grid.className='categoryGrid26';
    groups21.forEach((group,i)=>{
      const entries=all.filter(g=>g[2]===i);if(!entries.length)return;
      const b=document.createElement('button'),icon=document.createElement('span'),content=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small'),arrow=document.createElement('span');
      b.type='button';b.className='categoryCard26';icon.className='categoryIcon26';icon.textContent=icons[i];content.className='categoryContent26';title.textContent=nameAt(i);meta.textContent=entries.length+' '+tr23('games','games');arrow.className='categoryArrow26';arrow.textContent='›';content.append(title,meta);b.append(icon,content,arrow);b.onclick=()=>choose(i);grid.append(b);
    });root.append(grid);return;
  }
  const back=document.createElement('button');back.type='button';back.className='categoryBack26';back.textContent=tr23('‹ Categorieën','‹ Categories');back.onclick=()=>choose(-1);tabs.append(back);
  const heading=document.createElement('h2');heading.className='categoryTitle26';heading.textContent=q?tr23('Zoekresultaten','Search results'):onlyFavorites22?tr23('Favorieten','Favorites'):nameAt(libraryGroup);
  root.append(heading);let shown=0;
  groups21.forEach((group,i)=>{
    if(!q&&libraryGroup!==-1&&libraryGroup!==i)return;
    const entries=all.filter(g=>g[2]===i&&(g[1]+' '+g[3]).toLowerCase().includes(q)&&(!onlyFavorites22||coach22.favorites.includes(g[0])));
    if(!entries.length)return;shown+=entries.length;
    const section=document.createElement('section'),grid=document.createElement('div');section.className='libraryGroup';grid.className='libraryGrid';
    if(libraryGroup===-1){const title=document.createElement('h3');title.textContent=nameAt(i)+' · '+entries.length;section.append(title);}
    entries.forEach(g=>{
      const card=document.createElement('article'),button=document.createElement('button'),rules=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');
      card.className='libraryCard';button.type='button';button.textContent=g[1]+'  ›';button.onclick=()=>openLibrary(g[0]);summary.textContent=tr23('Spelregels','Rules');p.textContent=g[3];rules.append(summary,p);
      const star=document.createElement('button');star.type='button';star.className='favoriteStar';star.textContent=coach22.favorites.includes(g[0])?'★':'☆';star.setAttribute('aria-label',tr23('Favoriet ','Favorite ')+g[1]);
      star.onclick=()=>{coach22.favorites=coach22.favorites.includes(g[0])?coach22.favorites.filter(x=>x!==g[0]):[...coach22.favorites,g[0]];saveCoach22();renderLibrary();};
      card.append(button,star,rules);grid.append(card);
    });section.append(grid);root.append(section);
  });
  if(!shown){const p=document.createElement('p');p.textContent=tr23('Geen games gevonden.','No games found.');root.append(p);}
}
$('librarySearch').addEventListener('input',()=>renderLibrary());
function showLabCard(card){navigate('lab');$('toolLibrary').hidden=true;$('labGrid').hidden=false;for(const child of $('labGrid').children)child.hidden=child!==card;$('labPageTitle').textContent=card=== $('unifiedPanel')?'Wedstrijd':card.querySelector('h2')?.textContent||'Training';$('lab').classList.add('singlePanel');window.scrollTo({top:0,behavior:'instant'});}
function openLibrary(id){
  if(clubGames.some(row=>row[0]===id)){playClubGame(id,context86());return;}
  if(id==='career'||id==='world'||id==='league'){career50.open(id==='career'?'dashboard':'calendar');return;}
  if(id==='random'&&!soloRedirect31){openRandomChoice31();return;}
  if(openUnified22(id))return;
  if(id==='coach'||id==='goal'||id==='data'){showLabCard($(id==='data'?'dataPanel':'coachPanel'));return;}
  const g=entry21(id);if(!g)return;
  if(g[4]==='base'){careerRun=null;ghostRun=null;selectMode(id);$('gameRuleText').textContent=g[3];return;}
  if(g[4]==='extra'){activeExtra=id;showLabCard($('extraGamePanel'));configureExtra();return;}
  if(g[4]==='drill'){$('drillKind').closest('section').querySelector('h2').textContent=variantName63(id);$('drillKind').value=id;$('drillKind').dispatchEvent(new Event('change'));if(drill&&drill.kind!==id){drill=null;drillUndo=[];}
  const saved=readLocal(storageKey()+'-drill86-'+id,null);
  if(!drill&&saved?.drill?.kind===id){drill=saved.drill;drillUndo=saved.undo||[];}showLabCard($('drillKind').closest('section'));renderLab();return;}
  if(g[4]==='clock'){showLabCard($('clockStart').closest('section'));return;}
  if(g[4]==='career'){showLabCard($('careerStart').closest('section'));$({career:'careerStart',world:'worldStart',league:'leagueStart',survival:'survivalStart',ghost:'ghostStart'}[id]).focus();return;}
  const el=$({calc:'calculatorPanel',replay:'replayPanel',tournament:'tournamentStart',heat:'heatBoard',goal:'goalForm'}[id]);showLabCard(el.tagName==='SECTION'?el:el.closest('section'));
}
$('quickFavorite').onclick=()=>openLibrary(prefs.favorite||'solo');
$('labNav').addEventListener('click',showToolLibrary23);
$('calcRun').onclick=()=>{const count=Number($('calcDarts').value),rest=Number($('calcScore').value),route=checkoutRoute(rest,count);$('calcResult').textContent=route?route.join(' · '):'Geen geldige finish in '+count+' darts.';personalRouteUI15(rest,count,route);};
function render21Game(){
  $('gameRuleText').textContent=entry21(careerRun||mode)?.[3]||entry21(mode)?.[3]||'';
  $('botIdentity').hidden=!isMatch();if(isMatch())$('otherLabel').textContent=prefs.botName+' / RESTEREND';
  if(!restoringGame&&state&&(state.turns>0||!$('gamePanel').hidden))writeLocal(storageKey()+'-resume21',state.done?null:{mode,state,legWins,legLosses,challengeTarget,challengeFloor,safehouseMode,fixedFloor,randomTarget,randomAttempts,randomWins,careerRun,ghostRun,level:$('level').value,customBot:$('customBot').value,randomRange:$('randomRange').value,randomDarts:$('randomDarts').value,challengeStart:$('challengeStart23').value,challengeDarts:$('challengeDarts23').value,challengeOutcome,randomOutcome,opts95});
}
function updateResume(){const s=readLocal(storageKey()+'-resume21',null);$('resumeGame').hidden=!(coach22.match&&!coach22.match.done)&&!(s&&s.state&&!s.state.done&&modes[s.mode]);}
$('resumeGame').onclick=()=>{
  if(coach22.match&&!coach22.match.done){resumeMatch31(coach22.match);return;}
  const r=readLocal(storageKey()+'-resume21',null);if(!r?.state||!modes[r.mode]||r.state.done)return;
  mode=r.mode;state=r.state;state.visits=state.visits||[];state.botHits=state.botHits||[];state.playerHits=state.playerHits||[];
  snapshots=[];roundUndo=null;legWins=r.legWins||0;legLosses=r.legLosses||0;
  opts95=r.opts95;
  if(r.mode==='121'&&opts95?.opponent)$('raceLevel86').value=opts95.opponent;
  challengeTarget=r.challengeTarget||121;challengeFloor=r.challengeFloor||2;safehouseMode=r.safehouseMode||'off';fixedFloor=r.fixedFloor||121;
  randomTarget=r.randomTarget||0;randomAttempts=r.randomAttempts||0;randomWins=r.randomWins||0;careerRun=r.careerRun||null;ghostRun=r.ghostRun||null;
  $('level').value=r.level||'45';$('customBot').value=r.customBot||55;$('randomRange').value=r.randomRange||'medium';$('randomDarts').value=r.randomDarts||'3';$('challengeStart23').value=r.challengeStart||121;$('challengeDarts23').value=r.challengeDarts||'9';challengeOutcome=r.challengeOutcome||'';randomOutcome=r.randomOutcome||'';
  $('message').textContent='Wedstrijd hervat. Undo is alleen beschikbaar voor nieuwe beurten.';pendingBoardHits=[];render();navigate('training');
};
$('leagueStart').onclick=()=>{let l=v2.career.league||(v2.career.league={played:0,wins:0});if(l.played>=7){v2.career.league={played:0,wins:0};l=v2.career.league;saveV2();}beginSpecial('league',[35,40,45,50,55,60,65][l.played]||45);};
$('survivalStart').onclick=()=>beginSpecial('survival',Math.min(105,30+5*(v2.career.survival?.run||0)));
function loadExtra(){const d=readLocal(storageKey()+'-extra21',null);if(d&&Array.isArray(d.results))ext={...ext,...d};for(let n=1;n<=15;n++)$('extraLevel').add(new Option('Level '+n+' · '+(5+5*n)+'% doelkans',String(n)));$('extraLevel').value='5';configureExtra();}
function saveExtra(){writeLocal(storageKey()+'-extra21',ext);}
const soloGames=['jdc','hundred','halfeit','trouble','setup'],xGames=['doublein','masterout','handicap'],cricketGames=['cricket','tactics'];
const extraSvg=makeBoard(extraThrow);$('extraBoard').append(extraSvg);
function configureExtra(){
  const g=entry21(activeExtra);$('extraTitle').textContent=g[1];$('extraRules').textContent=g[3];
  $('extraOpponentLabel').hidden=soloGames.includes(activeExtra)||activeExtra==='killer';$('extraNamesLabel').hidden=soloGames.includes(activeExtra)&&activeExtra!=='halfeit';
  const group=['killer','halfeit','shanghai'].includes(activeExtra);
  $('extraNames').maxLength=group?200:120;
  $('extraNamesLabel').firstChild.textContent=group?'Maximaal 8 spelers, één per regel'+(activeExtra==='halfeit'?' · leeg voor solo':''):'Spelers (bijnamen, één per regel)';

  $('handicapSettings').hidden=activeExtra!=='handicap';$('extraLevelLabel').hidden=soloGames.includes(activeExtra)||activeExtra==='killer'||$('extraOpponent').value==='local';renderExtra();
}
$('extraOpponent').onchange=configureExtra;
$('extraStart').onclick=()=>{
  const kind=activeExtra,solo=soloGames.includes(kind),killer=kind==='killer',bot=!solo&&!killer&&$('extraOpponent').value==='bot';
  let names=$('extraNames').value.split(/\r?\n/).map(x=>x.trim().slice(0,24)).filter(Boolean);
  if(kind==='halfeit')names=names.length?names.slice(0,8):[nickname()||'Jij'];
  else if(killer||kind==='shanghai'&&!bot)names=names.length>=2?names.slice(0,8):[names[0]||'Speler 1','Speler 2'];
  else names=solo?[nickname()||'Jij']:[names[0]||nickname()||'Jij',bot?prefs.botName:names[1]||'Vriend'];
  const targets=cricketGames.includes(kind)?[...Array.from({length:kind==='cricket'?6:11},(_,i)=>20-i),'Bull']:[];
  const weak=Array.from({length:20},(_,i)=>'D'+(i+1)).sort((a,b)=>{const x=ext.double[a],y=ext.double[b];return (x?.attempts?x.hits/x.attempts:0)-(y?.attempts?y.hits/y.attempts:0);}).slice(0,5);
  const score=id=>Math.max(101,Math.min(701,Math.round(Number($(id).value)||501)));
  const players=names.map((name,i)=>({name,score:kind==='halfeit'?40:kind==='handicap'?score(i?'handicapOther':'handicapOwn'):kind==='doublein'?201:kind==='masterout'?301:0,darts:0,hits:0,marks:{},opened:kind!=='doublein',lives:3,killer:false,num:20-(i*3)%20,turn:[],roundScore:0,turnStart:0,openedStart:kind!=='doublein'}));
  ext.game={id:newId(),kind,bot,level:Number($('extraLevel').value),players,active:0,round:0,targets,weak,done:false,winner:null,botTurn:[],last:[],status:'',setupDouble:prefs.first||'D20',setupLeft:setupTarget28(prefs.first||'D20',0),setupHits:0,setupDarts:0};extraUndo=[];saveExtra();renderExtra();
};
function face(hit){return hit==='Bull'||hit==='25'?'Bull':hit==='Mis'?null:Number(hit.slice(1));}
function rings(hit){return hit==='Bull'?2:hit==='25'?1:hit==='Mis'?0:hit[0]==='T'?3:hit[0]==='D'?2:1;}
function jdcTarget(darts){return darts<18?{type:'number',n:10+Math.floor(darts/3)}:darts<39?{type:'double',n:darts===38?'Bull':'D'+(darts-17)}:{type:'number',n:15+Math.floor((darts-39)/3)};}
function extraTarget(g,p){
  if(g.kind==='jdc')return jdcTarget(p.darts).n;
  if(g.kind==='hundred')return '20';
  if(g.kind==='halfeit')return [20,19,'Dubbel',18,17,'Triple',16,15,'Bull'][g.round]||'—';
  if(g.kind==='trouble')return g.weak[Math.floor(p.darts/3)]||'—';
  if(g.kind==='setup')return 'Laat '+(g.setupDouble||prefs.first||'D20')+' over · rest '+g.setupLeft;
  if(g.kind==='killer')return p.killer?'Raak een dubbel van de tegenstander':'Raak je eigen D'+p.num;
  if(cricketGames.includes(g.kind))return 'Sluit alle doelen';
  if(g.kind==='shanghai')return g.round+1;
  return p.opened?'Rest '+p.score:'Open met een dubbel';
}
function endExtra(g,winner){
  g.done=true;g.winner=winner;g.status=winner===null?'Training afgerond!':g.players[winner].name+' wint!';
  ext.results.unshift({id:g.id,kind:g.kind,date:new Date().toLocaleDateString('nl-NL'),summary:g.players.map(p=>p.name+': '+(g.kind==='killer'?p.lives+' levens':p.score+' punten')+' · '+p.darts+' darts').join(' / '),winner:winner===null?null:g.players[winner].name});ext.results=ext.results.slice(0,150);
}
function rank83(g){
  const best=Math.max(...g.players.map(p=>p.score)),leaders=g.players.filter(p=>p.score===best);
  endExtra(g,leaders.length===1&&g.players.length>1?g.players.indexOf(leaders[0]):null);
  if(leaders.length>1)g.status='Gelijkspel · '+leaders.map(p=>p.name).join(' / ');
}
function advanceExtra(g){
  const p=g.players[g.active];p.turn=[];p.roundScore=0;
  if(g.players.length===1){g.round++;return;}
  if(g.kind==='killer'){do{g.active=(g.active+1)%g.players.length;}while(g.players[g.active].lives<=0);return;}
  g.active=(g.active+1)%g.players.length;if(g.active===0)g.round++;
}
function recordDouble(target,hit){const v=ext.double[target]||(ext.double[target]={attempts:0,hits:0});v.attempts++;if(target===hit)v.hits++;}
function setupTarget28(double,round){
  const value=hitValue(double),seed=round===0?81:61+((round*13+17)%60);
  for(let offset=0;offset<60;offset++){
    const score=61+((seed-61+offset)%60);
    if(score>value&&possible[2].has(score-value))return score;
  }
  return value+20;
}
function applyExtraHit(g,hit){
  if(g.done)return;
  const p=g.players[g.active],n=face(hit),r=rings(hit),value=hitValue(hit),k=g.kind,before=p.darts;
  if(!p.turn.length){p.turnStart=p.score;p.openedStart=p.opened;}
  p.darts++;p.turn.push(hit);g.last=p.turn.slice();g.status='';
  if(k==='hundred')(p.all86??=[]).push(hit);
  if(k==='jdc'){
    const t=jdcTarget(before);
    if(t.type==='double'){if(g.active===0)recordDouble(t.n,hit);if(hit===t.n)p.score+=hit==='Bull'?100:50;p.turn=[];}
    else{if(n===t.n)p.score+=value;if(p.turn.length===3){if(['S','D','T'].every(b=>p.turn.includes(b+t.n)))p.score+=100;p.turn=[];}}
    if([18,39,57].includes(p.darts))(g.sections86??=[]).push(p.score);
    if(p.darts>=57)endExtra(g,null);
  }else if(k==='hundred'){
    if(n===20){p.score+=value;p.hits++;p.marks[hit]=(p.marks[hit]||0)+1;}if(p.turn.length===3)p.turn=[];if(p.darts>=100)endExtra(g,null);
  }else if(k==='trouble'){
    const target=g.weak[Math.floor(before/3)];if(g.active===0)recordDouble(target,hit);if(hit===target){p.hits++;p.score++;}if(p.turn.length===3)p.turn=[];if(p.darts>=15)endExtra(g,null);
    else if(!p.turn.length){
      const played=g.weak.slice(0,p.darts/3);
      const rate=d=>{const x=ext.double[d];return x?.attempts?x.hits/x.attempts:0;};
      g.weak=played.concat(boardOrder.map(n=>'D'+n).filter(d=>!played.includes(d)).sort((a,b)=>rate(a)-rate(b))).slice(0,5);
    }
  }else if(k==='setup'){
    const wanted=hitValue(g.setupDouble||prefs.first||'D20');g.setupLeft-=value;g.setupDarts++;
    if(g.setupLeft<=wanted||g.setupDarts===2){if(g.setupLeft===wanted){p.score++;g.setupHits++;}g.round++;g.setupDarts=0;p.turn=[];if(g.round>=10)endExtra(g,null);else g.setupLeft=setupTarget28(g.setupDouble||prefs.first||'D20',g.round);}
  }else if(k==='halfeit'){
    const target=[20,19,'D',18,17,'T',16,15,'Bull'][g.round],valid=typeof target==='number'?n===target:target==='Bull'?n==='Bull':hit.startsWith(target);
    if(valid)p.roundScore+=value;if(p.turn.length===3){p.score=p.roundScore?p.score+p.roundScore:Math.floor(p.score/2);advanceExtra(g);if(g.round>=9)rank83(g);}
  }else if(k==='shanghai'){
    const target=g.round+1;if(n===target)p.score+=value;if(['S','D','T'].every(b=>p.turn.includes(b+target)))endExtra(g,g.active);
    else if(p.turn.length===3){advanceExtra(g);if(g.round>=7)rank83(g);}
  }else if(cricketGames.includes(k)){
    if(g.targets.includes(n)){const closed=p.marks[n]||0,extra=Math.max(0,closed+r-3);p.marks[n]=Math.min(3,closed+r);if((g.players[1-g.active].marks[n]||0)<3)p.score+=extra*(n==='Bull'?25:n);}
    if(g.targets.every(t=>p.marks[t]===3)&&p.score>=g.players[1-g.active].score)endExtra(g,g.active);else if(p.turn.length===3)advanceExtra(g);
  }else if(k==='killer'){
    if(hit==='D'+p.num)p.killer=true;else if(p.killer&&hit.startsWith('D')){const victim=g.players.find(x=>x.num===n&&x.lives>0&&x!==p);if(victim)victim.lives--;}
    const living=g.players.filter(x=>x.lives>0);if(living.length===1)endExtra(g,g.players.indexOf(living[0]));else if(p.turn.length===3)advanceExtra(g);
  }else if(xGames.includes(k)){
    if(!p.opened&&isDoubleHit(hit))p.opened=true;
    if(p.opened){const next=p.score-value,validFinish=isDoubleHit(hit)||(k==='masterout'&&hit.startsWith('T'));
      if(next<0||next===1||(next===0&&!validFinish)){p.score=p.turnStart;p.opened=p.openedStart;p.darts+=3-p.turn.length;g.status='Bust';advanceExtra(g);}
      else{p.score=next;if(next===0)endExtra(g,g.active);}
    }
    if(!g.done&&p.turn.length===3)advanceExtra(g);
  }
}
function botExtraTarget(g){
  const p=g.players[1],other=g.players[0];
  if(cricketGames.includes(g.kind))return cricketAim23(g.targets,p,other);
  if(g.kind==='shanghai')return 'T'+(g.round+1);
  return aim95(p.score,3-p.turn.length,{rule:g.kind==='masterout'?'master':'double',opened:p.opened});
}
function extraThrow(hit){
  const g=ext.game;if(!g||g.done||g.kind!==activeExtra||g.bot&&g.active===1||$('extraActive').classList.contains('animating131'))return;
  extraUndo.push({game:JSON.parse(JSON.stringify(g)),double:JSON.parse(JSON.stringify(ext.double)),heat:lab.heat.length,botHeat:v2.botHeat.length});if(extraUndo.length>120)extraUndo.shift();
  lab.heat.push(hit);applyExtraHit(g,hit);
  if(g.bot&&!g.done&&g.active===1){
    const hits=[],frames=[],p=g.players[1];
    for(let i=0;i<3&&!g.done&&g.active===1;i++){
      const aim=botExtraTarget(g),h=cricketGames.includes(g.kind)||xGames.includes(g.kind)?throw95(aim,15+5*g.level):simulateHit(aim,(5+5*g.level)/100),before=p.score;
      hits.push(h);applyExtraHit(g,h);frames.push({hit:h,aim,before,after:p.score});
    }
    g.botTurn=hits;rememberBot(hits);showFlight(frames,p.name,15+5*g.level,()=>ext.game===g&&g.botTurn===hits,()=>{},$('extraActive'));
  }
  lab.heat=lab.heat.slice(-20000);saveLab();saveExtra();renderExtra();
}
$('extraMiss').onclick=()=>extraThrow('Mis');
$('extraUndo').onclick=()=>{const prev=extraUndo.pop();if(!prev)return;if(ext.game.done)ext.results=ext.results.filter(r=>r.id!==ext.game.id);ext.game=prev.game;ext.double=prev.double;lab.heat=lab.heat.slice(0,prev.heat);v2.botHeat=v2.botHeat.slice(0,prev.botHeat);saveLab();saveV2();saveExtra();renderExtra();};
function renderExtra(){
  const g=ext.game,valid=g&&g.kind===activeExtra;$('extraActive').hidden=!valid;
  $('extraHistory').replaceChildren();ext.results.filter(r=>r.kind===activeExtra).slice(0,5).forEach(r=>{const row=document.createElement('p');row.className='muted';row.textContent=r.date+' · '+r.summary+(r.winner?' · winnaar '+r.winner:'');$('extraHistory').append(row);});
  if(!valid)return;
  const p=g.players[g.active],box=$('extraScore');box.replaceChildren();
  g.players.forEach((player,i)=>{const el=document.createElement('div'),label=document.createElement('small'),score=document.createElement('strong'),sub=document.createElement('span');label.textContent=player.name;score.textContent=g.kind==='killer'?player.lives:player.score;sub.textContent=player.darts+' darts'+(g.kind==='killer'?' · D'+player.num+(player.killer?' · Killer':''):'');el.classList.toggle('activeExtraPlayer',i===g.active&&!g.done);el.append(label,score,sub);box.append(el);});
  $('extraTarget').textContent=g.done?'Afgerond':p.name+' · '+extraTarget(g,p);
  $('extraProgress').textContent=g.kind==='hundred'?'S20 '+(p.marks.S20||0)+' · D20 '+(p.marks.D20||0)+' · T20 '+(p.marks.T20||0)+' · anders '+(p.darts-p.hits):g.kind==='setup'?g.round+'/10 · '+g.setupHits+' gelukt':g.kind==='jdc'?p.darts+'/57 darts':g.kind==='trouble'?p.darts+'/15 darts':g.kind==='halfeit'?Math.min(9,g.round+1)+'/9 doelen'+(g.done?'':' · '+(3-p.turn.length)+' pijlen over'):g.kind==='shanghai'?'Ronde '+Math.min(7,g.round+1)+'/7':'';
  $('extraStatus').textContent=g.status||(g.kind==='halfeit'&&!g.done?(p.turn.length?p.turn.join(' · ')+' · ':'')+'Deze beurt: '+p.roundScore+' punten':g.last.join(' · '));const marks=$('extraMarks');marks.replaceChildren();
  if(cricketGames.includes(g.kind)){const table=document.createElement('table');table.className='cricketTable';for(const target of g.targets){const row=document.createElement('tr');for(const value of [target,...g.players.map(p=>'●'.repeat(p.marks[target]||0)+'○'.repeat(3-(p.marks[target]||0)))]){const cell=document.createElement('td');cell.textContent=value;row.append(cell);}table.append(row);}marks.append(table);}
  renderExtraPad25(g);markBoard(extraSvg,g.last||[]);extra86(g,p);$('extraMiss').disabled=g.done;$('extraUndo').disabled=!extraUndo.length;$('extraBotPanel').hidden=!g.bot;if(g.bot)renderMinis('extraBotBoards',g.botTurn||[]);
}
const replaySvg=makeBoard();$('replayBoard').append(replaySvg);
function renderReplay(){
  const select=$('replaySelect'),selected=select.value;
  select.replaceChildren(...v2.records.filter(r=>r.visits?.length).map(r=>{const item=history.find(x=>x.id===r.id);return new Option((item?.date||'Leg')+' · '+(item?modes[item.mode]||item.mode:'Training')+' · '+r.visits.length+' beurten',r.id);}));
  if([...select.options].some(o=>o.value===selected))select.value=selected;drawReplay();
}
function drawReplay(){
  const r=v2.records.find(x=>x.id===$('replaySelect').value),visits=r?.visits||[];replayIndex=Math.max(0,Math.min(visits.length-1,replayIndex));
  const v=visits[replayIndex],total=visits.reduce((s,x)=>s+x.score,0),darts=visits.reduce((s,x)=>s+x.n,0);
  $('replayText').textContent=v?'Beurt '+(replayIndex+1)+'/'+visits.length+' · '+v.score+' punten · '+v.n+' darts':'Nog geen geregistreerde leg.';
  markBoard(replaySvg,v?.hits||[]);$('replayReport').textContent=darts?'Gemiddelde '+(3*total/darts).toFixed(2)+' · hoogste beurt '+Math.max(...visits.map(x=>x.score))+' · '+visits.filter(x=>x.score>=100).length+' ton+ beurten':'';
  $('replayPrev').disabled=replayIndex===0;$('replayNext').disabled=replayIndex>=visits.length-1;
}
$('replaySelect').onchange=()=>{replayIndex=0;drawReplay();};$('replayPrev').onclick=()=>{replayIndex--;drawReplay();};$('replayNext').onclick=()=>{replayIndex++;drawReplay();};
function renderMonthly(){
  const now=new Date(),items=matchRows62(history).filter(x=>{const p=x.date.split('-').map(Number);return p[1]===now.getMonth()+1&&p[2]===now.getFullYear();}),d=items.reduce((s,x)=>s+x.darts,0);
  $('monthlyRecap').textContent='Deze maand · '+items.length+' sessies · '+(d?(3*items.reduce((s,x)=>s+x.points,0)/d).toFixed(2):'—')+' avg · '+items.reduce((s,x)=>s+x.maxes,0)+' × 180';
  const box=$('doubleStats21');box.replaceChildren();const title=document.createElement('h3');title.textContent='Dubbels per doel · gemeten in JDC en Double Trouble';box.append(title);
  for(const [name,v] of Object.entries(ext.double)){const row=document.createElement('p');row.textContent=name+' · '+v.hits+'/'+v.attempts+' · '+Math.round(100*v.hits/v.attempts)+'%';box.append(row);}
  if(!Object.keys(ext.double).length)box.append(document.createTextNode('Nog geen doelpogingen.'));
}

/* Unified Match Studio: configuration replaces duplicated library entries. */
const hidden22=new Set(['501','301','solo','pvp','doublein','masterout','handicap','clock','clockbot','cricket','tactics','goal']);
const newLibrary22=[
 ['x01','X01 · alle wedstrijdinstellingen',0,'Solo, bot of vriend; koppels, handicap, 201–701, Straight/Double In, drie finishregels, Best of/First to en sets.','unified'],
 ['clock22','Around the Clock',2,'Solo, bot of vriend. Kies singles, dubbels, triples of alle vakken; eventueel bull.','unified'],
 ['cricket22','Cricket / Tactics',4,'Kies Cricket (15–20) of Tactics (10–20), tegen bot of vriend. Sluit nummers en scoor extra marks.','unified'],
 ['target22','Target Practice',2,'Kies een doelvak, aantal darts en registreer elke pijl.','unified'],
 ['coach','Trainingscoach & playlist',6,'Warming-up, toernooiplan, playlists en willekeurige training; hergebruikt de bestaande games.','tool'],
 ['data','Back-up & feedback',6,'Lokale back-up downloaden, herstellen of een foutmelding kopiëren.','tool']
];
function visibleLibrary22(){return [...library21.filter(g=>!hidden22.has(g[0])),...newLibrary22].filter(g=>g[0]!=='perfect60');}
let coach22={favorites:[],playlist:[],prep:{},logs:[],match:null},uUndo=[],onlyFavorites22=false,uLayout=0,uFocused=false,uAverageGoal=0;
function saveCoach22(){if(coach22.match)coach22.match.saved87=Date.now();writeLocal(storageKey()+'-coach22',coach22);saveRecovery31();backup30();}
const clampInt=(v,lo,hi,fallback)=>Math.min(hi,Math.max(lo,Math.round(Number(v)||fallback)));
const uVal=id=>$(id).value;
const uCheck=id=>$(id).checked;
const setHidden=(id,yes)=>$(id).hidden=yes;
const uNames=()=>['Mis','25','Bull',...['S','D','T'].flatMap(x=>Array.from({length:20},(_,i)=>x+(i+1)))];
function loadCoach22(){
  const data=readLocal(storageKey()+'-coach22',null);if(data&&Array.isArray(data.logs)&&Array.isArray(data.favorites)&&Array.isArray(data.playlist))coach22={...coach22,...data};
  $('uBotLevel').replaceChildren(...Array.from({length:15},(_,i)=>new Option('Level '+(i+1),String(i+1))),new Option('Custom average','custom'));
  $('uBotLevel').value='5';
  for(const id of ['uTarget','uHit','uAim'])$(id).replaceChildren(...(id==='uAim'?[new Option('Niet geregistreerd','')]:[]),...uNames().filter(x=>id==='uHit'||x!=='Mis').map(x=>new Option(x,x)));
  $('uTarget').value='T20';$('uHit').value='S20';$('uAim').value='';
  $('uName').value=nickname()||'Jij';$('uOther').value=prefs.botName;
  $('playlistChoice').replaceChildren(...visibleLibrary22().filter(g=>g[4]!=='tool').map(g=>new Option(g[1],g[0])));
  $('prepDate').value=coach22.prep?.date||'';$('prepMinutes').value=coach22.prep?.minutes||20;
  // Old quick-play choices resolve to the consolidated studio instead of creating duplicates.
  const aliases={'501':'x01','301':'x01','solo':'x01','pvp':'x01','doublein':'x01','masterout':'x01','handicap':'x01','clock':'clock22','clockbot':'clock22','cricket':'cricket22','tactics':'cricket22'};
  if(aliases[prefs.favorite])prefs.favorite=aliases[prefs.favorite];
  $('favoriteGame').value=prefs.favorite;
  const clockOption=$('drillKind').querySelector('option[value="clock"]');if(clockOption)clockOption.remove();
  const goalCard=$('goalForm').closest('section');if(goalCard&&goalCard!==$('coachPanel')){const goalHeading=document.createElement('h3');goalHeading.textContent='Trainingsdoel & smart advies';$('coachPanel').append(goalHeading,$('goalForm'),$('goalStatus'),$('smartTip'));goalCard.hidden=true;goalCard.dataset.retired='true';}
  $('uBotStyle').value=prefs.botStyle||'balanced';
  $('gearOptions').replaceChildren(...[...new Set(coach22.logs.map(r=>r.gear).filter(Boolean))].map(x=>new Option(x,x)));
  renderCoach22();configureU();renderU();
}
function openUnified22(id){
  if(id==='501')$('uHandicap').checked=false;
  const legacy=['501','301','solo','pvp','doublein','masterout','handicap'];
  if(!['x01','clock22','cricket22','target22','clock','clockbot','cricket','tactics',...legacy].includes(id))return false;
  $('uKind').value=['clock22','clock','clockbot'].includes(id)?'clock':['cricket22','cricket','tactics'].includes(id)?'cricket':id==='target22'?'target':'x01';
  if(id==='301'||id==='masterout')$('uStart').value='301';else if(id==='doublein')$('uStart').value='custom';else if(id==='501'||id==='solo'||id==='pvp')$('uStart').value='501';
  if(id==='solo'||id==='clock'||id==='target22')$('uOpp').value='solo';else if(id==='pvp')$('uOpp').value='friend';else if(id==='501'||id==='301'||id==='clockbot')$('uOpp').value='bot';
  if(id==='tactics')$('uCricket').value='tactics';else if(id==='cricket')$('uCricket').value='cricket';
  if(uVal('uKind')==='cricket')$('uInput').value='buttons';
  if(uVal('uKind')!=='x01'&&uVal('uInput')==='number')$('uInput').value='buttons';
  if(uVal('uKind')==='x01'&&uVal('uInput')==='buttons')$('uInput').value='number';
  if(id==='doublein')$('uIn').value='double';if(id==='masterout')$('uOut').value='master';if(id==='handicap')$('uHandicap').checked=true;
  $('unifiedPanel').classList.remove('playing22');
  showLabCard($('unifiedPanel'));configureU();renderU();return true;
}
function parseStart40(value){const s=String(value).trim();const n=Number(s);return /^\d+$/.test(s)&&Number.isInteger(n)&&n>=2&&n<=1001?n:null;}
function startScore40(){return parseStart40(uVal('uStart')==='custom'?uVal('uCustomStart'):uVal('uStart'));}
function configureU(){
  const k=uVal('uKind'),solo=uVal('uOpp')==='solo',bot=uVal('uOpp')==='bot',x=k==='x01',clock=k==='clock',cricket=k==='cricket',target=k==='target';
  if(!x&&uVal('uInput')==='number')$('uInput').value='buttons';
  if(cricket&&solo)$('uOpp').value='bot';
  if(uVal('uOpp')==='friend'&&$('uOther').value===prefs.botName)$('uOther').value='Vriend';
  if(uVal('uOpp')==='bot'&&$('uOther').value==='Vriend')$('uOther').value=prefs.botName;
  $('unifiedTitle').textContent=x?'X01':clock?'Around the Clock':cricket?'Cricket / Tactics':'Target Practice';
  $('unifiedRules').textContent=x?'Straight In: alle scores tellen. Double In: begin met dubbel/bull. Double Out: eindig met dubbel/bull. Master Out: eindig met dubbel, triple of bull. Straight Out: ieder vak mag finishen. Best of is maximaal het gekozen aantal legs; First to is het aantal te winnen legs.':clock?'Raak 1–20 in volgorde, met het gekozen vaktype. Optioneel daarna bull. Elke botpijl heeft een aparte raakkans van 10–80%.':cricket?'Cricket: 15–20 en bull. Tactics: 10–20 en bull. Sluit elk doel met drie marks. S/D/T = 1/2/3, bull 1/2. Extra marks scoren als de ander nog open staat. Sluit alles én sta niet achter.':'Kies een doelvak en aantal darts. Registreer alle treffers en missers.';
  const soloNow=uVal('uOpp')==='solo',botNow=uVal('uOpp')==='bot';
  for(const id of ['uStartLabel','uInLabel','uOutLabel','uHandLabel'])setHidden(id,!x);
  setHidden('uCustomStartLabel',!x||uVal('uStart')!=='custom');
  $('uCustomStartError').textContent=x&&uVal('uStart')==='custom'&&startScore40()===null?'Kies een heel getal van 2 t/m 1001.':'';
  for(const id of ['uOwnScoreLabel','uOtherScoreLabel'])setHidden(id,!x||!uCheck('uHandicap')||(id==='uOtherScoreLabel'&&soloNow));
  for(const id of ['uPartnerLabel','uOtherPartnerLabel'])setHidden(id,!x||soloNow);
  for(const id of ['uCricketLabel'])setHidden(id,!cricket);
  for(const id of ['uClockLabel','uBullLabel','uClockStartLabel63','uClockEndLabel63'])setHidden(id,!clock);for(const id of ['uCricketStartLabel63','uCricketEndLabel63'])setHidden(id,!cricket||uVal('uCricket')!=='custom');
  for(const id of ['uTargetLabel','uCountLabel'])setHidden(id,!target);
  setHidden('uOppLabel',target);setHidden('uOtherLabel',target||soloNow);setHidden('uBotLabel',target||!botNow);setHidden('uAutoLabel',!x||!botNow);setHidden('uBotStyleLabel',!botNow);setHidden('uCustomAvgLabel',!x||!botNow||uVal('uBotLevel')!=='custom');
  if(!x&&uVal('uBotLevel')==='custom')$('uBotLevel').value='5';const customBotOption=$('uBotLevel').querySelector('option[value="custom"]');if(customBotOption)customBotOption.disabled=!x;
  for(const opt of $('uBotLevel').options){const level=Number(opt.value);if(Number.isFinite(level))opt.textContent='Level '+level+' · '+(x?'~'+(15+level*5)+' avg':(5+5*level)+'%');}
  for(const id of ['uFormatLabel','uLegLabel','uSetLabel','uStarterLabel'])setHidden(id,target||soloNow);
  setHidden('uSetLabel',!x||soloNow);setHidden('uSetFormatLabel63',!x||soloNow);setHidden('uBullWinnerLabel',true);
  $('uLegs').max=uVal('uFormat')==='best'?'41':'21';$('uSets').max=uVal('uSetFormat63')==='best'?'17':'9';const legs=Number(uVal('uLegs'))||1;
  $('matchSummary23').textContent=(x?(startScore40()??'—')+' · '+uVal('uOut')+' out':clock?'1–20':cricket?uVal('uCricket'):uVal('uTarget'))+' · '+(soloNow||target?'Solo':botNow?'Dartbot':'Local')+(soloNow||target?'':' · '+(uVal('uFormat')==='best'?'Best of ':'First to ')+legs);
  try{const lf=format63(uVal('uFormat'),legs),sf=format63(uVal('uSetFormat63'),uVal('uSets'),9);$('uFormatHint').textContent=target||soloNow?'':lf.label+' · '+lf.win+' legs winnen'+(x&&sf.win>1?' · '+sf.label+' sets':'');}catch(e){$('uFormatHint').textContent=e.message;}
}
for(const id of ['uKind','uOpp','uHandicap','uFormat','uLegs','uStarter'])$(id).addEventListener('change',configureU);
function currentRecentAvg(){
  const rows=history.filter(x=>x.mode==='x01'||['501','301','solo','pvp'].includes(x.mode)).slice(0,10),d=rows.reduce((s,x)=>s+x.darts,0);
  return d?3*rows.reduce((s,x)=>s+x.points,0)/d:45;
}
function xFinish(hit,rule){return rule==='straight'?hit!=='Mis':isDoubleHit(hit)||(rule==='master'&&hit.startsWith('T'));}
function uPlayer(name,start,partner,bot=false){return {name,partner,bot,start,rest:start,opened:false,marks:{},index:0,turn:[],turnStart:start,openedStart:false,darts:0,points:0,maxes:0,tons:0,visits:[],hits:[],aims:[],bounces:0,opportunities:0,finishDarts:0,setupDarts:0,scoringDarts:0,checkoutScore:0,legWins:0,sets:0,turnNo:0,hitCount:0,firstPoints:0,firstDarts:0};}
function validRange63(a,b){return Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b<=20&&a<=b;}
function clockCount63(g){return (g.clockEnd63||20)-(g.clockStart63||1)+1;}
function uClockTarget(g,p){const n=clockCount63(g);return p.index>=n+Number(!!g.bull)?'✓':p.index===n?'Bull':(g.clock==='all'?'':g.clock)+((g.order95?.[p.index]??(p.index+(g.clockStart63||1))));}
function uTargetMatches(g,p,hit){
  if(g.kind==='target')return hit===g.target;
  if(p.index===clockCount63(g))return hit==='Bull'||(g.clock==='all'&&hit==='25');
  return face(hit)===(g.order95?.[p.index]??(p.index+(g.clockStart63||1)))&&(g.clock==='all'||hit.startsWith(g.clock));
}
function chooseBullStarter(players, onWinner){
  const dialog=dialog63('Bull-off',tr23('Tik op het bord waar je pijl zit. Wie het dichtst bij de bull zit, begint.','Mark the landing spot. Closest to the bull starts.'));
  const board=makeBoard(), marks=board.querySelector('.boardMarks');
  board.style.cssText='display:block;width:min(100%,52dvh,360px);height:auto;margin:8px auto;touch-action:manipulation;cursor:crosshair';
  board.tabIndex=0;
  board.setAttribute('aria-label',tr23('Dartbord. Verplaats met de pijltjestoetsen en kies met Enter.','Dartboard. Move with arrow keys and select with Enter.'));
  const status=el63('p'), actions=el63('div',undefined,'actions');
  status.setAttribute('aria-live','polite');
  const shots=[];
  let cursor={x:100,y:100}, winner=null;
  function distance(p){
    const r=Math.hypot(p.x-100,p.y-100);
    if(r<=3.5)return 0;
    if(r<=8)return 1;
    return r>85?Infinity:Math.round(r*10)/10;
  }
  function mark(p,i){
    marks.append(svgNode('circle',{cx:p.x,cy:p.y,r:2.5,stroke:'#101417','stroke-width':1,fill:i?'#68ceff':'#fff447'}));
  }
  function paint(){
    marks.replaceChildren();shots.forEach(mark);
    if(shots.length<2&&document.activeElement===board)marks.append(svgNode('circle',{cx:cursor.x,cy:cursor.y,r:4,fill:'none',stroke:'#fff','stroke-width':1}));
  }
  function draw(){
    paint();actions.replaceChildren();winner=null;
    if(shots.length<2){
      status.textContent=players[shots.length].name+tr23(' · geef je worp aan',' · mark your throw');
      actions.append(button30(tr23('Bord gemist','Miss'),()=>place({x:100,y:4})));
    }else{
      const a=distance(shots[0]),b=distance(shots[1]);
      if(a===b){
        status.textContent=tr23('Gelijk! Gooi opnieuw voor de bull.','Tie! Throw for the bull again.');
        actions.append(button30(tr23('Opnieuw bullen','Throw again'),()=>{shots.length=0;draw();},'primary'));
      }else{
        winner=a<b?0:1;
        status.textContent=players[winner].name+tr23(' begint.',' starts.');
        actions.append(button30(tr23('Start wedstrijd','Start match'),()=>{dialog.close();onWinner(winner);},'primary'));
      }
    }
    if(shots.length)actions.append(button30(tr23('Worp corrigeren','Correct throw'),()=>{shots.splice(players[1].bot?0:shots.length-1);draw();}));
    actions.append(button30(tr23('Terug naar instellingen','Back to settings'),()=>dialog.close()));
  }
  function place(p){
    if(shots.length>=2)return;
    shots.push(p);
    if(shots.length===1&&players[1].bot){
      const angle=Math.random()*2*Math.PI,r=Math.random()**1.5*48;
      shots.push({x:100+r*Math.sin(angle),y:100-r*Math.cos(angle)});
    }
    cursor={x:100,y:100};draw();
  }
  board.onclick=e=>{
    const transform=board.getScreenCTM();if(!transform)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(transform.inverse());place(p);
  };
  board.onkeydown=e=>{
    const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(e.key==='Enter'||e.key===' '){e.preventDefault();place({...cursor});}
    if(arrows[e.key]){
      e.preventDefault();const [dx,dy]=arrows[e.key],step=e.shiftKey?5:1;
      cursor={x:Math.max(0,Math.min(200,cursor.x+step*dx)),y:Math.max(0,Math.min(200,cursor.y+step*dy))};paint();
    }
  };
  board.onfocus=board.onblur=paint;
  dialog.append(status,board,actions);draw();dialog.showModal();
}
function uNewGame(bullWinner=null){
  cameraPending13=null;
  const kind=uVal('uKind'),target=kind==='target',solo=target||uVal('uOpp')==='solo',bot=!solo&&uVal('uOpp')==='bot';let lf={win:1,mode:'first',count:1},sf={win:1,mode:'first',count:1};const clockStart=Number(uVal('uClockStart63')),clockEnd=Number(uVal('uClockEnd63')),cricketStart=Number(uVal('uCricketStart63')),cricketEnd=Number(uVal('uCricketEnd63'));try{if(!solo){lf=format63(uVal('uFormat'),uVal('uLegs'));if(kind==='x01')sf=format63(uVal('uSetFormat63'),uVal('uSets'),9);}if(kind==='clock'&&!validRange63(clockStart,clockEnd)||kind==='cricket'&&uVal('uCricket')==='custom'&&!validRange63(cricketStart,cricketEnd))throw Error('Kies een geldig bereik van 1 t/m 20.');}catch(e){$('uFormatHint').textContent=e.message;return;}
  const start=startScore40();if(kind==='x01'&&start===null){$('uCustomStartError').textContent='Kies een geldige startscore (2–1001).';$('uCustomStart').focus();return;}
  const own=uCheck('uHandicap')?clampInt(uVal('uOwnScore'),2,1001,start):start,other=uCheck('uHandicap')?clampInt(uVal('uOtherScore'),2,1001,start):start;
  if(kind==='x01'&&(!playable62(own,uVal('uIn'),uVal('uOut'))||!solo&&!playable62(other,uVal('uIn'),uVal('uOut')))){$('uFormatHint').textContent='Startscore is niet haalbaar met deze begin- en finishregels.';return;}
  const players=[uPlayer(uVal('uName').trim()||'Jij',kind==='x01'?own:0,kind==='x01'&&!solo?uVal('uPartner').trim():'')];
  if(!solo)players.push(uPlayer(uVal('uOther').trim()||(bot?prefs.botName:'Vriend'),kind==='x01'?other:0,kind==='x01'?uVal('uOtherPartner').trim():'',bot));
  if(!solo&&uVal('uStarter')==='bull'&&bullWinner!==0&&bullWinner!==1){
    const quick=quickStarting;
    chooseBullStarter(players,winner=>{quickStarting=quick;try{uNewGame(winner);}finally{quickStarting=false;}});
    return;
  }
  const starter=solo?0:uVal('uStarter')==='random'?Math.floor(Math.random()*2):uVal('uStarter')==='bull'?bullWinner:Number(uVal('uStarter'));
  const custom=uVal('uBotLevel')==='custom',level=custom?5:Number(uVal('uBotLevel')),avg=kind==='x01'&&uCheck('uAutoBot')?Math.max(20,Math.min(110,currentRecentAvg())):custom?clampInt(uVal('uCustomAvg'),20,110,60):15+level*5;
  if(coach22.match?.done&&coach22.match.career50&&!career50.isClaimed(coach22.match)){try{career50.capture(coach22.match);}catch(e){$('uFormatHint').textContent=e.message;return;}}
  if(coach22.match&&!coach22.match.done&&coach22.match.players.some(p=>p.darts)&&!coach22.match.career50&&!confirm('Je huidige wedstrijd wordt bewaard onder Spelen. Nieuwe wedstrijd starten?'))return;
  stashMatch31(coach22.match);
  coach22.match={id:newId(),kind,players,bot,solo,level,avg,turbo86:kind==='clock'&&uCheck('turbo86')&&uVal('uClock')==='all',botStyle:uVal('uBotStyle'),active:starter,starter,legNo:1,firstTo:lf.win,firstSets:sf.win,format63:lf,setFormat63:sf,arena63:uVal('uArena63'),clockStart63:clockStart,clockEnd63:clockEnd,cricketStart63:cricketStart,cricketEnd63:cricketEnd,ruleIn:uVal('uIn'),ruleOut:uVal('uOut'),variant:uVal('uCricket'),clock:uVal('uClock'),bull:uCheck('uBull'),target:uVal('uTarget'),limit:clampInt(uVal('uCount'),3,100,30),input:uVal('uInput'),gear:uVal('uGear').trim(),started:Date.now(),elapsed:0,paused:false,done:false,legDone:false,setEnded:false,botTurn:[],last:[],message:'Game on!',averageGoal:uAverageGoal,results:[],phase:'play'};
  if(target&&$('combo95').value)coach22.match.combo95=[uVal('uTarget'),$('combo95').value];
  if(kind==='clock'&&$('shuffle95').checked){
   const order=Array.from({length:clockEnd-clockStart+1},(_,i)=>clockStart+i);
   for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
   coach22.match.order95=order;
  }
  coach22.match.botProfile30=coach22.match.bot&&!(kind==='x01'&&uCheck('uAutoBot'))?selectedBot30():null;coach22.match.timeline30=[];career50.attach(coach22.match);if(pendingScenario63&&!coach22.match.career50){const s=pendingScenario63;coach22.match.scenario63=s.id;coach22.match.scenarioResults63=[];coach22.match.players[0].legWins=s.own;coach22.match.players[1].legWins=s.other;pendingScenario63=null;}
  const fresh10=coach22.match;
  if(fresh10.kind==='x01'&&fresh10.bot&&!fresh10.career50&&!fresh10.scenario63){
    fresh10.preferred10=Number(settings30.double10)||16;
    if(fresh10.botStyle==='mirror'){
      fresh10.avg=Math.max(20,Math.min(90,currentRecentAvg()));fresh10.botProfile30=null;
    }
  }
  if(settings30.full10&&!document.fullscreenElement&&navigator.userActivation?.isActive)document.documentElement.requestFullscreen?.().catch(()=>{});
  uUndo=[];uAverageGoal=0;saveMatchPrefs23();saveCoach22();$('unifiedPanel').classList.add('playing22');if(settings30.intro63!==false&&!quickStarting){renderU();showIntro63(coach22.match);}else{announce(['Game on!']);runUBot();saveCoach22();renderU();if(!coach22.match.legDone)requireU23(coach22.match);}
}
$('uStartGame').onclick=uNewGame;
function uElapsed(g){return g.elapsed+(g.paused||g.done||g.legDone?0:Math.max(0,Date.now()-g.started));}
const botFinish84=new WeakMap();
// The simulation finishes before its animation. Announce the next player's
// checkout only once the visible visit and the bot's score have finished.
const flight91=new WeakMap();
function pendingFlight91(g){
 const visit=flight91.get(g);
 return visit&&visit.shots===g.botTurn?visit:null;
}

function uFinishLeg(g,winner){
  const pressure=pressure10(g,twoClear51);
  const p=g.players[0];g.elapsed=uElapsed(g);g.legDone=true;g.winner=winner;
  if(!g.solo)g.players[winner].legWins++;
  g.setEnded=!g.solo&&(g.career50?.tiebreak?twoClear51(g.firstTo,g.players[winner].legWins,g.players[1-winner].legWins):g.players[winner].legWins>=g.firstTo);
  if(g.setEnded)g.players[winner].sets++;
  g.done=g.solo||g.players[winner].sets>=g.firstSets;
  if(g.kind!=='x01'&&g.players[winner].legWins>=g.firstTo)g.done=true;
  const result={id:newId(),timestamp10:Date.now(),matchId:g.id,players:g.players.map(v=>({name:v.name,partner:v.partner,points:v.points,darts:v.darts,maxes:v.maxes,checkout:v.checkoutScore,visits:v.visits.map(t=>({score:t.score,n:t.n,rest:t.rest,bust:t.bust}))})),winnerIndex:winner,date:new Date().toLocaleDateString('nl-NL'),kind:g.kind,variant:g.variant,gear:g.gear,duration:Math.round(g.elapsed/1000),win:winner===0,opponent:g.players[1]?.name||'Solo',score:p.points,darts:p.darts,visits:p.visits,aims:p.aims,hits:p.hits,bounces:p.bounces,opportunities:p.opportunities,finishDarts:p.finishDarts,setupDarts:p.setupDarts,scoringDarts:p.scoringDarts,checkout:p.checkoutScore,hitCount:p.hitCount,legNo:g.legNo,start:p.start,ruleOut:g.ruleOut,ruleIn:g.ruleIn,doubleAttempts:p.doubleAttempts||0,doubleHits:p.doubleHits||0,botAvg:g.bot&&g.players[1]?.darts?3*g.players[1].points/g.players[1].darts:null,botTarget:g.bot?g.avg:null};
  result.matchEnd31=g.done;result.sets31=g.players.map(p=>p.sets);result.legWins31=g.players.map(p=>p.legWins);result.timeline30=(g.timeline30||[]).filter(v=>v.leg===g.legNo);Object.assign(result,pressure);result.players.forEach((v,i)=>{v.doubleAttempts=g.players[i].doubleAttempts||0;v.doubleHits=g.players[i].doubleHits||0;v.firstNine=g.players[i].firstDarts?3*g.players[i].firstPoints/g.players[i].firstDarts:null;v.start=g.players[i].start;v.openDarts=g.players[i].openDarts31??null;v.openVisits=g.players[i].openVisits31??null;});
  if(g.scenario63){(g.scenarioResults63||(g.scenarioResults63=[])).push(result);}else{coach22.logs.unshift(result);coach22.logs=coach22.logs.slice(0,250);g.results.push(result.id);}
  if(g.kind==='x01'&&p.darts&&!g.scenario63){
    const key87=storageKey()+'-legs87';writeLocal(key87,Number(readLocal(key87,0))+1);
    const row={id:result.id,mode:'x01',start:p.start,win:winner===0,points:p.points,darts:p.darts,maxes:p.maxes,finish:Math.min(g.ruleOut==='double'?170:180,p.checkoutScore),firstNine:p.firstDarts?3*p.firstPoints/p.firstDarts:null,tons:p.tons,date:result.date,doubleAttempts:Math.min(p.darts,p.doubleAttempts||0),doubleHits:Math.min(p.doubleAttempts||0,p.doubleHits||0)};
    history.unshift(row);if(user)queue.push({kind:'add',record:row});
    v2.records.unshift({id:row.id,before:JSON.parse(JSON.stringify(v2.career)),visits:p.visits.map(v=>({score:v.score,n:v.n,double:v.double,hits:v.hits}))});v2.records=v2.records.slice(0,250);
    if(winner===0&&p.start===501&&g.ruleIn==='straight'&&g.ruleOut==='double'&&p.visits.length){
      v2.ghosts.unshift({id:row.id,visits:p.visits.map(v=>({score:v.score,n:v.n,double:v.double,hits:v.hits||[]})),date:row.date,darts:p.darts,avg:(3*p.points/p.darts).toFixed(1)});
      v2.ghosts=v2.ghosts.slice(0,20);
    }
    persist();saveV2();
  }
  g.message=g.kind==='target'?'Training afgerond! '+p.hitCount+'/'+p.darts:g.players[winner].name+(g.done?' wint de wedstrijd!':' wint de leg!');
  if(g.averageGoal&&p.darts)g.message+=' · Avg '+(3*p.points/p.darts).toFixed(1)+' / doel '+g.averageGoal;
  if(g.done&&g.world87)advance87(g,winner);
  if(g.kind==='x01'&&!g.scenario63)recordAlert31(g,result);
  const winnerPlayer=g.players[winner],calls=g.kind==='x01'?[scoreWords(winnerPlayer.checkoutScore)]:[];calls.push(g.kind==='target'?'Training complete.':g.done?'Game shot and the match!':g.setEnded?'Game shot and the set!':'Game shot!');if(winnerPlayer.bot&&g.kind==='x01')botFinish84.set(g,calls);else announce(calls);
}
function uVisit(g,p,score,bust=false){
  const n=bust?3:p.turn.length;
  p.visits.push({score,n,double:!bust&&p.rest===0&&isDoubleHit(p.turn.at(-1)),hits:p.turn.slice(),rest:p.rest,restBefore:p.turnStart,bust});
  if(g.kind==='x01')trackVisit30(g,p,p.visits.at(-1));
  if(g.kind==='x01'){
    p.points+=score;if(score===180)p.maxes++;if(score>=100)p.tons++;
    if(p.firstDarts<9){p.firstDarts+=n;p.firstPoints+=score;}
  }
  if(bust)p.darts+=3-p.turn.length;
  p.turn=[];p.turnNo++;
}
function uAdvance(g){const p=g.players[g.active];p.turn=[];if(!g.solo)g.active=1-g.active;}
function uThrower(p){return p.partner&&p.turnNo%2===1?p.partner:p.name;}
function uApply(g,hit,aim='',bounce=false){
  if(g.paused||g.legDone||g.done)return;
  const p=g.players[g.active],n=face(hit),r=rings(hit),value=hitValue(hit),k=g.kind;
  if(!p.turn.length){p.turnStart=p.rest;p.openedStart=p.opened;}
  const before=p.rest;
  if(k==='x01'&&g.ruleIn==='double'&&!p.opened)p.openDarts31=(p.openDarts31||0)+1;
  p.darts++;p.turn.push(hit);g.last=p.turn.slice();p.hits.push(hit);
  if(aim)p.aims.push({target:aim,hit});if(bounce)p.bounces++;
  g.message=hit+' · '+value;
  if(k==='x01'){
    if(before>170)p.scoringDarts++;else if(before>50)p.setupDarts++;else p.finishDarts++;
    if(g.ruleOut==='double'&&checkoutRoute(before,1))p.opportunities++;
    if(g.ruleOut!=='straight'&&aim&&isDoubleHit(aim))p.doubleAttempts=(p.doubleAttempts||0)+1;
    if(!p.opened&&(g.ruleIn==='straight'||isDoubleHit(hit)))p.opened=true;
    if(p.opened){
      const next=p.rest-value,bust=next<0||(next===1&&g.ruleOut!=='straight')||(next===0&&!xFinish(hit,g.ruleOut));
      if(bust){p.rest=p.turnStart;p.opened=p.openedStart;uVisit(g,p,0,true);uAdvance(g);g.message='Bust · geen score';if(!p.bot)announce(['Bust. No score']);return;}
      p.rest=next;
      if(next===0){const score=p.turnStart;p.checkoutScore=score;if(isDoubleHit(hit)){p.doubleHits=(p.doubleHits||0)+1;if(!aim||!isDoubleHit(aim))p.doubleAttempts=(p.doubleAttempts||0)+1;}uVisit(g,p,score);uFinishLeg(g,g.active);return;}
    }
    if(p.turn.length===3){const score=p.turnStart-p.rest;uVisit(g,p,score);uAdvance(g);if(!p.bot)announce([scoreWords(score)]);}
  }else if(k==='clock'){
    if(uTargetMatches(g,p,hit)){
      const end=clockCount63(g);
      p.index=g.turbo86&&p.index<end?Math.min(end,p.index+r):p.index+1;p.hitCount++;
    }
    if(p.index>=clockCount63(g)+Number(!!g.bull)){uFinishLeg(g,g.active);return;}
    if(p.turn.length===3)uAdvance(g);
  }else if(k==='target'){
    if(uTargetMatches(g,p,hit))p.hitCount++;
    if(g.combo95)g.target=g.combo95[p.darts%2];
    if(p.darts>=g.limit){uFinishLeg(g,0);return;}
    if(p.turn.length===3)uAdvance(g);
  }else if(k==='cricket'){
    const targets=uCricketTargets(g),o=g.players[1-g.active];
    if(targets.includes(n)){const closed=p.marks[n]||0,extra=Math.max(0,closed+r-3);p.marks[n]=Math.min(3,closed+r);p.totalMarks=(p.totalMarks||0)+r;if((o.marks[n]||0)<3)p.points+=extra*(n==='Bull'?25:n);}
    if(targets.every(t=>p.marks[t]===3)&&p.points>=o.points){uFinishLeg(g,g.active);return;}
    if(p.turn.length===3)uAdvance(g);
  }
}
function uCricketTargets(g){const a=g.variant==='custom'&&validRange63(g.cricketStart63,g.cricketEnd63)?g.cricketStart63:g.variant==='tactics'?10:15,b=g.variant==='custom'&&validRange63(g.cricketStart63,g.cricketEnd63)?g.cricketEnd63:20;return [...Array.from({length:b-a+1},(_,i)=>b-i),'Bull'];}
function uBotTarget(g,p){
  if(g.kind==='clock'){if(p.index===clockCount63(g))return 'Bull';return (g.clock==='all'?'S':g.clock)+((g.order95?.[p.index]??(p.index+(g.clockStart63||1))));}
  if(g.kind==='cricket')return cricketAim23(uCricketTargets(g),p,g.players[0]);
  return aim95(p.rest,3-p.turn.length,{rule:g.ruleOut,preferred:g.preferred10||16,opened:p.opened||g.ruleIn!=='double'});
}
function runUBot(){
  const g=coach22.match;if(!g||g.paused||g.legDone||!g.players[g.active]?.bot)return;
  const frames=[],shots=[],aims=[],p=g.players[g.active],beforePoints=p.points,beforeMarks={...p.marks};
  for(let i=0;i<3&&!g.legDone&&g.players[g.active]?.bot;i++){
    const standard=g.kind==='x01'&&g.ruleOut==='double'&&(p.opened||g.ruleIn!=='double');
    let target=uBotTarget(g,p);
    if(standard&&p.rest>230&&shots.includes('T20')&&Math.random()<.10)target='T19';
    const route=g.kind==='x01'?route95(p.rest,3-i,{rule:g.ruleOut,preferred:g.preferred10||16,opened:p.opened||g.ruleIn!=='double'}):null;
    const avg=g.botProfile30?(isDoubleHit(target)?g.botProfile30.finishing:g.botProfile30.scoring)||g.avg:botForm40(g);
    let hit=g.kind==='x01'||g.kind==='cricket'?throw95(target,avg,g.botStyle):simulateHit(target,botHitChance62(g.level,g.kind,target,g.botStyle));
    // For Clock, exactly the configured per-dart target chance, including when singles/doubles/triples all count.
    if(g.kind==='clock'&&!uTargetMatches(g,p,target))hit='Mis';
    if(g.kind==='clock'&&hit!==target&&uTargetMatches(g,p,hit))hit='Mis';
    if(g.kind==='clock'&&g.turbo86&&hit===target&&target.startsWith('S')){
      const roll=Math.random();if(roll<.3)hit=(roll<.1?'T':'D')+target.slice(1);
    }
    const display=()=>g.kind==='x01'?p.rest:g.kind==='clock'?uClockTarget(g,p):p.points;
    const before=display();
    const bounce=g.kind==='x01'&&hit==='Mis'&&before>230&&target==='T20'&&Math.random()<Math.min(.75,.38+.009*(g.avg-40));
    shots.push(hit);aims.push(target);uApply(g,hit,target,bounce);
    frames.push({hit,route,bounce,aim:target,before,after:g.message?.startsWith('Bust')?'Bust · '+p.rest:display()});
  }
  g.botTurn=shots;g.botAims=aims;g.botGain=p.points-beforePoints;g.botNewMarks=Object.keys(p.marks).reduce((sum,k)=>sum+(p.marks[k]||0)-(beforeMarks[k]||0),0);rememberBot(shots);
  const speak=()=>{const calls=botFinish84.get(g);botFinish84.delete(g);if(calls)announce(calls);else if(g.kind==='x01'&&!g.legDone&&p.visits.length)announce([scoreWords(p.visits.at(-1).score)]);};
  const current=()=>coach22.match===g&&g.botTurn===shots;
  const visit={shots,require:false};
  flight91.set(g,visit);
  showFlight(frames,p.name,g.avg,current,()=>{
    if(!current()||flight91.get(g)!==visit)return;
    flight91.delete(g);
    renderU();
    speak();
    if(visit.require&&!g.paused)requireU23(g);
  },$('uGame'));
}
function uManual(hit,bounce=false){
  const g=coach22.match;if(!g||g.done||g.legDone||g.paused||pendingFlight91(g)||g.players[g.active].bot)return;
  uUndo.push({game:JSON.parse(JSON.stringify(g)),ids:coach22.logs.map(x=>x.id),heat:lab.heat.length,botHeat:v2.botHeat.length});if(uUndo.length>120)uUndo.shift();
  const aim=g.kind==='target'?g.target:uVal('uAim');lab.heat.push(hit);uApply(g,hit,aim,bounce);g.humanTurn=g.last.slice();const humanMessage=g.message;runUBot();if(!g.legDone)g.message=humanMessage;if(g.kind==='x01'&&!g.legDone&&g.players[g.active].turn.length===0)requireU23(g);
  lab.heat=lab.heat.slice(-20000);saveLab();saveCoach22();renderU();
}
const uSvg=makeBoard(hit=>uManual(hit));$('uBoard').append(uSvg);
$('uEnterHit').onclick=()=>uManual(uVal('uHit'));$('uMiss').onclick=()=>uManual('Mis');$('uBounce').onclick=()=>uManual('Mis',true);
$('uUndo').onclick=()=>{
  cameraPending13=null;const snap=uUndo.pop();if(!snap)return;
  const ids=new Set(snap.ids),removed=coach22.logs.filter(x=>!ids.has(x.id));
  const removedLegs=removed.filter(r=>r.kind==='x01'&&r.darts).length;
  if(removedLegs){const key=storageKey()+'-legs87';writeLocal(key,Math.max(0,Number(readLocal(key,0))-removedLegs));}
  for(const r of removed){history=history.filter(x=>x.id!==r.id);v2.records=v2.records.filter(x=>x.id!==r.id);v2.ghosts=v2.ghosts.filter(x=>x.id!==r.id);if(user&&r.kind==='x01')queue.push({kind:'delete',id:r.id});}
  coach22.logs=coach22.logs.filter(x=>ids.has(x.id));coach22.match=snap.game;lab.heat=lab.heat.slice(0,snap.heat);v2.botHeat=v2.botHeat.slice(0,snap.botHeat);persist();saveLab();saveV2();saveCoach22();renderU();
  if(snap.entered!=null){$('uTotal').value=snap.entered;updateScorePreview();}
};
$('uPause').onclick=()=>{const g=coach22.match;if(!g||g.legDone)return;if(g.paused){g.paused=false;g.started=Date.now();runUBot();}else{g.elapsed=uElapsed(g);g.paused=true;}saveCoach22();renderU();};
$('uNext').onclick=()=>{
  const g=coach22.match;if(!g||!g.legDone||g.done)return;
  g.players=g.players.map(p=>{const n=uPlayer(p.name,p.start,p.partner,p.bot);n.legWins=g.setEnded?0:p.legWins;n.sets=p.sets;return n;});
  g.legNo++;g.flash31='';g.starter=g.solo?0:1-g.starter;g.active=g.starter;g.legDone=false;g.setEnded=false;g.started=Date.now();g.elapsed=0;g.last=[];g.humanTurn=[];g.botTurn=[];g.botAims=[];g.botGain=0;g.botNewMarks=0;g.message='Nieuwe leg';uUndo=[];runUBot();saveCoach22();renderU();requireU23(g);
};
$('uResume').onclick=()=>{const g=coach22.match;if(g&&!g.done)resumeMatch31(g);};
$('uFocus').onclick=()=>{uFocused=!uFocused;$('unifiedPanel').classList.toggle('uFocus',uFocused);$('uFocus').textContent=uFocused?'Normale weergave':'Focusmodus';};
$('uStyle').onclick=()=>{uLayout=(uLayout+1)%3;$('uScores').dataset.style=String(uLayout);};
function renderU(){
  const g=coach22.match,valid=g&&g.kind===uVal('uKind');$('uGame').hidden=!valid;
  $('uResume').hidden=!g||g.done;if(!valid)return;
  const p=g.players[g.active],box=$('uScores');box.replaceChildren();
  g.players.forEach((v,i)=>{const el=document.createElement('div'),name=document.createElement('small'),score=document.createElement('strong'),sub=document.createElement('span');name.textContent=v.name+(v.partner?' & '+v.partner:'');score.textContent=g.kind==='x01'?v.rest:g.kind==='clock'?uClockTarget(g,v):g.kind==='target'?v.hitCount:v.points;sub.textContent=v.darts+' darts · '+(g.kind==='x01'&&v.darts?(3*v.points/v.darts).toFixed(1)+' avg · ':g.kind==='cricket'&&v.darts?(3*(v.totalMarks||0)/v.darts).toFixed(2)+' MPR · ':'')+v.legWins+' legs · '+v.sets+' sets';el.classList.toggle('activeExtraPlayer',i===g.active&&!g.legDone);el.append(name,score,sub);box.append(el);});
  $('uTurn').textContent=g.legDone?g.done?'Wedstrijd afgelopen':'Leg afgelopen':g.paused?'Gepauzeerd':uThrower(p)+' · '+(3-p.turn.length)+' pijlen over';
  $('uHint').textContent=g.kind==='x01'?(g.ruleIn==='double'&&!p.opened?'Open met een dubbel':g.ruleOut==='double'?(checkoutRoute(p.rest,3-p.turn.length)?.join(' · ')||''):g.ruleOut==='master'?'Master Out':'Straight Out'):g.kind==='clock'?'Doel '+uClockTarget(g,p):g.kind==='target'?g.target+' · '+p.hitCount+'/'+p.darts+' raak · '+(p.darts?Math.round(100*p.hitCount/p.darts):0)+'%':'Sluit alle doelen';
  const marks=$('uMarks');marks.replaceChildren();
  marks.hidden=g.kind==='cricket'&&g.input!=='board';
  if(g.kind==='cricket'&&g.input==='board')marks.append(cricketScoreboard23(uCricketTargets(g),g.players,g.active));
  $('uBoard').hidden=g.input!=='board';$('uButtons').hidden=g.input!=='buttons';$('uNumeric').hidden=g.kind!=='x01'||g.input==='board'||g.input==='buttons';$('uHitGrid').hidden=g.kind==='x01'||g.input==='board';if(g.kind!=='x01'&&g.input!=='board')$('uButtons').hidden=true;const human=g.humanTurn||(!g.bot?g.last:[])||[];markBoard(uSvg,human);renderVisitChips23(human);
  $('uBotPanel').hidden=!g.bot;if(g.bot){renderMinis('uBotBoards',g.botTurn||[]);const shots=g.botTurn||[],aims=g.botAims||[];$('uBotDetail').textContent=shots.length?(g.kind==='cricket'?(g.botNewMarks||0)+' nieuwe marks · +'+(g.botGain||0)+' punten · ':'')+shots.map((hit,i)=>(aims[i]?aims[i]+' → ':'')+hit).join('  /  '):'De bot heeft nog niet gegooid.';}
  $('uMessage').textContent=g.message;$('uNext').hidden=!g.legDone||g.done;$('uPause').disabled=g.legDone;$('uPause').textContent=g.paused?'Verder spelen':'Pauze';$('uUndo').disabled=!uUndo.length;
  for(const id of ['uMiss','uBounce','uEnterHit'])$(id).disabled=g.paused||g.legDone;
  $('uTime').textContent=Math.floor(uElapsed(g)/60000)+' min actief';renderMomentum22(g);renderQualityU23(g);
}
document.addEventListener('keydown',e=>{if(document.querySelector('.flight131')||$('unifiedPanel').hidden||$('lab').hidden||$('uGame').hidden||e.target.matches('input,select,textarea,button'))return;if(e.key==='m'||e.key==='M'){e.preventDefault();uManual('Mis');}if(e.key==='Enter'&&coach22.match?.input==='buttons'){e.preventDefault();uManual(uVal('uHit'));}});
function renderCoach22(){
  const prep=coach22.prep||{};$('prepPlan').textContent=prep.date?'Richting '+prep.date+' · '+prep.minutes+' min: 5 min rustige warming-up, daarna scoring en checkouts afwisselen. Neem pauze als je moe wordt.':'Kies een datum en maak een trainingsplan.';
  $('playlistList').textContent=coach22.playlist.length?coach22.playlist.map(id=>entry21(id)?.[1]||id).join(' → '):'Nog geen playlist.';
  $('coachAdvicePanel29').textContent=coachAdvice29();
}

function coachChatSave160(){coach22.conversation160=Array.isArray(coach22.conversation160)?coach22.conversation160.slice(-80):[];saveCoach22();}
function coachChatAdd160(role,content){const box=$('coachChatMessages160'),item=document.createElement('article');item.className='coachChatBubble160 '+(role==='user'?'user':'assistant');const who=document.createElement('small');who.textContent=role==='user'?'JIJ':'DARTVIBES COACH';const p=document.createElement('p');p.textContent=content;item.append(who,p);box.append(item);box.scrollTop=box.scrollHeight;coach22.conversation160.push({role,content,at:Date.now()});}
function coachChatRestore160(){coach22.conversation160=Array.isArray(coach22.conversation160)?coach22.conversation160:[];const rows=coach22.conversation160;if(!rows.length){coachChatAdd160('assistant','Hey! Ik ben je DartVibes Coach. Je kunt gewoon typen wat je merkt: bijvoorbeeld “ik gooi ongeveer 55 gemiddeld” of “ik ben slecht op dubbels”. Je hoeft niet eerst een 501-wedstrijd te spelen.');coachChatSave160();return;}for(const row of rows){const item=document.createElement('article');item.className='coachChatBubble160 '+(row.role==='user'?'user':'assistant');const who=document.createElement('small');who.textContent=row.role==='user'?'JIJ':'DARTVIBES COACH';const p=document.createElement('p');p.textContent=row.content;item.append(who,p);$('coachChatMessages160').append(item);}}
function coachChatReply160(raw){
 const msg=String(raw||'').trim(),low=msg.toLowerCase(),state=coach22.chatProfile160||(coach22.chatProfile160={});
 const avgMatch=low.match(/(?:gemiddeld|average|avg|gooi|zit op|rond de|ongeveer)\D{0,18}(\d{2,3}(?:[.,]\d+)?)/)||low.match(/\b(\d{2,3}(?:[.,]\d+)?)\s*(?:avg|average|gemiddeld)\b/);
 if(avgMatch){const avg=Number(avgMatch[1].replace(',','.'));if(avg>=10&&avg<=150)state.average=avg;}
 if(/dubbel|dubbels|finishing|finishen|uitgooien/.test(low))state.focus='dubbels';
 if(/scor|triples|triple|20.?en|twintig/.test(low))state.focus='scoring';
 if(/allebei|alles|allround|overal|compleet/.test(low))state.focus='allround';
 const timeMatch=low.match(/\b(\d{1,2})\s*(?:min|minuten|uur|u)\b/);
 if(timeMatch){let n=Number(timeMatch[1]);if(/uur|\bu\b/.test(low))n*=60;if(n>=5&&n<=180)state.minutes=n;}
 if(/^(hoi|hallo|hey|yo|goedemorgen|goedenavond)[!. ]*$/.test(low))return 'Hey! Waar wil je aan werken vandaag? Je mag je gemiddelde noemen, vertellen waar je moeite mee hebt, of allebei.';
 if(/\b(maak|geef|bouw).*(plan|schema)|trainingsplan|schema maken/.test(low)||state.focus&&state.minutes){
   if(!state.focus)return 'Zeker. Waar wil je vooral aan werken: dubbels, scoring of een beetje van alles?';
   if(!state.minutes)return 'Helder. Hoe lang dart je ongeveer op een dag? Dan maak ik een plan dat bij die tijd past.';
 }
 if(state.focus&&!state.minutes)return 'Duidelijk, dan richten we ons op '+state.focus+'. Hoe lang dart je ongeveer op een dag? Dan maak ik een haalbaar trainingsplan.';
 if(state.minutes&&!state.focus)return 'Ik heb '+state.minutes+' minuten per dag genoteerd. Wat wil je vooral verbeteren: dubbels, scoring of allround?';
 if(state.focus&&state.minutes){
   const mins=state.minutes,avg=state.average?Math.round(state.average):null,focus=state.focus;
   const warm=Math.max(3,Math.round(mins*.15)),main=Math.round(mins*.4),finish=Math.max(5,mins-warm-main);
   const mainTask=focus==='dubbels'?'Dubbels: kies 3 vaste dubbels, speel per dubbel 10 gerichte pogingen en noteer raak/mis.':focus==='scoring'?'Scoring: wissel 20-segmenten, T19 en T18 af in korte blokken; houd je beurten bij.':'Afwisselen: scoringblok, gericht dubbelblok en een korte checkout-ladder.';
   state.plan160={minutes:mins,focus,average:avg,created:Date.now()};
   return 'Jouw plan voor ongeveer '+mins+' minuten per dag'+(avg?' (je gaf '+avg+' gemiddeld door)':'')+':\n\n1. '+warm+' min — rustig ingooien en ritme vinden.\n2. '+main+' min — '+mainTask+'\n3. '+finish+' min — checkout-oefening: kies haalbare finishes en speel ze rustig uit.\n\nDoe dit in 3 gevarieerde sessies per week en neem rust wanneer je arm of schouder vermoeid voelt. Houd per sessie één ding bij: wat ging beter?';
 }
 if(/^(55|\d{2,3})([,\.]\d+)?$/.test(low)){const n=Number(low.replace(',','.'));if(n>=10&&n<=150){state.average=n;return 'Ik noteer '+n+' gemiddeld als jouw eigen inschatting. Wat wil je vooral verbeteren: dubbels, scoring of allround?';}}
 if(state.average&&!state.focus)return 'Ik noteer '+state.average+' gemiddeld. Dat is genoeg om te starten; je hoeft geen wedstrijdstatistieken te hebben. Waar wil je vooral aan werken: dubbels, scoring of allround?';
 if(state.focus)return 'Ik heb '+state.focus+' als aandachtspunt genoteerd. Hoe lang dart je ongeveer op een dag?';
 return 'Vertel maar wat je merkt aan je spel. Bijvoorbeeld “ik gooi 55 gemiddeld”, “mijn dubbels zijn slecht” of “ik wil constanter scoren”. Ik kan ook zonder wedstrijdstatistieken met je meedenken.';
}
function coachChatSend160(){const input=$('coachChatInput160'),raw=input.value.trim();if(!raw)return;coachChatAdd160('user',raw);input.value='';const reply=coachChatReply160(raw);coachChatAdd160('assistant',reply);coachChatSave160();}
$('coachChatSend160').onclick=coachChatSend160;
$('coachChatInput160').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();coachChatSend160();}});
$('coachChatClear160').onclick=()=>{coach22.conversation160=[];coach22.chatProfile160={};$('coachChatMessages160').replaceChildren();coachChatRestore160();coachChatSave160();};
coachChatRestore160();

$('prepSave').onclick=()=>{coach22.prep={date:uVal('prepDate'),minutes:clampInt(uVal('prepMinutes'),5,90,20)};saveCoach22();renderCoach22();};
$('playlistAdd').onclick=()=>{const id=uVal('playlistChoice');if(id&&coach22.playlist.length<20)coach22.playlist.push(id);saveCoach22();renderCoach22();};
$('playlistClear').onclick=()=>{coach22.playlist=[];saveCoach22();renderCoach22();};
$('playlistNext').onclick=()=>{const id=coach22.playlist.shift();if(id){coach22.playlist.push(id);saveCoach22();openLibrary(id);}};
function random22(){const list=visibleLibrary22().filter(g=>g[4]!=='tool'&&g[2]!==5);if(list.length)openLibrary(list[Math.floor(Math.random()*list.length)][0]);}
$('randomTraining').onclick=random22;$('randomQuick').onclick=random22;
$('favoriteQuick').onclick=()=>{onlyFavorites22=!onlyFavorites22;libraryGroup=-1;$('favoriteQuick').textContent=onlyFavorites22?'Alle games':'Favorieten';renderLibrary();};
$('warmupStart').onclick=()=>{openUnified22('target22');$('uTarget').value='S20';$('uCount').value=9;configureU();};
$('averageStart').onclick=()=>{openUnified22('x01');uAverageGoal=Number(lab.goal?.avg)||60;$('uFormatHint').textContent='Doelgemiddelde '+uAverageGoal+' per leg.';};
$('comebackStart').onclick=()=>{openUnified22('x01');$('uOpp').value='bot';$('uHandicap').checked=true;$('uOwnScore').value=501;$('uOtherScore').value=301;configureU();};
$('suddenStart').onclick=()=>{openUnified22('x01');$('uHandicap').checked=true;$('uOwnScore').value=40;$('uOtherScore').value=40;configureU();};
function renderAnalytics22(){
  const rows=coach22.logs,allDarts=rows.reduce((s,r)=>s+r.darts,0),bounces=rows.reduce((s,r)=>s+r.bounces,0),visits=rows.flatMap(r=>r.visits||[]),aims=rows.flatMap(r=>r.aims||[]);
  const aimCounts={};for(const a of aims){const k=a.target+' → '+a.hit;aimCounts[k]=(aimCounts[k]||0)+1;}
  const misses=Object.entries(aimCounts).filter(([k])=>{const [a,b]=k.split(' → ');return a!==b;}).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const xrows=rows.filter(r=>r.kind==='x01'),opp=xrows.reduce((s,r)=>s+r.opportunities,0);
  const textLines=['Nieuw geregistreerd: '+allDarts+' darts · '+bounces+' bounce-outs · '+Math.round(rows.reduce((s,r)=>s+r.duration,0)/60)+' actieve minuten','Scoring: '+visits.filter(v=>v.score<40).length+' beurten <40 · '+visits.filter(v=>v.score>=60).length+' beurten ≥60','Leg breakdown: '+xrows.reduce((s,r)=>s+r.scoringDarts,0)+' scoringdarts · '+xrows.reduce((s,r)=>s+r.setupDarts,0)+' setupdarts · '+xrows.reduce((s,r)=>s+r.finishDarts,0)+' finishingdarts','Geregistreerde kansen op dubbel/bull: '+opp,'Miss Analysis: '+(misses.length?misses.map(([k,n])=>k+' ('+n+')').join(' · '):'Vul bij per-pijl invoer ook je doelvak in.')];
  $('analysis22').replaceChildren(...textLines.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
  const activities=[...new Map([...history,...rows,...(lab.drills||[]),...(ext.results||[])].map(r=>[r.id||r,r])).values()];
  activityCalendar($('calendar22'),activities);
  const recentFinishes=xrows.filter(r=>r.checkout>0).slice(0,10);
  if(recentFinishes.length){
    const details=document.createElement('details'),title=document.createElement('summary');
    title.textContent='Laatste tien finishes';details.append(title);
    for(const row of recentFinishes){const line=document.createElement('p');line.textContent=row.date+' · '+row.checkout+' uit · '+row.opponent;details.append(line);}
    $('analysis22').append(details);
  }
  const gears={};for(const r of xrows){if(!r.gear)continue;const a=gears[r.gear]||(gears[r.gear]={points:0,darts:0});a.points+=r.score;a.darts+=r.darts;}
  $('gear22').textContent=Object.entries(gears).map(([g,a])=>g+' · '+(3*a.points/a.darts).toFixed(1)+' avg').join(' · ')||'Vul je dartset in voor je volgende wedstrijd.';
  for(const id of ['compareA','compareB']){const selected=$(id).value;$(id).replaceChildren(...xrows.map(r=>new Option(r.date+' · '+r.opponent+' · '+r.darts+' darts',r.id)));if([...$(id).options].some(o=>o.value===selected))$(id).value=selected;}
  compare22();renderExtraAnalytics22(xrows,rows);
}
function compare22(){const a=coach22.logs.find(r=>r.id===uVal('compareA')),b=coach22.logs.find(r=>r.id===uVal('compareB'));$('compare22').textContent=a&&b&&a.darts&&b.darts?'A '+(3*a.score/a.darts).toFixed(2)+' avg · B '+(3*b.score/b.darts).toFixed(2)+' avg · verschil '+(3*a.score/a.darts-3*b.score/b.darts).toFixed(2):'Speel eerst X01-wedstrijden.';}
$('compareA').onchange=compare22;$('compareB').onchange=compare22;
$('backupExport').onclick=()=>{
  const data={version:22,prefs,coach:coach22,training62:readLocal(storageKey()+'-training62',[])};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='dartvibes-local-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
$('backupImport').onchange=async()=>{
  try{
    const f=$('backupImport').files[0];if(!f||f.size>3000000)throw Error('Bestand ontbreekt of is groter dan 3 MB.');
    const data=JSON.parse(await f.text());if(data.version!==22||!Array.isArray(data.coach?.logs)||!Array.isArray(data.coach?.favorites)||!Array.isArray(data.coach?.playlist))throw Error('Geen passende DartVibesNL-back-up.');
    if(!confirm('Lokale 2.2-logboeken en playlists uit dit bestand herstellen? Cloudhistorie blijft intact.'))return;
    const validLogs=data.coach.logs.filter(r=>r&&typeof r.id==='string'&&typeof r.date==='string'&&typeof r.kind==='string'&&Number.isFinite(r.darts)&&r.darts>=0&&Number.isFinite(r.score)&&Array.isArray(r.visits)&&Array.isArray(r.aims)&&r.visits.every(v=>Number.isFinite(v.score)&&Number.isFinite(v.n))&&r.aims.every(v=>typeof v.target==='string'&&typeof v.hit==='string')).slice(0,250);
    coach22={...coach22,logs:validLogs,favorites:data.coach.favorites.filter(x=>typeof x==='string'&&entry21(x)),playlist:data.coach.playlist.filter(x=>typeof x==='string'&&entry21(x)).slice(0,20)};
    if(data.prefs&&typeof data.prefs==='object'){for(const k of ['first','second','favorite','accent','botName','botStyle'])if(typeof data.prefs[k]==='string'&&data.prefs[k].length<=50)prefs[k]=data.prefs[k];savePreferences();}
    if(Array.isArray(data.training62)){const valid=data.training62.filter(r=>r&&typeof r.id==='string'&&typeof r.date==='string'&&r.kind==='121'&&Array.isArray(r.rounds)&&r.rounds.every(t=>Number.isInteger(t.target)&&t.target>=2&&t.target<=170&&typeof t.win==='boolean'&&Number.isInteger(t.darts)&&t.darts>0&&t.darts<=12)).slice(0,250).map(r=>({...r,...checkoutSummary62(r.rounds)}));const old=readLocal(storageKey()+'-training62',[]);writeLocal(storageKey()+'-training62',[...new Map([...old,...valid].map(r=>[r.id,r])).values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,250));}saveCoach22();loadPreferences();renderCoach22();$('backupStatus').textContent='Lokale logboeken en voorkeuren hersteld.';
  }catch(e){$('backupStatus').textContent='Import mislukt: '+String(e.message||e);}
};
$('bugCopy').onclick=()=>feedback152($('bugText').value);

function renderMomentum22(g){
  const box=$('momentum22');box.replaceChildren();
  if(g.kind!=='x01'){box.textContent='Beschikbaar voor X01.';return;}
  g.players.forEach(p=>{
    const row=document.createElement('p'),scores=p.visits.slice(-5).map(v=>v.score);
    row.textContent=p.name+' · laatste beurten '+(scores.join(' / ')||'—')+(scores.length?' · '+Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+' punten per beurt':'');box.append(row);
  });
}
function renderExtraAnalytics22(xrows,rows){
  const finished=xrows.filter(r=>r.win&&r.checkout>0);
  $('checkoutHistory22').textContent=finished.length?finished.slice(0,15).map(r=>r.checkout+' ('+r.date+')').join(' · ')+' · gemiddelde finishingfase (≤50 bij begin pijl): '+(finished.reduce((a,r)=>a+r.finishDarts,0)/finished.length).toFixed(1)+' darts':'Nog geen X01-finishes geregistreerd.';
  const opponents={};for(const r of xrows){if(r.opponent==='Solo')continue;const a=opponents[r.opponent]||(opponents[r.opponent]={games:0,wins:0,points:0,darts:0});a.games++;a.wins+=Number(r.win);a.points+=r.score;a.darts+=r.darts;}
  $('scout22').replaceChildren(...Object.entries(opponents).map(([name,a])=>{const p=document.createElement('p');p.textContent=name+' · '+a.wins+'/'+a.games+' gewonnen legs · jouw avg '+(a.darts?(3*a.points/a.darts).toFixed(1):'—');return p;}));
  if(!Object.keys(opponents).length)$('scout22').textContent='Speel eerst tegen een vaste tegenstander.';
  const unique=new Map([...history,...rows].map(r=>[r.id,r])),darts=[...unique.values()].reduce((s,r)=>s+(r.darts||0),0),maxes=history.reduce((s,r)=>s+r.maxes,0),xp=unique.size*10;
  $('milestones22').textContent=xp+' trainings-XP · '+darts+' geregistreerde darts · '+maxes+' × 180 · '+(maxes>=100?'100 × 180 bereikt!':'Volgende 180-mijlpaal: '+([1,5,10,25,50,100].find(n=>n>maxes)||100));
}
$('pressureDoublesStart').onclick=()=>{openUnified22('x01');$('uOpp').value='bot';$('uHandicap').checked=true;$('uOwnScore').value=hitValue(prefs.first||'D20');$('uOtherScore').value=40;$('uOut').value='double';configureU();};
$('finishingSchoolStart').onclick=()=>{openLibrary('random');$('randomRange').value='all';$('randomDarts').value='3';resetRandom();start();};
$('rouletteStart').onclick=()=>{openLibrary('random');resetRandom();start();};
$('rivalStart').onclick=()=>{openUnified22('x01');$('uOpp').value='bot';$('uAutoBot').checked=true;$('uOther').value=prefs.botName||'Rival';configureU();};

$('studioBack').onclick=()=>navigate('home');
const studioSections=[
 ['Spel', ['uKind','uStart','uCustomStart','uCricket','uCricketStart63','uCricketEnd63','uClock','uClockStart63','uClockEnd63','uBull','uTarget','uCount']],
 ['Spelers',['uOpp','uBotLevel','uCustomAvg','uName','uOther']],
 ['Wedstrijd',['uFormat','uLegs','uStarter','uBullWinner']],
 ['Extra instellingen',['uSetFormat63','uSets','uIn','uOut','uAutoBot','uBotStyle','uHandicap','uOwnScore','uOtherScore','uPartner','uOtherPartner','uInput','uGear','uArena63']]
];
for(const [title,ids] of studioSections){
 const sec=document.createElement(title==='Extra instellingen'?'details':'section');sec.className='studioSection';
 const head=document.createElement(title==='Extra instellingen'?'summary':'h3');head.textContent=title;sec.append(head);
 for(const id of ids){const el=$(id);if(el)sec.append(el.closest('label'));}
 $('unifiedSettings').append(sec);
}
const buttonOptions={uStart:['custom','301','501','701'],uOpp:['solo','bot','friend'],uFormat:['first','best'],uIn:['straight','double'],uOut:['double','master','straight'],uCricket:['cricket','tactics','custom'],uClock:['all','S','D','T'],uInput:['number','board','buttons']};
function refreshChips(){
 for(const [id,values] of Object.entries(buttonOptions)){
  const input=$(id);let group=input.parentElement.querySelector('.studioChips');
  if(!group){group=document.createElement('div');group.className='studioChips';input.after(group);input.classList.add('chipSelect');}
  group.replaceChildren(...values.map(v=>{const btn=document.createElement('button');btn.type='button';btn.textContent=id==='uStart'&&v==='custom'?(parseStart40(uVal('uCustomStart'))??'170')+' ✎':({solo:'Solo',bot:'Dartbot',friend:'Vriend',first:'First to',best:'Best of',straight:id==='uIn'?'Straight In':'Straight Out',double:id==='uIn'?'Double In':'Double Out',master:'Master Out',cricket:'Cricket',tactics:'Tactics',all:'Alles',S:'Single',D:'Dubbel',T:'Triple',number:'Scorebord',board:'Dartbord',buttons:'Knoppen'})[v]||v;btn.classList.toggle('selected',input.value===v);btn.setAttribute('aria-pressed',String(input.value===v));btn.disabled=(id==='uOpp'&&v==='solo'&&uVal('uKind')==='cricket')||(id==='uInput'&&v==='number'&&uVal('uKind')!=='x01');btn.onclick=()=>{input.value=v;input.dispatchEvent(new Event('change'));refreshChips();if(id==='uStart'&&v==='custom'){$('uCustomStart').focus();$('uCustomStart').select();}};return btn;}));
 }
 for(const sec of $('unifiedSettings').children){sec.hidden=![...sec.querySelectorAll('label')].some(l=>!l.hidden);}
}
const oldConfigureU=configureU;
configureU=function(){oldConfigureU();refreshChips();};
for(const id of ['uKind','uOpp','uHandicap','uFormat','uLegs','uStarter','uCricket','uClock','uInput'])$(id).addEventListener('change',refreshChips);
// Playing state is set only after valid match creation.
$('uResume').addEventListener('click',()=>$('unifiedPanel').classList.add('playing22'));
const edit=document.createElement('button');edit.id='edit86';edit.textContent='Wedstrijdinstellingen';edit.className='studioBack';edit.onclick=()=>$('unifiedPanel').classList.remove('playing22');$('uGame').prepend(edit);

/* Consistent page layout and Cricket strategy. */
function cricketAim23(targets,p,o){
  const marks=n=>p.marks[n]||0,opp=n=>o.marks[n]||0,worth=n=>n==='Bull'?50/3:n;
  const need=targets.filter(n=>marks(n)<3);
  const scoreable=targets.filter(n=>marks(n)===3&&opp(n)<3);
  const best=list=>list.slice().sort((a,b)=>worth(b)-worth(a))[0];
  const behind=p.points<o.points;
  let t;
  if(behind&&scoreable.length)t=best(scoreable);
  else if(behind&&need.some(n=>opp(n)<3))t=best(need.filter(n=>opp(n)<3));
  else if(need.length)t=need.slice().sort((a,b)=>(opp(b)===3?100:0)+worth(b)-(opp(a)===3?100:0)-worth(a))[0];
  else t=best(scoreable);
  if(t===undefined)return 'Mis';
  const remaining=3-marks(t);
  if(t==='Bull')return remaining===1&&opp(t)===3?'25':'Bull';
  return opp(t)===3&&remaining>0?(remaining===1?'S':remaining===2?'D':'T')+t:'T'+t;
}
function cricketScoreboard23(targets,players,active){
  const table=document.createElement('table');table.className='cricketTable cricketStudio';
  const head=document.createElement('thead'),header=document.createElement('tr');
  for(const [i,name] of ['Doel',...players.map(p=>p.name)].entries()){
    const th=document.createElement('th');th.textContent=name;th.scope='col';if(i===active+1)th.className='activeColumn';header.append(th);
  }
  head.append(header);table.append(head);
  const body=document.createElement('tbody');
  for(const t of targets){
    const row=document.createElement('tr'),closed=players.every(p=>(p.marks[t]||0)===3);
    row.classList.toggle('closedNumber',closed);
    const target=document.createElement('th');target.scope='row';target.textContent=t;row.append(target);
    players.forEach(p=>{
      const cell=document.createElement('td'),n=p.marks[t]||0;
      cell.setAttribute('aria-label',p.name+': '+n+' van 3 marks');
      const dots=document.createElement('span');dots.className='cricketDots';
      for(let i=0;i<3;i++){const dot=document.createElement('i');dot.className=i<n?'filled':'';dots.append(dot);}
      const g=coach22.match;
      if(p===players[active]&&g?.players===players&&!g.paused&&!g.legDone&&!p.bot&&!closed&&g.input!=='board'){
        const mark=button30('',()=>{const hit=t==='Bull'?'25':cricketRing24+t;cricketRing24='S';uManual(hit);});
        mark.setAttribute('aria-label',p.name+' · '+t+' · '+n+' turven · treffer invoeren');mark.append(dots);cell.append(mark);
      }else cell.append(dots);
      if(n===3){const tag=document.createElement('small');tag.textContent='DICHT';cell.append(tag);}row.append(cell);
    });
    body.append(row);
  }
  table.append(body);return table;
}
function renderVisitChips23(hits){
  const root=$('uVisitChips');root.replaceChildren();
  for(let i=0;i<3;i++){const box=document.createElement('div'),label=document.createElement('small'),value=document.createElement('b');label.textContent='PIJL '+(i+1);value.textContent=hits[i]||'—';box.append(label,value);root.append(box);}
}
function showToolLibrary23(){
  navigate('lab');$('lab').classList.remove('singlePanel');$('labGrid').hidden=true;$('toolLibrary').hidden=false;$('labPageTitle').textContent='Tools';
  const root=$('toolLibrary');root.replaceChildren();
  for(const game of visibleLibrary22().filter(g=>g[4]==='tool')){
    const button=document.createElement('button'),title=document.createElement('b'),desc=document.createElement('span');
    button.className='toolCard';title.textContent=game[1];desc.textContent=game[3];button.append(title,desc);button.onclick=()=>openLibrary(game[0]);root.append(button);
  }
}
$('labBack').onclick=()=>navigate('home');
function wrap23(nodes,cls){
  const box=document.createElement('div');box.className=cls;
  const first=nodes.find(Boolean);if(!first)return box;first.before(box);
  nodes.filter(Boolean).forEach(n=>box.append(n));return box;
}
function section23(title,nodes){
  const box=wrap23(nodes,'studioSection commonSection');const heading=document.createElement('h3');heading.textContent=title;box.prepend(heading);return box;
}
function statsPage23(){
  const stats=$('stats'),summary=$('summary'),records=$('personalRecords'),chart=$('progressChart').parentElement,advanced=$('advancedStats'),form=$('formStats'),h2h=$('h2h'),analysis=$('analysis22').parentElement;
  const overview=wrap23([summary,records.previousElementSibling,records,chart.previousElementSibling,chart,advanced.previousElementSibling,advanced,form,h2h,$('monthlyRecap')],'statsPage');
  const more=wrap23([$('scoreDistribution'),$('doubleStats21'),analysis],'statsPage');
  const achievements=wrap23([$('badges').previousElementSibling,$('badges'),$('historyTitle23'),$('historySearch23').closest('label'),$('historyStart23').closest('label'),$('historyRule23').closest('label'),$('history'),$('storageDescription').parentElement],'statsPage');
  const exports=wrap23([$('matchCard').parentElement,$('exportStats').parentElement,$('exportStatus')],'statsPage');
  const pages=[['Overzicht',overview],['Analyse',more],['Geschiedenis',achievements],['Export',exports]];
  const tabs=$('statsTabs');
  pages.forEach(([name,page],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{pages.forEach(([_,p],k)=>p.hidden=k!==i);[...tabs.children].forEach((el,k)=>el.classList.toggle('chosen',k===i));};tabs.append(b);page.hidden=i!==0;if(i===0)b.classList.add('chosen');});
}
statsPage23();
function groupGamePanels23(){
  const extra=$('extraGamePanel');
  const setup=section23('Spelinstellingen',[$('extraOpponentLabel'),$('extraLevelLabel'),$('extraNamesLabel'),$('handicapSettings'),$('extraStart')]);
  const history=wrap23([$('extraHistory').previousElementSibling,$('extraHistory')],'commonSection studioSection');
  const drill=$('drillKind').closest('section');
  section23('Training instellen',[$('drillKind').closest('label'),$('customDrillSettings'),$('drillStart')]);
  const coach=$('coachPanel');
  section23('Toernooi voorbereiden',[$('prepDate').closest('label'),$('prepMinutes').closest('label'),$('prepSave'),$('prepPlan')]);
  section23('Trainingsplaylist',[$('playlistChoice').closest('label'),$('playlistAdd').parentElement,$('playlistList')]);
  section23('Training starten',['warmupStart','averageStart','comebackStart','suddenStart','pressureDoublesStart','finishingSchoolStart','rouletteStart','rivalStart'].map($));
  const career=$('careerStart').closest('section');
  section23('Carrière',[$('careerRank'),$('careerProgress'),$('careerStart')]);
  section23('Extra dartspellen',[$('worldStart'),$('worldProgress'),$('leagueStart'),$('leagueProgress'),$('survivalStart'),$('survivalProgress')]);
  section23('Prijzen & Ghost Mode',[$('trophies').previousElementSibling,$('trophies'),$('ghostSelect').previousElementSibling.previousElementSibling,$('ghostSelect').previousElementSibling,$('ghostSelect'),$('ghostStart')]);
  section23('Instellingen',[$('calcScore').closest('label'),$('calcDarts').closest('label'),$('calcRun'),$('calcResult')]);
  section23('Gegevens beheren',[$('backupExport'),$('backupImport').closest('label'),$('backupStatus')]);
  section23('Feedback',[$('bugText').closest('label'),$('bugCopy')]);
}
groupGamePanels23();
function applyMatchLayout23(){
  const g=coach22.match,kind=uVal('uKind'),playing=$('unifiedPanel').classList.contains('playing22');
  $('unifiedPanel').classList.toggle('matchLive',playing);
  $('labPageTitle').textContent=kind==='x01'?'X01':kind==='cricket'?'Cricket / Tactics':kind==='clock'?'Around the Clock':'Target Practice';
}
$('uStartGame').addEventListener('click',applyMatchLayout23);
$('uResume').addEventListener('click',applyMatchLayout23);
$('uKind').addEventListener('change',applyMatchLayout23);

/* Quality update: scores are visit totals, not fabricated dart locations. */
const quality23={language:readLocal('dartvibesnl-language',null),confirm180:readLocal('dartvibesnl-confirm180',true),require:readLocal('dartvibesnl-require',true),speed:readLocal('dartvibesnl-botspeed',1667),large:readLocal('dartvibesnl-large',false),contrast:readLocal('dartvibesnl-contrast',false)};
const isEn23=()=>quality23.language==='en';
const tr23=(nl,en)=>isEn23()?en:nl;
const matchPrefIds23=['uStart','uCustomStart','uOpp','uFormat','uLegs','uSets','uIn','uOut','uStarter','uInput','uBotLevel','uBotStyle','uClock','uCricket','uBull','uHandicap','uOwnScore','uOtherScore','uName','uOther','uPartner','uOtherPartner','uGear','uAutoBot','uCustomAvg','uSetFormat63','uArena63','uKind','uClockStart63','uClockEnd63','uCricketStart63','uCricketEnd63'];
function saveMatchPrefs23(){
  const prefs={};for(const id of matchPrefIds23){const e=$(id);prefs[id]=e.type==='checkbox'?e.checked:e.value;}
  writeLocal(storageKey()+'-matchPrefs23',prefs);
}
function loadMatchPrefs23(){
  const prefs=readLocal(storageKey()+'-matchPrefs23',{});if(prefs.uStart==='201'){prefs.uStart='custom';prefs.uCustomStart=prefs.uCustomStart||'170';}for(const id of matchPrefIds23){const e=$(id);if(prefs[id]===undefined)continue;if(e.type==='checkbox')e.checked=!!prefs[id];else e.value=String(prefs[id]);}
  if(!prefs.uInput||!uVal('uInput'))$('uInput').value='number';
  configureU();
}
for(const id of matchPrefIds23)$(id).addEventListener('change',()=>{saveMatchPrefs23();configureU();});
$('uCustomStart').addEventListener('input',()=>{const n=parseStart40(uVal('uCustomStart'));$('uCustomStartError').textContent=n===null?'Kies een heel getal van 2 t/m 1001.':'';});
function appendRequire23(calls,rest){
  if(quality23.require&&checkoutRoute(rest,3))calls.push('You require '+scoreWords(rest).replace(/[.!]$/,''));
}
function require23(rest){if(prefs40().silent)return;const calls=[];appendRequire23(calls,rest);if(calls.length)announce(calls);}
function requireU23(g){
 const visit=pendingFlight91(g);
 if(visit){visit.require=true;return;}
 if(g.kind==='x01'&&!g.legDone&&!g.players[g.active].bot&&!prefs40().silent){if(matchPoint30(g,g.active)&&g.pointAnnounced31!==g.legNo+':'+g.active){g.pointAnnounced31=g.legNo+':'+g.active;announce(['Match point!']);}if(g.ruleIn!=='double'||g.players[g.active].opened)require23(g.players[g.active].rest);}}
// A single speech queue avoids cancelling the player call when the bot responds.
let pendingSpeech23=[],speaking23=false;
const originalStop23=stopCaller;
stopCaller=function(){pendingSpeech23=[];speaking23=false;originalStop23();};
announce=function(parts){
  if(!callerEnabled||!parts.length)return;
  pendingSpeech23=queue61(pendingSpeech23,parts);
  $('callerStatus').textContent='Caller: '+parts.join('. ');
  if(speaking23)return;
  const generation=callGeneration;
  function next(){
    if(generation!==callGeneration||!callerEnabled){speaking23=false;return;}
    const part=pendingSpeech23.shift();if(!part){speaking23=false;return;}
    speaking23=true;
    const max=/^one hundred and eighty[!.]?$/i.test(part.trim()),shot=/game shot/i.test(part);
    if(callerStyle==='arena'&&(max||shot)){arenaSound(max);showArena(max?'180!':'GAME SHOT!',max?'MAXIMUM':'CHECKOUT');}
    speakPart(part,generation,next);
  }
  next();
};
function setQuality23(){
  ensureSpeed87(quality23.speed);
  $('appLanguage').value=quality23.language||'nl';
  $('confirm180Setting').checked=quality23.confirm180;$('requireSetting').checked=quality23.require;$('botSpeedSetting').value=String(quality23.speed);
  $('largeTextSetting').checked=quality23.large;$('contrastSetting').checked=quality23.contrast;
  $('callerGlobal').checked=callerEnabled;$('callerGlobalVolume').value=callerVolume;
  $('callerRate27').value=String(readLocal('dartvibesnl-caller-rate27',1.22));$('callerVoice27').value=callerVoice;
  $('crowd23').value=readLocal('dartvibesnl-crowd',65);$('effects23').value=readLocal('dartvibesnl-effects',65);$('checkoutStyle23').value=readLocal('dartvibesnl-checkout-style','safe');
  document.documentElement.classList.toggle('large23',quality23.large);document.documentElement.classList.toggle('contrast23',quality23.contrast);
}
for(const [id,key,storage] of [['confirm180Setting','confirm180','confirm180'],['requireSetting','require','require'],['largeTextSetting','large','large'],['contrastSetting','contrast','contrast'],['botSpeedSetting','speed','botspeed']]){
  $(id).onchange=()=>{quality23[key]=$(id).type==='checkbox'?$(id).checked:Number($(id).value);writeLocal('dartvibesnl-'+storage,quality23[key]);setQuality23();};
}
$('callerGlobal').onchange=()=>{callerEnabled=$('callerGlobal').checked;writeLocal('dartvibesnl-caller',callerEnabled);if(!callerEnabled)stopCaller();updateCaller();};
$('callerGlobalVolume').oninput=()=>{callerVolume=Number($('callerGlobalVolume').value);$('callerVolume').value=callerVolume;writeLocal('dartvibesnl-caller-volume',callerVolume);};
$('callerGlobalTest').onclick=()=>announce(['One hundred and eighty!','You require one hundred and fifty','Game shot!']);
$('callerToggle').addEventListener('click',()=>{$('callerGlobal').checked=callerEnabled;});
$('callerVolume').addEventListener('input',()=>{$('callerGlobalVolume').value=callerVolume;});
function connection23(){$('connection23').textContent='LOKALE EDITIE';$('connection23').classList.remove('offline23');}
window.addEventListener('online',connection23);window.addEventListener('offline',connection23);connection23();
let confirmAction23=null;
function openConfirm23(score,finish,available,callback,opts={}){
  confirmAction23=callback;
  $('confirmKicker').textContent=finish?'GAME SHOT':'MAXIMUM';$('confirmScore').textContent=String(score);
  $('confirmPrompt').textContent=finish?tr23('Bevestig je finish.','Confirm your checkout.'):tr23('Bevestig je 180.','Confirm your 180.');
  $('confirmFinishFields').hidden=!finish&&!opts.open;
  $('confirmUsedLabel').hidden=!finish;$('confirmDoubleLabel').hidden=true;$('confirmOpenLabel').hidden=!opts.open;$('confirmOpened').checked=false;
  $('confirmUsed').replaceChildren(...Array.from({length:available},(_,i)=>new Option(String(i+1),String(i+1))));
  const legal=finish?Array.from({length:available},(_,i)=>i+1).filter(n=>possibleVisit23(score,n,'straight',opts.rule||'double',true)):Array.from({length:available},(_,i)=>i+1);if(legal.length){$('confirmUsed').replaceChildren(...legal.map(n=>new Option(String(n),String(n))));$('confirmUsed').value=String(legal.includes(opts.used)?opts.used:legal[0]);}$('confirmUsedLabel').hidden=!finish||legal.length===1;
  updateConfirmAttempts23();$('confirmError').textContent='';
  $('confirm23').showModal();
}
function updateConfirmAttempts23(){
  const n=Number($('confirmUsed').value),old=1;
  $('confirmAttempts').replaceChildren(...Array.from({length:n+1},(_,i)=>new Option(String(i),String(i))));
  $('confirmAttempts').value=String(Math.min(n,Math.max(1,old)));
}
$('confirmUsed').onchange=updateConfirmAttempts23;
$('confirmCancel').onclick=()=>{confirmAction23=null;$('confirm23').close();};
$('confirm23').addEventListener('cancel',()=>{confirmAction23=null;});
$('confirmAccept').onclick=()=>{
  if(!confirmAction23)return;
  const error=confirmAction23(Number(uVal('confirmUsed')),Number(uVal('confirmAttempts')),uCheck('confirmOpened'));
  if(error){$('confirmError').textContent=error;return;}
  confirmAction23=null;$('confirm23').close();
};
const legalValues23=[...new Set(uNames().map(hitValue))];
const finishValues23=rule=>[...new Set(uNames().filter(h=>h!=='Mis'&&xFinish(h,rule)).map(hitValue))];
const routeMemo23=new Map();
function possibleVisit23(score,n,ruleIn,ruleOut,finish){
  const key=[score,n,ruleIn,ruleOut,finish].join(':');if(routeMemo23.has(key))return routeMemo23.get(key);
  let result=false;
  // Enumerate legal dart values. Before the opening double, thrown points are ignored.
  function visit(i,total,opened){
    if(total>score||result)return;
    if(i===n){if(total===score&&opened)result=true;return;}
    const last=i===n-1;
    if(!opened){
      if(!last||!finish)visit(i+1,total,false);
      for(const d of finishValues23('double'))if(!last||!finish||finishValues23(ruleOut).includes(d))visit(i+1,total+d,true);
    }else{
      const values=last&&finish?finishValues23(ruleOut):legalValues23;
      for(const v of values)visit(i+1,total+v,true);
    }
  }
  visit(0,0,ruleIn!=='double');
  if(routeMemo23.size>2000)routeMemo23.clear();routeMemo23.set(key,result);return result;
}
function uSnapshot23(){
  const g=coach22.match;uUndo.push({game:JSON.parse(JSON.stringify(g)),ids:coach22.logs.map(x=>x.id),heat:lab.heat.length,botHeat:v2.botHeat.length});
  if(uUndo.length>120)uUndo.shift();
}
function applyTotal23(score,n,attempts,opening,forceBust=false){
  const g=coach22.match,p=g?.players[g.active];
  if(!g||g.kind!=='x01'||g.done||g.legDone||g.paused||pendingFlight91(g)||p.bot||p.turn.length)return tr23('Wacht op je eigen beurt.','Wait for your turn.');
  const wasOpen=p.opened||g.ruleIn==='straight',finish=score===p.rest&&!forceBust,ruleIn=wasOpen?'straight':'double';
  if(!Number.isInteger(score)||score<0||score>180)return tr23('Ongeldige score.','Invalid score.');
  if(!forceBust&&(!finish&&n!==3||!possibleVisit23(score,n,opening||wasOpen?ruleIn:'straight',g.ruleOut,finish)))return tr23('Onmogelijke score met dit aantal darts.','Impossible score for this number of darts.');
  if(!forceBust&&!wasOpen&&!opening&&score!==0)return tr23('Bevestig eerst de openingsdubbel.','Confirm the opening double first.');
  if(finish&&g.ruleOut==='double'&&attempts<1)return tr23('Een dubbelcheckout heeft minstens één dubbelpoging.','A double checkout requires at least one double attempt.');
  if(settings30.vibration64&&(finish||score===180)&&!forceBust)navigator.vibrate?.([25,45,25]);
  uSnapshot23();uUndo.at(-1).entered=forceBust?'':String(score);const before=p.rest;
  if(g.ruleIn==='double'&&!wasOpen)p.openVisits31=(p.openVisits31||0)+1;
  p.opened=wasOpen||opening;
  const bust=forceBust||before-score<0||(before-score===1&&g.ruleOut!=='straight');
  if(bust){p.opened=wasOpen;n=3;score=0;}
  const camera13=!user&&g.active===0&&!p.partner&&!g.scenario63&&g.ruleIn==='straight'?bookedCapture(cameraPending13,cameraKey13(g),score,n,bust):null;cameraPending13=null;
  p.rest-=score;p.points+=score;p.darts+=n;p.turnNo++;
  if(score===180)p.maxes++;if(score>=100)p.tons++;
  if(p.firstDarts<9){p.firstDarts+=n;p.firstPoints+=score;}
  if(before>170)p.scoringDarts+=n;else if(before>50)p.setupDarts+=n;else p.finishDarts+=n;
  p.doubleAttempts=(p.doubleAttempts||0)+Math.min(n,attempts||0);
  p.doubleHits=(p.doubleHits||0)+(finish&&g.ruleOut==='double'?1:0);
  p.opportunities+=Math.min(n,attempts||0);
  p.visits.push({score,n,double:finish&&g.ruleOut==='double',hits:[],rest:p.rest,restBefore:before,bust,attempts:attempts||0,opening:!!opening,...(camera13?{camera13}:{})});trackVisit30(g,p,p.visits.at(-1));
  g.humanTurn=[];g.last=[];g.message=bust?'Bust · no score':tr23('Score ','Score ')+score;
  $('uTotal').value='';$('uAttempts').value='';$('uDoubleOpen').checked=false;
  if(!finish||bust)announce([bust?'Bust. No score':scoreWords(score)]);
  if(finish&&!bust){p.checkoutScore=score;uFinishLeg(g,g.active);}else{uAdvance(g);const message=g.message;runUBot();if(!g.legDone){g.message=message;requireU23(g);}}
  saveCoach22();renderU();return '';
}
function submitTotal23(forceBust=false){
  const g=coach22.match,p=g?.players[g.active],raw=$('uTotal').value.trim(),score=forceBust||raw===''?0:Number(raw);
  if(!g||!p||g.kind!=='x01'||g.legDone||g.paused||pendingFlight91(g)||p.bot)return;
  if(!forceBust&&((raw&&!/^\d{1,3}$/.test(raw))||score>180)){$('uMessage').textContent=tr23('Voer een score tussen 0 en 180 in.','Enter a score from 0 to 180.');return;}
  const finish=!forceBust&&score===p.rest,opening=p.opened||g.ruleIn==='straight'||(score>0&&uCheck('uDoubleOpen'));
  if(finish&&!possibleVisit23(score,3,'straight',g.ruleOut,true)){
    $('uMessage').textContent='Geen geldige finish.';return;
  }
  if(finish||(!forceBust&&score===180&&quality23.confirm180)){
    openConfirm23(score,finish,3,(n,attempts)=>applyTotal23(score,finish?n:3,finish?attempts:0,opening),{rule:g.ruleOut,used:3});
    return;
  }
  const msg=applyTotal23(score,3,Number(uVal('uAttempts'))||0,opening,forceBust);if(msg)$('uMessage').textContent=msg;
}
$('uSubmitTotal').onclick=()=>submitTotal23();$('uBust').onclick=()=>submitTotal23(true);
$('uTotal').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitTotal23();}});
for(const key of ['1','2','3','4','5','6','7','8','9','C','0','⌫']){
  const b=document.createElement('button');b.type='button';b.textContent=key;b.onclick=()=>{const f=$('uTotal');f.value=key==='C'?'':key==='⌫'?f.value.slice(0,-1):(f.value+key).slice(0,3);};$('uKeys').append(b);
}
$('uRematch').onclick=()=>{const g=coach22.match;if(!g||!g.done)return;if(g.scenario63){restartMatch63(g);return;}const template=JSON.parse(JSON.stringify(g));template.id=newId();template.players=g.players.map(p=>uPlayer(p.name,p.start,p.partner,p.bot));template.legNo=1;template.active=template.starter;template.results=[];template.done=false;template.legDone=false;template.setEnded=false;template.paused=false;template.elapsed=0;template.started=Date.now();template.humanTurn=[];template.last=[];template.botTurn=[];template.botAims=[];template.botGain=0;template.botNewMarks=0;template.winner=null;template.timeline30=[];template.flash31='';template.pointAnnounced31='';template.message='Game on!';coach22.match=template;uUndo=[];runUBot();saveCoach22();renderU();announce(['Game on!']);requireU23(template);};
$('uCorrect').onclick=()=>{$('uUndo').click();$('uTotal').focus();};
let legacyConfirming23=false;
$('turnForm').addEventListener('submit',e=>{
  if(legacyConfirming23||boardSubmitting||state.done)return;
  const score=Number($('score').value),rest=mode==='pvp'?state.pvp.players[state.pvp.active].rest:state.rest;
  const finish=mode!=='score'&&$('score').value!==''&&score===rest;
  if(mode==='121'&&finish){e.preventDefault();e.stopImmediatePropagation();const max=Math.min(3,dartLimit()-state.darts);const n=Array.from({length:max},(_,i)=>i+1).find(n=>canFinish(score,n));if(!n){$('message').textContent='Ongeldige score!';return;}$('used').value=String(n);$('double').checked=true;$('doubleAttempts').value='1';legacyConfirming23=true;try{submit({preventDefault(){}});}finally{legacyConfirming23=false;}return;}if(!finish&&!(score===180&&quality23.confirm180))return;
  e.preventDefault();e.stopImmediatePropagation();
  const max=isCheckout()?Math.min(3,dartLimit()-state.darts):3;
  openConfirm23(score,finish,max,(n,attempts)=>{
    if(finish&&!canFinish(score,n))return tr23('Deze finish kan niet met dit aantal darts.','This checkout is impossible with that number of darts.');
    if(finish&&attempts<1)return tr23('Minstens één dubbelpoging.','At least one double attempt.');
    $('used').value=String(finish?n:3);$('double').checked=finish;$('doubleAttempts').value=String(finish?attempts:0);
    legacyConfirming23=true;try{submit({preventDefault(){}});}finally{legacyConfirming23=false;}return '';
  },{used:Math.min(max,Number($('used').value)||3)});
},true);
$('challengeStart23').onchange=()=>{if(mode==='121'&&!state.turns){resetChallenge();start();}};
$('challengeDarts23').onchange=()=>{if(mode==='121'&&!state.turns)start();};
const quickHit23=document.createDocumentFragment();
for(const hit of ['Mis','25','Bull',...['S','D','T'].flatMap(x=>Array.from({length:20},(_,i)=>x+(i+1)))]){
  const b=document.createElement('button');b.type='button';b.textContent=hit;b.dataset.hit=hit;b.onclick=()=>uManual(hit);quickHit23.append(b);
}
$('uHitGrid').append(quickHit23);
function renderQualityU23(g){
  const p=g.players[g.active],numeric=!$('uNumeric').hidden;
  $('uDoubleOpenLabel').hidden=!numeric||g.ruleIn!=='double'||p.opened;
  $('uAttemptsLabel').hidden=!numeric||p.rest>170||g.ruleOut==='straight';
  $('uRematch').hidden=!g.done;
  $('uCorrect').hidden=!numeric||!uUndo.length;
  for(const id of ['uTotal','uSubmitTotal','uBust'])$(id).disabled=g.legDone||g.paused||p.bot;
  for(const b of $('uKeys').children)b.disabled=g.legDone||g.paused||p.bot;
  const visits=p.visits.slice(-5);$('uRecentVisits').textContent=visits.length?tr23('Laatste beurten: ','Last visits: ')+visits.map(v=>v.bust?'Bust':v.score).join(' · '):'';
  if(g.kind==='x01'&&g.ruleOut==='double'&&!g.legDone&&p.rest<=170&&p.rest>1&&!checkoutRoute(p.rest,3))$('uHint').textContent=tr23('Geen 3-dart checkout · speel voor een dubbel.','No three-dart checkout · set up a double.');
  for(const b of $('uHitGrid').children){
    const hit=b.dataset.hit,n=face(hit),valid=g.kind==='cricket'?uCricketTargets(g).includes(n):g.kind==='clock'?uTargetMatches(g,p,hit):g.kind==='target'?hit===g.target:true;
    b.hidden=!valid&&hit!=='Mis';b.disabled=g.legDone||g.paused||p.bot;
  }
  renderLiveDetail23(g);renderAlternatives23(g);renderCricketInput24(g);applyUnified25(g);refreshMatch29(g);
}
$('historySearch23').oninput=()=>{
  const q=uVal('historySearch23').trim().toLowerCase(),start=uVal('historyStart23'),rule=uVal('historyRule23');for(const el of $('history').children){const detail=coach22.logs.find(r=>r.id===el.dataset.recordId);el.hidden=Boolean(q&&!el.textContent.toLowerCase().includes(q)||start&&String(detail?.start)!==start||rule&&detail?.ruleOut!==rule);}
};$('historyStart23').onchange=$('historySearch23').oninput;$('historyRule23').onchange=$('historySearch23').oninput;
const originalStats23=stats;
stats=function(){originalStats23();const visible=matchRows62(history).filter(x=>uVal('statsFilter')==='all'||x.mode===uVal('statsFilter'));[...$('history').children].forEach((el,i)=>{if(visible[i])el.dataset.recordId=visible[i].id;});$('historySearch23').oninput();renderWeekly23();};
// Language choice is browser-local. Common navigation, options and score controls are bilingual.
const translations23={'Tegenstanderanalyse':'Opponent Scout','Herhaling & Wedstrijdverslag':'Instant Replay & Match Report','Toernooi maken':'Tournament Creator','Snel potje':'Quick match','Wedstrijd hervatten':'Resume match','Verwijderen':'Delete','Inzoomen per pijl':'Zoom on each dart','Dartbot per beurt':'Time per visit','Inslaggeluid':'Impact volume','Publiek':'Crowd','Andere opgeslagen spellen':'Other saved games',
 'Home':'Home','Spelen':'Play','Statistieken':'Statistics','Tools':'Tools','Profiel':'Profile','Account maken / Inloggen':'Sign up / Log in','Uitloggen':'Log out','Synchroniseren':'Sync','Kies je training':'Choose your practice','Zoek een game':'Search games','Willekeurige training':'Random practice','Favorieten':'Favorites','Alle games':'All games','‹ Alle games':'‹ All games','Spelregels':'Rules','Spelregels & uitleg':'Rules & help','Nieuwe wedstrijd':'New match','NIEUWE WEDSTRIJD':'NEW MATCH','Spel':'Game','Spelers':'Players','Wedstrijd':'Match','Extra instellingen':'Advanced settings','Tegenstander':'Opponent','Jouw naam':'Your name','Teamgenoot (optioneel)':'Teammate (optional)','Andere teamgenoot (optioneel)':'Other teammate (optional)','Botniveau':'Bot level','Startscore':'Starting score','Handicap':'Handicap','Jouw startscore':'Your starting score','Andere startscore':'Opponent starting score','Beginregel':'Starting rule','Finishregel':'Finishing rule','Variant':'Variant','Doelvakken':'Target segments','Aantal pijlen':'Number of darts','Wedstrijdvorm':'Match format','Aantal legs':'Number of legs','Wie begint?':'Who starts?','Invoer':'Input','Dartset':'Dart set','Vriend':'Friend','Dartbord':'Dartboard','Knoppen':'Buttons','Scorebord':'Scoreboard','Alles':'All','Dubbel':'Double','Start wedstrijd':'Start match','Hervat opgeslagen wedstrijd':'Resume saved match','Ga verder met wedstrijd':'Resume match','Wedstrijdinstellingen':'Match settings','Pauze':'Pause','Verder spelen':'Resume','Focusmodus':'Focus mode','Scorebordstijl':'Scoreboard style','Beurtscore':'Visit score','Score bevestigen':'Confirm score','Score invullen':'Enter score','Vorige pijl':'Undo dart','Vorige beurt':'Undo visit','Vorige score corrigeren':'Correct previous score','Volgende leg':'Next leg','Mis':'Miss','Aantal gebruikte darts':'Darts used','Pogingen op dubbel':'Double attempts','Pogingen op dubbel (optioneel)':'Double attempts (optional)','Geopend met dubbel':'Opened with double','Openingsdubbel geraakt':'Opening double hit','Annuleren':'Cancel','Bevestigen':'Confirm','Overzicht':'Overview','Analyse':'Analysis','Geschiedenis':'History','Persoonlijke records':'Personal records','Jouw progressie':'Your progress','Vorm & head-to-head':'Form & head-to-head','Trainingsgeschiedenis':'Practice history','Gemiddelde':'Average','Hoogste finish':'Highest checkout','Sessies':'Sessions','Beurten over':'Visits remaining','Nieuwe training':'New practice','Start training':'Start practice','Trainingsmodus':'Game mode','Favoriete dubbel':'Favorite double','Tweede favoriete dubbel':'Second favorite double','Accentkleur':'Accent color','Vaste tegenstanders (bijnamen, één per regel)':'Regular opponents (nicknames, one per line)','Spelvoorkeuren':'Game preferences','Voorkeuren opslaan':'Save preferences','Opslaan':'Save','Lichte modus':'Light mode','Donkere modus':'Dark mode','Toernooimodus':'Tournament mode','Maak schema':'Create bracket','Trainingsplaylist':'Practice playlist','Gegevens & feedback':'Data & feedback','Resterende score':'Remaining score','Bereken':'Calculate','Toon':'Show','Mijlpalen':'Milestones','Wedstrijden':'Matches','Dubbels':'Doubles','Tactisch':'Tactical','Jouw dartscarrière':'Your darts career','WEDSTRIJDEN':'MATCHES','Checkouts':'Checkouts','Download resultaatkaart':'Download match card','Kopieer spelerskaart':'Copy player card','Spelersnaam (bijnaam)':'Player nickname','Alle trainingen':'All games','Numeriek scorebord':'Numeric scoreboard','Digitaal dartbord':'Digital dartboard','Vakken / knoppen':'Segments / buttons','Score van je beurt':'Visit score','Scoretoetsenbord':'Score keypad','Wis':'Clear','Gastspeler':'Guest player','Trainingsgames':'Practice games','Training & voorbereiding':'Practice & preparation','Bevestig 180':'Confirm 180','Grotere tekst':'Larger text','Hoog contrast':'High contrast','Botpijl-animatie':'Bot dart animation','Normaal':'Normal','Rustig':'Slow','Snel':'Fast','Test mastercaller':'Test mastercaller','Doel':'Target','DICHT':'CLOSED','PIJL 1':'DART 1','PIJL 2':'DART 2','PIJL 3':'DART 3','Jij':'You','Vriend · lokaal':'Friend · local','Botpersoonlijkheid':'Bot personality','Gebalanceerd':'Balanced','Constant':'Consistent','Eindig met bull':'Finish on bull','Waar mik je op? (optioneel)':'Aim target (optional)','Doelvak':'Target segment','Geen games gevonden.':'No games found.'};
const originalTexts23=new WeakMap(),originalAttrs23=new WeakMap();
function translateNode23(node){
  if(node.nodeType!==3||!node.parentElement||node.parentElement.closest('script,style,svg,#welcome23'))return;
  const raw=node.nodeValue,prior=originalTexts23.get(node);
  const base=prior&&raw===prior.translated?prior.original:raw;
  const trimmed=base.trim(),translated=translations23[trimmed];
  if(translated){const next=isEn23()?base.replace(trimmed,translated):base;if(node.nodeValue!==next)node.nodeValue=next;originalTexts23.set(node,{original:base,translated:next});}
}
function translateTree23(root=document.body){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode())translateNode23(w.currentNode);
  for(const el of root.querySelectorAll?.('[placeholder]')||[]){
    const old=originalAttrs23.get(el)||el.placeholder;originalAttrs23.set(el,old);
    if(el.id!=='librarySearch'&&old==='Zoek 501, cricket, dubbels…')el.placeholder=isEn23()?'Search 501, cricket, doubles…':old;
  }
}
let langTimer23;
const observer23=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.type==='characterData')){clearTimeout(langTimer23);langTimer23=setTimeout(()=>translateTree23(),30);}});
function setLanguage23(lang){
  quality23.language=lang;writeLocal('dartvibesnl-language',lang);document.documentElement.lang=lang;
  setQuality23();translateTree23();if($('welcome23').open)$('welcome23').close();if(ready)renderLibrary();
}
$('langNL').onclick=()=>setLanguage23('nl');$('langEN').onclick=()=>setLanguage23('en');
$('appLanguage').onchange=()=>setLanguage23(uVal('appLanguage'));
$('welcome23').addEventListener('cancel',e=>e.preventDefault());
function setupLanguage23(){
  setQuality23();observer23.observe(document.body,{subtree:true,childList:true,characterData:true});
  setLanguage23(quality23.language||(navigator.language.toLowerCase().startsWith('nl')?'nl':'en'));
}

function renderLiveDetail23(g){
  const root=$('uLiveStats23');root.replaceChildren();
  for(const p of g.players){
    const row=document.createElement('p'),avg=p.darts?(3*p.points/p.darts).toFixed(2):'—';
    row.textContent=p.name+' · '+(g.kind==='x01'?avg+' avg · '+p.maxes+' × 180 · ':'')+p.darts+' darts · '+(p.doubleAttempts?Math.round(100*(p.doubleHits||0)/p.doubleAttempts)+'% doubles · ':'')+p.legWins+' legs';root.append(row);
  }
}
function renderAlternatives23(g){
  const panel=$('altRoutes23'),p=g.players[g.active],n=3-p.turn.length;
  panel.hidden=g.kind!=='x01'||g.ruleOut!=='double'||g.legDone||p.rest>170||!checkoutRoute(p.rest,n);
  if(panel.hidden)return;
  const routes=[],seen=new Set(),preferred=checkoutRoute(p.rest,n)?.join(' · ');
  function add(route){const text=route.join(' · ');if(text!==preferred&&!seen.has(text)){seen.add(text);routes.push(text);}}
  for(const d of finishing){
    if(n===1&&d.value===p.rest)add([d.name]);
    if(n>=2)for(const a of targets){if(a.value+d.value===p.rest)add([a.name,d.name]);}
    if(n>=3)for(const a of targets){const b=targets.find(t=>t.value+a.value+d.value===p.rest);if(b)add([a.name,b.name,d.name]);}
  }
  $('altRouteText23').textContent=routes.length?routes.slice(0,5).join('  /  '):tr23('Geen andere route in deze beurt.','No alternative route in this visit.');
}
function renderWeekly23(){
  const rows=coach22.logs.filter(r=>r.kind==='x01'),groups=[[2,40],[41,80],[81,120],[121,170]];
  const root=$('checkoutRanges23');root.replaceChildren();
  for(const [a,b] of groups){
    let visits=0,finishes=0;
    for(const r of rows)for(const v of r.visits||[]){
      const before=v.restBefore??(v.rest+v.score);
      if(before>=a&&before<=b&&checkoutRoute(before,3)){visits++;if(v.rest===0&&!v.bust)finishes++;}
    }
    const p=document.createElement('p');p.textContent=a+'–'+b+' · '+(visits?Math.round(100*finishes/visits)+'% ('+finishes+'/'+visits+')':'—');root.append(p);
  }
  const cutoff=new Date();cutoff.setDate(cutoff.getDate()-6);cutoff.setHours(0,0,0,0);
  const recent=matchRows62(history).filter(r=>{const [d,m,y]=r.date.split('-').map(Number);return new Date(y,m-1,d)>=cutoff;});
  const darts=recent.reduce((s,r)=>s+r.darts,0),points=recent.reduce((s,r)=>s+r.points,0),maxes=recent.reduce((s,r)=>s+r.maxes,0);
  $('weekly23').textContent=tr23('Laatste 7 dagen: ','Last 7 days: ')+recent.length+' legs/sessions · '+(darts?(3*points/darts).toFixed(2):'—')+' avg · '+maxes+' × 180';
  const bots=rows.filter(r=>Number.isFinite(r.botAvg)&&Number.isFinite(r.botTarget)),byTarget={};
  for(const row of bots){const target=Math.round(row.botTarget),v=byTarget[target]||(byTarget[target]=[]);v.push(row.botAvg);}
  $('botCalibration23').replaceChildren(...Object.entries(byTarget).map(([target,values])=>{const p=document.createElement('p');p.textContent='Target '+target+' · '+(values.reduce((a,b)=>a+b,0)/values.length).toFixed(1)+' actual avg · '+values.length+' legs';return p;}));
  if(!bots.length)$('botCalibration23').textContent=tr23('Speel tegen de bot om zijn werkelijke gemiddelde te zien.','Play against the bot to see its actual average.');
  renderInsights29();renderArchive30();
}
for(const [id,key] of [['crowd23','crowd'],['effects23','effects']])$(id).oninput=()=>writeLocal('dartvibesnl-'+key,Number($(id).value));
$('checkoutStyle23').onchange=()=>{writeLocal('dartvibesnl-checkout-style',uVal('checkoutStyle23'));routeCache.clear();};
$('dashShow23').checked=readLocal('dartvibesnl-dashboard-show',true);$('homeNumbers').hidden=!$('dashShow23').checked;
$('dashShow23').onchange=()=>{$('homeNumbers').hidden=!$('dashShow23').checked;writeLocal('dartvibesnl-dashboard-show',$('dashShow23').checked);};
Object.assign(translations23,{'Dashboard aanpassen':'Customize dashboard','Statistieken op homepage tonen':'Show statistics on home page','Checkout per bereik':'Checkout by range','Weekrapport':'Weekly report','Botprestaties':'Bot performance','Wedstrijdstatistieken':'Match statistics','Alternatieve checkouts':'Alternative checkouts','Gewenst gemiddelde':'Target average','Publieksvolume':'Crowd volume','Effectvolume':'Effects volume','Checkoutstijl':'Checkout preference','Favoriete dubbel / veilig':'Favorite double / safe route','Bull waar mogelijk':'Bull when possible','Pas bot aan mijn recente gemiddelde aan (X01)':'Adapt bot to my recent average (X01)','Trainingskalender':'Practice calendar','Dartsets':'Dart sets','Vergelijk wedstrijden':'Compare matches','Wedstrijd afgelopen':'Match finished','Leg afgelopen':'Leg finished','Gepauzeerd':'Paused','Startscore':'Starting score','Dartlimiet':'Dart limit','Single':'Single','Dubbels':'Doubles','Speel volgende carrièreleg':'Play next career leg','Speel WK-ronde':'Play world championship round','Spelinstellingen':'Game settings','Training instellen':'Practice settings','Instellingen':'Settings','Toernooi voorbereiden':'Prepare tournament','Training starten':'Start practice','Gegevens beheren':'Manage data','Prijzen & Ghost Mode':'Trophies & ghost mode','Prijzenkast':'Trophy cabinet','Kopieer foutmelding':'Copy bug report','Toevoegen':'Add','Wissen':'Clear','Start volgende':'Start next','Aantal geraakte dubbels':'Doubles hit','Invoeren':'Enter','Speler 1':'Player 1','Speler 2':'Player 2','Reeks':'Streak'});

/* Calibrated 501 dart model, based on complete leg simulation. */
const calibration24=[[0,10.47],[.05,16.45],[.1,23.35],[.15,28.54],[.2,35.44],[.25,41.76],[.3,47.8],[.35,56.02],[.4,60.58],[.45,67.43],[.5,75.28],[.55,81.67],[.6,89.02],[.65,95.1],[.7,102.06],[.75,107.84],[.8,114.09],[.85,121.27],[.9,124.01],[.95,129.87],[1,135.9]];
function skill24(avg){
  const n=Math.max(calibration24[0][1],Math.min(calibration24.at(-1)[1],Number(avg)||45));
  for(let i=1;i<calibration24.length;i++){
    const [a,x]=calibration24[i-1],[b,y]=calibration24[i];
    if(n<=y)return a+(b-a)*(n-x)/(y-x);
  }return 1;
}
function calibratedHit24(target,avg,style='balanced',rng=Math.random){
  const s=skill24(avg),dbl=isDoubleHit(target),triple=target.startsWith('T'),bull=target==='Bull'||target==='25';
  let p=triple?.02+.86*s:dbl?.045+.64*s:.18+.76*s;
  if(style==='scorer')p*=dbl?.85:1.06;
  if(style==='finisher')p*=dbl?1.18:.93;
  if(style==='consistent')p*=triple?.93:1.08;
  if(rng()<Math.min(.97,p))return target;
  if(bull)return rng()<.22+.2*s?(target==='Bull'?'25':'Bull'):'Mis';
  const n=Number(target.slice(1)),i=boardOrder.indexOf(n),r=rng();
  if((triple||dbl)&&r<.16+.44*s)return 'S'+n;
  if(r>.67+.23*s||i<0)return 'Mis';
  return 'S'+boardOrder[(i+(rng()<.5?19:1))%20];
}
let cricketRing24='S';
let cricketBank132={id:null,index:0};
function renderCricketInput24(g){
  const root=$('cricketInput24'),cricket=g.kind==='cricket',active=cricket&&g.input!=='board';
  $('cricketToggle27').hidden=!cricket;root.hidden=!active;
  if(!cricket)return;
  $('cricketKeys27').classList.toggle('selected',active);$('cricketBoard27').classList.toggle('selected',!active);
  $('cricketKeys27').setAttribute('aria-pressed',String(active));$('cricketBoard27').setAttribute('aria-pressed',String(!active));
  if(!active)return;
  $('uHitGrid').hidden=true;$('uButtons').hidden=true;
  const p=g.players[g.active],disabled=g.legDone||g.paused||p.bot;
  $('cricketRings24').hidden=true;
  const numbers=$('cricketNumbers24');numbers.replaceChildren();
  $('uGame').dataset.variant131=g.variant||'cricket';
  const advice=settings30.cricketHelp86&&!disabled?cricketAim23(uCricketTargets(g),p,g.players[1-g.active]):'Mis';
  numbers.dataset.advice=advice;
  const table=document.createElement('table');table.className='directCricket131';
  const head=table.createTHead().insertRow();
  for(const name of [g.players[0].name,'S','D','T',g.players[1].name]){
    const cell=document.createElement('th');cell.scope='col';cell.textContent=name;cell.title=name;head.append(cell);
  }
  const body=table.createTBody(),targets=uCricketTargets(g);
  // On low viewports, show balanced banks rather than shrinking touch targets.
  // Normal viewports retain the entire table; page selection never changes match state.
  const bankCount=Math.ceil(targets.length/(targets.length>7?4:6)),bankSize=Math.ceil(targets.length/bankCount);
  if(cricketBank132.id!==g.id)cricketBank132={id:g.id,index:0};
  cricketBank132.index=Math.min(cricketBank132.index,bankCount-1);
  numbers.dataset.long132=String(targets.length>7);
  const pager=el63('div',undefined,'cricketPager132');pager.setAttribute('role','group');pager.setAttribute('aria-label','Doelvakken');
  const selectBank=index=>{
    cricketBank132.index=index;
    for(const row of body.rows)row.classList.toggle('otherBank132',Number(row.dataset.bank132)!==index);
    for(const [i,b] of [...pager.children].entries())b.setAttribute('aria-pressed',String(i===index));
  };
  for(let i=0;i<bankCount;i++){
    const bank=targets.slice(i*bankSize,(i+1)*bankSize);
    const title=bank.length===1?String(bank[0]):bank[0]+' – '+bank.at(-1);
    const b=button30(title,()=>selectBank(i));b.type='button';pager.append(b);
  }
  for(const [targetIndex,n] of targets.entries()){
    const row=body.insertRow(),closed=g.players.every(player=>(player.marks[n]||0)===3);
    row.classList.toggle('closed131',closed);row.dataset.bank132=String(Math.floor(targetIndex/bankSize));
    const marks=player=>{const cell=row.insertCell(),count=player.marks[n]||0;
      cell.textContent=['—','╱','×','⊗'][count];cell.className='marks131';
      cell.setAttribute('aria-label',player.name+' '+n+': '+count+' van 3');};
    marks(g.players[0]);
    const options=n==='Bull'?[['25',25],['Bull',50]]:[['S'+n,n],['D'+n,2*n],['T'+n,3*n]];
    for(const [hit,value] of options){
      const cell=row.insertCell(),button=document.createElement('button');button.type='button';
      button.dataset.hit131=hit;button.disabled=disabled||!!pendingFlight91(g);
      button.append(el63('strong',hit),el63('small','('+value+')'));
      button.classList.toggle('aim86',hit===advice);
      button.onclick=e=>{uManual(hit);if(e.detail===0){const next=numbers.querySelector('[data-hit131="'+hit+'"]');if(next&&!next.disabled&&next.getClientRects().length)next.focus({preventScroll:true});}};cell.append(button);
    }
    if(n==='Bull')row.insertCell();
    marks(g.players[1]);
  }
  selectBank(cricketBank132.index);
  if(bankCount>1)numbers.append(pager);
  numbers.append(table);
  $('cricketInputHint24').textContent=tr23('Tik één vak per pijl. Na drie pijlen wordt de beurt verwerkt.','Tap one segment per dart. Three darts complete the visit.');

}

/* Consistent match presentation for all game engines. Preserve each engine's input semantics. */
function move25(parent,...nodes){for(const node of nodes)if(node)parent.append(node);}
function fold25(id,label,nodes){
  const first=nodes.find(Boolean);if(!first)return null;
  const details=document.createElement('details');details.id=id;details.className='compactDetails25';
  const summary=document.createElement('summary');summary.textContent=label;details.append(summary);first.before(details);
  move25(details,...nodes);return details;
}
function setupScoreLayout25(){
  const game=$('gamePanel'),score=game.querySelector('.scoreboard'),metrics=game.querySelector('.metrics'),extra=game.querySelector('.extraMetrics');
  const main=document.createElement('div');main.className='matchSurface25';score.before(main);
  move25(main,score,metrics,extra,$('checkoutHelp'));
  const entry=document.createElement('section');entry.className='entrySurface25';main.after(entry);
  move25(entry,$('turnForm'),game.querySelector('.keypadWrap'),$('quick'),$('message'),$('undo').parentElement);
  // Keep the original submit button and form: the large confirmation button invokes the same handler.
  const submit=$('turnForm').querySelector('[type=submit]');
  const confirm=document.createElement('button');confirm.type='button';confirm.className='primary enter25';confirm.textContent='Score invullen';confirm.onclick=()=>{if(!$('score').disabled)$('turnForm').requestSubmit(submit);};
  $('keypad').parentElement.after(confirm);
  fold25('legacyOptions25','Wedstrijdinstellingen',[$('challengeSettings'),$('randomSettings'),$('pvpSettings'),$('botIdentity')]);
  const oldRules=game.querySelector('details.boardPanel');if(oldRules&&oldRules!==$('dartInputPanel'))oldRules.classList.add('compactDetails25');
  move25(game,$('dartInputPanel'),$('botVisual'),$('turnLog'),$('liveGraphPanel'));
  const u=$('uGame'),actions=u.querySelectorAll(':scope > .actions');
  const header=document.createElement('div');header.className='matchSurface25';u.prepend(header);
  move25(header,$('uScores'),$('uTurn'),$('uMarks'),$('uHint'));
  const ue=document.createElement('section');ue.className='entrySurface25';header.after(ue);
  move25(ue,$('uNumeric'),$('cricketToggle27'),$('cricketInput24'),$('uHitGrid'),$('uButtons'),$('uBoard'),$('uVisitChips'),$('uMessage'),actions[1]);
  const opts=fold25('unifiedExtras25','Wedstrijdinformatie',[$('altRoutes23'),$('momentumPanel'),$('uAimLabel'),$('uBotPanel'),actions[0]]);
  if(opts)u.append(opts);
  // The target selector is still available in the game's settings, not mixed into its score entry.
  const drill=$('drillActive');const de=document.createElement('section');de.className='entrySurface25';$('drillProgress').after(de);
  move25(de,$('drillInputLabel'),$('drillPad25'),$('drillSubmit'),$('drillUndo'));
  const e=$('extraActive'),ee=document.createElement('section');ee.className='entrySurface25';$('extraMarks').after(ee);
  move25(ee,$('extraPad25'),$('extraBoardDetails25'),$('extraMiss').parentElement,$('extraStatus'));
  // Score input on a physical keyboard works just as before.
}
setupScoreLayout25();
function applyUnified25(g){
  $('uGame').dataset.mode=g.kind;
  $('uGame').dataset.input=g.input;
  refreshCompact26(g);
  const solo=g.players.length===1;
  $('uScores').classList.toggle('solo25',solo);
  $('uVisitChips').hidden=g.kind==='x01'&&g.input==='number';
  $('uBounce').hidden=g.kind==='x01'&&g.input==='number';
  $('uMiss').hidden=g.kind==='x01'&&g.input==='number';
  $('uCorrect').hidden=g.kind!=='x01'||g.input!=='number'||$('uUndo').disabled;
  const p=g.players[g.active];
  if(g.kind==='x01'&&g.input==='number')$('uRecentVisits').textContent=p.visits.length?'Last visits · '+p.visits.slice(-3).map(v=>v.score).join('  ·  '):'';
}
function scoreCard25(label,value,sub){
  const card=document.createElement('div'),small=document.createElement('small'),score=document.createElement('strong'),meta=document.createElement('span');
  small.textContent=label;score.textContent=String(value);meta.textContent=sub;card.append(small,score,meta);return card;
}
function renderDrillPad25(){
  if(!drill)return;
  const root=$('drillScoreCards25');root.replaceChildren();
  const target=drill.kind==='bob'?(drill.target===21?'Bull':'D'+drill.target):drill.kind==='99'?'20':drill.target;
  root.append(scoreCard25(tr23('Doel','Target'),target,''),scoreCard25(tr23('Score','Score'),drill.score,drill.turns+' '+tr23('beurten','visits')));
  const pad=$('drillPad25'),input=$('drillInput');
  pad.hidden=false;pad.replaceChildren();
  if(drill.kind==='99'){
    for(const n of [1,2,3,4,5,6,7,8,9,'C',0,'⌫']){
      const b=document.createElement('button');b.type='button';b.textContent=n;
      b.onclick=()=>{let raw=input.value==='0'?'':input.value;input.value=n==='C'?'0':n==='⌫'?(raw.slice(0,-1)||'0'):(raw+n).slice(0,3);};pad.append(b);
    }
  }else{
    const options=drill.kind==='bob'?[0,1,2,3]:[0,1];
    for(const n of options){
      const b=document.createElement('button');b.type='button';b.textContent=drill.kind==='bob'?String(n):n===1?tr23('Geraakt','Hit'):tr23('Gemist','Miss');
      b.onclick=()=>{input.value=String(n);$('drillSubmit').click();};pad.append(b);
    }
  }
  $('drillActive').dataset.kind=drill.kind;
}
function renderExtraPad25(g){
  const root=$('extraPad25');root.replaceChildren();delete root.dataset.target151;if(g.done)return;
  const p=g.players[g.active],k=g.kind;root.dataset.kind=k;let hits=[];
  if(k==='hundred')hits=['S20','D20','T20'];
  else if(k==='jdc'){const t=jdcTarget(p.darts);hits=t.type==='double'?[t.n]:['S','D','T'].map(b=>b+t.n);}
  else if(k==='trouble')hits=[g.weak[Math.floor(p.darts/3)]];
  else if(k==='shanghai')hits=['S','D','T'].map(b=>b+(g.round+1));
  else if(k==='halfeit'){
    const t=[20,19,'D',18,17,'T',16,15,'Bull'][g.round];
    root.dataset.target151=typeof t==='string'?t:'number';
    hits=t==='Bull'?['25','Bull']:typeof t==='number'?['S','D','T'].map(b=>b+t):Array.from({length:20},(_,i)=>t+(i+1));
  }else if(k==='killer')hits=g.players.map(p=>'D'+p.num);
  // Setup and other unrestricted games need the entire board, not only a fixed target.
  if(!hits.length){$('extraBoardDetails25').open=true;return;}
  if(k==='jdc'){
    const target=jdcTarget(p.darts);
    root.append(el63('strong',target.type==='double'?'1 pijl op '+target.n:(3-p.turn.length)+' pijlen op '+target.n));
    if(target.type==='number'&&!p.turn.length)root.append(button30('3× mis',()=>{for(let i=0;i<3;i++)extraThrow('Mis');}));
  }
  for(const hit of hits.filter(Boolean)){
    const b=document.createElement('button');b.type='button';b.dataset.hit131=hit;b.append(el63('strong',hit),el63('small','('+hitValue(hit)+')'));b.onclick=()=>extraThrow(hit);root.append(b);
  }
}

/* Full-screen match layout without leaving the current game or losing data. */
function setupCompact26(){
  const game=$('uGame'),toolbar=document.createElement('div');toolbar.className='matchBar26';toolbar.id='matchBar26';
  const exit=document.createElement('button'),title=document.createElement('span'),details=document.createElement('button');
  exit.type='button';exit.id='matchBack26';exit.textContent='‹ Games';exit.onclick=()=>{saveCoach22();navigate('home');};
  title.id='matchTitle26';title.textContent='X01';
  details.type='button';details.id='matchMore26';details.textContent='•••';details.setAttribute('aria-label','Match details');details.setAttribute('aria-expanded','false');
  details.onclick=()=>{const panel=$('unifiedExtras25'),next=!panel.classList.contains('detailsOpen26');panel.classList.toggle('detailsOpen26',next);panel.open=next;details.setAttribute('aria-expanded',String(next));};
  toolbar.append(exit,title,details);game.prepend(toolbar);
  const info=$('unifiedExtras25');
  if(info){
    const close=document.createElement('button');close.type='button';close.className='closeInfo26';close.textContent='✕';close.setAttribute('aria-label','Close details');close.onclick=()=>{info.classList.remove('detailsOpen26');info.open=false;details.setAttribute('aria-expanded','false');};info.append(close);
    const settings=document.createElement('button');settings.type='button';settings.textContent='Wedstrijdinstellingen';settings.onclick=()=>{info.classList.remove('detailsOpen26');info.open=false;details.setAttribute('aria-expanded','false');$('unifiedPanel').classList.remove('playing22');};info.append(settings);
    move25(info,$('uLiveDetail'),$('uRecentVisits'));
  }
  $('uGame').querySelector('.entrySurface25').append($('uMessage'));
}
setupCompact26();
function refreshCompact26(g){
  $('matchTitle26').textContent=g.kind==='x01'?'X01 · '+g.players[0].start+' · Leg '+g.legNo:g.kind==='cricket'?(g.variant==='tactics'?'Tactics':'Cricket'):g.kind==='clock'?'Around the Clock':'Target Practice';
  $('matchBack26').textContent=tr23('‹ Games','‹ Games');
  if(g.kind==='x01'&&g.input==='number')$('uUndo').textContent=tr23('↶ Vorige beurt','↶ Undo visit');
}
Object.assign(translations23,{'Categorieën':'Categories','‹ Categorieën':'‹ Categories','Wedstrijdinformatie':'Match information','Vorige beurt':'Undo visit'});

$('callerRate27').onchange=()=>{writeLocal('dartvibesnl-caller-rate27',Number($('callerRate27').value));stopCaller();announce(['One hundred and eighty!']);};
$('callerVoice27').onchange=()=>{$('callerVoice').value=$('callerVoice27').value;$('callerVoice').dispatchEvent(new Event('change'));announce(['Game on!']);};
$('callerVoice').addEventListener('change',()=>{$('callerVoice27').value=callerVoice;});
function switchCricket27(input){
  const g=coach22.match;if(!g||g.kind!=='cricket')return;
  g.input=input;$('uInput').value=input;saveMatchPrefs23();saveCoach22();renderU();
}
$('cricketKeys27').onclick=()=>switchCricket27('buttons');
$('cricketBoard27').onclick=()=>switchCricket27('board');
Object.assign(translations23,{'Mastercaller tempo':'Caller speed','Mastercaller stem':'Caller voice','Extra snel':'Extra fast','De stem komt van je browser/apparaat. Een menselijke opname is niet inbegrepen.':'Voice supplied by your browser/device. A human recording is not included.'});

/* 2.6: personal score keys and match tools */
const defaultQuick29=[26,45,60,85,100,140];
let quick29=defaultQuick29.slice(),awake29=true,awakeLock29=null,awakePending29=false,awakeDenied29=false,spectator29=null,clipAudio29=null,clipURL29=null,clipDB29=null,recognizer29=null;
function legalQuick29(values){return Array.isArray(values)&&values.length===6&&new Set(values).size===6&&values.every(v=>Number.isInteger(v)&&possible[3].has(v));}
function loadExtras29(){
  const saved=readLocal(storageKey()+'-quick29',defaultQuick29);quick29=legalQuick29(saved)?saved:defaultQuick29.slice();
  awake29=readLocal('dartvibesnl-awake29',true)!==false;$('awake29').checked=awake29;
  $('human29').checked=readLocal(storageKey()+'-human29',false)===true;
  renderQuick29(true);updateAwake29();
}
function renderQuick29(editor=false){
  const make=(v,click)=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.dataset.score=String(v);if(click)b.onclick=click;return b;};
  $('quick29').replaceChildren(...quick29.map(v=>make(v,()=>{$('uTotal').value=String(v);$('voiceStatus29').hidden=true;})));
  $('quick').replaceChildren(...quick29.map(v=>make(v)));
  if(editor)$('quickEditor29').replaceChildren(...quick29.map((v,i)=>{const el=document.createElement('input');el.type='number';el.min='0';el.max='180';el.step='1';el.value=String(v);el.setAttribute('aria-label','Quick score '+(i+1));return el;}));
}
function saveQuick29(vals){
  if(!legalQuick29(vals)){$('quickStatus29').textContent=tr23('Gebruik zes unieke, mogelijke scores van 0–180.','Use six unique, possible scores from 0–180.');return;}
  if(!writeLocal(storageKey()+'-quick29',vals)){$('quickStatus29').textContent=tr23('Opslaan mislukt.','Unable to save.');return;}
  quick29=vals;renderQuick29(true);$('quickStatus29').textContent=tr23('Opgeslagen.','Saved.');
}
$('quickSave29').onclick=()=>saveQuick29([...$('quickEditor29').children].map(el=>el.value.trim()===''?NaN:Number(el.value)));
$('quickReset29').onclick=()=>saveQuick29(defaultQuick29.slice());
const clipKey29=part=>String(part).toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/\s+/g,' ');
const phraseList29=[...new Set([...Array.from({length:181},(_,i)=>i).filter(i=>possible[3].has(i)).map(scoreWords),'Game on!','Game shot!','Game shot and the set!','Game shot and the match!','Bust. No score','Training complete.','Checkout missed.',...Array.from({length:179},(_,i)=>'You require '+scoreWords(i+2))])];
$('clipPhrase29').replaceChildren(...phraseList29.map(v=>new Option(v,clipKey29(v))));
function openClips29(){
  if(!clipDB29)clipDB29=new Promise((resolve,reject)=>{
    if(!('indexedDB' in window)){reject(Error('Local audio storage unsupported'));return;}
    const req=indexedDB.open('DartVibesLocalAudio',1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('clips'))req.result.createObjectStore('clips');};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Storage blocked'));
  }).catch(e=>{clipDB29=null;throw e;});
  return clipDB29;
}
async function clipOp29(op,phrase,blob){
  const key=storageKey()+'|'+phrase,db=await openClips29();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('clips',op==='get'?'readonly':'readwrite'),store=tx.objectStore('clips');
    const req=op==='get'?store.get(key):op==='put'?store.put(blob,key):store.delete(key);let value;
    req.onsuccess=()=>{value=req.result;};tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Aborted'));
  });
}
function stopClip29(){if(clipAudio29){clipAudio29.onended=null;clipAudio29.onerror=null;clipAudio29.pause();clipAudio29=null;}if(clipURL29){URL.revokeObjectURL(clipURL29);clipURL29=null;}}
function playClip29(blob,generation,done,onFail,part){
  stopClip29();clipURL29=URL.createObjectURL(blob);const a=new Audio(clipURL29);clipAudio29=a;const style60=caller60(part,1,callerVolume,Number(readLocal('dv60-intensity',100))/100,callerStyle==='arena');a.volume=style60.volume;a.playbackRate=style60.rate;
  let ended=false;function finish(ok){if(ended)return;ended=true;if(clipAudio29===a)stopClip29();if(generation===callGeneration)(ok?done:onFail)();}
  a.onended=()=>finish(true);a.onerror=()=>finish(false);a.play().catch(()=>finish(false));
}
const fallbackSpeak29=speakPart,previousStop29=stopCaller;
stopCaller=function(){stopClip29();previousStop29();};
speakPart=function(part,generation,done){
  if(!$('human29').checked){fallbackSpeak29(part,generation,done);return;}
  clipOp29('get',clipKey29(part)).catch(()=>null).then(blob=>{
    if(generation!==callGeneration)return;
    const fallback=()=>fallbackSpeak29(part,generation,done);
    if(blob instanceof Blob)playClip29(blob,generation,done,fallback,part);else fallback();
  });
};
$('human29').onchange=()=>{writeLocal(storageKey()+'-human29',$('human29').checked);stopCaller();};
$('clipSave29').onclick=async()=>{
  const f=$('clipFile29').files[0],phrase=$('clipPhrase29').value;
  if(!f||!f.type.startsWith('audio/')||f.size>3*1024*1024){$('clipStatus29').textContent=tr23('Kies een audiobestand van maximaal 3 MB.','Choose an audio file up to 3 MB.');return;}
  try{await clipOp29('put',phrase,f);$('clipFile29').value='';$('clipStatus29').textContent=tr23('Opname lokaal opgeslagen.','Recording saved locally.');}catch{$('clipStatus29').textContent=tr23('Opslaan van audio mislukt.','Unable to save audio.');}
};
$('clipTest29').onclick=async()=>{try{const blob=await clipOp29('get',$('clipPhrase29').value);if(!blob){$('clipStatus29').textContent=tr23('Nog geen opname voor deze call.','No recording for this call.');return;}stopCaller();playClip29(blob,callGeneration,()=>{},()=>{$('clipStatus29').textContent='Audio not supported.';});}catch{$('clipStatus29').textContent='Audio storage unavailable.';}};
$('clipDelete29').onclick=async()=>{try{stopCaller();await clipOp29('delete',$('clipPhrase29').value);$('clipStatus29').textContent=tr23('Opname verwijderd.','Recording removed.');}catch{$('clipStatus29').textContent='Unable to remove audio.';}};
function parseSpoken29(raw){
  const clean=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').replace(/and/g,'');
  const s=clean(raw);
  if(/^\d{1,3}$/.test(s)){const n=Number(s);return possible[3].has(n)?n:null;}
  if(['noscore','geenscore','zero','nul'].includes(s))return 0;
  const en=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const nls=['nul','een','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien','vijftien','zestien','zeventien','achttien','negentien'],nlt=['','','twintig','dertig','veertig','vijftig','zestig','zeventig','tachtig','negentig'];
  for(let n=0;n<=180;n++){
    if(!possible[3].has(n))continue;
    const r=n%100,e=r<20?en[r]:tens[Math.floor(r/10)]+(r%10?' '+en[r%10]:'');
    const d=r<20?nls[r]:(r%10?nls[r%10]+'en':'')+nlt[Math.floor(r/10)];
    const engl=n>=100?'one hundred'+(r?' '+e:''):e,dutch=n>=100?'honderd'+(r?d:''):d;
    if(s===clean(engl)||s===clean(dutch)||n>=100&&s===clean('een'+dutch))return n;
  }return null;
}
$('voiceScore29').onclick=()=>{
  const g=coach22.match,p=g?.players[g.active],Speech=window.SpeechRecognition||window.webkitSpeechRecognition,output=$('voiceStatus29');
  output.hidden=false;
  if(!Speech){output.textContent=tr23('Spraakherkenning is niet beschikbaar in deze browser.','Speech recognition is not supported in this browser.');return;}
  if(recognizer29){recognizer29.abort();return;}
  if(!g||g.paused||g.legDone||p.bot)return;
  if(!confirm(tr23('Spraakherkenning gebruikt je microfoon en kan via de dienst van je browser worden verwerkt. Doorgaan?','Speech recognition uses your microphone and may be processed by your browser provider. Continue?')))return;
  const r=new Speech(),match=g.id,leg=g.legNo,turn=p.turnNo,active=g.active;
  recognizer29=r;r.lang=isEn23()?'en-GB':'nl-NL';r.continuous=false;r.interimResults=true;r.maxAlternatives=3;
  output.textContent=tr23('Luistert… zeg je score.','Listening… say your score.');
  r.onresult=e=>{
    const current=coach22.match;if(!current||current.id!==match||current.legNo!==leg||current.active!==active||current.players[active].turnNo!==turn||current.legDone||current.paused)return;
    const n=Array.from(e.results[0]).map(a=>parseSpoken29(a.transcript)).find(x=>x!==null);
    if(n===undefined)output.textContent=tr23('Score niet herkend. Typ je score.','Score not recognized. Enter it manually.');
    else{$('uTotal').value=String(n);output.textContent=tr23('Controleer en bevestig '+n+'.','Check and confirm '+n+'.');}
  };
  r.onerror=()=>{output.textContent=tr23('Microfoon niet beschikbaar.','Microphone unavailable.');};
  r.onend=()=>{if(recognizer29===r)recognizer29=null;};
  try{r.start();}catch{recognizer29=null;output.textContent='Microphone unavailable.';}
};
function playing29(){
  const g=coach22.match;
  return document.visibilityState==='visible'&&(!$('gamePanel').hidden&&state&&!state.done||!$('lab').hidden&&!$('unifiedPanel').hidden&&$('unifiedPanel').classList.contains('playing22')&&g&&!g.done&&!g.paused||!$('lab').hidden&&!$('extraGamePanel').hidden&&ext.game&&!ext.game.done||!$('lab').hidden&&!!drill&&!$('drillActive').hidden);
}
async function updateAwake29(){
  if(!awake29||!playing29()){
    if(awakeLock29){const lock=awakeLock29;awakeLock29=null;try{await lock.release();}catch{}}
    return;
  }
  if(!navigator.wakeLock){$('awakeStatus29').textContent=tr23('Niet ondersteund door deze browser.','Not supported by this browser.');return;}
  if(awakeLock29||awakePending29||awakeDenied29)return;
  awakePending29=true;
  try{const lock=await navigator.wakeLock.request('screen');if(!awake29||!playing29()){await lock.release();return;}awakeLock29=lock;lock.addEventListener('release',()=>{if(awakeLock29===lock)awakeLock29=null;});$('awakeStatus29').textContent=tr23('Scherm aanhouden actief.','Keep screen awake active.');}
  catch{awakeDenied29=true;$('awakeStatus29').textContent=tr23('Scherm aanhouden niet toegestaan.','Screen wake lock unavailable.');}
  finally{awakePending29=false;}
}
$('awake29').onchange=()=>{awake29=$('awake29').checked;awakeDenied29=false;writeLocal('dartvibesnl-awake29',awake29);updateAwake29();};
document.addEventListener('visibilitychange',()=>{awakeDenied29=false;updateAwake29();if(document.hidden&&recognizer29)recognizer29.abort();});
document.addEventListener('click',()=>updateAwake29());
const legModes29=new Set(['x01','501','301','solo','pvp']);
function average29(rows){const d=rows.reduce((s,r)=>s+(r.darts||0),0);return d?(3*rows.reduce((s,r)=>s+(r.points||0),0)/d).toFixed(2):'—';}
function seasonYear29(date){const s=String(date);return /^\d{1,2}-\d{1,2}-\d{4}$/.test(s)?s.split('-')[2]:null;}
function checkoutMatrix29(rows){
  const matrix={};for(const r of rows.filter(r=>r.kind==='x01'&&r.ruleOut==='double'))for(const v of r.visits||[]){
    const start=v.restBefore??(v.rest+v.score);if(!checkoutRoute(start,3))continue;
    const a=matrix[start]||(matrix[start]={attempts:0,finishes:0});a.attempts++;if(v.rest===0&&!v.bust)a.finishes++;
  }return matrix;
}
function coachAdvice29(){
  const rows=history.filter(r=>legModes29.has(r.mode)).slice(0,30),visits=coach22.logs.filter(r=>r.kind==='x01').slice(0,30).flatMap(r=>r.visits||[]);
  const attempts=rows.reduce((s,r)=>s+(r.doubleAttempts||0),0),hits=rows.reduce((s,r)=>s+(r.doubleHits||0),0);
  if(attempts>=10&&hits/attempts<.25)return tr23('Je dubbelpercentage is '+Math.round(100*hits/attempts)+'%. Probeer Bob’s 27 of Double Trouble.','Your doubles are at '+Math.round(100*hits/attempts)+'%. Try Bob’s 27 or Double Trouble.');
  if(visits.length>=15&&visits.filter(v=>v.score<40).length/visits.length>.35)return tr23('Veel beurten onder 40. Probeer 99 Darts voor consistentere scoring.','Many visits below 40. Try 99 Darts for more consistent scoring.');
  const m=checkoutMatrix29(coach22.logs),weak=Object.entries(m).filter(([n,v])=>v.attempts>=4).sort((a,b)=>a[1].finishes/a[1].attempts-b[1].finishes/b[1].attempts)[0];
  return weak?tr23('Oefen finish '+weak[0]+' in Custom Checkout.','Practice '+weak[0]+' in Custom Checkout.'):tr23('Wissel scoring en dubbels af; meer geregistreerde legs geven nauwkeuriger advies.','Alternate scoring and doubles; more recorded legs improve the advice.');
}
function statTile29(label,value){const d=document.createElement('div'),b=document.createElement('strong'),s=document.createElement('small');b.textContent=value;s.textContent=label;d.append(b,s);return d;}
function renderSeason29(){
  const rows=history.filter(r=>legModes29.has(r.mode)&&seasonYear29(r.date)===$('season29').value);
  $('seasonStats29').replaceChildren(statTile29('AVG',average29(rows)),statTile29('LEGS',rows.length),statTile29('180s',rows.reduce((s,r)=>s+(r.maxes||0),0)),statTile29('HIGH FINISH',Math.max(0,...rows.map(r=>r.finish||0))));
}
function renderInsights29(){
  const rows=history.filter(r=>legModes29.has(r.mode));
  $('trends29').replaceChildren(...[10,50,100].map(n=>statTile29(Math.min(n,rows.length)+' / '+n+' legs',average29(rows.slice(0,n)))));
  const years=[...new Set([String(new Date().getFullYear()),...rows.map(r=>seasonYear29(r.date)).filter(Boolean)])].sort().reverse(),old=$('season29').value;
  $('season29').replaceChildren(...years.map(y=>new Option(y,y)));if(years.includes(old))$('season29').value=old;renderSeason29();
  const matrix=checkoutMatrix29(coach22.logs);$('matrix29').replaceChildren(...Object.entries(matrix).sort((a,b)=>Number(a[0])-Number(b[0])).map(([n,v])=>statTile29(v.finishes+'/'+v.attempts,n+' · '+Math.round(v.finishes/v.attempts*100)+'%')));
  if(!Object.keys(matrix).length)$('matrix29').textContent=tr23('Nog geen checkoutbeurten.','No checkout visits recorded yet.');
  const groups={};for(const r of coach22.logs.filter(r=>r.kind==='x01'&&Number.isFinite(r.botTarget))){const k=Math.round(r.botTarget);const x=groups[k]||(groups[k]={wins:0,total:0,darts:0,points:0});x.total++;x.wins+=Number(r.win);x.darts+=r.darts;x.points+=r.score;}
  $('botHistory29').replaceChildren(...Object.entries(groups).map(([k,v])=>{const p=document.createElement('p');p.textContent='Bot ~'+k+' · '+v.wins+'/'+v.total+' wins · '+average29([v])+' avg';return p;}));
  if(!Object.keys(groups).length)$('botHistory29').textContent=tr23('Nog geen botlegs geregistreerd.','No bot legs recorded yet.');
  $('coachAdvice29').textContent=coachAdvice29();
}
$('season29').onchange=renderSeason29;
function highlightsFor29(g){
  return coach22.logs.filter(r=>r.matchId===g.id).slice().reverse().flatMap(r=>{
    const players=r.players||[{name:g.players[0].name,points:r.score,darts:r.darts,checkout:r.checkout,visits:r.visits}];
    return players.flatMap(p=>{const highs=(p.visits||[]).filter(v=>v.score>=140&&!v.bust).map(v=>'Leg '+r.legNo+' · '+p.name+' · '+v.score);
      if(p.checkout>0)highs.push('Leg '+r.legNo+' · '+p.name+' · '+p.checkout+' checkout / '+p.darts+' darts');
      return highs;});
  });
}
$('highlightsButton29').onclick=()=>{
  const g=coach22.match;if(!g)return;
  $('highlightSummary29').textContent=g.players.map(p=>p.name+' · '+p.legWins+' legs · '+p.sets+' sets').join(' / ');
  const lines=highlightsFor29(g);$('highlightRows29').replaceChildren(...lines.map(s=>{const p=document.createElement('p');p.textContent=s;return p;}));
  if(!lines.length)$('highlightRows29').textContent=tr23('Nog geen highlights.','No highlights yet.');
  $('highlights29').showModal();
};
$('highlightClose29').onclick=()=>$('highlights29').close();
function drawSpectator29(g){
  if(!spectator29||spectator29.closed||!g)return;
  try{
    const doc=spectator29.document,root=doc.getElementById('scoreboard29');if(!root)return;
    root.replaceChildren();
    const title=doc.createElement('h1');title.textContent='DARTVIBES TV  ·  '+(g.career50?.event|| (g.kind==='cricket'?g.variant.toUpperCase():g.kind.toUpperCase()))+'  ·  LEG '+g.legNo+(g.firstSets>1?' · SETS':'');root.append(title);
    const grid=doc.createElement('main');for(const [i,p] of g.players.entries()){
      const card=doc.createElement('article'),label=doc.createElement('h2'),score=doc.createElement('strong'),meta=doc.createElement('p');
      label.textContent=p.name+(p.partner?' & '+p.partner:'');score.textContent=g.kind==='x01'?p.rest:g.kind==='clock'?uClockTarget(g,p):g.kind==='target'?p.hitCount:p.points;meta.textContent=p.darts+' darts · '+p.legWins+' legs · '+p.sets+' sets'+(g.kind==='x01'&&p.darts?' · '+(3*p.points/p.darts).toFixed(1)+' avg':'');
      if(i===g.active&&!g.legDone)card.className='active';card.append(label,score,meta);if(g.kind==='x01'){const m=playerMetrics40(g,i),extra=doc.createElement('p');extra.textContent='FIRST 9 '+m.first9+' · DUBBELS '+m.doubles+' · HOOGSTE FINISH '+m.finish;card.append(extra);}grid.append(card);
    }root.append(grid);const m=doc.createElement('h2');m.textContent=g.message;root.append(m);
  }catch{spectator29=null;}
}
const spectButton29=document.createElement('button');spectButton29.type='button';spectButton29.textContent='DartVibes TV · Spectator';
spectButton29.onclick=()=>{
  spectator29=window.open('about:blank','DartVibesSpectator','width=1100,height=650');
  if(!spectator29){$('uMessage').textContent=tr23('Sta pop-ups toe voor Spectator Mode.','Allow pop-ups for Spectator Mode.');return;}
  const doc=spectator29.document;doc.open();doc.write('<!doctype html><html><head><title>DartVibesNL · Spectator</title><style>body{margin:0;background:#11141a;color:#fff;font-family:system-ui;text-align:center;padding:4vw}main{display:flex;gap:3vw}article{flex:1;background:#222933;padding:3vw;border:2px solid #444;border-radius:12px}article.active{border-color:#f6d54d}strong{font-size:clamp(75px,18vw,220px);line-height:1;color:#f6d54d}h1{font-size:2.5vw}h2{font-size:3vw}p{font-size:2vw}</style></head><body><div id="scoreboard29"></div></body></html>');doc.close();drawSpectator29(coach22.match);
};
$('unifiedExtras25').append(spectButton29);
function refreshMatch29(g){
  const disabled=g.legDone||g.paused||g.players[g.active].bot;
  for(const b of $('quick29').children)b.disabled=disabled;
  $('voiceScore29').disabled=disabled;$('highlightsButton29').hidden=g.kind!=='x01'||!g.legDone;
  if(recognizer29&&disabled)recognizer29.abort();drawSpectator29(g);updateAwake29();refresh30(g);
}
function refreshLegacy29(){for(const b of $('quick').children)b.disabled=!!state?.done;if(typeof battleButton30!=='undefined')battleButton30.hidden=mode!=='random';updateAwake29();}
Object.assign(translations23,{'Scherm aanhouden tijdens het spelen':'Keep screen awake while playing','Eigen opnames gebruiken':'Use own recordings','Seizoen (kalenderjaar)':'Season (calendar year)','Opname opslaan':'Save recording','Beluister':'Listen','Verwijder opname':'Delete recording','Sluiten':'Close','Standaard':'Defaults','Kies zes verschillende geldige beurtscores.':'Choose six different valid visit scores.'});

/* DartVibesNL 3.0 */
var settings30={routes:{},bots:[],presets:[],notes:{},theme:'classic',colors:['#f6d54d','#5f9df7'],performance:false,homeStats:false,randomBattle:false,backup:true};
let battle30=null,battleUndo30=[],archiveSelected30=null,lastBackup30=0,installPrompt30=null;
const $30=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
function button30(text,fn,cls=''){const e=$30('button',text,cls);e.type='button';e.onclick=fn;return e;}
function label30(text,control){const e=$30('label',text);e.append(control);return e;}
function input30(type,value=''){const e=$30('input');e.type=type;e.value=String(value);return e;}
function save30(){writeLocal(storageKey()+'-settings30',settings30);}
function load30(){
 const v=readLocal(storageKey()+'-settings30',{});settings30={...settings30,...v,routes:v.routes||{},bots:Array.isArray(v.bots)?v.bots:[],presets:Array.isArray(v.presets)?v.presets:[],notes:v.notes||{}};
 battle30=readLocal(storageKey()+'-battle30',null);
 load31();
 applyTheme30();renderPrefs30();renderPresets30();renderArchive30();updateInstall30();renderBattle30();
}
function renderTiles30(root,choose){
 const grid=$30('div',undefined,'tiles30');
 const cards=[
  ['MATCH','Speel X01 · solo, vriend of dartbot','◎','red',()=>openLibrary('x01')],

  ['CRICKET','Cricket & Tactics · sluit je nummers','⊗','orange',()=>openLibrary('cricket22')],
  ['CHECKOUTS','121, Big Fish, Random Checkout en meer','↗','green',()=>choose(1)],
  ['DUBBELS','Bob’s 27, Around the Clock en Target Practice','◉','blue',()=>choose(2)],
  ['SCORING','Scoring, 99 Darts en JDC','180','yellow',()=>choose(3)],
  ['PARTY GAMES','Shanghai, Killer en andere tactische games','✦','purple',()=>choose(4)],
  ['JOUW DARTSCARRIÈRE','Road to Glory · Q-School, rankings en toernooien','♜','green',()=>career50.open()],
  ['TOOLS','Statistieken, coach, calculator en back-up','▥','slate',()=>choose(6)]
 ];
 for(const [name,desc,icon,color,action] of cards){const b=button30('',action,'tile30 '+color);const mark=$30('span',icon,'tileIcon30');mark.setAttribute('aria-hidden','true');b.append(mark,$30('strong',name),$30('small',desc));grid.append(b);}
 renderResume31(root);
 root.append(grid);return true;
}
function routeValid30(rest,route){return Array.isArray(route)&&route.length>=1&&route.length<=3&&route.every(h=>allHitNames.includes(normalizeHit(h))&&normalizeHit(h)!=='Mis')&&isDoubleHit(normalizeHit(route.at(-1)))&&route.reduce((s,h)=>s+hitValue(normalizeHit(h)),0)===rest;}
function aim30(rest,count,rule='double'){return aim95(rest,count,{rule,preferred:Number(settings30.double10)||16});}
function selectedBot30(){const id=$('botProfile30')?.value;return settings30.bots.find(b=>b.id===id)||null;}
function botHit30(target,avg,style,profile,rng=Math.random){if(profile){const a=Number(isDoubleHit(target)?profile.finishing:profile.scoring);avg=Math.max(20,Math.min(110,a||avg));}return throw95(target,avg,style,rng);}
function trackVisit30(g,p,v){(g.timeline30||(g.timeline30=[])).push({leg:g.legNo,player:g.players.indexOf(p),score:v.score,n:v.n,rest:v.rest,bust:!!v.bust});}
function points30(n){return n>=2&&n<=170?Math.min(8,Math.max(1,Math.ceil((n-20)/20))):0;}
function botCheckout30(target,avg,rng=Math.random,profile=null){
 let rest=target,shots=[];
 for(let i=0;i<3;i++){const hit=botHit30(aim95(rest,3-i),avg,'balanced',profile,rng);shots.push(hit);const next=rest-hitValue(hit);if(next<0||next===1||(next===0&&!isDoubleHit(hit)))return {success:false,shots,rest:target,bust:true};rest=next;if(!rest)return {success:true,shots,rest:0};}
 return {success:false,shots,rest};
}
function battleTarget30(range,previous=0,rng=Math.random){
 const limits={easy:[2,60],medium:[61,100],hard:[101,170],all:[2,170]},[min,max]=limits[range]||limits.all;
 const pool=Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>n!==previous&&checkoutRoute(n,3));return pool[Math.floor(rng()*pool.length)]||min;
}
function battleStep30(game,score,n,finish,rng=Math.random){
 if(!game||game.done)return {error:'Wedstrijd afgelopen'};
 if(!Number.isInteger(score)||!Number.isInteger(n)||n<1||n>3||score<0||score>180)return {error:'Ongeldige score'};
 const target=game.target;
 if(finish?(score!==target||!possibleVisit23(score,n,'straight','double',true)):n!==3||!possible[3].has(score)||score===target)return {error:'Ongeldige beurt. Bevestig een checkout met het juiste aantal darts.'};
 const bot=botCheckout30(target,game.avg,rng,game.profile);
 const points=points30(target);
 game.rounds.push({target,player:score,darts:n,finish,bot:bot.shots,botFinish:bot.success,points:finish?points:0,botPoints:bot.success?points:0});
 game.you+=finish?points:0;game.other+=bot.success?points:0;
 if(game.rounds.length>=game.limit&&game.you!==game.other){game.done=true;game.winner=game.you>game.other?0:1;}
 else{game.target=battleTarget30(game.range,target,rng);}
 return {bot,points};
}
const battlePanel30=$30('section',undefined,'progressPanel featuredLab');battlePanel30.id='battlePanel30';battlePanel30.hidden=true;
battlePanel30.innerHTML='<h2>Random Checkout · Battle</h2><p>Dezelfde finish voor jou en de bot, drie darts per ronde. 2–40 = 1 punt, daarna +1 per twintig tot 170. Bij gelijkspel speel je verder.</p><div class="actions"><button id="soloBattle30">Solo Random Checkout</button></div><div id="battleSettings30"><label>Bereik <select id="battleRange30"><option value="all">2–170</option><option value="easy">2–60</option><option value="medium">61–100</option><option value="hard">101–170</option></select></label><label>Rondes <select id="battleLimit30"><option>5</option><option selected>10</option><option>20</option><option>30</option></select></label><label>Botgemiddelde <input id="battleAvg30" type="number" min="20" max="110" value="60"></label><button id="battleStart30" class="primary">Start battle</button></div><div id="battleActive30" hidden><div id="battleScores30" class="raceScores"></div><h2 id="battleTarget30"></h2><p id="battleHint30"></p><label>Beurtscore <input id="battleInput30" type="number" min="0" max="180" inputmode="numeric"></label><div id="battleKeys30" class="keypad23"></div><label>Aantal darts bij finish <select id="battleDarts30"><option>1</option><option>2</option><option selected>3</option></select></label><div class="actions"><button id="battleMiss30">Geen checkout</button><button id="battleSubmit30" class="primary">Checkout bevestigen</button><button id="battleUndo30">Undo</button></div><p id="battleMsg30" role="status"></p><div id="battleHistory30"></div></div>';
$('labGrid').append(battlePanel30);
const battleButton30=button30('Random Checkout Battle · tegen bot',openBattle30,'primary');
$('randomSettings').after(battleButton30);
function openBattle30(){settings30.randomBattle=true;save30();showLabCard(battlePanel30);renderBattle30();}
$('soloBattle30').onclick=openSoloRandom31;
function saveBattle30(){writeLocal(storageKey()+'-battle30',battle30);}
$('battleStart30').onclick=()=>{
 if(battle30&&!battle30.done&&battle30.rounds.length&&!confirm('Huidige battle vervangen?'))return;
 const range=$('battleRange30').value;
 battle30={id:newId(),range,limit:Number($('battleLimit30').value),avg:clampInt($('battleAvg30').value,20,110,60),target:battleTarget30(range),rounds:[],you:0,other:0,done:false};
 battleUndo30=[];saveBattle30();renderBattle30();announce(['Game on!','You require '+scoreWords(battle30.target)]);
};
for(const key of ['1','2','3','4','5','6','7','8','9','C','0','⌫'])$('battleKeys30').append(button30(key,()=>{const f=$('battleInput30');f.value=key==='C'?'':key==='⌫'?f.value.slice(0,-1):(f.value+key).slice(0,3);}));
function battleSubmit30(finish){
 if(!battle30||battle30.done)return;
 const raw=$('battleInput30').value;if(raw===''&&finish){$('battleMsg30').textContent='Voer je finish in.';return;}
 const score=raw===''?0:Number(raw),snap=JSON.parse(JSON.stringify(battle30)),r=battleStep30(battle30,score,finish?Number($('battleDarts30').value):3,finish);
 if(r.error){$('battleMsg30').textContent=r.error;return;}
 battleUndo30.push(snap);saveBattle30();renderBattle30();
 const last=battle30.rounds.at(-1);$('battleMsg30').textContent=(last.finish?'Checkout! +'+last.points:'Geen checkout')+' · Bot: '+last.bot.join(' / ')+' · +'+last.botPoints;
 let left=last.target;
 const frames=last.bot.map((hit,i)=>{
   const before=left,aim=aim30(left,3-i);left-=hitValue(hit);
   return {aim,hit,before,after:r.bot.bust&&i===last.bot.length-1?'Bust':left};
 });
 showFlight(frames,'Dartbot',battle30.avg,()=>battle30?.rounds.at(-1)===last,()=>{},battlePanel30);
 announce([finish?'Game shot!':scoreWords(score),r.bot.success?'Game shot!':scoreWords(last.target-r.bot.rest),...(battle30.done?['Game shot and the match!']:['You require '+scoreWords(battle30.target)])]);
}
$('battleSubmit30').onclick=()=>battleSubmit30(true);$('battleMiss30').onclick=()=>battleSubmit30(false);$('battleUndo30').onclick=()=>{if(!battleUndo30.length)return;battle30=battleUndo30.pop();saveBattle30();renderBattle30();};
function renderBattle30(){
 const g=battle30;$('battleActive30').hidden=!g;if(!g)return;
 $('battleScores30').replaceChildren(scoreCard25(nickname()||'Jij',g.you,'punten'),scoreCard25('Dartbot',g.other,'punten'));
 $('battleTarget30').textContent=g.done?(g.winner===0?'Jij wint!':'Dartbot wint!'):'Ronde '+(g.rounds.length+1)+' · '+g.target+' · '+points30(g.target)+' punten';
 $('battleHint30').textContent=g.done?'':checkoutRoute(g.target,3)?.join(' · ')||'';
 $('battleInput30').value='';$('battleInput30').disabled=g.done;
 for(const id of ['battleSubmit30','battleMiss30','battleDarts30'])$(id).disabled=g.done;
 for(const b of $('battleKeys30').children)b.disabled=g.done;
 $('battleUndo30').disabled=!battleUndo30.length;
 $('battleHistory30').replaceChildren(...g.rounds.slice().reverse().map((r,i)=>$30('p','Ronde '+(g.rounds.length-i)+' · '+r.target+' · '+r.points+' – '+r.botPoints,'muted')));
}
function avg30(p){return p&&p.darts?3*p.points/p.darts:null;}
function matchLegs30(g){const rows=(g.scenario63?(g.scenarioResults63||[]):coach22.logs.filter(r=>r.matchId===g.id&&r.kind==='x01')).slice().sort((a,b)=>a.legNo-b.legNo);if(!g.legDone&&!g.done)rows.push({legNo:g.legNo,live:true,players:g.players.map(p=>({...p,points:p.points+(p.turn.length?p.turnStart-p.rest:0)})),duration:Math.round(uElapsed(g)/1000),timeline30:(g.timeline30||[]).filter(v=>v.leg===g.legNo)});return rows;}
const matchDialog30=$30('dialog',undefined,'qualityDialog matchDialog30');matchDialog30.id='matchDialog30';
matchDialog30.innerHTML='<h2 id="matchHead30">Match Stats</h2><div class="actions" id="matchTabs30"></div><div id="matchContent30"></div><button id="matchClose30" class="primary">Sluiten</button>';
document.body.append(matchDialog30);
let matchTab30='Legs';
const matchStatsButton30=button30('Leg Stats ↗',()=>openStats30(coach22.match),'legStats30');$('uGame').querySelector('.matchSurface25').append(matchStatsButton30);
for(const tab of ['Legs','Beurten','Vergelijk','Replay','Notities'])$('matchTabs30').append(button30(tab,()=>{matchTab30=tab;drawMatch30();}));
$('matchClose30').onclick=()=>matchDialog30.close();
function openStats30(g,tab='Legs'){if(!g)return;archiveSelected30=g;matchTab30=tab;drawMatch30();if(!matchDialog30.open)matchDialog30.showModal();}
function graph30(rows,colors){
 const svg=svgNode('svg',{viewBox:'0 0 360 180',role:'img','aria-label':'Gemiddelde per leg'}),avgs=rows.flatMap(r=>(r.players||[]).map(avg30)).filter(n=>n!==null);
 const top=Math.max(60,Math.ceil(Math.max(0,...avgs)/20)*20),x=i=>38+(rows.length<=1?150:300*i/(rows.length-1)),y=v=>145-120*v/top;
 for(let v=0;v<=top;v+=top/4){svg.append(svgNode('line',{x1:38,x2:342,y1:y(v),y2:y(v),stroke:'currentColor',opacity:.12}),svgNode('text',{x:30,y:y(v)+4,'text-anchor':'end',fill:'currentColor','font-size':10},String(Math.round(v))));}
 for(let p=0;p<2;p++){let path='',previous=false;rows.forEach((r,i)=>{const a=avg30(r.players?.[p]);if(a===null){previous=false;return;}path+=(previous?' L':' M')+x(i)+' '+y(a);previous=true;});if(path)svg.append(svgNode('path',{d:path,stroke:colors[p],fill:'none','stroke-width':2.5,'stroke-linejoin':'round'}));
 rows.forEach((r,i)=>{const a=avg30(r.players?.[p]);if(a!==null)svg.append(svgNode('circle',{cx:x(i),cy:y(a),r:3.5,fill:colors[p]}));});}
 rows.forEach((r,i)=>{if(rows.length<=12||i===0||i===rows.length-1||i%Math.ceil(rows.length/10)===0)svg.append(svgNode('text',{x:x(i),y:166,'text-anchor':'middle',fill:'currentColor','font-size':10},String(r.legNo)+(r.live?'*':'')));});return svg;
}
function matchRows30(g){return g.archive?g.rows:matchLegs30(g);}
function drawMatch30(){
 const g=archiveSelected30;if(!g)return;
 const rows=matchRows30(g),root=$('matchContent30');root.replaceChildren();
 $('matchHead30').textContent='Match Stats · '+(g.players||[]).map(p=>p.name).join(' vs ');
 for(const b of $('matchTabs30').children)b.classList.toggle('selected',b.textContent===matchTab30);
 if(matchTab30==='Legs'){
 const totals=(g.players||[]).map((p,i)=>{let ps=rows.map(r=>r.players?.[i]).filter(Boolean);return {name:p.name,points:ps.reduce((s,v)=>s+v.points,0),darts:ps.reduce((s,v)=>s+v.darts,0)};});
 const tiles=$30('div',undefined,'insightGrid29');totals.forEach((p,i)=>{const t=statTile29(p.name+' · match AVG',avg30(p)?.toFixed(2)||'—');t.style.borderColor=settings30.colors[i];tiles.append(t);});root.append(tiles,graph30(rows,settings30.colors),$30('p','* = live leg','muted'));
 const table=$30('table',undefined,'legTable30'),head=$30('tr');['Leg',...(g.players||[]).map(p=>p.name),'Darts winnaar'].forEach(s=>head.append($30('th',s)));table.append(head);
 rows.forEach(r=>{const tr=$30('tr');tr.append($30('td',r.legNo+(r.live?' · live':'')));for(const i of (g.players||[]).keys()){const p=r.players?.[i];const td=$30('td',avg30(p)?.toFixed(2)||'—');if(r.winnerIndex===i)td.style.fontWeight='800';td.style.color=settings30.colors[i];tr.append(td);}tr.append($30('td',r.players?.[r.winnerIndex]?.darts??'—'));table.append(tr);});root.append(table);
 }else if(matchTab30==='Beurten'||matchTab30==='Replay'){
 const visits=rows.flatMap(r=>r.timeline30||[]);if(!visits.length){root.append($30('p','Geen chronologische beurten opgeslagen voor deze wedstrijd.'));return;}
 if(matchTab30==='Replay'){
 const range=input30('range',0);range.min=0;range.max=visits.length-1;range.step=1;range.setAttribute('aria-label','Beurt in wedstrijd');const output=$30('p');output.setAttribute('role','status');const show=()=>{const v=visits[Number(range.value)];output.textContent='Beurt '+(Number(range.value)+1)+' / '+visits.length+' · Leg '+v.leg+' · '+(g.players[v.player]?.name||'Speler')+' · '+(v.bust?'Bust':v.score)+' · rest '+v.rest;};range.oninput=show;root.append(range,output,button30('Eerste',()=>{range.value=0;show();}),button30('Laatste',()=>{range.value=visits.length-1;show();}),button30('Vorige',()=>{range.value=Math.max(0,Number(range.value)-1);show();}),button30('Volgende',()=>{range.value=Math.min(visits.length-1,Number(range.value)+1);show();}));show();
 }else for(const v of visits)root.append($30('p','L'+v.leg+' · '+(g.players[v.player]?.name||'Speler')+' · '+(v.bust?'Bust':v.score)+' → '+v.rest));
 }else if(matchTab30==='Vergelijk'){
 for(const [i,p] of g.players.entries()){
 const all=rows.map(r=>r.players?.[i]).filter(Boolean),visits=all.flatMap(v=>v.visits||[]),at=all.reduce((s,v)=>s+(v.doubleAttempts||0),0),hits=all.reduce((s,v)=>s+(v.doubleHits||0),0),av=all.map(avg30).filter(v=>v!==null);
 root.append($30('h3',p.name),$30('p','60–99: '+visits.filter(v=>v.score>=60&&v.score<100).length+' · 100–139: '+visits.filter(v=>v.score>=100&&v.score<140).length+' · 140–179: '+visits.filter(v=>v.score>=140&&v.score<180).length+' · 180: '+visits.filter(v=>v.score===180).length),$30('p','Dubbels: '+(at?Math.round(100*hits/at)+'% ('+hits+'/'+at+')':'—')+' · Beste leg AVG: '+(av.length?Math.max(...av).toFixed(2):'—')+' · Hoogste finish: '+Math.max(0,...all.map(v=>v.checkout||0))));
 }root.append($30('p','Totale legduur: '+Math.round(rows.reduce((s,r)=>s+(r.duration||0),0)/60)+' min · beslissende legs: '+rows.filter(r=>r.pressure30).length));
 }else{
 const box=$30('textarea');box.rows=4;box.maxLength=500;box.value=settings30.notes[g.id]||'';root.append(label30('Matchnotities',box),button30('Opslaan',()=>{settings30.notes[g.id]=box.value;save30();},'primary'));
 }
}
const archive30=$30('section',undefined,'studioSection');archive30.innerHTML='<h3>Match Archive</h3><div id="archiveList30"></div><h3>Personal Records Wall</h3><div id="records30" class="insightGrid29"></div><h3>Checkout Distribution</h3><div id="finishDist30"></div><h3>Training Days</h3><p id="streak30"></p><h3>Dubbelstatistieken per vak</h3><div id="doubles30" class="matrix29"></div><h3>Bot Rivalries</h3><div id="rivals30"></div>';
$('insights29').append(archive30);
function renderArchive30(){
 renderExtraInsights31();
 const root=$('archiveList30'),groups=new Map();
 for(const r of coach22.logs.filter(r=>r.kind==='x01'&&r.matchId&&r.players?.length)){if(!groups.has(r.matchId))groups.set(r.matchId,[]);groups.get(r.matchId).push(r);}
 root.replaceChildren();
 for(const [id,rows] of [...groups].slice(0,40)){rows.sort((a,b)=>a.legNo-b.legNo);const last=rows.at(-1);root.append(button30(last.date+' · '+last.players.map(p=>p.name).join(' vs ')+' · '+rows.length+' legs',()=>openStats30({id,archive:true,players:last.players,rows}),'archiveRow30'));}
 if(!groups.size)root.textContent='Speel eerst een X01-wedstrijd.';
 const legs=history.filter(r=>legModes29.has(r.mode)&&r.darts),wins=legs.filter(r=>r.win&&r.points===501);
 $('records30').replaceChildren(statTile29('BEST AVG',legs.length?Math.max(...legs.map(r=>3*r.points/r.darts)).toFixed(2):'—'),statTile29('BEST 501',wins.length?Math.min(...wins.map(r=>r.darts))+' darts':'—'),statTile29('HIGH FINISH',Math.max(0,...legs.map(r=>r.finish||0))));
 const dist={};for(const r of legs)if(r.finish>0)dist[r.finish]=(dist[r.finish]||0)+1;
 $('finishDist30').replaceChildren(...Object.entries(dist).sort((a,b)=>b[0]-a[0]).slice(0,25).map(([v,n])=>$30('p',v+' · '+n+'×')));
 const days=new Set(history.map(r=>r.date).concat(coach22.logs.map(r=>r.date),lab.drills.map(r=>r.date),ext.results.map(r=>r.date)));
 $('streak30').textContent=days.size+' unieke trainingsdagen';
 $('doubles30').replaceChildren(...[...Array.from({length:20},(_,i)=>'D'+(i+1)),'Bull'].map(d=>{const n=ext.double[d],tile=statTile29(n?.attempts?n.hits+'/'+n.attempts:'—',d);if(n?.attempts)tile.style.background='rgba(64,160,103,'+(.08+.45*n.hits/n.attempts)+')';return tile;}));
 const rivals={};for(const r of coach22.logs.filter(r=>r.kind==='x01'&&r.botTarget!=null)){const key=r.opponent+' ~'+Math.round(r.botTarget),v=rivals[key]||(rivals[key]={w:0,n:0});v.n++;v.w+=Number(r.win);}
 $('rivals30').replaceChildren(...Object.entries(rivals).map(([k,v])=>$30('p',k+' · '+v.w+'/'+v.n+' gewonnen')));
}
function matchPoint30(g,i){const p=g.players[i];return !g.solo&&!g.legDone&&p.legWins===g.firstTo-1&&p.sets===g.firstSets-1;}
const pointBadge30=$30('p',undefined,'pointBadge30');$('uGame').querySelector('.matchSurface25').prepend(pointBadge30);
function refresh30(g){
 refresh31(g);
 matchStatsButton30.hidden=g.kind!=='x01';const p=g.players[g.active];
 pointBadge30.hidden=g.kind!=='x01'||!matchPoint30(g,g.active);pointBadge30.textContent=pointBadge30.hidden?'':p.name+' · MATCH POINT';
 $('uScores').style.setProperty('--p1color',settings30.colors[0]);$('uScores').style.setProperty('--p2color',settings30.colors[1]);
 $('uGame').dataset.theme30=settings30.theme;
 if(g.kind==='x01')for(const [i,el] of [...$('uScores').children].entries()){
 const v=g.players[i],last=v.visits.slice(-5).map(x=>x.bust?'B':x.score).join(' · ');if(last)el.append($30('small',last,'lastFive30'));
 }
 if(matchDialog30.open&&archiveSelected30?.id===g.id&&!archiveSelected30.archive){archiveSelected30=g;drawMatch30();}
 if(g.kind==='x01'&&!g.legDone&&!p.bot&&p.rest<=170&&g.input==='board'&&g.ruleOut==='double')$('uHint').textContent=checkoutRoute(p.rest,3-p.turn.length)?.join(' · ')||'';
 const errs=checkGame30(g);if(errs.length)$('uMessage').textContent='Spelcontrole: '+errs.join(' · ');
}
const profile30=$30('section',undefined,'studioSection');profile30.innerHTML='<h3>3.0 · Wedstrijdvoorkeuren</h3><label>Scorebordstijl <select id="theme30"><option value="classic">Arena</option><option value="stage">Stage</option><option value="minimal">Minimal</option></select></label><div class="actions"><label>Speler 1 <input id="color130" type="color"></label><label>Speler 2 <input id="color230" type="color"></label></div><label><input id="performance30" type="checkbox"> Performance Mode</label><label><input id="homeStats30" type="checkbox"> Toon dashboard op startscherm</label><label><input id="backup30" type="checkbox"> Automatische lokale reservekopie</label><button id="install30">Installeer app</button><p id="installStatus30" class="muted"></p><h3>Eigen checkout route</h3><label>Restscore <input id="routeScore30" type="number" min="2" max="170" value="121"></label><label>Route (bijv. T20 T11 D14) <input id="routeValue30" maxlength="24"></label><div class="actions"><button id="routeSave30">Opslaan</button><button id="routeRemove30">Verwijder</button></div><p id="routeStatus30"></p><h3>Custom Bot Profiles</h3><label>Naam <input id="botName30" maxlength="24"></label><label>Scoring AVG <input id="botScoring30" type="number" min="20" max="110" value="60"></label><label>Finishing skill (AVG-equivalent) <input id="botFinish30" type="number" min="20" max="110" value="60"></label><button id="botSave30">Bot opslaan</button><div id="botList30"></div><h3>Update Center</h3><p>3.0 · Tegelmenu, leggrafiek, checkout battle, matcharchief, eigen routes, bots, lokale back-up en offline shell.</p><button id="selfTest30">Bugcontrole uitvoeren</button><pre id="selfResult30" class="muted"></pre>';
$('qualityPrefs').after(profile30);
const botSelect30=$30('select');botSelect30.id='botProfile30';$('uBotStyleLabel').after(label30('Eigen botprofiel',botSelect30));
function applyTheme30(){document.documentElement.classList.toggle('performance30',!!settings30.performance);document.documentElement.classList.toggle('homeStats30',!!settings30.homeStats);}
function renderPrefs30(){
 $('theme30').value=settings30.theme;$('color130').value=settings30.colors[0];$('color230').value=settings30.colors[1];$('performance30').checked=settings30.performance;$('homeStats30').checked=settings30.homeStats;$('backup30').checked=settings30.backup;
 const selected=botSelect30.value;botSelect30.replaceChildren(new Option('Standaard dartbot',''),...settings30.bots.map(b=>new Option(b.name,b.id)));if(settings30.bots.some(b=>b.id===selected))botSelect30.value=selected;
 $('botList30').replaceChildren(...settings30.bots.map(b=>{const row=$30('div',undefined,'actions');row.append($30('span',b.name+' · '+b.scoring+'/'+b.finishing),button30('Verwijder',()=>{settings30.bots=settings30.bots.filter(v=>v.id!==b.id);save30();renderPrefs30();}));return row;}));
 renderRoute30();
}
botSelect30.onchange=()=>{const b=selectedBot30();if(!b)return;$('uOpp').value='bot';$('uOther').value=b.name;$('uBotLevel').value='custom';$('uCustomAvg').value=b.scoring;configureU();saveMatchPrefs23();};
for(const id of ['theme30','color130','color230','performance30','homeStats30','backup30'])$(id).onchange=()=>{settings30.theme=$('theme30').value;settings30.colors=[$('color130').value,$('color230').value];settings30.performance=$('performance30').checked;settings30.homeStats=$('homeStats30').checked;settings30.backup=$('backup30').checked;save30();applyTheme30();if(coach22.match)renderU();};
function renderRoute30(){$('routeValue30').value=(settings30.routes[$('routeScore30').value]||[]).join(' ');}
$('routeScore30').onchange=renderRoute30;
$('routeSave30').onclick=()=>{const n=Number($('routeScore30').value),route=$('routeValue30').value.trim().split(/[ ,+]+/).map(x=>normalizeHit(x.toUpperCase()==='BULL'?'Bull':x.toUpperCase()));if(!routeValid30(n,route)){$('routeStatus30').textContent='Geen geldige double-out route.';return;}settings30.routes[n]=route;save30();routeCache.clear();$('routeStatus30').textContent='Route opgeslagen.';};
$('routeRemove30').onclick=()=>{delete settings30.routes[$('routeScore30').value];save30();routeCache.clear();renderRoute30();};
$('botSave30').onclick=()=>{const name=$('botName30').value.trim();if(!name||settings30.bots.length>=20)return;settings30.bots.push({id:newId(),name,scoring:clampInt($('botScoring30').value,20,110,60),finishing:clampInt($('botFinish30').value,20,110,60)});save30();renderPrefs30();};
const presets30=$30('details',undefined,'studioSection');presets30.innerHTML='<summary>Wedstrijdpresets</summary><label>Naam <input id="presetName30" maxlength="24"></label><div class="actions"><button id="presetSave30">Opslaan</button><select id="presetList30"></select><button id="presetLoad30">Laden</button><button id="presetDelete30">Verwijder</button></div>';
$('unifiedSettings').after(presets30);
function renderPresets30(){$('presetList30').replaceChildren(...settings30.presets.map(p=>new Option(p.name,p.id)));}
$('presetSave30').onclick=()=>{const name=$('presetName30').value.trim();if(!name||settings30.presets.length>=20)return;const data={};for(const id of matchPrefIds23)data[id]=$(id).type==='checkbox'?$(id).checked:$(id).value;settings30.presets.push({id:newId(),name,data,bot:botSelect30.value});save30();renderPresets30();};
$('presetLoad30').onclick=()=>{const p=settings30.presets.find(v=>v.id===$('presetList30').value);if(!p)return;if(p.data.uStart==='201'){p.data.uStart='custom';p.data.uCustomStart=p.data.uCustomStart||'201';}for(const id of matchPrefIds23){if(p.data[id]===undefined)continue;if($(id).type==='checkbox')$(id).checked=!!p.data[id];else $(id).value=p.data[id];}botSelect30.value=p.bot||'';configureU();saveMatchPrefs23();};
$('presetDelete30').onclick=()=>{settings30.presets=settings30.presets.filter(v=>v.id!==$('presetList30').value);save30();renderPresets30();};
function backup30(){
 if(!ready||!settings30?.backup||Date.now()-lastBackup30<30000)return;
 if(writeLocal(storageKey()+'-auto30',{at:Date.now(),history,coach:coach22,lab,ext,v2,settings:settings30,battle:battle30}))lastBackup30=Date.now();
}
$('backupExport').after(button30('Download automatische back-up',()=>{const v=readLocal(storageKey()+'-auto30',null);if(!v){$('backupStatus').textContent='Nog geen reservekopie.';return;}const url=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'})),a=$30('a');a.href=url;a.download='dartvibesnl-auto-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
function updateInstall30(){$('installStatus30').textContent=window.matchMedia('(display-mode: standalone)').matches?'Je gebruikt de app.':installPrompt30?'Installatie beschikbaar.':'Open je browsermenu en kies App installeren / Toevoegen aan startscherm (indien beschikbaar).';}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt30=e;updateInstall30();});
$('install30').onclick=async()=>{if(!installPrompt30){updateInstall30();return;}await installPrompt30.prompt();installPrompt30=null;updateInstall30();};

function checkGame30(g){
 if(!g||!Array.isArray(g.players)||!g.players.length)return ['Geen geldige wedstrijd'];
 const errors=[];for(const p of g.players){if(!Number.isFinite(p.darts)||p.darts<0||!Number.isFinite(p.points)||p.points<0)errors.push('Ongeldige statistiek');if(g.kind==='x01'&&(!Number.isFinite(p.rest)||p.rest<0||p.rest>p.start))errors.push('Ongeldige restscore');if(g.kind==='cricket'&&Object.values(p.marks||{}).some(m=>m<0||m>3))errors.push('Ongeldige mark');}
 if(g.active<0||g.active>=g.players.length)errors.push('Ongeldige beurt');return errors;
}
function selfTests30(){
 const results=[];const test=(name,f)=>{try{results.push({name,pass:!!f()});}catch(e){results.push({name,pass:false,error:String(e.message||e)});}};
 test('Puntenverdeling 2–170',()=>[2,40,41,60,61,80,81,100,101,120,121,140,141,160,161,170].every((n,i)=>points30(n)===Math.floor(i/2)+1));
 test('Checkout routes 2–170',()=>{for(let n=2;n<=170;n++){const r=checkoutRoute(n,3);if(r&&!routeValid30(n,r))return false;if(!r&&![159,162,163,165,166,168,169].includes(n))return false;}return true;});
 test('Setup 210 combinaties',()=>[...Array.from({length:20},(_,i)=>'D'+(i+1)),'Bull'].every(d=>Array.from({length:10},(_,i)=>setupTarget28(d,i)).every(n=>possible[2].has(n-hitValue(d)))));
 test('Score 179 geweigerd',()=>!possible[3].has(179));
 test('Checkout 170 geldig, 169 ongeldig',()=>possibleVisit23(170,3,'straight','double',true)&&!possibleVisit23(169,3,'straight','double',true));
 test('Bot checkout D20 bij perfecte worp',()=>botCheckout30(40,60,()=>0).success);
 test('Battle score en sudden death',()=>{const g={target:40,avg:60,range:'all',limit:1,rounds:[],you:0,other:0,done:false};battleStep30(g,40,1,true,()=>0);return g.you===1&&g.other===1&&!g.done&&g.rounds.length===1;});
 test('Battle ongeldige invoer',()=>{const g={target:40,avg:60,rounds:[],you:0,other:0};return !!battleStep30(g,179,3,false).error&&g.rounds.length===0;});
 test('Quick scores validatie',()=>legalQuick29([26,45,60,85,100,140])&&!legalQuick29([26,45,60,85,100,179]));
 test('Taal scoreparser',()=>parseSpoken29('honderdtachtig')===180&&parseSpoken29('one hundred and forty')===140&&parseSpoken29('179')===null);
 test('Leggemiddelde gewogen',()=>avg30({points:501,darts:15})===100.2);
 test('Huidige wedstrijd geldig',()=>!coach22.match||checkGame30(coach22.match).length===0);
 return results;
}
$('selfTest30').onclick=()=>{const results=selfTests30();$('selfResult30').textContent=results.filter(r=>r.pass).length+'/'+results.length+' controles geslaagd\n'+results.map(r=>(r.pass?'✓ ':'✗ ')+r.name+(r.error?' · '+r.error:'')).join('\n');};
// The feedback centre is attached after the existing navigation is built.
$('bugCopy').onclick=()=>feedback152($('bugText').value);

battleButton30.hidden=true;

let soloRedirect31=false,effectAudio31=null,effectURL31=null;
function openSoloRandom31(){soloRedirect31=true;settings30.randomBattle=false;try{openLibrary('random');}finally{soloRedirect31=false;}}
const randomChoice31=$30('dialog',undefined,'qualityDialog');randomChoice31.innerHTML='<h2>Random Checkout</h2><p>Kies je tegenstander.</p>';document.body.append(randomChoice31);
randomChoice31.append(button30('Solo training',()=>{randomChoice31.close();openSoloRandom31();}),button30('Battle tegen Dartbot',()=>{randomChoice31.close();openBattle30();},'primary'),button30('Annuleren',()=>randomChoice31.close()));
function openRandomChoice31(){if(!randomChoice31.open)randomChoice31.showModal();}
function stashMatch31(g){
 if(!g||g.done||!g.players?.some(p=>p.darts)&&!g.career50&&!g.scenario63||checkGame30(g).length)return;
 const copy=JSON.parse(JSON.stringify(g));copy.elapsed=uElapsed(g);copy.paused=true;copy.started=Date.now();
 settings30.suspended=[copy,...(settings30.suspended||[]).filter(v=>v.id!==g.id)].slice(0,12);save30();
}
function resumeMatch31(g){
 if(!g||g.done||checkGame30(g).length)return;
 if(coach22.match?.id!==g.id)stashMatch31(coach22.match);
 settings30.suspended=(settings30.suspended||[]).filter(v=>v.id!==g.id);save30();
 const same=coach22.match?.id===g.id;
 coach22.match=JSON.parse(JSON.stringify(g));coach22.match.elapsed=g.paused?g.elapsed:uElapsed(g);coach22.match.paused=false;coach22.match.started=Date.now();if(!same)uUndo=[];
 $('uKind').value=g.kind;$('uInput').value=g.input;showLabCard($('unifiedPanel'));configureU();$('unifiedPanel').classList.add('playing22');runUBot();saveCoach22();renderU();
}
function renderResume31(root){
 const current=coach22.match&&!coach22.match.done?coach22.match:null,stored=(settings30.suspended||[]).filter(g=>g.id!==current?.id&&!g.done),legacy=readLocal(storageKey()+'-resume21',null);
 const total=(current?1:0)+stored.length+(battle30&&!battle30.done?1:0)+(legacy?.state&&!legacy.state.done?1:0);
 if(!total)return;
 const d=$30('details',undefined,'resumeList31');d.append($30('summary',total+' · Onafgemaakte spellen'));
 for(const g of [current,...stored].filter(Boolean)){const row=$30('div',undefined,'actions');row.append(button30(g.kind.toUpperCase()+' · '+g.players.map(p=>p.name).join(' vs ')+' · Leg '+g.legNo,()=>resumeMatch31(g)));if(g.id!==current?.id)row.append(button30('Verwijder',()=>{if(!confirm('Opgeslagen wedstrijd verwijderen? Resultaten blijven bewaard.'))return;settings30.suspended=settings30.suspended.filter(x=>x.id!==g.id);save30();renderLibrary();}));d.append(row);}
 if(battle30&&!battle30.done)d.append(button30('Random Checkout Battle',openBattle30));
 if(legacy?.state&&!legacy.state.done)d.append(button30('Training · '+legacy.mode,()=>{const saved=coach22.match;coach22.match=null;try{$('resumeGame').click();}finally{coach22.match=saved;}}));
 root.append(d);
}
function saveRecovery31(){
 if(!ready||!coach22.match)return;const g=coach22.match;
 writeLocal(storageKey()+'-undo31',{matchId:g.id,leg:g.legNo,items:uUndo.slice(-12).filter(s=>s.game?.id===g.id)});
}
function load31(){
 settings30.suspended=(Array.isArray(settings30.suspended)?settings30.suspended:[]).filter(g=>!g.done&&!checkGame30(g).length).slice(0,12);
 const saved=readLocal(storageKey()+'-undo31',null);if(saved&&coach22.match&&saved.matchId===coach22.match.id&&saved.leg===coach22.match.legNo&&Array.isArray(saved.items))uUndo=saved.items.filter(s=>s.game?.id===coach22.match.id&&s.game.legNo===coach22.match.legNo&&!checkGame30(s.game).length).slice(-12);
 renderLeague31();
}
function correctedPlayer31(g,index,visitIndex,value){
 const p=g.players[index];if(g.kind!=='x01'||g.input!=='number'||g.ruleIn!=='straight'||g.legDone||g.done||!p||p.bot||g.players.some(v=>v.turn.length)||!p.visits[visitIndex])return {error:'Correctie alleen in een lopende numerieke straight-in leg.'};
 if(!Number.isInteger(value)||!possible[3].has(value))return {error:'Onmogelijke score.'};
 const v=JSON.parse(JSON.stringify(p)),visits=v.visits;if(visits.some(x=>x.n!==3||x.hits?.length))return {error:'Per-pijl beurten kunnen hier niet worden gecorrigeerd.'};
 visits[visitIndex]={...visits[visitIndex],score:value,bust:false};delete visits[visitIndex].camera13;
 let rest=v.start,points=0,firstPoints=0,firstDarts=0,tons=0,maxes=0,scoringDarts=0,setupDarts=0,finishDarts=0;
 for(const [i,t] of visits.entries()){
  const before=rest,after=before-t.score;
  if(after<=0||(after===1&&g.ruleOut!=='straight'))return {error:'Correctie zou een eerdere finish of bust veroorzaken. Gebruik Undo tot die beurt.'};
  t.restBefore=before;t.rest=after;rest=after;points+=t.score;
  if(i<3){firstPoints+=t.score;firstDarts+=3;}if(t.score>=100)tons++;if(t.score===180)maxes++;
  if(before>170)scoringDarts+=3;else if(before>50)setupDarts+=3;else finishDarts+=3;
 }
 Object.assign(v,{rest,points,firstPoints,firstDarts,tons,maxes,scoringDarts,setupDarts,finishDarts,turnStart:rest,checkoutScore:0});
 return {player:v};
}
function applyCorrection31(index,visitIndex,value){
 const g=coach22.match,r=correctedPlayer31(g,index,visitIndex,value);if(r.error)return r.error;
 const snap={game:JSON.parse(JSON.stringify(g)),ids:coach22.logs.map(r=>r.id),heat:lab.heat.length,botHeat:v2.botHeat.length};
 g.players[index]=r.player;let n=0;for(const t of g.timeline30||[])if(t.leg===g.legNo&&t.player===index){const v=r.player.visits[n++];if(v)Object.assign(t,{score:v.score,rest:v.rest,bust:v.bust});}
 uUndo=[snap];g.message='Score gecorrigeerd · botbeurten behouden';saveCoach22();renderU();return '';
}
const drawOriginal31=drawMatch30;
drawMatch30=function(){
 if(!archiveSelected30)return;const g=archiveSelected30,rows=matchRows30(g);
 if(matchTab30==='Rapport'||matchTab30==='Darts'){
  const root=$('matchContent30');root.replaceChildren();$('matchHead30').textContent='Match Stats · '+g.players.map(p=>p.name).join(' vs ');
  for(const b of $('matchTabs30').children)b.classList.toggle('selected',b.textContent===matchTab30);
  if(matchTab30==='Darts'){
   root.append($30('h3','Darts per gewonnen leg'));
   const won=rows.filter(r=>Number.isInteger(r.winnerIndex)&&r.players?.[r.winnerIndex]?.darts);
   for(const r of won){const p=r.players[r.winnerIndex],line=$30('div',undefined,'dartBar31'),bar=$30('span');bar.style.width=Math.min(100,p.darts/Math.max(30,...won.map(x=>x.players[x.winnerIndex].darts))*100)+'%';bar.style.background=settings30.colors[r.winnerIndex];line.append($30('small','L'+r.legNo+' · '+p.name),bar,$30('b',p.darts));root.append(line);}
   if(!won.length)root.append($30('p','Nog geen gewonnen legs.'));return;
  }
  const deciders=rows.filter(r=>r.pressure30);
  for(const [i,p] of g.players.entries()){
   const ps=rows.map(r=>r.players?.[i]).filter(Boolean),first=ps.map(p=>p.firstNine).filter(Number.isFinite),vs=ps.flatMap(p=>p.visits||[]),mean=vs.length?vs.reduce((s,v)=>s+v.score,0)/vs.length:0,sd=vs.length?Math.sqrt(vs.reduce((s,v)=>s+(v.score-mean)**2,0)/vs.length):null;
   const press=deciders.map(r=>r.players?.[i]).filter(Boolean),total={points:press.reduce((s,v)=>s+v.points,0),darts:press.reduce((s,v)=>s+v.darts,0)};
   root.append($30('h3',p.name),$30('p','First 9 AVG: '+(first.length?(first.reduce((a,b)=>a+b,0)/first.length).toFixed(2):'—')+' · spreiding beurt: '+(sd===null?'—':sd.toFixed(1))),$30('p','Decider AVG: '+(avg30(total)?.toFixed(2)||'—')+' · '+press.length+' beslissende legs'),$30('p','Double-in: '+ps.filter(v=>v.openDarts!=null).map(v=>v.openDarts+' darts').join(' / ')+' · '+ps.filter(v=>v.openVisits!=null).map(v=>v.openVisits+' openingsbeurten').join(' / ')));
  }
  const winners=rows.filter(r=>Number.isInteger(r.winnerIndex)),totals=g.players.map((p,i)=>winners.filter(r=>r.winnerIndex===i).length);
  let balance=0,low=0,high=0;for(const r of winners){balance+=r.winnerIndex===0?1:-1;low=Math.min(low,balance);high=Math.max(high,balance);}
  const leader=totals.length===2&&totals[0]!==totals[1]?totals.indexOf(Math.max(...totals)):-1;
  root.append($30('p','Legs: '+totals.join(' – ')+' · '+(leader<0?'Gelijk':g.players[leader].name+' heeft de meeste legs gewonnen.')),$30('p','Grootste achterstand per speler: '+(-low)+' / '+high+' legs'),button30('Download wedstrijdkaart',()=>shareMatch31(g,rows),'primary'));return;
 }
 drawOriginal31();
 if(matchTab30==='Beurten'&&!g.archive&&g.kind==='x01'&&!g.legDone&&g.ruleIn==='straight'&&g.input==='number'){
  const root=$('matchContent30'),player=$30('select'),visit=$30('select'),value=input30('number',0),status=$30('p','','muted');
  player.replaceChildren(...g.players.map((p,i)=>p.bot?null:new Option(p.name,String(i))).filter(Boolean));
  const fill=()=>{visit.replaceChildren(...(g.players[Number(player.value)]?.visits||[]).map((v,i)=>new Option((i+1)+' · '+v.score,String(i))));value.value=g.players[Number(player.value)]?.visits[Number(visit.value)]?.score??'';};
  player.onchange=fill;visit.onchange=()=>{value.value=g.players[Number(player.value)]?.visits[Number(visit.value)]?.score??'';};fill();
  const panel=$30('div',undefined,'studioSection');panel.append($30('h3','Corrigeer een oudere beurt'),label30('Speler',player),label30('Beurt',visit),label30('Nieuwe score',value),button30('Corrigeer',()=>{if(value.value==='')return;const e=applyCorrection31(Number(player.value),Number(visit.value),Number(value.value));if(e)status.textContent=e;}),status);root.prepend(panel);
 }
};
for(const tab of ['Rapport','Darts'])$('matchTabs30').append(button30(tab,()=>{matchTab30=tab;drawMatch30();}));
function shareMatch31(g,rows){
 const snapshot={done:g.done,archive:g.archive,players:g.players.map(p=>({name:p.name}))},snapshotRows=JSON.parse(JSON.stringify(rows));
 const d=dialog63('Wedstrijdkaart','Bekijk de kaart voordat je deze opslaat of deelt. Namen zijn standaard verborgen.');
 d.id='resultCard15';
 const names=el63('input');names.type='checkbox';
 const canvas=$30('canvas');canvas.width=1080;canvas.height=720;canvas.setAttribute('role','img');
 const message=el63('p');message.setAttribute('role','status');
 const description=el63('textarea');description.readOnly=true;description.setAttribute('aria-label','Resultaat als tekst');description.rows=4;
 const fmt=v=>v==null?'—':Number(v).toLocaleString('nl-NL',{maximumFractionDigits:2});
 function draw(){
  const data=resultCardData(snapshot,snapshotRows,names.checked);
  const x=canvas.getContext('2d');const lines=[data.title+' · DartVibesNL',data.completed+' voltooide legs',...data.players.map(p=>p.name+': '+p.legs+' legs · AVG '+fmt(p.avg)+' · hoogste finish '+fmt(p.highest)+' · 180’s '+fmt(p.maxes))];
  description.value=lines.join('\n');canvas.setAttribute('aria-label',lines.join('. '));
  if(!x)return;
  x.fillStyle='#111318';x.fillRect(0,0,1080,720);x.fillStyle='#f6d54d';x.fillRect(60,55,80,8);
  x.font='bold 34px sans-serif';x.fillText('DARTVIBESNL',60,115);
  x.font='bold 48px sans-serif';x.fillStyle='#fff';x.fillText(data.title,60,184);
  const w=960/data.players.length;
  data.players.forEach((p,i)=>{const left=60+i*w;
   x.fillStyle='#252d39';x.fillRect(left,224,w-14,370);
   x.fillStyle='#fff';x.font='bold 35px sans-serif';x.fillText(p.name,left+22,280,w-60);
   x.fillStyle='#f6d54d';x.font='bold 96px sans-serif';x.fillText(String(p.legs),left+22,399);
   x.fillStyle='#fff';x.font='29px sans-serif';x.fillText('AVG  '+fmt(p.avg),left+22,465,w-60);x.fillText('Hoogste finish  '+fmt(p.highest),left+22,520,w-60);x.fillText('180’s  '+fmt(p.maxes),left+22,565,w-60);
  });
  x.fillStyle='#b8c5bc';x.font='26px sans-serif';x.fillText(data.completed+' voltooide legs · — = onbekend',60,650);
 }
 names.onchange=draw;
 const actions=el63('div',undefined,'p15-launch-actions');actions.append(button30('Download PNG',()=>{try{const a=$30('a');a.href=canvas.toDataURL('image/png');a.download='DartVibesNL-match.png';a.click();}catch{message.textContent='Opslaan lukt niet. Kopieer de tekst hieronder.';}},'primary'),button30('Kopieer resultaat',async()=>{try{await navigator.clipboard.writeText(description.value);message.textContent='Resultaat gekopieerd.';}catch{description.focus();description.select();message.textContent='Selecteer en kopieer de resultaattekst.';}}));
 d.append(label30('Spelersnamen tonen',names),canvas,actions,description,message,button30('Sluiten',()=>d.close()));draw();d.showModal();
}
const flash31=$30('p',undefined,'matchFlash31');flash31.hidden=true;$('uGame').querySelector('.matchSurface25').append(flash31);
const compare31=$30('p',undefined,'muted compare31');$('unifiedExtras25').append(compare31);
function recordAlert31(g,result){
 const p=g.players[0],older=history.filter(r=>legModes29.has(r.mode)&&r.id!==result.id&&r.darts),old=older.length?Math.max(...older.map(r=>3*r.points/r.darts)):null;
 if(g.players[g.winner]?.checkoutScore>=100)g.flash31='100+ CHECKOUT · '+g.players[g.winner].checkoutScore;
 if(old!==null&&p.darts&&avg30(p)>old)g.flash31=(g.flash31?g.flash31+' · ':'')+'NIEUW AVG RECORD';
}
function estimate31(g){if(!g.bot||g.kind!=='x01'||g.solo||g.legDone)return null;const [p,b]=g.players,avg=avg30(p)||Number(currentRecentAvg())||45,bot=g.avg||60;const diff=p.rest/Math.max(20,avg)-b.rest/Math.max(20,bot)-(g.active===0?.35:-.35);return Math.round(100/(1+Math.exp(diff*.45)));}
function refresh31(g){
 flash31.hidden=g.kind!=='x01'||!g.flash31;flash31.textContent=g.flash31||'';
 compare31.hidden=g.kind!=='x01';if(g.kind==='x01'){
 const best=history.filter(r=>r.win&&r.points===g.players[0].start&&r.darts).reduce((m,r)=>Math.min(m,r.darts),Infinity),d=g.players[0].darts,est=estimate31(g);
 compare31.textContent=(Number.isFinite(best)?'Beste leg: '+best+' darts · huidige leg: '+d+' darts':'Nog geen vergelijkbare recordleg')+(est!==null?' · Legkans (ruwe schatting) '+est+'%':'');
 }
}
function coachRecommendation31(){
 const attempts=history.slice(0,30).reduce((s,r)=>s+(r.doubleAttempts||0),0),hits=history.slice(0,30).reduce((s,r)=>s+(r.doubleHits||0),0);
 if(attempts>=10&&hits/attempts<.25)return {id:'trouble',name:'Oefen je zwakke dubbels'};
 const m=checkoutMatrix29(coach22.logs),weak=Object.entries(m).filter(([n,v])=>v.attempts>=4).sort((a,b)=>a[1].finishes/a[1].attempts-b[1].finishes/b[1].attempts)[0];if(weak)return {id:'custom',target:Number(weak[0]),name:'Oefen checkout '+weak[0]};
 return {id:'99',name:'Train je scoring · 99 Darts'};
}
function recommended31(){const r=coachRecommendation31();openLibrary(r.id);if(r.target)$('customTarget').value=r.target;}
$('coachAdvicePanel29').after(button30('Start aanbevolen training',recommended31,'primary'));
$('coachAdvice29').after(button30('Start aanbevolen training',recommended31));
$('warmupStart').onclick=()=>{const r=coachRecommendation31();openUnified22('target22');$('uTarget').value=r.id==='trouble'?(prefs.first||'D20'):'S20';$('uCount').value=9;configureU();};
const extraInsights31=$30('section',undefined,'studioSection');extraInsights31.innerHTML='<h3>First 9 / Consistency</h3><div id="firstNine31" class="insightGrid29"></div><h3>Trainingstreak</h3><p id="days31"></p><h3>Checkoutverdeling</h3><div id="distribution31"></div>';
$('insights29').append(extraInsights31);
function streak31(dates){
 const days=[...new Set(dates.map(s=>{const [d,m,y]=String(s).split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/86400000);} ).filter(Number.isFinite))].sort((a,b)=>a-b);
 let longest=0,count=0,prev=null;for(const day of days){count=day===prev+1?count+1:1;longest=Math.max(longest,count);prev=day;}return {days:days.length,best:longest};
}
function renderExtraInsights31(){
 const h=history.filter(r=>legModes29.has(r.mode)),f=h.map(r=>r.firstNine).filter(Number.isFinite),visits=coach22.logs.filter(r=>r.kind==='x01').flatMap(r=>r.visits||[]),mean=visits.length?visits.reduce((s,v)=>s+v.score,0)/visits.length:0;
 $('firstNine31').replaceChildren(statTile29('FIRST 9 AVG',f.length?(f.reduce((a,b)=>a+b,0)/f.length).toFixed(2):'—'),statTile29('BEURTSPREIDING',visits.length?Math.sqrt(visits.reduce((s,v)=>s+(v.score-mean)**2,0)/visits.length).toFixed(1):'—'));
 const st=streak31(history.map(r=>r.date).concat(lab.drills.map(r=>r.date),ext.results.map(r=>r.date)));$('days31').textContent=st.days+' dagen getraind · langste reeks '+st.best+' dagen';
 const bands=[[2,40],[41,80],[81,120],[121,160],[161,180]].map(([a,b])=>[a+'–'+b,h.filter(r=>r.finish>=a&&r.finish<=b).length]),max=Math.max(1,...bands.map(x=>x[1]));$('distribution31').replaceChildren(...bands.map(([name,n])=>{const row=$30('div',undefined,'dartBar31'),bar=$30('span');bar.style.width=n/max*100+'%';row.append($30('small',name),bar,$30('b',n));return row;}));
}
function parseCSV31(text){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'&&text[i+1]==='"'){field+='"';i++;}else if(ch==='"')quoted=false;else field+=ch;}else if(ch==='"'&&!field)quoted=true;else if(ch===','){row.push(field);field='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field='';}else field+=ch;}
 if(quoted)throw Error('CSV heeft een onafgesloten veld.');row.push(field);if(row.some(Boolean))rows.push(row);
 const keys=rows.shift()?.map(k=>k.replace(/^\uFEFF/,''))||[];if(!['date','mode','win','points','darts','maxes','finish'].every(k=>keys.includes(k)))throw Error('Gebruik een DartVibesNL CSV met de originele kolommen.');
 const allowed=new Set(['501','301','solo','121','170','score','random','pvp','x01']),valid=[];
 for(const raw of rows.slice(0,500)){const r=Object.fromEntries(keys.map((k,i)=>[k,raw[i]??''])),nums=['points','darts','maxes','finish'];if(!/^\d{1,2}-\d{1,2}-\d{4}$/.test(r.date)||!allowed.has(r.mode)||!['true','false'].includes(r.win)||nums.some(k=>!r[k]||!/^\d+$/.test(r[k])))continue;for(const k of nums)r[k]=Number(r[k]);if(r.darts<1||r.darts>100000||r.points>r.darts*60||r.maxes*3>r.darts||r.finish>(r.mode==='x01'?180:170))continue;
 const a=Number(r.doubleAttempts||0),d=Number(r.doubleHits||0),attempts=Number.isInteger(a)&&a>=0&&a<=r.darts?a:0;valid.push({date:r.date,mode:r.mode,win:r.win==='true',points:r.points,darts:r.darts,maxes:r.maxes,finish:r.finish,opponent:(r.opponent||'').slice(0,60),legScore:(r.legScore||'').slice(0,30),firstNine:null,tons:r.maxes,doubleAttempts:attempts,doubleHits:Number.isInteger(d)&&d>=0&&d<=attempts?d:0,imported31:true});}
 return {valid,skipped:rows.length-valid.length};
}
const import31=$30('input');import31.type='file';import31.accept='.csv,text/csv';$('backupExport').after(label30('CSV importeren (gastmodus)',import31));
import31.onchange=async()=>{try{if(user)throw Error('Importeer CSV in gastmodus; accountgeschiedenis blijft privé en ongewijzigd.');const f=import31.files[0];if(!f||f.size>500000)throw Error('Kies een CSV van maximaal 500 KB.');const r=parseCSV31(await f.text()),key=x=>[x.date,x.mode,x.win,x.points,x.darts,x.maxes,x.finish].join('|');const existing=new Set(history.map(key)),newRows=[];for(const row of r.valid)if(!existing.has(key(row))){existing.add(key(row));newRows.push({...row,id:newId()});}if(!newRows.length){$('backupStatus').textContent='Geen nieuwe geldige rijen.';return;}if(!confirm(newRows.length+' nieuwe rijen importeren? '+r.skipped+' ongeldige/extra rijen overgeslagen.'))return;const old=history;history=[...newRows,...history];if(!persist()){history=old;throw Error('Lokale opslag mislukt.');}$('backupStatus').textContent=newRows.length+' rijen geïmporteerd.';}catch(e){$('backupStatus').textContent='CSV: '+e.message;}finally{import31.value='';}};
$('backupExport').after(button30('Reset statistieken per game',()=>{if(user){$('backupStatus').textContent='Reset alleen in gastmodus beschikbaar; accountdata blijft intact.';return;}const selected=prompt('Welke modus? 501, 301, solo, x01, 121, 170, score, random of pvp');if(!selected||!history.some(r=>r.mode===selected))return;if(!confirm('Alle lokale statistieken voor '+selected+' verwijderen? Download eerst een back-up.'))return;const ids=new Set(history.filter(r=>r.mode===selected).map(r=>r.id));history=history.filter(r=>!ids.has(r.id));coach22.logs=coach22.logs.filter(r=>!ids.has(r.id));v2.records=v2.records.filter(r=>!ids.has(r.id));v2.ghosts=v2.ghosts.filter(r=>!ids.has(r.id));persist();saveCoach22();saveV2();$('backupStatus').textContent='Lokale statistieken gereset.';}));
const sound31=$30('details',undefined,'studioSection');sound31.innerHTML='<summary>Custom Soundpack</summary><p class="muted">Eigen of toegestane audio, alleen lokaal opgeslagen.</p><label>Effect <select id="effectType31"><option value="max">180</option><option value="finish">Game shot</option></select></label><input id="effectFile31" type="file" accept="audio/*"><div class="actions"><button id="effectSave31">Opslaan</button><button id="effectDelete31">Verwijder</button></div><p id="effectStatus31"></p>';
profile30.append(sound31);
$('effectSave31').onclick=async()=>{const f=$('effectFile31').files[0];if(!f||!f.type.startsWith('audio/')||f.size>3*1024*1024){$('effectStatus31').textContent='Kies audio tot 3 MB.';return;}try{await clipOp29('put','effect:'+uVal('effectType31'),f);$('effectStatus31').textContent='Effect opgeslagen.';}catch{$('effectStatus31').textContent='Opslag mislukt.';}};
$('effectDelete31').onclick=async()=>{try{await clipOp29('delete','effect:'+uVal('effectType31'));$('effectStatus31').textContent='Effect verwijderd.';}catch{$('effectStatus31').textContent='Verwijderen mislukt.';}};
function stopEffect31(){if(effectAudio31){effectAudio31.pause();effectAudio31=null;}if(effectURL31){URL.revokeObjectURL(effectURL31);effectURL31=null;}}
const baseArena31=arenaSound;arenaSound=function(big){if(settings30.performance)return;const token=callGeneration;clipOp29('get','effect:'+(big?'max':'finish')).catch(()=>null).then(blob=>{if(token!==callGeneration)return;if(!(blob instanceof Blob)){baseArena31(big);return;}stopEffect31();effectURL31=URL.createObjectURL(blob);const a=new Audio(effectURL31);effectAudio31=a;a.volume=Math.max(0,Math.min(1,Number(readLocal('dartvibesnl-effects',65))/100));a.onended=()=>{if(effectAudio31===a)stopEffect31();};a.play().catch(()=>{if(effectAudio31===a)stopEffect31();if(token===callGeneration)baseArena31(big);});});};
const stopPrior31=stopCaller;stopCaller=function(){stopEffect31();stopPrior31();};
const leaguePanel31=$30('details',undefined,'studioSection');leaguePanel31.innerHTML='<summary>Eigen bottoernooi / League</summary><p>Kies 2–5 bots. Jij speelt één 501-leg tegen elke bot; onderlinge botlegs worden gesimuleerd.</p><div id="leagueBots31"></div><button id="leagueCreate31">Maak bottoernooi</button><button id="leaguePlay31">Speel volgende wedstrijd</button><div id="leagueTable31"></div>';
$('careerStart').closest('section').append(leaguePanel31);
function simulateBotLeg31(a,b,rng=Math.random){
 const plans=[a,b].map(p=>plannedLeg62(501,targetAvg62(p.scoring,p),'balanced','straight','double',rng));if(plans.some(p=>!p))return null;return Math.ceil(plans[0].length/3)<=Math.ceil(plans[1].length/3)?0:1;
}
function makeLeague31(bots,rng=Math.random){
 const players=[{id:'me',name:'Jij'},...bots.map(x=>({...x}))],fixtures=[];
 for(let a=0;a<players.length;a++)for(let b=a+1;b<players.length;b++){const f={a,b,winner:null,matchId:null};if(a!==0){const v=simulateBotLeg31(players[a],players[b],rng);if(v!==null)f.winner=v===0?a:b;}fixtures.push(f);}return {players,fixtures};
}
function renderLeague31(){
 const root=$('leagueBots31');root.replaceChildren(...settings30.bots.map(b=>{const ch=input30('checkbox',b.id);ch.dataset.bot=b.id;return label30(b.name,ch);}));
 const l=settings30.league;if(!l){$('leagueTable31').textContent='Nog geen eigen competitie.';$('leaguePlay31').disabled=true;return;}
 const scores=l.players.map((p,i)=>({name:p.name,points:0,played:0}));let next=null;
 for(const f of l.fixtures){let w=f.winner;if(f.a===0){const r=f.matchId&&coach22.logs.find(r=>r.matchId===f.matchId&&r.matchEnd31);w=r?(r.winnerIndex===0?0:f.b):null;if(w===null&&!next)next=f;}if(w!==null){scores[f.a].played++;scores[f.b].played++;scores[w].points+=2;}}
 $('leagueTable31').replaceChildren(...scores.sort((a,b)=>b.points-a.points).map((p,i)=>$30('p',(i+1)+'. '+p.name+' · '+p.played+' gespeeld · '+p.points+' pt')));
 $('leaguePlay31').disabled=!next;
}
$('leagueCreate31').onclick=()=>{const ids=[...$('leagueBots31').querySelectorAll('input:checked')].map(e=>e.dataset.bot),bots=settings30.bots.filter(b=>ids.includes(b.id));if(bots.length<2||bots.length>5){$('leagueTable31').textContent='Kies 2–5 botprofielen.';return;}if(settings30.league&&!confirm('Huidige competitie vervangen?'))return;settings30.league=makeLeague31(bots);save30();renderLeague31();};
$('leaguePlay31').onclick=()=>{const l=settings30.league;if(!l)return;const f=l.fixtures.find(f=>f.a===0&&!coach22.logs.some(r=>r.matchId===f.matchId&&r.matchEnd31));if(!f)return;const prior=[coach22.match,...(settings30.suspended||[])].find(g=>g?.id===f.matchId&&!g.done);if(prior){resumeMatch31(prior);return;}const b=l.players[f.b];openUnified22('x01');$('uOpp').value='bot';$('uStart').value='501';$('uHandicap').checked=false;$('uIn').value='straight';$('uOut').value='double';$('uFormat').value='first';$('uLegs').value='1';$('uSets').value='1';$('uInput').value='number';$('uStarter').value='0';$('uOther').value=b.name;$('uOtherPartner').value='';$('uPartner').value='';$('uBotLevel').value='custom';$('uCustomAvg').value=b.scoring;$('uAutoBot').checked=false;botSelect30.value=b.id;configureU();uNewGame();coach22.match.botProfile30=b;f.matchId=coach22.match.id;saveCoach22();save30();renderLeague31();};
const renderCareer31=renderCareer;renderCareer=function(){renderCareer31();renderLeague31();};
const renderPrefsBase31=renderPrefs30;renderPrefs30=function(){renderPrefsBase31();renderLeague31();};
const baseTests31=selfTests30;selfTests30=function(){const r=baseTests31(),test=(name,fn)=>{try{r.push({name,pass:!!fn()});}catch(e){r.push({name,pass:false,error:e.message});}};
 test('CSV: valide rij en ongeldige score',()=>{const v=parseCSV31('date,mode,win,points,darts,maxes,finish\n29-11-2026,501,true,501,15,0,40\n29-11-2026,501,true,900,3,0,40');return v.valid.length===1&&v.skipped===1;});
 test('Trainingsreeks unieke dagen',()=>streak31(['1-11-2026','2-11-2026','2-11-2026','3-11-2026','5-11-2026']).best===3);
 test('Legcorrectie behoudt beurtvolgorde',()=>{const p={...uPlayer('Test',501,'',false),visits:[{score:60,n:3,rest:441,hits:[]},{score:100,n:3,rest:341,hits:[]}],rest:341,points:160,darts:6};const g={kind:'x01',input:'number',ruleIn:'straight',ruleOut:'double',players:[p],legDone:false};const r=correctedPlayer31(g,0,0,80);return r.player?.rest===321&&p.rest===341;});
 test('Botleague: 3 spelers, 3 fixtures',()=>{const l=makeLeague31([{id:'a',name:'A',scoring:60,finishing:60},{id:'b',name:'B',scoring:60,finishing:60}],()=>0);return l.fixtures.length===3&&l.fixtures.filter(f=>f.a===0).length===2;});return r;};

/* 4.0: compact match surface and configurable statistics, integrated with existing X01 engine. */
const defaults40={avg:true,first9:true,high:true,finish:true,doubles:true,last:true,darts:true,matchDarts:true,best:true,counts:true,silent:false,form:false,focus:false};
function prefs40(){return {...defaults40,...(settings30.match40||{})};}
function botForm40(g){
  if(!prefs40().form||g.botStyle==='consistent'||g.botProfile30)return g.avg;
  if(g.formLeg40!==g.legNo||g.formAvg40==null){const old=g.formLeg40==null&&Number.isFinite(g.form10)?g.form10:null;g.formLeg40=g.legNo;g.formAvg40=Math.max(20,Math.min(110,old===null?g.avg*(0.96+Math.random()*.08):g.avg+old));}
  return g.formAvg40;
}
const statsFields40=[['avg','Gemiddelde'],['first9','First 9'],['high','Hoogste score'],['finish','Hoogste finish'],['doubles','Dubbels %'],['last','Laatste score'],['darts','Darts huidige leg'],['matchDarts','Darts wedstrijd'],['best','Beste leg'],['counts','100 / 140 / 180']];
function playerMetrics40(g,i){
  const rows=matchLegs30(g),p=g.players[i],all=rows.map(r=>r.players?.[i]).filter(Boolean);
  const visits=all.flatMap(v=>v.visits||[]),points=all.reduce((a,v)=>a+(v.points||0),0),darts=all.reduce((a,v)=>a+(v.darts||0),0);
  const attempts=all.reduce((a,v)=>a+(v.doubleAttempts||0),0),hits=all.reduce((a,v)=>a+(v.doubleHits||0),0);
  const first=all.map(v=>({avg:v.firstNine??(v.firstDarts?3*v.firstPoints/v.firstDarts:null),n:Math.min(9,v.firstDarts??v.darts??0)})).filter(v=>v.avg!=null&&v.n>0);
  const firstDarts=first.reduce((a,v)=>a+v.n,0);
  const won=rows.filter(r=>!r.live&&r.winnerIndex===i).map(r=>r.players[i]?.darts).filter(n=>n>0);
  return {avg:darts?(3*points/darts).toFixed(2):'—',first9:firstDarts?(first.reduce((a,v)=>a+v.avg*v.n,0)/firstDarts).toFixed(2):'—',high:Math.max(0,...visits.map(v=>v.score||0)),finish:Math.max(0,...all.map(v=>v.checkout||v.checkoutScore||0)),doubles:attempts?Math.round(100*hits/attempts)+'% ('+hits+'/'+attempts+')':'—',last:p.visits.length?p.visits.at(-1).score:'—',darts:p.darts,matchDarts:darts,best:won.length?Math.min(...won)+' darts':'—',counts:[visits.filter(v=>v.score>=100&&v.score<140).length,visits.filter(v=>v.score>=140&&v.score<180).length,visits.filter(v=>v.score===180).length].join(' / ')};
}
const flipped40=new Set(),shown10=new WeakSet();
function statsCard40(g,i,el){
  const p=g.players[i],m=playerMetrics40(g,i),s=prefs40(),flip=flipped40.has(i),name=$30('div',p.name+(p.partner?' & '+p.partner:''),'name40');
  const top=$30('div',undefined,'scoreTop40'),score=$30('strong',String(p.rest)),legs=$30('b',String(p.legWins),'leg40');
  if(i===0){const image=$30('img');image.className='avatar40';image.src=settings30.avatar40||'./icon192.png';image.alt='';name.prepend(image);}
  if(g.firstSets>1)legs.textContent=p.legWins+' / '+p.sets;
  if(g.input==='number'&&!p.bot&&g.active===i&&!g.done&&!g.legDone&&!g.paused&&!p.turn.length){const edit=button30(String(p.rest),()=>remainingDialog61(g,i),'remaining61');edit.title='Voer resterende score in';edit.setAttribute('aria-label','Resterende score invullen, nu '+p.rest);top.append(edit,legs);}else top.append(score,legs);
  name.prepend(legs);legs.title=g.firstSets>1?'Legs / sets':'Gewonnen legs';
  const route=$30('div',undefined,'checkout40');
  const r=g.ruleOut==='double'&&(g.ruleIn!=='double'||p.opened)&&!g.legDone?
    (p.bot&&p.rest===50&&p.turn.length<2?(g.preferred10===20?['S10','D20']:['S18','D16']):checkoutRoute(p.rest,3-p.turn.length)):null;
  route.textContent=r?r.map(x=>/^\d+$/.test(x)?'S'+x:x.toUpperCase()).join('   '):'—';
  if(r&&g.active===i&&!p.bot){
    route.tabIndex=0;route.setAttribute('role','button');route.title='Andere routes';
    route.onclick=ev=>{ev.stopPropagation();renderAlternatives23(g);const d=dialog63('Finish '+p.rest);d.append(el63('p',route.textContent),el63('p',$('altRouteText23').textContent),button30('Sluiten',()=>d.close()));d.showModal();};
    route.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();route.click();}};
  }
  if(r&&p.rest===170)route.title='Big Fish · '+route.title;
  if(r&&p.rest===2)route.title='Madhouse · '+route.title;
  const lines=$30('div',undefined,'miniStats40');
  const keys=flip?['avg','first9','doubles','high']:['best','last','darts','finish'];
  for(const key of keys.filter(k=>s[k]).slice(0,3)){
    const row=$30('div');row.append($30('span',statsFields40.find(f=>f[0]===key)[1]),$30('b',String(m[key])));lines.append(row);
  }
  el.replaceChildren(name,top,route,lines);el.classList.add('player40');el.classList.toggle('flipped40',flip);
  if(i===g.starter){const mark=$30('span','▸','lead10');mark.title='Begon deze leg';mark.setAttribute('aria-label',mark.title);name.append(mark);}
  const recent=p.visits.slice(-3).map(v=>v.bust?'Bust':v.score);
  const average=p.darts?(3*p.points/p.darts).toFixed(1):'—';
  const strip=button30('',()=>{flipCard40(i);},'strip10');
  const visitList=el63('b',recent.join('  ·  ')||'—');
  const avgLabel=el63('span','Gem. '+average);avgLabel.title='Wissel tussen leg en wedstrijd';
  avgLabel.onclick=ev=>{ev.stopPropagation();const past=coach22.logs.filter(x=>x.matchId===g.id&&x.legNo!==g.legNo).map(x=>x.players?.[i]).filter(Boolean);
   const darts=p.darts+past.reduce((a,v)=>a+v.darts,0),points=p.points+past.reduce((a,v)=>a+v.points,0);
   avgLabel.textContent=avgLabel.textContent.startsWith('Gem.')?'Match '+(darts?(3*points/darts).toFixed(1):'—'):'Gem. '+average;};
  strip.append(avgLabel,visitList);
  if(!p.bot&&recent.length&&g.input==='number'&&uUndo.at(-1)?.entered!=null&&uUndo.at(-1).game.active===i&&!g.done&&!g.legDone&&!g.paused){
    visitList.title='Laatste score corrigeren';
    visitList.onclick=e=>{e.stopPropagation();if(!pendingFlight91(g)&&coach22.match===g)$('uUndo').click();};
  }
  strip.setAttribute('aria-label','Leggemiddelde '+average+'. Laatste beurten '+recent.join(', ')+'. Wissel statistieken');
  el.append(strip);
  const visit10=p.visits.at(-1);
  el.classList.toggle('ton10',visit10?.score>=100);
  if(visit10?.bust&&!shown10.has(visit10)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){shown10.add(visit10);el.animate([{boxShadow:'inset 0 0 0 3px #f38172'},{boxShadow:'none'}],{duration:850});}
  if(visit10?.score>=100&&!shown10.has(visit10)){
    shown10.add(visit10);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      strip.animate([{background:visit10.score===180?'#e4be45':visit10.score>=140?'#568438':'#355e60'},{background:'transparent'}],{duration:900});
  }
  el.ondblclick=e=>{if(!e.target.closest('button'))flipCard40(i);};
  let x=0,y=0;
  el.ontouchstart=e=>{x=e.changedTouches[0].clientX;y=e.changedTouches[0].clientY;};
  el.ontouchend=e=>{const t=e.changedTouches[0];if(Math.abs(t.clientX-x)>35&&Math.abs(t.clientY-y)<35)flipCard40(i);};
}
function flipCard40(i){if(flipped40.has(i))flipped40.delete(i);else flipped40.add(i);const g=coach22.match,el=$('uScores').children[i];if(g?.kind==='x01'&&el)statsCard40(g,i,el);}
const statsIcon40=button30('DV',()=>{const g=coach22.match;if(!g)return;archiveSelected30=g;matchTab30='Live';drawMatch30();if(!matchDialog30.open)matchDialog30.showModal();},'statsIcon40');
statsIcon40.title='Alle wedstrijdstatistieken';statsIcon40.setAttribute('aria-label','Alle wedstrijdstatistieken');$('matchMore26').before(statsIcon40);$('matchMore26').textContent='⚙';
$('matchTabs30').prepend(button30('Live',()=>{matchTab30='Live';drawMatch30();}));
const drawBase40=drawMatch30;
drawMatch30=function(){
 if(matchTab30!=='Live'||archiveSelected30?.archive){drawBase40();return;}
 const g=archiveSelected30;if(!g)return;
 const root=$('matchContent30');root.replaceChildren();$('matchHead30').textContent='MATCH STATS · '+g.players.map(p=>p.name).join(' VS ');
 for(const b of $('matchTabs30').children)b.classList.toggle('selected',b.textContent===matchTab30);
 const options=$30('details');options.append($30('summary','Zichtbare statistieken instellen'));
 for(const [key,name] of statsFields40){const check=input30('checkbox','');check.checked=prefs40()[key];check.onchange=()=>{settings30.match40={...prefs40(),[key]:check.checked};save30();if(coach22.match===g){[...$('uScores').children].forEach((el,i)=>statsCard40(g,i,el));}drawMatch30();$('matchContent30').querySelector('details').open=true;};options.append(label30(name,check));}root.append(options);
 for(const [i,p] of g.players.entries()){const m=playerMetrics40(g,i);const section=$30('section',undefined,'studioSection');section.append($30('h3',p.name));const grid=$30('div',undefined,'insightGrid29');for(const [key,name] of statsFields40)if(prefs40()[key])grid.append(statTile29(name,m[key]));section.append(grid);root.append(section);}
 root.append($30('p','Statistieken over de hele wedstrijd. Darts en laatste score gelden voor de huidige leg. First 9 is gewogen op het aantal geregistreerde darts.','muted'));
};
const baseRefresh40=refresh30;
refresh30=function(g){
 baseRefresh40(g);
 statsIcon40.hidden=g.kind!=='x01';
 if(g.kind!=='x01')return;
 const s=prefs40();
 const entry=$('uAttempts40');if(entry){for(const b of entry.children){b.disabled=g.legDone||g.paused||g.players[g.active].bot;b.classList.toggle('selected',b.dataset.value===($('uAttempts').value||'0'));}}$('uGame').classList.toggle('focus40',s.focus);
 $('matchTitle26').textContent=(g.firstSets>1?'FIRST TO '+g.firstSets+' SETS':'FIRST TO '+g.firstTo+' LEGS');
 $('uTurn').textContent=g.legDone?(g.done?'MATCH FINISHED':'LEG FINISHED'):g.paused?'GEPAUZEERD':tr23(uThrower(g.players[g.active])==='Jij'?'Jij bent aan de beurt':uThrower(g.players[g.active])+' is aan de beurt',uThrower(g.players[g.active])+' to throw');
 for(const [i,el] of [...$('uScores').children].entries())statsCard40(g,i,el);
 $('uSubmitTotal').textContent=tr23('Score invullen','Submit');$('uTotal').placeholder=tr23('Vul je score in','Enter a score');
 matchStatsButton30.hidden=g.input==='number';
 if(g.players.some(p=>p.start===501&&p.darts===6&&p.rest<=170&&checkoutRoute(p.rest,3))&&!g.legDone)flash31.textContent='9-DARTER POSSIBLE',flash31.hidden=false;
};
const control40=$30('section',undefined,'studioSection');control40.append($30('h3','4.0 · Match controls'));
for(const [k,n] of [['silent','Alleen scores omroepen'],['form','Botvorm per wedstrijd (±2)'],['focus','Extra compact focus-scorebord']]){const check=input30('checkbox','');check.id='pref40'+k;check.checked=prefs40()[k];check.onchange=()=>{settings30.match40={...prefs40(),[k]:check.checked};save30();if(coach22.match)renderU();};control40.append(label30(n,check));}
control40.append($30('p','Dubbeltik of swipe een spelersvak voor AVG en First 9. De DV-knop toont alle wedstrijdstatistieken.','muted'));
profile30.before(control40);
const loadBase40=load30;load30=function(){loadBase40();for(const k of ['silent','form','focus'])$('pref40'+k).checked=prefs40()[k];};
const runTests40=selfTests30;
selfTests30=function(){
 const out=runTests40(),test=(name,fn)=>{try{out.push({name,pass:!!fn()});}catch(e){out.push({name,pass:false,error:e.message});}};
 test('46 = single en dubbel, geen lage triple',()=>{const r=computeRoute(46,3);return r.length===2&&/^\d+$/.test(r[0])&&routeValid30(46,r);});
 test('170 = T20 T20 Bull',()=>computeRoute(170,3).join(' ')==='T20 T20 Bull');
 test('Alle 507 finishcombinaties geldig en volledig',()=>{for(let n=1;n<=3;n++)for(let v=2;v<=170;v++){const r=computeRoute(v,n);const possible=finishing.some(d=>n===1?d.value===v:n===2?targets.some(a=>a.value+d.value===v)||d.value===v:targets.some(a=>targets.some(b=>a.value+b.value+d.value===v))||targets.some(a=>a.value+d.value===v)||d.value===v);if(!!r!==possible||r&&(!routeValid30(v,r)||r.length>n))return false;}return true;});
 test('No score call',()=>scoreWords(0)==='No score');
 test('Botvorm binnen grenzen',()=>{const g={avg:60,legNo:1,botStyle:'balanced'};let a=botForm40(g);return a>=20&&a<=110&&a===botForm40(g);});
 return out;
};


/* 4.0: training presets, history calendar, player identity and quick match settings. */
const quickAttempts40=$30('div',undefined,'quickAttempts40');quickAttempts40.id='uAttempts40';
for(let n=0;n<=3;n++){const b=button30(String(n),()=>{$('uAttempts').value=String(n);[...quickAttempts40.children].forEach(k=>k.classList.toggle('selected',k===b));});b.dataset.value=String(n);quickAttempts40.append(b);}
$('uAttemptsLabel').append(quickAttempts40);
const setup40=$30('section',undefined,'studioSection setup40');
setup40.append($30('h3','Match presets'),button30('WK-style · best of 5 legs per set',()=>{openUnified22('x01');$('uOpp').value='bot';$('uStart').value='501';$('uHandicap').checked=false;$('uIn').value='straight';$('uOut').value='double';$('uFormat').value='best';$('uLegs').value='5';$('uSetFormat63').value='first';$('uSets').value='3';$('uInput').value='number';configureU();saveMatchPrefs23();}),'primary');
setup40.append(button30('Big Fish Race · 170 tegen 170',()=>{openUnified22('x01');$('uOpp').value='bot';$('uHandicap').checked=true;$('uOwnScore').value='170';$('uOtherScore').value='170';$('uIn').value='straight';$('uOut').value='double';$('uInput').value='number';configureU();saveMatchPrefs23();}));

$('matchSummary23').after(setup40);
const custom40=$30('section',undefined,'studioSection');custom40.innerHTML='<h3>Training Creator</h3><p class="muted">Bewaar je eigen training en gebruik de bestaande game-engine.</p><label>Naam <input id="trainingName40" maxlength="28" placeholder="Mijn checkouttraining"></label><label>Type <select id="trainingType40"><option value="custom">Checkout</option><option value="target">Doelvak</option></select></label><label id="trainingRestLabel40">Finish <input id="trainingRest40" type="number" min="2" max="170" value="81"></label><label id="trainingHitLabel40" hidden>Doelvak <select id="trainingHit40"></select></label><label>Aantal pogingen / darts <input id="trainingLimit40" type="number" min="1" max="100" value="10"></label><button id="trainingSave40" class="primary">Training opslaan</button><p id="trainingStatus40"></p><div id="trainingList40"></div>';
$('coachPanel').append(custom40);
$('trainingHit40').replaceChildren(...allHitNames.filter(h=>h!=='Mis').map(h=>new Option(h,h)));
$('trainingType40').onchange=()=>{const target=$('trainingType40').value==='target';$('trainingRestLabel40').hidden=target;$('trainingHitLabel40').hidden=!target;$('trainingLimit40').min=target?'3':'1';$('trainingLimit40').max=target?'100':'30';};
function trainingValid40(x){return !!x.name&&x.name.length<=28&&(x.kind==='custom'&&Number.isInteger(x.limit)&&x.limit>=1&&x.limit<=30&&!!checkoutRoute(x.target,3)||x.kind==='target'&&Number.isInteger(x.limit)&&x.limit>=3&&x.limit<=100&&allHitNames.includes(x.target)&&x.target!=='Mis');}
function renderTraining40(){
 const root=$('trainingList40');root.replaceChildren();
 for(const x of settings30.training40||[]){const row=$30('div',undefined,'actions');row.append($30('span',x.name+' · '+x.target+' × '+x.limit),button30('Start',()=>{if(x.kind==='custom'){openLibrary('custom');$('customTarget').value=String(x.target);$('customAttempts').value=String(x.limit);$('drillStart').click();}else{openUnified22('target22');$('uTarget').value=x.target;$('uCount').value=String(x.limit);configureU();uNewGame();}}),button30('Verwijder',()=>{settings30.training40=(settings30.training40||[]).filter(t=>t.id!==x.id);save30();renderTraining40();}));root.append(row);}
}
$('trainingSave40').onclick=()=>{const kind=$('trainingType40').value,x={id:newId(),name:$('trainingName40').value.trim(),kind,target:kind==='custom'?Number($('trainingRest40').value):$('trainingHit40').value,limit:Number($('trainingLimit40').value)};if(!trainingValid40(x)){$('trainingStatus40').textContent='Ongeldige training of finish. Controleer je instellingen.';return;}const list=settings30.training40||[];if(list.length>=30){$('trainingStatus40').textContent='Maximaal 30 eigen trainingen.';return;}if(list.some(v=>v.name.toLowerCase()===x.name.toLowerCase())){$('trainingStatus40').textContent='Deze trainingsnaam bestaat al.';return;}settings30.training40=[...list,x];save30();renderTraining40();$('trainingStatus40').textContent='Training opgeslagen.';};
const calendar40=$30('section',undefined,'studioSection');calendar40.innerHTML='<h3>Match History Calendar</h3><label>Maand <input id="historyMonth40" type="month"></label><div id="calendarGrid40" class="calendarGrid40"></div><p id="calendarSummary40" class="muted"></p><div id="calendarDetails40"></div>';
archive30.append(calendar40);
function dateKey40(date){const m=String(date||'').match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);if(!m)return '';return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');}
function calendarRows40(){return history.filter(r=>dateKey40(r.date));}
function renderCalendar40(){
 const input=$('historyMonth40');if(!input.value){const d=new Date();input.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}
 const [y,m]=input.value.split('-').map(Number);if(!y||m<1||m>12)return;
 const root=$('calendarGrid40'),rows=calendarRows40(),month=input.value;root.replaceChildren();
 for(const n of ['Ma','Di','Wo','Do','Vr','Za','Zo'])root.append($30('b',n));
 const offset=(new Date(y,m-1,1).getDay()+6)%7,days=new Date(y,m,0).getDate();
 for(let i=0;i<offset;i++)root.append($30('span'));
 for(let d=1;d<=days;d++){const key=month+'-'+String(d).padStart(2,'0'),items=rows.filter(r=>dateKey40(r.date)===key);const b=button30(String(d),()=>{const detail=$('calendarDetails40');detail.replaceChildren($30('h4',key));if(!items.length)detail.append($30('p','Geen opgeslagen resultaten.'));for(const r of items)detail.append($30('p',(modes[r.mode]?.title||modes[r.mode]?.name||r.mode)+' · '+(r.darts?(3*r.points/r.darts).toFixed(1)+' AVG':'—')+' · '+(r.finish||0)+' finish'));});if(items.length){b.classList.add('played40');b.title=items.length+' resultaten';}root.append(b);}
 $('calendarSummary40').textContent=rows.filter(r=>dateKey40(r.date).startsWith(month)).length+' opgeslagen resultaten deze maand.';
}
$('historyMonth40').onchange=()=>{$('calendarDetails40').replaceChildren();renderCalendar40();};
const archiveBase40=renderArchive30;renderArchive30=function(){archiveBase40();renderCalendar40();};
const identity40=$30('section',undefined,'studioSection');identity40.innerHTML='<h3>Player profile</h3><p class="muted">Lokale profielfoto. Je afbeelding wordt niet naar andere spelers verstuurd.</p><label>Kies eigen foto <input id="avatarUpload40" type="file" accept="image/png,image/jpeg,image/webp"></label><div class="actions"><button id="avatarClear40">Verwijder foto</button><img id="avatarPreview40" class="avatarPreview40" alt="Jouw profielfoto" hidden></div><p id="avatarStatus40"></p><h3>Walk-on audio</h3><p class="muted">Gebruik een eigen of toegestane opname. Alleen lokaal op dit apparaat.</p><label>Audio (max. 3 MB) <input id="walkFile40" type="file" accept="audio/*"></label><div class="actions"><button id="walkTest40">Speel opname</button><button id="walkDelete40">Verwijder opname</button></div><p id="walkStatus40"></p>';
profile30.before(identity40);
function avatarRefresh40(){const img=$('avatarPreview40');img.hidden=false;img.src=settings30.avatar40||'./icon192.png';}
$('avatarUpload40').onchange=async()=>{const f=$('avatarUpload40').files?.[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>3000000){$('avatarStatus40').textContent='Kies een PNG, JPEG of WebP tot 3 MB.';return;}const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');const size=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,256,256);settings30.avatar40=canvas.toDataURL('image/jpeg',.8);save30();avatarRefresh40();$('avatarStatus40').textContent='Profielfoto opgeslagen.';if(coach22.match)renderU();}catch{$('avatarStatus40').textContent='Afbeelding kon niet worden geopend.';}finally{URL.revokeObjectURL(url);}};
$('avatarClear40').onclick=()=>{delete settings30.avatar40;save30();avatarRefresh40();if(coach22.match)renderU();};
let walkAudio40=null,walkUrl40=null;
function stopWalk40(){if(walkAudio40)walkAudio40.pause();if(walkUrl40)URL.revokeObjectURL(walkUrl40);walkAudio40=null;walkUrl40=null;}
async function playWalk40(){stopWalk40();try{const blob=await clipOp29('get','walk-on40');if(!blob){$('walkStatus40').textContent='Nog geen eigen opname.';return;}walkUrl40=URL.createObjectURL(blob);walkAudio40=new Audio(walkUrl40);walkAudio40.volume=Math.min(1,Math.max(0,callerVolume/100));walkAudio40.onended=stopWalk40;await walkAudio40.play();$('walkStatus40').textContent='Speelt af.';}catch{$('walkStatus40').textContent='Afspelen niet mogelijk. Probeer opnieuw.';stopWalk40();}}
$('walkFile40').onchange=async()=>{const f=$('walkFile40').files?.[0];if(!f)return;if(!f.type.startsWith('audio/')||f.size>3000000){$('walkStatus40').textContent='Kies audio tot 3 MB.';return;}try{await clipOp29('put','walk-on40',f);$('walkStatus40').textContent='Opname lokaal opgeslagen.';}catch{$('walkStatus40').textContent='Lokale opslag niet beschikbaar.';}};
$('walkTest40').onclick=()=>void playWalk40();$('walkDelete40').onclick=async()=>{stopWalk40();try{await clipOp29('delete','walk-on40');$('walkStatus40').textContent='Opname verwijderd.';}catch{$('walkStatus40').textContent='Verwijderen mislukt.';}};
const walkMatch40=button30('Speel eigen walk-on',()=>void playWalk40());$('unifiedExtras25').append(walkMatch40);
const oldLoad41=load30;load30=function(){oldLoad41();renderTraining40();avatarRefresh40();};
const coachBase40=renderCoach22;renderCoach22=function(){coachBase40();renderTraining40();};
const testsExtra40=selfTests30;selfTests30=function(){const r=testsExtra40();r.push({name:'Training Creator accepteert geldige doelen',pass:trainingValid40({name:'D20',kind:'target',target:'D20',limit:9})&&!trainingValid40({name:'Bogey',kind:'custom',target:169,limit:10})&&trainingValid40({name:'170',kind:'custom',target:170,limit:5})});r.push({name:'Kalenderdatum',pass:dateKey40('1-11-2026')==='2026-11-01'&&dateKey40('bad')===''});return r;};


/* 5.0 Road to Glory: existing match engine, local-only career persistence. */
const career50=createCareerUI({
 intelligenceProfile:()=>ready&&!user?profileId63:null,
 easyMode:()=>easyView15(),
 profileSuffix:()=>profileSuffix63,
 mount:root=>$('labGrid').append(root),
 show:root=>showLabCard(root),
 nickname:()=>nickname(),
 find:(id,key)=>[coach22.match,...(settings30.suspended||[])].find(g=>g&&g.career50?.key===key&&(g.id===id||!id))||[coach22.match,...(settings30.suspended||[])].find(g=>g?.career50?.key===key)||null,
 play:(f,p)=>{
  const prior=coach22.match?.id;
  const matchFormat=f.format;
  openUnified22('x01');$('uKind').value='x01';$('uOpp').value='bot';$('uName').value=p.name;$('uOther').value=f.opponent;$('uPartner').value=f.partner||'';$('uOtherPartner').value=f.opponentPartner||'';
  $('uStart').value=[301,501,701].includes(f.start)?String(f.start):'custom';$('uCustomStart').value=String(f.start);$('uHandicap').checked=false;
  $('uIn').value=f.format.doubleIn?'double':'straight';$('uOut').value=f.out||'double';$('uFormat').value=matchFormat.format||'first';$('uLegs').value=String(matchFormat.count||matchFormat.legs);$('uSetFormat63').value=matchFormat.setFormat||'first';$('uSets').value=String(matchFormat.setCount||matchFormat.sets);$('uArena63').value=f.event==='World Championship'?'world':f.event==='World Matchplay'?'matchplay':'arena';
  $('uStarter').value='0';$('uInput').value='number';$('uAutoBot').checked=false;$('uBotLevel').value='custom';$('uCustomAvg').value=String(f.avg);$('uBotStyle').value=f.botStyle||'consistent';
  if($('botProfile30'))$('botProfile30').value='';configureU();uNewGame();
  return coach22.match?.id!==prior&&coach22.match?.career50?.key===f.key?coach22.match.id:null;
 },
 resume:g=>resumeMatch31(g),
 review:g=>{if(coach22.match?.id===g.id){$('uKind').value=g.kind;$('uInput').value=g.input;showLabCard($('unifiedPanel'));configureU();$('unifiedPanel').classList.add('playing22');renderU();}},
 metrics:g=>{const legs=matchLegs30(g),p=legs.map(r=>r.players?.[0]).filter(Boolean),points=p.reduce((a,r)=>a+(r.points||0),0),darts=p.reduce((a,r)=>a+(r.darts||0),0);return {nines:p.filter(row=>row.darts===9&&row.points===501&&row.checkout>0).length,avg:darts?3*points/darts:null,points,darts,finish:Math.max(0,...p.map(r=>r.checkout||0)),ownLegs:g.players[0].legWins,otherLegs:g.players[1].legWins,score:g.firstSets>1?g.players.map(p=>p.sets).join('–')+' sets':g.players.map(p=>p.legWins).join('–')+' legs'};},
 lock:g=>{if(coach22.match?.id===g.id){uUndo=[];saveCoach22();renderU();}},
 extra:id=>{if(id==='botleague'){showLabCard($('careerStart').closest('section'));leaguePanel31.open=true;leaguePanel31.scrollIntoView({block:'start'});}else openLibrary(id);}
});
const careerBotBase50=runUBot;
runUBot=function(){
 careerBotBase50();
 const g=coach22.match,p=g?.players?.[0];
 if(!g?.career50?.partnerAuto||g.paused||g.done||g.legDone||g.active!==0||!p||p.turn.length||p.turnNo%2!==1)return;
 // The teammate plays only their own alternating team visit. Human visits are never simulated.
 const before=p.points,shots=[],aims=[];
 for(let i=0;i<3&&!g.legDone&&g.active===0;i++){
   const aim=uBotTarget(g,p),hit=botHit30(aim,g.career50.partnerAvg,'consistent',null);
   shots.push(hit);aims.push(aim);uApply(g,hit,aim);
 }
 g.humanTurn=shots;g.careerPartnerLast50={name:p.partner,shots,score:p.points-before};
 if(!g.legDone){announce([scoreWords(p.points-before)]);careerBotBase50();}
};
const careerResult50=$30('button','Terug naar Road to Glory','primary careerResult50');careerResult50.type='button';careerResult50.hidden=true;careerResult50.onclick=()=>{const g=coach22.match;if(g?.career50&&g.done){try{career50.finish64(g);}catch(e){$('uMessage').textContent=e.message;}}else career50.open();};
$('uGame').append(careerResult50);
const careerRenderBase50=renderU;
renderU=function(){
 careerRenderBase50();const g=coach22.match,career=!!g?.career50&&!$('uGame').hidden;
 careerResult50.hidden=!career||(!g.done&&matchMedia('(pointer: coarse)').matches);
 if(!career)return;
 careerResult50.textContent=g.done&&!career50.isClaimed(g)?'Uitslag verwerken · Road to Glory':'Terug naar Road to Glory';
 $('uRematch').hidden=true;
 if(career50.isClaimed(g)){$('uUndo').disabled=true;$('uCorrect').hidden=true;}
 if(g.careerPartnerLast50&&!g.legDone){const last=g.careerPartnerLast50;$('uMessage').textContent+=' · '+last.name+' gooide '+last.score;delete g.careerPartnerLast50;}
 if($('matchTitle26'))$('matchTitle26').title=g.career50.event+' · '+g.career50.round;
 if($('matchBack26'))$('matchBack26').textContent='‹ Carrière';
};
const back50=$('matchBack26'),backBase50=back50.onclick;back50.onclick=()=>{if(coach22.match?.career50){saveCoach22();career50.open();}else backBase50();};
const undoBase50=$('uUndo').onclick;$('uUndo').onclick=()=>{if(!career50.isClaimed(coach22.match))undoBase50();};
const rematchBase50=$('uRematch').onclick;$('uRematch').onclick=()=>{if(coach22.match?.career50){career50.open();return;}rematchBase50();};
const newMatchBase50=$('uStartGame').onclick;$('uStartGame').onclick=()=>{if(coach22.match?.career50&&!coach22.match.done&&coach22.match.id&&$('unifiedPanel').classList.contains('playing22')){career50.open();return;}newMatchBase50();};


/* 5.1 match tool integration */
const tools51=installTools51({
 match:()=>coach22.match,
 legs:g=>matchLegs30(g),
 save:()=>saveCoach22(),
 announce:parts=>announce(parts),
 stopCaller:()=>stopCaller(),
 submit:()=>submitTotal23(),
 canScore:()=>{const g=coach22.match;return !!g&&g.kind==='x01'&&g.input==='number'&&!g.done&&!g.legDone&&!g.paused&&!g.players[g.active].bot&&!$('lab').hidden&&!$('unifiedPanel').hidden&&!$('uGame').hidden;},
 setTeams:teams=>{$('uKind').value='x01';$('uOpp').value='friend';['uName','uPartner','uOther','uOtherPartner'].forEach((id,i)=>{$(id).value=teams[i];});configureU();saveMatchPrefs23();}
});
const announce51=announce;announce=function(parts){return announce51(tools51.filter(parts));};
const rematch51=$('uRematch').onclick;$('uRematch').onclick=()=>{tools51.rematch(coach22.match);rematch51();};
const navigate51=navigate;navigate=function(page){if(tools51.locked()&&page!=='lab')return;return navigate51(page);};
const showLab51=showLabCard;showLabCard=function(card){if(tools51.locked()&&card!==$('unifiedPanel'))return;return showLab51(card);};
const render51=renderU;renderU=function(){render51();tools51.refresh();const g=coach22.match;if(g?.career50?.tiebreak&&!g.done&&!$('uGame').hidden&&g.players.some(p=>p.legWins>=g.firstTo-1))$('uMessage').textContent+=' · Matchplay: 2 legs verschil; sudden death bij '+(g.firstTo+2)+'–'+(g.firstTo+2);};
const testBase51=selfTests30;selfTests30=function(){return [...testBase51(),...toolTests51(),...tests52()];};


/* 5.2 shell — original game nodes and storage retained. */
const nav52=navigate;
const more53=$('moreMenu53');more53.addEventListener('click',e=>{if(e.target.closest('button'))more53.open=false;});
function markNav52(id){more53.classList.toggle('active53',id==='labNav'||id==='profileNav');for(const b of document.querySelectorAll('.top nav .nav')){b.classList.toggle('active',b.id===id);if(b.id===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}}
navigate=function(page){if(tools51.locked()&&page!=='lab')return;if(page==='practice52'||page==='play52'){librarySection52=page==='practice52'?'practice':'play';libraryGroup=-1;onlyFavorites22=false;$('librarySearch').value='';$('favoriteQuick').textContent=tr23('Favorieten','Favorites');nav52('home');$('homePanel').hidden=true;$('modes').hidden=false;$('libraryHeading52').textContent=page==='practice52'?tr23('Trainingen','Practice'):tr23('Wedstrijden','Matches');markNav52(page==='practice52'?'practiceNav52':'trainNav');return;}if(page==='home'){librarySection52='all';libraryGroup=-1;onlyFavorites22=false;$('librarySearch').value='';}nav52(page);if(page==='home')$('modes').hidden=true;markNav52(({home:'homeNav',training:'trainNav',stats:'statsNav',profile:'profileNav',lab:'labNav'})[page]);};
const show52=showLabCard;showLabCard=function(card){if(tools51.locked()&&card!==$('unifiedPanel'))return;show52(card);if(card.id==='career50')markNav52('careerNav52');else if(card.id==='unifiedPanel')markNav52('trainNav');else if(librarySection52==='practice'&&card.id!=='dataPanel'&&card.id!=='coachPanel')markNav52('practiceNav52');};
$('practiceNav52').onclick=()=>navigate('practice52');$('careerNav52').onclick=()=>{if(!tools51.locked())career50.open();};
for(const [title,desc,icon,fn] of [['Spelen','X01, cricket en lokale wedstrijden','501',()=>navigate('play52')],['Trainen','Checkouts, dubbels en scoring','D20',()=>navigate('practice52')],['Road to Glory','Bouw jouw dartcarrière','♜',()=>{if(!tools51.locked())career50.open();}],['Statistieken','Bekijk je persoonlijke progressie','▥',()=>navigate('stats')],['Tools','Toernooien, coach en calculator','↗',()=>{if(!tools51.locked())showToolLibrary23();}]]){const b=button30('',fn,'dv52-homecard');b.append($30('span',icon),$30('strong',title),$30('small',desc));$('homeLinks52').append(b);}
const panel52=$('qualityPrefs');for(const [title,ids] of [['Weergave & toegankelijkheid',['appLanguage','largeTextSetting','contrastSetting']],['Wedstrijd & invoer',['confirm180Setting','botSpeedSetting','checkoutStyle23','awake29','awakeStatus29']],['Audio & mastercaller',['requireSetting','callerGlobal','callerGlobalVolume','callerRate27','callerVoice27','voiceNotice27','crowd23','effects23','callerGlobalTest']]]){const d=$30('details',undefined,'dv52-settings');d.append($30('summary',title));for(const id of ids){const el=$(id);if(el)d.append(el.closest('label')||el);}panel52.append(d);}
$('profile').querySelector('h1').textContent='Instellingen & profiel';$('accountPrivacy').textContent='Deze GitHub-editie bewaart resultaten en instellingen in deze browser.';const old52=$('accountPrivacy').nextElementSibling;if(old52?.tagName==='P')old52.textContent='Je speelt solo, tegen de dartbot of lokaal met vrienden.';
$('challengeMake52').onclick=()=>{try{$('challengeCode52').value=encode52(Number($('customTarget').value),Number($('customAttempts').value));$('challengeStatus52').textContent='Deel deze code met een vriend; scores blijven lokaal.';}catch(e){$('challengeStatus52').textContent=e.message;}};
$('challengeLoad52').onclick=()=>{try{const c=decode52($('challengeCode52').value);$('customTarget').value=String(c.target);$('customAttempts').value=String(c.attempts);$('drillStart').click();$('challengeStatus52').textContent='Uitdaging geladen.';}catch(e){$('challengeStatus52').textContent=e.message;}};
const renderLab52=renderLab;renderLab=function(){renderLab52();$('challenge52').hidden=$('drillKind').value!=='custom';};$('drillKind').addEventListener('change',()=>{$('challenge52').hidden=$('drillKind').value!=='custom';});
const attach52=career50.attach;career50.attach=function(g){attach52(g);if(g.career50)g.career50.atmosphere52=g.career50.round==='Finale'?'FINAL':g.career50.event.includes('World Championship')?'WORLD':'TOUR';};
const renderU52=renderU;renderU=function(){renderU52();const g=coach22.match;$('unifiedPanel').dataset.atmosphere52=g?.career50?.atmosphere52||'';$('unifiedPanel').dataset.event61=(g?.career50?.event||'').toLowerCase().replace(/[^a-z]+/g,'-');if(g?.career50&&!$('uGame').hidden&&$('matchTitle26'))$('matchTitle26').textContent=g.career50.event+' · '+g.career50.round;};

const hub60=install60({el:$30,button:button30,openPerformance:category=>openPerformance151(category),openCards:()=>resultPicker151(),openOnline:()=>online87(),openCoachQuiz:()=>{coach90();beta13.openDevelopment('quiz');},history:()=>matchRows62(history),logs:()=>coach22.logs,read:(k,v)=>readLocal(k+profileSuffix63,v),write:(k,v)=>writeLocal(k+profileSuffix63,v),profile:()=>({name:nickname()||'Gastspeler',avatar:settings30.avatar40||'./icon192.png',country:readLocal(storageKey()+'-country60','Nederland')}),navigate:page=>navigate(page),show:root=>showLabCard(root),mount:root=>$('labGrid').append(root),openGame:id=>openLibrary(id),library:()=>visibleLibrary22(),possible:n=>possible[3].has(n),possibleFinish:(n,k,fin)=>possibleVisit23(n,k,'straight','double',fin),caller:parts=>announce(parts),locked:()=>tools51.locked(),test:()=>[...selfTests30(),...coreTests60(),...coreTests61(),...botTests62().tests,...tests63(),...tests64(),...selfTest(),...selfTest51(),...integrationTests53(),...fullTests60(),...fullTests61()]});
for(const [id,title,category,desc] of games60)newLibrary22.push([id,title,({Checkouts:1,Dubbels:2,Scoring:3,Arcade:7})[category],desc,'arcade61']);
const oldLib60=renderLibrary;renderLibrary=function(){oldLib60();if(librarySection52==='practice'&&libraryGroup===-1&&!$('librarySearch').value.trim()&&!onlyFavorites22)hub60.trainingLinks($('gameLibrary'));};
const oldHome60=homeStats;homeStats=function(){oldHome60();hub60.updateProfile();};
const oldOpen60=openLibrary;openLibrary=function(id){if(tools51.locked())return;hub60.recent(id);if(games60.some(g=>g[0]===id)){hub60.game(id);return;}return oldOpen60(id);};
const oldShow60=showLabCard;showLabCard=function(card){oldShow60(card);if(card.id==='hub60')markNav52('hubNav60');};
const oldNav60=navigate;navigate=function(page){oldNav60(page);if(page==='home')hub60.updateProfile();document.body.classList.toggle('matchFull60',page==='training');};
$('trainNav').onclick=()=>navigate('play52');
$('homeLinks52').before($('resumeGame'));$('homeLinks52').replaceChildren();hub60.homeTiles($('homeLinks52'),{play:()=>navigate('play52'),practice:()=>navigate('practice52'),career:()=>career50.open(),online:()=>online87()});
$('hubNav60').onclick=()=>hub60.open('hub');$('wrappedNav60').onclick=()=>hub60.open('wrapped');$('pdcNav60').onclick=()=>hub60.open('pdc');
const country60=document.createElement('select');for(const n of ['Nederland','België','Engeland','Schotland','Wales','Duitsland','Ierland','Frankrijk','Overig'])country60.add(new Option(n,n));const countryLabel60=$30('label','Land');countryLabel60.append(country60);$('avatarUpload40').closest('label').before(countryLabel60);country60.onchange=()=>{writeLocal(storageKey()+'-country60',country60.value);hub60.updateProfile();};const homeProfile60=hub60.updateProfile;const loadCountry60=()=>{country60.value=readLocal(storageKey()+'-country60','Nederland');};$('profileNav').addEventListener('click',loadCountry60);
$('homeFullscreen60').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('homeFullscreen60').title='Fullscreen niet beschikbaar';}};
const slider60=document.createElement('input');slider60.type='range';slider60.min='0';slider60.max='100';slider60.value=String(readLocal('dv60-intensity',100));slider60.oninput=()=>{writeLocal('dv60-intensity',Number(slider60.value));};const label60=$30('label','Mastercaller intensiteit');label60.append(slider60);$('callerGlobalTest').before(label60);$('callerGlobalTest').onclick=()=>{stopCaller();announce(['Twenty six','Sixty','One hundred','One hundred and forty','One hundred and eighty!','One hundred and eighty!','Game shot!']);};
function remainingDialog61(g,i){if(g!==coach22.match||g.active!==i||g.players[i].bot||g.done||g.legDone||g.paused||g.input!=='number'||g.players[i].turn.length)return;const p=g.players[i],d=$30('dialog',undefined,'qualityDialog remainingDialog61'),input=$30('input'),status=$30('p',''),label=$30('p','Nu '+p.rest+' · voer in hoeveel je overhoudt.');input.type='number';input.inputMode='numeric';input.min='0';input.max=String(p.rest);input.placeholder='Resterende score';const apply=()=>{try{if(g!==coach22.match||g.active!==i||g.legDone||g.paused)throw Error('Beurt is veranderd.');if(!input.value.trim())throw Error('Vul je resterende score in.');const target=Number(input.value),score=remaining61(p.rest,target,g.ruleOut,n=>possible[3].has(n));const was=p.opened||g.ruleIn==='straight',opening=was||uCheck('uDoubleOpen');if(!opening&&score>0)throw Error('Bevestig eerst de openingsdubbel via het scorebord.');if(target===0&&!Array.from({length:3},(_,k)=>k+1).some(n=>possibleVisit23(score,n,was?'straight':'double',g.ruleOut,true)))throw Error('Onmogelijke checkout.');if(target!==0&&!possibleVisit23(score,3,opening&&!was?'double':'straight',g.ruleOut,false))throw Error('Onmogelijke score.');d.close();$('uTotal').value=String(score);submitTotal23();}catch(e){status.textContent=e.message;}};d.append($30('h2','Resterende score'),label,input,status,button30('Bevestigen',apply,'primary'),button30('Annuleren',()=>d.close()));input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply();}};d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();input.focus();}
const menu61=installMenu61({host:$('homeLinks52'),board:()=>makeBoard(),position:hitPosition,svg:svgNode,read:readLocal,write:writeLocal,profile:()=>({name:nickname()||'Gastspeler'}),actions:[['Snel potje','501 tegen de Dartbot','501',()=>openLibrary('501')],['Training','Dubbels, scoring, checkouts en tactiek.','D20',()=>navigate('practice52')],['Carrière','Bouw jouw eigen dartlegende.','♜',()=>career50.open()],['Statistieken','Bekijk jouw prestaties.','▤',()=>navigate('stats')],['Instellingen','Pas jouw game aan.','⚙',()=>navigate('profile')]]});
const nav61=navigate;navigate=function(page){nav61(page);menu61.refresh();};const menuMotion61=$30('label','Bewegende dartbordachtergrond');const toggle61=document.createElement('input');toggle61.type='checkbox';toggle61.checked=readLocal('dv61-motion',true);toggle61.onchange=()=>{writeLocal('dv61-motion',toggle61.checked);menu61.refresh();};menuMotion61.append(toggle61);$('qualityPrefs').append(menuMotion61);const soundLabel61=$30('label','Geluid op het hoofdmenu'),sound61=document.createElement('input');sound61.type='checkbox';sound61.checked=readLocal('dv61-menu-sound',false);sound61.onchange=()=>writeLocal('dv61-menu-sound',sound61.checked);soundLabel61.append(sound61);$('qualityPrefs').append(soundLabel61);
const search61=button30('Zoeken · Ctrl+K',()=>openSearch61(),'commandButton61');$('homeFullscreen60').before(search61);
function openSearch61(){
 if(tools51.locked()||document.querySelector('dialog.command61[open]'))return;
 const d=$30('dialog',undefined,'qualityDialog command61'),q=$30('input'),results=$30('div'),count=$30('p','');
 q.type='search';q.placeholder='Zoek game, coach of instelling…';q.setAttribute('aria-label','Zoek in DartVibesNL');count.setAttribute('role','status');
 const route=(id,title,description,action)=>({id,title,description,action});
 const items=[
  route('x01','501 X01','301 701 wedstrijd lokaal dartbot solo',()=>openLibrary('501')),
  route('training','Trainen','oefeningen training games',()=>navigate('practice52')),
  route('coach','Personal Coach','AI coach trainingsadvies gesprek',coach90),
  route('stats','Performance Lab','statistieken analyse gemiddelden',()=>openPerformance151('overview')),
  route('online','Online spelen','vriend uitnodiging privélink code multiplayer',online87),
  route('camera','Camera AutoScore','achtercamera zoom automatisch scoren',menuCamera133),
  route('career','Carrière','career toernooien ranglijst',()=>career50.open()),
  route('settings','Instellingen','mastercaller profiel voorkeuren toetsenbord',()=>navigate('profile')),
  route('feedback','Feedbackcentrum','bug foutmelding suggestie probleem',feedback152),
  route('backup','Back-up','opslag gegevens herstellen export',()=>openLibrary('data')),
  route('dna','Player DNA','spelerkaart ontwikkeling',()=>openPerformance151('dna')),
  route('equipment','Materiaal vergelijken','darts pijlen merk prijs grip gewicht',()=>platform15('equipment')),
  route('decathlon86','DartVibes Tienkamp','Tien korte onderdelen',()=>openLibrary('decathlon86')),
  route('social','DartSocial','Carrière nieuws en rivalen',()=>career50.open('insights')),
  route('wrapped','Darts Wrapped','Week maand jaar',()=>hub60.open('wrapped')),
  route('bots','Bot Lab','Botkalibratie Darts Laboratory',()=>openPerformance151('bots')),
  route('result-card','Wedstrijdkaart','Resultaatkaart DartVibes Studio',resultPicker151),
  route('sponsor','Over DartVibesNL & sponsoring','informatie samenwerking',()=>window.open('./sponsors.html','_blank','noopener')),
  ...visibleLibrary22().filter(g=>!['501','x01','data','decathlon86'].includes(g[0])).map(g=>route(g[0],g[1],g[3],()=>openLibrary(g[0])))
 ];
 let found=[];
 const fill=()=>{found=rankRoutes(q.value,items,q.value.trim()?35:10);results.replaceChildren();count.textContent=found.length?(q.value.trim()?found.length+' resultaten':'Snel naar'):'Geen resultaten. Probeer bijvoorbeeld 501, camera of coach.';
 for(const item of found){const btn=button30(item.title,()=>{d.close();item.action();},'commandResult61');btn.append($30('small',item.description));results.append(btn);}};
 q.oninput=fill;q.onkeydown=e=>{if(e.key==='Enter'&&found.length){e.preventDefault();d.close();found[0].action();}};
 d.append($30('h2','Zoek in DartVibesNL'),q,count,results,button30('Sluiten',()=>d.close()));d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();fill();q.focus();
}
const statsLinks61=$30('div',undefined,'actions statsLinks61');statsLinks61.append(button30('Performance Lab',()=>openPerformance151('overview')),button30('Darts Wrapped',()=>hub60.open('wrapped')),button30('Wedstrijdkaart maken',resultPicker151));$('statsTabs').after(statsLinks61);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch61();}});
const summary62=$30('section',undefined,'trainingSummary62'),last62=$30('div',undefined,'trainingLast62'),finish62Btn=button30('Training beëindigen',()=>endTraining62(),'primary trainingEnd62');summary62.id='trainingSummary62';$('checkoutHelp').before(last62,summary62);$('restart').after(finish62Btn);
function renderTraining62(){const checkout=isCheckout(),is121=mode==='121';$('gamePanel').dataset.training62=checkout?'checkout':mode==='score'?'scoring':'match';$('score').required=!checkout;last62.hidden=!checkout;summary62.hidden=true;finish62Btn.hidden=!is121;if(is121&&!state.challenge62)state.challenge62={started:Date.now(),rounds:[],last:null,ended:false};const s=state.challenge62||{rounds:[],last:null};if(is121&&s.rounds.length&&!s.ended)for(const id of ['challengeStart23','challengeDarts23','safehouseMode','safehouseValue'])$(id).disabled=true;if(checkout){const v=is121?s.last:state.visits?.at(-1);last62.replaceChildren($30('small','LAATSTE BEURT'),$30('strong',v?String(v.entered??v.score):'—'));if(v?.bust)last62.append($30('small','Bust · 0 telt'));}if(!is121)return;finish62Btn.disabled=!!s.ended;update121Press63();}
function endTraining62(){if(mode!=='121'||!state.challenge62||state.challenge62.ended)return;const s=state.challenge62,x=checkoutSummary62(s.rounds),d=$30('dialog',undefined,'qualityDialog sessionReport62'),secs=Math.max(0,Math.floor((Date.now()-s.started)/1000)),duration=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');s.ended=true;state.done=true;roundUndo=null;snapshots=[];const rows=readLocal(storageKey()+'-training62',[]);if(x.attempts)writeLocal(storageKey()+'-training62',[{id:newId(),date:new Date().toISOString(),kind:'121',...x,highestReached:Math.max(challengeTarget,...s.rounds.map(r=>r.target)),seconds:secs,rounds:s.rounds},...rows].slice(0,250));const grid=$30('div',undefined,'sessionMetrics62');for(const [k,v] of [['Sterren',stars95(s.rounds)],['Pijlen per finish (indicatie)',x.wins?(s.rounds.filter(r=>r.win).reduce((a,r)=>a+r.darts,0)/x.wins).toFixed(1):'—'],['Uit in 3 (indicatie)',s.rounds.filter(r=>r.win&&r.darts<=3).length],['Hoogste bereikt',Math.max(challengeTarget,...s.rounds.map(r=>r.target))],['Hoogste finish',x.highest||'—'],['Hoogste streak',x.best],['Finishpercentage',x.attempts?x.percentage.toFixed(2)+'%':'—'],['Geslaagde finishes',x.wins+'/'+x.attempts],['Gemist',x.misses],['Trainingsduur',duration]]){const el=$30('div');el.append($30('small',k),$30('strong',String(v)));grid.append(el);}d.append($30('small','121 / SESSION COMPLETE'),$30('h2','Training afgerond'),grid,$30('p','Alleen afgeronde pogingen tellen mee. Geen invloed op je wedstrijd-AVG.','muted'),button30('Nieuwe 121-sessie',()=>{d.close();resetChallenge();start();},'primary'),button30('Naar trainingen',()=>{d.close();navigate('practice52');}),button30('Sluiten',()=>d.close()));d.addEventListener('close',()=>d.remove());document.body.append(d);render();d.showModal();}
const trainingStats62=$30('section',undefined,'progressPanel trainingStats62');$('statsTabs').after(trainingStats62);function renderTrainingStats62(){const rows=readLocal(storageKey()+'-training62',[]),legacy=history.filter(r=>['121','170','random','score'].includes(r.mode));trainingStats62.replaceChildren($30('h2','Trainingsstatistieken'),$30('p','Apart van wedstrijd-AVG · 121-sessies, historische checkout- en scoringtrainingen.','muted'));if(rows.length){const latest=rows[0];trainingStats62.append($30('p','Laatste 121: '+latest.wins+'/'+latest.attempts+' · '+latest.percentage.toFixed(2)+'% · hoogste finish '+latest.highest+' · hoogste bereikt '+(latest.highestReached??(latest.rounds?.length?Math.max(...latest.rounds.map(r=>r.target)):'—'))+' · streak '+latest.best));const details=$30('details');details.append($30('summary','121 sessiearchief · '+rows.length));for(const r of rows.slice(0,30))details.append($30('p',new Date(r.date).toLocaleDateString('nl-NL')+' · '+r.wins+'/'+r.attempts+' · '+r.percentage.toFixed(2)+'% · hoogste finish '+r.highest+' · bereikt '+(r.highestReached??(r.rounds?.length?Math.max(...r.rounds.map(t=>t.target)):'—'))+' · streak '+r.best));trainingStats62.append(details);}else trainingStats62.append($30('p','Nog geen afgesloten 121-sessies.'));const groups=$30('div',undefined,'sessionMetrics62');for(const mode of ['121','170','random','score']){const r=legacy.filter(x=>x.mode===mode),v=$30('div');v.append($30('small',modes[mode]||mode),$30('strong',String(r.length)),$30('small',mode==='score'?'Oude scoringssessies':'Oude pogingen · '+r.filter(x=>x.win).length+' geslaagd'));groups.append(v);}trainingStats62.append(groups);}
const stats62=stats;stats=function(){stats62();renderTrainingStats62();};
const drillResult62=$30('section',undefined,'trainingResult62');$('drillResult').after(drillResult62);const oldLab62=renderLab;renderLab=function(){oldLab62();const kind=$('drillKind').value,row=lab.drills.find(r=>r.kind===kind&&r.report62);drillResult62.hidden=!!drill||!row;if(!drill&&row){drillResult62.replaceChildren($30('small','LAATSTE AFGERONDE TRAINING'),metricGrid62(row.report62));}};
function metricGrid62(items){const grid=$30('div',undefined,'sessionMetrics62');for(const [k,v] of items){const x=$30('div');x.append($30('small',k),$30('strong',String(v)));grid.append(x);}return grid;}
const extraResult62=$30('section',undefined,'trainingResult62');$('extraStatus').after(extraResult62);const oldExtra62=renderExtra;renderExtra=function(){oldExtra62();const g=ext.game,valid=g?.done&&g.kind===activeExtra;extraResult62.hidden=!valid;if(!valid)return;const p=g.players[0],items=[['Darts',p.darts],['Eindscore',g.kind==='killer'?p.lives:p.score]];if(g.kind==='hundred')items.push(['T20',p.marks.T20||0],['Raakpercentage',p.darts?(100*p.hits/p.darts).toFixed(1)+'%':'—']);if(g.kind==='setup')items.push(['Gelukt',g.setupHits+'/10']);if(g.winner!==null)items.push(['Winnaar',g.players[g.winner]?.name||'—']);extraResult62.replaceChildren($30('small','TRAINING / RESULTAAT'),metricGrid62(items));};
const matchBanner62=$30('section',undefined,'matchBanner62');$('uGame').querySelector('.matchSurface25').after(matchBanner62);let previous62='',scoreCache62=new Map();const oldRenderU62=renderU;renderU=function(){oldRenderU62();const g=coach22.match;const valid=!!g&&!$('uGame').hidden;matchBanner62.hidden=!valid||!g.legDone;if(!valid)return;const key=g.id+':'+g.legNo;const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches||settings30.performance;if(previous62!==key){previous62=key;scoreCache62.clear();}for(const [i,p] of g.players.entries()){const val=g.kind==='x01'?p.rest:g.kind==='clock'?p.index:p.points,old=scoreCache62.get(i);if(old!==undefined&&val!==old&&!reduce)$('uScores').children[i]?.animate?.([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:210});scoreCache62.set(i,val);}if(!g.legDone)return;const p=g.players[g.winner],own=g.players[0];matchBanner62.replaceChildren($30('small',g.done?'MATCH COMPLETE':'LEG COMPLETE'),$30('h3',g.solo?'Training afgerond':(p?.name||'Speler')+' wint '+(g.done?'de wedstrijd':'de leg')));if(g.kind==='target')matchBanner62.append(metricGrid62([['Raak',own.hitCount+'/'+own.darts],['Raakpercentage',own.darts?(100*own.hitCount/own.darts).toFixed(1)+'%':'—']]));else if(g.kind==='clock')matchBanner62.append(metricGrid62([['Doelen geraakt',own.hitCount],['Darts',own.darts]]));else if(g.kind==='cricket')matchBanner62.append(metricGrid62([['Gesloten',uCricketTargets(g).filter(n=>own.marks[n]===3).length+'/'+uCricketTargets(g).length],['Punten',own.points]]));else matchBanner62.append(metricGrid62([['Laatste leg',own.darts+' darts'],['Hoogste checkout',own.checkoutScore||'—']]));};

/* 6.3 Experience: one front door for the existing tools, no duplicate game engines. */
let pendingScenario63=null,menuCategory63='all',pressScore63=null;
const el63=(tag,text,cls)=>$30(tag,text,cls);
function dialog63(title,subtitle){const d=el63('dialog',undefined,'qualityDialog dialog63');d.append(el63('small','DARTVIBESNL','kicker'),el63('h2',title));if(subtitle)d.append(el63('p',subtitle,'muted'));d.addEventListener('close',()=>d.remove());document.body.append(d);return d;}
function gameTile63(title,desc,icon,action,group='play'){const b=button30('',action,'gameTile63');b.dataset.group63=group;b.append(el63('span',icon,'gameIcon63'),el63('strong',title),el63('small',desc),el63('span','›','gameArrow63'));return b;}
function grid63(items){const root=el63('div',undefined,'gameGrid63');root.append(...items);return root;}
const variantLabels63={decathlon86:'DartVibes Tienkamp',scenario63:'Scenario Mode',botleague63:'Bot League',academy63:'Darts Academy',creator63:'Mijn trainingen'};
function variantName63(id){return clubGames.find(row=>row[0]===id)?.[1]||variantLabels63[id]||entry21(id)?.[1]||id;}
function familyOpen63(f){const ids=f[5];if(ids.length===1){openLibrary(ids[0]);return;}const d=dialog63(f[3],f[4]);d.append(grid63(ids.map(id=>gameTile63(variantName63(id),entry21(id)?.[3]||'Kies jouw variant',f[2],()=>{d.close();openLibrary(id);},f[1]))),button30('Terug',()=>d.close()));d.showModal();}
let quickStarting=false;
function quickPlay63(){if(tools51.locked())return;const selected=$('quickPreset63')?.value||'',prior=coach22.match;if(prior?.career50&&!prior.done&&!confirm('Je carrièrewedstrijd wordt bewaard. Een losse wedstrijd starten?'))return;openUnified22('x01');if(selected){$('presetList30').value=selected;$('presetLoad30').click();}else{const saved=readLocal(storageKey()+'-matchPrefs23',{});if(Object.keys(saved).length)loadMatchPrefs23();else{$('uKind').value='x01';$('uStart').value='501';$('uOpp').value='bot';$('uLegs').value='3';$('uSets').value='1';$('uSetFormat63').value='first';$('uInput').value='number';}}configureU();quickStarting=true;try{uNewGame();}finally{quickStarting=false;}}
function renderCleanLibrary63(){const root=$('gameLibrary'),tabs=$('libraryTabs'),play=librarySection52==='play',q=$('librarySearch').value.trim().toLowerCase();root.replaceChildren();tabs.replaceChildren();$('modes').classList.remove('categoryOverview26','categoryList26');$('modes').classList.add('cleanLibrary63');$('randomQuick').hidden=play;$('modes').classList.toggle('matches96',play);$('modes').querySelector('.sectionhead').append($('favoriteQuick'));
 $('librarySearch').placeholder=play?tr23('Zoek 501, cricket of een toernooi…','Find 501, cricket or tournaments…'):tr23('Zoek 121, dubbels of scoring…','Find 121, doubles or scoring…');
 $('favoriteQuick').setAttribute('aria-pressed',String(onlyFavorites22));
 const all=gameFamilies63.filter(f=>play?f[1]==='play'&&f[0]!=='party63':f[1]!=='play').map(f=>f[0]==='party8'?[f[0],f[1],'8','Groepsspellen','Killer, Shanghai, Bingo en meer',[...f[5],...gameFamilies63.find(x=>x[0]==='party63')[5]]]:f);const cats=[['checkout','Checkouts','◎','Bouw finishes op'],['double','Dubbels & precisie','D20','Raak jouw gekozen vak'],['score','Scoring','180','Verhoog je scoreconsistentie'],['pressure95','Onder druk','⚡','Matchdarts en comebacks'],['learn','Academy & planner','◇','Leer, plan en maak eigen trainingen']];
 if(!q&&!onlyFavorites22&&play){
  renderResume31(root);
  const actions=el63('div',undefined,'shortcuts96');
  const pick=el63('select');pick.id='quickPreset63';pick.setAttribute('aria-label',tr23('Wedstrijdinstellingen','Match settings'));
  pick.add(new Option(tr23('Laatste instellingen','Last settings'),''));
  for(const x of settings30.presets||[])pick.add(new Option(x.name,x.id));
  actions.append(pick,button30(tr23('Speel nu →','Play now →'),quickPlay63,'primary'),button30(tr23('Online 1 tegen 1','Online 1v1'),()=>online87()),button30(tr23('WK spelen','World championship'),world87));
  const more=el63('details',undefined,'more12');
  more.append(el63('summary',tr23('Snelstart, online & WK','Quick play, online & World Cup')),actions);
  root.append(more);
 }
 if(!play&&!q&&!onlyFavorites22&&menuCategory63==='pressure95'){
 tabs.append(button30('‹ Alle trainingen',()=>{menuCategory63='all';renderLibrary();}));
 root.append(grid63([gameTile63('Druktraining','Raak +10 · mis −5','10',()=>openLibrary('pressure'),'checkout'),...scenarios63.map(s=>gameTile63(s.name,s.description,'⚡',()=>startScenario63(s),'play'))]));return;
 }
 if(!play&&!q&&!onlyFavorites22&&menuCategory63==='all'){
 const fast=el63('div',undefined,'fast96');
 for(const [id,title] of [['121','121'],['170','Big Fish'],['bob','Bob’s 27']])fast.append(button30(title,()=>openLibrary(id)));
 root.append(fast);
 const favorites=all.filter(f=>!['121','170','bob'].includes(f[5][0])&&f[5].some(id=>coach22.favorites.includes(id)));
 if(favorites.length)root.append(el63('h3','★ Favorieten'),grid63(favorites.map(f=>gameTile63(f[3],time86(f),f[2],()=>familyOpen63(f),f[1]))));root.append(grid63(cats.map(([key,title,icon,desc])=>gameTile63(title,desc,icon,()=>{menuCategory63=key;renderLibrary();},key))));const recent=readLocal('dv60-recent'+profileSuffix63,[]).filter(id=>id!=='perfect60'&&all.some(f=>f[5].includes(id))).slice(0,4);if(recent.length){const r=el63('section',undefined,'recent63');r.append(el63('small','LAATST GESPEELD','kicker'),...recent.map(id=>button30(variantName63(id),()=>openLibrary(id))));root.append(r);}return;}
 if(!play&&menuCategory63!=='all'){tabs.append(button30('‹ Alle trainingen',()=>{menuCategory63='all';onlyFavorites22=false;$('librarySearch').value='';renderLibrary();}));}
 const filtered=all.filter(f=>(play||q||onlyFavorites22||f[1]===menuCategory63)&&(matchesGame(q,{title:f[3],description:f[4],category:f[1]})||f[5].some(id=>matchesGame(q,{id,title:variantName63(id),category:f[1]})))&&(!onlyFavorites22||f[5].some(id=>coach22.favorites.includes(id))));
 if(!filtered.length){
 const empty=el63('div',undefined,'empty96');
 empty.append(el63('p',onlyFavorites22&&!q?tr23('Tik op ☆ bij een spel om het hier te bewaren.','Tap ☆ to save a game here.'):tr23('Geen spellen gevonden.','No games found.')),button30(tr23('Toon alles','Show all'),()=>{onlyFavorites22=false;menuCategory63='all';$('librarySearch').value='';$('favoriteQuick').textContent=tr23('Favorieten','Favorites');renderLibrary();}));
 root.append(empty);return;}const position10=f=>{const i=coach22.favorites.findIndex(id=>f[5].includes(id));return i===-1?Infinity:i;};
 const cards=filtered.sort((a,b)=>position10(a)-position10(b)).map(f=>{const card=el63('article',undefined,'gameCard63'),button=gameTile63(f[3],f[4],f[2],()=>familyOpen63(f),f[1]);const favorite=f[5].some(id=>coach22.favorites.includes(id));const star=button30(favorite?'★':'☆',()=>{const ids=f[5],first=ids[0];coach22.favorites=favorite?coach22.favorites.filter(id=>!ids.includes(id)):[...coach22.favorites,first];saveCoach22();renderLibrary();},'familyStar63');star.setAttribute('aria-label','Favoriet '+f[3]);star.setAttribute('aria-pressed',String(favorite));if(favorite){
  card.draggable=true;
  card.ondragstart=e=>e.dataTransfer.setData('text/plain',String(position10(f)));
  card.ondragover=e=>e.preventDefault();
  card.ondrop=e=>{e.preventDefault();const i=Number(e.dataTransfer.getData('text/plain')),j=position10(f);if(!Number.isInteger(i)||i<0||i>=coach22.favorites.length||i===j)return;coach22.favorites.splice(j,0,coach22.favorites.splice(i,1)[0]);saveCoach22();renderLibrary();};
 }
 card.append(button,star);return card;});root.append(grid63(cards));}
const baseLibrary63=renderLibrary;renderLibrary=function(){if(librarySection52==='practice'||librarySection52==='play')renderCleanLibrary63();else baseLibrary63();};
$('favoriteQuick').onclick=()=>{onlyFavorites22=!onlyFavorites22;$('favoriteQuick').textContent=onlyFavorites22?'Alle games':'Favorieten';renderLibrary();};
const baseNav63=navigate;navigate=function(page){if(page==='practice52'||page==='play52')menuCategory63='all';baseNav63(page);if(page==='profile')renderProfile63();};
const botLeagueHost63=el63('section',undefined,'progressPanel featuredLab');botLeagueHost63.id='botLeagueHost63';botLeagueHost63.hidden=true;botLeagueHost63.append(el63('small','TOURNAMENT CENTRE','kicker'),el63('h2','Bot League'),leaguePanel31);$('labGrid').append(botLeagueHost63);
const creatorHost63=el63('section',undefined,'progressPanel featuredLab');creatorHost63.id='creatorHost63';creatorHost63.hidden=true;creatorHost63.append(el63('small','TRAINING / CREATOR','kicker'),el63('h2','Mijn trainingen'),custom40,button30('Eigen scoringchallenge →',()=>hub60.open('creator')));$('labGrid').append(creatorHost63);
function scenarioMenu63(){const d=dialog63('Scenario Mode','Fictieve wedstrijdsituaties. De vooraf ingestelde legs tellen niet mee voor je profielstatistieken.');d.append(grid63(scenarios63.map(s=>gameTile63(s.name,s.description,'↗',()=>{d.close();startScenario63(s);},'play'))),button30('Terug',()=>d.close()));d.showModal();}
function startScenario63(s){if(tools51.locked())return;openUnified22('x01');$('uKind').value='x01';$('uOpp').value='bot';$('uName').value=nickname()||'Jij';$('uOther').value='Scenario Bot';$('uStart').value=[301,501,701].includes(s.start)?String(s.start):'custom';$('uCustomStart').value=String(s.start);$('uHandicap').checked=false;$('uIn').value='straight';$('uOut').value='double';$('uFormat').value='first';$('uLegs').value=String(s.firstTo);$('uSetFormat63').value='first';$('uSets').value='1';$('uStarter').value='0';$('uInput').value='number';$('uAutoBot').checked=false;$('uBotLevel').value='custom';$('uCustomAvg').value=String(s.avg);$('uBotStyle').value='consistent';$('uPartner').value='';$('uOtherPartner').value='';$('botProfile30').value='';$('uArena63').value='world';configureU();pendingScenario63=s;try{uNewGame();}finally{pendingScenario63=null;}}
function ghostMenu63(){const d=dialog63('Ghost Mode','Speel tegen jouw eerder geregistreerde 501-leg.');const pick=el63('select');for(const r of v2.ghosts)pick.add(new Option(r.date+' · '+r.darts+' darts · '+r.avg+' AVG',r.id));if(v2.ghosts.length)d.append(pick,button30('Kopieer uitdagingslink',()=>shareGhost83(d,pick.value)),button30('Speel tegen ghost',()=>{const ghost=v2.ghosts.find(x=>x.id===pick.value);if(!ghost)return;d.close();beginSpecial('ghost',45,ghost);},'primary'));else d.append(el63('p','Speel eerst een volledige 501-leg om een ghost op te slaan.'));d.append(button30('Terug',()=>d.close()));d.showModal();}
const openBase63=openLibrary;openLibrary=function(id){if(tools51.locked()||id==='perfect60')return;if(id==='decathlon86'){decathlon(context86());return;}if(id==='cold83'){cold83();return;}if(id==='map83'){map83();return;}if(id==='scenario63'){scenarioMenu63();return;}if(id==='botleague63'){showLabCard(botLeagueHost63);leaguePanel31.open=true;renderLeague31();return;}if(id==='creator63'){showLabCard(creatorHost63);renderTraining40();return;}if(id==='academy63'){hub60.open('academy');return;}if(id==='ghost'){ghostMenu63();return;}if(id==='survival'){$('survivalStart').click();return;}return openBase63(id);};
const oldConfigure63=configureU;configureU=function(){oldConfigure63();const k=uVal('uKind');if(k==='clock')$('unifiedRules').textContent='Raak de nummers van '+uVal('uClockStart63')+' t/m '+uVal('uClockEnd63')+' in volgorde, eventueel gevolgd door bull.';if(k==='cricket'&&uVal('uCricket')==='custom')$('unifiedRules').textContent='Sluit elk gekozen nummer en bull met drie marks. Sluit alles én sta niet achter.';};
$('uSetFormat63').addEventListener('change',()=>configureU());for(const id of ['uClockStart63','uClockEnd63','uCricketStart63','uCricketEnd63'])$(id).addEventListener('change',()=>configureU());
const presetGroup63=el63('details',undefined,'studioSection presetGroup63');presetGroup63.append(el63('summary','Presets & favorieten'));setup40.before(presetGroup63);presetGroup63.append(setup40,presets30);setup40.querySelector('h3').textContent='Voorbeelden';presets30.querySelector('summary').textContent='Mijn presets';
$('uStartGame').textContent='Start wedstrijd →';
function update121Press63(){if(mode!=='121'||pressScore63===null||state.done)return;const value=previewRest64(state.rest,pressScore63,'double');last62.replaceChildren(el63('small',value.label),el63('strong',String(value.rest)));last62.classList.add('pressing63');}
function clear121Press63(){if(pressScore63===null)return;pressScore63=null;last62.classList.remove('pressing63');if(mode==='121'&&state)renderTraining62();}
const submitButtons63=[$('turnForm').querySelector('[type=submit]'),$('gamePanel').querySelector('.enter25')].filter(Boolean);for(const b of submitButtons63){b.addEventListener('pointerdown',()=>{if(mode!=='121'||state.done)return;const value=$('score').value;pressScore63=value===''?0:Number(value);if(!Number.isFinite(pressScore63))pressScore63=null;update121Press63();});b.addEventListener('pointercancel',clear121Press63);b.addEventListener('lostpointercapture',clear121Press63);}
document.addEventListener('pointerup',clear121Press63,true);window.addEventListener('blur',clear121Press63);document.addEventListener('keydown',e=>{if(mode==='121'&&!$('gamePanel').hidden&&e.key==='Enter'&&e.repeat)e.preventDefault();},true);
function resume63(g){if(coach22.match!==g||g.done||g.legDone)return;g.paused=false;g.started=Date.now();runUBot();saveCoach22();renderU();requireU23(g);}
function showIntro63(g){if(!g||g.done||g.legDone)return;g.elapsed=uElapsed(g);g.paused=true;saveCoach22();renderU();const d=dialog63(g.career50?.event||scenarios63.find(s=>s.id===g.scenario63)?.name||'Matchday','');d.classList.add('matchIntro63');walk83(d,g);const stage=el63('div',undefined,'introStage63');stage.dataset.arena63=g.arena63||'arena';stage.append(el63('strong',g.players[0].name),el63('span',g.solo?'SOLO':'VS'),el63('strong',g.players[1]?.name||'Training'));d.append(stage,el63('p',(g.kind==='x01'?g.players[0].start+' · '+(g.ruleOut==='double'?'Double Out':g.ruleOut==='master'?'Master Out':'Straight Out'):g.kind==='clock'?'Around the Clock':g.variant)+' · '+(g.format63?.label||'First to '+g.firstTo)+(g.firstSets>1?' · '+(g.setFormat63?.label||'First to '+g.firstSets)+' sets':''),'introMeta63'));if(g.scenario63)d.append(el63('p','Startsituatie: '+g.players.map(p=>p.legWins).join(' – ')+' · alleen jouw echte worpen tellen in dit scenario.'));if(g.bot)d.append(el63('p',g.kind==='x01'?'Dartbot · doel-AVG '+g.avg:'Dartbot · level '+g.level));let once=false;const go=()=>{if(once)return;once=true;announce(['Game on!']);resume63(g);};d.append(button30('Game on! →',()=>d.close(),'primary'));d.addEventListener('close',go);d.showModal();}
function restartMatch63(g){if(!g||g.career50)return;const n=JSON.parse(JSON.stringify(g));n.id=newId();n.players=g.players.map(p=>uPlayer(p.name,p.start,p.partner,p.bot));Object.assign(n,{legNo:1,active:g.starter,results:[],done:false,legDone:false,setEnded:false,paused:false,elapsed:0,started:Date.now(),humanTurn:[],last:[],botTurn:[],botAims:[],botGain:0,botNewMarks:0,winner:null,timeline30:[],flash31:'',pointAnnounced31:'',message:'Game on!',scenarioResults63:[]});const s=scenarios63.find(s=>s.id===g.scenario63);if(s){n.players[0].legWins=s.own;n.players[1].legWins=s.other;}coach22.match=n;uUndo=[];saveCoach22();if(settings30.intro63!==false)showIntro63(n);else{runUBot();saveCoach22();renderU();}}
function quickControls63(d,g){const caller=el63('input');caller.type='checkbox';caller.checked=callerEnabled;caller.onchange=()=>{if(caller.checked!==callerEnabled)$('callerGlobal').click();};const volume=el63('input');volume.type='range';volume.min='0';volume.max='100';volume.value=String(callerVolume);volume.oninput=()=>{$('callerGlobalVolume').value=volume.value;$('callerGlobalVolume').dispatchEvent(new Event('input',{bubbles:true}));};const checkout=el63('input');checkout.type='checkbox';checkout.checked=settings30.checkout63!==false;checkout.onchange=()=>{settings30.checkout63=checkout.checked;save30();renderU();};const theme=el63('select');for(const x of $('theme30').options)theme.add(new Option(x.textContent,x.value));theme.value=settings30.theme;theme.onchange=()=>{$('theme30').value=theme.value;$('theme30').dispatchEvent(new Event('change',{bubbles:true}));};const area=el63('details',undefined,'quickSettings63');area.append(el63('summary','Snelle instellingen'),label30('Mastercaller',caller),label30('Volume',volume),label30('Checkoutadvies',checkout),label30('Scorebordstijl',theme));d.append(area);drawer87(d,area,g,volume);}
$('matchMore26').before($('uPause'));$('uPause').onclick=()=>{const g=coach22.match;if(!g||g.done||g.legDone)return;if(!g.paused){g.elapsed=uElapsed(g);g.paused=true;saveCoach22();renderU();}const d=dialog63('Wedstrijdmenu',g.players.map(p=>p.name+' · '+p.rest).join('   /   '));d.classList.add('pauseMenu63');let action='resume';
 if(!g.career50)d.append(button30('Wedstrijdinstellingen',()=>{action='setup';d.close();}));
 d.append(button30('Verder spelen →',()=>d.close(),'primary'));if(g.kind==='x01')d.append(button30('Wedstrijdstatistieken',()=>statsIcon40.click()));menu83(d,g);quickControls63(d,g);controls86(d,g);const more=el63('details');more.append(el63('summary','Wedstrijdbeheer'));d.append(more);if(!g.career50)more.append(button30('Opnieuw beginnen',()=>{if(!confirm('Nieuwe wedstrijd beginnen? Afgeronde legs blijven in je geschiedenis.'))return;action='restart';d.close();}));d.append(button30('Opslaan & afsluiten',()=>{action='exit';d.close();}));d.addEventListener('close',()=>{if(coach22.match!==g)return;if(action==='setup'){saveCoach22();$('edit86').click();}else if(action==='restart')restartMatch63(g);else if(action==='exit'){saveCoach22();if(g.career50)career50.open();else navigate('home');}else resume63(g);});d.showModal();};
const renderMatch63=renderU;renderU=function(){renderMatch63();const g=coach22.match;if(!g||$('uGame').hidden)return;$('unifiedPanel').dataset.arena63=g.arena63||'arena';$('unifiedPanel').dataset.checkout63=g.kind==='x01'&&settings30.checkout63===false?'off':'on';$('uPause').textContent='⚙';$('uPause').title='Wedstrijdmenu';$('uPause').setAttribute('aria-label','Wedstrijdmenu');if(g.kind==='clock'){
 const p=g.players[g.active],next=[1,2].map(step=>uClockTarget(g,{index:p.index+step})).filter(t=>t!=='✓');
 $('uHint').textContent='Doel '+uClockTarget(g,p)+(next.length?' · Daarna '+next.join(' → '):'');
}if(!g.legDone)return;if(g.done){const rows=matchLegs30(g),p=g.players[0];if(g.kind==='x01'){const x=highlights63(rows);matchBanner62.replaceChildren(el63('small',g.scenario63?'SCENARIO / COMPLETE':'MATCH COMPLETE'),el63('h3',g.solo?'Training afgerond':(g.players[g.winner]?.name||'Speler')+' wint'),el63('p',g.players.map(v=>v.legWins).join(' – ')+(g.firstSets>1?' legs · '+g.players.map(v=>v.sets).join(' – ')+' sets':''),'matchResult63'),metricGrid62([['Wedstrijd-AVG',x.avg?.toFixed(2)||'—'],['Hoogste finish',x.finish||'—'],['Beste beurt',x.high],['180’s',x.maxes],['100+ scores',x.tons],['Dubbels',x.doubles===null?'—':x.doubles.toFixed(1)+'%']]));matchBanner62.append(button30('Wedstrijdrapport & replay →',()=>openStats30(g)));}if(!g.career50){matchBanner62.append(button30('Rematch →',()=>restartMatch63(g),'primary'),button30('Naar spelen',()=>navigate('play52')));$('uRematch').hidden=true;}}};

/* Single dedicated career result. Reversible until the player confirms the result. */
const renderCareerResultBase64=renderU;
renderU=function(){
 renderCareerResultBase64();const g=coach22.match,host=$('uGame'),valid=!!g&&!host.hidden,career=valid&&!!g.career50,final=career&&g.done&&g.legDone;host.dataset.careerResult64=final?'true':'false';
 if(!career)return;
 // No standalone grid row between score and keypad after ordinary legs.
 if(!final){matchBanner62.hidden=true;return;}
 const result=careerResult64(g,matchLegs30(g));if(!result)return;
 const claimed=career50.isClaimed(g);careerResult50.hidden=true;matchBanner62.hidden=false;matchBanner62.replaceChildren();
 const heading=el63('header',undefined,'careerEndHead64');heading.append(el63('small',g.career50.event+' / '+g.career50.round,'kicker'),el63('h2',result.won?'Gewonnen!':'Wedstrijd verloren'),el63('p',claimed?'Uitslag opgeslagen':'Wedstrijd afgelopen','muted'));
 const score=el63('div',undefined,'careerEndScore64');
 for(const [i,p] of result.players.entries()){const box=el63('div',undefined,'careerEndPlayer64'+(i===g.winner?' winner64':''));box.append(el63('small',i===g.winner?'WINNAAR':i===0?'JIJ':'TEGENSTANDER'),el63('strong',p.name),el63('b',String(result.score[i])));score.append(box);}
 const unit=el63('p',result.isSets?'EINDSTAND · SETS':'EINDSTAND · LEGS','careerEndUnit64');
 const stats=el63('table',undefined,'careerEndStats64'),th=el63('thead'),tr=el63('tr');tr.append(el63('th','JIJ'),el63('th','WEDSTRIJD'),el63('th','BOT'));th.append(tr);stats.append(th);const tb=el63('tbody'),number=n=>Number.isFinite(n)?n.toFixed(2):'—',pct=n=>Number.isFinite(n)?n.toFixed(1)+'%':'—';
 for(const [label,get] of [['AVG',p=>number(p.avg)],['Hoogste finish',p=>p.finish||'—'],['180’s',p=>p.maxes],['Dubbels',p=>pct(p.doubles)],['Beste leg',p=>Number.isFinite(p.best)?p.best+' darts':'—']]){const line=el63('tr');line.append(el63('td',String(get(result.players[0]))),el63('th',label),el63('td',String(get(result.players[1]))));tb.append(line);}stats.append(tb);
 const actions=el63('div',undefined,'careerEndActions64'),status=el63('p','','careerEndError64');status.setAttribute('role','status');
 const proceed=button30(claimed?'Terug naar toernooi →':'Uitslag opslaan & verder →',()=>{if(coach22.match!==g)return;proceed.disabled=true;try{career50.finish64(g);}catch(e){status.textContent=e.message;proceed.disabled=false;}},'primary');
 actions.append(proceed,button30('Wedstrijdstatistieken & replay',()=>openStats30(g)));
 if(!claimed&&uUndo.length)actions.append(button30('Laatste beurt corrigeren',()=>{$('uUndo').click();}));
 matchBanner62.append(heading,score,unit,stats,actions,status);
};
const oldMatchStats63=drawMatch30;drawMatch30=function(){oldMatchStats63();const g=archiveSelected30;if(!g||matchTab30!=='Rapport'||g.kind&&g.kind!=='x01')return;const rows=matchRows30(g),x=highlights63(rows),report=el63('section',undefined,'trainingResult62');report.append(el63('h3','Highlights'),metricGrid62([['Beste beurt',x.high],['Hoogste finish',x.finish||'—'],['Beste gewonnen leg',Number.isFinite(x.best)?x.best+' darts':'—'],['100+ scores',x.tons],['180’s',x.maxes]]));$('matchContent30').append(report);};
const oldRenderTraining63=renderTraining62;renderTraining62=function(){oldRenderTraining63();$('gamePanel').dataset.mode63=mode;const yes=mode==='121';$('challengeOutcome').hidden=yes;last62.classList.toggle('pressing63',yes&&pressScore63!==null);};
// One statistics centre: existing panels move instead of being copied.
const statsRoot63=$('stats'),statsPages63=[...statsRoot63.querySelectorAll(':scope > .statsPage')];if(statsPages63.length===4){const train=el63('div',undefined,'statsPage');train.append(trainingStats62);statsRoot63.append(train);const [ov,an,hi,ex]=statsPages63;ov.prepend(button30('Per week / maand / jaar · Wrapped',()=>hub60.open('wrapped')));an.prepend(button30('Performance Lab →',()=>openPerformance151('overview')));hi.prepend(button30('Herhaling →',()=>openLibrary('replay')));ex.prepend(button30('Wedstrijdkaart maken →',resultPicker151));if($('insights29'))an.append($('insights29'));hi.append(archive30);statsLinks61.hidden=true;const pages=[['Overzicht',ov],['Training',train],['Analyse',an],['Geschiedenis',hi],['Export',ex]],nav=$('statsTabs');nav.replaceChildren();function show(i){pages.forEach(([_,p],j)=>p.hidden=j!==i);[...nav.children].forEach((b,j)=>b.classList.toggle('chosen',i===j));}pages.forEach(([name,p],i)=>nav.append(button30(name,()=>show(i))));show(0);}
const profileRoot63=$('profile'),profileCard63=profileRoot63.querySelector('.profileCard'),pref63=profileRoot63.querySelector('.preferencePanel'),profileNav63=el63('nav',undefined,'pageTabs profileTabs63'),profilePages63=Array.from({length:4},()=>el63('section',undefined,'profilePage63'));profileRoot63.querySelector('.sectionhead').after(profileNav63,...profilePages63);const [identityPage63,playPage63,lookPage63,appPage63]=profilePages63;let profileTab63=0;
function profileShow63(i){profileTab63=i;profilePages63.forEach((v,j)=>v.hidden=j!==i);[...profileNav63.children].forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-current',i===j?'page':'false');});const install=profileRoot63.querySelector('.installShortcut64');if(install)install.hidden=i===3;}
['Profiel','Wedstrijd','Geluid & beeld','App installeren & data'].forEach((n,i)=>profileNav63.append(button30(n,()=>profileShow63(i))));identityPage63.append(profileCard63,identity40);playPage63.append(pref63,control40,profile30);lookPage63.append($('qualityPrefs'),sound31);const accountInfo63=$('accountPrivacy');if(accountInfo63)accountInfo63.textContent='Profielen worden lokaal op dit apparaat bewaard. Geen online accounts of openbare profielgegevens.';const instructions63=accountInfo63?.nextElementSibling;if(instructions63?.tagName==='P')instructions63.hidden=true;
const localProfiles63=el63('section',undefined,'studioSection profileSwitch63');identityPage63.append(localProfiles63);function profiles63(){const rows=readLocal('dv63-profiles',[]);return [{id:'default',name:readLocal('dartvibesnl-history-nickname','')||'Hoofdprofiel'},...(Array.isArray(rows)?rows:[]).filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&x.id!=='default').slice(0,7)];}
function switchProfile63(id){if(id===profileId63)return;if(!confirm('Wisselen van lokaal profiel? Je opgeslagen resultaten blijven behouden.'))return;saveCoach22();if(!writeLocal('dv63-active-profile',id)){alert('Opslaan mislukt.');return;}location.reload();}
function renderProfiles63(){localProfiles63.replaceChildren(el63('h3','Lokale spelersprofielen'),el63('p','Eigen statistieken, trainingen, presets en carrière per profiel. Alleen op dit apparaat.','muted'));const pick=el63('select');for(const x of profiles63())pick.add(new Option(x.id==='default'?x.name:(readLocal('dartvibesnl-history-p-'+x.id+'-nickname',x.name)||x.name),x.id));pick.value=profileId63;localProfiles63.append(pick,button30('Wissel profiel',()=>switchProfile63(pick.value)));const name=el63('input');name.placeholder='Nieuwe bijnaam';name.maxLength=24;const status=el63('p','');localProfiles63.append(name,button30('Maak profiel',()=>{const n=name.value.trim(),rows=profiles63();if(!n||rows.length>=8){status.textContent='Kies een bijnaam; maximaal 8 profielen.';return;}if(rows.some(x=>x.name.toLowerCase()===n.toLowerCase())){status.textContent='Deze bijnaam bestaat al.';return;}const id=newId();if(writeLocal('dv63-profiles',[...rows.filter(x=>x.id!=='default'),{id,name:n}])&&writeLocal('dartvibesnl-history-p-'+id+'-nickname',n)){renderProfiles63();}else status.textContent='Opslaan mislukt.';}),status);}
const matchExperience63=el63('section',undefined,'studioSection');matchExperience63.append(el63('h3','Game Experience'));const introToggle63=el63('input'),checkoutToggle63=el63('input');introToggle63.type=checkoutToggle63.type='checkbox';introToggle63.onchange=()=>{settings30.intro63=introToggle63.checked;save30();};checkoutToggle63.onchange=()=>{settings30.checkout63=checkoutToggle63.checked;save30();};matchExperience63.append(label30('Wedstrijdintroductie tonen',introToggle63),label30('Checkoutadvies tijdens wedstrijd',checkoutToggle63));playPage63.prepend(matchExperience63);
const board63=el63('section',undefined,'studioSection boardCreator63');board63.append(el63('h3','Dartboard Creator'),el63('p','Pas de kleuren van jouw digitale dartbord aan. De puntentelling blijft hetzelfde.','muted'));const boardPreview63=makeBoard();boardPreview63.classList.add('boardPreview63');board63.append(boardPreview63);const defaultBoard63={dark:'#25282a',light:'#e7d9bb',red:'#b73539',green:'#248359',rim:'#131619'},boardInputs63={},boardColors63=el63('div',undefined,'boardColors63');for(const [k,n] of [['dark','Donkere singles'],['light','Lichte singles'],['red','Rode vakken'],['green','Groene vakken'],['rim','Buitenring']]){const v=el63('input');v.type='color';v.value=defaultBoard63[k];boardInputs63[k]=v;v.oninput=()=>{boardPreview63.style.setProperty('--board63-'+k,v.value);};boardColors63.append(label30(n,v));}
function applyBoard63(){const colors={...defaultBoard63,...settings30.board63};for(const [k,v] of Object.entries(defaultBoard63)){const hex=/^#[0-9a-f]{6}$/i.test(colors[k])?colors[k]:v;document.documentElement.style.setProperty('--board63-'+k,hex);boardPreview63.style.setProperty('--board63-'+k,hex);boardInputs63[k].value=hex;}}
board63.append(boardColors63,button30('Gebruik mijn dartbord',()=>{settings30.board63=Object.fromEntries(Object.entries(boardInputs63).map(([k,v])=>[k,v.value]));save30();applyBoard63();},'primary'),button30('Standaard herstellen',()=>{settings30.board63={...defaultBoard63};save30();applyBoard63();}));lookPage63.append(board63);
const appInstall63=el63('section',undefined,'studioSection installApp63');const appImg63=el63('img');appImg63.src='./icon192.png';appImg63.alt='DartVibesNL app-icoon';appInstall63.append(appImg63,el63('h3','DartVibesNL installeren'),el63('p','Installeer als webapp op telefoon of pc. Geen appstore nodig. Dezelfde lokale gegevens blijven beschikbaar in dezelfde browser.','muted'),$('install30'),$('installStatus30'),el63('p','iPhone/iPad: open in Safari, tik op Deel en Zet op beginscherm.','muted'));appPage63.prepend(appInstall63);$('install30').textContent='App installeren / toevoegen aan beginscherm';$('install30').classList.add('primary');const tools63=el63('section',undefined,'studioSection');tools63.append(el63('h3','Archief & technische tools'),grid63([gameTile63('Archief & specialistische tools','Oudere analyses, botduels en technische controle','▤',()=>hub60.open('hub'),'learn'),gameTile63('Handmatig trefferslogboek','Bekijk ingevoerde vakken','◎',()=>openLibrary('heat'),'learn'),gameTile63('Oude toolcatalogus','Compatibiliteitsroutes','◇',()=>navigate('lab'),'learn')]));const dataEntry151=el63('section',undefined,'studioSection');dataEntry151.id='dataEntry151';dataEntry151.append(el63('h3','Gegevens & back-up'),el63('p','Je scores en instellingen blijven in deze browser.'),button30('Back-ups en feedback openen',()=>openLibrary('data'),'primary'));appPage63.append(dataEntry151,tools63);
for(const child of [...profileRoot63.children])if(!profilePages63.includes(child)&&child!==profileNav63&&!child.classList.contains('sectionhead'))appPage63.append(child);
function renderProfile63(){renderProfiles63();introToggle63.checked=settings30.intro63!==false;checkoutToggle63.checked=settings30.checkout63!==false;applyBoard63();profileShow63(profileTab63);}
const oldLoad63=load30;load30=function(){oldLoad63();applyBoard63();renderProfile63();coach22.favorites=coach22.favorites.filter(x=>x!=='perfect60');coach22.playlist=coach22.playlist.filter(x=>x!=='perfect60');if(prefs.favorite==='perfect60')prefs.favorite='121';};
$('quickFavorite').onclick=()=>navigate('play52');
for(const id of ['hubNav60','wrappedNav60','pdcNav60','labNav'])$(id).classList.add('hiddenNav63');
window.addEventListener('appinstalled',()=>{$('installStatus30').textContent='DartVibesNL is geïnstalleerd.';});

/* 6.4 mobile scoreboard and install entry. */
function previewRest64(rest,score,rule='double'){
 if(!Number.isInteger(score)||score<0||score>180)return {rest:'—',label:'Ongeldige score'};
 const next=rest-score;if(next<0||(rule!=='straight'&&next===1))return {rest,label:'BUST · REST BLIJFT'};
 return {rest:next,label:next===0?'CHECKOUT · BEVESTIG FINISH':'OVER NA DEZE BEURT'};
}
const legacyRest64=el63('div',undefined,'mobileRest64'),matchRest64=el63('div',undefined,'mobileRest64');
legacyRest64.setAttribute('aria-live','polite');matchRest64.setAttribute('aria-live','polite');
$('turnForm').before(legacyRest64);$('uNumeric').prepend(matchRest64);
function restTile64(root,label,value,extra=''){root.replaceChildren(el63('small',label),el63('strong',String(value)),el63('span',extra));}
function legacyPreview64(press=false){
 if(!state)return;const p=mode==='pvp'?state.pvp?.players[state.pvp.active]:null,rest=p?.rest??state.rest;
 if(mode==='score'){const raw=Number($('score').value)||0;restTile64(legacyRest64,press?'TOTAAL NA BEURT':'BEURTEN OVER',press?rest+raw:Math.max(0,(opts95?.turns||10)-state.turns));return;}
 const score=Number($('score').value)||0,preview=previewRest64(rest,score);
 restTile64(legacyRest64,press?preview.label:'RESTEREND',press?preview.rest:rest,isCheckout()?Math.max(0,dartLimit()-state.darts)+' darts over':'');
}
function matchPreview64(press=false){const game=coach22.match,p=game?.players[game.active];if(!p)return;const raw=Number($('uTotal').value)||0;let preview=previewRest64(p.rest,raw,game.ruleOut);if(game.ruleIn==='double'&&!p.opened&&!uCheck('uDoubleOpen')&&raw>0)preview={rest:p.rest,label:'OPENINGSDUBBEL NODIG'};restTile64(matchRest64,press?preview.label:'RESTEREND',press?preview.rest:p.rest,p.name);}
function hold64(button,update){if(!button)return;button.style.touchAction='none';button.addEventListener('contextmenu',ev=>ev.preventDefault());let held=false,timer=0,converted=false;const reset=()=>{clearTimeout(timer);if(!held)return;held=false;update(false);button.classList.remove('held64');};button.addEventListener('pointerdown',event=>{if(button.disabled)return;converted=false;held=true;try{button.setPointerCapture(event.pointerId);}catch{}button.classList.add('held64');update(true);if(event.pointerType==='touch')timer=setTimeout(()=>{const unified=button===$('uSubmitTotal'),g=coach22.match,p=g?.players[g.active],field=$(unified?'uTotal':'score'),rest=unified?p?.rest:mode==='pvp'?state?.pvp?.players[state.pvp.active]?.rest:state?.rest;if((unified&&g?.kind!=='x01')||(!unified&&mode==='score'))return;const raw=field.value.trim(),target=Number(raw),score=rest-target;converted=true;if(!raw||!Number.isInteger(target)||target<0||target>rest||!valid70.has(score)){(unified?$('uMessage'):$('message')).textContent='Ongeldige resterende score!';return;}field.value=String(score);field.dispatchEvent(new Event('input',{bubbles:true}));navigator.vibrate?.(35);button.click();},550);});let synthetic=false;const nativeClick=button.click.bind(button);button.click=()=>{synthetic=true;try{nativeClick();}finally{synthetic=false;}};button.addEventListener('click',e=>{if(converted&&!synthetic){e.preventDefault();e.stopImmediatePropagation();converted=false;}},true);for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,reset);document.addEventListener('pointerup',reset,true);window.addEventListener('blur',reset);button.addEventListener('keydown',e=>{if(e.key===' '&&!e.repeat&&!button.disabled){held=true;update(true);}});button.addEventListener('keyup',reset);}
for(const b of new Set(submitButtons63))hold64(b,legacyPreview64);hold64($('uSubmitTotal'),matchPreview64);
const rt64=renderTraining62;renderTraining62=function(){rt64();legacyPreview64();if(mode==='121'&&state.challenge62?.last){const v=state.challenge62.last;last62.title=Number.isFinite(v.rest)?'Resterend na vorige beurt: '+v.rest:'';last62.onpointerdown=()=>{if(Number.isFinite(v.rest)){last62.replaceChildren(el63('small','OVER NA VORIGE BEURT'),el63('strong',String(v.rest)));}};const reset=()=>{if(mode==='121')rt64();};last62.onpointerup=reset;last62.onpointercancel=reset;}};
const rm64=renderU;renderU=function(){rm64();const game=coach22.match;if(!game||$('uGame').hidden)return;matchRest64.hidden=game.kind!=='x01'||game.input!=='number'||game.legDone;if(!matchRest64.hidden)matchPreview64();};
const installHelp64=()=>{const d=dialog63('DartVibesNL installeren','Kies de stappen voor jouw apparaat.');d.append(el63('p','Android (Chrome): open ⋮ → App installeren of Toevoegen aan startscherm.'),el63('p','iPhone (Safari): Deel → Zet op beginscherm.'),el63('p','Computer (Chrome/Edge): gebruik het installatie-icoon in de adresbalk of het browsermenu.'),el63('p','Zie je geen optie? Open de website rechtstreeks in Chrome, Edge of Safari, niet in een ingebouwde browser.'),button30('Sluiten',()=>d.close(),'primary'));d.showModal();};
$('install30').onclick=async()=>{if(!installPrompt30){installHelp64();return;}try{await installPrompt30.prompt();await installPrompt30.userChoice;}catch{}installPrompt30=null;updateInstall30();};
const installShortcut64=button30('↓ App installeren',()=>{profileShow63(3);appInstall63.scrollIntoView({block:'start'});},'installShortcut64');profileNav63.after(installShortcut64);
const leftHand=el63('input');leftHand.type='checkbox';leftHand.checked=!!settings30.leftHand;
document.body.classList.toggle('leftHand',leftHand.checked);
leftHand.onchange=()=>{settings30.leftHand=leftHand.checked;document.body.classList.toggle('leftHand',leftHand.checked);save30();};
lookPage63.append(label30('Linkshandige score-invoer',leftHand));
for(const [key,name] of [['largeScore8','Grote cijfers op het scorebord'],['eco8','Rustige weergave · minder animaties']]){
 const choice=el63('input');choice.type='checkbox';choice.checked=!!settings30[key];
 document.body.classList.toggle(key,choice.checked);
 choice.onchange=()=>{settings30[key]=choice.checked;document.body.classList.toggle(key,choice.checked);save30();};
 lookPage63.append(label30(name,choice));
}
const vibration64=el63('input');vibration64.type='checkbox';vibration64.checked=!!settings30.vibration64;vibration64.onchange=()=>{settings30.vibration64=vibration64.checked;save30();};lookPage63.append(label30('Tikfeedback bij knoppen en scores',vibration64));for(const b of [...submitButtons63,$('uSubmitTotal'),$('drillSubmit')])b?.addEventListener('click',()=>{if(settings30.vibration64&&navigator.vibrate){const value=b===$('uSubmitTotal')?$('uTotal').value:$('score').value;navigator.vibrate(value&&!valid70.has(Number(value))?[25,50,25]:12);}});
const load64=load30;load30=function(){load64();vibration64.checked=!!settings30.vibration64;};


function drillPreview64(n=Number($('drillInput').value)){
 if(!drill||!Number.isInteger(n)||n<0||n>Number($('drillInput').max))return {label:'HUIDIG DOEL',value:drill?.target??'—'};
 const d=drill;
 if(d.kind==='bob'){const v=d.target===21?50:2*d.target;return {label:'SCORE NA DEZE BEURT',value:d.score+(n?n*v:-v)};}
 if(d.kind==='99')return {label:'TOTAAL NA DEZE BEURT',value:d.score+n};
 if(d.kind==='clock')return {label:'VOLGEND DOEL',value:d.target+n>20?'Klaar':d.target+n};
 if(d.kind==='fish')return {label:'FINISHES TE GAAN',value:Math.max(0,5-d.score-n)};
 if(d.kind==='custom')return {label:'POGINGEN NA DEZE BEURT',value:Math.max(0,d.limit-d.turns-1)};
 if(d.kind==='daily'||d.kind==='pressure')return {label:'POGINGEN NA DEZE BEURT',value:Math.max(0,(d.kind==='daily'?5:10)-d.turns-1)};
 if(d.kind==='ladder'){let target=d.target;if(n){do{target++;}while(target<=170&&!checkoutRoute(target,3));}return {label:'VOLGEND DOEL',value:target>170?'Klaar':target};}
 return {label:'SCORE NA DEZE BEURT',value:d.score+n};
}
const drillRest64=el63('div',undefined,'mobileRest64');$('drillSubmit').before(drillRest64);
function refreshDrill64(press=false,n){drillRest64.hidden=!drill;if(!drill)return;const q=press?drillPreview64(n):{label:'HUIDIG DOEL',value:drill.kind==='bob'?(drill.target===21?'Bull':'D'+drill.target):drill.kind==='99'?'20':drill.target};restTile64(drillRest64,q.label,q.value);}
hold64($('drillSubmit'),refreshDrill64);
const drillPad64=renderDrillPad25;renderDrillPad25=function(){drillPad64();refreshDrill64();};
let dynamicHold64=null;
$('drillPad25').addEventListener('pointerdown',ev=>{const b=ev.target.closest('button');if(!b||!drill||drill.kind==='99')return;const n=drill.kind==='bob'?Number(b.textContent):/^(Geraakt|Hit)$/.test(b.textContent)?1:0;dynamicHold64=()=>refreshDrill64();refreshDrill64(true,n);});
document.addEventListener('pointerup',()=>{dynamicHold64?.();dynamicHold64=null;},true);document.addEventListener('pointercancel',()=>{dynamicHold64?.();dynamicHold64=null;},true);
hold64($('boardSubmit'),press=>{if(!press){legacyPreview64();return;}const player=mode==='pvp'?state.pvp?.players[state.pvp.active]:null,rest=player?.rest??state.rest,total=pendingBoardHits.reduce((sum,h)=>sum+hitValue(h),0);let q=mode==='score'?{rest:rest+total,label:'TOTAAL NA BEURT'}:previewRest64(rest,total);if(mode!=='score'&&q.rest===0&&!isDoubleHit(pendingBoardHits.at(-1)))q={rest,label:'BUST · REST BLIJFT'};restTile64(legacyRest64,q.label,q.rest);});
const battleRest64=el63('div',undefined,'mobileRest64');$('battleSubmit30').before(battleRest64);
function refreshBattle64(press=false,finish=true){battleRest64.hidden=!battle30||battle30.done;if(battleRest64.hidden)return;const n=Number($('battleInput30').value)||0,q=press?previewRest64(battle30.target,n):{label:'CHECKOUTDOEL',rest:battle30.target};restTile64(battleRest64,press&&!finish?'REST NA POGING':q.label,q.rest);}
hold64($('battleSubmit30'),press=>refreshBattle64(press,true));hold64($('battleMiss30'),press=>refreshBattle64(press,false));const rb64=renderBattle30;renderBattle30=function(){rb64();refreshBattle64();};
function lastVisit64(root,visits){if(!root)return;root.replaceChildren();for(const v of (visits||[]).slice(-3).reverse()){if(!Number.isFinite(v.rest))continue;const b=button30(String(v.entered??v.score),()=>{},'visitHold64');b.title='Houd vast: rest '+v.rest;b.setAttribute('aria-label','Beurt '+(v.entered??v.score)+'; houd vast voor resterende score');const show=()=>{b.textContent='→ '+v.rest;},reset=()=>{b.textContent=String(v.entered??v.score);};b.addEventListener('pointerdown',show);b.addEventListener('pointerup',reset);b.addEventListener('pointerleave',reset);b.addEventListener('pointercancel',reset);b.onkeydown=ev=>{if(ev.key===' ')show();};b.onkeyup=reset;root.append(b);}root.hidden=!root.children.length;}
const legacyVisits64=el63('div',undefined,'visits64'),matchVisits64=el63('div',undefined,'visits64');legacyRest64.after(legacyVisits64);matchRest64.after(matchVisits64);
const trainRender64=renderTraining62;renderTraining62=function(){trainRender64();legacyVisits64.hidden=true;if(!state||mode==='121'||mode==='score'||mode==='pvp')return;lastVisit64(legacyVisits64,state.visits);};
const finalRender64=renderU;renderU=function(){finalRender64();const g=coach22.match;matchVisits64.hidden=true;if(!g||$('uGame').hidden||g.kind!=='x01'||g.legDone)return;lastVisit64(matchVisits64,g.players[g.active].visits);};
const focusLegacy64=button30('Focus',()=>{$('gamePanel').classList.toggle('focusLegacy64');focusLegacy64.textContent=$('gamePanel').classList.contains('focusLegacy64')?'Normaal':'Focus';},'subtleButton');$('fullscreenBtn').after(focusLegacy64);
const swipe64=el63('input');swipe64.type='checkbox';swipe64.checked=!!settings30.swipeUndo64;swipe64.onchange=()=>{settings30.swipeUndo64=swipe64.checked;save30();};playPage63.prepend(label30('Swipe naar links op het invoerveld om laatste beurt ongedaan te maken',swipe64));
function swipeUndo64(node,undo){let start=null,cancelClick=false;node.addEventListener('pointerdown',ev=>{if(!settings30.swipeUndo64||ev.pointerType!=='touch')return;start={x:ev.clientX,y:ev.clientY};});node.addEventListener('pointerup',ev=>{if(!start)return;const dx=ev.clientX-start.x,dy=ev.clientY-start.y;start=null;if(dx< -85&&Math.abs(dy)<35&&!undo.disabled){cancelClick=true;undo.click();}});node.addEventListener('pointercancel',()=>start=null);node.addEventListener('click',ev=>{if(cancelClick){cancelClick=false;ev.preventDefault();ev.stopImmediatePropagation();}},true);}
swipeUndo64(legacyRest64,$('undo'));swipeUndo64(matchRest64,$('uUndo'));
const accent64=el63('select');for(const [id,title] of [['default','DartVibes Gold'],['blue','Arena blauw'],['purple','Paars'],['gold','Goud']])accent64.add(new Option(title,id));function applyAccent64(){const id=['blue','purple','gold'].includes(settings30.accent64)?settings30.accent64:'default';accent64.value=id;document.documentElement.dataset.accent64=id;}accent64.onchange=()=>{settings30.accent64=accent64.value;applyAccent64();save30();};lookPage63.prepend(label30('Accentkleur',accent64));const oldLoadAccent64=load30;load30=function(){oldLoadAccent64();swipe64.checked=!!settings30.swipeUndo64;applyAccent64();};applyAccent64();


/* Mobile home, direct voice entry and camera-assisted manual calibration. */
const mobileHome70=el63('div',undefined,'mobileHome70');for(const [title,sub,icon,fn] of [['Snel potje','Tegen Dartbot','501',()=>openLibrary('501')],['Trainen','Checkouts · dubbels','D20',()=>navigate('practice52')],['Carrière','Jouw seizoen','🏆',()=>career50.open()],['Statistieken','Jouw progressie','▤',()=>navigate('stats')],['Instellingen','Profiel · app','⚙',()=>navigate('profile')]]){const b=button30('',fn,'homeTile70');b.append(el63('span',icon),el63('strong',title),el63('small',sub));mobileHome70.append(b);}$('homeLinks52').after(mobileHome70);
const profileLogo70=el63('img');profileLogo70.className='profileLogo70';profileLogo70.src='./icon192.png';profileLogo70.alt='DartVibe';profileCard63.querySelector('.profileIcon')?.replaceWith(profileLogo70);
const avatarOld70=avatarRefresh40;avatarRefresh40=function(){avatarOld70();profileLogo70.src=settings30.avatar40||'./icon192.png';hub60.updateProfile();};
let speech70=null,wanted70=false,voiceStatus70=null,voiceTimer70=null,lastSpeech70=0;
const lang70=el63('select');lang70.add(new Option('Nederlands','nl-NL'));lang70.add(new Option('English','en-GB'));lang70.value=settings30.voiceLang70||'nl-NL';lang70.onchange=()=>{settings30.voiceLang70=lang70.value;save30();stopVoice70();};playPage63.prepend(label30('Spraakinvoer taal',lang70));
function active70(){if(document.querySelector("dialog[open]"))return null;if(!$('gamePanel').hidden&&!$('training').hidden&&state&&!state.done)return 'legacy';const g=coach22.match;if(!$('lab').hidden&&!$('unifiedPanel').hidden&&!$('uGame').hidden&&g&&g.kind==='x01'&&g.input==='number'&&!g.done&&!g.legDone&&!g.paused&&!g.players[g.active].bot)return 'match';return null;}
function report70(s,error=false){if(!voiceStatus70)return;voiceStatus70.hidden=false;voiceStatus70.textContent=s;voiceStatus70.classList.toggle('error70',error);}
function enter70(n,used10){const type=active70();if(!type)return false;if(!valid70.has(n)){report70('Ongeldige score!',true);return false;}if(type==='legacy'){const rest=mode==='pvp'?state.pvp.players[state.pvp.active].rest:state.rest;const finish=mode!=='score'&&n===rest;const darts=finish?(used10||minFinish70(n)):3;if(!darts){report70('Ongeldige score!',true);return false;}$('score').value=String(n);$('used').value=String(darts);$('double').checked=finish;$('doubleAttempts').value=finish?'1':'0';legacyConfirming23=true;try{submit({preventDefault(){}});}finally{legacyConfirming23=false;}return true;}const g=coach22.match,p=g.players[g.active],finish=n===p.rest,darts=finish?(used10||minFinish70(n,g.ruleOut)):3;if(!darts){report70('Ongeldige score!',true);return false;}const opening=p.opened||g.ruleIn==='straight'||uCheck('uDoubleOpen');const error=applyTotal23(n,darts,finish?1:0,opening);if(error){report70('Ongeldige score! '+error,true);return false;}return true;}
let idle83;
function suspend83(){
  clearTimeout(idle83);clearTimeout(voiceTimer70);
  const old=speech70;speech70=null;
  try{old?.abort();}catch{}
}
function stopVoice70(){
  wanted70=false;suspend83();
  for(const b of [voiceLegacy70,$('voiceScore29')])b.textContent='🎙 Handsfree';
}
function listen70(){
  if(!wanted70||document.hidden||speech70)return;
  clearTimeout(voiceTimer70);
  if($('gamePanel').hidden&&$('uGame').hidden){stopVoice70();return;}
  if((!active70()&&!(coach22.match?.legDone&&!coach22.match.done&&!$('uGame').hidden))||pendingFlight91(coach22.match)||window.speechSynthesis?.speaking){voiceTimer70=setTimeout(listen70,500);return;}
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Speech){report70('Spraakinvoer niet beschikbaar in deze browser.',true);stopVoice70();return;}
  const r=speech70=new Speech();
  r.lang=lang70.value;r.continuous=true;r.interimResults=true;r.maxAlternatives=3;
  function restart(delay=350){
    if(speech70!==r)return;
    suspend83();
    if(wanted70)voiceTimer70=setTimeout(listen70,delay);
  }
  function arm(){clearTimeout(idle83);idle83=setTimeout(restart,45000);}
  r.onresult=ev=>{
    if(speech70!==r||!wanted70||pendingFlight91(coach22.match)||window.speechSynthesis?.speaking||Date.now()-lastSpeech70<600)return;
    const result=ev.results[ev.resultIndex];if(!result)return;
    if(!result.isFinal){report70('🎙 '+result[0].transcript.slice(0,55));arm();return;}
    arm();
    const raw=result[0].transcript.trim().toLowerCase().replace(/[.!?]+$/,'').trim();
    if(/^(volgende leg|next leg)$/.test(raw)&&!$('lab').hidden&&!$('uGame').hidden&&coach22.match?.legDone&&!coach22.match.done&&!document.querySelector('dialog[open]')){
      lastSpeech70=Date.now();$('uNext').click();return;
    }
    if(!active70())return;
    if(/^(undo|ongedaan|vorige beurt|correctie|correction)$/.test(raw)){(active70()==='legacy'?$('undo'):$('uUndo')).click();return;}
    const match=active70()==='match',g=coach22.match;
    const rest=match?g.players[g.active].rest:mode==='pvp'?state.pvp.players[state.pvp.active].rest:state.rest;
    if(/^(pauze|pause)$/.test(raw)&&match){$('uPause').click();return;}
    if(/^(hoeveel heb ik over|hoeveel over|herhaal|restscore|remaining|wat moet ik gooien|route|herhaal mijn score|repeat)$/.test(raw)){
      const last=match?g.players[g.active].visits.at(-1)?.score:state.visits?.at(-1)?.score;
      const answer=/herhaal mijn score/.test(raw)?String(last??'—'):/gooien|route/.test(raw)?checkoutRoute(rest,3)?.join(' · ')||String(rest):String(rest);
      report70(answer+' · 🎙 Luistert…');if(callerEnabled)announce([answer]);return;
    }
    const leave=raw.match(/^(?:ik heb |nog )?(.+) (?:over|left)$/);
    if(leave&&(match||mode!=='score')){
      const left=parse70(leave[1]),score=rest-left;
      if(!Number.isInteger(left)||left<2||!valid70.has(score)){report70('Controleer de restscore.',true);return;}
      lastSpeech70=Date.now();if(enter70(score))report70(left+' over · 🎙 Luistert…');return;
    }
    const count=raw.match(/^(?:game ?shot|uit|finish) in (een|één|twee|drie|one|two|three|1|2|3)(?: darts| pijlen)?$/);
    if(count){
      const used=Number(count[1])||({een:1,'één':1,twee:2,drie:3,one:1,two:2,three:3})[count[1]];
      if(!possibleVisit23(rest,used,'straight',match?g.ruleOut:'double',true)||!match&&(mode==='score'||isCheckout()&&state.darts+used>dartLimit())){report70('Onmogelijke finish.',true);return;}
      lastSpeech70=Date.now();enter70(rest,used);return;
    }
    const finish=/^(game ?shot|game schot|finish|uit|checkout|check out)$/.test(raw);
    const bust=/^(bust|busted|kapot)$/.test(raw);
    const n=finish?(match||mode!=='score'?rest:null):bust?0:parse70(raw);
    if(n===null||!valid70.has(n)){report70('Ongeldige score!',true);return;}
    lastSpeech70=Date.now();
    if(bust&&match){submitTotal23(true);report70('Bust · 🎙 Luistert…');}
    else if(enter70(n))report70(n+' verwerkt · 🎙 Luistert…');
  };
  r.onerror=ev=>{
    if(speech70!==r)return;
    if(['not-allowed','service-not-allowed','audio-capture'].includes(ev.error)){
      report70('Microfoon niet beschikbaar of toestemming geweigerd.',true);stopVoice70();
    }else restart(ev.error==='network'?3000:600);
  };
  r.onend=()=>restart();
  try{r.start();arm();}catch{restart(1500);}
}
function toggleVoice70(status){if(wanted70){stopVoice70();report70('Microfoon uit');return;}voiceStatus70=status;if(!active70()){report70('Start eerst een scorewedstrijd.',true);return;}wanted70=true;voiceStatus70.hidden=false;report70('🎙 Luistert…');for(const b of [voiceLegacy70,$('voiceScore29')])b.textContent='■ Stop microfoon';listen70();}
const voiceLegacyStatus70=el63('p',undefined,'voiceStatus70'),voiceLegacy70=button30('🎙 Handsfree',()=>toggleVoice70(voiceLegacyStatus70));voiceLegacy70.id='voiceTraining';voiceLegacyStatus70.setAttribute('role','status');legacyRest64.before(voiceLegacy70,voiceLegacyStatus70);$('voiceScore29').onclick=()=>toggleVoice70($('voiceStatus29'));$('voiceScore29').textContent='🎙 Handsfree';document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend83();else if(wanted70)listen70();});
const autoTheme70=el63('input');autoTheme70.type='checkbox';autoTheme70.checked=!!settings30.autoTheme70;const mq70=matchMedia('(prefers-color-scheme: light)');function theme70(){if(autoTheme70.checked)document.documentElement.classList.toggle('light',mq70.matches);}autoTheme70.onchange=()=>{settings30.autoTheme70=autoTheme70.checked;save30();theme70();};mq70.addEventListener?.('change',theme70);lookPage63.append(label30('Automatisch licht/donker',autoTheme70));
const left70=el63('input');left70.type='checkbox';left70.checked=!!settings30.left70;left70.onchange=()=>{settings30.left70=left70.checked;document.documentElement.classList.toggle('left70',left70.checked);save30();};playPage63.prepend(label30('Linkshandige indeling',left70));
const old70=load30;load30=function(){old70();lang70.value=settings30.voiceLang70||'nl-NL';autoTheme70.checked=!!settings30.autoTheme70;left70.checked=!!settings30.left70;document.documentElement.classList.toggle('left70',left70.checked);theme70();};
const updates70=el63('section',undefined,'studioSection');updates70.append(button30('Probleem melden',()=>{const d=dialog63('Probleem melden','Beschrijf de fout. Kopieer het verslag en deel het zelf.');const a=el63('textarea');a.placeholder='Wat ging er mis?';d.append(a,button30('Kopieer verslag',async()=>{try{await navigator.clipboard.writeText('DartVibesNL 12.2 | '+navigator.userAgent+' | '+a.value); }catch{a.value='DartVibesNL 12.2 | '+a.value;}},'primary'),button30('Sluiten',()=>d.close()));d.showModal();}));appPage63.prepend(updates70);

const homeExtras=document.createElement('details');
homeExtras.className='homeMore';
homeExtras.append(el63('summary','Statistieken en instellingen'));
for(const tile of [...mobileHome70.children].slice(4))homeExtras.append(tile);
mobileHome70.append(homeExtras);
const homeQuick=button30('⚙ Profiel en instellingen',()=>navigate('profile'),'primary homeQuick');
$('homePanel').querySelector('.homeHeader60').after(homeQuick);
const visitFinish=el63('details'),visitPicker=el63('select'),visitRoute=el63('output');
visitFinish.append(el63('summary','Dubbel voor deze beurt'),label30('Voorkeur',visitPicker),visitRoute);
visitPicker.add(new Option('Maakt me niet uit',''));
for(const target of finishing)visitPicker.add(new Option(target.name,target.name));
let finishVisitKey='';
function refreshVisitFinish(){
 const g=coach22.match,p=g?.players[g.active];
 visitFinish.hidden=!g||g.kind!=='x01'||g.input!=='number'||g.ruleOut!=='double'||g.done||g.legDone||g.paused||p.bot||!checkoutRoute(p.rest,3);
 if(visitFinish.hidden)return;
 const key=[g.id,g.legNo,g.active,p.turnNo].join('/');
 if(key!==finishVisitKey){finishVisitKey=key;visitPicker.value='';visitFinish.open=false;}
 const end=finishing.find(t=>t.name===visitPicker.value);
 let route;
 if(end){
   const need=p.rest-end.value,single=targets.find(t=>t.value===need&&!t.name.startsWith('T'))||targets.find(t=>t.value===need);
   if(!need)route=[end.name];
   else if(single)route=[single.name,end.name];
   else for(const first of targets){const second=targets.find(t=>t.value===need-first.value);if(second){route=[first.name,second.name,end.name];break;}}
 }else route=checkoutRoute(p.rest,3);
 visitRoute.textContent=route?route.join(' → '):'Deze dubbel is buiten bereik in drie pijlen.';
}
visitPicker.onchange=refreshVisitFinish;
matchRest64.after(visitFinish);
const singleAdvice=button30('',()=>{
 const g=coach22.match,p=g.players[g.active],route=checkoutRoute(p.rest,3);
 const single=Number(route[0].slice(1)),remaining=p.rest-single;
 singleAdvice.textContent='Na S'+single+' · '+remaining+' over · '+checkoutRoute(remaining,2)?.join(' → ');
});
matchRest64.after(singleAdvice);
const retryCheckout=button30('',()=>{
 const target=Number(retryCheckout.dataset.target);
 openLibrary('custom');$('customTarget').value=String(target);
 $('customAttempts').value='3';$('drillStart').click();
});
$('uGame').append(retryCheckout);
function updateScorePreview(){
 const g=coach22.match;
 if(!g||g.kind!=='x01'||g.input!=='number'||$('uGame').hidden)return;
 const raw=$('uTotal').value.trim(),n=Number(raw),p=g.players[g.active],b=$('uSubmitTotal');
 $('uTotal').setAttribute('aria-invalid',String(!!raw&&!valid70.has(n)));
 b.textContent=tr23('Score invullen','Submit');
 if(!raw||g.legDone||g.paused||p.bot)return;
 const preview=previewRest64(p.rest,n,g.ruleOut);
 if(!valid70.has(n))b.textContent=tr23('Ongeldige score','Invalid score');
 else if(g.ruleIn==='double'&&!p.opened&&!uCheck('uDoubleOpen')&&n>0)b.textContent=tr23('Openingsdubbel nodig','Opening double needed');
 else if(preview.rest===0)b.textContent=tr23('Finish bevestigen','Confirm checkout');
 else if(preview.label.startsWith('BUST'))b.textContent=(n>p.rest?'Bust · te hoog':'Bust · 1 over')+' · blijft '+p.rest;
 else b.textContent=tr23('Score invullen · '+n+' · '+preview.rest+' over','Enter '+n+' · '+preview.rest+' left');
}
$('uNumeric').addEventListener('input',updateScorePreview);
$('uNumeric').addEventListener('click',updateScorePreview);
const liveTour=document.createElement('details');
$('unifiedExtras25').append(liveTour);
const beforeClubRender=renderU;
renderU=function(){
 beforeClubRender();refreshVisitFinish();
 $('uPause').setAttribute('aria-pressed',String(!!coach22.match?.paused));
 [...$('uScores').children].forEach((tile,i)=>{
  const color=settings30.colors?.[i];
  if(color)tile.style.setProperty('border-top-color',color,'important');
 });
 const g=coach22.match;
 liveTour.hidden=!g?.career50?.parallel?.length;
 if(!liveTour.hidden){
  const progress=g.done?1:Math.min(.95,((g.legNo||1)-1+Math.min(.9,g.players[0].darts/24))/Math.max(1,g.firstTo||1));
  liveTour.replaceChildren(el63('summary','Andere borden · simulatie'));
  for(const [i,row] of g.career50.parallel.entries()){
   const fraction=Math.min(1,progress*(1+i%4/8));
   liveTour.append(el63('p',row.first+' '+row.score.map(n=>Math.floor(n*fraction)).join('–')+' '+row.second));
  }
 }
 singleAdvice.hidden=retryCheckout.hidden=true;
 if(!g||$('uGame').hidden)return;
 const p=g.players[g.active];
 if(g.kind==='x01'&&g.ruleOut==='double'&&!g.legDone&&!g.paused&&!p.bot&&g.input==='number'&&settings30.checkout63!==false){
  const first=checkoutRoute(p.rest,3)?.[0];
  if(first?.startsWith('T')&&checkoutRoute(p.rest-Number(first.slice(1)),2)){
    singleAdvice.textContent='Ik raakte S'+first.slice(1);singleAdvice.hidden=false;
  }
 }
 if(g.done&&g.kind==='x01'&&g.ruleOut==='double'){
  const visits=matchLegs30(g).flatMap(l=>l.visits||l.players?.[0]?.visits||[]).concat(g.players[0].visits||[]);
  const missed=visits.filter(v=>v.rest>0&&checkoutRoute(v.restBefore,3)).at(-1);
  if(missed){retryCheckout.textContent='Train gemiste finish · '+missed.restBefore;retryCheckout.dataset.target=missed.restBefore;retryCheckout.hidden=false;}
 }
 updateScorePreview();
};
// Load camera recognition only when the existing camera disclosure is opened.
function matchCameraSession152(){const g=coach22.match;return g&&g.kind==='x01'&&g.input==='number'&&!g.done&&!$('uGame').hidden&&!$('unifiedPanel').hidden&&!$('lab').hidden?g.id:null;}
const matchCameraOptions152={
 input:$('uTotal'),
 sessionKey:matchCameraSession152,
 activeKey:()=>{const g=coach22.match;if(active70()!=='match'||!g||g.kind!=='x01'||g.active!==0||g.done||g.legDone||g.paused||pendingFlight91(g))return null;return cameraKey13(g);},
 onInvalidate:()=>{cameraPending13=null;},
 onCapture:({hits,bull,top,calibration,key})=>{const g=coach22.match;if(user||active70()!=='match'||g.active!==0||g.players[0].partner||g.scenario63||g.ruleIn!=='straight')throw Error('Alleen eigen individuele straight-in beurten.');const c=matchCapture(hits,bull,top,key,calibration);if(!c)throw Error('Bevestig alleen een volledige, betrouwbare camerabeurt.');cameraPending13=c;return 'Camerabeurt bevestigd. Boek exact deze score om de posities te bewaren.';},
 submit:()=>$('uSubmitTotal').click(),
 canBook:(n,count)=>count===3||n===coach22.match.players[coach22.match.active].rest,
 speak:n=>{if(callerEnabled)announce([scoreWords(n)]);}
};
const cameraShell152=el63('details',undefined,'autoScore camera133');
cameraShell152.append(el63('summary','AutoScore · Achtercamera'));
const cameraLoadStatus152=el63('p','Camera wordt geladen…');cameraLoadStatus152.setAttribute('role','status');cameraShell152.append(cameraLoadStatus152);
$('uTotal').closest('.voiceEntry29').after(cameraShell152);
let cameraPanel152=null,cameraLoading152=null;
function loadMatchCamera152(){
 if(cameraPanel152||cameraLoading152||!cameraShell152.open)return;
 const session=matchCameraSession152();if(!session){cameraShell152.open=false;return;}
 cameraLoadStatus152.textContent='Camera wordt geladen…';
 cameraLoading152=import('./autoscore.js?v=160a1').then(({installCamera})=>{
  if(matchCameraSession152()!==session||!cameraShell152.open)return;
  cameraPanel152=installCamera(matchCameraOptions152);cameraShell152.remove();cameraPanel152.open=true;
 }).catch(()=>{cameraLoadStatus152.textContent='Camera laden mislukt. Sluit dit deel en open opnieuw; handmatige scores blijven beschikbaar.';}).finally(()=>{cameraLoading152=null;});
}
cameraShell152.addEventListener('toggle',()=>{if(cameraShell152.open)loadMatchCamera152();});


// Match controls and local practice
$('uKeys').addEventListener('click',e=>{if(settings30.vibration64&&e.target.closest('button'))navigator.vibrate?.(10);});
const btn83=button30, text83=s=>el63('p',s);
function close83(d){d.append(btn83('Sluiten',()=>d.close()));d.showModal();}
function cold83(){
  const d=dialog63('Koude start','Drie pijlen per ronde. Kies je opdracht en de pauze tussen de rondes.');d.classList.add('practiceDialog141','coldPlay151');
  const task=el63('select'),pause=el63('select'),status=text83(''),actions=el63('div',undefined,'actions');
  for(const name of ['Gooi 60 of meer','Finish 64','Finish 40','Finish 32','Finish 100'])task.add(new Option(name));
  for(const n of [30,60,120,300])pause.add(new Option(n<60?'30 seconden':n/60+' minuten',n));
  pause.value='120';
  let wins=0,count=0,timer;
  const stats=text83(''),cold=readLocal(storageKey()+'-cold86',{});
  const setup=el63('div',undefined,'coldSetup151');setup.append(label30('Opdracht',task),label30('Pauze',pause));
  const review=el63('details');review.className='coldReview151';review.append(el63('summary','Resultaten per pauze'),stats);
  status.setAttribute('role','status');status.className='coldStatus151';
  function compare(){
    const rows=cold[task.value]||{};
    stats.textContent=Object.entries(rows).map(([time,r])=>time+' s pauze · '+r.wins+'/'+r.tries+' raak').join(' / ')||'Na de eerste pauze vergelijk je hier je resultaten.';
  }
  task.onchange=compare;compare();
  const round=()=>{
    clearInterval(timer);pause.disabled=task.disabled=true;setup.hidden=true;d.dataset.stage151='throw';
    status.textContent=task.value+' · '+wins+' van '+count+' gehaald';
    actions.replaceChildren(...['Gehaald','Gemist'].map((name,i)=>btn83(name,()=>{
      if(count){
        const row=(cold[task.value]??={})[pause.value]??={wins:0,tries:0};
        row.tries++;if(!i)row.wins++;
        writeLocal(storageKey()+'-cold86',cold);compare();
      }
      count++;if(!i)wins++;actions.replaceChildren();d.dataset.stage151='rest';
      const until=Date.now()+pause.value*1000;
      const tick=()=>{const left=Math.ceil((until-Date.now())/1000);if(left<=0)return round();status.textContent=wins+' van '+count+' gehaald · nog '+left+' s pauze';};
      timer=setInterval(tick,250);tick();
    })));
  };
  actions.append(btn83('Start training',round,'primary'));
  d.onclose=()=>clearInterval(timer);
  d.append(setup,status,actions,review);close83(d);
}
function map83(){
  const d=dialog63('Dubbelkaart','Groen = vaker raak. Grijs = geen pogingen. Tik op een dubbel om te trainen.');d.classList.add('practiceDialog141','mapDialog141');
  const data=readLocal(storageKey()+'-doubles83',{}),board=makeBoard(),info=text83(''),actions=el63('div',undefined,'actions');
  const keys=boardOrder.map(n=>'D'+n).concat('Bull');
  const totals=Object.fromEntries(keys.map(k=>[k,{hits:0,n:0,...data[k]}]));
  for(const k of keys){
    totals[k].hits+=ext.double[k]?.hits||0;totals[k].n+=ext.double[k]?.attempts||0;
  }
  for(const row of coach22.logs)for(const a of row.aims||[]){
    if(!keys.includes(a.target))continue;
    totals[a.target].n++;if(a.target===a.hit)totals[a.target].hits++;
  }
  const rate=k=>totals[k].hits/totals[k].n;
  const weakest=()=>keys.filter(k=>totals[k].n).sort((a,b)=>rate(a)-rate(b)).slice(0,3);
  const paint=()=>{
    for(const k of keys){
      const path=board.querySelector('[data-hit="'+k+'"]');
      path.style.fill=totals[k].n?'hsl('+Math.round(rate(k)*142)+' 78% 47%)':'#69737f';
      path.style.cursor='pointer';path.onclick=()=>train([k]);
    }
    const weak=weakest();info.textContent=weak.length?'Laagste percentages · '+weak.map(k=>k+' '+Math.round(rate(k)*100)+'%').join(' / '):'Start met een dubbel naar keuze.';
  };
  const pick=el63('select');keys.forEach(k=>pick.add(new Option(k)));
  const pressure=el63('input');pressure.type='checkbox';
  let timer;
  function train(list,i=0){
    clearInterval(timer);
    const k=list[i%list.length];pick.value=k;const until=Date.now()+10000;
    let locked=false;
    const record=n=>{
      if(locked)return;locked=true;clearInterval(timer);
      for(const src of [data,totals]){const r=src[k]??={hits:0,n:0};r.n+=3;r.hits+=n;}
      writeLocal(storageKey()+'-doubles83',data);paint();
      if(i+1<list.length)train(list,i+1);else home();
    };
    const title='Drie pijlen op '+k+' · hoeveel raak?';
    info.textContent=title;
    actions.replaceChildren(...[0,1,2,3].map(n=>btn83(String(n),()=>record(n))));
    if(pressure.checked){
      const soundAt=Date.now()+1000+Math.random()*6000;let played=false;
      timer=setInterval(()=>{
        const left=Math.ceil((until-Date.now())/1000);
        if(!played&&Date.now()>soundAt){played=true;arenaSound(false);}
        if(left<=0){clearInterval(timer);info.textContent='Tijd! Hoeveel pijlen raakten '+k+' binnen 10 seconden?';}
        else info.textContent=title+' · '+left+' s';
      },200);
    }
  }
  function home(){actions.replaceChildren(btn83('Train '+pick.value,()=>train([pick.value])),btn83('Train mijn laagste 3',()=>train([...new Set([...weakest(),...keys])].slice(0,3))));}
  pick.onchange=home;board.classList.add('map83');paint();home();
  d.onclose=()=>clearInterval(timer);
  d.append(board,info,label30('Doel',pick),label30('Wedstrijddruk · 10 s en publiek',pressure),actions);close83(d);
}
function rivals83(){
  const d=dialog63('Rivaliteit','Je onderlinge resultaten in opgeslagen X01-wedstrijden.');
  const rows=coach22.logs.filter(r=>r.kind==='x01'&&r.players?.length===2&&r.matchId);
  const pick=el63('select'),out=el63('section');
  for(const name of new Set(rows.filter(r=>r.matchEnd31).map(r=>r.opponent)))pick.add(new Option(name));
  function paint(){
    const games=rows.filter(r=>r.opponent===pick.value&&r.matchEnd31);
    if(!games.length){out.textContent='Speel eerst een volledige X01-wedstrijd.';return;}
    let stolen=0,behind=0,streak=0;
    for(const game of games){
      let gap=0;
      for(const leg of rows.filter(r=>r.matchId===game.matchId).reverse()){
        gap+=leg.win?-1:1;
        if(game.win)behind=Math.max(behind,gap);
        const opp=leg.players[1],left=opp.visits.at(-1)?.rest??opp.start;
        if(leg.win&&leg.ruleOut==='double'&&checkoutRoute(left,1))stolen++;
      }
    }
    for(const game of games){if(game.win!==games[0].win)break;streak++;}
    const wins=games.filter(r=>r.win).length;
    out.replaceChildren(text83(wins+' gewonnen · '+(games.length-wins)+' verloren'),text83(streak+' keer op rij '+(games[0].win?'gewonnen':'verloren')),text83('Grootste comeback · '+behind+' legs achter'),text83('Gestolen legs · '+stolen));
  }
  pick.onchange=paint;paint();if(pick.length)d.append(pick);d.append(out);close83(d);
}
function walk83(d,g){
  const button=btn83('Opkomst starten',()=>{
    const rows=coach22.logs.filter(r=>r.kind==='x01'),darts=rows.reduce((s,r)=>s+r.darts,0);
    const avg=darts?(3*rows.reduce((s,r)=>s+r.score,0)/darts).toFixed(2):'—';
    const stage=el63('section',undefined,'walk83'),clock=el63('b','10');
    stage.append(el63('small','DARTVIBESNL   /   LIVE'),el63('strong',nickname()||g.players[0].name),text83('Gemiddelde '+avg+'   ·   Hoogste finish '+(Math.max(0,...rows.map(r=>r.checkout||0))||'—')),clock,btn83('Overslaan',()=>d.close()));
    d.replaceChildren(stage);d.classList.add('walkScreen83');void playWalk40();
    const end=Date.now()+10000,t=setInterval(()=>{const n=Math.ceil((end-Date.now())/1000);if(n<=0)d.close();else clock.textContent=n;},200);
    d.addEventListener('close',()=>{clearInterval(t);stopWalk40();},{once:true});
  });
  d.append(button);
}
function menu83(d,g){
  d.append(button30($('uGame').classList.contains('focusOptions121')?'Focusmodus herstellen':'Meer wedstrijdopties',()=>{$('uGame').classList.toggle('focusOptions121');d.close();}));
  if(g.kind==='x01')d.append(button30('TV op dit apparaat',()=>tv87(d)),button30(stopTV90?'TV loskoppelen':'TV koppelen via QR',()=>share90(d)));
  if(g.kind!=='x01')return;
  const chart=el63('details');
  chart.append(el63('summary','Live grafiek · gemiddelde per leg'),graph30(matchRows30(g),settings30.colors));
  d.append(chart);
  const c=el63('input');c.type='checkbox';c.checked=!!settings30.chalk83;
  c.onchange=()=>{settings30.chalk83=c.checked;save30();};
  d.append(label30('Krijtbord',c),btn83('Rivaliteit',rivals83),btn83('Scorekaart downloaden · 9:16',()=>story83(g)));
}
function story83(g){
  const canvas=el63('canvas');canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,1080,1920);
  bg.addColorStop(0,'#132f30');bg.addColorStop(1,'#060e19');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
  const line=(s,y,size,color='#fff')=>{ctx.font='bold '+size+'px system-ui';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(s,540,y,960);};
  const mint='#7affba';
  line('DARTVIBESNL',220,70,mint);line(g.done?'EINDSTAND':'TUSSENSTAND',370,40);
  line(g.players.map(p=>g.firstSets>1?p.sets:p.legWins).join(' – '),630,200);
  line(g.firstSets>1?'SETS':'LEGS',710,38,mint);
  const rows=matchRows30(g);
  g.players.forEach((p,i)=>{
    const stats=rows.map(r=>r.players?.[i]).filter(Boolean),darts=stats.reduce((s,r)=>s+r.darts,0),avg=darts?(3*stats.reduce((s,r)=>s+r.points,0)/darts).toFixed(2):'—';
    line(p.name,940+370*i,84,mint);
    line('AVG '+avg+'   /   Finish '+Math.max(0,...stats.map(r=>r.checkout||0))+'   /   180 × '+stats.reduce((s,r)=>s+(r.maxes||0),0),1050+370*i,44);
  });
  line('dartvibesnl.github.io',1720,44);
  const a=el63('a');a.href=canvas.toDataURL();a.download='DartVibesNL-Story.png';a.click();
}
async function shareGhost83(d,id){
  const g=v2.ghosts.find(r=>r.id===id);if(!g)return;
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('ghost',g.visits.map(v=>v.score+'-'+v.n).join('.'));
  const box=el63('input');box.readOnly=true;box.value=url.href;box.setAttribute('aria-label','Uitdagingslink');
  d.append(box);box.select();
  try{await navigator.clipboard.writeText(box.value);d.append(text83('Link gekopieerd.'));}catch{d.append(text83('Kopieer de geselecteerde link.'));}
}
function invite83(){
  const raw=new URLSearchParams(location.search).get('ghost');if(!raw)return;
  const invite=()=>{
    try{
      if(raw.length>1500)throw Error();
      let left=501,darts=0;
      const visits=raw.split('.').map(pair=>{
        if(!/^\d{1,3}-[123]$/.test(pair)||!left)throw Error();
        const [score,n]=pair.split('-').map(Number);
        left-=score;darts+=n;
        if(left<0||left===1||score>180||!possibleVisit23(score,n,'straight','double',!left))throw Error();
        return {score,n,double:!left};
      });
      if(left)throw Error();
      const d=dialog63('Ghost Challenge','501 in '+darts+' pijlen · '+(1503/darts).toFixed(2)+' gemiddeld');
      d.append(btn83('Speel tegen deze leg',()=>{d.close();beginSpecial('ghost',45,{visits,darts});},'primary'));close83(d);
    }catch{close83(dialog63('Ongeldige uitdaging','Vraag een nieuwe Ghost-link.'));}
  };
  if($('welcome23').open)$('welcome23').addEventListener('close',invite,{once:true});else invite();
}
const old83=renderU;
renderU=function(){
  old83();
  document.getElementById("last85")?.remove();
  const g=coach22.match,bar=$('quick29'),cards=$('uScores');
  if(!g||$('uGame').hidden)return;
  const p=g.players[g.active],chalk=g.kind==='x01'&&!!settings30.chalk83;
  cards.classList.toggle('chalk83',chalk);
  cards.querySelectorAll('.past83').forEach(n=>n.remove());
  if(chalk)[...cards.children].forEach((el,i)=>{
    const line=el63('div',undefined,'past83');
    for(const v of g.players[i]?.visits.slice(-3)||[])line.append(el63('s',String(v.restBefore)));
    el.append(line);
  });
  const ready=g.kind==='x01'&&g.input==='number'&&!p.bot&&!g.legDone&&!g.paused;
  const legal=ready&&p.rest<=180&&(p.opened||g.ruleIn==='straight')?[1,2,3].filter(n=>possibleVisit23(p.rest,n,'straight',g.ruleOut,true)):[];
  if(legal.length){
    const score=p.rest;
    bar.classList.add('finish83');
    bar.replaceChildren(...legal.map(n=>btn83('Uit in '+n,()=>{
      if(coach22.match!==g||g.players[g.active]!==p||p.rest!==score)return;
      const error=applyTotal23(score,n,g.ruleOut==='double'?1:0,true);
      if(error)$('uMessage').textContent=error;
    })),btn83('0 / Mis',()=>{$('uTotal').value='0';submitTotal23();}));
  }else if(bar.classList.contains('finish83')){bar.classList.remove('finish83');renderQuick29();}
  $('afterCoach90')?.remove();$('story83')?.remove();
  if(g.kind==='x01'&&(g.done||p.visits.at(-1)?.score===180)){
    const b=btn83('Deel scorekaart · 9:16',()=>story83(g));b.id='story83';
    if(g.done&&!matchBanner62.hidden)matchBanner62.append(b);else $('uGame').append(b);$('afterCoach90')?.remove();
    if(g.done&&!g.scenario63&&g.players[0].darts){const tip=button30('Persoonlijk trainingsadvies',coach90);tip.id='afterCoach90';b.after(tip);}if(g.done&&g.world87){$('wkNext87')?.remove();const next=button30('WK bekijken',world87);next.id='wkNext87';b.after(next);}
  }
};
let startX83;
$('uScores').addEventListener('touchstart',e=>{startX83=e.touches[0].clientX;},{passive:true});
$('uScores').addEventListener('touchend',e=>{
  if(settings30.chalk83&&coach22.match?.legDone&&!coach22.match.done&&startX83-e.changedTouches[0].clientX>100)$('uNext').click();
},{passive:true});
statsPages63[1]?.prepend(btn83('Rivaliteit',rivals83),btn83('Dubbelkaart',map83));

function context86(){return {dialog:dialog63,button:button30,element:el63,valid:valid70,possible:possibleVisit23,storage:storageKey()};}
function time86(f){
 const ranges={decathlon86:'20–40',x01:'10–25',clock22:'5–15',cricket22:'10–25',jdc:'5–10',tournament63:'30–90',cold83:'10–30',scoring63:'5–15'};
 return '± '+(ranges[f[0]]||'5–15')+' min';
}
function controls86(d,g){
 const group=el63('details');group.append(el63('summary','Invoer en weergave'));
 const lock=el63('input');lock.type='checkbox';lock.checked=!!g.lock51;
 lock.onchange=()=>{g.lock51=lock.checked;saveCoach22();tools51.refresh();};
 group.append(label30('Wedstrijd vergrendelen',lock));
 if(g.bot){
   const sound=el63('input');sound.type='checkbox';sound.checked=!!settings30.impact86;
   sound.onchange=()=>{settings30.impact86=sound.checked;save30();if(sound.checked)impactSound86(false);};
   group.append(label30('Inslaggeluid Dartbot',sound));
 }
 const method=el63('select');
 for(const opt of $('uInput').options)if(opt.value!=='number'||g.kind==='x01')method.add(new Option(opt.text,opt.value));
 method.value=g.input;method.disabled=!!g.players[g.active].turn.length;
 method.onchange=()=>{if(wanted70)stopVoice70();g.input=method.value;$('uInput').value=g.input;saveCoach22();};
 group.append(label30('Invoer',method));
 if(method.disabled)group.append(text83('Wissel invoer na de huidige beurt.'));
 if(g.kind==='cricket'){
   const help=el63('input');help.type='checkbox';help.checked=!!settings30.cricketHelp86;
   help.onchange=()=>{settings30.cricketHelp86=help.checked;save30();};
   group.append(label30('Aanbevolen vak markeren',help));
 }
 if(g.kind==='x01'){
   group.append(button30('Focusmodus wisselen',()=>{$('uGame').classList.toggle('focusOptions121');}),button30('Speel opkomstmuziek',()=>void playWalk40()));
   const camera=document.querySelector('#uNumeric .autoScore');
   if(camera){
     const toggle=el63('input');toggle.type='checkbox';toggle.checked=camera.open;
     toggle.onchange=()=>{const current=document.querySelector('#uNumeric .autoScore');if(current)current.open=toggle.checked;};
     group.append(label30('Camera-invoer tonen',toggle));
   }
   const show=el63('input');show.type='checkbox';show.checked=!!settings30.extra86;
   show.onchange=()=>{settings30.extra86=show.checked;save30();};
   group.append(label30('Extra finishadvies tijdens de beurt',show));
 }
 const info=$('unifiedExtras25');
 if(info){
   const anchor=document.createComment('wedstrijdinformatie');
   info.before(anchor);info.open=false;d.append(info);
   d.addEventListener('close',()=>{info.open=false;anchor.replaceWith(info);},{once:true});
 }
 d.append(group);
}
function extra86(g,p){
 const root=$('extraMarks');
 if(g.kind==='jdc'){
   const meter=el63('progress');meter.value=p.darts;meter.max=57;meter.setAttribute('aria-label','JDC · 57 pijlen');
   const parts=g.sections86||[];
   root.append(meter,text83(['Shanghai','Dubbels','Shanghai'].map((name,i)=>name+' '+(parts[i]!=null?parts[i]-(parts[i-1]||0):'—')).join(' · ')));
 }
 if(g.kind==='shanghai'&&!g.done){
   const needed=['S','D','T'].map(b=>b+(g.round+1)).filter(h=>!p.turn.includes(h));
   if(needed.length===1)$('extraTarget').textContent=p.name+' · '+needed[0]+' voor de winst!';
 }
 if(g.kind==='halfeit'&&!g.done&&!p.roundScore)root.append(text83('Bij drie missers · −'+Math.ceil(p.score/2)+' → '+Math.floor(p.score/2)));
 for(const node of extraSvg.querySelectorAll('[data-hit]'))node.style.removeProperty('fill');
 if(g.kind==='killer'){
   g.players.forEach((v,i)=>{
     const color=v.lives?'hsl('+Math.floor(i*360/g.players.length)+' 82% 65%)':'#777';
     for(const path of extraSvg.querySelectorAll('[data-hit]'))if(face(path.dataset.hit)===v.num)path.style.fill=color;
     const tile=$('extraScore').children[i];tile.style.borderTop='4px solid '+color;
     if(!v.lives)tile.style.opacity='.45';
   });
 }
 if(g.kind==='hundred'){
   const marks=extraSvg.querySelector('.boardMarks');marks.replaceChildren();
   for(const [i,hit] of (p.all86||[]).entries()){
     let seed=i+1;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     const {x,y}=landing(hit,'T20',45,boardOrder,rng);
     marks.append(svgNode('circle',{cx:x,cy:y,r:1.55,fill:'#b7ff53',stroke:'#0b1117','stroke-width':.45}));
   }
   root.append(text83('Alle worpen · posities binnen elk vak zijn geschat.'));
 }
 if(g.done)root.append(button30('Nog een keer',()=>$('extraStart').click()));
}
function persistDrill86(){
 const id=$('drillKind').value;
 writeLocal(storageKey()+'-drill86-'+id,drill?{drill,undo:drillUndo.slice(-40)}:null);
}
function recordDrill86(x){
 if(x.kind==='99'&&!x.short&&(!x.count95||x.count95==='score')&&(!lab.best99||x.score>lab.best99.score))lab.best99={score:x.score,inputs:x.inputs86};
}
function practiceStats86(){
 const box=$('history86');
 if(!box)return;
 const kind=$('drillKind').value;
 const rows=lab.drills.filter(r=>r.kind===kind);
 box.hidden=!rows.length;
 if(!rows.length)return;
 const values=rows.map(r=>parseInt(r.result,10)).filter(Number.isFinite);
 const best=kind==='fish'||kind==='clock'?Math.min(...values):Math.max(...values);
 box.replaceChildren(el63('summary','Laatste vijf resultaten'+(Number.isFinite(best)?' · record '+best:'')));
 for(const row of rows.slice(0,5))box.append(text83(row.date+' · '+row.result));
}
const history86=el63('details');history86.id='history86';$('drillStart').before(history86);

const drillView86=el63('div',undefined,'drillView86');$('drillProgress').after(drillView86);
const labBase86=renderLab;
renderLab=function(){
 labBase86();practiceStats86();drillView86.replaceChildren();
 if(!drill)return;
 const hits=drill.inputs86||[];
 if(drill.kind==='bob'){
   const board=makeBoard();board.classList.add('map83');
   hits.forEach((n,i)=>{const path=board.querySelector('[data-hit="'+(drill.reverse?(i===0?'Bull':'D'+(21-i)):i===20?'Bull':'D'+(i+1))+'"]');if(path)path.style.fill=n?'#8cff94':'#ff625e';});
   drillView86.append(board);
 }
 if(drill.kind==='99'&&!drill.short&&(!drill.count95||drill.count95==='score')&&hits.length&&lab.best99?.inputs){
   const n=hits.length-hits.length%3;
   if(n){const sum=v=>v.slice(0,n).reduce((a,b)=>a+b,0),diff=sum(hits)-sum(lab.best99.inputs);
    drillView86.append(text83('Na '+n*3+' pijlen · '+(diff>0?'+':'')+diff+' t.o.v. je record')); }
 }
};
function race86(session,target,win){
 const avg=Number($('raceLevel86').value),frames=[];
 let remaining=target,turnStart=target;
 for(let i=0;i<dartLimit()&&remaining>0;i++){
   if(i%3===0)turnStart=remaining;
   const aim=aim95(remaining,3-i%3),hit=throw95(aim,avg);
   const before=remaining,next=remaining-hitValue(hit);
   const bust=next<0||next===1||next===0&&!isDoubleHit(hit);
   remaining=bust?turnStart:next;
   frames.push({aim,hit,before,after:bust?'Bust':remaining,turn:Math.floor(i/3),count:i+1});
   if(bust)i+=2-i%3;
 }
 const yours=win?state.darts:Infinity,theirs=remaining?Infinity:frames.at(-1).count;
 session.points86??=[0,0];if(yours!==theirs)session.points86[Number(theirs<yours)]++;
 session.outcome86=target+' · Bot '+(remaining?'gemist':'uit in '+theirs)+' · '+(yours===theirs?'gelijk':yours<theirs?'jij wint':'bot wint');
 const last=frames.filter(f=>f.turn===frames.at(-1).turn);
 showFlight(last,'Dartbot · laatste beurt',avg,()=>mode==='121'&&state.challenge62===session);
}
const race86box=el63('input'),raceLevel86=el63('select');race86box.type='checkbox';race86box.id='race86';raceLevel86.id='raceLevel86';
for(const n of levels95)raceLevel86.add(new Option('Level '+(1+(n-20)/5)+' · '+n+' AVG',n));
raceLevel86.value='45';
const raceLine86=el63('div',undefined,'race86');raceLine86.append(label30('121 tegen Dartbot',race86box),raceLevel86);
const resultLine86=el63('p');resultLine86.setAttribute('role','status');
$('turnForm').before(raceLine86,resultLine86);
race86box.onchange=()=>{if(mode==='121'){state.challenge62.duel86=race86box.checked;render();}};
const baseTraining86=renderTraining62;
renderTraining62=function(){
 baseTraining86();raceLine86.hidden=mode!=='121';resultLine86.hidden=true;
 if(!state)return;
 if(mode==='121'){
   const x=state.challenge62||{};race86box.checked=!!x.duel86;raceLevel86.hidden=!x.duel86;
   if(x.duel86){resultLine86.hidden=false;resultLine86.textContent='Jij '+(x.points86||[0,0]).join(' – ')+' Dartbot · '+(x.outcome86||'Zelfde finish, minste pijlen wint');}
 }else if(mode==='170'){
   let best=0,n=0,streak=0;const rows=history.filter(r=>r.mode==='170');
   for(const r of rows){n=r.win?n+1:0;best=Math.max(n,best);}
   for(const r of rows){if(!r.win)break;streak++;}
   resultLine86.hidden=false;resultLine86.textContent='Op rij '+streak+' · record '+best;
   if(state.playerHits?.length)resultLine86.textContent+=' · Bull '+state.playerHits.filter(h=>h==='Bull').length+' · 25 '+state.playerHits.filter(h=>h==='25').length;
 }else if(ghostRun&&mode==='501'){
   const gap=state.bot-state.rest;
   resultLine86.hidden=false;resultLine86.textContent=gap===0?'Gelijk met Ghost':Math.abs(gap)+' punten '+(gap>0?'voor':'achter')+' op Ghost';
   for(const [name,left] of [['Jij',state.rest],['Ghost',state.bot]]){
    const bar=el63('progress');bar.max=501;bar.value=501-left;bar.setAttribute('aria-label',name);
    resultLine86.append(el63('br'),name+' ',bar);
   }
 }
};
const renderMatch86=renderU;
renderU=function(){
 renderMatch86();
 $('uGame').classList.toggle('extra86',!!settings30.extra86);
};
visitFinish.classList.add('advice86');singleAdvice.classList.add('advice86');

void initialize();if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw60.js').catch(()=>{});












// Match preferences reuse the profile controls so changes survive reloads.
function ensureSpeed87(ms){
 const select=$('botSpeedSetting');
 if(select&&ms>0&&![...select.options].some(o=>+o.value===+ms))select.add(new Option((ms*3/1000).toFixed(1)+' s',ms));
}
function drawer87(d,area,g,volume){
 area.open=true;
 d.querySelector('h2').textContent=tr23('Wedstrijdmenu','Match menu');
 d.querySelector('p')?.after(area);
 const close=button30('×',()=>d.close(),'close87');
 close.setAttribute('aria-label',tr23('Sluiten','Close'));d.prepend(close);
 d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close();};
 let start;
 d.addEventListener('touchstart',e=>start=e.target.closest('input,button,select')?null:e.touches[0],{passive:true});
 d.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(start&&t.clientX-start.clientX>85&&Math.abs(t.clientY-start.clientY)<45)d.close();},{passive:true});
 function range(label,min,max,value,unit,update){
  const r=el63('input'),out=el63('output');r.type='range';r.min=min;r.max=max;r.value=value;
  const refresh=()=>out.textContent=r.value+unit;
  r.oninput=()=>{refresh();update(+r.value);};refresh();
  const row=label30(label,r);row.className='slider87';row.prepend(out);area.append(row);
 }
 const caller=volume.parentElement;caller.remove();
 range('Mastercaller',0,100,callerVolume,'%',v=>{volume.value=v;volume.oninput();});
 range('Publiek',0,100,$('crowd23').value,'%',v=>{$('crowd23').value=v;$('crowd23').oninput();});
 if(g.bot){
  const anim=el63('input');anim.type='checkbox';anim.checked=!!quality23.speed;
  let seconds=Math.max(1,Math.round(quality23.speed*3/1000)||5);
  function speed(){const ms=anim.checked?Math.round(seconds*1000/3):0;ensureSpeed87(ms);$('botSpeedSetting').value=ms;$('botSpeedSetting').onchange();}
  anim.onchange=speed;area.append(label30('Pijlanimatie',anim));
  range('Dartbot per beurt',1,10,seconds,' s',v=>{seconds=v;anim.checked=true;speed();});
  range('Inslaggeluid',0,100,settings30.hitVolume87??65,'%',v=>{settings30.hitVolume87=v;save30();});
  const zoom=el63('input');zoom.type='checkbox';zoom.checked=!!settings30.zoom87;
  zoom.onchange=()=>{settings30.zoom87=zoom.checked;save30();};area.append(label30('Inzoomen per pijl',zoom));
 }
 for(const [title,src] of [['Stem',$('callerVoice27')],['Spreeksnelheid',$('callerRate27')],['Trillingen',vibration64],['Linkshandig',left70],['Scherm aanhouden',$('awake29')]]){
  const field=src.cloneNode(true);field.removeAttribute('id');field.checked=src.checked;field.value=src.value;
  field.onchange=()=>{src.checked=field.checked;src.value=field.value;src.dispatchEvent(new Event('change',{bubbles:true}));};
  area.append(label30(title,field));
 }
 area.append(el63('small',tr23('Automatisch opgeslagen · actief bij verder spelen','Saved automatically · active on resume')));
}
const resume87=el63('section',undefined,'resume87');
homeQuick.before(resume87);
function refresh87(){
 resume87.replaceChildren();
 document.querySelectorAll('.backup87').forEach(e=>e.remove());
 const count=readLocal(storageKey()+'-legs87',0),key=storageKey()+'-remind87';
 if(!user&&count>=readLocal(key,25)){const box=el63('div');box.append(el63('p',count+' legs gespeeld. Maak een back-up van je lokale gegevens.'),button30('Back-up downloaden',()=>{$('backupExport').click();}),button30('Later',()=>{writeLocal(key,count+25);refresh87();}));resume87.after(box);box.className='backup87';}

 const current=coach22.match;
 const games=[current,...(settings30.suspended||[]).filter(g=>g.id!==current?.id)].filter(g=>g&&!g.done);
 for(const g of games){
  const card=el63('article'),title=g.career50?.event||g.kind.toUpperCase();
  const age=Math.max(0,Math.floor((Date.now()-(g.saved87||g.started))/60000));
  const ago=age>=1440?Math.floor(age/1440)+' d geleden':age>=60?Math.floor(age/60)+' u geleden':age?age+' min geleden':'zojuist';
  card.append(el63('small',title+' · '+ago),el63('strong',g.players.map(p=>p.name+(g.kind==='x01'?' '+p.rest:'')).join('  –  ')),el63('span','Legs '+g.players.map(p=>p.legWins).join(' – ')+' · Sets '+g.players.map(p=>p.sets).join(' – ')));
  const row=el63('div',undefined,'actions');
  row.append(button30(tr23('Wedstrijd hervatten','Resume match'),()=>resumeMatch31(g),'primary'));
  if(!g.career50)row.append(button30('Verwijderen',()=>{
   if(!confirm('Deze wedstrijd verwijderen? Eerdere resultaten blijven bewaard.'))return;
   if(current===g){coach22.match=null;uUndo=[];saveCoach22();$('uGame').hidden=true;}
   settings30.suspended=(settings30.suspended||[]).filter(x=>x.id!==g.id);save30();refresh87();
  }));
  card.append(row);resume87.append(card);
 }
 const r=readLocal(storageKey()+'-resume21',null);
 if(r?.state&&!r.state.done&&modes[r.mode])resume87.append(button30('Training hervatten · '+r.mode,()=>{const saved=coach22.match;coach22.match=null;try{$('resumeGame').click();}finally{coach22.match=saved;}}));
 if(battle30&&!battle30.done)resume87.append(button30('Checkout Battle hervatten',openBattle30));
 if(resume87.children.length>1){
  const more=el63('details');more.append(el63('summary','Andere opgeslagen spellen ('+(resume87.children.length-1)+')'),...[...resume87.children].slice(1));resume87.append(more);
 }
}
const nav87=navigate;
navigate=function(page){nav87(page);if(page==='home')refresh87();};
const home87=homeStats;homeStats=function(){home87();refresh87();};
refresh87();
$('statsNav').lastChild.textContent='Stats';
const gear87=button30('⚙',()=>{
 const d=dialog63('Meer');
 for(const [title,id] of [['Carrière','careerNav52'],['Profiel en instellingen','profileNav'],['Ontdekken','hubNav60'],['Wrapped','wrappedNav60'],['PDC Centre','pdcNav60'],['Tools','labNav']])d.append(button30(title,()=>{d.close();$(id).click();}));
 d.append(button30('Back-up en installatie',()=>{d.close();$('profileNav').click();profileShow63(3);}),button30('Sluiten',()=>d.close()));d.showModal();
},'gear87');
gear87.setAttribute('aria-label','Meer en instellingen');
document.querySelector('.top').append(gear87);

function online87(room=''){
 if(room&&!validRoom(room))return;
 const d=dialog63(room?'Uitnodiging ontvangen':'Online spelen · privékamer','Speel uitsluitend met iemand die je kent. Deel uitnodigingen privé. PeerJS Cloud helpt bij verbinden; de andere speler kan je IP-adres zien. Houd beide pagina’s open.');
 d.setAttribute('aria-label','Online privékamer');
 d.classList.add('live87');
 const name=el63('input'),form=el63('div'),page=el63('section'),message=el63('p'),guest=!!room;
 name.maxLength=20;name.placeholder='Bijnaam';name.autocomplete='off';form.className='dv14-online-form';page.className='dv14-online-page';message.className='dv14-online-status';message.setAttribute('role','status');
 form.append(label30('Bijnaam',name));
 const lobby=el63('div',undefined,'dv14-online-lobby'),approval=el63('div',undefined,'dv14-online-approval');approval.hidden=true;
 if(!guest){
  const join=el63('details');join.append(el63('summary','Ik heb een uitnodiging'));
  const field=el63('input');field.placeholder='Plak privélink of kamercode';field.setAttribute('aria-label','Uitnodigingslink');field.autocomplete='off';
  const notice=el63('p');notice.setAttribute('role','status');
  const check=()=>{const parsed=parseInvite(field.value,location.href);notice.textContent=!field.value.trim()?'':parsed?'Geldige uitnodiging. Je kunt deelnemen.':'Geen geldige DartVibesNL-uitnodiging. Controleer de link of code.';return parsed;};
  const enter=()=>{const parsed=check();if(!parsed){field.focus();return;}d.close();online87(parsed);};
  field.addEventListener('input',check);field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enter();}});
  const paste=button30('Plakken',async()=>{try{field.value=await navigator.clipboard.readText();check();}catch{notice.textContent='Houd het invoerveld ingedrukt of gebruik Ctrl+V om de link te plakken.';field.focus();}});
  join.append(field,paste,button30('Deelnemen met uitnodiging',enter,'primary'),notice);form.append(join);
 }else lobby.append(el63('p','Vraag de organisator om je aanvraag te accepteren. Je hoeft geen account te maken.'));
 function select(title,options,initial){
  const field=el63('select');for(const n of options)field.add(new Option(n,n));field.value=initial;
  if(!guest)form.append(label30(title,field));return field;
 }
 const start=select('Startscore',[301,501,701],501),legs=select('Gewonnen legs per set',[1,2,3,4,5],3),sets=select('Sets voor winst',[1,2,3,4,5],1);
 const leagueKey=storageKey()+'-private10';
 const league=el63('input');league.type='checkbox';
 const standings=el63('details');standings.append(el63('summary','Mijn vriendencompetitie'));
 const list=el63('div');
 function rank10(){
  const rows=table10(readLocal(leagueKey,[]));
  list.replaceChildren(el63('p',rows.length?'Winst / gespeeld · laatste 250 duels':'Gebruik per speler dezelfde unieke bijnaam. Alleen de organisator bewaart de stand.'));
  rows.forEach((r,i)=>{const line=el63('div',undefined,'row10');line.append(el63('span',(i+1)+'. '+r.name),el63('strong',r.wins+' / '+r.played));list.append(line);});
 }
 if(!guest){
  form.append(label30('Laat dit duel meetellen voor mijn competitie',league));
  standings.append(list,button30('Nieuw seizoen',()=>{if(confirm('De lokale competitiestand wissen?')){writeLocal(leagueKey,[]);rank10();}}));d.append(standings);rank10();
 }
 const id=room||crypto.randomUUID(),me=Number(guest),key90='dv90-join-'+id;
 let token=crypto.randomUUID();
 if(guest)try{const saved=sessionStorage.getItem(key90);if(validRoom(saved))token=saved;sessionStorage.setItem(key90,token);}catch{}
 let peer,conn,other,game,connecting=false,again,timer,deadline,stopped=false,rejected=false,inviteReady=false,retryCount=0,authorized=false,pendingRev=null,ackTimer,draft87=null;
 const connected=()=>authorized&&!!conn?.open;
 const clearPending=()=>{clearTimeout(ackTimer);pendingRev=null;};
 const active=()=>d.open&&!stopped;
 function reset(rev=0){return {rev,start:+start.value,legs:+legs.value,sets:+sets.value,names:[onlineNickname(name.value),''],left:[+start.value,+start.value],wins:[0,0],won:[0,0],turn:0,round:0,total:[0,0],darts:[0,0],ready:[false,false],winner:null,last:''};}
 const send=data=>{try{if(conn?.open){conn.send(data);return true;}}catch{}return false;};
 function apply(i,a){
  if(!a||!game)return;if(a.rev!==game.rev){send({state:game});return;}
  if(a.type==='ready'){
   if(game.ready[i])return;game.ready[i]=true;
   if(game.winner!==null&&game.ready.every(Boolean)){game={...reset(game.rev),names:game.names,ready:[true,true]};}
  }else{
   if(!game.ready.every(Boolean)||game.winner!==null||game.turn!==i||a.type!=='score')return;
   const n=a.score,rest=game.left[i]-n;
   if(!Number.isInteger(n)||!valid70.has(n))return;
   const bust=a.bust===true||rest<0||rest===1,finish=!bust&&rest===0;
   if(finish&&(![1,2,3].includes(a.used)||!possibleVisit23(n,a.used,'straight','double',true)))return;
   game.darts[i]+=finish?a.used:3;
   game.total[i]+=bust?0:n;
   game.last=game.names[i]+' · '+(bust?'Bust':n);
   if(!bust)game.left[i]=rest;
   game.turn=1-i;
   if(finish){
    if(++game.wins[i]>=game.legs){
     if(++game.won[i]>=game.sets){game.winner=i;game.ready=[false,false];
      if(!guest&&league.checked&&game.names[0]!==game.names[1]){
       writeLocal(leagueKey,[{names:game.names.slice(),winner:i},...readLocal(leagueKey,[])].slice(0,250));rank10();
      }}
     else game.wins=[0,0];
    }
    if(game.winner===null){game.left=[game.start,game.start];game.turn=++game.round%2;}
   }
  }
  game.rev++;send({state:game});draw();
 }
 function act(a){
  if(!connected()){message.textContent='Wacht tot de verbinding is hersteld.';return;}
  if(pendingRev!==null)return;
  a.rev=game.rev;if(a.type==='score')draft87=null;
  if(!guest){apply(0,a);return;}
  pendingRev=a.rev;const current=conn;draw();
  // Never resend an uncertain score: reconnect for the authoritative host snapshot.
  ackTimer=setTimeout(()=>{if(active()&&conn===current&&pendingRev!==null){message.textContent='Geen scorebevestiging. Wedstrijd wordt opnieuw gesynchroniseerd.';current.close();}},8000);
  if(!send(a))current.close();
 }
 function draw(){
  if(draft87&&draft87.rev!==game.rev)draft87=null;
  watch.hidden=guest||!game.ready.every(Boolean)&&game.winner===null;page.replaceChildren();lobby.hidden=true;approval.hidden=true;message.textContent=connected()?'Verbonden · privéwedstrijd':'Verbinding verbroken';
  const cards=el63('div',undefined,'scores87');
  game.names.forEach((v,i)=>{
   const card=el63('article');card.classList.toggle('dv14-online-turn',game.ready.every(Boolean)&&game.winner===null&&game.turn===i);card.append(el63('span',String(v).slice(0,20)),el63('strong',String(game.left[i])),el63('span',game.wins[i]+' legs · '+game.won[i]+' sets'),el63('p','Gem. '+(3*game.total[i]/(game.darts[i]||1)).toFixed(1)));if(!game.ready.every(Boolean)&&game.winner===null)card.append(el63('small',v+' · '+(game.ready[i]?'klaar':'niet klaar')));cards.append(card);
  });
  page.append(cards,el63('p','Tot '+game.legs+' legs · '+game.sets+' sets · Double Out'),el63('small',game.last));if(!connected()){page.append(el63('p','Wedstrijd gepauzeerd tot de verbinding terug is.'));return;}
  if(pendingRev!==null){page.append(el63('p','Wachten op bevestiging van de organisator…'));return;}
  if(game.winner!==null)page.append(el63('h3',game.names[game.winner]+' wint!'));
  if(!game.ready.every(Boolean)){
   if(!game.ready[me])page.append(button30(game.winner===null?'Klaar':'Revanche',()=>act({type:'ready'}),'primary'));
   else page.append(el63('p','Wachten op je tegenstander…'));return;
  }
  if(game.turn!==me){page.append(el63('p',game.names[1-me]+' is aan de beurt'));return;}
  const input=el63('input');input.inputMode='numeric';input.maxLength=3;input.placeholder='0 – 180';input.setAttribute('aria-label','Score invoeren');input.value=draft87?.text??'';
  const finish=el63('div');
  function score(){
   const n=Number(input.value);finish.replaceChildren();
   if(!/^\d{1,3}$/.test(input.value)||!valid70.has(n)){message.textContent='Ongeldige score';return;}
   if(n===game.left[me]){
    for(const used of [1,2,3])if(possibleVisit23(n,used,'straight','double',true))finish.append(button30('Uit in '+used,()=>act({type:'score',score:n,used})));
    if(!finish.children.length)message.textContent='Geen geldige finish. Kies Bust.';return;
   }
   act({type:'score',score:n});
  }
  input.oninput=()=>{draft87={rev:game.rev,text:input.value};finish.replaceChildren();message.textContent='';};
  input.onkeydown=e=>{if(e.key==='Enter')score();};
  const keys=el63('div',undefined,'dv14-online-keys');
 for(const n of [0,26,41,45,60,81,85,100,140,180])keys.append(button30(String(n),()=>{input.value=String(n);input.dispatchEvent(new Event('input'));}));
 page.append(label30('Jij bent aan de beurt',input),keys,button30('Score invullen',score,'primary'),button30('Bust',()=>act({type:'score',score:0,bust:true})),finish);
 }
 function scheduleReconnect(){
  if(!active()||!guest||rejected||!peer?.open||conn)return;
  clearTimeout(again);const delay=onlineRetryDelay(retryCount);
  if(delay===null){retry.hidden=false;return;}
  retryCount++;message.textContent+=' · herstelpoging '+retryCount+' van 2';
  again=setTimeout(()=>{if(active()&&!rejected&&!conn)connect();},delay);
 }
 function wire(c){
  if(!active()||rejected){c.close();return;}
  if(conn&&conn!==c&&!guest&&conn.peer===c.peer&&(!other||c.peer==='dv87-'+other)){const old=conn;conn=null;authorized=false;clearPending();old.close();if(game?.names.every(Boolean))draw();}
  if(conn&&conn!==c){c.on('open',()=>{c.send({reject:'Deze privékamer is bezet.'});setTimeout(()=>c.close(),300);});return;}
  conn=c;authorized=false;clearPending();let verified=false,request=null,timeout,phase='transport';
  if(game?.names.every(Boolean))draw();
  const clearWait=()=>clearTimeout(timeout);
  function failed(reason,automatic){
   if(conn!==c||!active())return;
   clearWait();conn=null;authorized=false;clearPending();approval.hidden=true;approval.replaceChildren();retry.hidden=false;
   if(game?.names.every(Boolean))draw();
   message.textContent=reason;c.close();
   if(automatic)scheduleReconnect();
  }
  function arm(ms,nextPhase){
   clearWait();phase=nextPhase;timeout=setTimeout(()=>{
    if(!verified)failed(onlineConnectionMessage(phase),phase==='transport');
   },ms);
  }
  arm(35000,'transport');
  c.on('iceStateChanged',state=>{
   if(conn!==c||!active())return;
   if(state==='failed'&&(verified||phase==='transport'))failed(verified?'Verbinding weg. De wedstrijd wacht op herstel.':onlineConnectionMessage('transport'),true);
  });
  function decline(reason){
   if(conn!==c)return;clearWait();approval.hidden=true;approval.replaceChildren();
   if(c.open)c.send({reject:reason});conn=null;retry.hidden=false;message.textContent='Aanvraag geweigerd. Je kunt opnieuw iemand uitnodigen.';setTimeout(()=>c.close(),400);
  }
  function approve(){
   if(!active()||conn!==c||!c.open||!request)return;
   verified=true;authorized=true;retryCount=0;retry.hidden=true;clearWait();other=request.token;if(!request.reconnect)game.names[1]=request.name;approval.hidden=true;approval.replaceChildren();send({state:game});draw();
  }
  c.on('open',()=>{if(conn!==c||!active())return;arm(20000,'handshake');if(guest){send({join:token,name:onlineNickname(name.value)});message.textContent='Wachten op de organisator…';}else message.textContent='Verbinding open · wachten op aanvraag…';});
  c.on('data',a=>{
   if(conn!==c||!active()||!a||typeof a!=='object')return;
   if(guest){
    if(typeof a.reject==='string'){
     rejected=true;clearWait();clearTimeout(again);conn=null;authorized=false;clearPending();retry.hidden=false;message.textContent=a.reject.slice(0,100);page.replaceChildren();c.close();return;
    }
    if(a.pending===true&&!verified){arm(60000,'approval');message.textContent='Aanvraag verstuurd. De organisator moet je eerst accepteren.';return;}
    if(validOnlineState(a.state,game.rev)){
     // Equal revisions are valid on reconnect, not a new update on an active connection.
     if(verified&&a.state.rev===game.rev)return;
     verified=true;authorized=true;retryCount=0;retry.hidden=true;clearWait();clearPending();game=a.state;draw();
    }
   }else if(a.join&&!verified&&!request){
    const checked=joinRequest(a,c.peer,other,game.names[0],league.checked);
    if(!checked.ok){decline(checked.reason);return;}
    request=checked;
    if(checked.reconnect){approve();return;}
    arm(60000,'approval');send({pending:true});approval.hidden=false;
    approval.replaceChildren(el63('h3','Nieuwe deelnameaanvraag'),el63('p',checked.name+' wil meedoen. Accepteer alleen als je deze persoon kent.'),button30('Accepteren',approve,'primary'),button30('Weigeren',()=>decline('De organisator heeft de aanvraag geweigerd.')));
    message.textContent='Wachten op jouw toestemming.';
   }else if(verified&&c.open)apply(1,a);
  });
  function lost(){
   clearWait();if(conn!==c||!active())return;conn=null;authorized=false;clearPending();approval.hidden=true;approval.replaceChildren();retry.hidden=false;
   if(game?.names.every(Boolean))draw();
   message.textContent=verified?'Verbinding weg. De wedstrijd wacht op herstel.':onlineConnectionMessage(phase);
   if(guest&&!rejected&&(verified||phase==='transport'))scheduleReconnect();
  }
  c.on('close',lost);c.on('error',()=>{lost();c.close();});
 }
 const retry=button30('Opnieuw verbinden',()=>{
   clearTimeout(again);rejected=false;retryCount=0;
   if(!peer||peer.destroyed){connecting=false;begin();return;}
   if(peer.disconnected){peer.reconnect();return;}
   if(guest){const old=conn;conn=null;authorized=false;clearPending();old?.close();connect();}
   else{retry.hidden=true;message.textContent=other?'Wachten op je tegenstander…':'Deel de privélink met een bekende.';}
 });
 retry.hidden=true;
 function connect(){if(active()&&guest&&!rejected&&peer?.open&&!conn){message.textContent='Verbinding maken…';wire(peer.connect('dv87-'+id,{reliable:true}));}}
 function renderInvite(){
  if(inviteReady)return;inviteReady=true;lobby.hidden=false;lobby.replaceChildren();const link=inviteUrl(location.href,id);
  const title=el63('h3','Je privékamer is klaar'),field=el63('input');field.readOnly=true;field.value=link;field.setAttribute('aria-label','Privé-uitnodigingslink');
  const code=el63('input');code.readOnly=true;code.value=id;code.setAttribute('aria-label','Kamercode');
  const copy=async(value,field)=>{try{await navigator.clipboard.writeText(value);message.textContent='Gekopieerd. Deel dit alleen met een bekende.';}catch{field.focus();field.select();message.textContent='Link of code geselecteerd. Kopieer deze handmatig.';}};
  lobby.append(title,el63('p','Wachten op een deelnameaanvraag…'),label30('Privélink',field),button30('Link kopiëren',()=>copy(link,field),'primary'),label30('Kamercode',code),button30('Code kopiëren',()=>copy(id,code)));
  if(typeof navigator.share==='function')lobby.append(button30('Uitnodiging delen',async()=>{try{await navigator.share({title:'DartVibesNL privéwedstrijd',text:'Speel mee in mijn privékamer.',url:link});}catch(e){if(e.name!=='AbortError')message.textContent='Delen lukt niet. Gebruik Link kopiëren.';}}));
  lobby.append(button30('QR-code tonen',async e=>{const btn=e.currentTarget;btn.disabled=true;try{const {qrcode}=await import('./qr87.js');const qr=qrcode(0,'M');qr.addData(link);qr.make();const img=new Image();img.alt='QR-code voor privéwedstrijd';img.style.maxWidth='100%';img.src=qr.createDataURL(5,20);if(active())btn.replaceWith(img);}catch{btn.disabled=false;message.textContent='QR-code niet beschikbaar. Gebruik de link.';}}));
 }
 async function begin(){
  if(!onlineNickname(name.value)){message.textContent='Vul je bijnaam in.';return;}
  if(connecting||!active())return;connecting=true;rejected=false;message.textContent='Verbinden…';clearTimeout(deadline);
  try{
   if(!window.Peer)await import('./peer87.js');
   if(!active())return;
   form.hidden=true;if(!game||!other&&!guest)game=reset();
   peer=new window.Peer(guest?'dv87-'+token:'dv87-'+id,onlinePeerOptions());
   const current=peer;
   deadline=setTimeout(()=>{if(active()&&peer===current&&!current.open){current.destroy();connecting=false;form.hidden=false;retry.hidden=false;message.textContent='Verbinding duurt te lang. Controleer je internet en probeer opnieuw.';}},20000);
   peer.on('open',()=>{
    if(!active()||peer!==current)return;clearTimeout(deadline);retry.hidden=true;
    if(guest){connect();return;}
    if(other){message.textContent='Wachten op de andere speler…';return;}
    renderInvite();message.textContent='Deel deze privélink met één bekende.';
   });
   peer.on('connection',c=>{if(guest||!active()||peer!==current)c.close();else wire(c);});
   peer.on('disconnected',()=>{if(active()&&peer===current&&!current.destroyed){message.textContent='Verbinding met de verbindingsdienst herstellen…';retry.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{if(active()&&!current.destroyed&&current.disconnected)current.reconnect();},2500);}});
   peer.on('error',e=>{
    if(!active()||peer!==current)return;
    clearTimeout(deadline);retry.hidden=false;message.textContent=e.type==='peer-unavailable'?'Kamer niet bereikbaar. Controleer of de organisator deze open heeft.':'Verbinding niet gelukt. Controleer je netwerk en probeer opnieuw.';
    if(e.type==='peer-unavailable'&&guest){const old=conn;conn=null;authorized=false;clearPending();old?.close();if(game?.names.every(Boolean))draw();clearTimeout(again);scheduleReconnect();}
    if(current.destroyed||!current.open&&e.type!=='peer-unavailable'){connecting=false;form.hidden=false;current.destroy();}
   });
  }catch{message.textContent='Online spelen is hier niet beschikbaar.';form.hidden=false;connecting=false;retry.hidden=false;}
 }
 let stopWatch10;
 const watch=button30('Kijklink maken',()=>{
   if(stopWatch10){stopWatch10();stopWatch10=null;watch.textContent='Kijklink maken';return;}
   stopWatch10=display90({...displayTools90,host:true,code:crypto.randomUUID(),read:()=>{
    if(!game||!d.open)return null;
    return {leg:game.round+1,turn:game.names[game.turn],done:game.winner!==null,players:game.names.map((name,i)=>({name,rest:game.left[i],legs:game.wins[i],sets:game.won[i],route:checkoutRoute(game.left[i],3)?.join(' ')||'—',last:game.last||'—'}))};
   }});
   const modal=document.querySelector('dialog.tv90[open]');
   const back=button30('Terug naar duel',()=>modal.close('keep'),'continue90 primary');back.hidden=true;modal.append(back);
   modal.addEventListener('close',()=>{if(modal.returnValue!=='keep')stopWatch10=null;else watch.textContent='Kijklink stoppen';});
 });
 watch.hidden=true;d.append(watch);d.addEventListener('close',()=>stopWatch10?.());
 form.append(button30(guest?'Meedoen':'Uitnodiging maken',begin,'primary'));
 d.append(form,lobby,approval,page,message,retry,button30('Sluiten',()=>d.close()));
 d.addEventListener('close',()=>{stopped=true;authorized=false;clearPending();clearTimeout(timer);clearTimeout(again);clearTimeout(deadline);conn?.close();peer?.destroy();});
 d.showModal();
}
const invite87=parseInvite(location.hash,location.href);
if(invite87){
 const join=()=>online87(invite87);
 if($('welcome23')?.open)$('welcome23').addEventListener('close',join,{once:true});else join();
}

function tv87(d){
 const screen=window.open('','_blank','popup,width=1000,height=600');
 if(!screen){alert('Sta pop-ups toe voor het scorebord.');return;}
 screen.document.title='DartVibesNL • TV';
 const css=screen.document.createElement('style');
 css.textContent='body{margin:0;background:#101b23;color:white;font:700 3vw system-ui;text-align:center;display:grid;align-content:center;min-height:100vh}main{display:flex}article{width:50%;min-width:0;overflow:hidden;text-overflow:ellipsis}strong{font-size:20vw;line-height:1.15;display:block;font-variant-numeric:tabular-nums}small{display:block;color:#b1bfca;font-size:2vw}header{font-size:2vw;letter-spacing:.3em;margin-bottom:4vh}article.active{color:#bcf649}';
 screen.document.head.append(css);
 const root=screen.document.body,id=coach22.match.id;
 let last='';
 const tick=setInterval(()=>{
  if(screen.closed){clearInterval(tick);return;}
  const g=coach22.match;
  if(!g||id!==g.id){root.textContent='Wedstrijd gesloten';clearInterval(tick);return;}
  const key=JSON.stringify([g.active,g.legNo,g.done,...g.players.map(p=>[p.rest,p.darts,p.turn,p.legWins,p.sets])]);
  if(key===last)return;last=key;
  const row=el63('main');
  for(const [i,p] of g.players.entries()){
   const col=el63('article',p.name,(g.legDone?g.winner:g.active)===i?'active':'');
   const visit=p.visits.at(-1),route=p.rest&&g.ruleOut==='double'?(p.bot?botRoute(p.rest,3,g.preferred10):checkoutRoute(p.rest,3)):null;
   col.append(el63('strong',String(p.rest)),el63('span',Array.isArray(route)?route.join(' '):route||'—'),el63('small',p.legWins+' legs · '+p.sets+' sets'),el63('small','Laatste beurt · '+(visit?.hits?.join(' ')||visit?.score||'—')));
   const st=liveMatchStats(matchLegs30(g),i);col.append(el63('small','AVG '+(st.avg==null?'—':st.avg.toFixed(1))+' · First 9 '+(st.firstNine==null?'—':st.firstNine.toFixed(1))+' · Dubbels '+(st.doubles==null?'—':st.doubles.toFixed(1)+'%')));
   row.append(col);
  }
  root.replaceChildren(el63('header','DARTVIBESNL  /  '+(g.done?'EINDSTAND':'LEG '+g.legNo)),row);
 },200);d.close();
}
function analysis87(){
 const rows=coach22.logs.filter(r=>r.kind==='x01'&&r.players?.[0]?.darts);
 const d=dialog63('Dart-DNA',rows.length+' opgeslagen X01-legs');
 const deciders=rows.filter(r=>r.pressure30&&r.players.length===2);
 const nine=rows.map(r=>r.players[0].firstNine).filter(Number.isFinite);
 if(nine.length)d.append(el63('h3','Eerste negen · '+(nine.reduce((a,b)=>a+b,0)/nine.length).toFixed(1)));
 if(deciders.length)d.append(el63('p','Beslissende legs gewonnen · '+deciders.filter(r=>r.win).length+' van '+deciders.length));
 const days=Array.from({length:7},()=>[0,0]);
 let comeback=0,matches=0;
 for(const r of rows){
  const [day,month,year]=r.date.split('-').map(Number);
  const slot=days[new Date(year,month-1,day).getDay()];
  if(slot){slot[0]+=r.players[0].points;slot[1]+=r.players[0].darts;}
  if(r.matchEnd31&&r.players.length===2&&r.matchId){
   const behind=rows.some(x=>x.matchId===r.matchId&&x.legNo<r.legNo&&x.legWins31?.[0]<x.legWins31?.[1]);
   if(behind){matches++;if(r.win)comeback++;}
  }
 }
 if(matches)d.append(el63('p','Gewonnen na een legachterstand · '+comeback+' van '+matches));
 days.forEach(([points,darts],i)=>{if(darts)d.append(el63('p',['Zondag','Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag'][i]+' · '+(3*points/darts).toFixed(1)+' gemiddeld · '+darts+' pijlen'));});
 const recent=rows.slice(0,10),attempts=recent.reduce((s,r)=>s+(r.doubleAttempts||0),0),made=recent.reduce((s,r)=>s+(r.doubleHits||0),0);
 if(attempts>=10)d.append(el63('p','Coach · '+made+' uit '+attempts+' geregistreerde dubbelpogingen. '+(made/attempts<.3?'Train je dubbels in korte reeksen.':'Oefen nu finishes met twee pijlen.')));
 d.append(button30('Sluiten',()=>d.close()));d.showModal();
}
statsPages63[1]?.prepend(button30('Dart-DNA · vorm en beslissende legs',analysis87));

function advance87(g,winner){
 const key=storageKey()+'-wk87',cup=readLocal(key,null);
 if(!cup||cup.match!==g.id||cup.finished)return;
 const field=cup.rounds.at(-1),next=[];
 for(let i=0;i<field.length;i+=2){
  const a=field[i],b=field[i+1];
  next.push(a.you||b.you?(winner===0?a.you:b.you)?a:b:Math.random()<1/(1+Math.exp((b.avg-a.avg)/9))?a:b);
 }
 cup.rounds.push(next);cup.match=null;cup.finished=winner!==0||next.length===1;
 writeLocal(key,cup);
}
function world87(){
 const key=storageKey()+'-wk87',cup=readLocal(key,null);
 const d=dialog63('WK · 501','128 spelers · 7 rondes · Double Out');
 const names=['Eerste ronde','Tweede ronde','Derde ronde','Laatste 16','Kwartfinale','Halve finale','Finale','Kampioen'];
 function draw(full){
  const field=Array.from({length:127},(_,i)=>({name:['Milan','Jay','Sam','Robin','Charlie','Max','Daniel','Alex'][i%8]+' '+['West','Woods','Vink','Jacobs','Williams','De Jong','Smith','De Boer','Collins','Miller','Martin','Reed','Peters','Zwart','Baker','Wood'][i>>3],avg:36+Math.floor(Math.random()*51)}));
  field.push({name:nickname()||'Jij',you:true});
  for(let i=127;i>0;i--){const j=Math.floor(Math.random()*(i+1));[field[i],field[j]]=[field[j],field[i]];}
  writeLocal(key,{full,rounds:[field]});d.close();world87();
 }
 if(cup){
  const field=cup.rounds.at(-1),round=cup.rounds.length-1,opp=field[field.findIndex(x=>x.you)^1];
  if(cup.finished)d.append(el63('h3',field[0]?.you?'Wereldkampioen!':'Uitgeschakeld · '+names[round-1]));
  else{
   const sets=cup.full?[3,3,4,4,5,6,7][round]:1,legs=cup.full?3:2;
   d.append(el63('h3',names[round]+' · '+opp.name),el63('p','Tot '+legs+' legs · '+sets+' sets · tegenstander ± '+opp.avg+' gemiddeld'));
   const saved=[coach22.match,...(settings30.suspended||[])].find(x=>x&&x.id===cup.match&&!x.done);
   d.append(button30(saved?'WK hervatten':'Speel ronde',()=>{
    d.close();if(saved){resumeMatch31(saved);return;}
    const before=coach22.match;
    openUnified22('501');
    for(const [id,v] of Object.entries({uOther:opp.name,uBotLevel:'custom',uCustomAvg:opp.avg,uStarter:'0',uFormat:'first',uSetFormat63:'first',uIn:'straight',uOut:'double',uLegs:legs,uSets:sets,uInput:'number',uPartner:'',uOtherPartner:''}))$(id).value=v;
    $('uAutoBot').checked=false;configureU();uNewGame();
    const g=coach22.match;if(!g||g===before)return;
    g.world87=true;g.botProfile30=null;g.avg=opp.avg;cup.match=g.id;writeLocal(key,cup);saveCoach22();
   },'primary'));
  }
  cup.rounds.forEach((players,r)=>{
   const section=el63('details');section.append(el63('summary',names[r]));
   for(let i=0;i<players.length;i+=2){
    const pair=players.slice(i,i+2);
    section.append(el63('p',pair.map(x=>x.name).join(' – ')+(cup.rounds[r+1]?' → '+cup.rounds[r+1][i/2].name:''),pair.some(x=>x.you)?'kicker':'muted'));
   }
   d.append(section);
  });
 }
 if(!cup||cup.finished)d.append(button30('Verkort · tot 2 legs',()=>draw(false)),button30('Volledig · tot 7 sets in de finale',()=>{if(confirm('Dit formaat kan veel legs duren. Doorgaan?'))draw(true);}));
 d.append(button30('Sluiten',()=>d.close()));d.showModal();
}

// 9.0 — one home layout for all screens.
const paths90={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 play:'M6 3l15 9-15 9Z',
 train:'M12 2a10 10 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 12h.1',
 cup:'M7 3h10v7a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 15v6m-5 0h10',
 stats:'M4 20v-6h3v6ZM10 20V9h3v11ZM16 20V4h3v16Z',
 gear:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4h4v4h-4ZM6 10h4v4H6Zm8 6h4v4h-4Z',
 find:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
};
function icon90(key){
 const svg=svgNode('svg',{viewBox:'0 0 24 24',width:22,height:22,'aria-hidden':true,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'});
 svg.append(svgNode('path',{d:paths90[key]}));return svg;
}
for(const [id,key] of Object.entries({homeNav:'home',trainNav:'play',practiceNav52:'train',careerNav52:'cup',statsNav:'stats'}))$(id).querySelector('span').replaceChildren(icon90(key));
gear87.replaceChildren(icon90('gear'));
const hero90=el63('section',undefined,'hero90'),copy90=el63('div',undefined,'copy90'),actions90=el63('div',undefined,'actions90'),tiles90=el63('div',undefined,'tiles90');
const board90=makeBoard();board90.setAttribute('aria-hidden','true');board90.classList.add('board90');
const util90=el63('div',undefined,'util90');
search61.replaceChildren(icon90('find'));search61.setAttribute('aria-label','Zoeken');
$('homeFullscreen60').replaceChildren(icon90('full'));
util90.append(search61,$('homeFullscreen60'));
const welcome101=el63('div',undefined,'welcome101'),intro101=el63('div'),jump101=el63('div',undefined,'jump101');
welcome101.append(intro101,util90);
hero90.append(copy90,board90);
const panel90=$('homePanel');
panel90.prepend(welcome101,resume87,hero90,jump101,tiles90);
lookPage63.append($('dashOptions23'));
const social90=document.querySelector('footer a[href*="tiktok"]');
if(social90)identityPage63.append(social90);
function paint90(){
 const t=tr23,who=nickname(),avg=history.some(x=>['501','301','solo','x01','pvp'].includes(x.mode)&&x.darts)?currentRecentAvg().toFixed(1):null;
 const hello=who?t('Hoi, ','Hey ')+who:t('Klaar om te gooien?','Ready to play?');
 intro101.replaceChildren(el63('small','GOLD EDITION 12.2'),el63('h1',hello));
 const start=button30(t('Speel 501','Play 501'),()=>openLibrary('501'),'go90');
 start.prepend(icon90('play'));actions90.replaceChildren(start);
 copy90.replaceChildren(el63('small',t('SNELSTART','QUICK PLAY')),el63('strong','501'),actions90);
 jump101.replaceChildren();
 for(const [key,title,fn] of [['train',t('Trainen','Practice'),()=>$('practiceNav52').click()],['stats',avg&&$('dashShow23').checked?avg+t(' gem.',' avg'):t('Mijn stats','My stats'),()=>$('statsNav').click()]]){
   const b=button30(title,fn);b.prepend(icon90(key));jump101.append(b);
 }
 tiles90.replaceChildren();
 const last=coach22.logs.find(r=>r.kind==='x01'&&r.darts);
 const tasks=[
 ['train',t('Daguitdaging','Daily challenge'),t('Gooi ','Finish ')+dayTarget()+t(' uit · 5 kansen',' · 5 attempts'),()=>openLibrary('daily')],
 ['cup',t('WK spelen','World Cup'),t('128 spelers · 7 rondes','128 players · 7 rounds'),world87],
 ['play',t('Samen spelen','Play together'),t('Deel een link of QR-code','Share a link or QR code'),()=>online87()],
 ['stats',last?t('Mijn coach','My coach'):t('Dubbels trainen','Practice doubles'),last?t('Advies na je laatste leg','Latest leg advice'):t('Start met Bob’s 27','Play Bob’s 27'),()=>last?coach90():openLibrary('bob')]
 ];
 for(const [key,title,desc,fn] of tasks){
  const tile=button30('',fn,'tile90');tile.append(icon90(key),el63('strong',title),el63('small',desc),el63('span','›'));tiles90.append(tile);
 }
}
function coach90(){
 const rows=coach22.logs.filter(r=>r.kind==='x01'&&r.darts).slice(0,10);
 if(!rows.length)return insights10();
 const d=dialog63('DartVibes Coach',rows.length+' X01-legs');
 const attempts=rows.reduce((a,r)=>a+(r.doubleAttempts||0),0),hits=rows.reduce((a,r)=>a+(r.doubleHits||0),0);
 const scoring=rows.flatMap(r=>r.visits||[]).filter(v=>v.rest>170&&!v.bust&&v.n===3);
 const low=scoring.filter(v=>v.score<40).length;
 let advice,task;
 if(attempts>=8&&hits/attempts<.3){advice=hits+' uit '+attempts+' dubbelpogingen raak. Train je dubbels met Bob’s 27.';task='bob';}
 else if(scoring.length>=6&&low/scoring.length>.35){advice=low+' van je '+scoring.length+' opbouwbeurten bleven onder 40. Probeer vijf beurten achter elkaar 40 of meer te gooien.';task='score';}
 else{advice='Je laatste leg was '+(3*rows[0].score/rows[0].darts).toFixed(1)+' gemiddeld. Probeer de dagfinish '+dayTarget()+' in drie pijlen.';task='daily';}
 d.append(el63('p',advice),button30('Train nu',()=>{d.close();openLibrary(task);},'primary'),button30('Sluiten',()=>d.close()));d.showModal();
}
const oldRefresh90=refresh87;refresh87=function(){oldRefresh90();paint90();};
$('appLanguage').addEventListener('change',paint90);
paint90();
import {display90} from './connect90.js';
let stopTV90=null;
const displayTools90={element:el63,button:button30,dialog:dialog63};
function share90(menu){
 const game=coach22.match;
 if(stopTV90){stopTV90();stopTV90=null;menu.close();return;}
 const end=display90({...displayTools90,host:true,code:crypto.randomUUID(),read:()=>{
  const g=coach22.match;
  if(g?.id!==game.id){stopTV90=null;return null;}
  return {leg:g.legNo,turn:g.players[g.active].name,done:g.done,players:g.players.map(p=>({name:p.name,rest:p.rest,legs:p.legWins,sets:p.sets,route:g.ruleOut==='double'?(p.bot?botRoute(p.rest,3,g.preferred10):checkoutRoute(p.rest,3))?.join(' ')||'—':'—',last:p.visits.at(-1)?.score??'—',stats:liveMatchStats(matchLegs30(g),g.players.indexOf(p))}))};
 }});
 const modal=document.querySelector('dialog.tv90[open]');
 modal.addEventListener('close',()=>{if(modal.returnValue!=='keep')stopTV90=null;});
 const back=button30('Terug naar wedstrijd',()=>{modal.close('keep');menu.close();});
 back.className='continue90 primary';back.hidden=true;modal.append(back);
 stopTV90=end;
}
const tvInvite90=location.hash.match(/^#tv=([a-f0-9-]{36})$/);
if(tvInvite90)display90({...displayTools90,host:false,code:tvInvite90[1]});

// Keep manual Next available while the leg result is visible.
let transition91;
const renderBefore91=renderU;
renderU=function(){
 renderBefore91();
 const g=coach22.match;
 if(g?.kind==='x01'&&!g.done&&!g.legDone&&!g.paused&&!g.solo&&g.players.length===2&&!pendingFlight91(g)){
  const player=g.players[g.active],tie=g.players.every((_,i)=>matchPoint30(g,i));
  const possible=matchPoint30(g,g.active)&&g.ruleOut==='double'&&(g.ruleIn!=='double'||player.opened)&&checkoutRoute(player.rest,1);
  if(possible||tie)$('uTurn').textContent=(possible?'Matchdart':'Decider')+' · '+uThrower(player);
 }
 if(!g?.legDone||g.done||g.solo||g.paused||g.kind!=='x01'){
  clearTimeout(transition91?.timer);transition91=null;return;
 }
 if(transition91?.game===g&&transition91.leg===g.legNo)return;
 clearTimeout(transition91?.timer);
 const job=transition91={game:g,leg:g.legNo};
 function advance(){
  if(transition91!==job||coach22.match!==g||g.legNo!==job.leg||!g.legDone||g.done||g.paused){
   if(transition91===job)transition91=null;
   return;
  }
  if(!$('unifiedPanel').classList.contains('playing22')||$('unifiedPanel').hidden||$('lab').hidden){
   transition91=null;return;
  }
  if(document.hidden||pendingFlight91(g)||document.querySelector('dialog[open]')){
   job.since=null;job.timer=setTimeout(advance,200);return;
  }
  job.since??=Date.now();
  const elapsed=Date.now()-job.since;
  if(settings30.next12==='manual'){transition91=null;return;}
  if(elapsed<Number(settings30.next12||2000)||((speaking23||pendingSpeech23.length)&&elapsed<10000)){
   job.timer=setTimeout(advance,100);return;
  }
  transition91=null;
  $('uNext').click();
 }
 job.timer=setTimeout(advance,100);
};

// Training controls live in setup, leaving the score and keypad together.
function field95(root,title,id,values,value,min=0,max=170){
 const e=el63(values?'select':'input');e.id=id;
 if(values)for(const item of values){const [v,label]=Array.isArray(item)?item:[item,item];e.add(new Option(label,v));}
 else{e.type='number';e.min=min;e.max=max;e.inputMode='numeric';e.required=true;}
 e.value=value;root.append(label30(title,e));return e;
}
function setup95(kind){
 const d=dialog63(({'121':'121 Challenge','170':'Big Fish','random':'Random Checkout',score:'Scoring'})[kind]);
 d.classList.add('setup95');
 const form=el63('form'),fields=el63('div',undefined,'fields95'),note=el63('p'),error=el63('p'),key=storageKey()+'-setup95-'+kind,old=readLocal(key,{});
 const field=(title,id,items,val,min,max)=>field95(fields,title,id+'95',items,old[id]??val,min,max);

 if(kind==='121'){
  field('Startscore','from',null,121,2);field('Einddoel','goal',null,170,2);
  field('Uitgegooid +','plus',null,1,1);field('Gemist −','minus',null,1,0);
  field('Pijlen per ronde','darts',[3,6,9,12],9);
  const safe=field('Safehouse','safe',[['off','Uit'],['fixed','Vast'],['auto','Automatisch']],'off');
  const floor=field('Ondergrens','floor',null,121,2);
  field('Tegenstander','opponent',[[0,'Solo'],...levels95.map((n,i)=>[n,'Level '+(i+1)+' · '+n])],0);
  safe.onchange=()=>{floor.disabled=safe.value!=='fixed';floor.parentElement.hidden=floor.disabled;note.textContent={off:'Je kunt terugzakken tot 2.',fixed:'Je score blijft op of boven de ondergrens.',auto:'Uit in maximaal 3 pijlen? Dat getal wordt je nieuwe ondergrens.'}[safe.value];};safe.onchange();
 }else if(kind==='170'){field('Pijlen per poging','darts',[3,6,9],3);}
 else if(kind==='score'){field('Aantal beurten','turns',[10,15,20],10);field('Mik op','aim',[20,19,18,[0,'Cover · 20 / 19']],20);}
 else{
  field('Bereik','range',[['easy','2–60'],['medium','61–100'],['hard','101–170'],['all','2–170']],'medium');
  field('Minimaal nodig','filter',[[0,'Alle finishes'],[2,'Max. 2 pijlen'],[3,'Precies 3 pijlen']],0);
  field('Rondes','limit',[[0,'Vrij'],10,20],10);field('Pijlen','darts',[3,6,9],3);
 }
 if(kind!=='score')field('Finishadvies','hint',[[1,'Tonen'],[0,'Verbergen']],1);
 const go=button30('Start training',null,'primary');go.type='submit';error.setAttribute('role','alert');
 form.append(fields,note,error,go,button30('Terug',()=>d.close()));d.append(form);
 form.onsubmit=e=>{
  e.preventDefault();const o={};for(const input of fields.querySelectorAll('input,select')){const k=input.id.slice(0,-2);o[k]=['range','safe'].includes(k)?input.value:Number(input.value);}
  if(kind==='121'){
   if(o.goal<o.from||o.safe==='fixed'&&o.floor>o.from){error.textContent='Kies een ondergrens ≤ startscore ≤ einddoel.';return;}
   if(o.darts===3&&[o.goal,o.from,...(o.safe==='fixed'?[o.floor]:[])].some(n=>!checkoutRoute(n,3))){error.textContent='Kies haalbare finishes of meer pijlen.';return;}
   $('challengeStart23').value=o.from;$('challengeDarts23').value=o.darts;safehouseMode=o.safe;fixedFloor=o.floor;
   race86box.checked=!!o.opponent;raceLevel86.value=o.opponent||45;
  }
  if(kind==='random'){
   if(o.filter===3&&['easy','medium'].includes(o.range)){error.textContent='Kies 101–170 of 2–170 voor driepijlsfinishes.';return;}
   $('randomRange').value=o.range;$('randomDarts').value=o.darts;
  }
  opts95=o;writeLocal(key,o);d.close();selectMode(kind,true);
 };
 d.showModal();
}
const line95=el63('div',undefined,'line95');
$('turnForm').before(line95);
const training95=renderTraining62;
renderTraining62=function(){
 training95();line95.replaceChildren();line95.hidden=!['121','random','score'].includes(mode);
 if(mode==='121'&&voiceLegacy70.parentElement!==$('score').parentElement)$('score').parentElement.append(voiceLegacy70);
 if(mode!=='121'&&voiceLegacy70.parentElement!==legacyRest64.parentElement)legacyRest64.before(voiceLegacy70);
 if(isCheckout()&&opts95?.hint===0)$('checkoutHelp').hidden=true;
 if(mode==='121'){
  raceLine86.hidden=true;
  const goal=opts95?.goal||170,bar=el63('progress');bar.max=goal;bar.value=challengeTarget;bar.setAttribute('aria-label','Voortgang naar '+goal);
  line95.append(el63('span',challengeTarget+' / '+goal+'  ★ '+stars95(state.challenge62?.rounds||[])+'  ·  +'+(opts95?.plus||1)+'  −'+(opts95?.minus??1)+(safehouseMode==='off'?'':'  ·  ⛨ '+challengeFloor)),bar);
 }else if(mode==='score'){
  const limit=opts95?.turns||10;
  const mean=state.turns?state.points/state.turns:0;
  line95.textContent=(opts95?.aim===0?'20 / 19':'T'+(opts95?.aim||20))+' · '+state.turns+'/'+limit+' · '+mean.toFixed(1)+' gem. · '+(state.done?(mean>=110?'Pro':mean>=90?'Goud':mean>=70?'Zilver':mean>=50?'Brons':'Klaar'):'Prognose '+Math.round(mean*limit));
 }else if(mode==='random')line95.textContent=randomWins+' raak · '+randomAttempts+' / '+(opts95?.limit||'∞');
};
const drillOptions95=el63('div',undefined,'fields95');
$('drillStart').before(drillOptions95);
function check95(text,id,kind){
 const input=el63('input');input.type='checkbox';input.id=id;const row=label30(text,input);row.dataset.kind=kind;drillOptions95.append(row);
}
check95('Oefenmodus · onder nul doorgaan','practice95','bob');
check95('Omgekeerd · Bull naar D1','reverse95','bob');
check95('45 pijlen in plaats van 99','short95','99');
field95(drillOptions95,'170 Race','fish95',[[0,'Solo'],...levels95.map((n,i)=>[n,'Level '+(i+1)+' · '+n])],0).parentElement.dataset.kind='fish';
check95('Quiz · 5 seconden','iq95','iq');
field95(drillOptions95,'Puntentelling','count95',[['score','Score op 20'],['hits','Aantal treffers'],['ring','Ringpunten']],'score').parentElement.dataset.kind='99';
field95(drillOptions95,'Ladder','ladder95',[['all','41–170'],['sprint','41–100'],['pro','101–170'],['even','Even · 42–120']],'all').parentElement.dataset.kind='ladder';
const lab95=renderLab;
renderLab=function(){
 lab95();for(const row of drillOptions95.children)row.hidden=!!drill||row.dataset.kind!==$('drillKind').value;
 if(drill?.kind==='fish'&&drill.rival95)$('drillProgress').textContent='Jij '+drill.score+' – '+drill.bot95+' Dartbot · tot 5';
 if(drill?.kind==='daily')$('drillProgress').textContent+=' · '+(readLocal(storageKey()+'-daily95',{}).count||0)+' dagen op rij';
 if(drill?.kind==='bob')$('drillProgress').textContent+=' · Piek '+drill.peak;
 if(drill?.kind==='99')$('drillProgress').textContent=drill.score+' punten · '+(3*drill.turns)+' / '+(drill.short?45:99)+' pijlen';
};
function quiz95(){
 const d=dialog63('Checkout IQ'),q=el63('h3'),timer=el63('progress'),answers=el63('div',undefined,'fields95'),result=el63('p');d.classList.add('practiceDialog141');
 let round=0,score=0,interval;timer.max=5000;
 const next=button30('Volgende',ask,'primary');
 function ask(){
  if(round===10){d.close();return;}
  round++;result.textContent='';answers.replaceChildren();next.hidden=true;
  const n=Math.random()<.5?2:3,bogey=[159,162,163,165,166,168,169];
  const target=Math.random()<.2?bogey[Math.floor(Math.random()*7)]:41+Math.floor(Math.random()*(n===2?70:130));
  const route=checkoutRoute(target,n),right=route?.join(' → ')||'Onmogelijk';
  q.textContent=round+'/10 · '+target+' over · '+n+' pijlen';
  const options=new Set(['Onmogelijk',right]);
  while(options.size<4){const x=2+Math.floor(Math.random()*100),path=checkoutRoute(x,n);if(x!==target&&path)options.add(path.join(' → '));}
  function finish(choice){
   clearInterval(interval);if(choice===right)score++;
   result.textContent=(choice===right?'Goed! ':choice?'Helaas. ':'Tijd om. ')+right+' · '+score+'/'+round;
   for(const b of answers.children)b.disabled=true;next.hidden=false;if(round===10)next.textContent='Klaar';
  }
  for(const choice of [...options].sort(()=>Math.random()-.5))answers.append(button30(choice,()=>finish(choice)));
  const end=Date.now()+5000;timer.value=5000;interval=setInterval(()=>{timer.value=Math.max(0,end-Date.now());if(!timer.value)finish(null);},80);
 }
 d.append(q,timer,answers,result,next,button30('Sluiten',()=>d.close()));d.onclose=()=>clearInterval(interval);d.showModal();ask();
}
function stars95(rounds){
 return rounds.reduce((t,r)=>t+(r.win?Math.max(0,4-Math.ceil(r.darts/3)):0),0);
}
function thirds95(d){
 const size=d.turns/3;
 return d.score+' · per '+size+' beurten '+[0,1,2].map(i=>d.inputs86.slice(i*size,(i+1)*size).reduce((a,b)=>a+b,0)).join(' / ');
}
function daily95(){
 const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
 const key=storageKey()+'-daily95',last=readLocal(key,{});
 if(last.day!==day)writeLocal(key,{day,count:last.day===day-1?last.count+1:1});
}
const plans95=el63('div',undefined,'fields95');
for(const [time,ids] of [[15,['score','custom']],[30,['score','bob','121']],[45,['score','99','bob','121','pressure']]]){
 plans95.append(button30('± '+time+' min',()=>{
  if(coach22.playlist.length&&!confirm('Huidige playlist vervangen?'))return;
  coach22.playlist=ids.slice();saveCoach22();renderCoach22();
 }));
}
$('playlistList').before(plans95);
const ghosts95=el63('div',undefined,'fields95');
for(const [name,compare] of [['Laatste',()=>0],['Beste',(a,b)=>a.darts-b.darts],['Gemiddeld',(a,b,m)=>Math.abs(+a.avg-m)-Math.abs(+b.avg-m)]]){
 ghosts95.append(button30(name,()=>{
  const list=v2.ghosts.slice();if(!list.length){alert('Speel eerst een volledige 501-leg.');return;}
  const mean=list.reduce((t,g)=>t+Number(g.avg),0)/list.length;
  $('ghostSelect').value=list.sort((a,b)=>compare(a,b,mean))[0].id;
 }));
}
$('ghostSelect').before(ghosts95);
function bobStats95(d){
 const a=d.inputs86,max=Math.max(...a),min=Math.min(...a);
 const names=n=>a.flatMap((v,i)=>{const k=d.reverse?21-i:i+1;return v===n?[k===21?'Bull':'D'+k]:[]}).slice(0,3).join(', ');
 return d.score+' · piek '+d.peak+(max===min?' · elk vak '+max+' raak':' · sterk '+names(max)+' · zwak '+names(min));
}
const combo95=el63('select');combo95.id='combo95';combo95.setAttribute('aria-label','Tweede doelvak');
combo95.add(new Option('Eén doelvak',''));
for(const hit of uNames())if(hit!=='Mis')combo95.add(new Option('Afwisselen met '+hit,hit));
$('uTarget').after(combo95);
const share95=button30('Link kopiëren',async()=>{
 try{
  const code=encode52(Number($('customTarget').value),Number($('customAttempts').value));
  const link=location.origin+location.pathname+'#finish='+encodeURIComponent(code);
  try{await navigator.clipboard.writeText(link);$('challengeStatus52').textContent='Link gekopieerd.';}
  catch{prompt('Kopieer deze link',link);}
 }catch(e){$('challengeStatus52').textContent=e.message;}
});
$('challengeMake52').after(share95);
if(location.hash.startsWith('#finish=')){
 try{
  const c=decode52(decodeURIComponent(location.hash.slice(8)));
  openLibrary('custom');$('customTarget').value=c.target;$('customAttempts').value=c.attempts;
 }catch{$('challengeStatus52').textContent='Ongeldige link.';}
}

function insights10(){
 const {count,advice,sections}=breakdown10(coach22.logs);
 const d=dialog63('Mijn vorm',count+' X01-legs uit je lokale wedstrijdlogboek');
 d.classList.add('panel10');
 d.append(el63('p',advice,'tip10'),button30('Vergelijk periodes en tegenstanders',history12));
 const records=el63('details');records.append(el63('summary','Mijlpalen'));
 const legs=coach22.logs.filter(r=>r.kind==='x01'),total=readLocal(storageKey()+'-legs87',0);
 for(const [title,ok] of [['Eerste 180',history.some(r=>r.maxes>0)],['Big Fish',history.some(r=>r.finish===170)],['501 in 15 pijlen of minder',legs.some(r=>r.win&&r.start===501&&r.darts<=15)],['100+ gemiddeld in een 501-leg',legs.some(r=>r.start===501&&r.darts>=9&&3*r.score/r.darts>=100)],['100 gewonnen wedstrijden',legs.filter(r=>r.matchEnd31&&r.win).length>=100],['1.000 legs',total>=1000]]){
   records.append(el63('p',(ok?'★  ':'☆  ')+title,ok?'earned10':'muted'));
 }
 records.append(el63('small','Gebaseerd op de bewaarde resultaten op dit apparaat.'));d.append(records);
 for(const [name,rows] of sections){
  if(!rows.length)continue;
  const panel=el63('details');panel.open=name==='Vorm';panel.append(el63('summary',name));
  for(const [field,value] of rows){
   const line=el63('div',undefined,'row10');
   line.append(el63('span',field),el63('strong',value));panel.append(line);
  }
  d.append(panel);
 }
 const plan=el63('details');plan.append(el63('summary','Mijn trainingsweek'));
 const focus=advice.includes('finishfase')?'121':'score';
 for(const [day,id,title] of [['Ma','score','Scoring'],['Di','bob','Bob’s 27'],['Wo',focus,focus==='121'?'121':'Scoring'],['Do','clock22','Around the Clock'],['Vr','121','121'],['Za','x01','Wedstrijd'],['Zo','daily','Daguitdaging']]){
  plan.append(button30(day+'   ·   '+title,()=>{d.close();openLibrary(id);}));
 }
 d.append(plan,button30('Sluiten',()=>d.close(),'primary'));d.showModal();
}
statsPages63[0].prepend(button30('Mijn vorm en trainingsweek',insights10,'primary insight10'));
const design10=el63('section',undefined,'studioSection');
design10.append(el63('h3','Arena 10.0'));
function choice10(key,title,options,initial){
 const pick=el63('select');
 for(const [id,label] of options)pick.add(new Option(label,id));
 function refresh(){pick.value=settings30[key]??initial;document.documentElement.dataset[key]=pick.value;}
 pick.onchange=()=>{settings30[key]=pick.value;save30();refresh();};
 design10.append(label30(title,pick));refresh();return refresh;
}
const reload10=[
 choice10('palette12','App-thema',[['gold','Gold'],['oled','OLED zwart'],['neon','Neon'],['classic','Classic']],'gold'),
 choice10('next12','Volgende leg',[['1000','Na 1 seconde'],['2000','Na 2 seconden'],['4000','Na 4 seconden'],['manual','Handmatig']],'2000'),
 choice10('font12','Tekstgrootte menu',[['normal','Standaard'],['large','Groot']],'normal'),
 choice10('surface10','Scorebord',[['arena','Arena'],['oled','OLED zwart'],['classic','Klassiek']], 'arena'),
 choice10('size10','Weergave',[['normal','Uitgebreid'],['compact','Compact']],'normal'),
 choice10('double10','Dartbot bij 50 over',[['16','18 → D16'],['20','10 → D20']],'16')
];
for(const [key,title] of [['full10','Automatisch volledig scherm bij de wedstrijdstart']]){
 const input=el63('input');input.type='checkbox';input.onchange=()=>{settings30[key]=input.checked;save30();};
 design10.append(label30(title,input));const refresh=()=>input.checked=!!settings30[key];reload10.push(refresh);refresh();
}
lookPage63.prepend(design10);
const load10=load30;load30=function(){load10();reload10.forEach(fn=>fn());};
$('uBotStyle').add(new Option('Spiegel · mijn gemiddelde','mirror'));

// An installed app may stay open across deployments. Never interrupt a leg.
if('serviceWorker' in navigator){
 const initialWorker101=navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!initialWorker101||document.getElementById('update101'))return;
  const refresh=button30('Nieuwe versie beschikbaar · Herladen',()=>{if(unsaved151.size){saveWarning151();return;}location.reload();},'primary');
  refresh.id='update101';panel90.append(refresh);
 });
 let checked101=0;
 document.addEventListener('visibilitychange',async()=>{
  if(document.hidden||Date.now()-checked101<60000||!navigator.onLine)return;
  checked101=Date.now();
  try{const reg=await navigator.serviceWorker.getRegistration();await reg?.update();}catch{}
 });
}

// 11.0: the existing match fields remain the source of truth.
const setup11=$('unifiedSettings');
// Keep the internal average selector available for career and tournament fixtures.
if(!$('uBotLevel').querySelector('option[value=custom]')){const custom=new Option('Intern niveau','custom');custom.hidden=true;$('uBotLevel').add(custom);}
const player11=$('uOppLabel').closest('.studioSection'),game11=$('uStartLabel').closest('.studioSection'),format11=$('uLegLabel').closest('.studioSection'),extra11=$('uInLabel').closest('.studioSection');
player11.classList.add('players11');game11.classList.add('rules11');format11.classList.add('format11');extra11.classList.add('extras11');
setup11.prepend(player11,game11,format11,extra11);
game11.append($('uOutLabel'));
const roster11=el63('div',undefined,'roster11');
player11.querySelector('h3').after(roster11);
$('uOppLabel').classList.add('source11');$('uNameLabel').classList.add('source11');$('uOtherLabel').classList.add('source11');
$('uBotLabel').classList.add('botLevel11');
function changed11(id,value){const e=$(id);e.value=String(value);e.dispatchEvent(new Event('change',{bubbles:true}));}
function rosterCard11(name,role,action,avatar){
 const card=button30('',action,'playerCard11'),icon=el63('span',avatar,'avatar11'),desc=el63('span',undefined,'playerText11');
 desc.append(el63('strong',name),el63('small',role));card.append(icon,desc,el63('span','›','chevron11'));return card;
}
function nameDialog11(own,type='friend'){
 const d=dialog63(own?'Jouw speler':'Speler toevoegen');
 d.classList.add('goldDialog11');
 const input=el63('input');input.maxLength=24;input.required=true;input.placeholder='Naam of bijnaam';input.value=own?($('uName').value||nickname()||'Jij'):'';
 const list=el63('div',undefined,'pickList11');
 function choose(name){
   if(!name.trim()){input.setCustomValidity('Vul een naam in.');input.reportValidity();return;}
   if(!own){$('uOpp').value=type;$('uOther').value=name.trim();$('botProfile30').value='';const key=storageKey()+'-recentPlayers11';writeLocal(key,[...new Set([name.trim(),...readLocal(key,[])])].slice(0,20));}
   else $('uName').value=name.trim();
   saveMatchPrefs23();configureU();rememberSetup12();d.close();
 }
 const recent=coach22.logs.filter(r=>r.kind==='x01'&&r.botTarget==null&&r.opponent&&r.opponent!=='Solo').map(r=>r.opponent);
 const names=[...new Set([...readLocal(storageKey()+'-recentPlayers11',[]),...(prefs.opponents||[]),...recent])].filter(n=>typeof n==='string').slice(0,20);
 function filter(){list.replaceChildren();if(!own)for(const name of names.filter(n=>n.toLowerCase().includes(input.value.toLowerCase())))list.append(rosterCard11(name,'Lokaal opgeslagen',()=>choose(name),name.slice(0,2).toUpperCase()));}
 const form=el63('form');form.append(label30(own?'Naam':'Zoek of voeg een gast toe',input));
 const enter=button30(own?'Opslaan':'Speler gebruiken',null,'primary');enter.type='submit';form.append(enter);form.onsubmit=e=>{e.preventDefault();choose(input.value);};
 input.oninput=()=>{input.setCustomValidity('');filter();};filter();
 d.append(form,list,button30('Terug',()=>d.close()));d.showModal();
}
function choosePlayer11(){
 const d=dialog63(tr23('Tegenstander kiezen','Choose opponent'));d.classList.add('goldDialog11');
 const pick=(name,role,icon,fn)=>d.append(rosterCard11(name,role,()=>{d.close();fn();},icon));
 if($('uKind').value!=='cricket')pick('Solo','Alleen trainen','1',()=>changed11('uOpp','solo'));
 pick('Dartbot','Kies een niveau','DV',()=>{$('uOther').value=prefs.botName||'Dartbot';$('botProfile30').value='';changed11('uOpp','bot');});
 pick('Lokale speler','Vriend of gast','+',()=>nameDialog11(false));
 d.append(button30('Annuleren',()=>d.close()));d.showModal();
}
function paintRoster11(){
 const target=$('uKind').value==='target',solo=target||$('uOpp').value==='solo',bot=$('uOpp').value==='bot';
 const own=$('uName').value||nickname()||'Jij',other=$('uOther').value||(bot?'Dartbot':'Gast');
 const player=(name,i,role,action)=>{
   const wrap=el63('div',undefined,'seat12'),card=rosterCard11(name,role,action,i&&bot?'DV':name.slice(0,2).toUpperCase());
   const icon=card.querySelector('.avatar11');
   if(!i&&settings30.avatar40){const img=el63('img');img.src=settings30.avatar40;img.alt='';icon.replaceChildren(img);}
   if(!solo&&$('uStarter').value===String(i)){wrap.classList.add('first12');card.title='Begint de wedstrijd';}
   wrap.append(card);return wrap;
 };
 roster11.replaceChildren(player(own,0,tr23('Mijn profiel','My profile'),()=>nameDialog11(true)));
 if(!solo){
  const row=player(other,1,bot?($('uKind').value==='x01'?(uCheck('uAutoBot')?'Automatisch':($('uBotLevel').value==='custom'?$('uCustomAvg').value:15+5*Number($('uBotLevel').value))+' gem.'):tr23('Niveau ','Level ')+$('uBotLevel').value):tr23('Gast','Guest'),choosePlayer11);
  row.classList.add('other11');
  const remove=button30('×',()=>{
   const old=$('uOpp').value,oldName=$('uOther').value,kind=$('uKind').value;
   if(kind==='cricket'){choosePlayer11();return;}
   changed11('uOpp','solo');
   notice12(tr23('Speler verwijderd','Player removed'),()=>{if($('uKind').value===kind&&$('uOpp').value==='solo'){$('uOther').value=oldName;changed11('uOpp',old);}});
  },'remove11');
  remove.setAttribute('aria-label',tr23('Verwijder ','Remove ')+other);
  if($('uKind').value!=='cricket')row.append(remove);
  roster11.append(row);
 }else if(!target){const add=rosterCard11(tr23('Toevoegen','Add'),tr23('Speler of bot','Player or bot'),choosePlayer11,'+');add.classList.add('add11');roster11.append(add);}
 const options=$('uStarter').options;options[0].textContent=own;options[1].textContent=other;
}
const configure11=configureU;
configureU=function(){configure11();paintRoster11();};
for(const id of ['uName','uOther'])$(id).addEventListener('input',paintRoster11);
for(const [id,format] of [['uLegs','uFormat'],['uSets','uSetFormat63']]){
 const input=$(id),label=input.closest('label'),row=el63('div',undefined,'step11');
 function step(delta){const n=Math.max(1,Math.min(+input.max,Number(input.value)+( $(format).value==='best'&&Number(input.value)%2?2:1)*delta));changed11(id,$(format).value==='best'&&n%2===0?Math.max(1,n-1):n);}
 input.before(row);row.append(button30('−',()=>step(-1)),input,button30('+',()=>step(1)));
 row.firstChild.setAttribute('aria-label','Minder '+(id==='uLegs'?'legs':'sets'));row.lastChild.setAttribute('aria-label','Meer '+(id==='uLegs'?'legs':'sets'));
}
const setSwitch11=el63('input');setSwitch11.type='checkbox';setSwitch11.checked=Number($('uSets').value)>1;
const setsRow11=label30('Met sets spelen',setSwitch11);setsRow11.id='sets12';format11.append(setsRow11);
const setLabel11=$('uSets').closest('label'),setFormat11=$('uSetFormat63').closest('label');
format11.append(setFormat11,setLabel11);
setSwitch11.onchange=()=>{changed11('uSets',setSwitch11.checked?3:1);};
const cfgSets11=configureU;configureU=function(){cfgSets11();const visible=$('uKind').value==='x01'&&$('uOpp').value!=='solo';setSwitch11.checked=Number($('uSets').value)>1;setsRow11.hidden=!visible;setLabel11.hidden=!visible||!setSwitch11.checked;setFormat11.hidden=setLabel11.hidden;};
for(const id of ['uKind','uOpp','uFormat','uSets','uSetFormat63'])$(id).addEventListener('change',()=>configureU());
configureU();
const update11=button30('Nieuw in Gold Edition 12.2',()=>{
 const d=dialog63('Gold Edition 12.2');
 for(const line of ['Nieuw: compact Spelen-menu met profiel en 501-gemiddelde','Nieuw: Road to 10 met eigen doel en minpunten','Vijf hoofdknoppen en een compact mobiel menu','Automatische focus tijdens wedstrijden en trainingen','Grotere scores met de legstand links van de naam','Rustige invoer, bestaande statistieken en instellingen bereikbaar via Opties'])d.append(el63('p',line));
 d.append(button30('Sluiten',()=>d.close(),'primary'));d.showModal();
});
appPage63.prepend(update11);

// 12.0 — share the existing match fields, stored players and match history.
function notice12(text,undo){
 document.querySelector('.notice12')?.remove();
 const box=el63('div',text,'notice12');box.setAttribute('role','status');
 if(undo)box.append(button30(tr23('Herstel','Undo'),()=>{box.remove();undo();}));
 (document.querySelector('dialog[open]:last-of-type')||document.fullscreenElement||document.body).append(box);
 setTimeout(()=>box.remove(),undo?5000:1800);
}
const start12=$('uStartGame').parentElement;
const summary12=el63('small',undefined,'summary12');
start12.prepend(summary12);
const bot12=$('uBotLevel'),botRow12=el63('div',undefined,'step11');
bot12.before(botRow12);
for(const n of [-1,1]){
 const btn=button30(n<0?'−':'+',()=>{$('uAutoBot').checked=false;botSelect30.value='';changed11('uBotLevel',Math.min(15,Math.max(1,(Number(bot12.value)||5)+n)));});
 btn.setAttribute('aria-label',n<0?'Lager botniveau':'Hoger botniveau');botRow12.append(btn);if(n<0)botRow12.append(bot12);
}
for(const option of $('uOut').options){option.title=option.textContent;option.textContent=option.textContent.split(' · ')[0];}
bot12.addEventListener('change',()=>{if(bot12.value!=='custom'){$('uAutoBot').checked=false;botSelect30.value='';configureU();saveMatchPrefs23();}});
const rule12=$('unifiedPanel').querySelector('.studioRules');
extra11.append(rule12);
const kind12=$('uKind').closest('label');extra11.querySelector('summary').after(kind12);
game11.querySelector('h3').textContent='Spelregels';
format11.querySelector('h3').textContent='Wedstrijdvorm';
$('uFormatLabel').firstChild.textContent='Speel tot';
$('uLegLabel').firstChild.textContent='Legs';
$('uSetLabel').firstChild.textContent='Sets';
$('uOutLabel').firstChild.textContent='Uitgooien';
$('uStarterLabel').firstChild.textContent='Wie begint?';
const reset12=button30('Standaardregels herstellen',()=>{
 for(const [id,value] of Object.entries({uStart:501,uIn:'straight',uOut:'double',uLegs:3,uSets:1,uFormat:'first',uSetFormat63:'first',uStarter:'0',uInput:'number'}))$(id).value=value;
 $('uHandicap').checked=false;$('uAutoBot').checked=false;configureU();saveMatchPrefs23();notice12('Standaardregels hersteld');
});
extra11.append(reset12);
const updateSetup12=configureU;
for(const [id,n] of [['uFormat','uLegs'],['uSetFormat63','uSets']])$(id).addEventListener('change',()=>{
 const field=$(n),v=+field.value;
 if($(id).value==='best'&&v%2===0)changed11(n,Math.min(v+1,+field.max));
 else if(v>+field.max)changed11(n,field.max);
});

configureU=function(){
 updateSetup12();
 const x=$('uKind').value==='x01',solo=$('uOpp').value==='solo'||$('uKind').value==='target';
 reset12.hidden=!x;format11.hidden=solo;
 const title=$('unifiedTitle').textContent;
 if(!$('unifiedPanel').hidden&&!$('lab').hidden&&!$('unifiedPanel').classList.contains('playing22'))$('labPageTitle').textContent=title;
 const output=[x?(startScore40()||'…'):title];
 if(x)output.push($('uOut').selectedOptions[0].textContent.split(' · ')[0]);
 if(!solo){
  try{
   const legs=format63($('uFormat').value,$('uLegs').value);
   const sets=x?format63($('uSetFormat63').value,$('uSets').value,9):{win:1};
   output.push(legs.label+(sets.win>1?' · '+sets.label+' sets':''));
   $('uFormatHint').textContent=tr23('Maximaal ','Up to ')+(legs.win*2-1)*(sets.win*2-1)+' legs';
  }catch(e){$('uFormatHint').textContent=e.message;}
 }else output.push('Solo');
 summary12.textContent=output.join('  ·  ');
};
format11.append($('uFormatHint'));
for(const id of ['uLegs','uSets','uCustomStart','uCustomAvg'])$(id).addEventListener('input',()=>configureU());
configureU();

// Multi-player games keep their original serializers and validation.
function roster12(field,limit,separator){
 const shell=el63('section',undefined,'group12'),cards=el63('div',undefined,'groupCards12');
 const read=()=>field.value.split(separator).map(v=>v.trim()).filter(Boolean);
 function write(list){field.value=list.join(separator);field.setCustomValidity('');field.dispatchEvent(new Event('input',{bubbles:true}));}
 function edit(index){
  const list=read(),d=dialog63(index<0?'Speler toevoegen':'Speler aanpassen'),input=el63('input');
  input.required=true;input.maxLength=24;input.placeholder='Naam of bijnaam';input.value=list[index]||'';
  const form=el63('form'),save=button30('Opslaan',null,'primary');save.type='submit';form.append(label30('Naam',input),save);
  form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();
   if(!name||name.includes(separator)||list.some((v,i)=>i!==index&&v.toLowerCase()===name.toLowerCase())){input.setCustomValidity('Kies een unieke naam.');input.reportValidity();return;}
   list[index<0?list.length:index]=name;write(list);d.close();
  };
  input.oninput=()=>input.setCustomValidity('');
  const choices=el63('div',undefined,'choices12');
  for(const name of [...new Set([nickname(),...readLocal(storageKey()+'-recentPlayers11',[]),...(prefs.opponents||[])])].filter(n=>n&&!list.includes(n)).slice(0,6))choices.append(button30(name,()=>{input.value=name;input.setCustomValidity('');form.requestSubmit();}));
  d.append(form,choices,button30('Annuleren',()=>d.close()));d.showModal();input.select();
 }
 function draw(){
  const list=read();cards.replaceChildren();
  list.forEach((name,i)=>{
   const wrap=el63('div',undefined,'seat12'),card=rosterCard11(name,'',()=>edit(i),name.slice(0,2).toUpperCase());
   const remove=button30('×',()=>{const after=list.filter((_,j)=>i!==j);write(after);notice12('Speler verwijderd',()=>{if(field.value===after.join(separator))write(list);});},'remove11');
   remove.setAttribute('aria-label','Verwijder '+name);
   wrap.draggable=true;wrap.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i));wrap.ondragover=e=>e.preventDefault();
   wrap.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from>=0&&from<list.length){list.splice(i,0,list.splice(from,1)[0]);write(list);}};
   wrap.append(card,remove);cards.append(wrap);
  });
  if(list.length<limit)cards.append(button30('+ Speler',()=>edit(-1),'add11'));
 }
 const bulk=el63('details');bulk.append(el63('summary','Namen als lijst'),field);
 shell.append(cards,bulk);field.oninput=draw;draw();return shell;
}
const names12=$('tournamentNames'),place12=el63('div');
names12.before(place12);place12.append(roster12(names12,16,'\n'));
const groupContext12=context86;context86=function(){return {...groupContext12(),roster12};};
function offline12(){document.documentElement.classList.toggle('offline12',!navigator.onLine);}
addEventListener('offline',offline12);addEventListener('online',offline12);offline12();
document.addEventListener('click',e=>{
 const hit=e.target.closest('button');
 if(hit&&settings30.vibration64&&!hit.closest('#uKeys,#uSubmitTotal,#turnForm,.enter25,#drillSubmit')&&navigator.vibrate)navigator.vibrate(12);
 if(e.target.matches('dialog.goldDialog11,dialog.setup95')&&e.target.open){
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
 }
});

// Filters apply to this view only. Keep the original result objects intact.
function history12(){
 const d=dialog63('Mijn X01-vorm','Gebaseerd op je bewaarde legs op dit apparaat.');
 d.classList.add('panel10');
 const rows=coach22.logs.filter(r=>r.kind==='x01'&&r.darts&&Number.isFinite(r.score));
 const period=el63('select'),opponent=el63('select'),body=el63('section');
 for(const [id,title] of [['all','Alle datums'],['today','Vandaag'],['yesterday','Gisteren'],[7,'Laatste 7 dagen'],[30,'Laatste 30 dagen'],[365,'Laatste 365 dagen']])period.add(new Option(title,id));
 opponent.add(new Option('Iedereen',''));
 for(const name of new Set(rows.map(r=>r.opponent).filter(Boolean)))opponent.add(new Option(name,name));
 const date=r=>{if(r.timestamp10)return new Date(r.timestamp10);const [dd,mm,yyyy]=String(r.date).split(/[-/]/);return new Date(+yyyy,+mm-1,+dd);};
 const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 const line=(name,value)=>{const row=el63('div',undefined,'row10');row.append(el63('span',name),el63('strong',String(value)));body.append(row);};
 function draw(){
  const data=rows.filter(r=>{
   const age=day(new Date())-day(date(r)),v=period.value;
   return (!opponent.value||r.opponent===opponent.value)&&(v==='all'||(v==='today'?age===0:v==='yesterday'?age===1:age>=0&&age<Number(v)));
  });
  body.replaceChildren();
  if(!data.length){body.append(el63('p','Geen legs in deze selectie.'));return;}
  const avg=r=>3*r.score/r.darts,sorted=[...data].sort((a,b)=>avg(b)-avg(a));
  const result=r=>avg(r).toFixed(2)+' · '+r.date;
  const {sections}=breakdown10(data);
  line('Legs',data.length);line('Gemiddelde',sections[0][1][0][1]);line('Eerste negen',sections[0][1][1][1]);
  line('Beste gemiddelde',result(sorted[0]));line('Laagste gemiddelde',result(sorted.at(-1)));
  const visits=data.flatMap(r=>r.visits||[]),freq=new Map(),finishes=new Map(),monthly=new Map();
  let best=0,run=0;
  for(const r of [...data].reverse()){
   for(const v of r.visits||[]){
    if(v.bust){run=0;continue;}best=Math.max(best,++run);
    if(Number.isFinite(v.score))freq.set(v.score,(freq.get(v.score)||0)+1);
   }
   if(r.win&&r.checkout>0)finishes.set(r.checkout,(finishes.get(r.checkout)||0)+1);
   const name=date(r).toLocaleDateString('nl-NL',{month:'long',year:'numeric'});
   monthly.set(name,(monthly.get(name)||0)+(r.visits||[]).filter(v=>v.score===180&&!v.bust).length);
  }
  if(visits.length){
   const common=[...freq].sort((a,b)=>b[1]-a[1])[0];
   if(common)line('Meest gegooid',common[0]+' · '+common[1]+'×');
   line('Beurten zonder bust op rij',best);line('180’s',visits.filter(v=>v.score===180&&!v.bust).length);
  }
  for(const [title,entries] of [['Finishes',[...finishes].sort((a,b)=>b[0]-a[0])],['180’s per maand',[...monthly].reverse()]]){
   if(!entries.length)continue;
   const details=el63('details');details.append(el63('summary',title));
   for(const [key,n] of entries)details.append(el63('p',key+' · '+n+'×'));body.append(details);
  }
 }
 period.onchange=opponent.onchange=draw;
 d.append(label30('Periode',period),label30('Tegenstander',opponent),body,button30('Sluiten',()=>d.close(),'primary'));draw();d.showModal();
}

// Keep per-game preferences separate from the cross-game quick-start snapshot.
const pageOpen12=openLibrary;
let menuReturn12;
openLibrary=function(id){
 if(tools51.locked())return;
 if(!$('modes').hidden&&$('modes').getClientRects().length){
  menuReturn12={section:librarySection52,category:menuCategory63,q:$('librarySearch').value,star:onlyFavorites22,top:window.scrollY,trainingQuery:$('practiceSearch151')?.value||''};
 }else menuReturn12=null;
 const kind={x01:'x01',clock22:'clock',cricket22:'cricket',target22:'target'}[id];
 if(kind){
  const saved=readLocal(storageKey()+'-setup12-'+kind,null);
  if(saved&&saved.uKind===kind){
   for(const key of matchPrefIds23){
    if(!Object.hasOwn(saved,key))continue;
    const field=$(key);
    if(!field)continue;
    if(field.type==='checkbox')field.checked=!!saved[key];
    else if(field.tagName!=='SELECT'||[...field.options].some(o=>o.value===String(saved[key])))field.value=saved[key];
   }
  }
 }
 if(id==='501'&&$('uOpp').value==='friend')$('uOther').value=prefs.botName||'Dartbot';
 return pageOpen12(id);
};
function rememberSetup12(){
 const kind=$('uKind').value;
 if($('unifiedPanel').classList.contains('playing22')||$('unifiedPanel').hidden||$('lab').hidden)return;
 const data={};for(const id of matchPrefIds23)data[id]=$(id).type==='checkbox'?$(id).checked:$(id).value;
 writeLocal(storageKey()+'-setup12-'+kind,data);
}
for(const id of matchPrefIds23)$(id).addEventListener('change',rememberSetup12);
$('uStartGame').addEventListener('click',rememberSetup12,true);
$('labBack').onclick=()=>{
 if(!menuReturn12){navigate('home');return;}
 const from=menuReturn12;menuReturn12=null;
 navigate(from.section==='practice'?'practice52':'play52');
 menuCategory63=from.category;onlyFavorites22=from.star;$('librarySearch').value=from.q;
 $('favoriteQuick').textContent=from.star?tr23('Alle games','All games'):tr23('Favorieten','Favorites');
 renderLibrary();const search=$('practiceSearch151');if(search&&from.trainingQuery){search.value=from.trainingQuery;search.dispatchEvent(new Event('input'));}requestAnimationFrame(()=>window.scrollTo(0,from.top));
};
let edge12=null;
document.addEventListener('touchstart',e=>{
 const t=e.touches[0];edge12=e.touches.length===1&&t.clientX<22&&!$('lab').hidden&&!$('unifiedPanel').hidden&&!$('unifiedPanel').classList.contains('playing22')&&!document.querySelector('dialog[open]')?t:null;
},{passive:true});
document.addEventListener('touchend',e=>{
 const t=e.changedTouches[0];if(edge12&&t.clientX-edge12.clientX>90&&Math.abs(edge12.clientY-t.clientY)<40)$('labBack').click();edge12=null;
},{passive:true});

// 12.1 focus presentation only: match state, preferences and storage remain unchanged.
const mainNav121=document.querySelector('.top nav');
gear87.id='moreNav121';
gear87.classList.add('nav');
const moreIcon121=el63('span');moreIcon121.append(icon90('gear'));
gear87.replaceChildren(moreIcon121,document.createTextNode(tr23('Meer','More')));
mainNav121.append(gear87);
$('careerNav52').classList.add('hiddenNav63');
$('statsNav').lastChild.textContent=tr23('Statistieken','Stats');
$('appLanguage').addEventListener('change',()=>{gear87.lastChild.textContent=tr23('Meer','More');$('statsNav').lastChild.textContent=tr23('Statistieken','Stats');});
const previousMark121=markNav52;
markNav52=function(id){
 previousMark121(id);
 const more=!['homeNav','trainNav','practiceNav52','statsNav'].includes(id);
 gear87.classList.toggle('active',more);
 if(more)gear87.setAttribute('aria-current','page');else gear87.removeAttribute('aria-current');
};
const focusPanels121=['uGame','gamePanel','extraActive','drillActive'].map($).filter(Boolean);
let focused121=null;
const focusHead121=new Map();
for(const panel of focusPanels121.slice(1)){
 const header=el63('div',undefined,'focusHeader121');
 const title=el63('b','Training');
 const menu=button30('Opties',()=>{
   const expanded=panel.classList.toggle('focusOptions121');
   menu.textContent=expanded?'Focusmodus':'Opties';
   menu.setAttribute('aria-expanded',String(expanded));
 });
 menu.setAttribute('aria-expanded','false');
 header.append(title,menu);panel.prepend(header);focusHead121.set(panel,{title,menu});
}
function focusUpdate121(){
 const panel=focusPanels121.find(e=>e.getClientRects().length&&!e.closest('[hidden]'));
 if(panel!==focused121){
   if(focused121){
    focused121.classList.remove('focusScreen121','focusOptions121');
    const old=focusHead121.get(focused121);
    if(old){old.menu.textContent='Opties';old.menu.setAttribute('aria-expanded','false');}
   }
   focused121=panel;
   document.body.classList.toggle('focus121',!!panel);
   if(panel){panel.classList.add('focusScreen121');panel.scrollTop=0;}
 }
 if(panel&&focusHead121.has(panel)){
  const title=focusHead121.get(panel).title;
  const name=panel.id==='gamePanel'?$('gameTitle').textContent:panel.id==='extraActive'?entry21(activeExtra)?.[1]:$('drillKind')?.selectedOptions[0]?.textContent;
  if(name&&title.textContent!==name)title.textContent=name;
 }
}
let focusFrame121=0;
const focusObserver121=new MutationObserver(()=>{
 if(!focusFrame121)focusFrame121=requestAnimationFrame(()=>{focusFrame121=0;focusUpdate121();});
});
for(const el of focusPanels121){
 for(let parent=el;parent&&parent!==document.body;parent=parent.parentElement)focusObserver121.observe(parent,{attributes:true,attributeFilter:['hidden','class','style']});
}
focusUpdate121();

// 12.2 Clean menu. Existing routes, dialogs, player setup and save keys are reused.
import {average501,roadSettings,roadRun,roadHit,roadUndo} from './clean122.js';
const clean122=el63('section',undefined,'clean122');
panel90.prepend(clean122);
const profile122=el63('div',undefined,'profile122'),avatar122=button30('',()=>{$('profileNav').click();profileShow63(0);},'avatar122'),name122=el63('div',undefined,'name122'),avg122=el63('div',undefined,'avg122');
avatar122.setAttribute('aria-label','Profiel / Profile');
const photo122=el63('img');photo122.alt='';avatar122.append(photo122);
profile122.append(avatar122,name122,avg122);
const main122=el63('div',undefined,'main122'),resumeSlot122=el63('section',undefined,'resumeSlot122');
resumeSlot122.append(resume87);
clean122.append(profile122,resumeSlot122,main122);
function row122(title,icon,fn,accessible=false){
 const b=button30('',fn,'row122');
 const mark=el63('span',undefined,'icon122');
 if(paths90[icon])mark.append(icon90(icon));else mark.textContent=icon;
 b.append(mark,el63('strong',title),el63('span','›','arrow122'));if(accessible)b.setAttribute('aria-label',title);return b;
}
function list122(items){const list=el63('div',undefined,'list122');list.append(...items);return list;}
function section122(root,title,items){root.append(el63('h2',title,'label122'),list122(items));}
function card122(title,icon,fn,primary=false){
 const b=button30('',fn,'card122'+(primary?' primary':'')),mark=el63('span',undefined,'icon122');
 if(paths90[icon])mark.append(icon90(icon));else mark.textContent=icon;
 b.append(mark,el63('strong',title));return b;
}
function cleanProfile122(){
 const a=average501(history,coach22.logs),source=settings30.avatar40||'./icon192.png';
 if(photo122.getAttribute('src')!==source)photo122.src=source;
 name122.replaceChildren(el63('strong',nickname()||tr23('Gastspeler','Guest player')),el63('small',tr23('Mijn profiel','My profile')));
 avg122.replaceChildren(el63('strong',a.average===null?'—':a.average.toLocaleString(isEn23()?'en':'nl',{minimumFractionDigits:2,maximumFractionDigits:2})),el63('small',tr23('501-gemiddelde','501 average')));
 avg122.title=a.legs+' '+tr23('bekende 501-legs','known 501 legs')+(a.unknown?' · '+a.unknown+' '+tr23('oude legs zonder bekende startscore','old legs with unknown start score'):'');
 if(a.unknown)avg122.append(el63('small',a.legs+' '+tr23('bekende legs','known legs')));
 avg122.setAttribute('aria-label',avg122.textContent+' · '+avg122.title);
}
function landing122(){
 const t=tr23;
 cleanProfile122();main122.replaceChildren(el63('h1',t('Spelen','Play')));
 const grid=el63('div',undefined,'cards122');
 grid.append(card122(t('Lokaal spelen','Play local'),'play',()=>navigate('play52'),true),card122(t('Online spelen','Play online'),'↗',()=>online87()),card122(t('Trainingsgames','Training games'),'train',()=>navigate('practice52')));
 main122.append(grid);
 section122(main122,t('Competitie','Competition'),[row122(t('Carrière','Career'),'cup',()=>career50.open()),row122(t('Toernooien','Tournaments'),'cup',()=>familyOpen63(gameFamilies63.find(f=>f[0]==='tournament63'))),row122(t('WK spelen','World championship'),'cup',world87)]);
 section122(main122,t('Mijn DartVibesNL','My DartVibesNL'),[row122(t('Statistieken','Statistics'),'stats',()=>navigate('stats')),row122(t('Instellingen','Settings'),'gear',()=>navigate('profile'))]);
 const more=el63('details',undefined,'more122');
 more.append(el63('summary',t('Meer opties','More options')),list122([
 row122(t('Snel potje 501','Quick 501'),'play',()=>openLibrary('501')),row122(t('Daguitdaging','Daily challenge'),'train',()=>openLibrary('daily')),
 row122(t('Mijn coach','My coach'),'stats',coach90),row122(t('Zoeken','Search'),'find',()=>search61.click()),row122(t('Volledig scherm','Fullscreen'),'full',()=>$('homeFullscreen60').click())
 ]));main122.append(more);
}
const refresh122=refresh87;
refresh87=function(){refresh122();cleanProfile122();};
const nav122=navigate;
navigate=function(page){
 if(page==='playLanding122'){if(tools51.locked())return;nav122('home');markNav52('trainNav');return;}
 return nav122(page);
};
$('trainNav').onclick=()=>navigate('playLanding122');
let extended122=false;
const library122=renderLibrary;
renderLibrary=function(){
 const play=librarySection52==='play',practice=librarySection52==='practice';
 const modeRoot=$('modes'),root=$('gameLibrary');
 const simple=(play||practice)&&!extended122&&!onlyFavorites22&&!$('librarySearch').value.trim();
 modeRoot.classList.toggle('cleanMenu122',simple);
 if(!simple)return library122();
 modeRoot.classList.remove('categoryOverview26','categoryList26');
 root.replaceChildren();$('libraryTabs').replaceChildren();
 $('libraryHeading52').textContent=play?tr23('Lokaal spelen','Play local'):tr23('Trainingsgames','Training games');
 root.append(button30(tr23('‹ Spelen','‹ Play'),()=>navigate('playLanding122'),'back122'));
 const family=id=>gameFamilies63.find(f=>f[0]===id);
 const game=(id,icon,title)=>{const b=row122(title||variantName63(id),icon,()=>openLibrary(id));b.dataset.game=id;return b;};
 if(play){
  root.append(list122([game('x01','501','X01'),game('cricket22','×','Cricket / Tactics'),game('clock22','20','Around the Clock'),
   row122(tr23('Groepsspellen','Group games'),'♟',()=>{const f=family('party8');familyOpen63([...f.slice(0,5),[...f[5],...family('party63')[5]]]);}),
   game('decathlon86','10','DartVibes Tienkamp'),row122(tr23('Scenario & uitdagingen','Scenarios & challenges'),'↗',()=>familyOpen63(family('scenario63')))]));
 }else{
  const quick=[['121','121','121 Challenge'],['170','170','Big Fish 170'],['road122','10','Road to 10'],['clock22','20','Around the Clock'],['bob','27','Bob’s 27'],['jdc','JDC','JDC Challenge'],['score','180',tr23('Scoring','Scoring')]];
  root.append(list122(quick.map(([id,icon,title])=>game(id,icon,title))));
  const used=new Set(quick.map(x=>x[0]));
  const items=[];
  for(const f of gameFamilies63.filter(v=>v[1]!=='play')){
   for(const id of f[5]){
    if(used.has(id))continue;used.add(id);items.push(game(id,f[2],variantName63(id)));
   }
  }
  const more=el63('details',undefined,'more122');more.append(el63('summary',tr23('Alle overige trainingen','All other training games')),list122(items));root.append(more);
 }
 root.append(button30(tr23('Alle spellen, zoeken & favorieten','All games, search & favourites'),()=>{extended122=true;renderLibrary();},'sub122'));
};
const navigation122=navigate;
navigate=function(page){
 if(['home','play52','practice52','playLanding122'].includes(page))extended122=false;
 const result=navigation122(page);
 if(!$('modes').hidden&&$('modes').classList.contains('cleanMenu122'))$('libraryHeading52').textContent=librarySection52==='play'?tr23('Lokaal spelen','Play local'):tr23('Trainingsgames','Training games');
 return result;
};
const language122=setLanguage23;setLanguage23=function(lang){language122(lang);landing122();};
const avatarRefresh122=avatarRefresh40;avatarRefresh40=function(){avatarRefresh122();cleanProfile122();};
landing122();
const roadOpen122=openLibrary;
openLibrary=function(id){if(id==='road122'){if(!tools51.locked())roadDialog122();return;}return roadOpen122(id);};
function roadDialog122(preset=null){
 const key=storageKey()+'-road122',stored=readLocal(key,{});
 let data={settings:roadSettings(stored?.settings),active:stored?.active||null,results:Array.isArray(stored?.results)?stored.results:[]};
 if(preset&&!data.active)data.settings=roadSettings({...data.settings,number:preset.number,goal:preset.goal});
 const d=dialog63('Road to 10');
 d.classList.add('road122');const area=el63('div');d.append(area);
 const save=()=>{if(!writeLocal(key,data))notice12(tr23('Opslaan mislukt','Unable to save'));};
 function setup(){
  area.replaceChildren();
  const number=el63('select');number.setAttribute('aria-label',tr23('Doelvak','Target'));for(let i=20;i>=1;i--)number.add(new Option(i,i));number.value=data.settings.number;
  const goal=el63('input');goal.type='number';goal.min='10';goal.max='1000';goal.step='1';goal.value=data.settings.goal;
  const neg=el63('input');neg.type='checkbox';neg.checked=data.settings.negative;
  area.append(label30(tr23('Doelvak','Target'),number),label30(tr23('Doelpunten','Target points'),goal),label30(tr23('Onder nul toegestaan','Allow negative points'),neg),
  button30(tr23('Start training','Start training'),()=>{
   if(!goal.checkValidity()||!goal.value){goal.reportValidity();return;}
   data.settings=roadSettings({number:number.value,goal:goal.value,negative:neg.checked});data.active=roadRun(data.settings);save();draw();
  },'primary'));
  if(data.results.length)area.append(el63('p',tr23('Laatste training: ','Last training: ')+data.results[0].darts+' '+tr23('pijlen','darts')));
  area.append(button30(tr23('Sluiten','Close'),()=>d.close()));
 }
 function draw(){
  const run=data.active;if(!run){setup();return;}
  area.replaceChildren(el63('p',tr23('Doelvak','Target')+' '+run.number+' · '+tr23('Doel','Goal')+' '+run.goal),el63('strong',String(run.points),'roadScore122'),el63('p',run.hits.length+' '+tr23('pijlen','darts')));
  const grid=el63('div',undefined,'roadKeys122');
  for(const [label,hit] of [['Single +1',1],[tr23('Dubbel +2','Double +2'),2],['Triple +3',3],[tr23('Mis −1','Miss −1'),-1]]){
   const b=button30(label,()=>{data.active=roadHit(run,hit);save();draw();});b.disabled=run.done;grid.append(b);
  }
  area.append(grid);
  const undo=button30(tr23('Vorige pijl','Undo dart'),()=>{data.active=roadUndo(run);save();draw();});undo.disabled=!run.hits.length;area.append(undo);
  if(run.done)area.append(el63('p',tr23('Doel bereikt!','Goal reached!')),button30(tr23('Training afronden','Complete training'),()=>{
   data.results=[{date:new Date().toISOString(),number:run.number,goal:run.goal,points:run.points,darts:run.hits.length},...data.results].slice(0,250);data.active=null;save();setup();if(!$('stats').hidden)stats();
  },'primary'));
  area.append(button30(tr23('Pauzeren & sluiten','Pause & close'),()=>{save();d.close();}),button30(tr23('Opnieuw instellen','Reset training'),()=>{if(confirm(tr23('Deze training opnieuw starten?','Restart this training?'))){data.active=null;save();setup();}}));
 }
 if(data.active&&Array.isArray(data.active.hits)){data.active=data.active.hits.reduce(roadHit,roadRun(data.active));draw();}else{data.active=null;setup();}d.showModal();
}
const stats122=renderTrainingStats62;
renderTrainingStats62=function(){
 stats122();
 const rows=readLocal(storageKey()+'-road122',{}).results;
 if(Array.isArray(rows)&&rows.length){const road=el63('details');road.append(el63('summary','Road to 10 · '+rows.length));for(const r of rows.slice(0,30))road.append(el63('p',r.number+' · '+r.goal+' '+tr23('doelpunten','target points')+' · '+r.darts+' '+tr23('pijlen','darts')));trainingStats62.append(road);}
};

gear87.onclick=()=>{
 const d=dialog63(tr23('Meer','More'));d.classList.add('cleanMore122');
 const go=(id,tab)=>()=>{d.close();$(id).click();if(tab!=null)profileShow63(tab);};
 section122(d,tr23('Mijn DartVibesNL','My DartVibesNL'),[row122(tr23('Zoeken','Search'),'find',()=>{d.close();openSearch61();},true),row122(tr23('Profiel','Profile'),'gear',go('profileNav',0)),row122(tr23('Wedstrijdinstellingen','Match settings'),'gear',go('profileNav',1)),row122(tr23('Geluid & beeld','Sound & display'),'gear',go('profileNav',2)),row122(tr23('Back-up en installatie','Backup & installation'),'gear',go('profileNav',3))]);
 section122(d,tr23('Spelen & analyseren','Play & analyse'),[row122('Feedbackcentrum','gear',()=>{d.close();feedback152();},true),row122(tr23('Carrière','Career'),'cup',go('careerNav52')),row122('DartVibes Lab','stats',()=>{d.close();platform15();}),row122('Camera AutoScore','◎',()=>{d.close();menuCamera133();}),row122(tr23('Over DartVibesNL & sponsoring','About DartVibesNL & sponsorship'),'◇',()=>{if(!tools51.locked())window.open('./sponsors.html','_blank','noopener');})]);
 d.append(button30(tr23('Sluiten','Close'),()=>d.close()));d.showModal();
};

// 13.0 Beta 1: shared profile dashboard added to the existing five-tab app.
import {mountBeta} from './src/integration/beta-ui.js?v=160a1';
import {buildCoachCatalog} from './src/analysis/coach-games.js';
const beta13=mountBeta({
 stats:$('stats'),coach:$('coachPanel'),getProfile:()=>ready&&!user?profileId63:null,
 allowed:()=>!tools51.locked(),openAdaptive:preset=>{if(!tools51.locked())roadDialog122(preset);},gameName:id=>variantName63(id),routeFor:(rest,count)=>checkoutRoute(rest,count),getCatalog:()=>buildCoachCatalog([...library21,...newLibrary22],clubGames,gameFamilies63),
 openGame:id=>{if(tools51.locked())return;if(id==='world87')world87();else if(id==='online87')online87();else openLibrary(id);},openCoach:()=>{if(!tools51.locked())showLabCard($('coachPanel'));},
 openCareer:()=>{if(!tools51.locked())career50.open();},openData:()=>{if(!tools51.locked())openLibrary('data');},openLegacyAnalysis:()=>hub60.open('analyticsArchive'),openLegacyBot:()=>hub60.open('botArchive')
});
const oldStats13=stats;stats=function(){oldStats13();beta13.refresh();};
const oldCoach13=renderCoach22;renderCoach22=function(){oldCoach13();if(!$('coachPanel').hidden)beta13.refresh();};
const oldShow13=showLabCard;showLabCard=function(card){oldShow13(card);if(card===$('coachPanel')&&!card.hidden)beta13.refresh();};
coach90=()=>{if(!tools51.locked())showLabCard($('coachPanel'));};
const oldLanding13=landing122;landing122=function(){oldLanding13();main122.append(list122([row122('Personal Coach','train',coach90),row122('Performance Lab','stats',()=>navigate('stats'))]));};landing122();
const oldLibrary13=renderLibrary;renderLibrary=function(){oldLibrary13();if(librarySection52==='practice'&&!$('librarySearch').value.trim()&&!onlyFavorites22){const b=button30('Personal Coach →',coach90,'dv13-shortcut');$('gameLibrary').prepend(b);}};

// 13.1 — UI-only additions: the legacy save and match engines remain authoritative.
const dock131=new Map();
for(const panel of focusPanels121){
  const dock=el63('aside',undefined,'botDock131');
  dock.hidden=true;dock.setAttribute('aria-label','Dartbot');panel.append(dock);dock131.set(panel,dock);
  const toolbar=panel.id==='uGame'?$('matchBar26'):focusHead121.get(panel)?.menu?.parentElement;
  if(toolbar){
    const full=button30('⛶',async()=>{
      if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});return;}
      try{await document.documentElement.requestFullscreen();}catch{panel.classList.toggle('focusOptions121',false);}
    },'full131');full.title='Volledig scherm';full.setAttribute('aria-label','Volledig scherm');toolbar.append(full);
    if(panel.id!=='uGame')toolbar.append(button30('‹',()=>{if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});navigate('home');},'back131'));
    else toolbar.append(button30('‹ Games',()=>{saveCoach22();if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});navigate('home');},'back131'));
    if(panel.id==='uGame')toolbar.append(button30('Opties',()=>panel.classList.toggle('focusOptions121'),'options131'));
  }
}
function dockUpdate131(panel,enabled,shots=[]){
 const dock=dock131.get(panel);if(!dock)return;
 dock.hidden=!enabled;
 if(dock.querySelector('.flight131'))return;
 const label=el63('strong','DARTBOT'),hits=el63('span',shots.length?shots.join(' · '):'Wacht op beurt');
 dock.replaceChildren(label,hits);
}
const renderBefore131=renderU;
renderU=function(){renderBefore131();const g=coach22.match;if(g&&!$('uGame').hidden)dockUpdate131($('uGame'),g.bot,g.botTurn||[]);};
const extraBefore131=renderExtra;
renderExtra=function(){extraBefore131();const g=ext.game;if(g&&!$('extraActive').hidden)dockUpdate131($('extraActive'),g.bot,g.botTurn||[]);};
const training131=el63('section',undefined,'challengeMetrics131');
$('gamePanel').querySelector('.matchSurface25').append(training131);
const legacyBefore131=render;
render=function(){
 legacyBefore131();const is121=mode==='121',session=state.challenge62;
 training131.hidden=!is121;
 if(is121){
   const rounds=session?.rounds||[],x=checkoutSummary62(rounds);
   const fields=[['Niveau',challengeTarget],['Pijlen over',Math.max(0,dartLimit()-state.darts)],['Hoogste bereikt',Math.max(challengeTarget,...rounds.map(r=>r.target))],['Hoogste finish',x.highest||'—'],['Geslaagd',x.wins+'/'+x.attempts],['Streak',x.streak],['Beste streak',x.best]];
   training131.replaceChildren(...fields.map(([label,value])=>{const card=el63('div');card.append(el63('small',label),el63('strong',String(value)));return card;}));
 }
 dockUpdate131($('gamePanel'),isMatch()||!!session?.duel86,state.botHits||[]);
};

// 13.3 Alpha 3 — new menu presentation; existing game routes own all state.
let menuPage133='home';
const homeMetrics133=el63('div',undefined,'homeMetrics133');
const menuT133=(a,b)=>tr23(a,b);
function menuTile133(title,desc,icon,fn,primary=false){
 const b=card122(title,icon,fn,primary),detail=el63('small',desc);
 detail.setAttribute('aria-hidden','true');b.append(detail);b.classList.add('menuTile133');return b;
}
function menuGrid133(parent,tiles){const grid=el63('div',undefined,'menuGrid133');grid.append(...tiles);parent.append(grid);return grid;}
function menuCamera133(){if(tools51.locked())return;window.open('./camera-lab.html','_blank','noopener');}
function updateMenuMetrics133(){
 const starts=new Map(coach22.logs.filter(r=>r?.kind==='x01'&&r.id).map(r=>[r.id,r.start??r.players?.[0]?.start]));
 const wins=history.filter(r=>r?.win===true&&['501','solo','x01','pvp'].includes(r.mode)&&Number(r.start??r.game??starts.get(r.id)??(['501','solo'].includes(r.mode)?501:0))===501&&Number.isInteger(r.darts)&&r.darts>=9&&r.points===501);
 const finishes=wins.map(r=>r.finish).filter(n=>Number.isInteger(n)&&n>=2&&n<=180);
 const values=[[menuT133('Hoogste finish','Highest finish'),finishes.length?Math.max(...finishes):'—'],[menuT133('Beste 501-leg','Best 501 leg'),wins.length?Math.min(...wins.map(r=>r.darts))+' '+menuT133('darts','darts'):'—']];
 homeMetrics133.replaceChildren(...values.map(([label,value])=>{const cell=el63('div');cell.append(el63('strong',String(value)),el63('small',label));return cell;}));
}
const menuProfile133=cleanProfile122;cleanProfile122=function(){menuProfile133();updateMenuMetrics133();};
landing122=function(){
 cleanProfile122();main122.classList.toggle('dv14-home-menu',menuPage133==='home');main122.classList.toggle('dv14-play-menu',menuPage133!=='home');
 main122.replaceChildren(el63('h1',menuPage133==='home'?menuT133('Home','Home'):menuT133('Spelen','Play')));
 if(menuPage133==='home'){
  const hero=el63('section',undefined,'menuHero133 dv14-hero');
  const copy=el63('div');copy.append(el63('h2',menuT133('Snel potje 501','Quick 501')),el63('p',menuT133('Start een wedstrijd met je eigen instellingen.','Start a match with your own settings.')),button30(menuT133('Start wedstrijd →','Start match →'),()=>openLibrary('501'),'primary'));
  hero.append(copy);const metrics=el63('section',undefined,'dv14-home-records');metrics.append(el63('h2',menuT133('Mijn records','My records')),homeMetrics133);
  const dashboard=el63('div',undefined,'dv14-dashboard');dashboard.append(hero,metrics);main122.append(dashboard);
  const tiles={
   training:()=>menuTile133(menuT133('Training','Practice'),menuT133('Kies een training per categorie','Choose a practice category'),'train',()=>navigate('practice52')),
   online:()=>menuTile133(menuT133('Online spelen','Play online'),menuT133('Privékamer · link of code','Private room · link or code'),'↗',()=>online87()),
   coach:()=>menuTile133('Personal Coach',menuT133('Gesprek en persoonlijk trainingsplan','Conversation and training plan'),'train',coach90),
   stats:()=>menuTile133('Performance Lab',menuT133('Scoring, dubbels en voortgang','Scoring, doubles and progress'),'stats',()=>navigate('stats')),
   career:()=>menuTile133(menuT133('Carrière','Career'),menuT133('Toernooien en ranking','Tournaments and ranking'),'cup',()=>{if(!tools51.locked())career50.open();}),
   camera:()=>menuTile133('Camera AutoScore',menuT133('Cameratest en kalibratie','Camera test and calibration'),'◎',menuCamera133),
   rivals:()=>menuTile133('Smart Rivals','Bot op jouw niveau','play',smartRivals15),
   academy:()=>menuTile133('Dart Academy','Lessen en oefeningen','train',()=>openLibrary('academy63')),
   equipment:()=>menuTile133('Materiaal','Vergelijk je eigen sets','gear',()=>platform15('equipment')),
   '121':()=>menuTile133('121 Challenge','Finishing','train',()=>openLibrary('121'))
  };
  const config=homeConfig15();metrics.hidden=!config.records;
  dashboard.classList.toggle('dv15-no-records',!config.records);
  const items=config.order.filter(id=>config.visible.includes(id)).map(id=>{const b=tiles[id]();b.dataset.homeTile=id;return b;});
  if(items.length)menuGrid133(main122,items);
  main122.append(button30(tr23('Start hier','Start here'),launchIntro15,'dv13-shortcut'),button30(tr23('Startscherm aanpassen','Customize home'),homeCustomize15,'dv13-shortcut'));return;
 }
 menuGrid133(main122,[menuTile133(menuT133('Lokaal spelen','Play local'),menuT133('X01, Cricket en Tactics','X01, Cricket and Tactics'),'play',()=>navigate('play52'),true),menuTile133(menuT133('Online spelen','Play online'),menuT133('Privékamer · link of code','Private room · link or code'),'↗',()=>online87()),menuTile133(menuT133('Trainingsgames','Training games'),menuT133('Scoring, dubbels en finishing','Scoring, doubles and finishing'),'train',()=>navigate('practice52')),menuTile133('Camera AutoScore',menuT133('Test je camera apart','Test your camera separately'),'◎',menuCamera133)]);
 section122(main122,menuT133('Competitie','Competition'),[row122(menuT133('Carrière','Career'),'cup',()=>career50.open()),row122(menuT133('Toernooien','Tournaments'),'cup',()=>familyOpen63(gameFamilies63.find(f=>f[0]==='tournament63'))),row122(menuT133('WK spelen','World championship'),'cup',world87)]);

};
const menuNavigate133=navigate;
navigate=function(page){
 const result=menuNavigate133(page);
 if(!tools51.locked()&&['home','playLanding122'].includes(page)&&!$('homePanel').hidden){menuPage133=page==='home'?'home':'play';landing122();}
 return result;
};
landing122();
const libraryMenu133=renderLibrary;
renderLibrary=function(){
 libraryMenu133();
 $('gameLibrary').classList.remove('dv14-training');
 if(!$('modes').classList.contains('cleanMenu122'))return;
 const root=$('gameLibrary'),practice=librarySection52==='practice';
 if(practice){
  const quick=root.querySelector(':scope > .list122'),more=root.querySelector(':scope > .more122'),remaining=more?.querySelector('.list122');
  if(!quick||!more||!remaining)return;
  root.classList.add('dv14-training');
  const cats=[['all',menuT133('Alles','All')],['score',menuT133('Scoring','Scoring')],['double',menuT133('Dubbels','Doubles')],['checkout',menuT133('Finishing','Finishing')],['learn',menuT133('Academy','Academy')]];
  const category=id=>id==='road122'?'score':gameFamilies63.find(f=>f[1]!=='play'&&f[5].includes(id))?.[1]||'learn';
  const quickItems=[...quick.querySelectorAll('[data-game]')],remainingItems=[...remaining.querySelectorAll('[data-game]')],all=[...quickItems,...remainingItems];
  const info=el63('div',undefined,'dv14-training-head'),bar=el63('div',undefined,'dv14-training-tabs');
  bar.setAttribute('role','tablist');bar.setAttribute('aria-label',menuT133('Trainingscategorie','Practice category'));
  const search=el63('input');search.id='practiceSearch151';search.type='search';search.placeholder=menuT133('Zoek training…','Search practice…');search.setAttribute('aria-label',menuT133('Zoek training','Search practice'));
  const heading=el63('h3',menuT133('Snel starten','Quick start'),'dv14-training-heading');
  const no=el63('p',menuT133('Geen trainingen gevonden.','No practice games found.'),'dv14-training-empty');no.hidden=true;
  const count=el63('p',undefined,'dv14-training-count');count.setAttribute('role','status');
  const clear=button30(menuT133('Wis filters','Clear filters'),()=>{menuCategory63='all';search.value='';apply();search.focus();});clear.className='practiceClear151';
  const searchRow=el63('div',undefined,'practiceSearchRow151');searchRow.append(search,clear);info.append(bar,searchRow,count);
  const tabs=cats.map(([key,title])=>{
   const b=button30(title,()=>{menuCategory63=key;apply();});
   b.setAttribute('role','tab');b.dataset.category=key;bar.append(b);return b;
  });

  function apply(){
   const key=cats.some(x=>x[0]===menuCategory63)?menuCategory63:'all',q=search.value.trim();
   for(const b of tabs){const active=b.dataset.category===key;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;}clear.hidden=key==='all'&&!q;
   for(const row of all){const id=row.dataset.game,title=row.querySelector('strong')?.textContent||'';row.hidden=(key!=='all'&&category(id)!==key)||!matchesGame(q,{id,title,category:category(id)});}
   const filtered=key!=='all'||!!q;
   // Keep original handlers and ordering. Never duplicate a training tile.
   if(filtered&&remainingItems.some(b=>b.parentElement!==quick))quick.append(...remainingItems);
   if(!filtered&&remainingItems.some(b=>b.parentElement!==remaining))remaining.append(...remainingItems);
   const shown=all.filter(b=>!b.hidden).length,quickVisible=[...quick.children].some(b=>!b.hidden),remainingVisible=[...remaining.children].some(b=>!b.hidden);
   quick.hidden=!quickVisible;heading.hidden=!quickVisible;more.hidden=filtered||!remainingVisible;
   more.open=!filtered&&!easyView15()&&remainingVisible;
   heading.textContent=filtered?(q?menuT133('Zoekresultaten','Search results'):cats.find(x=>x[0]===key)[1]):menuT133('Snel starten','Quick start');
   no.hidden=shown!==0;count.hidden=!filtered;count.textContent=shown+' '+menuT133('trainingen','practice games');
  }
  bar.addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].focus();tabs[n].click();});
  search.addEventListener('input',apply);
  quick.classList.add('dv14-training-grid');remaining.classList.add('dv14-training-grid');
  for(const row of all){const id=row.dataset.game;const meta=el63('small',cats.find(x=>x[0]===category(id))?.[1]||'Academy','dv14-training-tag');meta.setAttribute('aria-hidden','true');row.append(meta);}
  root.insertBefore(info,quick);root.insertBefore(heading,quick);root.insertBefore(no,more);apply();

 }else{
  const list=root.querySelector('.list122');if(list){
   list.classList.add('matchMenu133');
   list.prepend(row122(menuT133('Halve-It','Halve-It'),'½',()=>openLibrary('halfeit')));
   const search=el63('input');search.type='search';search.placeholder=menuT133('Zoek een spel…','Search games…');search.setAttribute('aria-label',menuT133('Zoek lokaal spel','Search local games'));search.className='playSearch151';
   const results=el63('div',undefined,'list122');results.hidden=true;const status=el63('p');status.setAttribute('role','status');status.hidden=true;
   const ids=[...new Set(['halfeit',...gameFamilies63.filter(f=>f[1]==='play').flatMap(f=>f[5])])];
   search.oninput=()=>{const q=search.value.trim();list.hidden=!!q;results.hidden=!q;status.hidden=!q;results.replaceChildren();if(!q)return;for(const id of ids){const f=gameFamilies63.find(f=>f[1]==='play'&&f[5].includes(id));const title=id==='x01'?'X01':id==='cricket22'?'Cricket / Tactics':variantName63(id);if(matchesGame(q,{id,title}))results.append(row122(title,f?.[2]||'½',()=>openLibrary(id)));}status.textContent=results.children.length?results.children.length+' '+menuT133('spellen','games'):menuT133('Geen spellen gevonden.','No games found.');};
   list.before(search,status);list.after(results);
  }
 }
};

// Visible shortcut in an eligible numeric X01 match; no new scoring mode.
const matchCam133=button30('Camera',()=>{const panel=document.querySelector('#uNumeric .camera133');if(panel){panel.open=true;if(panel===cameraShell152)loadMatchCamera152();}},'matchCam133');
$('matchBar26').append(matchCam133);
const cameraRender133=renderU;
renderU=function(){
 cameraRender133();const g=coach22.match;
 matchCam133.hidden=!g||g.kind!=='x01'||g.input!=='number'||g.done;
};

// 15.0 Alpha — one discoverable hub; existing engines and score entry remain authoritative.
import {matchesGame,rankRoutes} from './src/analysis/search151.js';
import {feedbackCategories,feedbackReport} from './src/analysis/feedback152.js';
import {liveMatchStats,resultCardData} from './src/analysis/platform15.js';
import {liveProfile as platformProfile15} from './src/integration/live.js';
const platformProfileId15=()=>ready&&!user?profileId63:null;
function liveStats15(){
 const g=coach22.match;if(!g||g.kind!=='x01'){alert('Start eerst een X01-wedstrijd.');return;}
 const d=dialog63('Live wedstrijdstatistieken','— = nog geen betrouwbare registratie.');
 d.id='liveMatch15';const grid=el63('div',undefined,'p15-live'),actions=el63('div',undefined,'p15-launch-actions');
 actions.append(button30('Resultaatkaart',()=>{const current=coach22.match;if(current?.id!==g.id)return;const rows=matchLegs30(current);d.close();shareMatch31(current,rows);}),button30('TV op dit apparaat',()=>tv87(d)),button30('TV koppelen via QR',()=>share90(d)));
 d.append(grid,actions,button30('Sluiten',()=>d.close()));
 const fmt=v=>v==null?'—':Number(v).toLocaleString('nl-NL',{maximumFractionDigits:1});
 function draw(){if(coach22.match?.id!==g.id){d.close();return;}const current=coach22.match,rows=matchLegs30(current);
  grid.replaceChildren(...current.players.map((p,i)=>{const s=liveMatchStats(rows,i),card=el63('article');card.append(el63('h3',p.name),el63('p',p.legWins+' legs · '+p.sets+' sets'),el63('p','AVG '+fmt(s.avg)+' · First 9 '+fmt(s.firstNine)),el63('p','Dubbels '+(s.doubles==null?'—':fmt(s.doubles)+'%')+' · Hoogste finish '+fmt(s.highest)),el63('p','60+ / 100+ / 140+ / 180: '+(s.bands?.join(' / ')??'—')));return card;}));
 }
 draw();const timer=setInterval(draw,500);d.addEventListener('close',()=>clearInterval(timer),{once:true});d.showModal();
}
async function platform15(initial='equipment'){
 if(tools51.locked()||$('platformLoading151')||$('platform15'))return;const profile=platformProfileId15();if(!profile){alert('Open eerst een lokaal profiel.');return;}
 const loading=dialog63(tr23('DartVibes Lab','DartVibes Lab'),tr23('Tools laden…','Loading tools…'));loading.id='platformLoading151';loading.append(button30(tr23('Annuleren','Cancel'),()=>loading.close()));loading.showModal();
 let openPlatform15;
 try{({openPlatform15}=await import('./src/integration/platform15-ui.js'));}
 catch{if(loading.open){loading.querySelector('p').textContent=tr23('Laden mislukt. Sluit dit venster en probeer opnieuw.','Unable to load. Close and try again.');}return;}
 if(!loading.open)return;
 loading.close();if(tools51.locked()||platformProfileId15()!==profile)return;
 openPlatform15({profile,getProfile:platformProfileId15,snapshot:()=>platformProfile15(localStorage,profile),initial,
  openTournament:()=>familyOpen63(gameFamilies63.find(f=>f[0]==='tournament63')),openKnockout:(names,first)=>{openLibrary('tournament');$('tournamentType').value='ko';$('tournamentNames').value=names.join('\n');$('tournamentLegs52').value=String(first);$('tournamentShuffle52').checked=false;$('tournamentName52').value='Poule · knock-out';},openMatch:liveStats15,openCoach:coach90,openDevelopment:tab=>{coach90();beta13.openDevelopment(tab);},openStats:()=>navigate('stats'),openPlay:()=>navigate('play52')});
}
const landingBefore15=landing122;
landing122=function(){
 landingBefore15();const more=el63('details',undefined,'more122');more.id='moreTools15';more.open=!easyView15();
 const groups={play:[],train:[],analysis:[],tools:[],app:[]},visible=id=>!!main122.querySelector('[data-home-tile="'+id+'"]'),add=(group,text,icon,fn)=>groups[group].push(row122(text,icon,fn));
 if(menuPage133==='home'){
  if(!visible('training'))add('train',tr23('Training','Practice'),'train',()=>navigate('practice52'));
  if(!visible('coach'))add('train','Personal Coach','train',coach90);
  if(!visible('stats'))add('analysis','Performance Lab','stats',()=>navigate('stats'));
  if(!visible('online'))add('play',tr23('Online spelen','Play online'),'↗',online87);
  if(!visible('career'))add('play',tr23('Carrière','Career'),'cup',()=>career50.open());
  if(!visible('camera'))add('tools','Camera AutoScore','◎',menuCamera133);
  if(!visible('academy'))add('train','Dart Academy','train',()=>openLibrary('academy63'));
 }else{
  add('play',menuT133('Snel potje 501','Quick 501'),'play',()=>openLibrary('501'));
  add('train',menuT133('Daguitdaging','Daily challenge'),'train',()=>openLibrary('daily'));
  add('train','Personal Coach','train',coach90);
  add('analysis','Performance Lab','stats',()=>navigate('stats'));
  add('app',menuT133('Zoeken','Search'),'find',()=>search61.click());
  add('app',menuT133('Volledig scherm','Fullscreen'),'full',()=>$('homeFullscreen60').click());
  add('app',menuT133('Instellingen','Settings'),'gear',()=>navigate('profile'));
 }
 if(!visible('equipment'))add('tools','Materiaal vergelijken','gear',()=>platform15('equipment'));
 add('play','Toernooi Center','cup',()=>platform15('tournament'));
 add('analysis','Wedstrijdanalyse','stats',()=>platform15('intelligence'));
 add('analysis','Wedstrijd terugkijken','stats',replayPicker15);
 add('analysis','Wedstrijdkaart maken','stats',resultPicker151);
 add('analysis','Seizoensoverzicht','stats',()=>hub60.open('wrapped'));
 add('train','Training op maat','train',trainingBuilder15);
 add('tools','Werpvideo Lab','◎',throwLab15);
 add('train','Eigen training maken','train',()=>openLibrary('creator63'));
 if(!visible('rivals'))add('play','Smart Rivals','play',smartRivals15);
 add('analysis','Live stats & TV','stats',()=>platform15('live'));
 more.append(el63('summary',tr23('Meer darttools','More darts tools')));
 for(const [id,title] of [['play',tr23('Spelen & toernooien','Play & tournaments')],['train',tr23('Training & coach','Practice & coach')],['analysis',tr23('Statistieken & analyse','Stats & analysis')],['tools',tr23('Materiaal & camera','Equipment & camera')],['app',tr23('App & instellingen','App & settings')]])if(groups[id].length)section122(more,title,groups[id]);
 main122.append(more);
};
landing122();

const stats15=button30('Live stats',liveStats15,'matchStats15');$('matchBar26').append(stats15);
const renderBefore15=renderU;renderU=function(){renderBefore15();stats15.hidden=coach22.match?.kind!=='x01'||$('uGame').hidden;};
stats15.hidden=coach22.match?.kind!=='x01'||$('uGame').hidden;

// 15.0 Alpha 3: progressive disclosure, using the existing controls and handlers.
function simpleFold15(parent,title,nodes){
 const items=nodes.filter(n=>n&&n.parentElement===parent);
 if(!items.length)return;
 const d=el63('details',undefined,'simpleFold15');
 d.append(el63('summary',title));parent.insertBefore(d,items[0]);
 const inside=el63('div',undefined,'simpleFoldBody15');inside.append(...items);d.append(inside);
 return d;
}
function simpleKey15(button,kind){
 if(!button)return;
 button.classList.add('simpleKeyAction15');
 button.setAttribute('aria-label',kind==='clear'?tr23('Wis score','Clear score'):tr23('Wis laatste cijfer','Delete last digit'));
 button.title=button.getAttribute('aria-label');
 if(kind==='clear')button.textContent=tr23('Wis','Clear');
}
const uKeyButtons15=[...$('uKeys').querySelectorAll('button')];
simpleKey15(uKeyButtons15.find(b=>b.textContent==='C'),'clear');
simpleKey15(uKeyButtons15.find(b=>b.textContent==='⌫'),'back');
simpleKey15($('keypad').querySelector('[data-key=clear]'),'clear');
simpleKey15($('keypad').querySelector('[data-key=back]'),'back');
$('uTotal').setAttribute('aria-label',tr23('Beurtscore','Visit score'));
$('uKeys').setAttribute('aria-label',tr23('Scoretoetsenbord','Score keypad'));
$('keypad').setAttribute('aria-label',tr23('Scoretoetsenbord','Score keypad'));
// Input choice is a basic match setting, not an expert option.
const inputChoice15=$('uInput').closest('label');
game11.append(inputChoice15);
extra11.querySelector('summary').textContent=tr23('Meer instellingen','More settings');
extra11.open=false;
// Keep daily-use toggles visible; put specialist customisation behind one disclosure.
simpleFold15(playPage63,tr23('Meer wedstrijdinstellingen','More match settings'),[pref63,control40,profile30]);
control40.querySelector('h3').textContent=tr23('Wedstrijdknoppen','Match controls');
profile30.querySelector('h3').textContent=tr23('Scorebord en wedstrijdvoorkeuren','Scoreboard and match preferences');
matchExperience63.querySelector('h3').textContent=tr23('Tijdens het spelen','During play');
simpleFold15(lookPage63,tr23('Scorebord en uiterlijk','Scoreboard and appearance'),[design10,board63,$('dashOptions23')]);
const navSimple15=['Profiel','Wedstrijd','Geluid & beeld','App & data'];
const navSimpleEn15=['Profile','Match','Sound & display','App & data'];
[...profileNav63.children].forEach((b,i)=>{b.textContent=tr23(navSimple15[i],navSimpleEn15[i]);b.setAttribute('aria-controls','settingsPage151-'+i);profilePages63[i].id='settingsPage151-'+i;});profileNav63.setAttribute('aria-label',tr23('Instellingencategorieën','Settings categories'));profileShow63(profileTab63);

// Alpha 6: local home preferences and rival presets; never start or replace a game automatically.
function easyView15(){return viewPreference(readLocal(storageKey()+'-view15',null))==='easy';}
function homeConfig15(){return displayHomePreferences(readLocal(storageKey()+'-home15',null),easyView15()?'easy':'advanced',readLocal('dartvibesnl-dashboard-show',true));}
function changeView15(next){
 if(tools51.locked())return false;
 if(!writeLocal(storageKey()+'-view15',viewPreference(next))){alert('Opslaan mislukt.');return false;}
 applyEasy15();landing122();return true;
}
function viewSwitch15(){
 const b=button30('',()=>{const next=easyView15()?'advanced':'easy';if(changeView15(next))update();},'viewToggle15');
 const update=()=>{b.textContent=easyView15()?tr23('Uitgebreide weergave inschakelen','Enable advanced view'):tr23('Eenvoudige weergave inschakelen','Enable easy view');b.setAttribute('aria-pressed',String(!easyView15()));};
 update();return b;
}
function homeCustomize15(){
 if(tools51.locked())return;
 const key=storageKey()+'-home15',d=dialog63(tr23('Startscherm aanpassen','Customize home')),names={training:'Training',online:'Online spelen',coach:'Personal Coach',stats:'Performance Lab',career:'Carrière',camera:'Camera AutoScore',rivals:'Smart Rivals',academy:'Dart Academy',equipment:'Materiaal','121':'121 Challenge'};
 let cfg=homeConfig15();const rows=el63('div',undefined,'dv15-home-config'),status=el63('p');status.setAttribute('role','status');
 const check=el63('input');check.type='checkbox';check.checked=cfg.records;check.onchange=()=>cfg.records=check.checked;
 function draw(){rows.replaceChildren();for(const [i,id] of cfg.order.entries()){const row=el63('div',undefined,'dv15-home-config-row'),toggle=el63('input');toggle.type='checkbox';toggle.checked=cfg.visible.includes(id);toggle.onchange=()=>{cfg.visible=toggle.checked?[...cfg.visible,id]:cfg.visible.filter(x=>x!==id);};
  const move=(delta)=>{const j=i+delta;if(j<0||j>=cfg.order.length)return;[cfg.order[i],cfg.order[j]]=[cfg.order[j],cfg.order[i]];draw();};
  const up=button30('↑',()=>move(-1)),down=button30('↓',()=>move(1));up.disabled=i===0;down.disabled=i===cfg.order.length-1;up.setAttribute('aria-label',names[id]+' omhoog');down.setAttribute('aria-label',names[id]+' omlaag');row.append(label30(names[id],toggle),up,down);rows.append(row);}}
 d.append(label30('Mijn records tonen',check),rows,status,button30('Standaard herstellen',()=>{cfg=displayHomePreferences(null,easyView15()?'easy':'advanced');check.checked=cfg.records;draw();}),button30('Opslaan',()=>{if(storageKey()+'-home15'!==key){status.textContent='Profiel gewijzigd.';return;}if(!writeLocal(key,homePreferences(cfg))){status.textContent='Opslaan mislukt.';return;}$('dashShow23').checked=cfg.records;$('homeNumbers').hidden=!cfg.records;d.close();landing122();},'primary'),button30('Annuleren',()=>d.close()));draw();d.showModal();
}
function smartRivals15(){
 if(tools51.locked())return;const profile=platformProfileId15(),d=dialog63('Smart Rivals');
 if(!profile){d.append(el63('p','Open eerst een lokaal profiel.'),button30('Sluiten',()=>d.close()));d.showModal();return;}
 const data=rivalOptions(platformProfile15(localStorage,profile),profile);
 d.append(el63('p',data.measured===null?'Nog onvoldoende recente 501-data; startvoorstellen rond 45 gemiddeld.':data.legs+' recente 501-legs · '+data.measured.toFixed(1)+' AVG'));
 for(const item of data.options)d.append(button30(item.name+' · '+item.average+' AVG',()=>{if(tools51.locked()||platformProfileId15()!==profile)return;d.close();openUnified22('501');$('uOpp').value='bot';$('uOther').value='Dartbot';$('uBotLevel').value=String(item.level);$('uAutoBot').checked=false;$('botProfile30').value='';$('uBotStyle').value='balanced';$('uIn').value='straight';$('uOut').value='double';$('uHandicap').checked=false;configureU();},'primary'));
 d.append(el63('p','Botniveau is een langetermijndoel, geen voorspelling van je uitslag. Je bevestigt de wedstrijd zelf.','muted'),button30('Speel tegen je eigen eerder opgeslagen leg',()=>{d.close();ghostMenu63();}),button30('Sluiten',()=>d.close()));d.showModal();
}
$('dashShow23').checked=homeConfig15().records;
$('dashShow23').onchange=()=>{const cfg=readLocal(storageKey()+'-home15',{});cfg.records=$('dashShow23').checked;if(writeLocal(storageKey()+'-home15',cfg)){$('homeNumbers').hidden=!cfg.records;if(menuPage133==='home')landing122();}};

// 15.0 RC1: optional onboarding, with no automatic permissions or new accounts.
function openPerformance151(category='overview'){if(tools51.locked())return;navigate('stats');beta13.openCategory(category);}
function resultPicker151(){
 if(tools51.locked())return;const d=dialog63('Wedstrijdkaart maken','Kies een opgeslagen wedstrijd of leg. Namen zijn standaard verborgen op de kaart.');d.id='resultPicker151';
 const groups=new Map();
 for(const r of coach22.logs.filter(r=>r.kind==='x01'&&Array.isArray(r.players)&&r.players.length&&r.players.every(p=>p&&typeof p.name==='string'))){const id=r.matchId||r.id;if(!id)continue;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(r);}
 if(!groups.size)d.append(el63('p','Nog geen opgeslagen X01-legs met spelersgegevens.'));
 for(const rows of [...groups.values()].slice(0,40)){rows.sort((a,b)=>(a.legNo||0)-(b.legNo||0));const last=rows.at(-1),title=last.date+' · '+last.players.map(p=>p.name).join(' vs ');const section=el63('section',undefined,'studioSection');
  const open=selection=>{d.close();shareMatch31({archive:true,players:selection.at(-1).players},selection);};
  section.append(button30(title+' · '+rows.length+' legs',()=>open(rows)));
  if(rows.length>1){const legs=el63('details');legs.append(el63('summary','Kies één leg'));for(const [i,row] of rows.entries())legs.append(button30('Leg '+(row.legNo||i+1),()=>open([row])));section.append(legs);}
  d.append(section);
 }
 d.append(button30('Sluiten',()=>d.close()));d.showModal();
}
function replayPicker15(){
 if(tools51.locked())return;const d=dialog63('Wedstrijd terugkijken','Kies een opgeslagen wedstrijd met geregistreerde beurten.');const groups=new Map();
 for(const r of coach22.logs.filter(r=>r.kind==='x01'&&r.matchId&&r.players?.length)){if(!groups.has(r.matchId))groups.set(r.matchId,[]);groups.get(r.matchId).push(r);}
 const matches=[...groups].filter(([,rows])=>rows.some(r=>r.timeline30?.length)).slice(0,40);
 if(!matches.length)d.append(el63('p','Nog geen wedstrijden met een beurtenlog.'));
 for(const [id,rows] of matches){rows.sort((a,b)=>a.legNo-b.legNo);const last=rows.at(-1);d.append(button30(last.date+' · '+last.players.map(p=>p.name).join(' vs '),()=>{d.close();openStats30({id,archive:true,players:last.players,rows},'Replay');}));}
 d.append(button30('Sluiten',()=>d.close()));d.showModal();
}
function trainingBuilder15(){if(tools51.locked())return;coach90();beta13.openDevelopment('progress');}
function favoriteTraining15(){const ids=gameFamilies63.filter(f=>f[1]!=='play').flatMap(f=>f[5]);return [prefs.favorite,...coach22.favorites].find(id=>ids.includes(id))||'121';}
function sponsorDemo15(){
 if(tools51.locked())return;const d=dialog63('DartVibesNL demonstratie','Fictieve voorbeeldgegevens. Niets wordt opgeslagen in jouw profiel.');d.id='demo15';
 const nav=el63('div',undefined,'p15-launch-actions'),panel=el63('section');
 const show=(tab)=>{panel.replaceChildren();if(tab==='match'){
 const scores=[100,140,60,121,80],remaining=scores.reduce((a,v)=>[...a,a.at(-1)-v],[501]);const slider=input30('range',0);slider.min=0;slider.max=scores.length;slider.step=1;slider.setAttribute('aria-label','Voorbeeldbeurt');const stat=el63('h3'),desc=el63('p');const draw=()=>{const i=Number(slider.value);stat.textContent=remaining[i]+' over';desc.textContent=i?'Beurt '+i+' · '+scores[i-1]+' punten':'Start 501';};slider.oninput=draw;draw();panel.append(stat,slider,desc,el63('p','Voorbeeld van scoreverloop en wedstrijdherhaling.'));
 }else if(tab==='lab'){const g={done:true,players:[{name:'Voorbeeldspeler'}]},rows=[{winnerIndex:0,players:[{points:501,darts:15,checkout:80,visits:[100,140,60,121,80].map(score=>({score,n:3}))}]}];const p=resultCardData(g,rows,true).players[0];panel.append(el63('h3','Performance Lab · voorbeeld'),el63('p','AVG '+p.avg.toFixed(2)+' · '+p.legs+' gewonnen leg · finish '+p.highest),el63('p','Player DNA toont ratings zodra voldoende echte metingen beschikbaar zijn.'));}
 else{panel.append(el63('h3','Personal Coach · voorbeeld'),el63('p','Speler: Ik wil beter finishen.'),el63('p','Voorbeeldantwoord: probeer de 121 Challenge en bekijk welke finishes vaker lukken.'),el63('small','Voorbeeldtekst, geen live AI-antwoord.'));}};
 for(const [id,title] of [['match','Wedstrijd'],['lab','Performance Lab'],['coach','Coach']])nav.append(button30(title,()=>show(id)));
 d.append(nav,panel,button30('Sluiten',()=>d.close()));show('match');d.showModal();
}
function launchIntro15(){
 if(tools51.locked())return;
 const d=dialog63(tr23('Start hier','Start here'),tr23('Kies wat je wilt doen. Je kunt altijd terug.','Choose what to do. You can always return.'));
 d.id='launchIntro15';
 const acts=el63('div',undefined,'p15-launch-actions');
 const add=(nl,en,fn)=>acts.append(button30(tr23(nl,en),()=>{d.close();fn();}));
 add('Speel 501','Play 501',()=>openLibrary('501'));
 add('Training kiezen','Choose training',()=>navigate('practice52'));
 add('Favoriete training: '+variantName63(favoriteTraining15()),'Favourite training',()=>openLibrary(favoriteTraining15()));
 add('Demonstratie','Demo',sponsorDemo15);
 add('Vraag de Coach','Ask the Coach',coach90);
 add('App installeren','Install app',()=>{navigate('profile');profileShow63(3);$('install30').click();});
 add('Mijn gegevens & lokale back-up','My data & local backup',()=>{navigate('profile');profileShow63(3);});
 d.append(acts,el63('p',tr23('Je scores blijven in je lokale profiel. Download regelmatig een back-up. Camera en microfoon zijn optioneel.','Your scores stay in your local profile. Export a backup regularly. Camera and microphone are optional.'),'muted'),button30(tr23('Sluiten','Close'),()=>d.close()));d.showModal();
}


// 15.0 RC5 — Easy is the default presentation, never a gameplay rule.
const easyFolds15=[];
function registerEasyFold15(parent,title,nodes){
 const fold=simpleFold15(parent,title,nodes);if(fold){fold.classList.add('easyFold15');easyFolds15.push(fold);}return fold;
}
const statsLegacy15=registerEasyFold15($('stats'),tr23('Meer statistieken, geschiedenis & export','More statistics, history & export'),[$('statsTabs'),statsLinks61,...$('stats').querySelectorAll(':scope > .statsPage')]);
if(statsLegacy15)statsLegacy15.id='statsLegacy15';
const coachLegacy15=registerEasyFold15($('coachPanel'),tr23('Extra trainingen, playlist & oudere instellingen','Extra practice, playlist & older settings'),[...$('coachPanel').children].filter(n=>n!==beta13.coach&&n.tagName!=='H2'));
if(coachLegacy15)coachLegacy15.id='coachLegacy15';
registerEasyFold15(appPage63,tr23('Archief & specialistische tools','Archive & specialist tools'),[tools63]);
const selfTest151=$('selfTest30');if(selfTest151){const description=selfTest151.previousElementSibling,heading=description?.previousElementSibling;const diagnostics=el63('details',undefined,'more122');diagnostics.append(el63('summary','Technische controles (ontwikkelaars)'));if(heading?.tagName==='H3'){heading.textContent='Lokale wedstrijdcontroles';diagnostics.append(heading);}if(description?.tagName==='P'){description.textContent='Oudere technische controles · geen volledige browsertest.';diagnostics.append(description);}diagnostics.append(selfTest151,$('selfResult30'));tools63.append(diagnostics);}
const dataPanel151=$('dataPanel'),foundationLink151=$('foundationLink');
dataPanel151.querySelector('h2').textContent='Gegevens & back-up';
const dataIntro151=dataPanel151.querySelector(':scope > p');if(dataIntro151)dataIntro151.textContent='Kies een back-up die past bij wat je wilt bewaren. Gegevens blijven lokaal.';
$('backupExport').textContent='Download wedstrijd- en trainingsback-up';
if(foundationLink151){foundationLink151.textContent='Uitgebreide gegevensback-up (Data Foundation)';const section=el63('section',undefined,'studioSection');section.append(el63('h3','Uitgebreide back-up'),el63('p','Afzonderlijke gegevenskopie en migratiecontrole. Herstel in Data Foundation is niet hetzelfde als het terugzetten van alle live profielgegevens.'),foundationLink151);dataPanel151.append(section);}

function applyEasy15(){
 const easy=easyView15();document.documentElement.dataset.dartView=easy?'easy':'advanced';
 for(const fold of easyFolds15)fold.open=!easy;
 beta13.setEasy?.(easy);
 if(!document.getElementById('career50')?.hidden)career50.refresh();
}
const gearBeforeEasy15=gear87.onclick;
gear87.onclick=()=>{gearBeforeEasy15();const d=document.querySelector('dialog.cleanMore122[open]');if(!d)return;const toggle=viewSwitch15();
 const closeToggle=toggle.onclick;toggle.onclick=()=>{closeToggle();d.close();};d.insertBefore(toggle,d.children[1]||null);
};
applyEasy15();


// RC6: descriptive evidence, private video, and existing session records.
const personalBox15=el63('details',undefined,'more122');personalBox15.id='personalRoutes15';
const personalBody15=el63('div');personalBox15.append(el63('summary','Persoonlijke finishroutes'),personalBody15);$('calcResult').after(personalBox15);
function personalRouteUI15(rest,count,route){
 personalBody15.replaceChildren();const rows=personalRoutes(rest,count,measuredDoubles(coach22.logs),route);
 personalBody15.append(el63('p','Alleen expliciet geregistreerde eigen X01-doelpogingen. Minimaal 10 pogingen per dubbel; kortste geldige finishes. Geen voorspelde kans voor de volledige route.','muted'));
 if(!rows.length)personalBody15.append(el63('p','Nog onvoldoende meetgegevens of geen geldige finish.'));
 for(const x of rows)personalBody15.append(el63('p',x.route.join(' · ')+' · '+x.hits+'/'+x.attempts+' op '+x.route.at(-1)+' ('+Math.round(x.rate*100)+'%)'));
}
personalRouteUI15(Number($('calcScore').value),Number($('calcDarts').value),null);
const alternativeBefore15=renderAlternatives23;
renderAlternatives23=function(g){alternativeBefore15(g);if($('altRoutes23').hidden||g.kind!=='x01'||g.players[g.active].bot)return;const p=g.players[g.active],n=3-p.turn.length,r=personalRoutes(p.rest,n,measuredDoubles(coach22.logs),checkoutRoute(p.rest,n));if(r.length){const best=r[0];$('altRouteText23').textContent+=' · Gemeten dubbels: '+best.route.join(' · ')+' ('+best.hits+'/'+best.attempts+' op '+best.route.at(-1)+')';}};
function throwLab15(){
 if(tools51.locked())return;
 const d=dialog63('Werpvideo Lab','Lokale videoanalyse: markeer de momenten van loslaten. Geen automatische beoordeling van lichaam of techniek.');d.id='throwLab15';
 const file=el63('input');file.type='file';file.accept='video/*';const video=el63('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.hidden=true;
 const status=el63('p');status.setAttribute('role','status');const list=el63('div'),speed=el63('select');for(const n of [.25,.5,1])speed.add(new Option(n+'×',n));speed.value='0.5';let url=null,marks=[],scanId=0;const candidates=el63('div');
 const draw=()=>{list.replaceChildren();const r=throwTiming(marks);list.append(el63('p',r.count+' gemarkeerde worpen'+(r.mean===null?'':' · gemiddeld interval '+r.mean.toFixed(2)+' s')+(r.spread===null?'':' · verschil langste–kortste '+r.spread.toFixed(2)+' s')));for(const [i,t] of marks.entries())list.append(el63('p','Worp '+(i+1)+' · '+t.toFixed(3)+' s'+(i?' · interval '+r.intervals[i-1].toFixed(2)+' s':'')));};
 const release=()=>{scanId++;candidates.replaceChildren();video.pause();if(url)URL.revokeObjectURL(url);url=null;video.removeAttribute('src');video.load();video.hidden=true;marks=[];draw();};
 const mark=button30('Markeer loslaten',()=>{try{if(!url||video.readyState<2)throw Error('Open eerst een video.');video.pause();const t=video.currentTime;if(marks.length>=60||marks.length&&t<=marks.at(-1))throw Error('Kies een later moment (maximaal 60).');marks.push(t);draw();status.textContent='Moment gemarkeerd.';}catch(e){status.textContent=e.message;}});
 file.onchange=()=>{release();const f=file.files?.[0];if(!f)return;if(!f.type.startsWith('video/')||f.size>250*1024*1024){status.textContent='Kies een videobestand tot 250 MB.';return;}url=URL.createObjectURL(f);video.src=url;video.playbackRate=Number(speed.value);video.hidden=false;status.textContent='Video blijft lokaal; geen upload of opslag.';};
 speed.onchange=()=>video.playbackRate=Number(speed.value);video.onerror=()=>{if(url)status.textContent='Videoformaat wordt niet ondersteund op dit apparaat.';};
 const step=delta=>{if(url&&Number.isFinite(video.duration)){video.pause();video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+delta));}};
 const scan=button30('Zoek beweging (max. 8 s)',async()=>{
  if(!url||!Number.isFinite(video.duration)||video.readyState<2){status.textContent='Open eerst een afspeelbare video.';return;}
  const token=++scanId,start=video.currentTime,end=Math.min(video.duration-.05,start+8);video.pause();scan.disabled=true;file.disabled=true;candidates.replaceChildren();
  const canvas=el63('canvas');canvas.width=48;canvas.height=27;const ctx=canvas.getContext('2d',{willReadFrequently:true});let previous=null;const samples=[];
  const seek=t=>new Promise((resolve,reject)=>{if(Math.abs(video.currentTime-t)<.01&&!video.seeking){resolve();return;}const done=()=>{clearTimeout(timer);video.removeEventListener('seeked',done);resolve();};const timer=setTimeout(()=>{video.removeEventListener('seeked',done);reject(Error('Video zoeken lukt niet op dit apparaat.'));},1500);video.addEventListener('seeked',done,{once:true});video.currentTime=t;});
  try{for(let t=start;t<end;t+=.25){if(token!==scanId||!d.open)return;await seek(t);if(token!==scanId||!d.open)return;ctx.drawImage(video,0,0,48,27);const pixels=ctx.getImageData(0,0,48,27).data;if(previous){let sum=0;for(let i=0;i<pixels.length;i+=4)sum+=(Math.abs(pixels[i]-previous[i])+Math.abs(pixels[i+1]-previous[i+1])+Math.abs(pixels[i+2]-previous[i+2]))/3;samples.push({time:t,change:sum/(48*27)});}previous=pixels;status.textContent='Beweging zoeken… '+Math.round((t-start)/Math.max(.25,end-start)*100)+'%';}
   const peaks=motionPeaks(samples);status.textContent=peaks.length?'Mogelijke bewegingsmomenten; controleer zelf of er een worp was.':'Geen duidelijke bewegingspieken gevonden.';for(const p of peaks)candidates.append(button30(p.time.toFixed(2)+' s bekijken',()=>{video.currentTime=p.time;}));await seek(start);
  }catch(e){if(token===scanId)status.textContent=e.message;}finally{if(token===scanId){scan.disabled=false;file.disabled=false;}}
 });

 d.append(label30('Eigen video',file),video,label30('Afspeelsnelheid',speed),button30('−0,1 s',()=>step(-.1)),button30('+0,1 s',()=>step(.1)),mark,scan,candidates,button30('Laatste markering wissen',()=>{marks.pop();draw();}),status,list,el63('p','De tijdmeting vergelijkt alleen jouw gemarkeerde momenten, niet de nauwkeurigheid of oorzaak van een worp.','muted'),button30('Sluiten',()=>d.close()));d.addEventListener('close',release,{once:true});draw();d.showModal();
}
const detailedTrainingBefore15=renderTrainingStats62;
renderTrainingStats62=function(){
 detailedTrainingBefore15();const d=el63('details',undefined,'more122');d.id='trainingGames15';const body=el63('div'),pick=el63('select');pick.setAttribute('aria-label','Trainingsspel');
 const groups=new Map(),array=v=>Array.isArray(v)?v:[],add=(id,date,description)=>{if(!id||!date)return;if(!groups.has(id))groups.set(id,[]);groups.get(id).push({date:String(date),description:String(description??'—')});};
 for(const r of array(lab.drills))if(r)add(r.kind,r.date,Array.isArray(r.report62)?r.report62.filter(Array.isArray).map(x=>x.join(': ')).join(' · '):r.result);
 for(const r of array(ext.results))if(r)add(r.kind,r.date,r.summary);
 for(const r of array(readLocal(storageKey()+'-road122',{})?.results))if(r)add('road122',r.date,r.darts+' darts · '+r.number+' doelvak');
 for(const r of array(readLocal('dv60-arcadeResults'+profileSuffix63,[])))if(r)add(r.gameId?'Eigen: '+r.id:r.id,r.date,r.score+' punten · '+r.turns+' beurten');
 for(const r of coach22.logs.filter(r=>['target','clock'].includes(r.kind)))add(r.kind==='target'?'target22':'clock22',r.date,r.darts+' darts · '+(r.hitCount??'—')+' geregistreerde treffers');
 pick.add(new Option('Kies een spel',''));for(const id of groups.keys())pick.add(new Option(variantName63(id),id));
 const draw=()=>{body.replaceChildren();const rows=groups.get(pick.value);if(!rows){body.append(el63('p',groups.size?'Kies een spel om de opgeslagen trainingen te bekijken.':'Nog geen afgeronde trainingen met detailgegevens.'));return;}body.append(el63('strong',rows.length+' opgeslagen resultaten'));for(const r of rows.slice(0,30))body.append(el63('p',r.date+' · '+r.description));};
 pick.onchange=draw;d.append(el63('summary','Per trainingsspel'),pick,body,el63('small','Resultaten blijven in hun oorspronkelijke eenheid. Oudere beperkte logs en andere spelmodi hebben mogelijk geen details.'));draw();trainingStats62.append(d);
};

const trainingStatsShortcut15=button30('Trainingsresultaten per spel',()=>{
 if(tools51.locked())return;
 statsLegacy15.open=true;const tab=[...$('statsTabs').children].find(b=>b.textContent===tr23('Training','Practice')||b.textContent==='Training');tab?.click();
 const details=$('trainingGames15');if(details){details.open=true;details.scrollIntoView({block:'start'});}
},'dv13-shortcut');beta13.root.append(trainingStatsShortcut15);


// 15.2 Alpha 1 — private feedback preview; use the existing data and More routes.
function feedback152(initial=''){
 if(tools51.locked()||$('feedback152'))return;
 const d=dialog63('Feedbackcentrum','Beschrijf een fout of geef een suggestie. Er wordt niets automatisch verstuurd. Deel geen namen, kamercodes of contactgegevens.');
 d.id='feedback152';
 const category=el63('select');for(const c of feedbackCategories)category.add(new Option(c,c));
 const description=el63('textarea'),expected=el63('textarea'),technical=el63('input'),preview=el63('textarea'),status=el63('p');
 description.maxLength=1000;description.rows=4;description.value=String(initial).slice(0,1000);
 expected.maxLength=500;expected.rows=2;technical.type='checkbox';preview.readOnly=true;preview.rows=7;status.setAttribute('role','status');
 const copy=button30('Kopieer feedback',async()=>{
  if(!preview.value)return;
  try{await navigator.clipboard.writeText(preview.value);status.textContent='Feedback gekopieerd. Je kiest zelf of je die privé deelt.';}
  catch{preview.focus();preview.select();status.textContent='Kopieer de geselecteerde tekst handmatig.';}
 },'primary');
 function refresh(){
  try{preview.value=feedbackReport({category:category.value,description:description.value,expected:expected.value,technical:technical.checked,width:innerWidth,height:innerHeight,online:navigator.onLine});copy.disabled=false;status.textContent='';}
  catch{preview.value='';copy.disabled=true;status.textContent='Beschrijf eerst wat er gebeurde.';}
 }
 for(const field of [category,description,expected,technical])field.addEventListener('input',refresh);
 d.append(label30('Onderwerp',category),label30('Wat gebeurde er?',description),label30('Wat verwachtte je? (optioneel)',expected),label30('Schermformaat en online/offline toevoegen (optioneel)',technical),label30('Voorbeeld van je feedback',preview),status,copy,button30('Sluiten',()=>d.close()));refresh();d.showModal();
}
$('bugText').closest('label').hidden=true;
$('bugCopy').textContent='Feedbackcentrum openen';

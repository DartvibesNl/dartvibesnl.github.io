// Local private-invitation helpers. No directory, matchmaking, tracking or public room listing.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validRoom=id=>typeof id==='string'&&UUID.test(id);
export function inviteUrl(base,id){
 if(!validRoom(id))throw Error('Ongeldige uitnodiging.');
 const u=new URL(base);u.search='';u.hash='duel='+id.toLowerCase();return u.href;
}
export function parseInvite(raw,base){
 const text=String(raw??'').trim();
 if(validRoom(text))return text.toLowerCase();
 if(/^#duel=/i.test(text)){const id=text.slice(6);return validRoom(id)?id.toLowerCase():null;}
 try{
  const u=new URL(text),b=new URL(base),path=p=>p.replace(/\/index\.html$/,'/').replace(/\/$/,'');
  if(u.origin!==b.origin||path(u.pathname)!==path(b.pathname)||u.username||u.password||u.search)return null;
  const id=u.hash.slice(6);return u.hash.startsWith('#duel=')&&validRoom(id)?id.toLowerCase():null;
 }catch{return null;}
}
export const nickname=value=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,20):'';
const pair=(v,p)=>Array.isArray(v)&&v.length===2&&v.every(p);
const int=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function validOnlineState(s,minRev=0){
 if(!s||!int(s.rev,minRev)||![301,501,701].includes(s.start)||!int(s.legs,1,5)||!int(s.sets,1,5)||!int(s.turn,0,1)||!int(s.round,0)||!(s.winner===null||int(s.winner,0,1))||typeof s.last!=='string'||s.last.length>100)return false;
 return pair(s.names,n=>typeof n==='string'&&n===nickname(n)&&n.length>0)&&pair(s.left,n=>int(n,0,s.start)&&n!==1)&&pair(s.wins,n=>int(n,0,s.legs))&&pair(s.won,n=>int(n,0,s.sets))&&pair(s.total,n=>int(n,0))&&pair(s.darts,n=>int(n,0))&&pair(s.ready,n=>typeof n==='boolean');
}
export function joinRequest(a,peerId,approved,hostName,league){
 if(!a||!validRoom(a.join)||peerId!=='dv87-'+a.join||typeof a.name!=='string'||!nickname(a.name))return {ok:false,reason:'Ongeldige uitnodiging.'};
 if(approved&&a.join!==approved)return {ok:false,reason:'Deze privékamer is al bezet.'};
 const name=nickname(a.name);
 if(league&&name===hostName)return {ok:false,reason:'Kies een andere bijnaam voor de competitie.'};
 return {ok:true,token:a.join,name,reconnect:approved===a.join};
}

// Same public ICE infrastructure as the bundled PeerJS defaults, with explicit
// TCP candidates in addition to UDP. No new service or private credential.
export function onlinePeerOptions(){
 return {debug:0,config:{sdpSemantics:'unified-plan',iceServers:[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478','turn:eu-0.turn.peerjs.com:3478?transport=tcp','turn:us-0.turn.peerjs.com:3478?transport=tcp'],username:'peerjs',credential:'peerjsp'}
 ]}};
}
export const onlineRetryDelay=attempt=>[1500,4000][attempt]??null;
export function onlineConnectionMessage(phase){
 return phase==='approval'?'Toestemming duurt te lang. Vraag de organisator opnieuw om te accepteren.':
 phase==='handshake'?'Dataverbinding is open, maar de andere speler heeft niet gereageerd. Probeer opnieuw.':
 'Dataverbinding niet gelukt. Controleer of beide apparaten online zijn en probeer eventueel een ander netwerk.';
}

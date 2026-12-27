import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validRoom,inviteUrl,parseInvite,nickname,joinRequest,validOnlineState,onlinePeerOptions,onlineRetryDelay,onlineConnectionMessage} from '../src/integration/online-invite.js';
const id='12a34567-1234-4abc-9def-123456789abc',other='98765432-1234-4abc-9def-123456789abc',base='https://dartvibesnl.github.io/index.html';
test('invite link and full room code work while invalid and external links are refused',()=>{
 const link=inviteUrl(base,id);assert.equal(parseInvite(link,base),id);assert.equal(parseInvite(id.toUpperCase(),base),id);assert.equal(parseInvite('#duel='+id,base),id);assert.equal(parseInvite('https://dartvibesnl.github.io/#duel='+id,base),id);
 for(const x of ['https://other.invalid/#duel='+id,'https://dartvibesnl.github.io/other/#duel='+id,'javascript:alert(1)','https://dartvibesnl.github.io/?foo=1#duel='+id,'#duel='+'a'.repeat(36)])assert.equal(parseInvite(x,base),null);
 assert.throws(()=>inviteUrl(base,'invalid'));assert.equal(validRoom(id),true);
});
test('join requests identify the same approved token and reject other players',()=>{
 assert.deepEqual(joinRequest({join:id,name:'Guest'},'dv87-'+id,null,'Host',false),{ok:true,token:id,name:'Guest',reconnect:false});
 assert.equal(joinRequest({join:id,name:'Guest'},'dv87-'+id,id,'Host',false).reconnect,true);
 assert.equal(joinRequest({join:other,name:'Guest'},'dv87-'+other,id,'Host',false).ok,false);
 assert.equal(joinRequest({join:id,name:'Guest'},'wrong',null,'Host',false).ok,false);
 assert.equal(joinRequest({join:id,name:'Host'},'dv87-'+id,null,'Host',true).ok,false);
 assert.equal(nickname('  Guest\u0000  '),'Guest');
});
test('guest accepts only valid current scoreboard snapshots',()=>{
 const s={rev:2,start:501,legs:3,sets:1,names:['Host','Guest'],left:[501,501],wins:[0,0],won:[0,0],turn:0,round:0,total:[0,0],darts:[0,0],ready:[true,true],winner:null,last:''};
 assert.equal(validOnlineState(s,2),true);assert.equal(validOnlineState(s,3),false);
 for(const patch of [{left:[501,1]},{left:[-2,501]},{start:999},{names:['Host','']},{turn:2},{ready:[1,true]},{winner:5},{darts:[-1,2]}, {last:'x'.repeat(101)}])assert.equal(validOnlineState({...s,...patch}),false,JSON.stringify(patch));
});

test('ICE options reuse the bundled PeerJS servers and include TCP; retries are bounded',()=>{
 const opts=onlinePeerOptions(),urls=opts.config.iceServers.flatMap(s=>s.urls);
 assert.ok(urls.includes('turn:eu-0.turn.peerjs.com:3478?transport=tcp'));
 assert.ok(urls.includes('turn:us-0.turn.peerjs.com:3478?transport=tcp'));
 assert.ok(urls.includes('turn:eu-0.turn.peerjs.com:3478'));
 assert.deepEqual([0,1,2,3].map(onlineRetryDelay),[1500,4000,null,null]);
 assert.match(onlineConnectionMessage('transport'),/Dataverbinding niet gelukt/);
 assert.match(onlineConnectionMessage('approval'),/Toestemming/);
 assert.match(onlineConnectionMessage('handshake'),/is open/);
});

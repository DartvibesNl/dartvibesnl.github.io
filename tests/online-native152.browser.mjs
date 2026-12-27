// Actual browser RTCDataChannel; in-process BroadcastChannel is used solely
// to exchange SDP. No PeerJS cloud, STUN/TURN server or external network.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startLocalPreview} from '../backend/local-preview.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const preview=await startLocalPreview();let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await context.route('**/*',r=>new URL(r.request().url()).origin===preview.origin?r.continue():r.abort());
 await context.addInitScript(()=>{
  localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));
  class E{constructor(){this.handlers={};}on(k,fn){(this.handlers[k]??=[]).push(fn);return this;}emit(k,v){for(const f of this.handlers[k]??[])f(v);}}
  const gathered=pc=>pc.iceGatheringState==='complete'?Promise.resolve():new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>{pc.removeEventListener('icegatheringstatechange',changed);reject(Error('Local ICE gathering timed out'));},10000);
   function changed(){if(pc.iceGatheringState==='complete'){clearTimeout(timeout);pc.removeEventListener('icegatheringstatechange',changed);resolve();}}
   pc.addEventListener('icegatheringstatechange',changed);changed();
  });
  class Channel extends E{
   constructor(owner,peer,id,initiator){
    super();this.owner=owner;this.peer=peer;this.id=id;this.open=false;this.closed=false;
    this.pc=new RTCPeerConnection({iceServers:[]});
    this.pc.oniceconnectionstatechange=()=>this.emit('iceStateChanged',this.pc.iceConnectionState);
    if(initiator)this.attach(this.pc.createDataChannel('dartvibes-test',{ordered:true}));
    else this.pc.ondatachannel=e=>this.attach(e.channel);
   }
   attach(dc){this.dc=dc;
    dc.onopen=()=>{if(!this.closed){this.open=true;this.emit('open');}};
    dc.onmessage=e=>{if(!this.closed)this.emit('data',JSON.parse(e.data));};
    dc.onclose=()=>this.close();dc.onerror=()=>{this.emit('error');this.close();};
   }
   send(data){if(this.open&&this.dc.readyState==='open')this.dc.send(JSON.stringify(data));}
   signal(kind,sdp){this.owner.bus.postMessage({kind,id:this.id,from:this.owner.id,to:this.peer,sdp});}
   async offer(){await this.pc.setLocalDescription(await this.pc.createOffer());await gathered(this.pc);if(!this.closed)this.signal('offer',this.pc.localDescription.toJSON());}
   async answer(sdp){await this.pc.setRemoteDescription(sdp);await this.pc.setLocalDescription(await this.pc.createAnswer());await gathered(this.pc);if(!this.closed)this.signal('answer',this.pc.localDescription.toJSON());}
   close(){if(this.closed)return;this.closed=true;this.open=false;this.owner.channels.delete(this.id);this.dc?.close();this.pc.close();this.emit('close');}
   fail(e){if(!this.closed){window.__rtcErrors152.push(String(e));this.close();}}
  }
  window.__rtcErrors152=[];
  window.Peer=class Peer extends E{
   constructor(id,options){super();this.id=id;this.options=options;this.open=false;this.destroyed=false;this.disconnected=false;this.channels=new Map();this.bus=new BroadcastChannel('dv152-local-sdp');window.__rtcPeer152=this;
    this.bus.onmessage=e=>{const m=e.data;if(m.to!==this.id||this.destroyed)return;
     if(m.kind==='offer'){const c=new Channel(this,m.from,m.id,false);this.channels.set(m.id,c);this.emit('connection',c);void c.answer(m.sdp).catch(e=>c.fail(e));}
     else if(m.kind==='answer'){const c=this.channels.get(m.id);if(c)void c.pc.setRemoteDescription(m.sdp).catch(e=>c.fail(e));}
    };
    setTimeout(()=>{if(!this.destroyed){this.open=true;this.emit('open');}},10);
   }
   connect(peer){const c=new Channel(this,peer,crypto.randomUUID(),true);this.channels.set(c.id,c);void c.offer().catch(e=>c.fail(e));return c;}
   reconnect(){if(!this.destroyed){this.disconnected=false;this.open=true;this.emit('open');}}
   destroy(){if(this.destroyed)return;this.destroyed=true;this.open=false;for(const c of [...this.channels.values()])c.close();this.bus.close();}
  };
 });
 const errors=[];
 async function page(){const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000);await p.goto(preview.origin);await p.locator('#dv13Performance').waitFor({state:'attached'});await p.locator('#trainNav').click();await p.locator('#homePanel button.menuTile133').filter({hasText:'Online spelen'}).click();return p;}
 const host=await page(),guest=await page();
 const h=host.locator('dialog.live87[open]'),g=guest.locator('dialog.live87[open]');
 await h.getByRole('textbox',{name:'Bijnaam'}).fill('Host');await h.getByRole('combobox',{name:'Startscore'}).selectOption('301');await h.getByRole('button',{name:'Uitnodiging maken'}).click();
 const code=await h.getByRole('textbox',{name:'Kamercode',exact:true}).inputValue();
 await g.getByText('Ik heb een uitnodiging',{exact:true}).click();await g.getByRole('textbox',{name:'Uitnodigingslink'}).fill(code);await g.getByRole('button',{name:'Deelnemen met uitnodiging'}).click();await g.getByRole('textbox',{name:'Bijnaam'}).fill('Guest');await g.getByRole('button',{name:'Meedoen'}).click();
 await h.getByRole('button',{name:'Accepteren',exact:true}).click();
 await h.getByRole('button',{name:'Klaar',exact:true}).click();await g.getByRole('button',{name:'Klaar',exact:true}).click();
 await h.getByRole('textbox',{name:'Score invoeren'}).fill('100');await h.getByRole('button',{name:'Score invullen'}).click();
 await g.getByRole('textbox',{name:'Score invoeren'}).fill('60');assert.deepEqual(await g.locator('.scores87 strong').allTextContents(),['201','301']);
 const native=async p=>p.evaluate(()=>[...window.__rtcPeer152.channels.values()].some(c=>c.dc instanceof RTCDataChannel&&c.dc.readyState==='open'&&c.pc.connectionState==='connected'));
 assert.equal(await native(host),true);assert.equal(await native(guest),true);
 await guest.evaluate(()=>{for(const c of window.__rtcPeer152.channels.values())c.close();});
 await g.getByText(/Verbinding weg|Wedstrijd gepauzeerd/).first().waitFor();
 await g.getByRole('textbox',{name:'Score invoeren'}).waitFor();
 assert.equal(await g.getByRole('textbox',{name:'Score invoeren'}).inputValue(),'60');
 assert.deepEqual(await h.locator('.scores87 strong').allTextContents(),['201','301']);
 await g.getByRole('button',{name:'Score invullen'}).click();
 await h.getByRole('textbox',{name:'Score invoeren'}).waitFor();
 assert.deepEqual(await h.locator('.scores87 strong').allTextContents(),['201','241']);
 await g.getByText('Host is aan de beurt',{exact:true}).waitFor();assert.deepEqual(await g.locator('.scores87 strong').allTextContents(),['201','241']);
 assert.deepEqual(await host.evaluate(()=>window.__rtcErrors152),[]);assert.deepEqual(await guest.evaluate(()=>window.__rtcErrors152),[]);assert.deepEqual(errors,[]);
 console.log('PASS: native RTCDataChannel scoring and reconnect over local ICE, local SDP signaling only.');
}finally{await browser?.close();await preview.close();}

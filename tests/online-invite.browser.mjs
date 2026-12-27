import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const browserName=process.env.BROWSER_ENGINE||'chromium',engine=createRequire(import.meta.url)('playwright')[browserName];
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream'});res.end(await readFile(path));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await engine.launch({headless:true,...(browserName==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}: {})});
 const ctx=await browser.newContext({viewport:{width:360,height:740}});
 // Test-only deterministic transport across two real browser tabs; no live signaling, no external traffic.
 await ctx.addInitScript(()=>{
  localStorage.setItem('dartvibesnl-language',JSON.stringify('nl'));
  class E{constructor(){this.handlers={};}on(k,fn){(this.handlers[k]??=[]).push(fn);return this;}emit(k,v){for(const f of this.handlers[k]??[])f(v);}}
  class Channel extends E{
   constructor(owner,peer,id){super();this.owner=owner;this.peer=peer;this.id=id;this.open=false;this.closed=false;}
   transmit(kind,data){this.owner.bus.postMessage({kind,from:this.owner.id,to:this.peer,id:this.id,data});}
   send(data){
    if(!this.open)return;
    if(data.state){window.__lastState=data;if(window.__dropNextState){window.__dropNextState=false;return;}}
    if(data.join&&window.__holdJoin){window.__heldJoin={channel:this,data};return;}
    if(data.type==='score')window.__lastScore=data;
    this.transmit('data',data);
   }
   ready(){if(!this.closed){this.open=true;this.emit('open');}}
   close(remote=false){if(this.closed)return;this.closed=true;this.open=false;if(!remote)this.transmit('close');this.owner.channels.delete(this.id);this.emit('close');}
  }
  window.Peer=class Peer extends E{
   constructor(id,options){super();this.options=options;this.id=id;this.open=false;this.destroyed=false;this.disconnected=false;this.channels=new Map();this.bus=new BroadcastChannel('dv-online-invite-test');window.__fakePeer=this;
    this.bus.onmessage=e=>{const m=e.data;if(m.to!==this.id||this.destroyed)return;
     if(m.kind==='request'){const c=new Channel(this,m.from,m.id);this.channels.set(m.id,c);this.emit('connection',c);c.ready();c.transmit('ack');return;}
     const c=this.channels.get(m.id);if(!c)return;if(m.kind==='ack')c.ready();else if(m.kind==='data')c.emit('data',m.data);else if(m.kind==='close')c.close(true);
    };setTimeout(()=>{if(!this.destroyed){this.open=true;this.emit('open');}},10);
   }
   connect(id){const c=new Channel(this,id,crypto.randomUUID());this.channels.set(c.id,c);if(window.__failConnectOnce){window.__failConnectOnce=false;setTimeout(()=>c.emit('iceStateChanged','failed'),30);}else c.transmit('request');return c;}
   reconnect(){this.disconnected=false;this.open=true;this.emit('open');}
   destroy(){if(this.destroyed)return;for(const c of [...this.channels.values()])c.close();this.destroyed=true;this.bus.close();}
  };
 });
 const errors=[],url='http://127.0.0.1:'+server.address().port+'/index.html';
 const page=async()=>{const p=await ctx.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.locator('#dv13Performance').waitFor({state:'attached'});return p;};
 const open=async p=>{await p.locator('#trainNav').click();await p.locator('#homePanel button.menuTile133').filter({hasText:'Online spelen'}).click();return p.locator('dialog.live87[open]');};
 const host=await page(),guest=await page();let h=await open(host),g=await open(guest);
 await g.getByText('Ik heb een uitnodiging',{exact:true}).click();await g.getByRole('textbox',{name:'Uitnodigingslink'}).fill('https://invalid.example/#duel=bad');await g.getByRole('button',{name:'Deelnemen met uitnodiging'}).click();assert.match(await g.innerText(),/Geen geldige DartVibesNL/);
 await h.getByRole('textbox',{name:'Bijnaam'}).fill('Host');await h.getByRole('combobox',{name:'Startscore'}).selectOption('301');await h.getByRole('combobox',{name:'Gewonnen legs per set'}).selectOption('1');await h.getByRole('button',{name:'Uitnodiging maken'}).click();
 const codeField=h.getByRole('textbox',{name:'Kamercode',exact:true});await codeField.waitFor();const code=await codeField.inputValue();assert.match(code,/^[a-f0-9-]{36}$/);
 const link=await h.getByRole('textbox',{name:'Privé-uitnodigingslink'}).inputValue();assert.ok(link.endsWith('#duel='+code));
 await h.getByRole('button',{name:'QR-code tonen'}).click();await h.getByRole('img',{name:'QR-code voor privéwedstrijd'}).waitFor();
 await g.getByRole('textbox',{name:'Uitnodigingslink'}).fill('invalid');await g.getByText('Geen geldige DartVibesNL-uitnodiging. Controleer de link of code.',{exact:true}).waitFor();await g.getByRole('textbox',{name:'Uitnodigingslink'}).fill(code);await g.getByText('Geldige uitnodiging. Je kunt deelnemen.',{exact:true}).waitFor();await g.getByRole('textbox',{name:'Uitnodigingslink'}).press('Enter');g=guest.locator('dialog.live87[open]');await g.getByRole('textbox',{name:'Bijnaam'}).fill('Guest');await guest.evaluate(()=>{window.__failConnectOnce=true;});await g.getByRole('button',{name:'Meedoen'}).click();
 await g.getByText(/Dataverbinding niet gelukt.*herstelpoging 1 van 2/).waitFor();
 await h.getByRole('button',{name:'Accepteren',exact:true}).waitFor();await g.getByText(/organisator moet je eerst accepteren/).waitFor();
 assert.equal(await g.getByRole('button',{name:'Klaar',exact:true}).count(),0);assert.ok(await guest.evaluate(()=>window.__fakePeer.options.config.iceServers.some(s=>Array.isArray(s.urls)&&s.urls.some(u=>u.includes('transport=tcp')))));
 await h.getByRole('button',{name:'Weigeren',exact:true}).click();await g.getByText(/aanvraag geweigerd/).waitFor();await g.getByRole('button',{name:'Opnieuw verbinden'}).click();await h.getByRole('button',{name:'Accepteren',exact:true}).click();
 await g.getByRole('button',{name:'Klaar',exact:true}).waitFor();await h.getByRole('button',{name:'Klaar',exact:true}).click();await g.getByText('Host · klaar',{exact:true}).waitFor();await g.getByRole('button',{name:'Klaar',exact:true}).click();
 await h.getByRole('textbox',{name:'Score invoeren'}).waitFor();await h.getByRole('button',{name:'100',exact:true}).click();await h.getByRole('button',{name:'Score invullen'}).click();
 await g.getByRole('textbox',{name:'Score invoeren'}).waitFor();assert.deepEqual(await g.locator('.scores87 strong').allTextContents(),['201','301']);
 // Duplicate snapshots must not clear a score that the guest is typing.
 await g.getByRole('button',{name:'60',exact:true}).click();
 await host.evaluate(()=>{for(const c of window.__fakePeer.channels.values())c.send(window.__lastState);});
 await guest.waitForTimeout(150);
 assert.equal(await g.getByRole('textbox',{name:'Score invoeren'}).inputValue(),'60');
 // An unsent draft survives an authenticated reconnect at the same revision.
 await guest.evaluate(()=>{window.__holdJoin=true;for(const c of window.__fakePeer.channels.values())c.emit('iceStateChanged','failed');});
 await guest.waitForFunction(()=>!!window.__heldJoin);
 await guest.evaluate(()=>{window.__holdJoin=false;const {channel,data}=window.__heldJoin;channel.send(data);});
 await g.getByRole('textbox',{name:'Score invoeren'}).waitFor();
 assert.equal(await g.getByRole('textbox',{name:'Score invoeren'}).inputValue(),'60');
 assert.deepEqual(await h.locator('.scores87 strong').allTextContents(),['201','301']);
 await guest.evaluate(()=>{window.__heldJoin=null;});

 // Lose one acknowledgement: host records the score once, guest waits then reconnects.
 await host.evaluate(()=>{window.__dropNextState=true;});
 await g.getByRole('button',{name:'Score invullen'}).click();
 await g.getByText('Wachten op bevestiging van de organisator…').waitFor();
 assert.equal(await g.getByRole('button',{name:'Score invullen'}).count(),0);
 await h.getByRole('textbox',{name:'Score invoeren'}).waitFor();
 assert.deepEqual(await h.locator('.scores87 strong').allTextContents(),['201','241']);
 await g.getByText('Host is aan de beurt',{exact:true}).waitFor({timeout:20000});
 assert.deepEqual(await g.locator('.scores87 strong').allTextContents(),['201','241']);
 // A delayed duplicate score cannot be counted a second time.
 await guest.evaluate(()=>{for(const c of window.__fakePeer.channels.values())c.send(window.__lastScore);});
 await guest.waitForTimeout(150);
 assert.deepEqual(await h.locator('.scores87 strong').allTextContents(),['201','241']);
 // Fail ICE after authorization; keep the host paused even when the new channel opens,
 // until the original guest's reconnect handshake has been verified.
 await guest.evaluate(()=>{window.__holdJoin=true;for(const c of window.__fakePeer.channels.values())c.emit('iceStateChanged','failed');});
 await h.getByText('Wedstrijd gepauzeerd tot de verbinding terug is.').waitFor();
 await guest.waitForFunction(()=>!!window.__heldJoin);
 assert.equal(await h.getByRole('textbox',{name:'Score invoeren'}).count(),0);
 await guest.evaluate(()=>{window.__holdJoin=false;const {channel,data}=window.__heldJoin;channel.send(data);});
 await h.getByRole('textbox',{name:'Score invoeren'}).waitFor();assert.deepEqual(await h.locator('.scores87 strong').allTextContents(),['201','241']);
 for(const width of [320,360,768,1366]){await host.setViewportSize({width,height:740});const bounds=await h.evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth,over:[...e.querySelectorAll('*')].filter(n=>n.getClientRects().length&&n.getBoundingClientRect().right>e.getBoundingClientRect().right+1).map(n=>({tag:n.tagName,cls:n.className,text:n.textContent.slice(0,35)})).slice(0,8)}));assert.ok(bounds.scroll<=bounds.client+2,'online dialog overflow at '+width+' '+JSON.stringify(bounds));}
 await h.getByRole('button',{name:'Sluiten',exact:true}).click();assert.deepEqual(errors,[]);
 console.log('PASS: private code/link, rejection, approval, QR, ready, synced scoring, duplicate frames, lost acknowledgement, verified reconnect, responsive layouts (simulated transport).');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

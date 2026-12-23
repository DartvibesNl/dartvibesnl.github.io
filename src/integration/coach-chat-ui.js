import {chatKey,readChat,saveChat,clearChat,coachTurn,welcome,suggestions} from '../analysis/coach-chat.js';
import {liveProfile,liveReport} from './live.js';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b;};
export function mountCoachChat({getProfile,allowed,openGame,gameName}){
  const root=el('section',null,'dv14-chat');root.id='dv14Chat';root.setAttribute('aria-labelledby','dv14ChatTitle');
  const title=el('h3','Coachgesprek');title.id='dv14ChatTitle';
  const heading=el('div',null,'dv14-chat-head');
  const reset=button('Wis gesprek',()=>{
    const p=getProfile();if(!p||p!==active||!allowed())return;
    if(!confirm('Alleen dit coachgesprek wissen? Scores, trainingsplannen en carrière blijven behouden.'))return;
    try{clearChat(localStorage,p);lastRaw=undefined;input.value='';refresh();}catch(e){status.textContent='Wissen mislukt: '+e.message;}
  });
  heading.append(title,reset);
  const note=el('p','Lokale coach · werkt offline met vaste kennis en gespreksregels. De laatste 12 vraag-antwoordparen blijven in dit profiel op dit apparaat en kunnen in een gegevensback-up zitten.','dv14-note');
  const log=el('div',null,'dv14-log');log.id='dv14Messages';log.setAttribute('role','log');log.setAttribute('aria-label','Coachgesprek');log.setAttribute('aria-live','polite');
  const quick=el('div',null,'dv14-quick');
  const action=el('div',null,'dv14-action');
  const form=el('form',null,'dv14-compose');const input=el('textarea');input.id='dv14Input';input.rows=2;input.maxLength=500;input.placeholder='Typ je dartsvraag…';input.setAttribute('aria-label','Typ je dartsvraag');
  const send=el('button','Verstuur');send.type='submit';send.id='dv14Send';form.append(input,send);
  const status=el('p',null,'dv14-note');status.id='dv14ChatStatus';status.setAttribute('role','status');
  root.append(heading,note,log,quick,action,form,status);
  let active=null,lastRaw,usable=false;
  function bubble(role,text){const box=el('div',null,'dv14-message '+(role==='user'?'dv14-user':'dv14-coach'));box.append(el('small',role==='user'?'Jij':'Coach'),el('p',text));return box;}
  function render(chat){log.replaceChildren(bubble('coach',welcome),...chat.messages.map(m=>bubble(m.role,m.text)));quick.hidden=chat.messages.length>0;log.scrollTop=log.scrollHeight;}
  function setEnabled(on){usable=on;input.disabled=send.disabled=!on;for(const b of quick.children)b.disabled=!on;reset.disabled=!active;}
  function refresh(){
    const profile=getProfile();if(profile!==active){active=profile;lastRaw=undefined;input.value='';action.replaceChildren();log.replaceChildren();status.textContent='';}
    if(!profile){setEnabled(false);status.textContent='Open een lokaal profiel om te chatten.';return;}
    try{
      const raw=localStorage.getItem(chatKey(profile));
      if(raw!==lastRaw||!usable){const chat=readChat(localStorage,profile);render(chat);action.replaceChildren();lastRaw=raw;}
      setEnabled(true);status.textContent='';
    }catch{setEnabled(false);log.replaceChildren();action.replaceChildren();status.textContent='Gesprek kan niet worden gelezen. Wis het alleen als je opnieuw wilt beginnen.';}
  }
  function submit(){
    const profile=getProfile();if(!usable||!allowed()||profile!==active||!profile)return;
    const draft=input.value.trim();if(!draft)return;
    try{
      const raw=localStorage.getItem(chatKey(profile));const chat=readChat(localStorage,profile);let report=null;
      try{report=liveReport(liveProfile(localStorage,profile),profile,0,'auto');}catch{/* missing stats do not block conversation */}
      const result=coachTurn(chat,draft,report);
      if(profile!==getProfile()||raw!==localStorage.getItem(chatKey(profile)))throw Error('Gesprek gewijzigd; probeer opnieuw.');
      saveChat(localStorage,profile,result.chat);lastRaw=localStorage.getItem(chatKey(profile));input.value='';render(result.chat);status.textContent='';action.replaceChildren();
      if(result.game)action.append(button('Open '+gameName(result.game)+' →',()=>{if(allowed()&&getProfile()===profile)openGame(result.game);}));
    }catch(e){status.textContent='Bericht niet opgeslagen: '+e.message;}
  }
  for(const s of suggestions)quick.append(button(s,()=>{input.value=s;submit();}));
  form.addEventListener('submit',e=>{e.preventDefault();submit();});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}});
  window.addEventListener('storage',e=>{if(active&&(e.key===null||e.key===chatKey(active)))refresh();});
  setEnabled(false);return {root,refresh};
}

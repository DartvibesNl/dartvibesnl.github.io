// Polar coordinates in makeBoard's 200 x 200 viewBox. Keep clear of the wires.
export function landing(hit, aim, avg, order, rng=Math.random) {
  const skill=Math.min(1,Math.max(0,((Number(avg)||40)-35)/55));
  const jitter=()=> (rng()+rng()-1)*(1-.62*skill);
  const sector=s=>order.indexOf(Number(s?.slice(1)));
  const target=sector(aim);
  let index=sector(hit), angle=index+jitter()*.43, radius, outer=false;
  if(hit==='Bull'||hit==='25'){
    angle=rng()*20;
    radius=hit==='Bull'?2.9*Math.sqrt(rng())*(1-.5*skill):5.75+jitter()*1.7;
  }else if(index<0){
    angle=(target<0?rng()*20:target)+jitter()*.38;
    radius=87+jitter()*1.25;
  }else if(hit[0]==='T')radius=48.5+jitter()*1.95;
  else if(hit[0]==='D')radius=82+jitter()*2.4;
  else {
    const delta=(target-index+30)%20-10;
    if(target>=0&&Math.abs(delta)===1)angle=index+Math.sign(delta)*(.32+.1*jitter());
    outer=aim?.startsWith('D')||rng()<.55;
    const distance=1+Math.abs(jitter())*18;
    radius=aim?.startsWith('D')?79-distance:outer?51+distance:46-distance;
  }
  const a=angle*Math.PI/10;
  return {x:100+radius*Math.sin(a),y:100-radius*Math.cos(a),outer};
}

function impact86(svg,x,y,index,name,bounce=false){
  const node=(tag,attrs)=>{
    const el=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    return el;
  };
  const hue=[...name].reduce((n,c)=>(n*31+c.charCodeAt(0))%360,161);
  const color='hsl('+hue+' 92% 64%)';
  const angle=(x>158?-115:y<33?45:-43)+index*8-8;
  const group=node('g',{transform:'translate('+x+' '+y+') rotate('+angle+')'});
  const icon=node('g',{class:bounce?'dart86 bounce86':'dart86'});
  icon.append(node('path',{d:'M0 0 L23 1.8',stroke:'#04090d','stroke-opacity':.6,'stroke-width':2.2}),
    node('path',{d:'M0 0 H21',stroke:'#e9f4ff','stroke-width':.85}),
    node('rect',{x:4,y:-1.12,width:10,height:2.24,rx:.9,fill:'#98aab5',stroke:'#152632','stroke-width':.45}),
    node('path',{d:'M6 -1v2 M8 -1v2 M10 -1v2 M12 -1v2',stroke:'#293842','stroke-width':.7}),
    node('path',{d:'M17 0 L21 -3.2 L26 -3 L24 0 L26 3 L21 3.2 Z',fill:color,stroke:'#122331','stroke-width':.55}),
    node('path',{d:'M17 0 H24',stroke:'white','stroke-width':.6}),
    node('circle',{cx:0,cy:0,r:1.55,fill:'#fff',stroke:'#051820','stroke-width':.75}));
  group.append(icon);svg.querySelector('.boardMarks').append(group);
  if(bounce)setTimeout(()=>group.remove(),340);
}

export function replay(frames,name,speed,board,order,avg,current,done,panel,sound=()=>{},zoom=false){
  const box=document.createElement('dialog');
  box.className='dvFlight';
  box.setAttribute('aria-label','Beurt van de dartbot');
  box.innerHTML='<header><strong></strong><small></small><output></output></header><div class="flightBoard"></div><footer><span>·</span><span>·</span><span>·</span><button type="button">Overslaan</button></footer>';
  box.querySelector('strong').textContent=name;
  box.querySelector('.flightBoard').append(board);
  const slots=box.querySelectorAll('span'),score=box.querySelector('output');
  const hint=frame=>box.querySelector('small').textContent=frame?.route?.map(h=>h.replace(/^S/,'')).join(' → ')||'';
  hint(frames[0]);
  score.textContent=frames[0].before;
  const unified=panel.id==='uGame';
  const scores=panel.querySelector(unified?'#uScores':panel.id==='extraActive'?'#extraScore':panel.id==='battlePanel30'?'#battleScores30':'.scoreboard');
  const bot=unified?scores?.children[1]:panel.querySelector('#botPanel');
  const rest=panel.id==='gamePanel'&&panel.dataset.mode63==='121'?null:bot?.querySelector(unified?'.scoreTop40 strong':panel.id==='extraActive'?'strong':'#otherScore');
  const original=rest?.textContent;
  const turn=unified?panel.querySelector('#uTurn'):null;
  const previous=turn?.textContent;
  if(turn)turn.textContent=name+' is aan de beurt';
  const place=()=>{
    const rect=scores?.getBoundingClientRect();
    const bottom=Math.max(rect?.bottom||0,turn?.getBoundingClientRect().bottom||0);
    if(!rect?.height||bottom>innerHeight-155||rect.top<0){
      box.classList.remove('inline84');return;
    }
    box.classList.add('inline84');
    box.style.setProperty('--top84',Math.ceil(bottom+6)+'px');
    box.style.setProperty('--center84',(rect.left+rect.width/2)+'px');
    box.style.setProperty('--width84',rect.width+'px');
  };
  panel.classList.add('throwing84');
  if(rest)rest.textContent=frames[0].before;
  (document.fullscreenElement||document.body).append(box);
  place();
  const observer=new ResizeObserver(place);
  if(scores)observer.observe(scores);
  if(turn)observer.observe(turn);
  window.addEventListener('resize',place);
  const oldScroll=panel.scrollTop;
  panel.scrollTop=0;
  let timer,highlight,i=0;
  function finish(){
    clearTimeout(timer);
    observer.disconnect();
    window.removeEventListener('resize',place);
    panel.classList.remove('throwing84');
    if(turn&&turn.isConnected)turn.textContent=previous;
    panel.querySelector('#last85')?.remove();
    if(turn&&current()&&panel.dataset.mode==='x01'&&panel.dataset.input==='number'&&previous?.includes('beurt')){
      const last=document.createElement('section');
      last.id='last85';
      const svg=board.cloneNode(true);
      svg.querySelectorAll('.bounce86').forEach(n=>n.remove());
      svg.querySelector('.lit')?.classList.remove('lit');
      for(const frame of frames.slice(i)){
        const {x,y}=landing(frame.hit,frame.aim,avg,order);
        if(!frame.bounce)impact86(svg,x,y,frames.indexOf(frame),name);
      }
      const label=document.createElement('div');
      label.textContent=name+' · Laatste beurt';
      const hits=document.createElement('strong');
      hits.textContent=frames.map(f=>f.bounce?'Bounce':f.hit).join('   ·   ');
      label.append(hits);last.append(svg,label);turn.after(last);
    }
    if(rest&&rest.isConnected)rest.textContent=original;
    box.remove();
    panel.scrollTop=oldScroll;
    if(current())done();
  }
  box.onclose=finish;
  box.querySelector('button').onclick=()=>box.close();
  box.querySelector('.flightBoard').onclick=()=>box.close();
  box.showModal();
  place();
  // Reserve the end of the last dart's interval for viewing its impact.
  const start=performance.now(),hold=Math.min(560,speed*.45);
  function schedule(){
    const end=i===frames.length;
    const extra=frames[i]?.route?.length?Math.min(145,speed*.08):0;
    const at=end?frames.length*speed:(i+1)*speed-hold+extra;
    timer=setTimeout(step,Math.max(0,start+at-performance.now()));
  }
  function step(){
    if(!box.open)return;
    if(!current()||!panel.getClientRects().length||i===frames.length){box.close();return;}
    highlight?.classList.remove('lit');
    const {hit,aim,after}=frames[i];
    const spot=landing(hit,aim,avg,order);
    const prior=frames[i-1]?.spot;
    if(prior&&frames[i-1].hit===hit&&spot.outer===prior.outer&&/^[DST]/.test(hit)){
      spot.x=spot.x*.6+prior.x*.4;spot.y=spot.y*.6+prior.y*.4;
    }
    frames[i].spot=spot;
    const {x,y,outer}=spot;
    if(zoom&&!matchMedia("(prefers-reduced-motion: reduce)").matches)board.animate([{transform:"scale(1)"},{transform:"scale(1.3)",transformOrigin:x/2+"% "+y/2+"%",offset:.45},{transform:"scale(1)"}],{duration:Math.min(800,speed*.85)});
    highlight=[...board.querySelectorAll('[data-hit]')].filter(n=>n.dataset.hit===hit)[Number(outer)];
    highlight?.classList.add('lit');
    const bounce=frames[i].bounce;sound(bounce);
    if(bounce){
      const theta=order.indexOf(Number(aim.slice(1)))*Math.PI/10;
      impact86(board,100+51*Math.sin(theta),100-51*Math.cos(theta),i,name,true);
    }else impact86(board,x,y,i,name);
    slots[i++].textContent=bounce?'Bounce':hit;
    score.textContent=after;
    if(rest)rest.textContent=String(after).replace(/^Bust · /,'');
    hint(frames[i]);
    schedule();
  }
  schedule();
}

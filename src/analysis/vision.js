// Local, deterministic computer vision. No images are sent or persisted.
// All lengths in normalized board space are millimetres.
const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const dst=[{x:0,y:-170},{x:170,y:0},{x:0,y:170},{x:-170,y:0}];
const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function solve(a){
 for(let i=0;i<8;i++){
  let k=i;for(let j=i+1;j<8;j++)if(Math.abs(a[j][i])>Math.abs(a[k][i]))k=j;
  if(Math.abs(a[k][i])<1e-10)return null;
  [a[i],a[k]]=[a[k],a[i]];const q=a[i][i];for(let j=i;j<9;j++)a[i][j]/=q;
  for(let k=0;k<8;k++)if(k!==i){const q=a[k][i];for(let j=i;j<9;j++)a[k][j]-=q*a[i][j];}
 }
 return a.map(r=>r[8]);
}
export function projectPoint(p,c){
 if(!finite(p)||!Array.isArray(c?.matrix)||c.matrix.length!==8)return null;
 const [a,b,d,e,f,g,h,i]=c.matrix,den=h*p.x+i*p.y+1;
 if(Math.abs(den)<1e-8)return null;
 const x=(a*p.x+b*p.y+d)/den,y=(e*p.x+f*p.y+g)/den;
 return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;
}
export function calibrateBoard(points,width,height){
 if(!Array.isArray(points)||points.length!==5||!points.every(p=>finite(p)&&p.x>=0&&p.x<width&&p.y>=0&&p.y<height))throw Error('Tik op vijf geldige punten in beeld.');
 const [bull,...rim]=points;
 // Taps ordered top, right, bottom, left. Screen axes may rotate slightly, but no mirrored feed.
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
 if(rim.some((p,i)=>cross(p,rim[(i+1)%4],rim[(i+2)%4])<=0))throw Error('Volg de volgorde: D20, D6, D3 en D11.');
 const radii=rim.map(p=>distance(p,bull)),min=Math.min(...radii),max=Math.max(...radii);
 if(min<95||max/min>2.2||Math.min(distance(rim[0],rim[2]),distance(rim[1],rim[3]))<190)throw Error('Bord te klein of te schuin. Zet de camera stil en dichterbij.');
 const rows=rim.flatMap(({x,y},i)=>{const u=dst[i].x,v=dst[i].y;return [[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]];});
 const matrix=solve(rows);if(!matrix)throw Error('Kalibratie niet geldig. Probeer opnieuw.');
 const c={matrix,width,height,bull:{...bull},rim:rim.map(p=>({...p})),radius:min};
 const center=projectPoint(bull,c);if(!center||Math.hypot(center.x,center.y)>5)throw Error('De vijf punten komen niet overeen. Tik nauwkeurig op de bull en buitenranden.');
 // Validate polygon geometry and local projection. No extreme distortion or singularity in the board.
 for(const p of [bull,...rim]){const q=projectPoint(p,c);if(!q)throw Error('Ongeldige perspectiefcorrectie.');}
 c.error=Math.hypot(center.x,center.y)+170/min;
 return c;
}
export function segmentAt(p,tolerance=2){
 if(!finite(p))return null;
 const r=Math.hypot(p.x,p.y),a=Math.atan2(p.x,-p.y),index=Math.round(a*10/Math.PI),n=order[(index+20)%20];
 const ring=r>170?'Mis':r<6.35?'Bull':r<15.9?'25':r>=162?'D':r>=99&&r<=107?'T':'S';
 const label=['D','T','S'].includes(ring)?ring+n:ring;
 const value=ring==='Mis'?0:ring==='Bull'?50:ring==='25'?25:n*(ring==='D'?2:ring==='T'?3:1);
 const margin=Math.min(...[6.35,15.9,99,107,162,170].map(k=>Math.abs(k-r)),r>15.9&&r<=170?r*Math.sin((.5-Math.abs(a*10/Math.PI-index))*Math.PI/10):Infinity);
 return {label,value,wire:margin<=tolerance,margin};
}
function validFrame(a,c){return a&&a.length===c.width*c.height*4;}
export function createVision(c){
 const {width:w,height:h}=c,N=w*h,roi=new Uint8Array(N);
 let area=0;
 // Precompute perspective-aware region. Include outer rim for uncertain edge hits.
 const limit=183;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=projectPoint({x,y},c);if(p&&Math.hypot(p.x,p.y)<=limit){roi[y*w+x]=1;area++;}
 }
 const minMotion=Math.max(9,Math.round(area*.00020));
 function compare(a,b,mask=false){
  if(!validFrame(a,c)||!validFrame(b,c))throw Error('Beeldformaat gewijzigd; kalibreer opnieuw.');
  // Median per-channel offset separates exposure changes from new local objects.
  const hist=Array.from({length:3},()=>new Int32Array(511));let samples=0;
  for(let p=0;p<N;p+=7)if(roi[p]){
   for(let j=0;j<3;j++)hist[j][b[p*4+j]-a[p*4+j]+255]++;samples++;
  }
  const offsets=hist.map(bins=>{let s=0;for(let i=0;i<511;i++){s+=bins[i];if(s>=samples/2)return i-255;}return 0;});
  let changed=0,raw=0;const out=mask?new Uint8Array(N):null;
  for(let p=0;p<N;p++)if(roi[p]){
   const k=p*4;let d=0,u=0;
   for(let j=0;j<3;j++){const v=b[k+j]-a[k+j];d+=Math.abs(v-offsets[j]);u+=Math.abs(v);}
   if(u>72)raw++;
   if(d>72){changed++;if(out)out[p]=1;}
  }
  const exposure=Math.max(...offsets.map(Math.abs))>12||raw>area*.18&&changed<raw*.3;
  return {changed,exposure,mask:out,quiet:changed<minMotion&&!exposure};
 }
 function components(mask){
   const list=[],queue=new Int32Array(N);
   for(let p=0;p<N;p++)if(mask[p]){
    let start=0,end=1;queue[0]=p;mask[p]=0;
    while(start<end){
     const q=queue[start++],x=q%w,y=Math.floor(q/w);
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy||x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
      const n=q+dy*w+dx;if(mask[n]){mask[n]=0;queue[end++]=n;}
     }
    }
    if(end>=Math.max(7,minMotion*.3))list.push(Array.from(queue.subarray(0,end),q=>({x:q%w,y:Math.floor(q/w)})));
   }
   return list.sort((a,b)=>b.length-a.length);
 }
 // Compare against the empty board as well as the previous stable frame.
 // Changes reverting to the empty image are removals, not new darts.
 function occupancy(base,frame,empty){
  const before=compare(empty,base,true),after=compare(empty,frame,true);
  let added=0,removed=0;
  for(let i=0;i<N;i++){if(after.mask[i]&&!before.mask[i])added++;if(before.mask[i]&&!after.mask[i])removed++;}
  return {added,removed,empty:after.quiet,exposure:before.exposure||after.exposure};
 }
 // Dispersed rim patches detect a shifted board without confusing a
 // single shaft with global motion. A textureless image has no anchors.
 function alignment(reference,frame){
  let anchors=0,changed=0;const sides=new Set();
  for(let i=0;i<4;i++)for(const f of [.18,.38,.62,.82]){
   const a=c.rim[i],b=c.rim[(i+1)%4],x=Math.round((a.x*(1-f)+b.x*f)*.96+c.bull.x*.04),y=Math.round((a.y*(1-f)+b.y*f)*.96+c.bull.y*.04);
   if(x<4||y<4||x>=w-4||y>=h-4)continue;
   let lo=255,hi=0,d=0,n=0;
   for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
    const k=((y+dy)*w+x+dx)*4;
    const a=(reference[k]+reference[k+1]+reference[k+2])/3,b=(frame[k]+frame[k+1]+frame[k+2])/3;
    lo=Math.min(lo,a);hi=Math.max(hi,a);d+=Math.abs(a-b);n++;
   }
   if(hi-lo<35)continue;
   anchors++;if(d/n>24){changed++;sides.add(i);}
  }
  return {anchors,changed,moved:anchors>=6&&changed>=Math.max(5,anchors*.45)&&sides.size>=3};
 }
 function quality(frame){
  let n=0,sum=0,dark=0,bright=0,edges=0;
  for(let i=0;i<N;i+=7)if(roi[i]){
   const k=i*4,v=(frame[k]+frame[k+1]+frame[k+2])/3;n++;sum+=v;
   if(v<25)dark++;if(v>245)bright++;
   if(i%w>0){const j=k-4;edges+=Math.abs(v-(frame[j]+frame[j+1]+frame[j+2])/3);}
  }
  return {brightness:Math.round(sum/Math.max(1,n)),dark:dark/Math.max(1,n),glare:bright/Math.max(1,n),detail:edges/Math.max(1,n)};
 }
 function detect(base,frame,direction='down',empty=null){
  const diff=compare(base,frame,true);
  if(diff.exposure)return {status:'uncertain',reason:'Licht veranderd. Controleer het bord en leg opnieuw een leeg bord vast.'};
  if(diff.quiet)return {status:'none'};
  if(empty){
   const o=occupancy(base,frame,empty);
   if(o.exposure)return {status:'uncertain',reason:'Licht veranderd. Controleer het lege bord.'};
   if(o.removed>=minMotion&&o.added<o.removed*.35)return {status:'removed',reason:'Pijl verwijderd; geen nieuwe score.'};
   if(o.removed>=minMotion&&o.added>=minMotion)return {status:'uncertain',reason:'Bord of meerdere pijlen veranderd. Controleer de kalibratie.'};
  }
  if(diff.changed>area*.065)return {status:'uncertain',reason:'Te veel beweging of schaduw. Wacht tot het beeld stil is.'};
  const groups=components(diff.mask),g=groups[0];
  if(!g||g.length<minMotion)return {status:'uncertain',reason:'Te weinig zichtbare verandering. Wijs het punt aan of vul handmatig in.'};
  if(groups[1]?.length>=g.length*.35)return {status:'uncertain',reason:'Meerdere objecten veranderd. Wijs één punt aan.'};
  const mx=g.reduce((s,p)=>s+p.x,0)/g.length,my=g.reduce((s,p)=>s+p.y,0)/g.length;
  let xx=0,xy=0,yy=0;for(const p of g){const dx=p.x-mx,dy=p.y-my;xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;}
  const theta=.5*Math.atan2(2*xy,xx-yy),dx=Math.cos(theta),dy=Math.sin(theta);
  const vectors={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]},v=vectors[direction]||vectors.down;
  const align=dx*v[0]+dy*v[1],sign=align<0?-1:1;
  const along=p=>sign*((p.x-mx)*dx+(p.y-my)*dy);
  let min=Infinity,max=-Infinity;for(const p of g){const s=along(p);min=Math.min(min,s);max=Math.max(max,s);}
  const len=max-min,minor=(xx+yy-Math.hypot(xx-yy,2*xy))/2,major=(xx+yy+Math.hypot(xx-yy,2*xy))/2;
  if(len<10||major/Math.max(1,minor)<3.2||Math.abs(align)<.5)return {status:'uncertain',reason:'Geen duidelijke richting of pijlvorm. Wijs het inslagpunt aan.'};
  const tips=g.filter(p=>along(p)>=max-Math.max(1.2,len*.045));
  // A thin darkening can be a shadow OR a dark dart; do not silently
  // trust it. A strongly wider chosen endpoint is likely the flight.
  const tail=g.filter(p=>along(p)<=min+Math.max(2,len*.15));
  const head=g.filter(p=>along(p)>=max-Math.max(2,len*.15));
  const dark=g.filter(p=>{const i=(p.y*w+p.x)*4;return frame[i]+frame[i+1]+frame[i+2]<base[i]+base[i+1]+base[i+2]-72;}).length/g.length;
  const ambiguous=dark>.8||head.length>tail.length*1.65;
  const point={x:tips.reduce((s,p)=>s+p.x,0)/tips.length,y:tips.reduce((s,p)=>s+p.y,0)/tips.length};
  const boardPoint=projectPoint(point,c);
  if(!boardPoint)return {status:'uncertain',reason:'Punt buiten kalibratie.'};
  const tolerance=Math.max(2,c.error+170/c.radius*Math.max(1,Math.sqrt(Math.max(0,minor)/g.length)*.8));
  const result=segmentAt(boardPoint,tolerance);
  if(!result||result.label==='Mis')return {status:'uncertain',reason:'Punt buiten het bord. Registreer een misser handmatig.',point};
  const review=result.wire||ambiguous;
  const confidence=review?'controle':Math.abs(align)>.8&&result.margin>tolerance*1.5&&tail.length>head.length*1.15?'sterk':'matig';
  return {status:review?'review':'detected',reason:ambiguous?'Schaduw, donkere pijl of onduidelijke punt; controleer handmatig.':result.wire?'Punt te dicht bij een draad; controleer het vak.':'Nieuwe pijl gevonden.',point,boardPoint,...result,wire:review,tolerance,confidence};
 }
 return {compare,detect,occupancy,alignment,quality,area,minMotion};
}

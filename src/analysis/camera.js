export const CAMERA_FORMAT='dv-camera-calibrated-v1';
const segments=/^(25|Bull|[SDT](?:[1-9]|1\d|20))$/;
export function normalizedPosition(point,bull,top){
  if(![point,bull,top].every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)))return null;
  const dx=top.x-bull.x,dy=top.y-bull.y,r=Math.hypot(dx,dy);
  if(r<20)return null;
  const px=point.x-bull.x,py=point.y-bull.y;
  const x=170*(px*(-dy)+py*dx)/(r*r),y=-170*(px*dx+py*dy)/(r*r);
  return Math.hypot(x,y)<=170?{x,y}:null;
}
export function cameraKey(profileId){
  if(typeof profileId!=='string'||!/^[A-Za-z0-9_-]+$/.test(profileId))throw Error('Ongeldig profiel.');
  return 'dartvibesnl-history'+(profileId==='default'?'':'-p-'+profileId)+'-camera13';
}
export function confirmedCapture(hits,bull,top,id,date=new Date().toISOString()){
  if(typeof id!=='string'||!id||!Array.isArray(hits)||hits.length<1||hits.length>3)return null;
  const points=hits.flatMap(h=>{
    if(h.wire||h.corrected||!segments.test(h.label))return [];
    const pos=normalizedPosition(h.point,bull,top);
    return pos?[{...pos,segment:h.label}]:[];
  });
  return points.length?{id,date,format:CAMERA_FORMAT,points}:null;
}
export function cameraRows(snapshot,profileId){
  let rows;try{rows=JSON.parse(snapshot?.raw?.find(r=>r.key===cameraKey(profileId))?.value??'[]');}catch{return [];}
  if(!Array.isArray(rows))return [];
  const counts=new Map();for(const r of rows)counts.set(r?.id,(counts.get(r?.id)||0)+1);
  return rows.flatMap(r=>r?.format===CAMERA_FORMAT&&typeof r.id==='string'&&counts.get(r.id)===1&&Array.isArray(r.points)&&r.points.length<=3?r.points.filter(p=>segments.test(p?.segment)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.hypot(p.x,p.y)<=170):[]);
}
export function drawHeatmap(host,points){
  host.replaceChildren();if(!points.length)return;
  const ns='http://www.w3.org/2000/svg',el=(name,attrs)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
  const svg=el('svg',{viewBox:'-190 -190 380 380',role:'img','aria-label':'Camera-heatmap met bevestigde dartposities'});
  for(const r of [170,162,107,99,15.9,6.35])svg.append(el('circle',{r,fill:r===170?'#242017':'none',stroke:'#9d8b63','stroke-width':1}));
  for(let i=0;i<20;i++){const a=(i+.5)*Math.PI/10;svg.append(el('line',{x1:Math.sin(a)*16,y1:-Math.cos(a)*16,x2:Math.sin(a)*170,y2:-Math.cos(a)*170,stroke:'#6a604d'}));}
  const bins=new Map();for(const p of points){const x=Math.round(p.x/6)*6,y=Math.round(p.y/6)*6,k=x+','+y;const b=bins.get(k)||{x,y,n:0};b.n++;bins.set(k,b);}
  for(const p of bins.values())svg.append(el('circle',{cx:p.x,cy:p.y,r:Math.min(11,3+Math.sqrt(p.n)),fill:'#ffb23f',opacity:Math.min(.9,.35+p.n*.08)}));
  host.append(svg);
}

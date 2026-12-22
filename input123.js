export const standardHalf=[20,19,'D',18,17,'T',16,15,'Bull'];
export const extraHalf=['same','different','exact'];
const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export function dartPoints(hit){return hit==='Bull'?50:hit==='25'?25:hit==='Mis'?0:Number(hit.slice(1))*({S:1,D:2,T:3}[hit[0]]||0);}
export function dartColor(hit){if(typeof hit!=='string')return null;if(hit==='Bull')return 'red';if(hit==='25')return 'green';if(hit==='Mis')return null;const i=order.indexOf(Number(hit.slice(1)));if(i<0)return null;return hit[0]==='S'?(i%2?'white':'black'):(i%2?'green':'red');}
export function halfTargets(g){return Array.isArray(g.halfRounds123)&&g.halfRounds123.length?g.halfRounds123:standardHalf;}
export function halfResult(target,hits){const total=hits.reduce((s,h)=>s+dartPoints(h),0),colors=hits.map(dartColor),all=hits.length===3&&colors.every(Boolean);
 if(target==='same'||target==='different')return all&&new Set(colors).size===(target==='same'?1:3)?total:0;
 if(target==='exact')return total===65||total===85||total>=121?total:0;
 return hits.filter(h=>typeof target==='number'?h.slice(1)===String(target):target==='Bull'?h==='Bull'||h==='25':h.startsWith(target)).reduce((s,h)=>s+dartPoints(h),0);
}
export function halfLabel(t){return ({D:'Dubbels',T:'Triples',same:'3 dezelfde kleuren',different:'3 verschillende kleuren',exact:'65, 85 of 121+'})[t]||String(t);}
export function halfAim(target,hits){if(typeof target==='number')return 'T'+target;if(target==='Bull')return 'Bull';if(target==='D'||target==='T')return target+'20';
 if(target==='same'){const c=dartColor(hits[0])||'red';return ({red:'T20',green:'T19',black:'S20',white:'S19'})[c];}
 if(target==='different'){const used=hits.map(dartColor);return ['T20','T19','S20','S19'].find(h=>!used.includes(dartColor(h)))||'T20';}
 if(target==='exact'){const sum=hits.reduce((s,h)=>s+dartPoints(h),0);if(hits.length===0)return 'T20';if(hits.length===1)return 'T20';return sum>=61?'T20':sum===45?'S20':sum===25?'D20':'T20';}
 return 'T20';
}

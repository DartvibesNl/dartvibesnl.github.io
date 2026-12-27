// Display zoom is deliberately separate from the image used for calibration and detection.
export const cameraZoomLevels=Object.freeze([1,1.5,2,2.5,3]);
export function requestedZoom(value){const n=Number(value);return cameraZoomLevels.includes(n)?n:1;}
export function nativeZoomTarget(value,caps){
 const requested=requestedZoom(value);
 if(!Number.isFinite(caps?.min)||!Number.isFinite(caps?.max)||caps.min<=0||caps.max<caps.min)return null;
 let target=Math.min(caps.max,Math.max(caps.min,requested));
 if(Number.isFinite(caps.step)&&caps.step>0)target=Math.min(caps.max,Math.max(caps.min,caps.min+Math.round((target-caps.min)/caps.step)*caps.step));
 return Number(target.toFixed(5));
}
export function displayZoom(value,actual=1){
 const requested=requestedZoom(value),native=Number.isFinite(actual)&&actual>0?actual:1;
 return Math.max(1,requested/native);
}
export function zoomChanged(before,after){return Number.isFinite(before)&&Number.isFinite(after)&&Math.abs(before-after)>.001;}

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

// A changed sensor resolution can imply a new crop even at the same aspect
// ratio. Require fresh calibration, never project points through stale geometry.
export function cameraFrameSize(width,height,max=720){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)return null;
 const scale=Math.min(1,max/Math.max(width,height)),w=Math.round(width*scale),h=Math.round(height*scale);
 return w>=200&&h>=200?{width:w,height:h}:null;
}
export function cameraGeometryChanged(previous,width,height){
 return !!previous&&(previous.width!==width||previous.height!==height);
}
export function cameraFailureMessage(error){
 const messages={NotAllowedError:'Cameratoestemming ontbreekt. Geef alleen toestemming als je de camera wilt gebruiken.',NotFoundError:'Geen beschikbare achtercamera gevonden.',OverconstrainedError:'De achtercamera ondersteunt deze instellingen niet.',NotReadableError:'Camera is bezet of niet beschikbaar. Sluit een andere camera-app en probeer opnieuw.',SecurityError:'Cameratoegang is hier niet toegestaan.',AbortError:'Camera starten werd afgebroken.'};
 if(messages[error?.name])return messages[error.name];
 const known=['Camera vereist HTTPS en een ondersteunde browser.','Deze browser kan de achtercamera niet selecteren.','Alleen de achtercamera is toegestaan.','Cameraresolutie te laag.'];
 return known.includes(error?.message)?error.message:'Controleer de camera en toestemming, of gebruik handmatige invoer.';
}

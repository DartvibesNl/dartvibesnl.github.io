export const drawPDC60=[]; // compatibility with the existing hub import
const PDC_LIVE_URL='https://livescores.pdc.tv/';
const TABS=[['live','Live'],['schedule','Programma'],['results','Uitslagen'],['rankings','Rankings']];
const STAT_LABELS=['3-dart average','9-dart average','Hoogste finish','180s','140+','100+','Checkoutpercentage','Minste pijlen leg'];
export function renderPDC60(root,b){
 const {el,btn}=b;
 const page=el('section',undefined,'pdc17');
 const header=el('div',undefined,'pdc17-head');
 header.append(el('small','DARTVIBESNL / PDC CENTRE','kicker'),el('h2','PDC Live Centre'),el('p','Majors, European Tour, spelers en wedstrijdstatistieken op één plek.','muted'));
 const status=el('div',undefined,'pdc17-status');
 status.append(el('span','●','pdc17-dot'),el('strong','Live databron niet gekoppeld'),el('p','De site heeft nog geen geautoriseerde live-dataverbinding. Daarom worden hier geen verzonnen scores, rankings of statistieken getoond.','muted'));
 const source=el('a','Open officiële PDC livescores ↗');
 source.href=PDC_LIVE_URL;source.target='_blank';source.rel='noopener noreferrer';status.append(source);
 const tabs=el('div',undefined,'pdc17-tabs'),content=el('div',undefined,'pdc17-content');
 let active='live';
 const statCard=(label,value='—')=>{const c=el('div',undefined,'pdc17-stat');c.append(el('small',label),el('strong',value));return c;};
 const sectionHeading=(t,d)=>content.append(el('h3',t),el('p',d,'muted'));
 function render(){
  tabs.replaceChildren();content.replaceChildren();
  for(const [key,label] of TABS){const control=btn(label,()=>{active=key;render();},active===key?'primary':'');control.setAttribute('aria-pressed',String(active===key));tabs.append(control);}
  if(active==='live'){
   sectionHeading('Live wedstrijden','Automatische score- en statistiekupdates verschijnen zodra een databron is aangesloten.');
   const empty=el('div',undefined,'pdc17-empty');empty.append(el('strong','Er zijn nog geen geverifieerde livewedstrijden beschikbaar.'),el('p','Geen demo-uitslagen: alleen officiële wedstrijddata wordt getoond.','muted'));content.append(empty);
   const grid=el('div',undefined,'pdc17-grid');grid.append(statCard('Live wedstrijden'),statCard('Volgende wedstrijd'),statCard('Laatste update'));content.append(grid);
  }else if(active==='schedule'){
   sectionHeading('Toernooiprogramma','Majors en European Tour. Het schema wordt pas gevuld wanneer de wedstrijdfeed beschikbaar is.');
   const filters=el('div',undefined,'pdc17-filters'),kind=el('select');kind.add(new Option('Alle toernooien','all'));kind.add(new Option('Majors','major'));kind.add(new Option('European Tour','euro'));filters.append(kind);
   const date=el('input');date.type='date';date.setAttribute('aria-label','Filter op datum');filters.append(date);content.append(filters,el('div','Het officiële programma is momenteel niet ingeladen.','pdc17-empty'));
  }else if(active==='results'){
   sectionHeading('Uitslagen','Afgeronde wedstrijden met eindstand, winnaar en wedstrijdstatistieken.');
   content.append(el('div','Er zijn nog geen geverifieerde uitslagen ingeladen.','pdc17-empty'));
  }else{
   sectionHeading('PDC rankings','Actuele positie, speler, land en prijzengeld. Rankinggegevens worden niet lokaal geschat.');
   const search=el('input');search.type='search';search.placeholder='Zoek een speler…';search.setAttribute('aria-label','Zoek speler');
   content.append(search,el('div','De actuele ranking is nog niet beschikbaar via een gekoppelde databron.','pdc17-empty'));
  }
 }
 page.append(header,status,tabs,content);
 const info=el('div',undefined,'pdc17-info');info.append(el('h3','Wedstrijdstatistieken die klaarstaan voor de feed'));
 const grid=el('div',undefined,'pdc17-grid');for(const label of STAT_LABELS)grid.append(statCard(label));info.append(grid);
 info.append(el('p','Per speler: portretfoto van het gezicht, naam, landvlag en actuele rankingpositie. Per leg: scoreverloop, pijlen per beurt, minste pijlen en hoogste finish.','muted'));
 page.append(info,el('p','Technische vereiste: een officiële of gelicentieerde PDC-dataleverancier met live wedstrijdfeeds, rankingdata en voldoende detail voor pijl-voor-pijl statistieken. Dit overzicht toont geen niet-geverifieerde data.','muted'));
 root.append(page);render();
}

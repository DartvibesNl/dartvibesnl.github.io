export function activityCalendar(box,logs){
 const totals=new Map();
 for(const r of logs)totals.set(r.date,(totals.get(r.date)||0)+1);
 let month=new Date();month.setDate(1);
 const grid=document.createElement('div'),label=document.createElement('strong'),out=document.createElement('p');
 grid.className='activity8';out.setAttribute('role','status');
 function paint(){
  label.textContent=month.toLocaleDateString('nl-NL',{month:'long',year:'numeric'});
  grid.replaceChildren();out.textContent='';
  for(const name of ['Ma','Di','Wo','Do','Vr','Za','Zo']){
   const head=document.createElement('small');head.textContent=name;grid.append(head);
  }
  const date=new Date(month);
  while(date.getMonth()===month.getMonth()){
   const key=date.toLocaleDateString('nl-NL'),n=totals.get(key)||0;
   const b=document.createElement('button');b.type='button';b.textContent=date.getDate()+(n?' •':'');
   if(date.getDate()===1)b.style.gridColumnStart=String((date.getDay()+6)%7+1);
   if(n)b.className='played8';
   const description=key+' · '+n+' registraties';
   b.setAttribute('aria-label',description);b.onclick=()=>out.textContent=description;
   grid.append(b);date.setDate(date.getDate()+1);
  }
 }
 function arrow(n){
  const b=document.createElement('button');b.textContent=n<0?'‹':'›';b.type='button';
  b.setAttribute('aria-label',n<0?'Vorige trainingsmaand':'Volgende trainingsmaand');
  b.onclick=()=>{month.setMonth(month.getMonth()+n);paint();};return b;
 }
 box.replaceChildren(arrow(-1),label,arrow(1),grid,out);paint();
}

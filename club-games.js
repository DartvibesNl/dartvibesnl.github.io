import {party,playParty} from './party8.js';
export const clubGames = [
  ...party,
  ['doubleduel','Dubbelduel','Kies ieder een dubbel. De meeste treffers in drie pijlen wint. Bij gelijkspel krijgt ieder één extra pijl.'],
  ['one','Eén pijl voor de winst','Beide spelers gooien één pijl. Win drie rondes.'],
  ['pressure40','Dubbels onder druk','Finish 40 in steeds minder pijlen.'],
  ['golf', 'Dartgolf', 'Speel negen holes. De laagste score wint.'],
  ['claim', 'Pak ’m af', 'Claim vakken met twee treffers en verover ze met drie.'],
  ['draft', 'Checkout Draft', 'Kies drie dubbels en gebruik ze in vijf finishes.']
];

export function playClubGame(id, { dialog, button, element }) {
  if(party.some(row=>row[0]===id))return playParty(id,{dialog,button,element});
  const [, title, description] = clubGames.find(row => row[0] === id);
  const panel = dialog(title, description);
  const area = element('section');
  panel.append(area, button('Sluiten', () => panel.close()));
  const players = [element('input'), element('input')];
  players.forEach((field, i) => {
    field.value = 'Speler ' + (i + 1);
    field.maxLength = 24;
    field.setAttribute('aria-label', field.value);
    if(id!=='pressure40'||i===0)area.append(field);
  });
  const picks = [16, 20, 10].map(n => {
    const field = element('select');
    for (let d = 1; d <= 20; d++) field.add(new Option('D' + d, d));
    field.value = n;
    field.setAttribute('aria-label', 'Gekozen dubbel');
    if (id === 'draft') area.append(field);
    if(id==='doubleduel'&&n!==10){
      const label=element('label','Dubbel speler '+(n===16?1:2));label.append(field);area.append(label);
    }
    return field;
  });
  const status = element('p');
  let turn = 0;
  let points = [0, 0];
  const owners = new Map(), used = [new Set(), new Set()];
  const holes = ['S20','D8','S19','T16','25','S18','D10','T19','Bull'];
  const names = () => players.map((f,i) => f.value.trim() || 'Speler ' + (i + 1));
  let firstHit=false;
  function draw() {
    area.replaceChildren();
    const round = Math.floor(turn / 2), active = turn % 2, limit = id === 'golf' ? 9 : 5;
    if(id==='doubleduel'){
      if(turn>=2&&active===0&&points[0]!==points[1]){
        area.append(element('h3',names()[points[0]>points[1]?0:1]+' wint met '+Math.max(...points)+'–'+Math.min(...points)));return;
      }
      const darts=round===0?3:1;
      area.append(element('h3',names()[active]+' · D'+picks[active].value),element('p',darts+' '+(darts===1?'pijl bij gelijkspel':'pijlen')+' · '+points.join(' – ')));
      for(let hits=0;hits<=darts;hits++)area.append(button(hits+' raak',()=>{points[active]+=hits;turn++;draw();}));
      return;
    }
    if(id==='pressure40'){
      if(turn===6){area.append(element('h3','Challenge voltooid!'));return;}
      area.append(element('h3','40 uit in '+(6-turn)+' '+(turn===5?'pijl':'pijlen')),button('Uit',()=>{turn++;draw();}),button('Gemist',()=>area.replaceChildren(element('h3',turn+' rondes gehaald'))));return;
    }
    if(id==='one'){
      if(points.includes(3)){area.append(element('h3',names()[points.indexOf(3)]+' wint!'));return;}
      area.append(element('h3',names()[active]+' · één pijl op D'+[16,20,10,8,18][round%5]),element('p',points.join(' – ')));
      for(const hit of [true,false])area.append(button(hit?'Raak':'Mis',()=>{if(!active)firstHit=hit;else if(hit!==firstHit)points[hit?1:0]++;turn++;draw();}));return;
    }
    area.append(element('p', names().map((n,i) => n + ' · ' + points[i]).join('   /   ')));
    if (round === limit) {
      const winner = id === 'golf' ? Math.min(...points) : Math.max(...points);
      area.append(element('h3', points[0] === points[1] ? 'Gelijkspel' : names()[points.indexOf(winner)] + ' wint!'));
      return;
    }
    area.append(element('h3', names()[active] + ' · ronde ' + (round + 1) + '/' + limit));
    function next() { turn++; draw(); }
    if (id === 'golf') {
      area.append(element('p','Hole ' + (round + 1) + ' · raak ' + holes[round]));
      for (let n = 1; n <= 4; n++) area.append(button(n === 4 ? 'Drie keer mis' : 'Raak met pijl ' + n, () => {points[active] += n; next();}));
    } else if (id === 'claim') {
      area.append(element('p', Array.from(owners, ([n,p]) => n + ' · ' + names()[p]).join(' / ') || 'Alle vakken zijn vrij.'));
      const sector = element('select');
      for (let n = 1; n <= 20; n++) sector.add(new Option('Vak ' + n,n));
      area.append(sector);
      for (const n of [0,1,2,3]) area.append(button(n + ' raak', () => {
        const key = sector.value;
        if (n === 3 || (n === 2 && !owners.has(key))) owners.set(key, active);
        points = [0,1].map(i => [...owners.values()].filter(p => p === i).length);
        next();
      }));
    } else {
      const rest = [48,52,60,64,80][round];
      area.append(element('p', rest + ' over · één beurt. Finish op een ongebruikte gekozen dubbel.'));
      for (const field of picks) {
        const d = Number(field.value);
        const b = button('Uit op D' + d, () => {used[active].add(d); points[active]++; next();});
        b.disabled = used[active].has(d) || rest < d * 2;
        area.append(b);
      }
      area.append(button('Geen punt', next));
    }
  }
  area.append(status,button('Start spel', () => {
    if (id === 'draft' && new Set(picks.map(f => f.value)).size !== 3) {status.textContent='Kies drie verschillende dubbels.';return;}
    draw();
  },'primary'));
  panel.showModal();
}

// The three views share a single example from the transfer replay.
const en = {
 title:'AI, security and safety.',
 lead:'AI runs inside Droppey Mind. It reads the job record and explains delays in plain language. Site rules decide when a robot can move.',
 layers:[
 ['Artificial intelligence','Why is tote 42 waiting?','“A forklift is using the crossing. The robot will wait until the aisle is clear and Pack 03 is ready.” Ask in English or Polish.'],
 ['Security','Who can release this job?','Only an authorised system can request this move. Mind checks its permissions and records the decision. Asking the AI can’t grant access.'],
 ['Safety','What if the crossing goes quiet?','Without a clear signal, Mind holds the permit. People always have priority. The robot’s own controller handles navigation and onboard safety.']
 ], label:'Inside Droppey Mind', action:'Run simulation', replay:'Transfer 018', type:'Example'
};
const plCopy = {
 title:'AI, dostęp i bezpieczeństwo.',
 lead:'W Droppey Mind działa sztuczna inteligencja. Na podstawie zapisu zadania wyjaśnia przyczyny postoju. O zgodzie na przejazd decydują zasady magazynu.',
 layers:[
 ['Sztuczna inteligencja','Dlaczego pojemnik 42 czeka?','„Przez skrzyżowanie przejeżdża wózek widłowy. Robot poczeka, aż droga będzie wolna, a stanowisko Pack 03 gotowe”. Pytania można zadawać po polsku lub angielsku.'],
 ['Kontrola dostępu','Kto może zlecić przejazd?','Tylko uprawniony system może zlecić ten przejazd. Mind sprawdza uprawnienia i zapisuje decyzję. AI nie może nadać dostępu.'],
 ['Bezpieczeństwo ruchu','Co w razie braku sygnału?','Bez potwierdzenia, że droga jest wolna, Mind wstrzymuje zgodę. Ludzie zawsze mają pierwszeństwo. Sterownik robota odpowiada za nawigację i lokalne funkcje bezpieczeństwa.']
 ], label:'Jak działa Droppey Mind', action:'Uruchom symulację', replay:'Transfer 018', type:'Przykład'
};
const glyphs=[
 '<path fill-rule="evenodd" d="M27.5 43H73Q102.5 43 102.5 63.5T73 84H27.5ZM43.5 55.8V71.2H73Q86 71.2 86 63.5T73 55.8Z"/>',
 '<g stroke="currentColor" stroke-width="5" fill="none"><rect x="40" y="56" width="48" height="38" rx="6"/><path d="M49 56V46a15 15 0 0 1 30 0v10M64 69v12"/></g>',
 '<path stroke="currentColor" stroke-width="5" fill="none" d="M64 31 90 42V66Q90 84 64 98Q38 84 38 66V42ZM51 63l10 10 17-21"/>'
];
function wafer(i){
 const lines = Array.from({length:14},(_,j)=>{
   const x=73+12*j, y=34+((j+2*i)*19)%46;
   const delta= (j<7?1:-1)*(6.5-Math.abs(j-6.5))*-4;
   return `<path d="M${x} 130V${y+Math.abs(delta)}l${delta} -${Math.abs(delta)}V17"/><circle cx="${x+delta}" cy="16" r="2"/>`
 }).join('');
 return `<div class="wafer w${i}" data-level="${i}">
 <div class="chip-side front-edge"></div><div class="chip-side right-edge"></div><div class="chip-side back-edge"></div><div class="chip-side left-edge"></div>
 <div class="chip-top"><svg viewBox="0 0 302 302" fill="none" stroke="currentColor" stroke-width="1.4">
 <defs><g id="path${i}">${lines}</g></defs>
 ${[0,90,180,270].map(d=>`<g transform="rotate(${d} 151 151)"><use href="#path${i}"/><use href="#path${i}" class="runway"/><path d="M21 67V21H67M27 51V27H51M9 90V9H90"/><circle cx="43" cy="43" r="5"/><circle cx="43" cy="43" r="2" fill="currentColor"/></g>`).join('')}
 </svg></div>
 <div class="die"><svg viewBox="0 0 128 128" fill="currentColor">${glyphs[i]}</svg></div></div>`;
}
export function mindCore({pl}){
 const m=pl?plCopy:en;
 return `<section id="mind" class="core section" aria-labelledby="core-title" data-active="0">
 <div class="shell core-layout">
 <div class="core-head reveal"><div class="kicker">${m.label}</div><h2 id="core-title">${m.title}</h2><p>${m.lead}</p></div>
 <div class="boards" aria-hidden="true"><div class="chip-floor"></div><div class="stack">${[2,1,0].map(wafer).join('')}</div></div>
 <div class="core-info reveal">
 <div class="core-controls">${m.layers.map(([text,q,answer],i)=>`<div class="core-row">
 <button class="level" aria-expanded="${!i}" aria-controls="answer-${i}" data-pick="${i}"><span class="mono">0${i+1}</span>${text}<i aria-hidden="true"></i></button>
 <div class="evidence" id="answer-${i}"><div><h3>${q}</h3><p>${answer}</p></div></div></div>`).join('')}</div>
 <div class="core-caption"><span class="mono">${m.type} / ${m.replay}</span><a class="textlink" href="#see-it">${m.action}<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><path d="M12 2v19M5 14l7 7 7-7"/></svg></a></div></div></div></section>`
}

export function inspector(c,pl,pic){
 const items=pl?['Całość','Ekran','Platforma','Przód']:['Full view','Display','Deck','Front'];
 return `<div class="showroom">
 <div class="photo">${pic}<div class="model" role="img" aria-label="Droplet Cargo 3D"></div><span class="concept mono">${c.concept}</span>
 <span class="rotate-note mono"><svg width="29" height="20" viewBox="0 0 34 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 4C38 5 37 16 17 16S-4 5 13 4M9 1l4 3-3 5"/></svg>${c.spin}</span>
 </div>
 <div class="orbit-bar" hidden><div class="orbit-tabs">${['whole','screen','deck','front'].map((v,i)=>`<button data-part="${v}" aria-pressed="${!i}">${items[i]}</button>`).join('')}</div>
 <div class="orbit-arrows">${[-1,1].map(d=>`<button data-turn="${d}" aria-label="${pl?(d<0?'Obróć w lewo':'Obróć w prawo'):(d<0?'Rotate left':'Rotate right')}"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="${d<0?'M15 4l-8 8 8 8':'M9 4l8 8-8 8'}"/></svg></button>`).join('')}</div>
 </div></div>`
}

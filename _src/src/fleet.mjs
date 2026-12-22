const models = [
 ['PUDU T300','pudu-t300','https://www.pudurobotics.com/en/products/pudut300'],
 ['KEENON S100','keenon-s100','https://www.keenon.com/en/product/S100'],
 ['Gausium Phantas','gausium-phantas','https://gausium.com/products/phantas/'],
 ['PUDU T600','pudu-t600','https://www.pudurobotics.com/en/products/pudut600']
];
const copy = [{
  kicker:'Mixed fleets · Concept', title:'One Mind controls every fleet.',
  body:'A floor cleaner and a loaded robot need the same aisle. Droppey Mind checks both requests and tells each manufacturer’s fleet system which job can proceed. Each robot keeps control of navigation, braking and obstacle detection.',
  sim:'Concept', start:'Play sequence', next:'Next decision', again:'Replay', controls:'Select a decision', steps:['Assign','Hold','Release','Verify'],
  jobs:['Picking','Delivery','Cleaning','Restocking'],
  detailByUnit:['The T300 takes an order to packing via aisle 4.','The S100 needs aisle 7 to reach packing. Its load must be scanned on receipt.','Phantas needs exclusive access to aisle 7 while it scrubs the floor.','The T600 can move stock along a separate route to the dock.'],
  states:[
   ['Four jobs across three brands.','Mind checks who requested each job. The cleaner and the S100 both need aisle 7. The other two robots can take separate routes.','Assigned','Assigned','Assigned','Assigned'],
   ['The cleaner goes first.','Mind grants the cleaner a permit and holds the S100 outside aisle 7. Even after cleaning ends, the aisle stays closed until the floor is confirmed dry.','Cleared','On hold','Scrubbing','Cleared'],
   ['Aisle 7 is clear and dry.','With the cleaner out and the floor confirmed dry, Mind checks the route again. The S100 gets a permit and its own controller guides it to packing.','Arrived','Cleared','Finished','Arrived'],
   ['A scan closes the job.','A worker scans the load at packing. Mind links the receipt, the original request and the permit in a signed job record.','Received','Received','Finished','Received']
  ],
  note:'Concept demonstration. Model names illustrate the workflow. Each integration requires on-site validation.',credit:'Product images',
  cap:'Payload options', fleetLink:'See mixed fleets', detail:'Droplet Cargo is in development. Payload selection depends on the route and load dimensions.',
  choose:['For a picking run, check the loaded weight of the totes and the tightest aisle turn.','For replenishment, check the weight of the full batch and the receiving height.','For heavier transfers, check the loaded platform, route clearance and handoff point.']
 },{
  kicker:'Różne floty · Koncepcja', title:'Jeden Mind steruje wszystkimi flotami.',
  body:'Robot sprzątający i robot z ładunkiem potrzebują tej samej alejki. Droppey Mind sprawdza oba zgłoszenia i przekazuje decyzję systemom flotowym obu producentów. Każdy robot sam steruje nawigacją, hamowaniem i wykrywaniem przeszkód.',
  sim:'Koncepcja', start:'Odtwórz', next:'Dalej', again:'Powtórz',controls:'Wybierz decyzję',steps:['Przydział','Postój','Zgoda','Odbiór'],
  jobs:['Kompletacja','Dostawa','Sprzątanie','Zaopatrzenie'],
  detailByUnit:['T300 wiezie zamówienie do pakowania alejką 4.','S100 musi przejechać alejką 7. Skan ładunku potwierdzi odbiór.','Podczas mycia podłogi Phantas potrzebuje alejki 7 na wyłączność.','T600 wiezie zapasy osobną trasą do rampy.'],
  states:[
   ['Cztery zadania, trzy marki.','Mind sprawdza uprawnienia zleceniodawców. Robot sprzątający i S100 potrzebują alejki 7. Pozostałe roboty mają osobne trasy.','Przydzielono','Przydzielono','Przydzielono','Przydzielono'],
   ['Najpierw mycie podłogi.','Mind zezwala na sprzątanie i wstrzymuje S100 przed alejką 7. Po myciu robot czeka na potwierdzenie, że podłoga jest sucha.','Zgoda','Postój','Mycie','Zgoda'],
   ['Alejka 7 jest wolna i sucha.','Po wyjeździe robota i potwierdzeniu, że podłoga jest sucha, Mind ponownie sprawdza trasę. S100 dostaje zgodę i sam jedzie do strefy pakowania.','Na miejscu','Zgoda','Koniec','Na miejscu'],
   ['Skan zamyka zadanie.','Pracownik skanuje ładunek w strefie pakowania. Mind łączy potwierdzenie, zlecenie i zgodę w podpisanym zapisie zadania.','Odebrano','Odebrano','Koniec','Odebrano']
  ],
  note:'Przykład koncepcyjny. Modele ilustrują przebieg pracy. Każda integracja wymaga weryfikacji na miejscu.',credit:'Zdjęcia produktów',
  cap:'Warianty udźwigu', fleetLink:'Zobacz floty', detail:'Droplet Cargo jest w fazie rozwoju. Dobór udźwigu zależy od trasy i wymiarów ładunku.',
  choose:['Przy kompletacji sprawdź wagę pełnych pojemników i najciaśniejszy zakręt w alejce.','Przy uzupełnianiu zapasów sprawdź wagę całej partii i wysokość stanowiska.','Przy cięższych ładunkach sprawdź obciążenie platformy, szerokość przejazdu i punkt odbioru.']
 }];
const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>';
function portrait(a,i) {
 return `<span class="unit-photo unit-${i}"><img loading="lazy" decoding="async" src="${a}visuals/${models[i][1]}.webp" alt=""></span>`;
}
export function fleetMenu({pl,a,url,text}) {
 const c=copy[+pl];
 return `<div class="fleet-nav"><a class="fleet-direct" href="${url}">${text}</a>
 <button type="button" class="js-only fleet-toggle" aria-expanded="false" aria-controls="fleet-menu">${text}<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 5l5 5 5-5" stroke="currentColor" stroke-width="1.5"/></svg></button>
 <div id="fleet-menu" hidden>
 <div class="fleet-drawer">
 <a class="overview" href="${url}"><img width="980" height="552" loading="lazy" src="${a}visuals/floor-sm.webp" alt=""><b>Droppey Mind</b><small>${c.fleetLink} ↗</small></a>
 ${models.map(([name,model],i)=>`<a class="fleet-pick" href="${url}-${model}">${portrait(a,i)}<b>${name}</b><small>${c.jobs[i]}</small></a>`).join('')}
 </div>
 <div class="fleet-caption">${pl?'Różne floty · Koncepcja':'Mixed fleets · Concept'}</div>
 </div></div>`;
}
export function fleet({pl,a}){
 const c=copy[+pl];
 return `<section class="fleet" id="fleet" aria-labelledby="fleet-title" data-phase="0">
 <div class="shell">
 <div class="split reveal"><div><div class="kicker">${c.kicker}</div><h2 id="fleet-title">${c.title}</h2></div><p>${c.body}</p></div>
 <div class="lineup">
 ${models.map(([,model])=>`<span class="fleet-anchor" id="fleet-${model}"></span>`).join('')}
 <div class="mind-stage">
 <div class="mind-view">
 <video muted playsinline controls preload="none" poster="${a}visuals/mind-poster.webp" aria-label="${pl?'Animacja 3D przejazdu przez alejkę 7':'3D film of traffic in aisle 7'}" aria-describedby="mind-summary" src="${a}visuals/mind-floor.mp4"></video>
 <div class="film-stamp" aria-hidden="true">Droppey Mind <i></i> ${pl?'Alejka':'Aisle'} 07</div>
 <div class="tracked" hidden aria-hidden="true"></div>
 <div class="film-cue" hidden aria-hidden="true">${(pl?['Mind przydziela zadania','Sprzątanie trwa. S100 czeka.','Sucha alejka. S100 rusza.','Odbiór potwierdzony.']:['Mind assigns four jobs.','The cleaner has priority. S100 waits.','Floor dry. Mind releases the S100.','Receipt matched. Job signed.']).map((line,i)=>`<span ${i?'hidden':''}>${line}</span>`).join('')}</div>
 <button type="button" class="js-only watch" aria-label="${pl?'Odtwórz film':'Play film'}"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M5 2L22 12L5 22Z"/></svg>12s</button>
 </div>
 <div class="mind-timeline js-only">
 <button class="decide" type="button" data-again="${c.again}" data-start="${pl?'Odtwórz':'Play'}" data-pause="${pl?'Wstrzymaj':'Pause'}" data-resume="${pl?'Wznów':'Resume'}"><span>${pl?'Odtwórz':'Play'}</span></button>
 <input aria-label="${pl?'Pozycja filmu':'Film position'}" type="range" min="0" max="12" value="0" step=".01">
 <output>0:00 / 0:12</output>
 </div>
 </div>
 <div class="cast" role="group" aria-label="${pl?'Wybierz robota':'Choose a robot'}">
 ${models.map(([name,model],i)=>`<button type="button" class="unit" data-model="${model}" aria-pressed="false">
 ${portrait(a,i)}<span><strong>${name}</strong><small>${c.jobs[i]}</small></span><span class="unit-state">${c.states[0][i+2]}</span></button>`).join('')}
 <div class="unit-detail" aria-live="polite">
 <span>${pl?'Wybierz robota, aby zobaczyć jego zadanie.':'Select a robot to see its assignment.'}</span>
 ${models.map(([name],i)=>`<span hidden>${c.detailByUnit[i]}</span>`).join('')}</div>
 </div></div>
 <div class="decisions">
 <div class="decision-index"><div class="mono">${c.sim}</div><div class="selector js-only" role="group" aria-label="${c.controls}">${c.steps.map((t,i)=>`<button type="button" aria-pressed="${i===0}" data-phase="${i}">${t}</button>`).join('')}</div></div>
 <div class="decision-copy" id="mind-summary" aria-live="polite">${c.states.map(([title,text,...status],i)=>`<div data-states="${status.join('|')}"${i?' hidden':''}><h3>${title}</h3><p>${text}</p></div>`).join('')}</div>
 <a class="shadow-link" href="https://droppey.com/shadow/">${pl?'Otwórz cyfrowy cień':'Explore the digital shadow'}${arrow}</a></div>
 <div class="brands"><span>${c.note}</span><span>${c.credit} &nbsp; ${models.map(([name,,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join(' · ')}</span></div>
 </div></section>`
}
export function payload(pl){
 const c=copy[+pl];
 return `<div class="payload"><span class="mono">${c.cap}</span>
 <div role="group" aria-label="${c.cap}">${[150,300,500].map((v,i)=>`<button aria-pressed="${!i}" data-size="${v}" data-note="${c.choose[i]}">${v} kg</button>`).join('')}</div>
 <p aria-live="polite">${c.choose[0]}</p><small>${c.detail}</small></div>`
}

const models = [
 ['PUDU T300','pudu-t300','https://www.pudurobotics.com/en/products/pudut300','Pick A'],
 ['KEENON S100','keenon-s100','https://www.keenon.com/en/product/S100','Pack 03'],
 ['PUDU T600','pudu-t600','https://www.pudurobotics.com/en/products/pudut600','Dock B']
];
const copy = [{
  kicker:'Mixed fleet control', title:'One Mind controls every fleet.',
  body:'Droppey Mind sends jobs to each manufacturer’s fleet system through an adapter. When two routes cross, Mind clears one robot and holds the other. Each robot keeps control of navigation and onboard safety.',
  sim:'Simulation', start:'Play sequence', next:'Next decision', again:'Replay', controls:'Select a decision', steps:['Assign','Hold','Release','Verify'],
  states:[
   ['Two systems request the same crossing.','Mind assigns an order to the T300, a restock to the S100 and a dock transfer to the T600. The first two routes overlap.','Order assigned','Restock assigned','Dock assigned'],
   ['One crossing, one permit.','The T300 has priority at the crossing. Mind holds the S100 and clears the T600 on a separate route.','Cleared','On hold','Cleared'],
   ['The crossing is clear.','The first fleet confirms the T300 has left the crossing. Mind releases the S100 through the second fleet’s adapter.','Arrived','Cleared','Arrived'],
   ['Three jobs, three receipts.','The receiving stations confirm all three loads. Mind matches each scan to its job and signs the records.','Received','Received','Received']
  ],
  note:'Illustrative workflow. Each model and software version needs an on-site integration check.', credit:'Product images',
  cap:'Payload options', fleetLink:'See mixed fleets', detail:'Droplet Cargo is in development. Payload selection depends on the route and load dimensions.',
  choose:['For a picking run, check the loaded weight of the totes and the tightest aisle turn.','For replenishment, check the weight of the full batch and the receiving height.','For heavier transfers, check the loaded platform, route clearance and handoff point.']
 },{
  kicker:'Sterowanie flotami', title:'Jeden Mind steruje wszystkimi flotami.',
  body:'Droppey Mind wysyła zadania przez adapter do systemu flotowego każdego producenta. Gdy trasy się przecinają, wydaje zgodę jednemu robotowi, a drugi czeka. Za nawigację i bezpieczeństwo odpowiada sterownik robota.',
  sim:'Symulacja', start:'Odtwórz', next:'Dalej', again:'Powtórz',controls:'Wybierz decyzję',steps:['Przydział','Postój','Zgoda','Odbiór'],
  states:[
   ['Dwa systemy proszą o ten sam przejazd.','T300 ma przewieźć zamówienie, S100 uzupełnić zapasy, a T600 dostarczyć ładunek do rampy. Dwie pierwsze trasy się przecinają.','Zamówienie','Zapasy','Rampa'],
   ['Jedno skrzyżowanie, jedna zgoda.','T300 ma pierwszeństwo. Mind wstrzymuje S100 i zezwala na przejazd T600 osobną trasą.','Zgoda','Postój','Zgoda'],
   ['Droga jest wolna.','Pierwszy system potwierdza, że T300 opuścił skrzyżowanie. Mind przekazuje zgodę dla S100 przez adapter drugiej floty.','Na miejscu','Zgoda','Na miejscu'],
   ['Trzy zadania, trzy potwierdzenia.','Stanowiska potwierdzają odbiór wszystkich ładunków. Mind przypisuje każdy skan do zadania i podpisuje zapisy.','Odebrano','Odebrano','Odebrano']
  ],
  note:'Symulacja poglądowa. Każdy model i wersja oprogramowania wymagają sprawdzenia integracji na miejscu.',credit:'Zdjęcia produktów',
  cap:'Warianty udźwigu', fleetLink:'Zobacz floty', detail:'Droplet Cargo jest w fazie rozwoju. Dobór udźwigu zależy od trasy i wymiarów ładunku.',
  choose:['Przy kompletacji sprawdź wagę pełnych pojemników i najciaśniejszy zakręt w alejce.','Przy uzupełnianiu zapasów sprawdź wagę całej partii i wysokość stanowiska.','Przy cięższych ładunkach sprawdź obciążenie platformy, szerokość przejazdu i punkt odbioru.']
 }];
const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>';
export function fleet({pl,a}){
 const c=copy[+pl];
 return `<section class="fleet" id="fleet" aria-labelledby="fleet-title" data-phase="0">
 <div class="shell">
 <div class="split reveal"><div><div class="kicker">${c.kicker}</div><h2 id="fleet-title">${c.title}</h2></div><p>${c.body}</p></div>
 <div class="lineup">
 <div class="hub"><svg width="30" height="22" viewBox="18 34 95 59" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="M27.5 43H73Q102.5 43 102.5 63.5T73 84H27.5ZM43.5 55.8V71.2H73Q86 71.2 86 63.5T73 55.8Z"/></svg>Droppey Mind</div>
 <svg class="bus" viewBox="0 0 900 78" preserveAspectRatio="none" fill="none" aria-hidden="true">
 ${[150,450,750].map((x,i)=>`<g class="wire-${i}"><path id="wire-path-${i}" vector-effect="non-scaling-stroke" d="${i===1?'M450 0V70':`M450 0V9Q450 31 ${450+(i-1)*25} 31H${x-(i-1)*26}Q${x} 31 ${x} 56V70`}"/><use href="#wire-path-${i}"/></g>`).join('')}</svg>
 <div class="units">${models.map(([name,model,,station],i)=>`<figure class="unit unit-${i}"><span class="beacon"></span>
 <div class="unit-photo"><img loading="lazy" decoding="async" src="${a}visuals/${model}.webp" alt="${name}"></div>
 <figcaption><strong>${name}</strong><small>${station}</small><span class="unit-state">${c.states[0][i+2]}</span></figcaption></figure>`).join('')}</div>
 </div>
 <div class="decisions">
 <div class="decision-index"><div class="mono">${c.sim}</div><div class="selector js-only" role="group" aria-label="${c.controls}">${c.steps.map((t,i)=>`<button type="button" aria-pressed="${i===0}" data-phase="${i}">${t}</button>`).join('')}</div></div>
 <div class="decision-copy" aria-live="polite">${c.states.map(([title,text,...status],i)=>`<div data-states="${status.join('|')}"${i?' hidden':''}><h3>${title}</h3><p>${text}</p></div>`).join('')}</div>
 <button class="js-only btn primary decide" data-next="${c.next}" data-again="${c.again}" data-start="${c.start}" data-pause="${pl?'Wstrzymaj':'Pause'}"><span>${c.start}</span>${arrow}</button></div>
 <div class="brands"><span>${c.note}</span><span>${c.credit} &nbsp; ${models.map(([name,,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join(' · ')}</span></div>
 </div></section>`
}
export function payload(pl){
 const c=copy[+pl];
 return `<div class="payload"><span class="mono">${c.cap}</span>
 <div role="group" aria-label="${c.cap}">${[150,300,500].map((v,i)=>`<button aria-pressed="${!i}" data-size="${v}" data-note="${c.choose[i]}">${v} kg</button>`).join('')}</div>
 <p aria-live="polite">${c.choose[0]}</p><small>${c.detail}</small></div>`
}

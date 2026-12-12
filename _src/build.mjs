import {mapArt} from "./schematic.mjs";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname} from "node:path";
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const put=(path,data)=>{mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data)};
const origin="https://droppey.com";
const legal=JSON.parse(readFileSync("_src/legal.json"));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const icon=(d,cls="")=>`<svg class="${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const arrow=icon('<path d="M4 12h16m-7-7 7 7-7 7"/>'),out=icon('<path d="M5 19 19 5M6 5h13v13"/>');
put('assets/pilot-checklist.csv','Area,Question,Your notes\n'+[
 ['Route','What are the origin and destination?'],['Volume','How many trips per shift including peaks?'],['Load','What are the typical and maximum dimensions and weights?'],['Time','What are the median and slowest trip times including waiting?'],['Traffic','Which crossings doors and narrow points need review?'],['Systems','Which event starts the job and which confirms receipt?'],['Ownership','Who handles exceptions and can pause a trial?'],['Success','What result justifies expanding the pilot?']
].map(r=>r.join(',')+',').join('\n')+'\n');
const urls=[];
const logo='<img width="34" height="34" src="/favicon.svg?v=7" alt=""><span>DROPPEY</span>';

const models=[
 ['MiR250','https://mobile-industrial-robots.com/pl/produkty/roboty/mir250'],
 ['OMRON LD-250','https://automation.omron.com/en/us/promotions/omron-ld250-mobile-robot-launch'],
 ['OTTO 100','https://ottomotors.com/100/']
];
const exhibits={
 en:[
 ['Assign','Mind assigns the pick batch to MiR250 and a returns tote to OTTO 100.'],
 ['Hold','OTTO 100 has the crossing. Mind holds the LD-250 replenishment job.'],
 ['Release','OTTO 100 clears the crossing. Mind releases the LD-250 job.'],
 ['Verify','The receiving stations confirm all three loads. Mind closes the jobs.']
 ],
 pl:[
 ['Przydział','Mind zleca MiR250 przewóz skompletowanej partii, a OTTO 100 odbiór zwrotów.'],
 ['Postój','OTTO 100 wjeżdża na skrzyżowanie. Mind wstrzymuje zlecenie uzupełnienia zapasów dla LD-250.'],
 ['Przejazd','OTTO 100 opuszcza skrzyżowanie. Mind zezwala na realizację zlecenia LD-250.'],
 ['Odbiór','Stanowiska potwierdzają odbiór trzech ładunków. Mind zamyka zlecenia.']
 ]
};
for(const lang of ['en','pl']){
 const pl=lang==='pl',t=(en,polish)=>pl?polish:en;
 const url=slug=>(pl?'/pl/':'/')+(slug?slug+'/':'');
 const words={
 'droppey-mind':'Droppey Mind','digital-shadow':'Digital Shadow','fleet':'Droplets',
 'industries':t('Industries','Branże'),'pilot':t('Pilot programme','Pilotaż'),'about':t('Company','Firma'),
 'contact':t('Contact','Kontakt'),'docs':t('Documentation','Dokumentacja'),
 'docs/pilot':t('Site checklist','Lista kontrolna'),'docs/integration':t('Integration guide','Integracja'),
 'docs/job-record':t('Job record','Rejestr zadania'),doctrine:t('Operating principles','Zasady działania'),
 'investors':t('Investors','Inwestorzy'),careers:t('Careers','Kariera'),'press-kit':t('Press kit','Dla mediów'),
 privacy:t('Privacy','Prywatność'),terms:t('Terms','Regulamin'),'legal/cookies':t('Cookies','Pliki cookie'),
 solutions:t('Workflows','Procesy'),status:t('Product status','Stan produktu'),delivery:'Droppey Delivery'
 };
 const link=(slug,name=words[slug],cls='')=>`<a class="${cls}" href="${url(slug)}">${name}</a>`;
 const brand=link('',logo,'brand');
 const btn=(name,path,cls='primary')=>`<a class="${cls}" href="${path}">${name}${cls==='primary'?out:arrow}</a>`;
 const start=btn(t('Start a pilot','Zgłoś pilotaż'),url('pilot'));
 const contact=btn(t('Get in touch','Kontakt'),url('contact'));
 const mail=(name,subject)=>btn(name,'mailto:ayodeji@droppey.com?subject='+encodeURIComponent(subject));
 const nav=['droppey-mind','industries','digital-shadow','about'];
 const foot=[[t('Platform','Platforma'),['droppey-mind','digital-shadow','fleet','doctrine']],[t('Operations','Operacje'),['industries','solutions','pilot','docs']],[t('Company','Firma'),['about','investors','careers','press-kit','contact']]];
 const header=slug=>`<a class="skip" href="#main">${t('Skip to content','Przejdź do treści')}</a>
 <header><div class="wrap bar">${brand}<nav id="mainnav" aria-label="${t('Main','Główna')}">${nav.map(s=>link(s,words[s],s===slug?'active':'')).join('')}${link('pilot',words.pilot,'mobile')}${link('contact',words.contact,'mobile')}</nav>
 <div class="tools"><a class="lang" data-language href="${pl?'/'+(slug?slug+'/':''):'/pl/'+(slug?slug+'/':'')}" lang="${pl?'en':'pl'}" aria-label="${t('Polski','English')}">${t('PL','EN')}</a>${start}<button class="toggle" aria-expanded="false" aria-controls="mainnav" aria-label="Menu"><i></i><i></i></button></div></div></header>`;
 const footer=`<footer><div class="wrap"><div class="cols"><div>${brand}<a href="mailto:info@droppey.com">info@droppey.com</a></div>
 ${foot.map(([name,items])=>`<div><b>${name}</b>${items.map(s=>link(s)).join('')}</div>`).join('')}</div>
 <div class="fine"><span>© 2026 Droppey</span>${['privacy','terms','legal/cookies'].map(s=>link(s)).join('')}<a href="https://www.linkedin.com/company/droppeyhq">LinkedIn ${out}</a><a href="https://x.com/droppeyhq">X ${out}</a></div>
 <img class="giant" src="/assets/img/wordmark.svg" width="8608" height="680" loading="lazy" alt=""></div></footer>`;
 const end=`<section class="end"><div class="wrap"><h2>${t('Which route takes up the most time?','Która trasa zajmuje najwięcej czasu?')}</h2>${start}</div></section>`;
 function page(slug,title,desc,body,plain=false){
  const missing=slug==='404',hidden=missing||slug==='delivery',path=url(slug);
  if(!hidden)urls.push(path);
  const base='/'+(slug?slug+'/':'');

  const full=esc(title+' | Droppey');
  put(missing&&!pl?'404.html':path.slice(1)+'index.html',`<!doctype html>
<html lang="${lang}" translate="no"><head>
<meta name="google" content="notranslate">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${full}</title><meta name="description" content="${esc(desc)}">
${hidden?'<meta name="robots" content="noindex">':''}
<link rel="canonical" href="${origin+path}"><link rel="alternate" hreflang="en" href="${origin+base}"><link rel="alternate" hreflang="pl" href="${origin+'/pl'+base}">
<link rel="icon" href="/favicon.ico?v=7" sizes="any"><link rel="icon" href="/favicon.svg?v=7" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=7"><link rel="manifest" href="/site.webmanifest?v=7">
<meta property="og:type" content="website"><meta property="og:site_name" content="Droppey"><meta property="og:title" content="${full}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${origin+path}"><meta property="og:image" content="${origin}/assets/img/overview.png"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/syne-latin.woff2">
<link rel="stylesheet" href="/assets/css/site.css?v=9"><script defer src="/assets/js/site.js?v=9"></script>
</head><body>${header(missing?'':slug)}
<main id="main">${body}${plain?'':end}</main>${footer}</body></html>\n`);
 }
 const sections=items=>`<section class="wrap entries">${items.map(([h,p,id],i)=>`<article ${id?'id="'+id+'"':''}><span>0${i+1}</span><h2>${h}</h2><div>${p}</div></article>`).join('')}</section>`;
 const intro=(h,p,action='')=>`<section class="wrap intro"><h1>${h}</h1><div><p>${p}</p>${action}</div></section>`;
 function simple(slug,desc,items,action='',plain=false){
  page(slug,words[slug],desc,intro(words[slug],desc,action)+sections(items),plain);
 }
 const figure=`<figure class="scheme" data-phase="0" aria-label="${t('Mixed fleet simulation','Symulacja floty mieszanej')}">
 ${mapArt}<figcaption>${t('Simulation only. Model names do not indicate tested integrations.','Symulacja. Nazwy modeli nie oznaczają potwierdzonych integracji.')}</figcaption></figure>`;
 const deck=`<div class="transport"><div class="transportTitle"><button class="play" aria-label="${t('Pause simulation','Wstrzymaj symulację')}"></button><span>${t('Fleet simulation','Symulacja floty')}</span></div>
 <div class="phases">${exhibits[lang].map(([label],i)=>`<button data-index="${i}" aria-pressed="${!i}"><small>0${i+1}</small>${label}</button>`).join('')}</div><div class="captions">${exhibits[lang].map(([,s],i)=>`<p ${i?'hidden':''}>${s}</p>`).join('')}</div></div>`;
 const headline=t('One mind.<br>Many fleets.','Wiele flot.<br>Jeden system.');
 const statement=t('Droppey Mind coordinates work across people, robots and software. It checks each request against site rules and verifies the handoff.','Droppey Mind koordynuje pracę ludzi, robotów i systemów. Sprawdza zgodność zleceń z zasadami obiektu i potwierdza odbiór.');
 const show=(title,desc,action)=>`<section class="wrap cover"><div class="opener"><h1>${title}</h1><p>${desc}</p><div class="actions">${action}</div></div>${figure}${deck}</section>`;
 const cases=[
 [t('Warehouses','Magazyny'),t('A picker finishes a batch. Mind checks whether packing has space, assigns the transfer and waits for a matching tote scan.','Pracownik kończy kompletację. Mind sprawdza dostępność stanowiska pakowania, przydziela przewóz i czeka na skan właściwego pojemnika.'),'warehousing'],
 [t('Retail','Handel detaliczny'),t('A customer arrives for a collection. Mind coordinates the trip from the stockroom and asks the service desk to confirm the order.','Klient przychodzi po zamówienie. Mind koordynuje transport z zaplecza i prosi obsługę punktu odbioru o potwierdzenie zamówienia.'),'retail']
 ];
 const guide=t('Explore Droppey Mind','Poznaj Droppey Mind');
 const example=t('A batch reaches packing at 09:13:46. Eleven seconds later, the receiving team scans the tote. That scan closes the job.','Partia dociera do pakowania o 09:13:46. Jedenaście sekund później pracownik skanuje pojemnik. Dopiero ten skan zamyka zadanie.');
 page('',t('Droppey Mind for physical operations','Droppey Mind w praktyce'),statement,show(headline,statement,btn(guide,url('droppey-mind'))+btn(t('How pilots work','Jak wygląda pilotaż'),url('pilot'),'minor'))+
 `<section class="band"><div class="wrap"><h2>${t('A handoff is more than an arrival.','Sam przyjazd nie wystarczy.')}</h2><div><p>${example}</p>${btn(words['docs/job-record'],url('docs/job-record'),'minor')}</div></div></section>`+
 `<section class="wrap applications" id="droplets"><h2>${t('Where we’re starting','Od czego zaczynamy')}</h2></section>`+sections(cases));
 const sources=`<div class="wrap sources">${t('Manufacturer references','Strony producentów')}${models.map(([model,href])=>`<a href="${href}">${model} ${out}</a>`).join('')}</div>`;
 const principles=[
 [t('Request','Zlecenie'),t('A person or site system specifies the load, destination and required confirmation. Mind checks for a duplicate or expired request.','Osoba lub system wskazuje ładunek, cel i wymagane potwierdzenie. Mind sprawdza, czy zlecenie jest aktualne i czy się nie powtarza.'),'see'],
 [t('Permission','Zgoda'),t('Mind checks the task against site rules, access windows and the availability of the receiving station.','Mind sprawdza zasady obiektu, dozwolone godziny i dostępność stanowiska odbioru.'),'permit'],
 [t('Coordination','Koordynacja'),t('Mind assigns work to a person or a fleet system. The manufacturer’s controller handles navigation and onboard safety. An operator can review a hold.','Mind przydziela pracę osobie lub systemowi floty. Sterownik producenta odpowiada za nawigację i bezpieczeństwo robota. Operator może sprawdzić przyczynę postoju.'),'explain'],
 [t('Proof','Potwierdzenie'),t('A scan or operator confirmation closes the job. A missing receipt leaves it open for review.','Skan lub potwierdzenie operatora zamyka zadanie. Brak potwierdzenia wymaga wyjaśnienia.'),'proof']
 ];
 page('droppey-mind','Droppey Mind',statement,show('Droppey<br>Mind',t('One shared crossing. Three manufacturers. Follow a simulated shift as Mind assigns work, holds a conflicting request and checks the results.','Wspólny przejazd i trzech producentów. Zobacz, jak Mind przydziela zadania, wstrzymuje kolidujące zlecenia i sprawdza wyniki w symulacji.'),btn(words['docs/integration'],url('docs/integration')))+sources+sections(principles));
 simple('industries',t('Our first pilot conversations focus on repeat trips in Polish warehouses and retail stockrooms.','Pierwsze rozmowy o pilotażu dotyczą powtarzalnych tras w polskich magazynach i na zapleczach sklepów.'),cases);
 simple('solutions',t('Choose a route with a clear starting event, a destination and someone who can confirm receipt.','Wybierz trasę z jasnym sygnałem startu, celem i osobą odpowiedzialną za odbiór.'),[
 [t('Pick to pack','Kompletacja'),t('Measure time away from picking and the queue at packing. Include the empty return trip.','Zmierz czas poza stanowiskiem kompletacji i kolejkę do pakowania. Uwzględnij powrót bez ładunku.')],
 [t('Restocking','Uzupełnianie zapasów'),t('Request a replenishment tote from the stockroom when shelf stock falls below an agreed threshold.','Zleć dostarczenie pojemnika z zaplecza, gdy zapas na półce spadnie poniżej ustalonego poziomu.')],
 [t('Returns','Zwroty'),t('Route returns to inspection and confirm which station received each tote.','Skieruj zwroty do kontroli i potwierdź, które stanowisko odebrało każdy pojemnik.')]
 ]);
 simple('fleet',t('Droplets are an optional managed robot service being developed for sites without an existing fleet.','Droplets to opcjonalna usługa, którą rozwijamy dla obiektów bez własnej floty robotów.'),[
 [t('Site fit','Dobór sprzętu'),t('We review load dimensions, weight, handoff height and the narrowest point on the proposed route before selecting equipment.','Przed doborem sprzętu sprawdzamy wymiary i masę ładunku, wysokość odbioru oraz najwęższy punkt trasy.')],
 [t('Existing fleet','Własna flota'),t('If you already operate robots, we start by checking the interfaces and events available from your fleet manager.','Jeśli korzystasz już z robotów, sprawdzimy interfejsy i zdarzenia udostępniane przez system zarządzania flotą.')]
 ]);
 const sim=t('Digital Shadow lets a team rehearse a change in simulation before a controlled physical trial.','Digital Shadow pozwala zespołowi sprawdzić zmianę w symulacji przed kontrolowaną próbą w obiekcie.');
 page('digital-shadow','Digital Shadow',sim,show('Digital<br>Shadow',sim,btn(t('Inspect a job record','Zobacz rejestr'),url('docs/job-record')))+sources+sections([
 [t('Measure a shift','Pomiar zmiany'),t('Time the current trips, including loading, queues, interruptions and empty returns.','Zmierz czas przejazdów, uwzględniając załadunek, kolejki, przerwy i puste powroty.')],
 [t('Replay demand','Powtórzenie zleceń'),t('Keep the same requests. Change one condition, such as a busy crossing, and compare the results.','Zachowaj te same zlecenia. Zmień jeden warunek, na przykład zajęty przejazd, i porównaj wyniki.')],
 [t('Check on site','Próba w obiekcie'),t('Compare completed jobs and waiting times. Validate assumptions on site before drawing conclusions.','Porównaj liczbę zakończonych zadań i czas oczekiwania. Sprawdź założenia na miejscu przed wyciągnięciem wniosków.')]
 ]));
 const checklist=url('docs/pilot');
 const form=pilot=>`<section class="wrap enquiry" id="apply"><div><h2>${pilot?t('Your site','Twój obiekt'):t('Write to us','Napisz do nas')}</h2>
 <p>${t('Review the draft and send it in your email app, or write directly to','Sprawdź wiadomość i wyślij ją w swojej aplikacji pocztowej lub napisz na adres')} <a href="mailto:ayodeji@droppey.com">ayodeji@droppey.com</a>.</p></div>
 <form data-enquiry="${pilot?t('Pilot enquiry','Zapytanie o pilotaż'):t('Droppey enquiry','Pytanie o Droppey')}" method="dialog">
 ${[[t('Name','Imię i nazwisko'),'name'],[t('Work email','E-mail służbowy'),'email'],[t('Company','Firma'),'organization']].map(([label,id])=>`<label>${label}<input required name="${label}" autocomplete="${id}" type="${id==='email'?'email':'text'}" maxlength="100"></label>`).join('')}
 <label>${t('Site','Obiekt')}<select name="${t('Site','Obiekt')}">${(pilot?cases.map(a=>a[0]):[t('General enquiry','Pytanie ogólne'),...cases.map(a=>a[0])]).map(name=>'<option>'+name+'</option>').join('')}</select></label>
 <label class="wide">${pilot?t('What moves, where and how often?','Co, dokąd i jak często przewozisz?'):t('Message','Wiadomość')}<textarea required name="${t('Message','Wiadomość')}" rows="4" maxlength="700"></textarea></label>
 <div class="wide"><button class="primary">${t('Prepare email','Przygotuj wiadomość')} ${arrow}</button></div>
 <div hidden class="wide draft"><label>${t('Review your message','Sprawdź wiadomość')}<textarea rows="7" readonly></textarea></label>
 <div class="actions"><a class="primary">${t('Open email app','Otwórz pocztę')}${out}</a><button type="button" class="minor" data-copy>${t('Copy text','Kopiuj tekst')}</button></div><p role="status"></p></div></form></section>`;
 const pilotIntro=t('We’re looking for first pilot sites in Poland. Start with one repeated transfer in a warehouse or store.','Szukamy pierwszych obiektów pilotażowych w Polsce. Zacznijmy od jednej powtarzalnej trasy w magazynie lub sklepie.');
 page('pilot',words.pilot,pilotIntro,intro(words.pilot,pilotIntro,btn(t('Discuss a route','Omów trasę'),'#apply'))+sections([
 [t('Scope','Zakres'),t('Agree on today’s baseline, a target and who can stop the trial.','Ustalmy obecny wynik, cel oraz osobę uprawnioną do przerwania próby.')+' '+link('docs/pilot')],
 ['Digital Shadow',sim],
 [t('Paid pilot','Płatny pilotaż'),t('Agree the fee, duration, site review and success criteria in writing. Compare actual results with the baseline before expanding.','Ustalmy na piśmie cenę, czas trwania, ocenę obiektu i kryteria sukcesu. Przed rozszerzeniem pilotażu porównamy wyniki z punktem wyjścia.')]
 ])+form(true),true);
 const introContact=t('Talk to the team about an integration, a partnership or a site visit.','Porozmawiajmy o integracji, współpracy lub wizycie w obiekcie.');
 page('contact',words.contact,introContact,intro(words.contact,introContact)+form(false),true);
 simple('docs',t('Planning a trial? Use these guides to agree the route, the integration and the evidence you’ll need.','Planujesz próbę? Ustal trasę, sposób integracji i potrzebne potwierdzenia.'),[
 [link('docs/pilot'),t('Collect a baseline with the shift lead.','Zbierz dane z kierownikiem zmiany.')],
 [link('docs/integration'),t('Agree which system owns each step.','Określ odpowiedzialność każdego systemu.')],
 [link('docs/job-record'),t('See a sample handoff with a 24-second wait.','Zobacz przykładowy odbiór po 24 sekundach postoju.')],
 [link('doctrine'),t('Review the operator’s role.','Poznaj rolę operatora.')]
 ]);
 const check=t('Observe one typical shift and one busy shift. Record each separately.','Porównaj typową zmianę ze zmianą o dużym obciążeniu. Zapisz wyniki osobno.');
 simple('docs/pilot',check,[
 [t('Load','Ładunek'),t('Measure the container and its weight, pickup height and clearance.','Zmierz pojemnik, masę ładunku, wysokość odbioru i wymagany prześwit.')],
 [t('Route','Trasa'),t('Mark doors, blind corners, traffic crossings and staging points.','Zaznacz drzwi, miejsca o ograniczonej widoczności, skrzyżowania i punkty odkładcze.')],
 [t('Timing','Czas'),t('Log the request, pickup, arrival and receipt times. Note any exceptions.','Zapisz czas zgłoszenia, odbioru, przyjazdu i potwierdzenia. Odnotuj wyjątki.')]
 ],btn(t('Download checklist · CSV','Pobierz listę · CSV'),pl?'/assets/pilot-checklist-pl.csv':'/assets/pilot-checklist.csv'));
 simple('docs/integration',t('This is a planning guide. We check compatibility separately for each vendor, model and software version.','To przewodnik do planowania. Zgodność sprawdzamy osobno dla każdego producenta, modelu i wersji oprogramowania.'),[
 [t('Site systems','Systemy obiektu'),t('Identify the source of the request, its ID and how duplicate events are handled.','Ustal źródło zlecenia, jego identyfikator oraz sposób obsługi duplikatów.')],
 [t('Fleet manager','System floty'),t('Document supported states, holds and cancellations. Agree who can release or retry a task.','Opisz obsługiwane stany, wstrzymania i anulowania. Ustal, kto może wznowić zadanie.')],
 [t('Receiving team','Zespół odbioru'),t('Define acceptable proof and who reviews a missing or mismatched scan.','Ustal wymagane potwierdzenie oraz osobę, która sprawdzi brakujący lub błędny skan.')]
 ],btn(words['docs/job-record'],url('docs/job-record')));
 const record=JSON.parse(readFileSync('assets/job-record.json'));
 if(pl){
  record.events.forEach((e,i)=>e[1]=['Partia gotowa','Postój przy skrzyżowaniu','Wolny przejazd','Przyjazd do Pack 03','Odbiór potwierdzony skanem'][i]);
  put('assets/job-record-pl.json',JSON.stringify(record,null,2));
  put('assets/pilot-checklist-pl.csv','\uFEFFObszar,Pytanie,Notatki\n'+['Trasa,Skąd i dokąd?','Liczba przejazdów,Ile na zmianę i w szczycie?','Ładunek,Jakie są wymiary i masa?','Czas,Jaka jest mediana i najdłuższy czas z oczekiwaniem?','Ruch,Które skrzyżowania i przeszkody wymagają oceny?','Systemy,Co uruchamia zadanie i potwierdza odbiór?','Nadzór,Kto rozwiązuje problemy i przerywa próbę?','Wynik,Kiedy warto rozszerzyć pilotaż?'].join(',\n')+',\n');
 }
 simple('docs/job-record',t('Simulated transfer 018. The final scan closes the job 11 seconds after arrival. Total time is 117 seconds.','Symulacja przewozu 018. Końcowy skan zamyka zadanie 11 sekund po przyjeździe. Łączny czas to 117 sekund.'),record.events,btn(t('Download example · JSON','Pobierz przykład · JSON'),pl?'/assets/job-record-pl.json':'/assets/job-record.json'));
 simple('doctrine',t('People have priority on a shared floor. Site teams define when a task can proceed and who can intervene.','Na wspólnej przestrzeni pierwszeństwo mają ludzie. Zespół ustala warunki realizacji zadania i wskazuje osoby uprawnione do interwencji.'),principles);
 simple('about',t('We’re building Droppey Mind in Poland to coordinate physical work across people, machines and site systems.','W Polsce tworzymy Droppey Mind, aby koordynować pracę ludzi, maszyn i systemów w obiektach.'),[
 [t('First pilots','Pierwsze pilotaże'),pilotIntro],
 ['Ayodeji Olatunbosun',t('Co-founder &amp; CEO','Współzałożyciel i CEO')],
 ['Huseynbala Qurbanli',t('Co-founder &amp; CTO','Współzałożyciel i CTO')]
 ],contact);
 const briefs=[
 ['careers',t('Work on robotics, software or physical operations? Tell us about a project you built and how you measured the result.','Zajmujesz się robotyką, oprogramowaniem lub logistyką? Opowiedz nam o swoim projekcie i sposobie oceny wyników.'),t('Introduce yourself','Napisz do nas')],
 ['investors',t('Droppey Mind is in development. Our next milestone is a measured trial of a recurring transfer in Poland.','Rozwijamy Droppey Mind. Kolejnym etapem jest próba powtarzalnego przewozu w Polsce z pomiarem wyników.'),t('Request a briefing','Poproś o prezentację')],
 ['status',t('We are testing workflows in simulation and reviewing first pilot sites. No live fleet data is displayed here.','Testujemy procesy w symulacji i oceniamy pierwsze obiekty pilotażowe. Nie pokazujemy tutaj danych z działającej floty.'),t('Ask about availability','Zapytaj o dostępność')]
 ];
 for(const [slug,desc,action] of briefs)page(slug,words[slug],desc,intro(words[slug],desc,mail(action,words[slug])),true);
 const press=t('Droppey develops software for coordinating physical work. Its first pilot focus is internal transport in warehouses and retail.','Droppey tworzy oprogramowanie do koordynacji pracy. Pierwsze pilotaże dotyczą transportu wewnętrznego w magazynach i handlu detalicznym.');
 page('press-kit',words['press-kit'],press,intro(words['press-kit'],press,contact)+sections([[t('Brand assets','Materiały marki'),'<a href="/favicon.svg" download>Droppey D · SVG</a><br><a href="/assets/img/wordmark.svg" download>Droppey · SVG</a>']]),true);
 const delivery=t('We’re exploring short delivery routes from local shops to customers, starting with a single pickup point and a confirmed handoff.','Analizujemy krótkie trasy dostaw z lokalnych sklepów do klientów. Na początek jeden punkt odbioru i potwierdzone przekazanie zamówienia.');
 page('delivery','Droppey Delivery',delivery,intro('Droppey Delivery',delivery,mail(t('Discuss a route','Omów trasę'),'Droppey Delivery'))+sections([
 [t('Local orders','Zamówienia lokalne'),t('A shop prepares an order. Mind coordinates collection and records confirmation from the recipient.','Sklep przygotowuje zamówienie. Mind koordynuje odbiór i zapisuje potwierdzenie od klienta.')],
 [t('Campus vending','Sprzedaż na kampusie'),t('A second concept brings a mobile selection of snacks and everyday essentials to agreed campus stops. Both concepts are under development.','Drugi pomysł to mobilny punkt z przekąskami i artykułami codziennego użytku w wyznaczonych miejscach na kampusie. Oba rozwiązania są w fazie koncepcji.')]
 ]),true);
 for(const key of ['privacy','terms','legal/cookies']){
  const name=words[key],copy=key==='legal/cookies'?t('<p>This website uses no analytics, advertising pixels or tracking cookies. An email draft stays on your device until you choose to send it.</p>','<p>Ta witryna nie używa narzędzi analitycznych, pikseli reklamowych ani śledzących plików cookie. Projekt wiadomości pozostaje na Twoim urządzeniu do czasu wysłania.</p>'):legal[key+(pl?'PL':'')];
  page(key,name,name+' · Droppey',`<article class="wrap prose"><h1>${name}</h1>${copy}</article>`,true);
 }
 page('404','404',t('Page not found','Nie znaleziono strony'),intro('404',t('This page is unavailable.','Ta strona jest niedostępna.'),btn(t('Back home','Strona główna'),url(''))),true);
}
const aliases={
 merchants:'industries','roi-calculator':'pilot','field-notes':'docs','field-notes/arrival-is-not-receipt':'docs/job-record','field-notes/why-a-robot-waits':'doctrine','field-notes/preview-on-the-smell-of-the-city':'about',
 'autonomous-workers':'fleet',robot:'fleet','pilot-programme':'pilot',join:'pilot','early-access':'pilot',press:'press-kit',safety:'doctrine',
 'legal/privacy':'privacy','legal/terms':'terms','polityka-prywatnosci':'pl/privacy',warunki:'pl/terms',blog:'docs',dashboard:'status',track:'status',live:'status',wroclaw:'about',society:'about','led-dictionary':'docs'
};
for(const slug of ['autonomous-workforce-os','bundled-monthly-is-the-model','corridor-is-the-new-sidewalk','invisible-cost-hotel-corridor','one-brain-five-bodies','what-is-autonomous-workforce-os','why-wroclaw','wroclaw-doctrine'])aliases['blog/'+slug]='docs';
for(const [slug,target] of Object.entries(aliases)){
 if(!urls.includes('/'+target+'/')) throw Error(target);
 put(slug+'/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Droppey</title><link rel="stylesheet" href="/assets/css/site.css?v=9"><link rel="canonical" href="${origin}/${target}/"><meta http-equiv="refresh" content="0;url=/${target}/"></head><body><a href="/${target}/">Droppey</a></body></html>`);
}
put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>\n');
put('robots.txt','User-agent: *\nAllow: /\nDisallow: /_src/\nSitemap: '+origin+'/sitemap.xml\n');
put('llms.txt','# Droppey Mind\n\nPhysical work coordination for warehouses and retail. The fleet diagram is a simulation.\n\n'+urls.filter(u=>!u.startsWith('/pl/')).map(u=>origin+u).join('\n')+'\n');
console.log(urls.length+' indexed pages, '+Object.keys(aliases).length+' redirects');

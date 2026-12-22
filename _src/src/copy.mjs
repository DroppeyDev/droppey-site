// Polish content is ready for native editorial review.
export const content = {
 en: {
  nav:['Droppey Mind','Pilot','About','Contact','Privacy','Terms'], lang:'Language', navtitle:'Navigation', skip:'Skip to content', menu:'Menu', close:'Close', book:'Book a pilot call', view:'Explore Droppey Mind', try:'Run simulation',
  titles:['Droppey Mind for secure warehouse control','Droppey Mind for warehouses','Plan a warehouse pilot','About us','Contact us','Privacy policy','Terms of use','Page not found'],
  metas:[
   'Explore Droppey Mind, a secure, safety-first control layer for warehouses. See how movement permits and proof of receipt work in simulation.',
   'Explore movement permits, secure orchestration and job records in a simulated warehouse transfer with Droppey Mind.',
   'Plan a supervised pilot in Poland. Model one warehouse workflow, set measurable targets and review the results together.',
   'Meet the team behind Droppey Mind, a secure, safety-first control layer for warehouses.',
   'Contact Droppey about a warehouse route, a robot fleet or a pilot in Poland.',
   'How Droppey handles enquiries and personal data on this website.', 'Terms for using this website and viewing our concept demonstrations.', 'Return to the Droppey homepage.'],
  chapters:[
   ['Droppey Mind','Every move cleared.','Every job <em>proven.</em>','Droppey Mind is the secure, safety-first control layer for warehouses. It controls robots across brands, checks each move and keeps the job open until your team confirms delivery.','PUDU · KEENON · Gausium','Concept view of a floor cleaner and three transport robots sharing a warehouse crossing.'],
   ['Orchestration','Two requests.','One <em>crossing.</em>','Mind checks site rules and other moves before clearing a route. People always have right of way.','Shared crossing','A forklift and a loaded robot approach a warehouse crossing.'],
   ['Proof of receipt','The last move','is a <em>scan.</em>','The robot has arrived. The job stays open until the receiving team confirms the handoff.','Pack 03','A gloved hand scans the barcode on a tote.']
  ],
  concept:'Concept', previous:'Previous scene', next:'Next scene', explore:'Scroll to explore', film:'Watch the 3D film', filmShort:'Play 3D film', play:'Play', pause:'Pause', seek:'Film position', spin:'Drag to rotate', replay:'Replay', go:'See how it works',
  mindHero:['One warehouse. Many fleets.','Droppey Mind checks each robot’s permission to move and keeps a job open until someone confirms receipt. Today, these workflows run in simulation.'],
  challenge:['Orchestration','Who goes first?','Two fleet managers can send robots into the same aisle. Mind sees both requests, checks who is already there and decides which move can go ahead.'],
  acts:[
   ['See the floor','People, forklifts and robots share one view. Mind checks which machines need the same crossing.'],
   ['Clear the move','Mind checks the crossing, time window and receiving station. When another vehicle has priority, it holds the robot and explains why.'],
   ['Confirm receipt','At Pack 03, the team scans the tote. Mind matches the scan to the job and records the receipt.']
  ],
  overlays:[['Shared crossing','Robot waiting','Forklift in transit'],['Permit released','Crossing clear. Pack 03 ready.'],['Receipt matched','Tote 42 · Pack 03']],
  see:'Mind view', seeNote:'Toggle the decision overlay', altcargo:'Droplet Cargo carrying two totes on a warehouse route.',
  security:['Security','Secure by design.','Each person and system gets only the access needed for the task. In this example, a signed job record links the request, the decision and the handoff.','When the state of a machine is unknown, Mind withholds clearance. The robot’s own controller always handles navigation and onboard safety.','Explore the rules'],
  audit:'Example record', sim:'Simulation', download:'Download JSON', events:['Batch ready at Pick A','Held at shared crossing','Route cleared','Arrived at Pack 03','Receipt confirmed by scan'],
  shadow:['Digital shadow','Follow one transfer.','Rehearse a route before a robot moves on site. Follow tote 42 through a shared crossing, then see why the job stays open for 11 seconds after arrival.'],
  hw:['Droplet Cargo','Meet the robot.','No robots in your warehouse yet? Droplet Cargo is our optional transport robot for Droppey Mind. Choose a payload to suit your loads.','Already running a fleet? Start with Mind and the robots you have. Each integration needs an on-site check.'],
  principles:'Five rules for every move.', human:'People always have right of way. Only machines need permits.',
  rules:[
   ['Robots of any brand','Planned adapters will connect fleet systems using standards such as VDA 5050. Each connection needs testing before use.'],
   ['A permit before every move','Mind checks site rules, access windows, the receiving station and conflicts with other routes before clearing a request.'],
   ['Proof after every job','A receiving scan or operator confirmation closes the job. A missing receipt leaves it open for review.'],
   ['Safety stays on the robot','Mind coordinates jobs. Each robot keeps control of navigation, motors and onboard safety.'],
   ['Unknown means stop','When a machine goes silent or a crossing cannot be confirmed clear, Mind withholds the permit.']
  ],
  faqTitle:'On your floor', questions:[
   ['Will Mind replace our warehouse software?','No. It’s designed to work with your warehouse management system and fleet managers. Your systems keep their current roles.'],
   ['Do workers need permits or extra devices?','No. People keep right of way. Mind uses the scanner-directed tasks your team already follows.'],
   ['Why did a robot stop?','In the example, AI reads the job record and explains the delay. Only the site rules can release the hold.'],
   ['Which routes can we test?','Start with a repeated transfer, replenishment run or returns route. Other examples include kitting, moving inbound goods to storage and passing work between systems.'],
   ['Do we need our own robots?','No. We can model a workflow in simulation before you choose a robot. Droplet Cargo is our transport robot concept.'],
   ['Is Droppey Mind available today?','Mind is in development. Our next step is a measured, supervised pilot of one workflow at one site in Poland.']
  ],
  final:['Pilot programme','Start with one workflow.','Choose a route. Set targets in simulation. Test it together on your floor.','Explore a pilot'],
  home:'Back to home', top:'Back to top', error:'This page has moved.', label:'In development', mark:'Droppey home'
 },
 pl: {
  nav:['Droppey Mind','Pilotaż','O nas','Kontakt','Prywatność','Regulamin'], lang:'Język', navtitle:'Nawigacja', skip:'Przejdź do treści', menu:'Menu', close:'Zamknij', book:'Umów rozmowę', view:'Poznaj Droppey Mind', try:'Uruchom symulację',
  titles:['Każdy ruch za zgodą. Każde zadanie z dowodem.','Droppey Mind w magazynie','Pilotaż w magazynie','O nas','Kontakt','Polityka prywatności','Regulamin','Nie znaleziono strony'],
  metas:['Droppey Mind bezpiecznie koordynuje pracę ludzi, wózków i robotów dowolnej marki. Sprawdza każdy ruch robota i dokumentuje odbiór.','Zobacz, jak Droppey Mind sprawdza trasy, koordynuje floty i zapisuje potwierdzenia odbioru.','Zaplanuj nadzorowany pilotaż w Polsce. Wybierz proces, ustal cele i oceń wyniki.','Poznaj zespół, który w Polsce tworzy Droppey Mind z myślą o bezpieczeństwie w magazynie.','Porozmawiajmy o transporcie wewnętrznym, robotach i pilotażu w Polsce.','Jak Droppey przetwarza dane osobowe i odpowiada na zapytania.','Warunki korzystania ze strony Droppey i prezentacji koncepcyjnych.','Wróć na stronę główną Droppey.'],
  chapters:[
   ['Droppey Mind','Każdy ruch za zgodą.','Każde zadanie <em>z dowodem.</em>','Droppey Mind to system bezpiecznego sterowania ruchem w magazynie. Sprawdza zgodę na przejazd robota i zamyka zadanie dopiero po potwierdzeniu odbioru.','PUDU · KEENON · Gausium','Wizualizacja robota sprzątającego i trzech robotów transportowych na magazynowym skrzyżowaniu.'],
   ['Koordynacja','Dwa zlecenia.','Jedno <em>skrzyżowanie.</em>','Mind sprawdza zasady obiektu i ruch innych maszyn przed wydaniem zgody na przejazd. Ludzie zawsze mają pierwszeństwo.','Skrzyżowanie','Wózek widłowy i robot z ładunkiem zbliżają się do skrzyżowania.'],
   ['Potwierdzenie odbioru','Ostatni ruch','to <em>skan.</em>','Robot dotarł do celu. Zadanie pozostaje otwarte do chwili, gdy zespół potwierdzi odbiór pojemnika.','Pack 03','Pracownik skanuje kod na pojemniku.']
  ],
  concept:'Wizualizacja', previous:'Poprzednia scena', next:'Następna scena', explore:'Przewiń w dół',film:'Obejrzyj film 3D', filmShort:'Zobacz film 3D', play:'Odtwórz', pause:'Wstrzymaj', seek:'Pozycja filmu',spin:'Przeciągnij, aby obrócić',replay:'Powtórz',go:'Zobacz, jak to działa',
  mindHero:['Jeden magazyn. Wiele flot.','Droppey Mind sprawdza, czy robot może ruszyć, i zamyka zadanie dopiero po potwierdzeniu odbioru. Obecnie testujemy te procesy w symulacji.'],
  challenge:['Koordynacja','Kto ma pierwszeństwo?','Dwa systemy flotowe mogą wysłać roboty w tę samą alejkę. Mind widzi oba zlecenia, sprawdza zajętość trasy i decyduje, który robot może ruszyć.'],
  acts:[['Zobacz całą halę','Jedna mapa pokazuje ludzi, wózki i roboty. Mind sprawdza, które maszyny potrzebują tego samego przejazdu.'],['Sprawdź przejazd','Mind sprawdza skrzyżowanie, okno czasowe i gotowość stanowiska. Gdy inny pojazd ma pierwszeństwo, wstrzymuje ruch robota i wyjaśnia powód.'],['Potwierdź odbiór','Przy Pack 03 zespół skanuje pojemnik. Mind przypisuje skan do zadania i rejestruje odbiór.']],
  overlays:[['Skrzyżowanie','Robot czeka','Wózek w ruchu'],['Zgoda na przejazd','Trasa wolna. Pack 03 gotowe.'],['Odbiór potwierdzony','Pojemnik 42 · Pack 03']],
  see:'Widok Mind', seeNote:'Pokaż lub ukryj decyzje', altcargo:'Droplet Cargo przewozi dwa pojemniki w magazynie.',
  security:['Bezpieczeństwo','Bezpieczeństwo od podstaw.','Każda osoba i każdy system otrzymują tylko uprawnienia potrzebne do wykonania zadania. W przykładzie podpisany zapis zadania łączy zgłoszenie, decyzję i odbiór.','Jeśli stan maszyny jest nieznany, Mind wstrzymuje zgodę. Sterownik robota zawsze odpowiada za nawigację i lokalne funkcje bezpieczeństwa.','Poznaj zasady'],
  audit:'Przykład zapisu',sim:'Symulacja',download:'Pobierz JSON',events:['Partia gotowa w Pick A','Postój przed skrzyżowaniem','Droga wolna','Przyjazd do Pack 03','Skan potwierdza odbiór'],
  shadow:['Cyfrowy cień','Prześledź transport.','Sprawdź trasę w symulacji przed uruchomieniem robota. Zobacz, dlaczego zadanie pozostaje otwarte jeszcze 11 sekund po przyjeździe pojemnika 42.'],
  hw:['Droplet Cargo','Poznaj robota.','Nie masz jeszcze robotów w magazynie? Droplet Cargo to opcjonalny robot transportowy dla Droppey Mind. Dobierz udźwig do swoich ładunków.','Masz już flotę? Zacznij od Mind i swoich robotów. Każde połączenie wymaga testów na miejscu.'],
  principles:'Pięć zasad dla każdego ruchu.',human:'Ludzie zawsze mają pierwszeństwo. Tylko maszyny potrzebują zgody.',
  rules:[['Roboty dowolnej marki','Planowane adaptery połączą systemy flotowe przez otwarte standardy, takie jak VDA 5050. Każde połączenie sprawdzamy przed użyciem.'],['Zgoda na każdy ruch','Mind sprawdza zasady obiektu, okna przejazdu, gotowość stanowiska i konflikty na trasie.'],['Dowód wykonania zadania','Skan lub potwierdzenie operatora zamyka zadanie. Brak odbioru oznacza, że zadanie wymaga weryfikacji.'],['Za bezpieczeństwo odpowiada robot','Mind koordynuje zadania. Sterownik robota odpowiada za nawigację, silniki i lokalne funkcje bezpieczeństwa.'],['Brak danych oznacza postój','Jeśli maszyna przestaje odpowiadać lub nie można potwierdzić, że trasa jest wolna, Mind nie wydaje zgody.']],
  faqTitle:'W Twoim magazynie',questions:[['Czy Mind zastępuje system magazynowy?','Nie. Projektujemy Mind z myślą o współpracy z systemem zarządzania magazynem i systemami flotowymi. Każdy zachowuje swoją funkcję.'],['Czy pracownicy potrzebują zgód lub urządzeń?','Nie. Ludzie mają pierwszeństwo. Mind korzysta z zadań, które pracownicy już wykonują ze skanerem.'],['Dlaczego robot się zatrzymał?','W przykładzie AI odczytuje zapis zadania i wyjaśnia przyczynę postoju. O zgodzie decydują zasady magazynu.'],['Jakie trasy możemy sprawdzić?','Zacznij od transportu partii, uzupełniania zapasów lub zwrotów. Możemy też sprawdzić kompletowanie zestawów, przyjęcie towaru i przekazania między systemami.'],['Czy musimy mieć własne roboty?','Nie. Możemy najpierw sprawdzić proces w symulacji. Droplet Cargo to nasza koncepcja robota transportowego.'],['Czy Droppey Mind jest już dostępny?','Pracujemy nad Mind. Następny krok to nadzorowany pilotaż jednego procesu z mierzalnymi wynikami w jednym obiekcie w Polsce.']],
  final:['Pilotaż','Zacznij od jednego procesu.','Wybierz trasę. Ustal cele w symulacji. Sprawdźmy ją razem w Twoim obiekcie.','Poznaj pilotaż'],
  home:'Wróć na stronę główną',top:'Wróć na górę',error:'Strona została przeniesiona.',label:'W przygotowaniu',mark:'Strona główna Droppey'
 }
};

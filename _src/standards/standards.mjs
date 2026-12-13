const vda = 'https://www.vda.de/en/press/press-releases/2026/260421_PM_VDA_5050_EN';
const references = [
  {
    id: 'vda-5050',
    en: ['VDA 5050', 'Mind uses adapters to exchange job requests and status updates with different fleet systems. Each connection needs a check on site.'],
    pl: ['VDA 5050', 'Dzięki adapterom Mind wymienia zlecenia i informacje o stanie robotów z różnymi systemami flotowymi. Każde połączenie sprawdzamy na miejscu.']
  },
  {
    id: 'machinery', celex: '32023R1230',
    en: ['EU Machinery Regulation', 'Mind checks whether a move can go ahead. The robot’s own controller keeps control of navigation and onboard safety, even after Mind grants a permit.'],
    pl: ['Rozporządzenie UE w sprawie maszyn', 'Mind sprawdza, czy można zezwolić na przejazd. Po wydaniu zgody za nawigację i funkcje bezpieczeństwa nadal odpowiada sterownik robota.']
  },
  {
    id: 'cyber-resilience', celex: '32024R2847',
    en: ['Cyber Resilience Act', 'Each person and system gets only the access needed for its task. Signed records let the team review who requested a move and how it was authorised.'],
    pl: ['Akt o cyberodporności', 'Każda osoba i każdy system otrzymują tylko niezbędne uprawnienia. W podpisanym rejestrze zespół może sprawdzić, kto zgłosił przejazd i jak wydano zgodę.']
  },
  {
    id: 'ai-act', celex: '32024R1689',
    en: ['EU AI Act', 'An operator can ask why a robot is waiting. Mind explains the hold in English or Polish so the operator can check the decision against the job record.'],
    pl: ['Unijny akt w sprawie AI', 'Operator może zapytać, dlaczego robot czeka. Mind wyjaśnia przyczynę po polsku lub angielsku, a operator może porównać odpowiedź z zapisem zadania.']
  },
  {
    id: 'gdpr', celex: '32016R0679',
    en: ['GDPR', 'We design each handoff to use as little personal data as possible. For a tote transfer, the receiving scan can match the tote to the job.'],
    pl: ['RODO', 'Projektujemy proces odbioru tak, by wymagał jak najmniej danych osobowych. Skan przy odbiorze pozwala powiązać pojemnik z zadaniem.']
  }
];

export function strip({pl}) {
  const lang = pl ? 'pl' : 'en';
  const links = references.map(item =>
    `<a href="#standard-${item.id}">${item[lang][0].toUpperCase()}</a>`);
  links.unshift(`<a href="#standards">${pl ? 'PROJEKTUJEMY Z MYŚLĄ O' : 'DESIGNED AROUND'}</a>`);
  return `<nav class="dp-refs" aria-label="${pl ? 'Standardy i przepisy' : 'Standards and regulations'}"><div class="shell">${links.join(' <span aria-hidden="true">·</span> ')}</div></nav>`;
}

export function regulations({pl}) {
  const lang = pl ? 'pl' : 'en';
  const rows = references.map(item => {
    const [title, text] = item[lang];
    const href = item.celex
      ? 'https://eur-lex.europa.eu/legal-content/' + lang.toUpperCase() + '/TXT/?uri=CELEX%3A' + item.celex
      : vda;
    const source = item.celex
      ? (pl ? 'Tekst aktu w EUR-Lex' : 'Read the regulation on EUR-Lex')
      : (pl ? 'Opis interfejsu VDA (po angielsku)' : 'Read the VDA interface overview');
    return `<details id="standard-${item.id}" name="dp-standard">
      <summary>${title}<i aria-hidden="true"></i></summary>
      <div><p>${text}</p>
        <a href="${href}" aria-label="${source} — ${title}">${source}
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 17 17 3M4 3h13v13"/></svg>
        </a>
      </div>
    </details>`;
  }).join('');
  return `<section class="dp-standards" id="standards" aria-labelledby="dp-standards-title">
    <div class="shell">
      <div><h2 id="dp-standards-title">${pl ? 'Standardy i przepisy' : 'Standards and regulations'}</h2>
        <p>${pl ? 'Przy projektowaniu Droppey Mind kierujemy się tymi wytycznymi. Produkt jest w fazie rozwoju.' : 'These references guide how we design Droppey Mind. The product is in development.'}</p>
      </div>
      <div class="dp-standards-items">${rows}</div>
    </div>
  </section>`;
}

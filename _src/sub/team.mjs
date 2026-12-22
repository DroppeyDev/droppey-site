const people = [
  ['Ayodeji (Victor) Olatunbosun', 'Founder & CEO', 'Założyciel i CEO',
   'Ayodeji spent two years on the production floor at P&G’s Gillette plant in Łódź. He brings over five years of independent security research to his work leading product and partnerships at Droppey.',
   'Ayodeji przez dwa lata pracował na produkcji w zakładzie Gillette firmy P&G w Łodzi. W Droppey odpowiada za produkt i partnerstwa. Od ponad pięciu lat niezależnie bada bezpieczeństwo aplikacji.'],
  ['Huseynbala Qurbanli', 'CTO', 'CTO',
   'Huseynbala is a DevOps software engineer at Google. He has over six years of experience in test automation and infrastructure across Boeing, Credit Suisse and Google.',
   'Huseynbala jest inżynierem oprogramowania DevOps w Google. Ma ponad sześć lat doświadczenia w automatyzacji testów i infrastrukturze w Boeing, Credit Suisse i Google.'],
  ['Sulaiman “Larry” Olanrewaju', 'Robotics', 'Robotyka',
   'Larry builds embedded controllers, works with sensors and turns CAD designs into 3D-printed prototypes. He’s studying mechatronics and robotics engineering and expects to graduate in 2027.',
   'Larry buduje sterowniki, pracuje z czujnikami i tworzy prototypy w druku 3D na podstawie modeli CAD. Studiuje mechatronikę i robotykę. Planuje ukończyć studia w 2027 roku.'],
  ['Valeriia Buchak', 'Partnerships', 'Partnerstwa',
   'Valeriia has led a 15-person client success team. She brings more than four years in customer success and partnerships to Droppey and holds the CAPM certification.',
   'Valeriia kierowała 15-osobowym zespołem ds. sukcesu klienta. Ma ponad cztery lata doświadczenia w pracy z klientami i rozwijaniu partnerstw oraz certyfikat CAPM.']
];

const experience = [
  ['Google', 'DevOps', 'DevOps'],
  ['Procter & Gamble', 'Production via Manpower', 'Produkcja przez Manpower'],
  ['Boeing', 'Engineering', 'Inżynieria'],
  ['Credit Suisse', 'Engineering', 'Inżynieria'],
  ...['HackerOne', 'Bugcrowd', 'Intigriti'].map(name =>
    [name, 'Independent security research', 'Niezależne badania bezpieczeństwa'])
];

export function team(pl) {
  const title = pl ? 'Doświadczenie zespołu' : 'Our team’s experience';
  const pause = pl ? 'Wstrzymaj przewijanie' : 'Pause carousel';
  const play = pl ? 'Wznów przewijanie' : 'Play carousel';
  return `<section class="people" aria-label="${pl?'Zespół':'Team'}">
    ${people.map(([name,role,rolePl,bio,bioPl]) => `<article>
      <p class="role">${pl?rolePl:role}</p>
      <h2>${name}</h2><p>${pl?bioPl:bio}</p>
    </article>`).join('')}
  </section>
  <section class="experience" aria-labelledby="experience-title">
    <div class="exp-head"><h2 id="experience-title">${title}</h2>
      <button type="button" class="js-only exp-toggle" data-pause="${pause}" data-play="${play}" aria-controls="experience-track" aria-label="${pause}">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M5 4h3.5v12H5zm6.5 0H15v12h-3.5z"/><path d="M5 3l12 7-12 7z"/></svg>
      </button>
    </div>
    <div class="exp-window" tabindex="0" role="group" id="experience-track" aria-label="${pl?'Firmy i platformy badawcze':'Companies and research platforms'}">
      <ul>${experience.map(([name,type,typePl])=>`<li><strong>${name}</strong><span>${pl?typePl:type}</span></li>`).join('')}</ul>
    </div>
  </section>`;
}

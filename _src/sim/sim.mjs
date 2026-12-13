// Metres on the warehouse floor, projected into a dimetric drawing.
const iso = (x, y, z = 0) => [48 * x - 34 * y, 17 * x + 24 * y - 51 * z];
const point = p => p.map(n => Math.round(n * 10) / 10).join(' ');
const xy = (...p) => point(iso(...p));
const many = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
const group = (x,y,z,body,attrs = '') => `<g transform="translate(${xy(x,y,z)})"${attrs}>${body}</g>`;
const use = (id,x=0,y=0,z=0,attrs='') => `<use xlink:href="#ds-${id}" transform="translate(${xy(x,y,z)})"${attrs}/>`;
const def = (id,body) => `<g id="ds-${id}">${body}</g>`;
const poly = (pts,c,a='') => `<path fill="${c}" d="M${pts.map(p=>xy(...p)).join('L')}Z"${a}/>`;
const rect = (x,y,z,w,d,c,a='') => poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c,a);
const side = (x,y,z,w,h,c,a='') => poly([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],c,a);
const end  = (x,y,z,d,h,c,a='') => poly([[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h]],c,a);
const line = (pts,c,w=1,a='') => `<path d="M${pts.map(p=>xy(...p)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"${a}/>`;
const grey = ['#7e8080','#454849','#27292a'];
const steel = ['#b2b5b4','#686a69','#3c4041'];
const carbon = ['#323435','#1b1d1e','#0f1113'];
const dark = ['#191b1d','#101011','#070808'];
const white = ['#f3f1e9','#b9b9b3','#737572'];
const red = ['#ff4a42','#eb1016','#a20b0c'];
const trim = ' stroke="#fff" stroke-opacity=".18" stroke-width=".6" stroke-linejoin="round"';
function box(x,y,z,w,d,h,[t,s,e]=grey,edge=''){
  return side(x,y+d,z,w,h,s)+end(x+w,y,z,d,h,e)+rect(x,y,z+h,w,d,t,edge);
}
const shadow = (x,y,rx,ry,opacity=.86) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" opacity="${opacity}" fill="url(#ds-contact)"/>`;
const cartons = [
  ['#aaa69f','#6c6862','#474540'],
  ['#7b7975','#555350','#333333'],
  ['#bcb8af','#858179','#615d56']
];
function carton(tone) {
  return box(0,0,0,.54,.88,.36,cartons[tone],trim)
   + rect(.235,0,.36,.065,.88,'#fff',' opacity=".26"')
   + side(.235,.88,.26,.065,.1,'#eee',' opacity=".31"')
   + side(.05,.88,.075,.12,.064,'#ddd9d2')
   + end(.54,.18,.1,.24,.14,'#b5b3ab')
   + many(4,i=>end(.54,.21+i*.039,.13,.017,.068,'#353435'));
}
function pallet() {
  return box(0,0,.01,1.18,1.02,.024,carbon)
    + [0,.54,1.07].map(x=>box(x,0,.034,.1,1.02,.075,grey)).join('')
    + many(6,i=>box(.2*i,0,.11,.182,1.02,.044,grey,trim));
}
function load(tone) {
  return use('pallet') + many(2,level=>many(2,i=>use('box'+((level+i+tone)%3),.036+.57*i,.07,.155+.365*level)));
}
function rack() {
  const rail = (x,y,h) => box(x,y,0,.075,.075,h,steel,trim)+box(x-.035,y-.035,0,.145,.145,.17,carbon);
  return shadow(51,42,130,38)
    +rail(0,0,3.2)+rail(2.81,0,3.2)
    + many(3,i=>{
      const z = i * 1.04 + .06;
      return box(0,0,z,2.88,1.24,.083,carbon,trim)
        +use('load0',.18,.12,z+.085)+ (i===1 ? '' : use('load1',1.52,.12,z+.085))
        +side(0,1.25,z,2.88,.085,'#969895')
        +side(.3,1.25,z+.02,.21,.045,'#dedcd7')
        +line([[0,1.25,z],[2.88,1.25,z]],'#292a29',1.6)
        +line([[2.855,0,z],[2.855,1.24,z],[2.855,0,z+1.03],[2.855,1.24,z+1.03],[2.855,0,z]],'#989992',1.5);
    })+rail(0,1.19,3.2)+rail(2.81,1.19,3.2)
    +rect(0,0,3.2,2.885,1.26,'none',' stroke="#ddd" stroke-width=".75"');
}
function conveyor() {
  return [0,1.9].map(x=>[0,1.1].map(y=>box(x,y,0,.08,.08,.8,steel)).join('')).join('')
    + box(0,0,.66,2,1.18,.16,carbon,trim)
    + many(14,i=>line([[.07+.14*i,.035,.83],[.07+.14*i,1.145,.83]],'#77797a',5,' stroke-linecap="round"')+line([[.07+.14*i,.035,.845],[.07+.14*i,1.145,.845]],'#d0d1cf',1.3))
    + box(0,1.15,.66,2,.05,.22,grey,trim)
    + many(14,i=>side(.07+.14*i,1.2,.73,.027,.027,'#303235'))
    + box(.07,1.15,.1,1.85,.04,.06,steel);
}
function robot() {
  return shadow(0,12,101,46,1) + shadow(0,5,75,29,1)
    +box(-.74,-.45,.04,1.48,.9,.13,dark)
    + box(-.84,-.54,.135,1.68,1.08,.29,carbon,trim)
    + side(-.84,.54,.15,1.68,.083,'#080809')
    + side(-.84,.54,.31,1.68,.046,'#f01820')
    + end(.84,-.54,.31,1.08,.046,'#ce000d')
    + box(-.84,-.54,.42,1.68,1.08,.055,grey,trim)
    + many(7,i=>side(-.7+i*.06,.54,.24,.028,.045,'#777'))
    + many(2,i=>end(.84,i*.84-.5,.2,.16,.04,'#fff',' filter="url(#ds-halo)"'))
    + '<g transform="matrix(.78 -.56 0 1 36 2)"><path fill="#fff" fill-rule="evenodd" d="M0 -3H6Q11 -3 11 0Q11 3 6 3H0ZM2 -1V1H6Q9 1 9 0T6 -1Z"/><circle fill="#fff" cx="13" cy="2" r="1"/></g>'
    + box(-.66,-.42,.48,1.01,.84,.42,['#ccc8bf','#96958e','#62635f'],trim)
    + box(-.68,-.44,.88,1.05,.88,.067,white,trim)
    + rect(-.6,-.36,.95,.89,.72,'#b2b1ab')
    + side(-.29,.42,.71,.26,.057,'#303131')
    + side(-.635,.42,.53,.2,.1,'#efede6')
    + many(5,i=>side(-.61+i*.03,.42,.55,.013,.06,'#252526'))
    + box(.62,-.064,.46,.104,.128,1.23,grey,trim)
    + line([[.66,-.33,1.45],[.66,.33,1.45]],'#0b0c0c',4,' stroke-linecap="round"')
    + box(.57,-.2,1.55,.18,.4,.27,carbon,trim)
    + end(.75,-.176,1.579,.352,.21,'#030303')
    + end(.75,-.115,1.656,.23,.043,'#fff',' filter="url(#ds-halo)"');
}
function fork() {
  const wheel = y => group(.705,y,.324,`<g transform="matrix(1 -.705 0 1 0 0)"><ellipse rx="12.2" ry="16.5" fill="#060707" stroke="#424444"/>
    <ellipse rx="7.5" ry="10.6" fill="#616464"/><ellipse rx="5.6" ry="8" fill="#151718"/><ellipse rx="2.9" ry="4" fill="#b9bbba"/></g>`);
  const mast = x => box(x,-1.02,.3,.085,.12,2.1,grey,trim)
    + box(x,-2.36,.13,.12,1.44,.07,steel,trim);
  const post = x=>line([[x,-.4,.74],[x,-.44,2.18],[x,.78,2.18],[x,.965,1.15]],'#191a1b',5.5)
    +line([[x,-.4,.74],[x,-.44,2.18],[x,.78,2.18],[x,.965,1.15]],'#8f8e8b',1.35);
  return shadow(0,16,134,54,1)+shadow(0,2,84,38,1)
    + mast(-.49)+mast(.405)
    + use('load1',-.59,-2.29,.2)
    + line([[-.44,-.96,2.35],[.45,-.96,2.35]],'#bcbab2',3)
    + post(-.51)
    + box(-.64,-.93,.19,1.28,2.15,.5,carbon,trim)
    + box(-.64,-.44,.62,1.28,1.66,.13,white,trim)
    + box(-.61,.585,.72,1.22,.72,.56,white,trim)
    + box(-.6,.6,1.27,1.2,.67,.075,carbon,trim)
    + box(-.33,.16,.73,.66,.42,.26,dark)
    + box(-.31,.45,.97,.62,.135,.54,carbon,trim)
    + wheel(-.57)+wheel(.89)
    + post(.49)
    + box(-.62,-.5,2.13,1.24,1.36,.1,carbon,trim)
    + many(6,i=>rect(-.52+i*.18,-.44,2.23,.12,1.13,'#494c4e'))
    + box(.27,.54,2.23,.12,.12,.14,['#fff','#e7e5cd','#bbbcb8'])
    + side(-.61,1.305,.97,1.22,.173,'#252728')
    + side(-.5,1.31,1.01,.12,.08,'#f05a54')+side(.38,1.31,1.01,.12,.08,'#f05a54');
}
function worker() {
  // An operator reaching for a scanner.
  return `${shadow(-1,0,29,10)}
    <path d="M-8 -8l-3 5 -8 3 2 3h12l2-11M8 -8L1 5l1 3h12L13 -5" fill="#090909" stroke="#888" stroke-width=".7"/>
    <path d="M-10 -47l-2 22 1 18 8 1 2-17 3-10 3 12 0 19 9 0 1-23-4-23" fill="#353734" stroke="#73746e" stroke-width=".8"/>
    <path d="M-7 -26l-1 16m17-12 1 17" stroke="#bdbab1" stroke-width="1.25" opacity=".8"/>
    <path d="M-12 -72q-6 2-7 12l-9 5 1 6 15-1 4-9Z" fill="#777977"/>
    <path d="M-12 -74l9-4 13 3 4 9-2 23q-12 4-24-3l1-15z" fill="#c58640"/>
    <path d="M-7-74l-1 20m12-22 2 26m-18-4q12 6 25 3m-25 3q11 6 24 3" fill="none" stroke="#f3edc4" stroke-width="2.6"/>
    <path d="M9-73q11 3 8 21l-15 6-4-5 11-7z" fill="#575c60" stroke="#898a80" stroke-width="1"/>
    <path d="M-7-55l7 3 2 6-7 1-6-4z" fill="#c4b8aa"/>
    <path d="M-12-85L3-83l1 10-10 2-5-3z" fill="#978777"/>
    <path d="M-15-82Q-11-95 0-90q9 2 7 11-13 6-23-1z" fill="#e1dfd7"/>
    <path d="M-16-81q11 5 23 0" fill="none" stroke="#a9a7a4" stroke-width="2.6"/>`;
}
function definitions(){
  return `<defs>
    <radialGradient id="ds-pool" r=".65" cy=".45">
      <stop stop-color="#47484a"/><stop offset=".54" stop-color="#292a2b"/><stop offset="1" stop-color="#0b0c0d"/>
    </radialGradient>
    <radialGradient id="ds-fade" r=".63">
      <stop stop-color="#090a0b" offset=".3" stop-opacity="0"/>
      <stop stop-color="#090a0b" offset=".7" stop-opacity=".16"/>
      <stop stop-color="#090a0b" offset="1" stop-opacity=".92"/>
    </radialGradient>
    <radialGradient id="ds-contact">
      <stop stop-color="#030303"/><stop stop-color="#030303" offset=".38" stop-opacity=".94"/>
      <stop stop-color="#030303" offset="1" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ds-aisle" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#09090a" stop-opacity=".73"/>
      <stop stop-color="#09090a" offset=".28" stop-opacity="0"/>
      <stop stop-color="#09090a" offset=".67" stop-opacity="0"/>
      <stop stop-color="#09090a" offset="1" stop-opacity=".84"/>
    </linearGradient>
    <pattern id="ds-lines" width="11" height="11" patternUnits="userSpaceOnUse">
      <path d="M0 11L11 0" fill="none" stroke="#ff4140" stroke-width="2"/>
    </pattern>
    <filter id="ds-halo" x="-150%" y="-150%" width="400%" height="400%">
      <feGaussianBlur stdDeviation="3"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="ds-glow"><feGaussianBlur stdDeviation="6"/></filter>
    ${many(3,i=>def('box'+i,carton(i)))}
    ${def('pallet',pallet())}
    ${def('load0',load(0))}${def('load1',load(1))}
    ${def('rack',rack())}
    ${def('conveyor',conveyor())}
    ${def('operator',worker())}
    ${def('vehicle',robot())}
  </defs>`;
}
function ground() {
  const edges=[-1.6,1.6].map(y=>
    line([[-12,y],[5.3,y]],'#d5d5d0',1.8)+line([[8.7,y],[25,y]],'#d5d5d0',1.8)
    +line([[7+y,-18],[7+y,-1.7]],'#d5d5d0',1.8)+line([[7+y,1.7],[7+y,17]],'#d5d5d0',1.8)
  ).join('');
  return `
    <path d="${many(42,i=>'M'+xy(i-13,-21)+'L'+xy(i-13,15))}${many(34,i=>'M'+xy(-12,i-20)+'L'+xy(28,i-20))}" fill="none" stroke="#cdcdcc" opacity=".14" stroke-width=".76"/>
    <g opacity=".45">${edges}
      ${many(11,i=>rect(5.15,-1.5+i*.28,0,.13,.14,'#efece6')+rect(8.72,-1.5+i*.28,0,.13,.14,'#efece6'))}
      ${[2,-8].map(y=>many(5,i=>line([[6.7,y+i*1.25+.3],[7,y+i*1.25],[7.3,y+i*1.25+.3]],'#ccc',2))).join('')}
    </g>
    ${rect(-.98,-.9,0,1.96,1.8,'#fafafa',' opacity=".09"')}
    ${rect(15.02,-.9,0,1.96,1.8,'#fafafa',' opacity=".09"')}
    ${[0,16].map(x=>rect(x-.98,-.9,0,1.96,1.8,'none',' stroke="#ddd" stroke-width="1.25"')).join('')}
    <g class="ds-block">
      ${rect(5.4,-1.6,0,3.2,3.2,'#b20f0d',' opacity=".34"')}
      ${rect(5.4,-1.6,0,3.2,3.2,'url(#ds-lines)',' opacity=".48"')}
      ${rect(5.4,-1.6,0,3.2,3.2,'none',' stroke="#ff5651" stroke-width="1.6"')}
      ${rect(5.13,-1.49,0,.18,2.98,'#ff231e',' filter="url(#ds-halo)"')}
    </g>
    <path d="M0 0L768 272" fill="none" stroke="#efeeee" stroke-opacity=".5" stroke-dasharray="4 6" stroke-width="1.6"/>
    <path class="ds-path" d="M0 0L170.4 60.35" fill="none" stroke="#ff151d" stroke-width="14" opacity=".53" filter="url(#ds-glow)"/>
    <path class="ds-path" d="M0 0L170.4 60.35" fill="none" stroke="#ff2929" stroke-width="3.6"/>
    ${[0,16].map(x=>group(x,0,0,'<circle r="8" fill="#260202" stroke="#fff" stroke-width="1.2"/><circle r="4.3" fill="#ff3434"/>')).join('')}`;
}
function warehouse(){
  return `<g opacity=".3">
    ${many(7,i=>use('rack',9+i*2.88,-8))}
    ${many(5,i=>use('rack',2.52-i*2.88,-8))}
  </g>
  <g opacity=".67">
    ${many(4,i=>use('rack',1.42-i*2.88,-4.32))}
    ${many(5,i=>use('rack',9.65+i*2.88,-4.32))}
    ${many(5,i=>use('load0',.7-i*1.34,-2.97))}
    ${[9.85,11.2,14.4,18.55,19.84].map((x,i)=>use('load'+(i%2),x,-2.92)).join('')}
    ${[4.45,9.12].map(x=>box(x,-3.18,0,.15,.15,.97,grey)+box(x,-3.18,.7,.15,.15,.09,white)).join('')}
  </g>
  ${use('conveyor',-3.1,-.59)+use('box0',-2.67,-.45,.88)+use('box1',-1.98,-.45,.88)}
  ${many(2,i=>use('load'+i,-1.4-i*1.3,1.97))}
  ${use('conveyor',17.13,-.59)+use('conveyor',19.14,-.59)}
  ${use('box0',18.04,-.44,.88)+use('box1',18.6,-.44,.88)+use('box0',19.7,-.44,.88)}
  ${box(17.39,-.52,.83,.088,.08,1.02,steel)+box(17.39,-.52,1.85,.088,1.12,.1,white)+box(17.39,.52,.83,.088,.08,1.02,steel)}
  ${use('operator',15.86,-1.73)}`;
}
function floor(pl){
  return `<svg class="ds-map" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1280 560" aria-hidden="true">
    ${definitions()}
    <rect width="1280" height="560" fill="url(#ds-pool)"/>
    <g transform="translate(223 157)">
      ${ground()}${warehouse()}
      <g class="ds-fork" transform="translate(${xy(7,.5)})">${fork()}</g>
      <g class="ds-cargo" transform="translate(${xy(3.55,0)})">
        <ellipse rx="87" ry="48" stroke="#ff423a" fill="none" stroke-width="1.25" opacity=".65"/>
        <ellipse rx="80" ry="44" stroke="#ff332e" fill="#e60008" fill-opacity=".08" stroke-width="1.6"/>
        ${use('vehicle')}
      </g>
      <g class="ds-scan" opacity="0">
        ${poly([[16.2,-1.38,1],[15.52,-.4,.965],[15.52,.4,.965]],'#ff301e',' opacity=".5"')}
        ${rect(15.47,-.4,.96,.08,.8,'#ff4131',' filter="url(#ds-halo)"')}
      </g>
      <g opacity=".67">
        ${many(4,i=>use('rack',1.18-i*2.88,7.77))}
        ${many(6,i=>use('rack',9.96+i*2.88,6.45))}
        ${[10.9,12.88,14.19,15.46,18.57].map(x=>use('load0',x,5.13)).join('')}
      </g>
    </g>
    <rect width="1280" height="560" fill="url(#ds-aisle)"/>
    <rect width="1280" height="560" fill="url(#ds-fade)"/>
    <g font-family="Syne" stroke-width="1" font-size="16" fill="#f3f1ea" letter-spacing="1.2">
      <path d="M130 221H166L191 190M1009 463L1046 505H1104" fill="none" stroke="#eee" opacity=".7"/>
      <circle cx="191" cy="190" r="2"/><circle cx="1009" cy="463" r="2"/>
      <text x="121" y="226" text-anchor="end">PICK A</text><text x="1114" y="510">PACK 03</text>
      <g class="ds-ident" transform="translate(393.4 217.35)">
        <path d="M0 -114V-68" stroke="#fff" opacity=".7"/>
        <circle cy="-68" r="2" fill="#fff"/>
        <rect x="-53" y="-141" width="106" height="30" fill="#121314" rx="3" stroke="#747271"/>
        <text y="-120" text-anchor="middle">${pl?'POJ. 42':'TOTE 42'}</text>
      </g>
    </g>
  </svg>`;
}

function inspection(pl) {
  const states = pl
    ? ['Przejazd do skrzyżowania','Przejazd wstrzymany','Zgoda na przejazd','Oczekiwanie na skan','Odbiór potwierdzony']
    : ['Approach cleared','Permit on hold','Permit granted','Awaiting scan','Receipt verified'];
  return `<div class="ds-inspect" hidden>
      <button type="button" class="ds-select" aria-label="${pl?'Pokaż szczegóły robota Droplet Cargo':'Inspect Droplet Cargo'}"
        aria-controls="ds-machine" aria-expanded="false" aria-describedby="ds-machine">
        <span class="ds-mark" aria-hidden="true"></span>
      </button>
      <div class="ds-machine" id="ds-machine" role="tooltip" hidden>
        <svg class="ds-detail" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
          viewBox="-84 -94 171 148" aria-hidden="true">
          <ellipse cy="5" rx="82" ry="44" fill="#e60008" fill-opacity=".08" stroke="#e60008" stroke-width="1.75"/>
          <use xlink:href="#ds-vehicle"/>
        </svg>
        <div class="ds-data">
          <span class="ds-type">Droplet Cargo</span>
          ${states.map((text,i)=>`<span class="ds-state"${i===1?'':' hidden'}>${text}</span>`).join('')}
          <span class="ds-task">${pl?'Pojemnik 42':'Tote 42'} <span>·</span> Pick A → Pack 03</span>
        </div>
      </div>
    </div>`;
}

export function simulation(pl=false) {
  const labels=pl?[
    ['Start','Zlecenie transportu','Mind sprawdza trasę z Pick A do Pack 03.'],
    ['Postój','Skrzyżowanie zajęte','Wózek widłowy jest na skrzyżowaniu. Mind wstrzymuje przejazd robota.'],
    ['Zgoda','Przejazd dozwolony','Wózek zjechał ze skrzyżowania. Mind zezwala robotowi na dalszą jazdę.'],
    ['Dojazd','Oczekiwanie na odbiór','Pojemnik 42 dotarł do Pack 03. Zlecenie czeka na skan.'],
    ['Odbiór','Odbiór potwierdzony','Skan potwierdza odbiór po 11 sekundach. Mind zamyka zlecenie.']
  ]:[
    ['Request','Transfer requested','Mind checks the route for tote 42 from Pick A to Pack 03.'],
    ['Hold','Crossing occupied','A forklift has the crossing. Mind holds the robot until the way is clear.'],
    ['Permit','Move cleared','The forklift has passed. Mind grants the robot a permit to cross.'],
    ['Arrival','Awaiting receipt','Tote 42 is at Pack 03. The job stays open until the receiving scan.'],
    ['Proof','Receipt verified','A scan confirms receipt 11 seconds after arrival. Mind closes the job.']
  ];
  const clock=['09:12:00','09:12:14','09:12:38','09:13:46','09:13:57'];
  const name=pl?'Przejazd 018':'Transfer 018';
  const play=pl?'Odtwórz':'Play';
  return `<div class="ds-sim" role="group" aria-label="${pl?'Symulacja przejazdu 018':'Transfer 018 simulation'}" data-pause="${pl?'Wstrzymaj':'Pause'}" data-play="${play}">
  <div class="ds-layout">
    <div class="ds-field">${floor(pl)}${inspection(pl)}</div>
    <div class="ds-caption"><span>${pl?'Symulacja':'Simulation'}</span><span>${name}</span></div>
    <div class="ds-readout">
      <div class="ds-meta"><span>Droppey Mind</span><time class="ds-clock">09:12:14</time></div>
      ${labels.map((s,i)=>`<div class="ds-message"${i===1?'':' hidden'}><strong>${s[1]}</strong><p>${s[2]}</p></div>`).join('')}
    </div>
  </div>
  <div class="ds-controls" hidden>
    <div class="ds-bar">
      <button type="button" class="ds-play" aria-label="${play}">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path class="ds-play-i" d="M6 3.5L16.5 10 6 16.5Z"/><path class="ds-pause-i" d="M5 4H8V16H5ZM12 4H15V16H12Z"/></svg>
      </button>
      <input type="range" min="0" max="2000" step="1" value="180" aria-label="${pl?'Przebieg symulacji':'Simulation timeline'}" aria-valuetext="09:12:14"/>
    </div>
    <div class="ds-stages">
      ${labels.map((s,i)=>`<button type="button" aria-label="${s[0]} · ${clock[i]}"${i===1?' aria-current="step"':''}><span>0${i+1}</span>${s[0]}</button>`).join('')}
    </div>
  </div>
  </div>`;
}



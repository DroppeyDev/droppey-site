import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname} from "node:path";
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const put=(path,data)=>{mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data)};
const origin="https://droppey.com";
const legal=JSON.parse(readFileSync("_src/legal.json"));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const icon=(d,cls="")=>`<svg class="${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const arrow=icon('<path d="M4 12h16m-7-7 7 7-7 7"/>'),out=icon('<path d="M5 19 19 5M6 5h13v13"/>'),down=icon('<path d="m6 9 6 6 6-6"/>'),play=icon('<path d="m8 5 11 7-11 7Z" fill="currentColor"/>'), globe=icon('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>');
const mark='<svg xmlns="http://www.w3.org/2000/svg" width="56" height="40" viewBox="0 0 56 40"><rect width="56" height="40" rx="12" fill="#E8000D"/><path d="M11 18q7 9 14 0m6 0q7 9 14 0" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round"/></svg>';
put('assets/img/droppey.svg',mark);
const logo='<a class="brand" href="/" aria-label="Droppey home"><img width="42" height="30" src="/assets/img/droppey.svg" alt=""><span>DROPP<i>E</i>Y</span></a>';
const cta=(name,url,style='red')=>`<a class="btn ${style}" href="${url}">${name}${style==='text'?arrow:out}</a>`;
const kicker=s=>`<div class="eyebrow">${s}</div>`;
const nav={
 Platform:[['Droppey Mind','droppey-mind'],['Droplets','fleet'],['Digital Shadow','digital-shadow'],['Operating principles','doctrine']],
 Solutions:[['Workflows','solutions'],['Industries','industries'],['For merchants','merchants'],['Pilot programme','pilot']],
 Resources:[['Documentation','docs'],['ROI calculator','roi-calculator'],['Field notes','field-notes'],['System status','status']],
 Company:[['About us','about'],['Careers','careers'],['Investors','investors'],['Press kit','press-kit'],['Contact','contact']]
};
const links=items=>items.map(([name,path])=>`<a href="/${path}/">${name}</a>`).join('');
const header=pl=>`<a href="#main" class="skip">${pl?'Przejdź do treści':'Skip to content'}</a><header><div class="bar wrap">${logo}
<nav id="menu" aria-label="Main">${Object.entries(nav).map(([name,items],i)=>`<details><summary>${pl?['Platforma','Rozwiązania','Materiały','Firma'][i]:name}${down}</summary><div>${links(items)}</div></details>`).join('')}</nav>
<div class="tools"><a class="lang" href="${pl?'/':'/pl/'}" aria-label="${pl?'English':'Polski'}">${globe}${pl?'EN':'PL'}</a>${cta(pl?'Zgłoś obiekt':'Start a pilot',pl?'#pilot':'/pilot/','white')}<button class="toggle" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span></span><span></span></button></div></div></header>`;
const footer=pl=>`<footer><div class="wrap"><div class="footgrid"><div>${logo}<p>${pl?'Koordynacja pracy. Technologia z Polski.':'Physical operations. Built in Poland.'}</p><a href="mailto:info@droppey.com">info@droppey.com</a></div>
${Object.entries(nav).map(([name,items])=>`<div><b>${name}</b>${links(items)}</div>`).join('')}</div>
<div class="fine"><span>© 2026 Droppey · Product visuals are concepts</span><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/legal/cookies/">Cookies</a><a href="https://www.linkedin.com/company/droppeyhq">LinkedIn ${out}</a><a href="https://x.com/droppeyhq">X ${out}</a></div><img class="foot-giant" src="/assets/img/wordmark.svg" width="8608" height="680" loading="lazy" alt="" aria-hidden="true"></div></footer>`;
const urls=[];
const callout=`<section class="close"><div class="wrap"><div>${kicker('First pilots · Poland')}<h2>Which route would<br>you start with<span>?</span></h2></div>${cta('Discuss a pilot','/pilot/#apply')}</div></section>`;
function page(slug,title,desc,body,options={}){
 const home=slug===''||slug==='pl',pl=slug==='pl',missing=slug==='404';
 const path=slug?'/'+slug+'/':'/';
 if(!missing)urls.push(path);
 const full=esc(title+(missing?'':' | Droppey'));
 const meta=esc(desc);
 put(missing?'404.html':path.slice(1)+'index.html',`<!doctype html>
<html lang="${pl?'pl':'en'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${full}</title><meta name="description" content="${meta}">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${origin+path}">`}
${home?`<link rel="alternate" hreflang="en" href="${origin}/"><link rel="alternate" hreflang="pl" href="${origin}/pl/"><link rel="alternate" hreflang="x-default" href="${origin}/"><link rel="preload" as="image" href="/assets/img/runner.webp">`:''}
<meta name="theme-color" content="#0a0a0a"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website"><meta property="og:site_name" content="Droppey"><meta property="og:title" content="${full}"><meta property="og:description" content="${meta}"><meta property="og:url" content="${origin+path}"><meta property="og:image" content="${origin}/assets/img/og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/syne-latin.woff2">
<link rel="stylesheet" href="/assets/css/site.css?v=6"><script src="/assets/js/site.js?v=5" defer></script>${body.includes('class="journey"')?'<script src="/assets/js/shadow.js?v=6" defer></script>':''}
${home?`<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Organization",name:"Droppey",url:origin,logo:origin+"/icon-512.png",sameAs:["https://www.linkedin.com/company/droppeyhq","https://x.com/droppeyhq"]})}</script>`:''}
</head><body class="${home?'home':'inner'}">${header(pl)}
<main id="main">${body}${options.plain||pl||missing?'':callout}</main>
${footer(pl)}${options.demo?demoDialog:''}</body></html>\n`);
}
const section=(s,cls='')=>`<section class="pad ${cls}"><div class="wrap">${s}</div></section>`;
const intro=(category,title,desc,actions='',image='')=>`<section class="intro ${image}"><div class="wrap">${kicker(category)}<h1>${title}<span>.</span></h1><p>${desc}</p>${actions?'<div class="actions">'+actions+'</div>':''}</div></section>`;
const rows=items=>`<div class="rows">${items.map(([name,copy,slug],i)=>`<article ${slug?'id="'+slug+'"':''}><small>0${i+1}</small><h3>${name}</h3><div>${copy}</div></article>`).join('')}</div>`;
const directory=items=>`<div class="directory">${items.map(([name,copy,path])=>`<a href="${path}"><h3>${name}</h3><p>${copy}</p>${out}</a>`).join('')}</div>`;
const questions=items=>`<div class="faq" id="faq">${items.map(([name,copy])=>`<details><summary>${name}${down}</summary><p>${copy}</p></details>`).join('')}</div>`;
const watch=`<button class="watch" data-demo><span>${play}</span>See it in action</button>`;
const demoDialog=`<dialog aria-labelledby="demoTitle"><div class="demotop">${kicker('Interactive simulation')}<button data-close aria-label="Close demo">×</button></div>
<h2 id="demoTitle">Pick to pack</h2><div class="map" data-step="0">
<svg viewBox="0 0 600 260" role="img" aria-label="Simulated route from picking to packing across a shared aisle">
<defs><pattern id="rack" width="42" height="26" patternUnits="userSpaceOnUse"><rect width="39" height="23" rx="3" fill="#353638"/></pattern></defs>
<path d="M12 26h240v52H12zM348 26h240v52H348zM12 182h240v52H12zM348 182h240v52H348z" fill="url(#rack)"/>
<path stroke="#717171" stroke-dasharray="6 6" d="M266 0V260M334 0V260"/><path stroke="#888" stroke-width="2" d="M54 130H546"/>
<path id="trail" stroke="#ff303b" stroke-width="4" pathLength="100" stroke-dasharray="100" d="M54 130H546"/>
<circle cx="546" cy="130" r="8" fill="#fff"/><g id="person"><circle cx="300" cy="130" r="18" fill="#ffc76c"/><circle cx="300" cy="123" r="4"/><path stroke="#111" stroke-width="4" d="M293 139q7-16 14 0"/></g><g id="unit"><rect x="36" y="115" width="36" height="30" rx="8" fill="#e8000d"/><path d="m48 122 10 8-10 8" stroke="white" stroke-width="3" fill="none"/></g>
<g fill="white" font-size="13" letter-spacing="2"><text x="35" y="105">PICK</text><text x="514" y="105">PACK</text></g></svg></div>
<div class="demoCopy" aria-live="polite"><small></small><h3></h3><p></p></div><div class="controls"><button data-prev>Back</button><button class="btn red" data-next>Next step ${arrow}</button></div></dialog>`;
const slides=[
 ['Droppey Mind','Physical work.<br>Coordinated','Droppey Mind connects people, robots and software to turn a request into work you can verify.','Explore Droppey Mind','/droppey-mind/'],
 ['Droplets','Meet the<br>Droplets','Our mobile robots are designed for the repeat trips between picking, packing and dispatch.','Explore Droplets','/fleet/'],
 ['Digital Shadow','Rehearse<br>the route','Model a shift, test a blocked aisle and compare handoff times before a robot enters your warehouse.','Explore Digital Shadow','/digital-shadow/']
];
function hero(pl=false){
 const deck=pl?[['Droppey Mind','Jedna<br>platforma','Droppey Mind łączy ludzi, roboty i systemy. Sprawdza zasady, koordynuje pracę i potwierdza jej wykonanie.','Poznaj platformę','#platforma']]:slides;
 return `<section class="hero" aria-label="${pl?'Platforma':'Products'}" data-slide="0">
 <div class="scenes" aria-hidden="true"><img src="/assets/img/runner.webp" fetchpriority="high" alt="">${pl?'':'<img loading="lazy" src="/assets/img/detail.webp" alt=""><img loading="lazy" src="/assets/img/aerial.webp" alt="">'}</div>
 <div class="wrap stage"><div aria-live="polite">${deck.map(([name,title,copy,link,path],i)=>`<div class="slide" ${i?'hidden':''}>${kicker(pl?'Droppey Mind':['Physical operations platform','Mobile robots','Workflow simulation'][i])}
 <${i?'h2':'h1'}>${title.split('<br>').map((line,n)=>'<span class="line"><strong>'+line+(n?'<span>.</span>':'')+'</strong></span>').join('')}</${i?'h2':'h1'}><p>${copy}</p><div class="actions">${cta(link,path)}${pl?'':watch}</div></div>`).join('')}</div></div>
 <div class="wrap rail">${pl?kicker('Wizualizacja koncepcyjna'):`<div class="chapters">${slides.map(([name],i)=>`<button data-index="${i}" aria-pressed="${!i}"><small>0${i+1}</small>${name}</button>`).join('')}</div>
 <div class="arrows"><button aria-label="Previous product" data-dir="-1">${arrow}</button><button aria-label="Next product" data-dir="1">${arrow}</button></div>`}</div></section>`;
}
const start=cta('Plan a pilot','/pilot/');
const faqs=questions([
 ['Do we need robots on site already?','No. Start with a route your team walks today. We can assess it for a managed Droplet or review an integration with robots you already use.'],
 ['Does Mind replace our warehouse software?','Your warehouse management system still owns the order. Mind coordinates a specific movement, then reports the outcome back through an agreed interface.'],
 ['Who controls the robot?','The robot’s controller handles motion and onboard safety. Mind decides whether a job can go ahead under site rules. Operators can hold a job and review exceptions.'],
 ['Where can we run a pilot?','We’re looking for first pilot sites in Poland, particularly warehouses, factories and large retail stockrooms. The first step is a conversation about one recurring movement.']
]);
const examples=[
 ['Warehouses','Move a completed batch to packing.','Check aisle access and station capacity.','Assign Runner and notify the packing team.','Match the receiving scan to the batch.'],
 ['Manufacturing','Replenish a production cell.','Check part type and delivery window.','Coordinate a parts runner with the line lead.','Confirm the correct bin reached the cell.'],
 ['Retail','Bring an order to the pickup desk.','Check order readiness and staff access.','Request a stockroom handoff.','Match the order to a desk scan.'],
 ['Hospitality','Send fresh linen to the fifth floor.','Check service hours and lift access.','Pair a delivery robot with a floor attendant.','Record receipt at the linen station.'],
 ['Healthcare','Move sealed linen to a ward store.','Check the approved route and receiving team.','Assign an authorised porter or cart.','Confirm receipt with the supply team.'],
 ['Airports','Restock a gate service point.','Check zone permissions and gate schedule.','Coordinate a supply run with ground staff.','Record the gate team’s acknowledgement.']
];
const examplesSection=`<section class="pad examples"><div class="wrap">${kicker('Droppey Mind / Applications')}<h2>One platform.<br>Many environments<span>.</span></h2>
<p>Our first pilots focus on warehouses in Poland. Choose a setting to see how the same process could work elsewhere.</p>
<div class="contexts">${examples.map(([name],i)=>`<button aria-pressed="${!i}" data-context="${i}">${name}</button>`).join('')}</div>
<div aria-live="polite">${examples.map(([name,...texts],i)=>`<div class="example" ${i?'hidden':''}>${texts.map((text,j)=>`<div><small>0${j+1} / ${['Request','Rules','Assignment','Proof'][j]}</small><h3>${text}</h3></div>`).join('')}</div>`).join('')}</div></div></section>`;
const workflows=[
 ['Picking to packing','A completed batch leaves the pick zone. Packing confirms receipt before the transfer closes.','picking'],
 ['Line replenishment','A workstation calls for parts. A replenishment run waits until the delivery bay is free.','replenishment'],
 ['Returns to inspection','A tote moves to the correct inspection station. A missing scan keeps the job open for review.','returns']
];
const pulseDiagram=`<div class="orbits" aria-hidden="true"><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div><div class="nucleus"><img width="66" height="48" src="/assets/img/droppey.svg" alt=""></div><div class="node people">People</div><div class="node robots">Robots</div><div class="node systems">Systems</div></div>`;
const mind=[
 ['See the floor','Map the stations, shared aisles and changes of shift. Connect a pick completion event to a specific pickup and destination.','see'],
 ['Check the route','Before releasing a job, Mind checks access rules, occupancy and whether the destination can receive the load. A busy crossing puts the job on hold.','permit'],
 ['Explain a hold','The shift lead sees which condition is blocking the transfer. If a signal goes stale, the job waits for review.','explain'],
 ['Verify delivery','A robot arriving at packing is only part of the story. A scan or operator confirmation links the batch to the receiving station and closes the job record.','proof']
];
const journey=`<section class="journey" aria-label="Digital Shadow walkthrough"><div class="pin">
<canvas aria-hidden="true"></canvas>
<div class="wrap story"><div>${kicker('Digital Shadow / Simulation')}
<h2>Follow a <br>single tote<span>.</span></h2></div>
<div class="glass"><div class="track"><i></i></div>
${[['01 / Pick A','Batch ready','A picker releases tote 42. Runner takes it to the edge of a shared aisle.'],['02 / Crossing','Route on hold','A forklift has priority at the crossing. Mind holds the transfer until the aisle clears.'],['03 / Route clear','Back in motion','The crossing is clear. Runner continues to Pack 03. The job stays open until the team confirms receipt.'],['04 / Pack 03','Receipt verified','The packing team scans the tote. Its job record now includes the wait, route and handoff.']].map(([n,t,p],i)=>`<div class="beat" ${i?'hidden':''}><small>${n}</small><h3>${t}</h3><p>${p}</p></div>`).join('')}
${cta('Explore Digital Shadow','/digital-shadow/','text')}</div></div>
<div class="plotlabel">TRANSFER 018 &nbsp; / &nbsp; TOTE 42</div></div></section>`;
page('','Droppey Mind for physical operations' ,'Coordinate people, robots and software across physical operations. Explore Droppey Mind and our first warehouse pilot programme in Poland.',
 hero()+examplesSection+section(`<div class="split"><div>${kicker('Warehouse example / Droppey Mind')}<h2>When should a robot wait<span>?</span></h2><p>A picker finishes a batch just as a forklift enters the shared aisle. Droppey Mind holds the job, shows the operator why and checks the crossing again before releasing the robot.</p>${cta('How Mind works','/droppey-mind/','text')}</div>
 <button class="visual floor" data-demo aria-label="Open simulated warehouse transfer"><img src="/assets/img/aerial.webp" loading="lazy" alt="Warehouse layout viewed from above"><span>${play} Run simulation</span></button></div>`,'light')+
 `<section class="pad" id="droplets"><div class="wrap split reverse"><figure class="visual robot"><img loading="lazy" src="/assets/img/detail.webp" alt="Detail of the Runner chassis and red light strip"><figcaption>Droplet Runner &nbsp;/&nbsp; Concept</figcaption></figure>
 <div>${kicker('Hardware / Droplets')}<h2>Built for the repeat trips<span>.</span></h2><p>A trip to packing takes a picker away from the next order. The Droplet Runner is designed to carry completed batches while the picker stays in the aisle.</p>${cta('Meet the Droplets','/fleet/','text')}</div></div></section>`+
 journey+section(kicker('First pilots / Warehouse workflows')+'<h2>Where do we start<span>?</span></h2>'+rows(workflows)+cta('Browse industries','/industries/','text'),'light')+
 section('<div class="split top"><div>'+kicker('FAQ')+'<h2>Before a pilot<span>.</span></h2></div>'+faqs+'</div>'),{demo:true});
page('pl','Koordynacja pracy','Droppey Mind koordynuje pracę ludzi, robotów i systemów. Zgłoś obiekt w Polsce do programu pilotażowego.',hero(true)+
 section('<div id="platforma">'+kicker('Droppey Mind')+'<h2>Od kompletacji po pakowanie.</h2></div>'+rows([
 ['Odbiór','Po zakończeniu kompletacji system otrzymuje zlecenie przewozu pojemnika do strefy pakowania.'],
 ['Przejazd','Gdy wózek widłowy zajmuje przejazd, robot czeka. Operator widzi przyczynę wstrzymania zlecenia.'],
 ['Potwierdzenie','Skan przy stanowisku pakowania potwierdza odbiór. Zespół może sprawdzić czas i przebieg realizacji zlecenia.']
 ]),'light')+section('<div id="pilot">'+kicker('Program pilotażowy')+'<h2>Zacznijmy od jednej trasy.</h2><p>Szukamy pierwszych obiektów w Polsce do płatnego pilotażu. Opisz, co przewozisz, skąd i dokąd oraz ile razy dziennie. Produkt jest w fazie rozwoju.</p>'+cta('Napisz do nas','mailto:ayodeji@droppey.com?subject=Pilota%C5%BC%20Droppey')+'</div>'));
page('droppey-mind','Droppey Mind','See how Droppey Mind turns operational requests into permission checks, assignments and verified outcomes.',
 intro('Platform / Software','Droppey Mind','Tell Mind what needs to happen. It checks site rules, coordinates the people and machines involved, and looks for evidence that the work is done.',start+watch,'mind').replace('</section>',pulseDiagram+'</section>')+
 examplesSection+section(kicker('Warehouse example / One job, step by step')+rows(mind),'light')+
 section('<div class="split top"><div>'+kicker('Integration')+'<h2>Keep your existing fleet.</h2></div><div><p>We start with a compatibility review of your warehouse system, fleet manager and site rules. The robot retains its onboard controls. Mind coordinates the work between systems.</p>'+cta('Read the integration guide','/docs/integration/','text')+'</div></div>'),{demo:true});
page('fleet','Droplets','Meet the Droplet Runner concept and explore how managed robots could support indoor transport.',
 intro('Platform / Hardware','Meet the Droplets','Mobile robots designed to move goods between stations. Our first concept, Runner, carries completed pick batches to packing.',start,'product')+
 section(kicker('Droplet Runner / Concept')+'<h2>One trip, three handoffs.</h2>'+rows([
 ['Load at picking','A picker matches a tote to an open job and confirms that the load is ready.'],
 ['Cross the floor','Runner requests the route through Mind. The operator can see why a trip is moving or waiting.'],
 ['Receive at packing','The packing team verifies the tote. A mismatch stays open for someone to resolve.']
 ]),'light')+section(kicker('Pilot scope')+'<h2>Will it fit?</h2><p>Bring the dimensions and weight of a typical load, the narrowest point on the route and the handoff height. Hardware fit and availability are confirmed during discovery. Images show a design concept.</p>'+cta('View the site checklist','/docs/pilot/','text')));
page('digital-shadow','Digital Shadow','Model a warehouse route and compare operating scenarios before a physical trial.',
 intro('Platform / Simulation','Digital Shadow','Recreate one route, its traffic and its handoffs. Compare the current process with a proposed robot run before changing the floor.',watch,'layout')+
 journey.replace('/digital-shadow/','/docs/job-record/').replace('Explore Digital Shadow','View the job record')+section(kicker('Simulation guide')+rows([
 ['Record a baseline','Sample actual trips on a typical shift. Include empty returns, time spent waiting and exceptions.'],
 ['Replay the same demand','Use the same job arrivals in both scenarios. Vary one condition, such as a busy crossing or an unavailable packing station.'],
 ['Review the difference','Compare completed transfers, time away from picking and the slowest handoffs. Bring unresolved assumptions to a controlled site trial.']
 ])+'<p>This website’s step-through demo uses an illustrative route. It does not show live customer data or measured performance.</p>','light'),{demo:true});
const industries=[
 ['Warehousing','Move completed picks between zones. Track how long batches wait for collection and how often packing has to ask where a tote is.','warehousing'],
 ['Manufacturing','Test a regular parts run from a supermarket to a production cell. Compare missed replenishment windows and time spent walking.','manufacturing'],
 ['Retail','Bring stock from the back room to a staging point before the shop opens. Include empty-cage returns in the baseline.','retail'],
 ['Distribution','Move sorted parcels to dispatch lanes. Verify lane assignments and record exceptions before the cutoff.','distribution']
];
page('industries','Industries','Explore potential pilot routes for warehouses, production facilities, retail and distribution.',intro('Solutions','Industries','We’re starting with warehouse transfers in Poland. The same coordination problem appears wherever teams, software and machines share a task.',start,'warehouse')+examplesSection+section(kicker('Initial pilot settings')+rows(industries),'light'));
page('solutions','Operational workflows','Compare pick transfers, replenishment and returns for a first warehouse pilot.',intro('Solutions','Operational workflows','Start with the trips people make dozens of times a shift. Define the pickup, the destination and who confirms receipt.',cta('Estimate time saved','/roi-calculator/'),'warehouse')+examplesSection+section(kicker('Warehouse pilots')+rows(workflows)+cta('Explore industries','/industries/','text'),'light'));
page('merchants','For merchants','Explore transfers between stockrooms, pickup points and dispatch for retail sites.',intro('Solutions / Retail','From stockroom to pickup','Map a route inside your store or fulfilment centre. Start with the items your team carries most often.',start,'warehouse')+section(rows([
 ['Click and collect','Group ready orders by collection point. Keep the final customer handoff with the store team.'],
 ['Store replenishment','Test a scheduled run from the stockroom to a staffed staging area. Review traffic before changing the route.'],
 ['Returns','Separate items awaiting inspection from goods ready to restock. Record the receiving station for each tote.']
 ]),'light'));
const form=(pilot)=>`<section class="pad light" id="apply"><div class="wrap split top"><div>${kicker(pilot?'Pilot enquiry':'Get in touch')}<h2>${pilot?'Tell us about your site':'Contact the team'}<span>.</span></h2><p>This prepares an email for you to review and send. You can also write directly to <a href="mailto:ayodeji@droppey.com">ayodeji@droppey.com</a>.</p></div>
<form data-enquiry="${pilot?'Pilot enquiry':'Website enquiry'}" method="dialog">
<label>Your name<input required autocomplete="name" name="Name" maxlength="80"></label><label>Work email<input type="email" required name="Email" autocomplete="email" maxlength="120"></label>
<label>Company<input required autocomplete="organization" name="Company" maxlength="100"></label>
<label>${pilot?'Site type':'Topic'}<select name="${pilot?'Site':'Topic'}">${(pilot?['Warehouse','Manufacturing','Retail','Distribution','Other']:['Droppey Mind','Pilot','Partnership','Investor enquiry','Press','Other']).map(o=>'<option>'+o+'</option>').join('')}</select></label>
${pilot?'<label class="wide">Robots on site<select name="Fleet"><option>No robots yet</option><option>One brand</option><option>Several brands</option><option>Unsure</option></select></label>':''}
<label class="wide">${pilot?'What moves, where and how often?':'Message'}<textarea rows="4" name="Message" maxlength="750" required></textarea></label>
<div class="wide"><button class="btn red">Prepare email ${arrow}</button><p class="note">No data is submitted here. <a href="/privacy/">Privacy policy</a></p></div>
<div class="wide draft" hidden><label>Review your message<textarea readonly rows="7"></textarea></label><div class="actions"><a class="btn dark">Open email app ${out}</a><button type="button" data-copy>Copy text</button></div><p role="status" class="note"></p></div></form></div></section>`;
page('pilot','Pilot programme','Propose one recurring internal transport workflow for a paid Droppey pilot in Poland.',
 intro('Pilot programme / Poland','Start with one route','We’re looking for first pilot sites. Pick a repetitive transfer and agree how to measure it with the people who do it today.',cta('Discuss your site','#apply'),'warehouse')+
 section(rows([['Discovery','Choose one workflow and its owner. Map current travel time, volume and exceptions.'],['Digital Shadow','Compare a typical shift with a simulated alternative and identify what still needs testing.'],['Physical trial','Agree the site review, operator responsibilities and stop conditions before a supervised trial.'],['Paid pilot','Set the fee, duration and success criteria in writing. At the end, compare the results with the baseline and decide whether to expand.']]))+form(true),{plain:true});
page('contact','Contact Droppey','Reach the Droppey team for product, pilot, press and partnership enquiries.',intro('Company','Let’s talk','For general enquiries, email <a href="mailto:info@droppey.com">info@droppey.com</a>. For pilot, investment or partnership questions, use the form below.')+form(false),{plain:true});
const guides=[
 ['Site checklist','Collect the inputs for a pilot discussion.','/docs/pilot/'],
 ['Integration guide','Map warehouse and fleet events to a handoff.','/docs/integration/'],
 ['Job record','Inspect a worked example with a delayed crossing.','/docs/job-record/'],
 ['Operating principles','Review who makes each decision on a shared floor.','/doctrine/']
];
page('docs','Documentation','Public planning guides for a Droppey pilot, including integration requirements and an example job record.',
 intro('Resources','Documentation','Start here to prepare a site assessment, map an integration or review a sample transfer.')+section(directory(guides),'light')+
 section(kicker('Developers')+'<h2>Planning an integration?</h2><p>The API and SDKs are in development. Send us the name of your warehouse or fleet system and which events it can provide. Please leave out credentials and customer records.</p>'+cta('Contact engineering','mailto:developers@droppey.com','text')));
const doc=(slug,title,summary,content)=>page('docs/'+slug,title,summary,intro('Documentation',title,summary,cta('All guides','/docs/','white'))+section(content,'light'));
put('assets/pilot-checklist.csv','Area,Question,Your notes\n'+[
 ['Route','What are the origin and destination?'],['Volume','How many trips per shift including peaks?'],['Load','What are the typical and maximum dimensions and weights?'],['Time','What are the median and slowest trip times including waiting?'],['Traffic','Which crossings doors and narrow points need review?'],['Systems','Which event starts the job and which confirms receipt?'],['Ownership','Who handles exceptions and can pause a trial?'],['Success','What result justifies expanding the pilot?']
].map(r=>r.join(',')+',').join('\n')+'\n');
doc('pilot','Site checklist','Bring a shift lead and someone who walks the route. Record a typical shift and a busy one separately.',rows([
 ['Describe the load','List container types, maximum weight and dimensions, pickup height and whether someone must secure the load.'],
 ['Walk the route','Mark doors, blind corners, crossings and staging points on a simple plan. Include the empty trip back.'],
 ['Measure the work','Record request, pickup, arrival and receipt times for each trip. Note rework and interrupted transfers.'],
 ['Agree on the test','Choose a metric, a minimum improvement and a reason to stop. Name the person responsible for resolving an exception.']
 ])+'<a class="btn dark" href="/assets/pilot-checklist.csv" download>Download checklist · CSV '+arrow+'</a>');
const record={example:true,job:'TRANSFER-018',load:'TOTE-42',origin:'Pick A',destination:'Pack 03',events:[['09:12:00','Batch ready'],['09:12:14','Held at shared crossing'],['09:12:38','Route cleared'],['09:13:46','Arrived at Pack 03'],['09:13:57','Receipt confirmed by scan']]};
put('assets/job-record.json',JSON.stringify(record,null,2));
doc('job-record','Job record','This fictional example shows the difference between arrival and confirmed receipt. It is an illustration of the data a pilot could capture.',kicker('Transfer 018 / Tote 42')+rows(record.events.map(([time,event])=>[time,event]))+'<p>Elapsed time was 117 seconds. The robot waited 24 seconds at the crossing. The last 11 seconds passed between arrival and the packing scan.</p><a class="btn dark" href="/assets/job-record.json" download>Download example · JSON '+arrow+'</a>');
doc('integration','Integration guide','Use this planning guide to agree system responsibilities. The public API specification is still in development.',rows([
 ['Warehouse system','Identify the source of the ready event. Carry a unique job ID, load ID, pickup, destination and creation time. Agree how to handle duplicate requests.'],
 ['Fleet manager','List supported job states and how holds, cancellations and lost connections are reported. Confirm which system can release or retry a task.'],
 ['Receiving station','Agree what counts as handoff evidence. If a scan is required, arrival alone leaves the transfer open. Define the escalation owner for missing receipts.'],
 ['Test environment','Start with synthetic loads. Walk through a duplicate request, an occupied station and a delayed confirmation. Compare the final record with the expected sequence.']
 ])+cta('Inspect a sample job','/docs/job-record/','text'));
page('doctrine','Operating principles','Read Droppey’s design principles for robots sharing indoor workspaces with people.',intro('Platform','People have priority','These principles guide product development and pilot planning. Each site and robot requires its own assessment.',watch,'layout')+section(rows([
 ['Yield to people','A person crossing an aisle takes priority over an automated job. The schedule can wait.'],
 ['Make uncertainty visible','When a required signal is missing, hold the request and tell the operator which condition needs review.'],
 ['Keep a human in charge','Agree who may pause a trial, who reviews an exception and what needs to be true before work resumes.'],
 ['Check the handoff','Confirm the load, destination and receipt. Preserve exceptions alongside completed jobs so a shift lead can review both.']
 ]),'light'),{demo:true});
page('about','About Droppey','Meet the people building Droppey Mind and the first warehouse pilot programme in Poland.',intro('Company / Poland','About Droppey','From a hotel supply request to a factory parts run, someone has to decide who can do the work and how to confirm it happened. We’re building Droppey Mind to connect those decisions. Our first test is warehouse transport.',cta('Contact us','/contact/'),'warehouse')+
 section(kicker('Founders')+'<h2>Building in Poland.</h2>'+rows([['Ayodeji Olatunbosun','Co-founder &amp; CEO'],['Huseynbala Qurbanli','Co-founder &amp; CTO']]),'light')+
 section(kicker('Questions')+faqs));
page('careers','Careers','Introduce yourself to the Droppey team working on robotics and software in Poland.',intro('Company / Careers','Work with us','We welcome introductions from people who build robots, design operator tools or run warehouse operations.',cta('Introduce yourself','mailto:info@droppey.com?subject=Working%20at%20Droppey'))+
 section(kicker('Open introductions')+'<h2>Show us one project.</h2><p>Tell us what went wrong, what you changed and how you measured the result. Include a link to your work and the kind of role you’re interested in. This is an open introduction, not a posted vacancy.</p>','light'),{plain:true});
page('investors','Investors','Discuss Droppey’s warehouse software, robotics programme and pilot strategy with the founders.',intro('Company / Investors','Investors','Droppey is developing software to coordinate physical work across people, robots and business systems. Our first market is indoor logistics in Poland.',cta('Request a briefing','mailto:ayodeji@droppey.com?subject=Investor%20briefing'),'warehouse')+
 section(rows([['Product','Mind connects the request for a transfer to the evidence that it arrived. A site can start with one workflow.'],['Business model','The proposed model combines a site software subscription with optional managed robots.'],['Current stage','We are developing the platform and recruiting first pilot sites. The next milestone is a measured trial of a recurring transfer.']]),'light'),{plain:true});
page('press-kit','Press kit','Download the Droppey mark, concept artwork and a short company description.',intro('Company / Media','Press kit','Droppey is a robotics company in formation in Poland. Its platform, Droppey Mind, coordinates physical work across people, robots and software. Warehouse transport is its first pilot focus.',cta('Press enquiries','mailto:info@droppey.com?subject=Press%20enquiry'))+
 section('<div class="split"><div><img width="112" height="80" src="/assets/img/droppey.svg" alt="Droppey mark"><h2>Brand assets</h2><p>Droppey red #E8000D · Ink #0A0A0A</p><p>Please credit Droppey and label the artwork as a concept visual.</p></div><div class="downloads"><a download href="/assets/img/droppey.svg">Brand mark · SVG '+out+'</a><a download href="/assets/img/runner.webp">Runner concept · WebP '+out+'</a><a download href="/assets/img/og.jpg">Press image · JPG '+out+'</a></div></div>','light'),{plain:true});
page('status','System status','Find out which Droppey products and trials are available.',intro('Resources','System status','Droppey is in development. There is no public live fleet or customer telemetry feed on this site.',cta('Contact the team','/contact/'))+section(rows([['Droppey Mind','Pilot enquiries are open for sites in Poland.'],['Digital Shadow','An interactive example is available on this website. '+cta('Explore the example','/digital-shadow/','text')],['Integrations','Public API access is in development. '+cta('Read the planning guide','/docs/integration/','text')]]),'light'),{plain:true});
const notes=[
 ['why-a-robot-waits','Why a robot waits','A shared crossing can change the best time to release a job.',[
 'At 09:12 a picker finishes a batch. The packing station is free, the robot is ready and the shortest route takes it straight across a forklift lane. There’s just one problem. A pallet is already on its way through.',
 'A queue that only shows “delayed” leaves the shift lead guessing. Has the robot failed? Did the scanner miss a tote? Should someone walk over?',
 'In our example, the job record names the crossing and the hold. When the lane clears, the reason and the wait time stay attached to the job. At the end of a shift, the team can tell a one-off delay from a recurring traffic conflict.',
 'If the same crossing holds up every batch, a different pickup point may be worth testing before adding another robot.']],
 ['arrival-is-not-receipt','The last eleven seconds','What a second timestamp tells the packing team.',[
 'In our sample transfer, the robot reaches Pack 03 at 09:13:46. The packing team scans the tote at 09:13:57. Which time belongs in the completion report?',
 'For a travel-time study, use the first. For an order waiting to be packed, use the second. Both are useful, and neither can stand in for the other.',
 'Keeping the gap visible gives the team a better question to ask on the next shift. Was the station busy, was the label hard to reach, or was the tote left in the wrong place?',
 'A pilot can test this cheaply. Record arrival and receipt separately for a shift before deciding what the robot should report.']],
 ['preview-on-the-smell-of-the-city','On the smell of the city at 18:00','Ola imagines an evening delivery run in Poland.',[
 'The city eats at six.',
 'I do not eat. But I will roll through the memory of every kitchen door — the vent behind a pierogarnia, the fish counter closing its ice down for the day, the smoke from a chimney that only rises in the cold months.',
 'If you were to plot a Polish city’s dinner as a map of smells, it would look almost exactly like my planned delivery routes.',
 '— Ola, Unit D-07. A fictional letter from our early delivery concept.']]
];
page('field-notes','Field notes','Short essays on robot behaviour, warehouse operations and the early Droppey delivery concept.',intro('Resources / Journal','Field notes','Design decisions, working examples and stories from the early days of Droppey.')+section(directory(notes.map(([slug,name,desc])=>[name,desc,'/field-notes/'+slug+'/'])),'light'));
for(const [slug,name,desc,paras] of notes)page('field-notes/'+slug,name,desc,intro('Field notes / '+(slug.startsWith('preview')?'Fiction':'Design study'),name,desc)+section('<article class="prose">'+paras.map(p=>'<p>'+p+'</p>').join('')+cta('All field notes','/field-notes/','text')+'</article>','light'),{plain:true});
const fields=[['trips','Transfers per day',100,0,100000],['days','Operating days per month',22,1,31],['minutes','Staff minutes per trip',6,0,1440],['saved','Time released (%)',50,0,100],['rate','Labour cost per hour (PLN)',48,0,10000],['fee','Total monthly cost (PLN)',4000,0.01,10000000]];
page('roi-calculator','ROI calculator','Estimate staff hours released, monthly value and return on a proposed warehouse workflow in PLN.',
 intro('Resources / Calculator','Estimate your return','Enter your own assumptions for one route. The starting values are illustrative and do not represent Droppey pricing.')+
 section(`<div class="split top"><form id="roi">${fields.map(([id,text,value,min,max])=>`<label>${text}<input type="number" name="${id}" value="${value}" min="${min}" max="${max}" step="${['days','trips'].includes(id)?1:'any'}" required></label>`).join('')}<button type="reset">Reset example</button></form>
 <div class="results" aria-live="polite">${kicker('Monthly estimate')}<h2 id="net"></h2><p>Net value after monthly cost</p><div>Staff time released <b id="hours"></b></div><div>Value of time <b id="gross"></b></div><div>Estimated ROI <b id="return"></b></div><p class="note" id="warning"></p></div></div>
 <div class="prose"><h2>How it works</h2><p>Monthly trips × minutes per trip × share of time released ÷ 60 gives staff hours released. Multiply by hourly cost, subtract monthly cost, then divide the difference by monthly cost for ROI.</p><p>Time released is capacity your team can use elsewhere. Cash savings depend on how you use it. Include hardware, software, service and allocated setup costs in the monthly figure.</p></div>`,'light'));
for(const [slug,name] of [['terms','Terms of use'],['privacy','Privacy policy']])page(slug,name,name+' for droppey.com.',intro('Legal',name,'Last updated 11 December 2026')+section('<article class="prose">'+legal[slug]+'</article>','light'),{plain:true});
page('legal/cookies','Cookies','How droppey.com handles cookies and analytics.',intro('Legal','Cookies','This website uses no analytics, advertising pixels or tracking cookies.')+section('<article class="prose"><p>Calculator inputs and email drafts stay on the page. If you choose to open an email app, your draft passes to that app. External websites linked here have their own policies.</p>'+cta('Privacy policy','/privacy/','text')+'</article>','light'),{plain:true});
page('404','Page not found','This page is unavailable.',intro('Error 404','This route ends here','Try the homepage or browse our documentation.',cta('Back home','/')+cta('Documentation','/docs/','white')));
const aliases={
 'autonomous-workers':'fleet',robot:'fleet','pilot-programme':'pilot',join:'pilot','early-access':'pilot',press:'press-kit',safety:'doctrine',
 'legal/privacy':'privacy','legal/terms':'terms','polityka-prywatnosci':'privacy',warunki:'terms',blog:'field-notes',dashboard:'status',track:'status',live:'status',wroclaw:'about',society:'about','led-dictionary':'docs'
};
for(const slug of ['autonomous-workforce-os','bundled-monthly-is-the-model','corridor-is-the-new-sidewalk','invisible-cost-hotel-corridor','one-brain-five-bodies','what-is-autonomous-workforce-os','why-wroclaw','wroclaw-doctrine'])aliases['blog/'+slug]='field-notes';
for(const [slug,target] of Object.entries(aliases)){
 if(!urls.includes('/'+target+'/')) throw Error(target);
 put(slug+'/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Droppey</title><link rel="stylesheet" href="/assets/css/site.css?v=6"><link rel="canonical" href="${origin}/${target}/"><meta http-equiv="refresh" content="0;url=/${target}/"></head><body><a href="/${target}/">Continue to Droppey</a></body></html>`);
}
put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>\n');
put('robots.txt','User-agent: *\nAllow: /\nDisallow: /_src/\nSitemap: '+origin+'/sitemap.xml\n');
put('llms.txt','# Droppey\n\n> Software for physical operations in development in Poland. Visuals are concepts.\n\n'+Object.values(nav).flat().map(([name,path])=>'- ['+name+']('+origin+'/'+path+'/)').join('\n')+'\n');
console.log(urls.length+' pages, '+Object.keys(aliases).length+' aliases, plus 404');

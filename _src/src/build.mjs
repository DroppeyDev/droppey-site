import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import { content } from './copy.mjs';
import { simulation } from '../sim/sim.mjs';
import { sub } from '../sub/sub.mjs';
import { redirects } from './redirects.mjs';
import {mindCore, inspector} from './enhance.mjs';
import {strip,regulations} from '../standards/standards.mjs';
import {fleet,payload,fleetMenu} from './fleet.mjs';
import {library} from '../library/library.mjs';

const src = path.dirname(fileURLToPath(import.meta.url));
const dest = path.resolve(process.argv[2] || path.join(src,'../../outputs/Droppey'));
const asset = path.join(dest,'assets');
const write = (file,data) => {const target = path.join(dest,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data)};
const record = JSON.parse(fs.readFileSync(path.join(asset,'job-record.json')));
for(const ext of ['css','js']) for(const name of ['site','sub','sim']){
 const f=name+'.'+ext;fs.copyFileSync(path.join(src,name==='site'?'':('../'+name),f),path.join(asset,f));
}
for(const ext of ['css','js'])fs.appendFileSync(path.join(asset,'site.'+ext),'\n'+fs.readFileSync(path.join(src,'enhance.'+ext),'utf8'));
fs.appendFileSync(path.join(asset,'site.css'),'\n'+fs.readFileSync(path.join(src,'details.css'),'utf8'));
for(const file of ['library.css','job-record-pl.json'])fs.copyFileSync(path.join(src,'../library',file),path.join(asset,file));
for(const ext of ['css','js'])fs.appendFileSync(path.join(asset,'site.'+ext),'\n'+fs.readFileSync(path.join(src,'fleet.'+ext),'utf8'));
const film = path.join(src,'../film/film.js');
if(fs.existsSync(film))fs.copyFileSync(film,path.join(asset,'film.js'));
const paths=['','droppey-mind','pilot','about','contact','privacy','terms','404'];
const baseURL='https://droppey.com/';
const canonical=(page,pl)=>baseURL+(pl?'pl/':'')+(page?page+'/':'');
const icon=(d,cls='')=>`<svg class="${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${d}"/></svg>`;
const diagonal=icon('M5 19 19 5M5 5h14v14','ne');
const next=icon('M3 12h18m-8-8 8 8-8 8','arr');
const prev=icon('M21 12H3m8-8-8 8 8 8','arr');
const down=icon('M12 2v19M5 14l7 7 7-7','south');
const tri='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4.6 2.2a.8.8 0 0 0-1.2.7v10.2a.8.8 0 0 0 1.2.7l8.4-5.1a.8.8 0 0 0 0-1.4Z"/></svg>';
const eyebrow=t=>`<div class="kicker">${t}</div>`;
const link=(url,txt,cls='textlink',arrow=diagonal)=>`<a class="${cls}" href="${url}"><span>${txt}</span>${arrow}</a>`;
const slides=['floor','crossing','receipt'];
const img=(a,name,alt,eager=false)=>`<picture><source media="(max-width: 760px)" srcset="${a}visuals/${name}-sm.webp${name==='studio'?'?v=3':''}"><img decoding="async" width="1672" height="941" src="${a}visuals/${name}.webp${name==='studio'?'?v=3':''}" alt="${alt}" ${eager?'fetchpriority="high"':'loading="lazy"'}></picture>`;
const lightboxButton=(c,short=false)=>`<button class="film-btn js-only" data-film><span class="roundplay">${tri}</span><span>${short?c.filmShort:c.film}</span></button>`;
function header({c,pl,page,top,base,a}){
 const alt = top+(pl?'':'pl/')+(page && page!=='404'?page+'/':'')+'index.html';
 const links=c.nav.slice(0,4).map((text,i)=>[text,base+paths[i+1]+'/index.html',paths[i+1]===page]);
 links.splice(1,0,[pl?'AI i bezpieczeństwo':'AI & safety',page==='droppey-mind'||page===''?'#mind':base+'index.html#mind']);
 links.splice(1,0,[pl?'Floty':'Fleets',page==='droppey-mind'||page===''?'#fleet':base+'index.html#fleet']);
 const navLinks=links.map(([text,url,active],i)=>i===1?fleetMenu({pl,a,url,text}):`<a href="${url}" ${active?'aria-current="page"':''}><span><span>${text}</span><span aria-hidden="true">${text}</span></span></a>`).join('');
 return `<a class="skip" href="#main">${c.skip}</a><header class="mast" id="mast"><div class="bar shell">
 <a href="${base}index.html" class="brand" aria-label="${c.mark}"><img width="171" height="14" alt="Droppey" src="${a}wordmark.svg"></a>
 <nav id="nav" aria-label="${c.navtitle}">${navLinks}</nav>
 <div class="actions"><a class="lang" href="${alt}" hreflang="${pl?'en':'pl'}" aria-label="${pl?'English':'Polski'}">${icon('M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20Z')}${pl?'EN':'PL'}</a>
 ${link(base+'pilot/index.html#enquire',c.book,'btn nav-cta')}
 <button class="menu" aria-label="${c.menu}" aria-expanded="false" aria-controls="nav"><i></i><i></i></button></div></div></header>`;
}
function hero({c,base,a,pl}){
 return `<section class="hero" aria-label="Droppey Mind" aria-roledescription="${c.concept}">
 <div class="hero-art">${slides.map((s,i)=>`<div class="plate plate-${i} ${i===0?'active':''}" aria-hidden="${i>0}">${img(a,s,c.chapters[i][5],!i)}</div>`).join('')}<div class="lighting"></div></div>
 <div class="hero-shade"></div>
 <div class="hero-deck shell"><div class="deck-in">
 <div class="scene-text" aria-live="polite">${c.chapters.map(([label,x,y,p],i)=>`<div class="hero-title" ${i?'hidden':''}>${eyebrow(label)}<${i?'h2':'h1'}><span>${x}</span> <span>${y}</span></${i?'h2':'h1'}><p>${p}</p></div>`).join('')}</div>
 <div class="duo">${link('#fleet',pl?'Zobacz floty':'See mixed fleets','btn primary',down)}<button class="film-btn js-only" data-watch-mind><span class="roundplay">${tri}</span><span>${pl?'Zobacz Mind':'Watch Mind'}</span></button><noscript><a href="#see-it">${c.try}</a></noscript></div>
 </div></div>
 <button class="spot js-only" data-watch-mind aria-hidden="true" tabindex="-1" aria-label="${c.filmShort}"><span>${tri}<b>12s</b></span></button>
 <div class="rail shell"><a class="scrolldown" href="#fleet">${down}<span>${c.explore}</span></a>
 <div class="frames"><span class="frame-id"><span>${c.concept}</span><b>${c.chapters[0][4]}</b></span><div class="frame-controls js-only"><button aria-label="${c.previous}" data-jump="-1">${prev}</button><button aria-label="${c.next}" data-jump="1">${next}</button></div></div></div>
 <div class="hero-index js-only">${c.chapters.map(([title],i)=>`<button data-index="${i}" aria-label="${title}" aria-pressed="${i===0}"><i></i></button>`).join('')}</div>
 </section>`
}
function inside({c,a}){
 return `<section class="inner-hero"><div class="inner-back">${img(a,'crossing',c.chapters[1][5],true)}</div><div class="shell">
 ${eyebrow('Droppey Mind')}<h1>${c.mindHero[0]}</h1><p>${c.mindHero[1]}</p>${link('#see-it',c.try,'btn primary',down)}<small class="mono">${c.concept}</small></div></section>`
}
function story({c,a}){
 const desc=[c.chapters[1][5],c.altcargo,c.chapters[2][5]];
 return `<section id="floor" class="floor section shell"><div class="split reveal"><div>${eyebrow(c.challenge[0])}<h2>${c.challenge[1]}</h2></div><p>${c.challenge[2]}</p></div>
 <div class="sequence"><div class="stage">
 <div class="screen">
 ${['crossing','cargo','receipt'].map((name,i)=>`<div class="shot ${i===0?'selected':''}" aria-hidden="${i>0}">
 ${img(a,name,desc[i])}
 <div class="annotations">${i===0?`<svg class="routing" aria-hidden="true" viewBox="0 0 1672 941" fill="none">
 <path class="track" d="M704 658 950 484 1224 413" opacity="0"/>
 <path stroke="white" opacity=".8" stroke-dasharray="9 10" stroke-width="3" d="M713 652 938 492 834 413"/>
 <path stroke="#ff3635" stroke-width="6" stroke-linecap="round" d="M1161 459 934 615" /><path stroke="white" stroke-width="2.5" stroke-dasharray="10 110" d="M1161 459 934 615" class="beam"/>
 <path d="M827 540 959 450 1098 541 963 635Z" fill="#ed1712" fill-opacity=".26" stroke="#ff5c51" stroke-width="2"/>
 <circle r="8" cx="713" cy="652" fill="white"/><circle r="8" cx="1161" cy="459" fill="white"/></svg>
 <span class="pin robot-pin">${c.overlays[0][1]}</span><span class="pin forklift-pin">${c.overlays[0][2]}</span>`:
 `<div class="readout"><i></i><div><strong>${c.overlays[i][0]}</strong><span>${c.overlays[i][1]}</span></div></div>`}</div>
 </div>`).join('')}
 <span class="concept mono">${c.concept}</span>
 <button class="vision js-only" title="${c.seeNote}" aria-pressed="true">${c.see}<i></i></button>
 </div><div class="act-nav">${c.acts.map(([name,detail],i)=>`<button class="act" data-scene="${i}" aria-pressed="${i===0}"><span><small>0${i+1}</small>${name}</span><span>${detail}</span></button>`).join('')}</div></div></div></section>`
}
function security({c,base,a,pl}){
 return `<section class="secure section" id="security"><div class="shell secure-grid"><div class="secure-copy reveal">${eyebrow(c.security[0])}<h2>${c.security[1]}</h2>
 <p>${c.security[2]}</p><p>${c.security[3]}</p>${link(base+'droppey-mind/index.html#rules',c.security[4])}</div>
 <div class="receipt reveal"><div class="ticket-head mono"><span>${c.audit}</span><span>${c.sim}</span></div>
 <div class="ticket-id"><strong>Transfer 018</strong><span class="barcode"></span></div>
 <div class="ticket-flow mono">Tote 42 &nbsp; / &nbsp; Pick A ${next} Pack 03</div>
 <ol>${record.events.map(([time],i)=>`<li style="--row:${i}"><time>${time}</time><i></i><span>${c.events[i]}</span></li>`).join('')}</ol>
 <a class="download" href="${a}job-record${pl?'-pl':''}.json" download="transfer-018.json">${c.download}${icon('M4 16v5h16v-5M12 2v13m-5-5 5 5 5-5')}</a>
 </div></div></section>`
}
function replay({c,pl}){
 return `<section class="section shell shadow" id="see-it"><div class="split reveal"><div>${eyebrow(c.shadow[0])}<h2>${c.shadow[1]}</h2></div><p>${c.shadow[2]}</p></div>${simulation(pl)}</section>`
}
function hardware({c,a,pl}){
 return `<section class="hardware shell" id="droplets"><div class="machine reveal">${inspector(c,pl,img(a,'cargo',c.altcargo))}<div class="hw-text">${eyebrow(c.hw[0])}<h2>${c.hw[1]}</h2><p>${c.hw[2]}</p>${payload(pl)}${lightboxButton(c)}</div></div></section>`
}
function rules({c},faq=false){
 return `<section class="shell section rules" id="${faq?'faq':'rules'}"><div class="split reveal"><div>${eyebrow(faq?'FAQ':'Droppey Mind')}<h2>${faq?c.faqTitle:c.principles}</h2>${faq?'':`<p>${c.human}</p>`}</div>
 <div class="answers">${(faq?c.questions:c.rules).map(([q,r],i)=>`<details ${!i&&!faq?'open':''}><summary>${faq?'':`<small>0${i+1}</small>`}${q}<i></i></summary><p>${r}</p></details>`).join('')}</div></div></section>`
}
function pilot({c,base,pl,a}){return `<section class="section closeout">${img(a,'picker',pl?'Droplet Cargo podąża za pracownikiem kompletującym zamówienie.':'Droplet Cargo follows a picker down a narrow warehouse aisle.')}<small class="concept mono">${c.concept}</small><div class="shell reveal">${eyebrow(c.final[0])}<h2>${c.final[1]}</h2><p>${c.final[2]}</p>${link(base+'pilot/index.html',c.final[3],'btn light')}</div></section>`}
function filmPlayer({c,a}){
 return `<dialog class="film" aria-label="${c.film}" data-src="${a}film.js?v=3"><div class="film-box">
 <div class="viewer"></div><div class="film-top"><span class="mono">Droplet Cargo &nbsp;/&nbsp; ${c.concept}</span><button aria-label="${c.close}" class="exit">${icon('M4 4 20 20M20 4 4 20')}</button></div>
 <div class="transport"><button class="toggle" aria-label="${c.pause}" data-play="${c.play}" data-pause="${c.pause}" data-replay="${c.replay}">${tri}${icon('M8 5v14m8-14v14')}</button><input type="range" min="0" max="10" step=".01" value="0" aria-label="${c.seek}"><span class="mono">${c.spin}</span></div>
 </div></dialog>`
}
function footer({c,base,a,pl}){
 const columns=[
 [['droppey-mind','Droppey Mind'],['droppey-mind/#see-it',pl?'Cyfrowy cień':'Digital Shadow'],['droppey-mind/#droplets','Droplet Cargo'],['droppey-mind/#rules',pl?'Zasady':'Principles']],
 [['industries',pl?'Branże':'Industries'],['solutions',pl?'Procesy':'Workflows'],['docs',pl?'Dokumentacja':'Documentation'],['pilot',c.nav[1]]],
 [['about',c.nav[2]],['careers',pl?'Kariera':'Careers'],['press-kit',pl?'Dla mediów':'Press kit'],['contact',c.nav[3]]]
 ];
 return `<footer class="foot shell"><div class="foot-row"><div><a href="${base}index.html" aria-label="${c.mark}"><img src="${a}wordmark.svg" width="180" height="15" alt="Droppey"></a><a href="mailto:ayodeji@droppey.com">ayodeji@droppey.com</a></div>
 ${columns.map(col=>`<div class="foot-links">${col.map(([key,n])=>`<a href="${base+(key.includes('#')?key.replace('/#','/index.html#'):key+'/index.html')}">${n}</a>`).join('')}</div>`).join('')}<div class="social">${link('https://www.linkedin.com/company/droppey/','LinkedIn')}${link('https://x.com/droppeyhq','X')}</div><a href="#top" class="back-top" aria-label="${c.top}">${down}</a></div>
 <div class="fine"><span>© 2026 Droppey</span><a href="${base}status/index.html">Status</a><a href="${base}investors/index.html">${pl?'Inwestorzy':'Investors'}</a><a href="${base}privacy/index.html">${c.nav[4]}</a><a href="${base}legal/cookies/index.html">Cookies</a><a href="${base}terms/index.html">${c.nav[5]}</a></div><div class="giant" aria-hidden="true"><img src="${a}wordmark.svg" loading="lazy" alt="" width="8608" height="680"></div></footer>`
}
function make(page,pl,entry){
 const prefix=pl?'pl/':'', lang=pl?'pl':'en', c=content[lang], idx=paths.indexOf(page), missing=idx===7;
 const dir=prefix+(!page||missing?'':page+'/');
 const top=missing?'/':('../'.repeat(dir.split('/').length-1)||'./');
 const a=top+'assets/',base=top+prefix;
 const ctx={page,c,pl,top,a,base};
 const title=page?(entry?.title||c.titles[idx])+' | Droppey':'Droppey — '+c.titles[idx];
 const desc=(entry?.description||c.metas[idx]).replaceAll('"','&quot;');
 const canonicalURL=canonical(page,pl);
 const schema={'@context':'https://schema.org','@graph':[
 {'@type':'WebSite',url:baseURL,name:'Droppey',inLanguage:['en','pl']},
 ...(!missing?[{'@type':'WebPage',url:canonicalURL,name:title,description:desc,inLanguage:lang}]:[]),
 {'@type':'Organization',name:'Droppey',url:baseURL,logo:baseURL+'assets/icon-512.png',sameAs:['https://www.linkedin.com/company/droppey/','https://x.com/droppeyhq']},
 ...(idx<=1?[{'@type':'Product',name:'Droppey Mind',description:c.metas[0],brand:{'@type':'Brand',name:'Droppey'}}]:[]),
 ...(idx===1?[{'@type':'FAQPage',mainEntity:c.questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}]:[])]};
 let body=entry?entry.body:idx===0?hero(ctx)+strip(ctx)+fleet(ctx)+story(ctx)+mindCore(ctx)+security(ctx)+regulations(ctx)+replay(ctx)+hardware(ctx)+pilot(ctx):
 idx===1?inside(ctx)+strip(ctx)+fleet(ctx)+mindCore(ctx)+replay(ctx)+rules(ctx)+security(ctx)+regulations(ctx)+hardware(ctx)+rules(ctx,true)+pilot(ctx):
 missing?`<section class="missing shell">${eyebrow('404')}<h1>${c.error}</h1>${link(base+'index.html',c.home,'btn primary')}</section>`:sub(page,pl,base).replace('__WAREHOUSE__',a+'visuals/crossing.webp');
 const part=entry?'library':idx<=1?'sim':'sub';
 write(dir+(missing?'404.html':'index.html'),`<!doctype html>
<html lang="${lang}" id="top">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; object-src 'none'; connect-src 'self' https://droppey-enquiries.vercel.app; img-src 'self' data:; frame-src 'none'; form-action 'none'">
<title>${title}</title><meta name="description" content="${desc}">
${!missing&&page!=='delivery'?'<meta name="robots" content="index,follow,max-image-preview:large">':''}
${page==='delivery'?'<meta name="robots" content="noindex">':''}
<meta name="theme-color" content="#0a0a0a">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${canonicalURL}"><link rel="alternate" hreflang="en" href="${canonical(page,false)}"><link rel="alternate" hreflang="pl" href="${canonical(page,true)}"><link rel="alternate" hreflang="x-default" href="${canonical(page,false)}">`}
<meta property="og:locale" content="${pl?'pl_PL':'en_GB'}"><meta property="og:site_name" content="Droppey"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${missing?baseURL:canonicalURL}"><meta property="og:image" content="https://droppey.com/assets/cover.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${a}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${a}icon-180.png"><link rel="manifest" href="${top}site.webmanifest">
<link rel="preload" href="${a}fonts/syne-latin.woff2" as="font" type="font/woff2" crossorigin>
${pl?`<link rel="preload" href="${a}fonts/syne-latin-ext.woff2" as="font" type="font/woff2" crossorigin>`:''}<link rel="stylesheet" href="${a}fonts/fonts.css"><link rel="stylesheet" href="${a}site.css?v=5"><link rel="stylesheet" href="${a}${part}.css?v=4">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script defer src="${a}site.js?v=5"></script>${entry?'':`<script defer src="${a}${part}.js?v=4"></script>`}
</head><body data-page="${page||'home'}">${header(ctx)}<main id="main">${body}</main>${footer(ctx)}${!entry&&idx<=1?filmPlayer(ctx):''}</body></html>`);
}
for (const pl of [false,true])for(const page of paths)make(page,pl);
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+baseURL+'sitemap.xml\n');
write('CNAME','droppey.com\n');write('.nojekyll','');
write('site.webmanifest',JSON.stringify({name:'Droppey',short_name:'Droppey',start_url:'./',theme_color:'#0a0a0a',background_color:'#0a0a0a',display:'standalone',icons:[192,512].map(size=>({src:'assets/icon-'+size+'.png',sizes:size+'x'+size,type:'image/png'}))}));
redirects(dest);
for(const entry of library)make(entry.page,entry.pl,entry);
write('pl/404/index.html',fs.readFileSync(path.join(dest,'pl/404.html')));
const listed=[...paths.slice(0,-1),...library.filter(e=>!e.pl&&e.page!=='delivery').map(e=>e.page)];
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[false,true].flatMap(pl=>listed.map(page=>'<url><loc>'+canonical(page,pl)+'</loc></url>')).join('\n')+'\n</urlset>\n');


#!/usr/bin/env python3
"""Builds the static Droppey site into /home/claude/site (GitHub Pages ready)."""
import json, os, datetime, html

OUT = "/home/claude/site"
BASE = "https://droppey.com"
TODAY = datetime.date.today().isoformat()
EMAIL = "ayodeji@droppey.com"
INFO = "info@droppey.com"
SAME_AS = ["https://www.linkedin.com/company/droppeyhq", "https://x.com/droppeyhq", "https://www.instagram.com/droppeyhq"]

W, CAP = open("/home/claude/render/wordmark_path.txt").read().split("\n", 1)[0].split()
WPATH = open("/home/claude/render/wordmark_path.txt").read().split("\n", 1)[1]

def mark(cls="mark", title=None):
    t = f"<title>{title}</title>" if title else ""
    aria = 'role="img" aria-label="Droppey"' if title else 'aria-hidden="true"'
    return (f'<svg class="{cls}" viewBox="0 0 56 40" {aria}>{t}<rect width="56" height="40" rx="12" fill="#E60008"/>'
            '<path d="M14 16Q20 24 26 16M30 16Q36 24 42 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>')

def word(cls="word", fill="#0A0A0A"):
    return f'<svg class="{cls}" viewBox="0 -{CAP} {W} {CAP}" aria-hidden="true"><path fill="{fill}" d="{WPATH}"/></svg>'

ARROW = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CHEV = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M7 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def btn(href, text, kind="dark", small=False):
    s = " btn-sm" if small else ""
    if kind == "ghost":
        return f'<a class="btn btn-ghost{s}" href="{href}">{text}</a>'
    return f'<a class="btn btn-{kind}{s}" href="{href}">{text}<span class="dot">{ARROW}</span></a>'

ICON = {
    "brands": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="3.5"/><path d="M3 17.5h7M6.5 14v7"/><path d="M14.5 14.5l6 6M20.5 14.5l-6 6"/></svg>',
    "aisle": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 3v18M20 3v18"/><path d="M12 4v3M12 10.5v3M12 17v3"/></svg>',
    "why": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg>',
    "law": '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    "mail": '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
    "up": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
}

# ------------------------------------------------------------------ shell
def head(title, desc, path, lang="en", alt=None, ld=None, preload=None, robots="index,follow", og_img="/assets/img/og.jpg"):
    url = BASE + path
    alts = ""
    if alt:
        alts = "".join(f'<link rel="alternate" hreflang="{k}" href="{BASE + v}">' for k, v in alt.items())
    pre = ""
    if preload:
        pre = (f'<link rel="preload" as="image" href="{preload[0]}" imagesrcset="{preload[1]}" imagesizes="100vw" type="image/webp" fetchpriority="high">')
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False, separators=(",", ":"))}</script>' for x in (ld or []))
    loc = "pl_PL" if lang == "pl" else "en_GB"
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="robots" content="{robots},max-image-preview:large">
<link rel="canonical" href="{url}">
{alts}
<meta name="theme-color" content="#F2F1EE">
<meta name="color-scheme" content="light">
<meta name="author" content="Droppey">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Droppey">
<meta property="og:locale" content="{loc}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE + og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Droppey Droplets and other robots working outside a warehouse, with cleared routes marked in red">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@droppeyhq">
<meta name="twitter:title" content="{html.escape(title)}">
<meta name="twitter:description" content="{html.escape(desc)}">
<meta name="twitter:image" content="{BASE + og_img}">
<link rel="preload" href="/assets/fonts/syne-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/dmsans-latin.woff2" as="font" type="font/woff2" crossorigin>
{pre}
<link rel="stylesheet" href="/assets/css/site.css?v=1">
{lds}
</head>
"""

def nav(lang="en", current=""):
    if lang == "pl":
        links = [("/pl/#mind", "Droppey Mind"), ("/pl/#droplety", "Droplety"), ("/pl/#pilotaz", "Pilotaż"), ("/about/", "O nas")]
        cta, lg, lgh, lgl, menu = ("/pl/#kontakt", "Umów rozmowę"), "EN", "/", "English version", "Menu"
    else:
        links = [("/droppey-mind/", "Droppey Mind"), ("/#droplets", "Droplets"), ("/pilot/", "Pilot"), ("/about/", "About")]
        cta, lg, lgh, lgl, menu = ("/pilot/#apply", "Book a pilot call"), "PL", "/pl/", "Wersja polska", "Menu"
    li = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{t}</a></li>' for h, t in links)
    mob = "".join(f'<a href="{h}">{t}</a>' for h, t in links)
    home = "/pl/" if lang == "pl" else "/"
    return f"""<body>
<a class="skip" href="#main">{"Przejdź do treści" if lang == "pl" else "Skip to content"}</a>
<header class="site-header">
  <nav class="nav" aria-label="{"Główna" if lang == "pl" else "Main"}">
    <a class="brand" href="{home}" aria-label="Droppey — home">{mark()}{word()}</a>
    <ul class="nav-links">{li}</ul>
    <div class="nav-right">
      <a class="lang" href="{lgh}" hreflang="{lg.lower()}" lang="{lg.lower()}" aria-label="{lgl}">{lg}</a>
      {btn(cta[0], cta[1], "dark", small=True)}
      <button class="menu-btn" type="button" aria-label="{menu}" aria-expanded="false" aria-controls="mobile-panel"><span></span></button>
    </div>
  </nav>
  <div class="mobile-panel" id="mobile-panel">{mob}{btn(cta[0], cta[1], "red")}</div>
</header>
"""

def footer(lang="en"):
    pl = lang == "pl"
    return f"""
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <div>
        <a class="brand" href="{"/pl/" if pl else "/"}" aria-label="Droppey">{mark()}{word()}</a>
        <p>{"Droppey Mind — bezpieczna warstwa kontroli dla hal magazynowych. Tworzone w Polsce." if pl else "Droppey Mind is the secure, safety-first control layer for warehouse floors. Made in Poland."}</p>
      </div>
      <div class="foot-col"><h2>{"Produkt" if pl else "Product"}</h2><ul>
        <li><a href="/droppey-mind/">Droppey Mind</a></li>
        <li><a href="/droppey-mind/#permit">{"Zezwolenie i dowód" if pl else "Permit &amp; proof"}</a></li>
        <li><a href="/#droplets">Droplets</a></li>
        <li><a href="/pilot/">{"Pilotaż" if pl else "Pilot programme"}</a></li>
      </ul></div>
      <div class="foot-col"><h2>{"Firma" if pl else "Company"}</h2><ul>
        <li><a href="/about/">{"O nas" if pl else "About"}</a></li>
        <li><a href="/contact/">{"Kontakt" if pl else "Contact"}</a></li>
        <li><a href="https://www.linkedin.com/company/droppeyhq" rel="noopener" target="_blank">LinkedIn</a></li>
        <li><a href="https://x.com/droppeyhq" rel="noopener" target="_blank">X</a></li>
      </ul></div>
      <div class="foot-col"><h2>{"Informacje" if pl else "Legal"}</h2><ul>
        <li><a href="/privacy/">{"Prywatność" if pl else "Privacy"}</a></li>
        <li><a href="/terms/">{"Regulamin" if pl else "Terms"}</a></li>
        <li><a href="mailto:{INFO}">{INFO}</a></li>
        <li><a href="{"/" if pl else "/pl/"}" hreflang="{"en" if pl else "pl"}">{"English" if pl else "Polski"}</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom"><span>© <span data-year>2026</span> Droppey. {"Wszelkie prawa zastrzeżone." if pl else "All rights reserved."}</span><span>{"POLSKA · DROPPEY.COM" if pl else "POLAND · DROPPEY.COM"}</span></div>
    <div class="foot-giant" aria-hidden="true">{word("giant")}</div>
  </div>
</footer>
<div class="fab">
  <a href="mailto:{EMAIL}" aria-label="Email Droppey">{ICON["mail"]}</a>
  <button class="top" type="button" aria-label="{"Do góry" if pl else "Back to top"}">{ICON["up"]}</button>
</div>
<script src="/assets/js/site.js?v=1" defer></script>
</body>
</html>
"""

# ------------------------------------------------------------------ shared blocks
ORG = {"@context": "https://schema.org", "@type": "Organization", "@id": BASE + "/#org", "name": "Droppey",
       "url": BASE + "/", "logo": BASE + "/icon-512.png", "email": INFO, "sameAs": SAME_AS,
       "description": "Droppey builds Droppey Mind, a secure, safety-first control layer for warehouse floors that clears every robot move before it happens and keeps a tamper-evident record of every job.",
       "areaServed": {"@type": "Country", "name": "Poland"},
       "address": {"@type": "PostalAddress", "addressCountry": "PL"},
       "founder": {"@type": "Person", "name": "Ayodeji Olatunbosun", "jobTitle": "Co-founder & CEO"}}
SITE = {"@context": "https://schema.org", "@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "Droppey",
        "publisher": {"@id": BASE + "/#org"}, "inLanguage": ["en", "pl"]}
APP = {"@context": "https://schema.org", "@type": "SoftwareApplication", "@id": BASE + "/droppey-mind/#app", "name": "Droppey Mind",
       "applicationCategory": "BusinessApplication", "applicationSubCategory": "Warehouse robot orchestration and safety",
       "operatingSystem": "Web", "url": BASE + "/droppey-mind/", "publisher": {"@id": BASE + "/#org"},
       "description": "Secure, safety-first control layer for warehouse floors: permits before every robot move, tamper-evident proof after every job, for people, forklifts and robots of any brand.",
       "featureList": ["Permit before every robot move", "Tamper-evident record for every job", "Live top-down view of the whole floor",
                       "Plain-language answers to why a robot stopped", "Works with robots of any brand through small adapters (e.g. VDA 5050)"]}

def crumbs_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + p} for i, (n, p) in enumerate(items)]}

def faq_ld(qas):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qas]}

def faq_html(qas, title_html, intro, label="FAQ"):
    items = "".join(f"<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>" for q, a in qas)
    return f"""<section class="sec" aria-labelledby="faq-h"><div class="wrap faq">
  <div class="rv"><span class="label">{label}</span><h2 class="h-l" id="faq-h" style="margin-top:18px">{title_html}</h2><p class="muted" style="margin-top:20px;max-width:360px">{intro}</p></div>
  <div class="rv d1">{items}</div></div></section>"""

def cta_block(h, p, b1, b2=None, lang="en"):
    b = btn(b1[0], b1[1], "red") + (btn(b2[0], b2[1], "ghost") if b2 else "")
    return f"""<section class="sec-tight"><div class="wrap"><div class="cta rv">
  <picture><source type="image/webp" srcset="/assets/img/hero-1600.webp"><img src="/assets/img/hero-1600.jpg" alt="" width="1600" height="900" loading="lazy" decoding="async"></picture>
  <span class="label" style="color:#ff4d55">{"Pilotaż" if lang == "pl" else "Pilot"}</span>
  <h2 style="margin-top:20px">{h}</h2><p>{p}</p><div class="row">{b}</div></div></div></section>"""

def hero_picture(alt):
    return f"""<picture>
    <source type="image/avif" srcset="/assets/img/hero-960.avif 960w, /assets/img/hero-1600.avif 1600w, /assets/img/hero-2560.avif 2560w" sizes="100vw">
    <source type="image/webp" srcset="/assets/img/hero-960.webp 960w, /assets/img/hero-1600.webp 1600w, /assets/img/hero-2560.webp 2560w" sizes="100vw">
    <img src="/assets/img/hero-1600.jpg" alt="{alt}" width="2560" height="1440" fetchpriority="high" decoding="async">
  </picture>"""

CONSOLE_FLOOR = """<svg viewBox="0 0 220 200" role="img" aria-label="Top-down floor map with robots, a cleared route and a person with right of way">
  <defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#e7e4de" stroke-width=".8"/></pattern></defs>
  <rect width="220" height="200" fill="url(#g)"/>
  <g fill="#e2ded6" stroke="#d3cec5" stroke-width=".8"><rect x="16" y="22" width="120" height="16" rx="3"/><rect x="16" y="66" width="120" height="16" rx="3"/><rect x="16" y="110" width="120" height="16" rx="3"/><rect x="16" y="154" width="120" height="16" rx="3"/></g>
  <path id="rt" d="M30 52H150Q162 52 166 64V150" fill="none" stroke="#E60008" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
  <circle cx="70" cy="96" r="14" fill="#E6000810" stroke="#E60008" stroke-width="1" stroke-dasharray="3 3"/>
  <circle cx="70" cy="96" r="4" fill="#0a0a0a"/><path d="M66 103h8" stroke="#0a0a0a" stroke-width="2" stroke-linecap="round"/>
  <g><rect x="-7" y="-5" width="14" height="10" rx="2.5" fill="#0a0a0a"/><rect x="-7" y="-.8" width="14" height="1.6" fill="#E60008"/>
    <animateMotion dur="7s" repeatCount="indefinite" rotate="auto"><mpath href="#rt"/></animateMotion></g>
  <g transform="translate(110 140)"><rect x="-7" y="-5" width="14" height="10" rx="2.5" fill="#0a0a0a"/><rect x="-7" y="-.8" width="14" height="1.6" fill="#E60008"/></g>
  <g transform="translate(188 36)"><circle r="7" fill="#fff" stroke="#9a9ca1"/><circle r="2.2" fill="#9a9ca1"/></g>
  <g transform="translate(192 172)"><rect x="-9" y="-6" width="18" height="12" rx="2" fill="#fff" stroke="#9a9ca1"/></g>
</svg>"""

def console(lang="en"):
    pl = lang == "pl"
    ev = [("ok", "Zezwolenie · D-07" if pl else "Permit · D-07", "Trasa do rampy 3 wolna" if pl else "Route to dock 3 cleared"),
          ("hold", "Wstrzymanie · Alejka B" if pl else "Hold · Aisle B", "Człowiek ma pierwszeństwo" if pl else "Person has right of way"),
          ("seal", "Dowód · Zadanie 4821" if pl else "Proof · Job 4821", "Zapis zapieczętowany" if pl else "Record sealed"),
          ("ok", "Zezwolenie · AMR-2" if pl else "Permit · AMR-2", "Strefa C przydzielona" if pl else "Zone C granted")]
    evs = "".join(f'<div class="ev {c}"><small>{a}</small><b>{b}</b></div>' for c, a, b in ev)
    return f"""<div class="console" aria-label="{"Podgląd koncepcyjny Droppey Mind" if pl else "Droppey Mind concept view"}">
  <div class="console-top">{mark()}<b>Droppey Mind</b><span class="live">{"Na żywo" if pl else "Live floor"}</span></div>
  <div class="console-body"><div class="floor">{CONSOLE_FLOOR}<span class="tag-concept">{"Koncepcja" if pl else "Concept"}</span></div><div class="feed">{evs}</div></div>
</div>"""

def marquee(lang="en"):
    items = ["VDA 5050", "EU Machinery Regulation", "Cyber Resilience Act", "EU AI Act", "GDPR", "ISO 3691-4"]
    lead = "Projektowane zgodnie z" if lang == "pl" else "Designed around"
    li = "".join(f"<li>{x}</li>" for x in items)
    ul = f'<ul><li class="k">{lead}</li>{li}</ul>'
    return f'<div class="marquee" aria-label="{lead}: {", ".join(items)}"><div class="marquee-track">{ul}<ul aria-hidden="true"><li class="k">{lead}</li>{li}</ul></div></div>'

def connector_merge():
    return """<svg class="connect" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
  <path d="M150 0C150 60 600 40 600 100M450 0C450 50 600 50 600 100M750 0C750 50 600 50 600 100M1050 0C1050 60 600 40 600 100"/>
  <circle cx="600" cy="100" r="4"/></svg>"""

def connector_split():
    return """<svg class="connect" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
  <path d="M600 0C600 60 300 40 300 104M600 0C600 60 900 40 900 104"/><circle cx="600" cy="4" r="4"/><circle cx="300" cy="104" r="3.5"/><circle cx="900" cy="104" r="3.5"/></svg>"""

def write(path, content):
    p = os.path.join(OUT, path.strip("/"), "index.html") if not path.endswith(".html") else os.path.join(OUT, path.strip("/"))
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w").write(content)

# ================================================================== HOME (EN)
HOME_FAQ = [
    ("What is Droppey Mind?", "Droppey Mind is software that sits above the robots, forklifts and people on a warehouse floor. Before any robot moves, it checks that the move is safe and clears it with a permit. After every job, it keeps a tamper-evident record of what happened, when and why."),
    ("Do I need to own robots already?", "No. Warehouses without robots get Droppey Mind together with Droplets, our own indoor robots, as a service, with no big upfront robot purchase. Sites that already run robots get Droppey Mind on top of the fleet they own."),
    ("Does it replace my WMS or fleet manager?", "No. Droppey Mind reads from the systems you already run and sends bounded jobs to your existing fleet manager. It adds one view of the whole floor, permits across systems and proof of every job, without replacing what you own."),
    ("Does Droppey Mind drive the robots?", "No. Motion and safety stay with each robot's own certified systems. Droppey Mind decides whether a move is allowed, holds it when something is unknown, and records the outcome. People always keep right of way."),
    ("Where is Droppey available?", "Droppey is built in Poland and is starting with warehouses and large-format retail back-of-house sites in Poland, then Central and Eastern Europe. We are now talking to first pilot sites."),
    ("What does a pilot look like?", "One workflow, one site, clear targets agreed up front. We measure the baseline, run the pilot, and expand only when the results prove it."),
]

def home_en():
    ld = [ORG, SITE, APP, faq_ld(HOME_FAQ)]
    h = head("Droppey Mind — Safe control layer for warehouse robots",
             "Droppey Mind clears every robot move before it happens and proves every job after, for people, forklifts and robots of any brand. Made in Poland.",
             "/", alt={"en": "/", "pl": "/pl/", "x-default": "/"}, ld=ld,
             preload=("/assets/img/hero-1600.webp", "/assets/img/hero-960.webp 960w, /assets/img/hero-1600.webp 1600w, /assets/img/hero-2560.webp 2560w"))
    body = nav("en") + f"""<main id="main">
<section class="hero" aria-labelledby="hero-h" data-anchors="[[0.303,0.672],[0.508,0.672],[0.69,0.672],[0.835,0.64]]">
  <div class="hero-bg">{hero_picture("Droplets, an AMR and a forklift outside a warehouse; red dashed lines mark the routes Droppey Mind has cleared")}</div>
  <div class="wrap hero-inner">
    <div>
      <span class="label">The referee and black box for the floor</span>
      <h1 id="hero-h"><span class="l1">Every move cleared.</span> <span class="red">Every job proven.</span></h1>
      <p class="lead">Droppey Mind is the secure, safety-first control layer for warehouse floors. It clears every robot move before it happens and proves every job after, across people, forklifts and robots of any brand.</p>
      <div class="hero-ctas">{btn("/pilot/#apply", "Book a pilot call", "dark")}{btn("/droppey-mind/", "See how it works", "ghost")}</div>
      <p class="hero-note">Software first · Built in Poland · Now taking first pilot sites</p>
    </div>
    {console("en")}
  </div>
  <div class="hero-foot">{marquee("en")}</div>
</section>

<section class="sec" aria-labelledby="ch-h">
  <span class="side-label" aria-hidden="true">Challenge</span>
  <div class="wrap">
    <div class="intro rv">
      <div><span class="label">Challenge</span><h2 class="h-xl" id="ch-h" style="margin-top:20px">Your floor runs on trust. <span class="red">Nobody can prove it.</span></h2></div>
      <p>Robots, forklifts and people share the same aisles. Every robot brand runs its own system, and when something goes wrong, nobody can say exactly what happened.</p>
    </div>
    <div class="grid-4">
      <div class="card problem rv"><div class="ic">{ICON["brands"]}</div><h3>Every brand, its own system</h3><p>Each robot maker ships its own software. None of them sees the whole floor.</p><div class="big">Per brand<small>One app for every maker</small></div></div>
      <div class="card problem rv d1"><div class="ic">{ICON["aisle"]}</div><h3>One aisle, no referee</h3><p>Robots, forklifts and people cross paths with no single layer deciding who moves first.</p><div class="big">Same aisle<small>No one decides who goes first</small></div></div>
      <div class="card problem rv d2"><div class="ic">{ICON["why"]}</div><h3>It stopped. Nobody knows why.</h3><p>Stops and near-misses get explained from memory, not from a record anyone can check.</p><div class="big">No record<small>Only memory and guesswork</small></div></div>
      <div class="card problem rv d3"><div class="ic">{ICON["law"]}</div><h3>Proof is becoming law</h3><p>New EU machinery and cyber rules arrive from 2027 and ask sites to show how machines are kept safe and secure.</p><div class="big">2027<small>New EU rules begin to apply</small></div></div>
    </div>
    {connector_merge()}
    <div class="split">
      <div class="card rv"><div class="kicker">If you have no robots yet</div><h3>Droppey Mind + Droplets, as a service.</h3><p>Automate repetitive internal transport without buying expensive robots outright. Droppey Mind runs the Droplets and proves every job.</p><div class="chips"><span class="chip">No upfront robot purchase</span><span class="chip">Pilot-led</span></div></div>
      <div class="card dark rv d1"><div class="kicker">If you already run robots</div><h3>Droppey Mind on top of the fleet you own.</h3><p>Keep your robots and fleet manager. Add one view of the whole floor, permits across systems, and a record of every job, to get more output from what you already have.</p><div class="chips"><span class="chip">Any brand</span><span class="chip">No rip-and-replace</span></div></div>
    </div>
  </div>
</section>

<section class="sec sec-white" aria-labelledby="pr-h" id="product">
  <span class="side-label" aria-hidden="true">Droppey Mind</span>
  <div class="wrap">
    <div class="intro rv">
      <div><span class="label">Droppey Mind</span><h2 class="h-xl" id="pr-h" style="margin-top:20px">Four jobs. <span class="red">One control layer.</span></h2></div>
      <p>Orchestration is the engine every fleet tool has. Droppey Mind adds what sites actually need to trust it: a permit before every move and proof after every job.</p>
    </div>
    <div class="grid-4">
      <a class="card feature rv" href="/droppey-mind/#permit"><span class="pill" style="align-self:flex-start">Permit</span><span class="num">01</span><h3>No move without clearance.</h3><p>Every robot move is checked and cleared first. Conflicting moves can never be granted at the same time.</p><span class="link-row">How permits work<span class="arrow-btn">{CHEV}</span></span></a>
      <a class="card feature rv d1" href="/droppey-mind/#proof"><span class="pill" style="align-self:flex-start">Proof</span><span class="num">02</span><h3>No job without a record.</h3><p>Every job leaves a tamper-evident record of what moved, who cleared it, when, and how it ended.</p><span class="link-row">How proof works<span class="arrow-btn">{CHEV}</span></span></a>
      <a class="card feature rv d2" href="/droppey-mind/#see"><span class="pill" style="align-self:flex-start">See</span><span class="num">03</span><h3>The whole floor, from above.</h3><p>A live top-down view of people, forklifts and robots, with a robot's-eye view and incident replay.</p><span class="link-row">See the view<span class="arrow-btn">{CHEV}</span></span></a>
      <a class="card feature rv d3" href="/droppey-mind/#explain"><span class="pill" style="align-self:flex-start">Explain</span><span class="num">04</span><h3>Why did it stop? Ask.</h3><p>Plain answers in Polish or English for every stop, hold and reroute, straight from the record.</p><span class="link-row">Ask Droppey Mind<span class="arrow-btn">{CHEV}</span></span></a>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="see-h">
  <div class="wrap see">
    <div class="rv"><span class="label">See it</span><h2 class="h-l" id="see-h" style="margin-top:20px">Your floor, <span class="red">from above.</span></h2><p class="muted" style="margin:22px 0 30px">Every person, forklift and robot on one live map. Cleared routes in red. Holds where people have right of way. A sealed record behind every job.</p>{btn("/droppey-mind/#see", "Explore the view", "dark")}</div>
    <div class="frame rv d1">
      <picture><source type="image/avif" srcset="/assets/img/floor-1200.avif 1200w, /assets/img/floor-2000.avif 2000w" sizes="(max-width:1080px) 100vw, 66vw"><source type="image/webp" srcset="/assets/img/floor-1200.webp 1200w, /assets/img/floor-2000.webp 2000w" sizes="(max-width:1080px) 100vw, 66vw"><img src="/assets/img/floor-1200.jpg" alt="Top-down view of a warehouse with racking, Droplets, an AMR, a forklift and workers; cleared routes and a hold zone around a worker are marked in red" width="2000" height="1250" loading="lazy" decoding="async"></picture>
      <span class="corner">Simulation · Digital shadow</span>
      <div class="viewbar" aria-hidden="true"><span class="on">From above</span><span>Robot's-eye</span><span>Replay</span></div>
      <span class="chipf" style="left:57%;top:25%"><i></i><span><small>Permit</small>D-07 · route cleared</span></span>
      <span class="chipf r" style="left:3%;top:56%"><i></i><span><small>Hold</small>Person has right of way</span></span>
      <span class="chipf k" style="left:31%;top:79%"><i></i><span><small>Proof</small>Job 4821 sealed</span></span>
    </div>
  </div>
</section>

<section class="sec sec-dark" aria-labelledby="rules-h">
  <div class="wrap">
    <div class="intro rv"><div><span class="label" style="color:#ff4d55">Principles</span><h2 class="h-xl" id="rules-h" style="margin-top:20px">Five rules. <span class="red">Never broken.</span></h2></div><p class="muted">Simple rules, enforced the same way on every site, for every robot.</p></div>
    <ol class="rules">
      <li class="rv"><span class="n">01</span><h3>Any robot plugs in.</h3><p>Robots of any brand connect through small adapters built on open standards like VDA 5050.</p></li>
      <li class="rv"><span class="n">02</span><h3>No move without a permit.</h3><p>Machines move only inside the space and time they have been cleared for.</p></li>
      <li class="rv"><span class="n">03</span><h3>No job without proof.</h3><p>Every job is sealed into a tamper-evident record you can hand to an auditor.</p></li>
      <li class="rv"><span class="n">04</span><h3>Safety stays with the robot.</h3><p>Each robot keeps its own certified safety systems. Droppey Mind never overrides them.</p></li>
      <li class="rv"><span class="n">05</span><h3>Unknown means stop.</h3><p>If something cannot be confirmed, the answer is hold, not guess. People always keep right of way.</p></li>
    </ol>
  </div>
</section>

<section class="sec" aria-labelledby="dr-h" id="droplets">
  <div class="wrap droplet-sec">
    <div class="droplet-art rv">
      <picture><source type="image/webp" srcset="/assets/img/droplet-900.webp 900w, /assets/img/droplet-1400.webp 1400w" sizes="(max-width:900px) 100vw, 50vw"><img src="/assets/img/droplet-900.png" alt="Droplet Cargo: a low black autonomous robot with a red stripe, a slim mast with a face screen, carrying cartons" width="1400" height="1400" loading="lazy" decoding="async"></picture>
      <span class="spec" style="left:6%;top:8%">Up to 500 kg</span><span class="spec" style="right:6%;top:30%">Indoor transport</span><span class="spec" style="left:8%;bottom:10%">Run by Droppey Mind</span>
    </div>
    <div class="rv d1">
      <span class="label">Droplets</span>
      <h2 class="h-l" style="margin-top:20px" id="dr-h">Need robots too? <span class="red">Meet the Droplet.</span></h2>
      <p class="muted" style="margin-top:22px;font-size:18px">For sites without robots yet, Droplet Cargo takes over repetitive internal transport. It comes as a service, runs on Droppey Mind from day one, and every job it does is cleared and proven.</p>
      <ul class="ticks"><li>Carries loads of up to 500 kg between zones, docks and stations</li><li>Provided as a service, so there's no big robot purchase</li><li>Shares the floor safely with people and forklifts</li></ul>
      {btn("/pilot/", "Start with one workflow", "dark")}
    </div>
  </div>
</section>

<section class="sec sec-white" aria-labelledby="pl-h">
  <div class="wrap">
    <div class="intro rv"><div><span class="label">Pilot</span><h2 class="h-xl" id="pl-h" style="margin-top:20px">Prove it on one workflow. <span class="red">Then expand.</span></h2></div><p>No big-bang rollout. We start small, measure honestly, and grow only when the numbers say so.</p></div>
    {connector_split().replace('M600 0C600 60 900 40 900 104','M600 0C600 60 900 40 900 104M600 0L600 104').replace('<circle cx="900"','<circle cx="600" cy="104" r="3.5"/><circle cx="900"')}
    <div class="grid-3 steps">
      <div class="card step rv"><span class="sn">Pick</span><h3>Pick one workflow.</h3><p>One repetitive movement on one site, like dock-to-zone transfers or station replenishment.</p></div>
      <div class="card step rv d1"><span class="sn">Measure</span><h3>Set the targets.</h3><p>We measure today's baseline together and agree what success looks like before anything moves.</p></div>
      <div class="card step rv d2"><span class="sn">Prove</span><h3>Run it, prove it, expand.</h3><p>A paid pilot with a clear end date. Every job is recorded, so the results speak for themselves.</p></div>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="sec-h">
  <div class="wrap band">
    <div class="rv"><span class="label">Security</span><h2 class="h-l" id="sec-h" style="margin-top:20px">Secure by design. <span class="red">Safe by default.</span></h2><p class="muted" style="margin-top:22px">Droppey is built by a team with years of hands-on cybersecurity experience. A layer that can let machines move has to be the hardest part of your stack to break.</p></div>
    <div class="sec-list rv d1">
      <div><h3>Least privilege</h3><p>Every robot, system and person gets only the access their job needs.</p></div>
      <div><h3>Signed records</h3><p>Job records are sealed, so any change after the fact is visible.</p></div>
      <div><h3>Fail safe</h3><p>Lost signal or unknown state means hold, never guess.</p></div>
      <div><h3>Built for EU rules</h3><p>Designed around the Machinery Regulation, Cyber Resilience Act and GDPR.</p></div>
    </div>
  </div>
</section>

{faq_html(HOME_FAQ, 'Straight <span class="red">answers.</span>', 'Still curious? Write to us at <a class="red" href="mailto:' + EMAIL + '">' + EMAIL + '</a>.')}
{cta_block("Start with one workflow.", "Tell us about your site and the movement you'd like to automate or bring under control. We'll reply within two working days.", ("/pilot/#apply", "Book a pilot call"), ("/droppey-mind/", "Explore Droppey Mind"))}
</main>"""
    write("/", h + body + footer("en"))

# ================================================================== DROPPEY MIND
MIND_FAQ = [
    ("Which robots can connect to Droppey Mind?", "Robots and fleet managers that speak open standards such as VDA 5050 connect directly, and other brands connect through small adapters. Droppey Mind never needs to replace a robot's own software."),
    ("How does Droppey Mind know where people are?", "From the work your site already directs, such as scanner tasks, and from the sensors on the machines. People never have to carry a permit or ask a robot for permission. They keep right of way, and machines yield to them."),
    ("What is in a job record?", "What moved, which permit cleared it, which systems and people were involved, when each step happened and how the job ended. Records are sealed, so any later change is visible."),
    ("Does Droppey Mind control robot motion?", "No. Navigation, obstacle avoidance and emergency stops stay with each robot's certified systems. Droppey Mind decides whether a move is allowed and records what happened."),
    ("Is Droppey Mind running on live sites today?", "Not yet. Droppey Mind is in development and is being validated in simulation with our digital shadow. We are now looking for first pilot sites in Poland."),
]

def mind():
    ld = [ORG, APP, faq_ld(MIND_FAQ), crumbs_ld([("Home", "/"), ("Droppey Mind", "/droppey-mind/")])]
    h = head("How Droppey Mind works — permits and proof for robots",
             "Permits before every robot move, tamper-evident proof after every job, a live view of the floor and plain answers to why a robot stopped.",
             "/droppey-mind/", ld=ld)
    sec = lambda id, lab, title, body, d="": f'<div class="detail rv" id="{id}"><div><span class="label">{lab}</span><h2>{title}</h2></div><div class="body">{body}</div></div>'
    body = nav("en", "/droppey-mind/") + f"""<main id="main">
<section class="page-hero"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Droppey Mind</span></nav>
  <h1>The referee and the black box <span class="red">for the warehouse floor.</span></h1>
  <p class="lead">Droppey Mind clears every machine move before it happens and proves every job after. It works with people, forklifts and robots of any brand, whether you run a fleet today or are just starting.</p>
  <div class="hero-ctas">{btn("/pilot/#apply", "Book a pilot call", "dark")}{btn("#modes", "Two ways in", "ghost")}</div>
</div></section>

<section class="sec-tight" style="padding-top:0"><div class="wrap">
  {sec("permit", "01 — Permit", 'No move <span class="red">without clearance.</span>', "<p>Before a robot moves, Droppey Mind checks the space and time it needs against everything else on the floor. If the move is safe, it's cleared with a permit. If it conflicts with another move or a person's path, it waits.</p><ul><li>Conflicting moves can never be cleared at the same time.</li><li>Permits bind machines only. People never have to ask a robot for permission.</li><li>When a person is in the way, machines yield. People keep right of way.</li></ul>")}
  {sec("proof", "02 — Proof", 'No job <span class="red">without a record.</span>', "<p>Every job ends with a sealed, tamper-evident record: what moved, which permit cleared it, when each step happened and how it ended. It's built for the questions that come after an incident, an audit or a missed delivery.</p><ul><li>Records are sealed, so any change after the fact is visible.</li><li>Export a job, a shift or an incident in one click.</li><li>Built to help you show the evidence new EU machinery and cyber rules ask for.</li></ul>")}
  {sec("see", "03 — See", 'The whole floor, <span class="red">from above.</span>', "<p>One live, top-down view of your site. Every person, forklift and robot of every brand, with cleared routes, holds and zones. Select a robot to see what it sees, or replay any moment of a shift to investigate what happened.</p><ul><li>Live floor view with permits and holds.</li><li>Robot's-eye view for any connected machine.</li><li>Shift and incident replay.</li></ul><div class=\"frame\" style=\"margin-top:28px\"><picture><source type=\"image/avif\" srcset=\"/assets/img/floor-1200.avif\"><source type=\"image/webp\" srcset=\"/assets/img/floor-1200.webp\"><img src=\"/assets/img/floor-1200.jpg\" alt=\"Top-down simulation of a warehouse floor with racking, Droplets, a forklift and workers, with cleared routes in red\" width=\"1200\" height=\"750\" loading=\"lazy\" decoding=\"async\"></picture><span class=\"corner\">Simulation · Digital shadow</span></div>")}
  {sec("explain", "04 — Explain", 'Why did it stop? <span class="red">Ask.</span>', "<p>Every stop, hold and reroute comes with a plain answer in Polish or English, straight from the record. Supervisors stop guessing and start fixing.</p><ul><li>“Why did D-07 stop at 14:32?” gets a clear, sourced answer.</li><li>Answers come from the record, so they're never made up.</li></ul>")}
</div></section>

<section class="sec sec-white" id="modes" aria-labelledby="modes-h"><div class="wrap">
  <div class="intro rv"><div><span class="label">Two ways in</span><h2 class="h-xl" id="modes-h" style="margin-top:20px">Start where <span class="red">your site is today.</span></h2></div><p>Every site is configured, not rebuilt. Droppey Mind fits the workflows you already run.</p></div>
  <div class="split">
    <div class="card rv"><div class="kicker">No robots yet</div><h3>Droppey Mind + Droplets.</h3><p>We bring Droplets as a service and Droppey Mind runs them directly. You automate repetitive internal transport without buying robots outright, with permits and proof from the first job.</p><div class="chips"><span class="chip">As a service</span><span class="chip">Up to 500 kg</span><span class="chip">Pilot-led</span></div></div>
    <div class="card dark rv d1"><div class="kicker">Already running robots</div><h3>Droppey Mind above your fleet.</h3><p>Keep your robots and fleet manager. Droppey Mind sends them bounded jobs and never reaches in to drive individual robots. It adds the whole-floor view, permits across systems, a cross-system interlock and proof of every job.</p><div class="chips"><span class="chip">Any brand</span><span class="chip">VDA 5050</span><span class="chip">No rip-and-replace</span></div></div>
  </div>
</div></section>

<section class="sec sec-dark" aria-labelledby="rules-h"><div class="wrap">
  <div class="intro rv"><div><span class="label" style="color:#ff4d55">Principles</span><h2 class="h-xl" id="rules-h" style="margin-top:20px">Five rules, <span class="red">every site.</span></h2></div><p class="muted">The same rules apply to every robot, on every floor, every time.</p></div>
  <ol class="rules">
    <li class="rv"><span class="n">01</span><h3>Any robot plugs in.</h3><p>Small adapters built on open standards like VDA 5050.</p></li>
    <li class="rv"><span class="n">02</span><h3>No move without a permit.</h3><p>Machines move only inside cleared space and time.</p></li>
    <li class="rv"><span class="n">03</span><h3>No job without proof.</h3><p>Every job is sealed into a tamper-evident record.</p></li>
    <li class="rv"><span class="n">04</span><h3>Safety stays with the robot.</h3><p>Certified on-board safety is never overridden.</p></li>
    <li class="rv"><span class="n">05</span><h3>Unknown means stop.</h3><p>If it can't be confirmed, the answer is hold.</p></li>
  </ol>
</div></section>

{faq_html(MIND_FAQ, 'How it <span class="red">works.</span>', 'Technical questions? <a class="red" href="mailto:' + EMAIL + '">' + EMAIL + '</a>')}
{cta_block("See Droppey Mind on your floor.", "Tell us one workflow you'd like to bring under control. We'll show you how a pilot would run on your site.", ("/pilot/#apply", "Book a pilot call"))}
</main>"""
    write("/droppey-mind/", h + body + footer("en"))

# ================================================================== PILOT
def form(lang="en"):
    pl = lang == "pl"
    L = (lambda en, p: p if pl else en)
    return f"""<form class="form" data-mailto="{EMAIL}" novalidate>
  <input type="hidden" name="_subject" value="{L("Pilot enquiry", "Zapytanie o pilotaż")}">
  <div class="field"><label for="f-name">{L("Your name", "Imię i nazwisko")}</label><input id="f-name" name="Name" autocomplete="name" required></div>
  <div class="field"><label for="f-mail">{L("Work email", "E-mail służbowy")}</label><input id="f-mail" name="Email" type="email" autocomplete="email" required></div>
  <div class="field"><label for="f-co">{L("Company", "Firma")}</label><input id="f-co" name="Company" autocomplete="organization" required></div>
  <div class="field"><label for="f-role">{L("Role", "Stanowisko")}</label><input id="f-role" name="Role" autocomplete="organization-title"></div>
  <div class="field"><label for="f-site">{L("Site type", "Rodzaj obiektu")}</label><select id="f-site" name="Site type"><option>{L("Warehouse / distribution centre", "Magazyn / centrum dystrybucyjne")}</option><option>{L("Manufacturing site", "Zakład produkcyjny")}</option><option>{L("Large-format retail (back-of-house)", "Sklep wielkopowierzchniowy (zaplecze)")}</option><option>{L("Other", "Inne")}</option></select></div>
  <div class="field"><label for="f-rob">{L("Robots on site today?", "Roboty na miejscu?")}</label><select id="f-rob" name="Robots today"><option>{L("No robots yet", "Jeszcze nie")}</option><option>{L("Yes, one brand", "Tak, jedna marka")}</option><option>{L("Yes, several brands", "Tak, kilka marek")}</option></select></div>
  <div class="field full"><label for="f-wf">{L("The workflow you'd like to start with", "Proces, od którego chcesz zacząć")}</label><textarea id="f-wf" name="Workflow" placeholder="{L("e.g. moving finished pallets from packing to dock 3, around 120 times a shift", "np. przewóz palet z pakowania do rampy 3, ok. 120 razy na zmianę")}"></textarea></div>
  <div class="full" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
    <p class="form-note">{L("Sending opens your email app with this message ready to go. We don't store anything on this website.", "Wysłanie otworzy Twoją pocztę z gotową wiadomością. Ta strona niczego nie zapisuje.")}</p>
    <button class="btn btn-red" type="submit">{L("Send enquiry", "Wyślij zapytanie")}<span class="dot">{ARROW}</span></button>
  </div>
  <p class="form-ok full" hidden>{L("Your email app should open now. If it doesn't, write to", "Twoja poczta powinna się teraz otworzyć. Jeśli nie, napisz na")} <a class="red" href="mailto:{EMAIL}">{EMAIL}</a>.</p>
</form>"""

def pilot():
    ld = [ORG, crumbs_ld([("Home", "/"), ("Pilot", "/pilot/")])]
    h = head("Warehouse robot pilot in Poland — Droppey pilot programme",
             "Start a Droppey pilot: one workflow, one site, targets agreed up front. For warehouses and large-format retail in Poland, with or without robots today.",
             "/pilot/", ld=ld)
    body = nav("en", "/pilot/") + f"""<main id="main">
<section class="page-hero"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Pilot</span></nav>
  <h1>One workflow. One site. <span class="red">Proven, then expanded.</span></h1>
  <p class="lead">We're now taking first pilot sites in Poland: warehouses, distribution centres, manufacturing sites and large-format retail back-of-house, with or without robots today.</p>
  <div class="hero-ctas">{btn("#apply", "Book a pilot call", "dark")}</div>
</div></section>

<section class="sec-tight" style="padding-top:0"><div class="wrap">
  <div class="grid-4 steps">
    <div class="card step rv"><span class="sn">Pick</span><h3>One workflow</h3><p>A repetitive movement on one site, chosen together.</p></div>
    <div class="card step rv d1"><span class="sn">Measure</span><h3>Baseline &amp; targets</h3><p>We measure today and agree what success means before anything moves.</p></div>
    <div class="card step rv d2"><span class="sn">Run</span><h3>Paid pilot</h3><p>A fixed period with permits and proof on every job.</p></div>
    <div class="card step rv d3"><span class="sn">Decide</span><h3>Expand or stop</h3><p>You decide from the record, not from a sales pitch.</p></div>
  </div>
</div></section>

<section class="sec sec-white"><div class="wrap band">
  <div class="rv"><span class="label">Fit</span><h2 class="h-l" style="margin-top:20px">Who a pilot <span class="red">is for.</span></h2></div>
  <div class="sec-list rv d1">
    <div><h3>No robots yet</h3><p>Repetitive internal transport you'd like to automate without buying robots outright.</p></div>
    <div><h3>Robots already running</h3><p>A fleet you'd like to get more output from, with one view, permits and proof.</p></div>
    <div><h3>Mixed traffic</h3><p>Aisles shared by people, forklifts and machines.</p></div>
    <div><h3>Evidence needed</h3><p>Safety, audit or customer questions you'd like to answer from a record.</p></div>
  </div>
</div></section>

<section class="sec" id="apply" aria-labelledby="apply-h"><div class="wrap band">
  <div class="rv"><span class="label">Apply</span><h2 class="h-l" id="apply-h" style="margin-top:20px">Tell us about <span class="red">your site.</span></h2><p class="muted" style="margin-top:22px">We reply within two working days. An enquiry is not a commitment.</p><p style="margin-top:28px"><a class="red" href="mailto:{EMAIL}">{EMAIL}</a></p></div>
  <div class="card rv d1">{form("en")}</div>
</div></section>
</main>"""
    write("/pilot/", h + body + footer("en"))

# ================================================================== ABOUT
def about():
    ld = [ORG, crumbs_ld([("Home", "/"), ("About", "/about/")])]
    h = head("About Droppey — The control layer for warehouse floors",
             "Droppey is a Polish robotics software company building Droppey Mind, a secure, safety-first control layer that clears every robot move and proves every job.",
             "/about/", ld=ld)
    body = nav("en", "/about/") + f"""<main id="main">
<section class="page-hero"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>About</span></nav>
  <h1>Robots are arriving on every floor. <span class="red">Trust has to arrive with them.</span></h1>
  <p class="lead">Droppey is building the layer that lets warehouses run people, forklifts and robots of any brand on one floor, safely, and prove it. Software first, built in Poland.</p>
</div></section>

<section class="sec-tight" style="padding-top:0"><div class="wrap">
  <div class="detail rv"><div><span class="label">Mission</span><h2>Make physical work <span class="red">safe to automate.</span></h2></div>
  <div class="body"><p>Automation shouldn't mean losing sight of what happens on your floor. Our mission is to make every machine move cleared, every job proven, and every person in control.</p><p>We start with one workflow at a time and expand only when the record shows it works.</p></div></div>
  <div class="detail rv"><div><span class="label">Why Poland</span><h2>Built where Europe's <span class="red">goods move.</span></h2></div>
  <div class="body"><p>Poland is one of Europe's largest logistics hubs, with a deep engineering talent pool and direct access to Central and Eastern European operators. We're starting here, with warehouses and large-format retail, and building for the region from day one.</p></div></div>
</div></section>

<section class="sec sec-white" aria-labelledby="team-h"><div class="wrap">
  <div class="intro rv"><div><span class="label">Team</span><h2 class="h-l" id="team-h" style="margin-top:20px">The people <span class="red">behind Droppey.</span></h2></div><p>Founders with backgrounds in cybersecurity, AI, robotics and warehouse operations, working with a small robotics, software and partnerships team.</p></div>
  <div class="team">
    <div class="card person rv"><span class="avatar" aria-hidden="true">AO</span><div><h3>Ayodeji Olatunbosun</h3><p class="muted">Co-founder &amp; CEO</p></div></div>
    <div class="card person rv d1"><span class="avatar" aria-hidden="true">HQ</span><div><h3>Huseynbala Qurbanli</h3><p class="muted">Co-founder &amp; CTO</p></div></div>
  </div>
</div></section>
{cta_block("Talk to the founders.", "Questions about Droppey, a pilot or a partnership? We read every message.", ("/contact/", "Contact us"), ("/pilot/", "Pilot programme"))}
</main>"""
    write("/about/", h + body + footer("en"))

# ================================================================== CONTACT
def contact():
    ld = [ORG, crumbs_ld([("Home", "/"), ("Contact", "/contact/")]),
          {"@context": "https://schema.org", "@type": "ContactPage", "url": BASE + "/contact/", "name": "Contact Droppey"}]
    h = head("Contact Droppey", "Get in touch with Droppey about pilots, partnerships or Droppey Mind. We reply within two working days.", "/contact/", ld=ld)
    body = nav("en") + f"""<main id="main">
<section class="page-hero"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Contact</span></nav>
  <h1>Let's talk <span class="red">about your floor.</span></h1>
  <p class="lead">Pilots, partnerships or questions about Droppey Mind. We reply within two working days.</p>
</div></section>
<section class="sec-tight" style="padding-top:0"><div class="wrap band">
  <div class="stack rv">
    <div class="card"><div class="kicker">Pilots &amp; founders</div><h3><a href="mailto:{EMAIL}">{EMAIL}</a></h3><p>For pilot sites, partners and investors.</p></div>
    <div class="card"><div class="kicker">General</div><h3><a href="mailto:{INFO}">{INFO}</a></h3><p>Everything else.</p></div>
    <div class="card"><div class="kicker">Follow</div><h3><a href="https://www.linkedin.com/company/droppeyhq" rel="noopener" target="_blank">LinkedIn</a> · <a href="https://x.com/droppeyhq" rel="noopener" target="_blank">X</a></h3><p>Updates from the team.</p></div>
  </div>
  <div class="card rv d1">{form("en").replace("Pilot enquiry", "Droppey enquiry")}</div>
</div></section>
</main>"""
    write("/contact/", h + body + footer("en"))

# ================================================================== LEGAL
def legal(path, title, desc, h1, content):
    h = head(title, desc, path, ld=[ORG])
    body = nav("en") + f"""<main id="main"><section class="page-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>{h1}</span></nav><h1>{h1}</h1><p class="lead">Last updated: {datetime.date.today().strftime("%-d %B %Y")}</p></div></section>
<section class="sec-tight" style="padding-top:0"><div class="wrap"><div class="prose">{content}</div></div></section></main>"""
    write(path, h + body + footer("en"))

PRIVACY = f"""
<p>This page explains how droppey.com handles personal data. We keep it short because we collect very little.</p>
<h2>Who we are</h2><p>This website is run by Droppey, a company in formation in Poland, represented by Ayodeji Olatunbosun. Contact: <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
<h2>No cookies, no tracking</h2><p>This website does not use cookies, analytics, advertising pixels or any other tracking. It stores nothing in your browser.</p>
<h2>Hosting</h2><p>The site is hosted on GitHub Pages (GitHub, Inc.). Like any web host, GitHub may process technical data such as your IP address to deliver the pages and keep them secure. See GitHub's privacy statement for details.</p>
<h2>When you contact us</h2><p>The enquiry form on this site doesn't send data to us directly. It opens your own email app with a message ready to send. If you email us, we use your name, email address and message only to reply and to follow up on your enquiry. The legal basis is our legitimate interest in answering you (Art. 6(1)(f) GDPR) or steps before a contract (Art. 6(1)(b)). We keep enquiry emails for as long as the conversation is active and up to 24 months after it ends, unless the law requires longer.</p>
<h2>Your rights</h2><p>Under the GDPR you can ask for access to, correction or deletion of your data, restrict or object to its use, and ask for a copy. Email <a href="mailto:{EMAIL}">{EMAIL}</a>. You can also complain to the Polish data protection authority (Prezes Urzędu Ochrony Danych Osobowych, uodo.gov.pl).</p>
<h2>Changes</h2><p>If we add anything that changes how data is handled, such as analytics, we will update this page first.</p>"""

TERMS = f"""
<p>These terms apply to your use of droppey.com.</p>
<h2>About the content</h2><p>This website describes Droppey and Droppey Mind, which are in development. Product descriptions, visuals and concept screens show how the product is designed to work. They are not a promise of specific features, availability or results. Images marked “Concept” or “Simulation” are illustrations, not photos of live deployments.</p>
<h2>No offer</h2><p>Nothing on this website is an offer to sell or a binding commitment. A pilot or any other service is agreed only in a separate written agreement.</p>
<h2>Intellectual property</h2><p>The Droppey name, logo, Droplet design, text and images on this site belong to Droppey. Please don't reuse them without permission. Other names and standards mentioned belong to their owners.</p>
<h2>Liability</h2><p>We work to keep this site accurate, but provide it as is. To the extent allowed by law, we are not liable for decisions made only on the basis of this website.</p>
<h2>Law</h2><p>These terms are governed by Polish law.</p>
<h2>Contact</h2><p><a href="mailto:{EMAIL}">{EMAIL}</a></p>"""

# ================================================================== POLISH HOME
PL_FAQ = [
    ("Czym jest Droppey Mind?", "Droppey Mind to oprogramowanie działające ponad robotami, wózkami widłowymi i ludźmi na hali magazynowej. Zanim robot się ruszy, sprawdza, czy ruch jest bezpieczny, i wydaje na niego zezwolenie. Po każdym zadaniu zapisuje zabezpieczony przed zmianami dowód tego, co się wydarzyło, kiedy i dlaczego."),
    ("Czy muszę już mieć roboty?", "Nie. Magazyny bez robotów otrzymują Droppey Mind razem z Dropletami, naszymi robotami wewnętrznymi, w modelu usługowym, bez dużego zakupu robotów. Obiekty, które już mają roboty, dodają Droppey Mind ponad swoją flotę."),
    ("Czy Droppey Mind zastępuje WMS lub system floty?", "Nie. Droppey Mind korzysta z systemów, które już działają, i przekazuje zadania do istniejącego systemu zarządzania flotą. Dodaje widok całej hali, zezwolenia między systemami i dowód każdego zadania."),
    ("Gdzie działa Droppey?", "Droppey powstaje w Polsce. Zaczynamy od magazynów i zaplecza sklepów wielkopowierzchniowych w Polsce, a potem Europy Środkowo-Wschodniej. Szukamy teraz pierwszych obiektów do pilotażu."),
]

def home_pl():
    ld = [ORG, SITE, faq_ld(PL_FAQ)]
    h = head("Droppey Mind — Bezpieczna kontrola robotów w magazynie",
             "Droppey Mind zatwierdza każdy ruch robota i dokumentuje każde zadanie, dla ludzi, wózków i robotów dowolnej marki. Tworzone w Polsce.",
             "/pl/", lang="pl", alt={"en": "/", "pl": "/pl/", "x-default": "/"}, ld=ld,
             preload=("/assets/img/hero-1600.webp", "/assets/img/hero-960.webp 960w, /assets/img/hero-1600.webp 1600w, /assets/img/hero-2560.webp 2560w"))
    body = nav("pl") + f"""<main id="main">
<section class="hero" aria-labelledby="hero-h" data-anchors="[[0.303,0.672],[0.508,0.672],[0.69,0.672],[0.835,0.64]]">
  <div class="hero-bg">{hero_picture("Droplety, robot AMR i wózek widłowy przed magazynem; czerwone przerywane linie pokazują trasy zatwierdzone przez Droppey Mind")}</div>
  <div class="wrap hero-inner">
    <div>
      <span class="label">Sędzia i czarna skrzynka dla hali</span>
      <h1 id="hero-h"><span class="l1">Każdy ruch zatwierdzony.</span> <span class="red">Każde zadanie udowodnione.</span></h1>
      <p class="lead">Droppey Mind to bezpieczna warstwa kontroli dla hal magazynowych. Zatwierdza każdy ruch robota, zanim się wydarzy, i zapisuje dowód po każdym zadaniu, dla ludzi, wózków widłowych i robotów dowolnej marki.</p>
      <div class="hero-ctas">{btn("#kontakt", "Umów rozmowę", "dark")}{btn("#mind", "Jak to działa", "ghost")}</div>
      <p class="hero-note">Najpierw oprogramowanie · Tworzone w Polsce · Szukamy pierwszych obiektów pilotażowych</p>
    </div>
    {console("pl")}
  </div>
  <div class="hero-foot">{marquee("pl")}</div>
</section>

<section class="sec" id="mind"><div class="wrap">
  <div class="intro rv"><div><span class="label">Droppey Mind</span><h2 class="h-xl" style="margin-top:20px">Cztery zadania. <span class="red">Jedna warstwa kontroli.</span></h2></div><p>Każdy system floty potrafi zlecać zadania. Droppey Mind dodaje to, czego potrzebuje obiekt, żeby mu zaufać: zezwolenie przed każdym ruchem i dowód po każdym zadaniu.</p></div>
  <div class="grid-4">
    <div class="card feature rv"><span class="pill" style="align-self:flex-start">Zezwolenie</span><span class="num">01</span><h3>Żadnego ruchu bez zgody.</h3><p>Każdy ruch robota jest najpierw sprawdzany i zatwierdzany. Kolidujące ruchy nigdy nie dostaną zgody jednocześnie.</p></div>
    <div class="card feature rv d1"><span class="pill" style="align-self:flex-start">Dowód</span><span class="num">02</span><h3>Żadnego zadania bez zapisu.</h3><p>Każde zadanie zostawia zabezpieczony zapis: co się ruszyło, kto to zatwierdził, kiedy i jak się skończyło.</p></div>
    <div class="card feature rv d2"><span class="pill" style="align-self:flex-start">Widok</span><span class="num">03</span><h3>Cała hala z góry.</h3><p>Podgląd na żywo ludzi, wózków i robotów, widok z perspektywy robota i odtwarzanie zdarzeń.</p></div>
    <div class="card feature rv d3"><span class="pill" style="align-self:flex-start">Wyjaśnienie</span><span class="num">04</span><h3>Dlaczego stanął? Zapytaj.</h3><p>Jasne odpowiedzi po polsku lub angielsku dla każdego zatrzymania i zmiany trasy.</p></div>
  </div>
  {connector_split()}
  <div class="split">
    <div class="card rv"><div class="kicker">Nie masz jeszcze robotów</div><h3>Droppey Mind + Droplety w modelu usługowym.</h3><p>Automatyzuj powtarzalny transport wewnętrzny bez kupowania drogich robotów.</p></div>
    <div class="card dark rv d1"><div class="kicker">Masz już roboty</div><h3>Droppey Mind ponad Twoją flotą.</h3><p>Zachowaj swoje roboty i system floty. Dodaj widok całej hali, zezwolenia i dowód każdego zadania, aby zwiększyć wydajność.</p></div>
  </div>
</div></section>

<section class="sec sec-dark"><div class="wrap">
  <div class="intro rv"><div><span class="label" style="color:#ff4d55">Zasady</span><h2 class="h-xl" style="margin-top:20px">Pięć zasad, których <span class="red">Droppey Mind nie łamie.</span></h2></div><p class="muted">Te same zasady dla każdego robota, na każdej hali.</p></div>
  <ol class="rules">
    <li class="rv"><span class="n">01</span><h3>Każdy robot się podłączy.</h3><p>Roboty dowolnej marki przez małe adaptery oparte na otwartych standardach, np. VDA 5050.</p></li>
    <li class="rv"><span class="n">02</span><h3>Bez zezwolenia nie ma ruchu.</h3><p>Maszyny poruszają się tylko w zatwierdzonej przestrzeni i czasie.</p></li>
    <li class="rv"><span class="n">03</span><h3>Bez dowodu nie ma zadania.</h3><p>Każde zadanie trafia do zabezpieczonego zapisu.</p></li>
    <li class="rv"><span class="n">04</span><h3>Bezpieczeństwo zostaje w robocie.</h3><p>Certyfikowane systemy bezpieczeństwa robota nigdy nie są pomijane.</p></li>
    <li class="rv"><span class="n">05</span><h3>Nieznane oznacza stop.</h3><p>Jeśli czegoś nie da się potwierdzić, maszyna czeka. Ludzie zawsze mają pierwszeństwo.</p></li>
  </ol>
</div></section>

<section class="sec" id="droplety"><div class="wrap droplet-sec">
  <div class="droplet-art rv"><picture><source type="image/webp" srcset="/assets/img/droplet-900.webp 900w, /assets/img/droplet-1400.webp 1400w" sizes="(max-width:900px) 100vw, 50vw"><img src="/assets/img/droplet-900.png" alt="Droplet Cargo: niski czarny robot z czerwonym paskiem i ekranem na maszcie, przewożący kartony" width="1400" height="1400" loading="lazy" decoding="async"></picture><span class="spec" style="left:6%;top:8%">Do 500 kg</span><span class="spec" style="left:8%;bottom:10%">Zarządzany przez Droppey Mind</span></div>
  <div class="rv d1"><span class="label">Droplety</span><h2 class="h-l" style="margin-top:20px">Potrzebujesz też robotów? <span class="red">Poznaj Droplet.</span></h2><p class="muted" style="margin-top:22px;font-size:18px">Dla obiektów bez robotów Droplet Cargo przejmuje powtarzalny transport wewnętrzny. Działa w modelu usługowym, od pierwszego dnia pod kontrolą Droppey Mind.</p>
  <ul class="ticks"><li>Ładunki do 500 kg między strefami, rampami i stanowiskami</li><li>Model usługowy, bez dużego zakupu robotów</li><li>Bezpiecznie dzieli halę z ludźmi i wózkami</li></ul></div>
</div></section>

<section class="sec sec-white" id="pilotaz"><div class="wrap">
  <div class="intro rv"><div><span class="label">Pilotaż</span><h2 class="h-xl" style="margin-top:20px">Sprawdź na jednym procesie. <span class="red">Potem rozwijaj.</span></h2></div><p>Jeden proces, jeden obiekt, cele ustalone z góry. Rozszerzamy tylko wtedy, gdy wyniki to potwierdzą.</p></div>
  <div class="grid-3 steps">
    <div class="card step rv"><span class="sn">Wybór</span><h3>Wybierz jeden proces.</h3><p>Jeden powtarzalny ruch na jednym obiekcie.</p></div>
    <div class="card step rv d1"><span class="sn">Pomiar</span><h3>Ustal cele.</h3><p>Razem mierzymy stan obecny i ustalamy, co oznacza sukces.</p></div>
    <div class="card step rv d2"><span class="sn">Dowód</span><h3>Uruchom, udowodnij, rozwijaj.</h3><p>Płatny pilotaż z jasną datą końca. Każde zadanie jest zapisane.</p></div>
  </div>
</div></section>

{faq_html(PL_FAQ, 'Konkretne <span class="red">odpowiedzi.</span>', 'Masz pytania? Napisz: <a class="red" href="mailto:' + EMAIL + '">' + EMAIL + '</a>', label="FAQ")}

<section class="sec" id="kontakt"><div class="wrap band">
  <div class="rv"><span class="label">Kontakt</span><h2 class="h-l" style="margin-top:20px">Opowiedz nam <span class="red">o swoim obiekcie.</span></h2><p class="muted" style="margin-top:22px">Odpowiadamy w ciągu dwóch dni roboczych. Zapytanie do niczego nie zobowiązuje. Piszemy po polsku i po angielsku.</p></div>
  <div class="card rv d1">{form("pl")}</div>
</div></section>
</main>"""
    write("/pl/", h + body + footer("pl"))

# ================================================================== 404
def notfound():
    h = head("Page not found — Droppey", "This page doesn't exist.", "/404.html", robots="noindex,follow")
    body = nav("en") + f"""<main id="main"><section class="page-hero" style="min-height:70vh"><div class="wrap">
  <span class="label">404</span><h1>Unknown means stop. <span class="red">This page doesn't exist.</span></h1>
  <p class="lead">The page you're looking for has moved or never existed.</p><div class="hero-ctas">{btn("/", "Back to home", "dark")}{btn("/droppey-mind/", "Droppey Mind", "ghost")}</div></div></section></main>"""
    p = os.path.join(OUT, "404.html")
    open(p, "w").write(h + body + footer("en"))

# ================================================================== SEO files
def seo_files():
    urls = [("/", "1.0", {"en": "/", "pl": "/pl/"}), ("/pl/", "0.9", {"en": "/", "pl": "/pl/"}), ("/droppey-mind/", "0.9", None),
            ("/pilot/", "0.8", None), ("/about/", "0.6", None), ("/contact/", "0.5", None), ("/privacy/", "0.2", None), ("/terms/", "0.2", None)]
    x = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
    for u, pr, alt in urls:
        x.append(f"  <url><loc>{BASE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority>")
        if alt:
            for k, v in alt.items():
                x.append(f'    <xhtml:link rel="alternate" hreflang="{k}" href="{BASE}{v}"/>')
            x.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/"/>')
        if u in ("/", "/pl/"):
            x.append(f"    <image:image><image:loc>{BASE}/assets/img/hero-2560.jpg</image:loc></image:image>")
            x.append(f"    <image:image><image:loc>{BASE}/assets/img/droplet-1400.png</image:loc></image:image>")
        x.append("  </url>")
    x.append("</urlset>")
    open(os.path.join(OUT, "sitemap.xml"), "w").write("\n".join(x) + "\n")
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
    open(os.path.join(OUT, "CNAME"), "w").write("droppey.com\n")
    open(os.path.join(OUT, ".nojekyll"), "w").write("")
    open(os.path.join(OUT, "site.webmanifest"), "w").write(json.dumps({
        "name": "Droppey", "short_name": "Droppey", "start_url": "/", "display": "browser", "background_color": "#F2F1EE", "theme_color": "#E60008",
        "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
                  {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=2))
    open(os.path.join(OUT, "llms.txt"), "w").write(f"""# Droppey

> Droppey builds Droppey Mind, a secure, safety-first control layer for warehouse floors. It clears every robot move before it happens (permit) and keeps a tamper-evident record after every job (proof), across people, forklifts and robots of any brand. Made in Poland.

- Product: {BASE}/droppey-mind/
- Pilot programme (Poland, warehouses and large-format retail): {BASE}/pilot/
- About: {BASE}/about/
- Contact: {EMAIL}

Status: in development, validated in simulation; now looking for first pilot sites. Droppey does not claim live customer deployments.
""")


REDIRECTS = {"/autonomous-workers/": "/#droplets", "/industries/": "/droppey-mind/", "/pilot-programme/": "/pilot/", "/solutions/": "/droppey-mind/",
    "/merchants/": "/", "/roi-calculator/": "/pilot/", "/investors/": "/about/", "/careers/": "/about/", "/press/": "/about/", "/press-kit/": "/about/",
    "/doctrine/": "/droppey-mind/", "/blog/": "/", "/legal/cookies/": "/privacy/", "/polityka-prywatnosci/": "/privacy/", "/warunki/": "/terms/",
    "/blog/corridor-is-the-new-sidewalk/": "/", "/blog/invisible-cost-hotel-corridor/": "/", "/blog/wroclaw-doctrine/": "/", "/blog/why-wroclaw/": "/",
    "/blog/autonomous-workforce-os/": "/droppey-mind/", "/blog/what-is-autonomous-workforce-os/": "/droppey-mind/", "/blog/one-brain-five-bodies/": "/droppey-mind/",
    "/blog/bundled-monthly-is-the-model/": "/pilot/"}

def redirects():
    for old, new in REDIRECTS.items():
        u = BASE + new
        write(old, f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved — Droppey</title><link rel="canonical" href="{u}"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0; url={new}"><script>location.replace("{new}"+location.hash)</script></head><body><p>This page has moved: <a href="{new}">{u}</a></p></body></html>""")

if __name__ == "__main__":
    home_en(); mind(); pilot(); about(); contact(); home_pl(); notfound()
    legal("/privacy/", "Privacy policy — Droppey", "How droppey.com handles personal data: no cookies, no tracking, and what happens when you contact us.", "Privacy policy", PRIVACY)
    legal("/terms/", "Terms of use — Droppey", "Terms of use for droppey.com: what the content means, intellectual property and liability.", "Terms of use", TERMS)
    seo_files(); redirects()
    print("built")

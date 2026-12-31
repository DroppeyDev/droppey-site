from pathlib import Path
import subprocess
from string import Template

template = Template("""<!doctype html>
<html lang="$lang">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Droppey Mind — $soon</title>
<meta name="description" content="$description">
<link rel="icon" href="/favicon.svg">
<link rel="canonical" href="https://droppey.com/$root">
<link rel="stylesheet" href="/assets/launch.css">
<script defer src="/assets/launch.js"></script>
</head>
<body>
<header>
<img src="/assets/wordmark.svg" alt="Droppey" width="172">
<nav><a href="/" lang="en" aria-current="$en">EN</a><a href="/pl/" lang="pl" aria-current="$pl">PL</a></nav>
<a class="contact" href="mailto:ayodeji@droppey.com">$contact <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10"/></svg></a>
</header>
<main>
<div class="art"><canvas aria-hidden="true"></canvas></div>
<section>
<div class="name"><img src="/favicon.svg" width="25" alt="">Droppey Mind</div>
<h1>$headline<span>.</span></h1>
<p>$description</p>
<button id="watch" aria-haspopup="dialog"><i></i>$watch <small>01:06</small></button>
</section>
</main>
<footer>
<div><b></b>$soon</div>
<button id="motion" data-play="$play" data-pause="$pause" aria-label="$pause"><i></i></button>
</footer>
<dialog aria-label="Droppey Mind">
<button id="close" aria-label="$close">×</button>
<video controls playsinline preload="none" src="/assets/mind-film.mp4"></video>
<div>$caption</div>
</dialog>
</body>
</html>
""")
en = dict(lang='en',root='',en='page',pl='false',contact='Get in touch',soon='Coming soon',
          headline='Robots ask first.<br>People never <br>have to',
          description='In our warehouse simulation, Droppey Mind decides which robot moves next. People always go first.',
          watch='Watch the film',play='Play animation',pause='Pause animation',close='Close',caption='Concept film · Simulation')
pl = dict(lang='pl',root='pl/',en='false',pl='page',contact='Kontakt',soon='Już wkrótce',
          headline='Roboty pytają<br>o zgodę. <br>Ludzie nie muszą',
          description='W symulacji sprawdzamy, jak Droppey Mind koordynuje ruch robotów w magazynie i daje pierwszeństwo ludziom.',
          watch='Zobacz film',play='Włącz animację',pause='Zatrzymaj animację',close='Zamknij',caption='Film koncepcyjny · Symulacja')
for name in subprocess.check_output(['git','ls-files','*.html'],text=True).splitlines():
    Path(name).write_text(template.substitute(pl if name.startswith('pl/') else en))

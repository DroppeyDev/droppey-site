from pathlib import Path
import subprocess

for path in subprocess.check_output(['git','ls-files','*.html'],text=True).splitlines():
    lang, title = ('pl', 'Już wkrótce') if path.startswith('pl/') else ('en', 'Coming soon')
    Path(path).write_text(f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Droppey — {title}</title>
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/assets/fonts/fonts.css">
<style>
@font-face {{font-family:"DM Mono";src:url("/assets/fonts/dm-mono.ttf") format("truetype");font-display:swap}}
body {{margin:0;min-height:100svh;display:grid;place-items:center;background:#0A0A0A;color:#F5F1EA;text-align:center}}
img {{width:clamp(154px,17vw,244px)}}
h1 {{font:700 clamp(30px,8.5vw,110px)/1.08 Syne,sans-serif;letter-spacing:-.04em;margin:clamp(32px,5vh,56px) 0 24px}}
span {{color:#E8000D}}
a {{display:inline-block;padding:12px;color:#F5F1EA;font:clamp(15px,1.3vw,19px) "DM Mono",monospace;text-decoration-color:#E8000D;text-underline-offset:7px}}
a:hover,a:focus-visible {{text-decoration-thickness:3px}}
</style>
</head>
<body>
<main>
<img src="/assets/wordmark.svg" alt="Droppey">
<h1>{title.split()[0]} <span>{title.split()[1]}.</span></h1>
<a href="mailto:info@droppey.com">info@droppey.com</a>
</main>
</body>
</html>
""")

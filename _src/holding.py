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
<style>
body {{margin:0;min-height:100svh;display:grid;place-items:center;background:#f4f2ee;color:#151515;text-align:center;font-family:Arial,sans-serif}}
img {{width:clamp(150px,18vw,220px);filter:brightness(.08)}}
h1 {{font-size:clamp(36px,5vw,68px);font-weight:500;letter-spacing:-.055em;margin:36px 0 20px}}
a {{color:#ae0010;font-size:18px;text-underline-offset:5px}}
</style>
</head>
<body>
<main>
<img src="/assets/wordmark.svg" alt="Droppey">
<h1>{title}</h1>
<a href="mailto:info@droppey.com">info@droppey.com</a>
</main>
</body>
</html>
""")

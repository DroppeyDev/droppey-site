from pathlib import Path
import subprocess
template = """<!doctype html>
<html lang="LANG">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Droppey — TITLE</title>
<link rel="icon" href="/favicon.svg">
<link rel="canonical" href="https://droppey.com/ROOT">
<style>
*{box-sizing:border-box}body{margin:0;background:#090909;color:#fff;font:16px Arial,sans-serif}
video,body:before{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
body:before{content:"";z-index:-1;background:linear-gradient(#0009,transparent 30%,transparent 42%,#0007 65%,#000e)}
main{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(24px,4vw,70px) 5vw;gap:100px}
header,footer{display:flex;align-items:center;justify-content:space-between}
img{width:clamp(132px,15vw,230px)}a{color:inherit;text-decoration:none;padding:12px 0}a:hover{text-decoration:underline}
header a,p{font-size:13px;letter-spacing:.13em}p{display:flex;align-items:center;gap:12px;text-transform:uppercase}
p:before{content:"";width:8px;height:8px;background:#ff5146;border-radius:50%}
h1{font-size:clamp(42px,10.4vw,180px);letter-spacing:-.07em;font-weight:500;line-height:1;margin:20px 0 4vh}
button{color:white;background:#0004;border:1px solid #fff8;border-radius:100%;width:46px;height:46px;cursor:pointer;font-size:16px}
footer a{border-bottom:1px solid #fff7}
@media(max-width:650px){h1{font-size:13vw}video{object-position:55% center}main{padding:24px 6vw 36px}}
</style>
<video muted playsinline loop poster="/assets/poster.webp" aria-hidden="true"></video>
<main>
<header><img src="/assets/wordmark.svg" alt="Droppey"><a href="OTHER">SWITCH</a></header>
<section><p>Droppey Mind</p><h1>TITLE</h1>
<footer><a href="mailto:ayodeji@droppey.com">CONTACT ↗</a><button type="button" hidden aria-label="PAUSE">Ⅱ</button></footer></section>
</main>
<script>
const v=document.querySelector('video'), b=document.querySelector('button');
function sync(){b.hidden=false;b.textContent=v.paused?'▶':'Ⅱ';b.setAttribute('aria-label',v.paused?'PLAY':'PAUSE')}
v.onplaying=v.onpause=sync;
b.onclick=()=>v.paused?v.play():v.pause();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 v.src='/assets/hero.mp4';v.play().catch(()=>{});
}
</script>
</html>
"""
for name in subprocess.check_output(['git','ls-files','*.html'],text=True).splitlines():
    pl=name.startswith('pl/')
    values=['pl','Wkrótce.','pl/','/','EN','Kontakt','Odtwórz','Pauza'] if pl else ['en','Coming soon.','','/pl/','PL','Get in touch','Play film','Pause film']
    html=template
    for key,value in zip('LANG TITLE ROOT OTHER SWITCH CONTACT PLAY PAUSE'.split(),values):
        html=html.replace(key,value)
    Path(name).write_text(html)
Path('llms.txt').write_text('# Droppey Mind\n\nComing soon. https://droppey.com/\n')
Path('sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://droppey.com/</loc></url><url><loc>https://droppey.com/pl/</loc></url></urlset>\n')

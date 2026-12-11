from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = "/home/claude/render/"
O = "/home/claude/site/assets/img/"

hero = Image.open(R + "hero_n.png").convert("RGB")
for w in (960, 1600, 2560):
    im = hero if w == 2560 else hero.resize((w, round(w * 1440 / 2560)), Image.LANCZOS)
    im.save(O + f"hero-{w}.webp", quality=80, method=6)
    im.save(O + f"hero-{w}.avif", quality=55)
    if w in (1600, 2560):
        im.save(O + f"hero-{w}.jpg", quality=82, progressive=True, optimize=False)

dr = Image.open(R + "droplet_n.png").convert("RGBA")
for w in (900, 1400):
    im = dr if w == 1400 else dr.resize((w, w), Image.LANCZOS)
    im.save(O + f"droplet-{w}.webp", quality=84, method=6)
    im.save(O + f"droplet-{w}.png")

print("images ok")
td = Image.open(R + "topdown_n.png").convert("RGB")
for w in (1200, 2000):
    im = td.resize((w, round(w * 1250 / 2000)), Image.LANCZOS)
    im.save(O + f"floor-{w}.webp", quality=82, method=6); im.save(O + f"floor-{w}.avif", quality=60)
td.resize((1200, 750), Image.LANCZOS).save(O + "floor-1200.jpg", quality=84, progressive=True)
print("floor ok")

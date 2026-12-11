from PIL import Image, ImageDraw, ImageFont

# Face screen: near-black with two white "smile" eyes (from the Droppey logo mark)
W, H = 512, 384
im = Image.new("RGB", (W, H), (8, 8, 10))
d = ImageDraw.Draw(im)
for cx in (W * 0.33, W * 0.67):
    # quadratic-ish arc: draw a thick lower arc
    box = [cx - 62, H * 0.30, cx + 62, H * 0.30 + 124]
    d.arc(box, start=20, end=160, fill=(255, 255, 255), width=22)
im.save("screen.png")

# Front badge: "D." in white with red dot on black
B = Image.new("RGB", (512, 512), (10, 10, 12))
f = ImageFont.truetype("Syne.ttf", 330)
try:
    f.set_variation_by_axes([800])
except Exception:
    pass
db = ImageDraw.Draw(B)
db.text((70, 40), "D", font=f, fill=(245, 245, 245))
db.ellipse([350, 330, 430, 410], fill=(230, 0, 8))
B.save("badge.png")
print("ok")

# Planche d'aperçu de tous les sprites : python apercu.py dossier sortie.png
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(sys.argv[1], '*.webp')))
W, s = 8, 140
sheet = Image.new('RGBA', (W * s, max(1, (len(fs) + W - 1) // W) * (s + 16)), (60, 40, 30, 255))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(fs):
    im = Image.open(f); im.thumbnail((s - 14, s - 14))
    x, y = (i % W) * s, (i // W) * (s + 16)
    sheet.paste(im, (x + 7, y + 7), im)
    d.text((x + 6, y + s), os.path.basename(f)[:-5], fill=(255, 230, 200))
sheet.save(sys.argv[2])

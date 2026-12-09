# Regénère js/sprites-manifest.js à partir des images présentes dans assets/sprites et assets/fonds.
# Usage (depuis le dossier SHOUZY-GAMES) : python outils/manifeste.py
import os, json
base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = {}
for dossier, prefixe in (('assets/sprites', ''), ('assets/fonds', 'fond-')):
    d = os.path.join(base, dossier)
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        nom, ext = os.path.splitext(f)
        if ext.lower() in ('.webp', '.png', '.jpg', '.svg'):
            cle = nom if nom.startswith(prefixe) else prefixe + nom
            m[cle] = dossier + '/' + f
js = '/* généré par outils/manifeste.py : liste des images disponibles */\nwindow.SZ = window.SZ || {};\nSZ.SPRITES = ' + json.dumps(m, ensure_ascii=False, indent=0) + ';\n'
open(os.path.join(base, 'js', 'sprites-manifest.js'), 'w', encoding='utf-8').write(js)
print(len(m), 'images')

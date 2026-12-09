# Découpe une planche d'autocollants générée sur fond magenta (#FF00FF) en sprites WebP détourés.
# Usage : python decoupe.py planche.png dossier_sortie nom1,nom2,nom3,... [taille_max]
# Les objets sont repérés automatiquement (composantes connexes), puis rangés ligne par ligne.
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

args = [a for a in sys.argv[1:] if not a.startswith('--')]
sans_contour = '--sans-contour' in sys.argv   # retire le contour blanc « autocollant » (objets de décor)
src, dst, noms = args[0], args[1], args[2].split(',')
taille_max = int(args[3]) if len(args) > 3 else 512
os.makedirs(dst, exist_ok=True)

im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
r, g, b = im[..., 0], im[..., 1], im[..., 2]
m = np.clip(np.minimum(r, b) - g, 0, 1)          # « magenta-ité »
fond = np.clip((m - 0.30) / (0.75 - 0.30), 0, 1)
alpha = 1 - fond
exces = np.clip(np.minimum(r, b) - g, 0, None) * (1 - alpha * 0.0)
out = im.copy()
# retire le reflet magenta sur les bords antialiasés
bord = (alpha > 0.02) & (alpha < 0.98)
out[..., 0] = np.where(bord, r - exces * 0.9, r)
out[..., 2] = np.where(bord, b - exces * 0.9, b)
out[..., 1] = np.where(bord, g + exces * 0.2, g)

if sans_contour:
    # pixels blancs/gris très clairs reliés à l'extérieur sans traverser le trait brun : c'est le contour d'autocollant
    clair = (im.min(axis=2) > 0.80) & ((im.max(axis=2) - im.min(axis=2)) < 0.16)
    passage = clair | (alpha < 0.5)
    labp, _ = ndimage.label(passage)
    bords = set(np.unique(np.concatenate([labp[0], labp[-1], labp[:, 0], labp[:, -1]]))) - {0}
    exterieur = np.isin(labp, list(bords))
    exterieur = ndimage.binary_dilation(exterieur & clair, iterations=1) & (clair | (alpha < 0.5)) | exterieur
    alpha = np.where(exterieur, 0.0, alpha)
    alpha = ndimage.gaussian_filter(alpha, 0.7) * (alpha > 0) + 0 * alpha
masque = alpha > 0.5
masque = ndimage.binary_closing(masque, iterations=3)
masque = ndimage.binary_fill_holes(masque)
# relie les petits morceaux voisins (gouttes, étincelles) à leur objet
lien = ndimage.binary_dilation(masque, iterations=max(6, im.shape[0] // 120))
lab, n = ndimage.label(lien)
objs = ndimage.find_objects(lab)
aires = ndimage.sum(masque, lab, range(1, n + 1))
cands = [(i + 1, objs[i], aires[i]) for i in range(n) if aires[i] > (im.shape[0] * im.shape[1]) * 0.0015]
cands.sort(key=lambda c: -c[2])
cands = cands[:len(noms)]
if len(cands) < len(noms):
    print('ATTENTION :', len(cands), 'objets trouvés pour', len(noms), 'noms')
# tri en lignes : on regroupe par centre vertical
info = []
for lid, sl, a in cands:
    cy = (sl[0].start + sl[0].stop) / 2; cxx = (sl[1].start + sl[1].stop) / 2
    info.append((lid, sl, cy, cxx))
info.sort(key=lambda t: t[2])
lignes, cur = [], []
h_moy = np.mean([t[1][0].stop - t[1][0].start for t in info]) if info else 1
for t in info:
    if cur and abs(t[2] - np.mean([c[2] for c in cur])) > h_moy * 0.55:
        lignes.append(cur); cur = []
    cur.append(t)
if cur: lignes.append(cur)
ordre = [t for l in lignes for t in sorted(l, key=lambda t: t[3])]

rgba = np.dstack([out, alpha])
# --grille : planche en grille régulière (4 x 4…) dont les objets se touchent presque : une case = un objet
if '--grille' in sys.argv:
    cote = int(round(len(noms) ** 0.5)); H_, W_ = masque.shape
    lab = np.zeros(masque.shape, dtype=np.int32); ordre = []
    for k in range(len(noms)):
        r_, c_ = divmod(k, cote)
        ys, xs = slice(r_ * H_ // cote, (r_ + 1) * H_ // cote), slice(c_ * W_ // cote, (c_ + 1) * W_ // cote)
        cel = masque[ys, xs] | (alpha[ys, xs] > 0.02)
        # morceaux coupés au bord de la case et petits : ils viennent de l'objet voisin (fumée, miettes)
        lc, nc = ndimage.label(cel)
        if nc > 1:
            ai = ndimage.sum(cel, lc, range(1, nc + 1)); grand = ai.max()
            for j in range(nc):
                z = lc == j + 1
                touche = z[0].any() or z[-1].any() or z[:, 0].any() or z[:, -1].any()
                if touche and ai[j] < grand * 0.15: cel = cel & ~z
        lab[ys, xs] = np.where(cel, k + 1, 0)
        ordre.append((k + 1, (ys, xs), 0, 0))
for nom, (lid, sl, cy, cxx) in zip(noms, ordre):
    zone = (lab == lid)
    a = np.where(zone, alpha, 0)
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    pad = 6
    y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
    y1, x1 = min(im.shape[0], y1 + pad), min(im.shape[1], x1 + pad)
    crop = rgba[y0:y1, x0:x1].copy()
    crop[..., 3] = a[y0:y1, x0:x1]
    img = Image.fromarray((crop.clip(0, 1) * 255).astype(np.uint8), 'RGBA')
    bb = img.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if bb: img = img.crop(bb)
    w, h = img.size
    s = min(1, taille_max / max(w, h))
    if s < 1: img = img.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    img.save(os.path.join(dst, nom + '.webp'), 'WEBP', quality=88, method=6)
    print(nom, img.size)

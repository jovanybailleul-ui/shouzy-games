# Shou'zy Games

Six mini-jeux gourmands et pédagogiques avec Chou'zy, la toque vivante (SAE 301, MMI Troyes) :
l'atelier de Chou'zy (pâtisserie façon Adibou), mémoire gourmande, Chou'zy Crush, cookie créatif, tour gourmande, assiette équilibrée.

## Lancer le jeu

HTML, CSS et JavaScript sans compilation. Il suffit de servir le dossier avec n'importe quel petit serveur web, par exemple :

```
npx serve .
```

ou `python -m http.server 5640`, puis ouvrir http://localhost:5640. Pensé d'abord pour la tablette (scène 1600 × 900 mise à l'échelle).

## Organisation

- `index.html` : la page ; `js/core.js` (scène, sons, sauvegarde), `js/fx.js` (particules), `js/mascotte.js` (Chou'zy), `js/decor.js` et `js/meubles3d.js` (four et frigo 3D, three.js), `js/fluide.js` (la pâte simulée), `js/donnees.js` (ingrédients, recettes, textes pédagogiques), `js/jeux/*.js` (un fichier par jeu).
- `assets/sprites` : images des objets (générées avec Tripo), `assets/fonds` : décors, `assets/3d` : modèles du four et du frigo.
- `outils/decoupe.py` : découpe une planche d'images sur fond magenta en sprites (`--grille` pour une grille 4 × 4) ; `outils/manifeste.py` régénère `js/sprites-manifest.js` après un ajout d'image.

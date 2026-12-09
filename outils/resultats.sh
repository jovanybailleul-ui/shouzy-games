#!/bin/sh
# Découpe les planches « res-<recette>.png » (16 résultats par recette) en sprites res-<recette>-<issue>.webp
G="${1:-/c/Users/jovan/AppData/Local/Temp/claude/s/111406860393/scratchpad/shouzy-tripo/gen}"
cd "$(dirname "$0")/.."
for f in "$G"/res-*.png; do
  r=$(basename "$f" .png | sed 's/^res-//')
  noms=$(for k in ok brule cru plat deborde friable sec omelette gras piquant poivre sale sucre beurk fade liquide; do printf "res-%s-%s," "$r" "$k"; done | sed 's/,$//')
  python outils/decoupe.py "$f" assets/sprites "$noms" 400 --grille > /dev/null 2>&1 && echo "découpé : $r"
done
python outils/manifeste.py | tail -1

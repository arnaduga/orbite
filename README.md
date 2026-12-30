# Orbite

Minuteur de concentration ludique : chaque minute de travail fait évoluer une planète en pixel art.
Un seul fichier (`index.html`), sans backend ni build. Seules les polices viennent de Google Fonts.

## Lancer
Ouvrir `index.html`, ou servir le dossier : `python3 -m http.server`.

## Règles
- Modes : Pomodoro (réglable), compte à rebours, chronomètre.
- 1 minute de travail = 1 min d'évolution et 1 poussière. Une planète a 6 stades et se termine à 300 min.
- Terminée, elle entre dans la collection et reste affichée jusqu'à confirmation du redémarrage.
- Chaque projet garde une progression séparée par planète.
- Mode strict : quitter la page plus de 10 s ou abandonner détruit la planète non terminée.
- 16 planètes : 3 gratuites, les autres de 100 à 1500 poussières (tableau `SEEDS`).

## Mode dev
Ajouter `#dev` à l'adresse, ou toucher 5 fois le titre. Données séparées (`orbite-v1-dev`).

## Tests et aperçu

```    
    node scripts/preview.js                                  # planche de tous les stades : apercu.png
    pip install playwright && playwright install chromium
    python3 tests/test_app.py
```

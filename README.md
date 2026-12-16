# Académie AVI — page de vente

Page statique sans build (HTML + CSS + JS), sur le modèle de nos pages clients.

- `index.html` — la page ; `merci.html` — confirmation (« on t'appelle dans moins de 10 minutes ») ; `legal.html` — mentions
- `reglages.js` — Supabase, vidéo, témoignages, pixels, entrée gratuite ou payante : **tout ce qui se règle est là**
- `avi.css` — charte relevée sur les 12 captures du client (`../sources-brutes-captures-DA/`) : fond #0B0D0C, vert menthe #74DDA6, bouton en dégradé, une couleur par étape, Outfit + Inter en local
- `page.js` / `merci.js` — comportement
- `img/` — visuels découpés dans les captures (provisoires, petite définition) : [À FOURNIR : les originaux]

Parcours : bouton → fenêtre (prénom, e-mail, WhatsApp, case) → lead enregistré dans Supabase,
il tombe dans les **Leads du jour** du CRM → `merci.html?lead=…`. Entrée gratuite, aucun paiement.

Aperçu : `python3 -m http.server 8280 --bind 127.0.0.1` puis http://127.0.0.1:8280

Ce qu'il reste à fournir : `../A-COMPLETER.md`.

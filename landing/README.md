# Landing page apiviz.fr

Page d'accueil publique d'apiviz, servie par le Worker Cloudflare `apiviz-landing` sur `apiviz.fr` (et `www.apiviz.fr`, redirigé vers `apiviz.fr`).

- `public/index.html` : la page, en un seul fichier (styles, scripts, logo apiviz inclus).
- `src.js` : redirection `www` → domaine nu, puis fichiers de `public/`.
- `wrangler.jsonc` : Worker et domaines.

Publier : Actions › « Mise en ligne de la landing » › Run workflow (ou, à la main, `cd landing && npx wrangler@4 deploy`).
Boutons « Créer mon compte » et « Se connecter » : `https://app.apiviz.fr/` (constante `APP_URL` en bas de `public/index.html`).
`public/api-compagnon.js` est une copie de `api-compagnon.js` (racine du dépôt) : la recopier quand API change.
Photos : Unsplash (licence Unsplash, usage commercial libre), en WebP dans `public/img/`.


## Offres (depuis le 1er déc. 2026)
La liste des offres n'est pas écrite dans `public/index.html` : le Worker (`src.js`) la lit dans la table `offres` de la base de production (clé publique, variables de `wrangler.jsonc`) et la place dans `#offres-liste`. Changer un prix ou un avantage = changer la base ; apiviz.fr suit en 10 minutes au plus.

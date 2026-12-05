# Architecture d'Apiviz : vue d'ensemble et carte du code

Ce document répond à « qu'est-ce qui tourne où, et où est le code de quoi ». Le détail de chaque mécanisme est dans
[TECHNIQUE.md](TECHNIQUE.md), la méthode de travail dans [PROCESSUS.md](PROCESSUS.md), les tables dans
[MODELE_DE_DONNEES.md](MODELE_DE_DONNEES.md). Un test (`tests/unitaires/documentation.test.mjs`) vérifie que chaque
script chargé par `index.html`, chaque domaine de `src/domaines/`, chaque fonction serveur et chaque action GitHub est
cité ici.

## 1. Les composants

```mermaid
flowchart LR
  U[Apiculteur<br>téléphone ou ordinateur] -->|HTTPS| CF[Cloudflare Workers<br>app.apiviz.fr / recette.apiviz.fr<br>fichiers statiques]
  U -.->|appli iPhone / Android<br>Capacitor, mêmes fichiers embarqués| SB
  CF --> U
  U -->|supabase-js, clé publique| SB[(Supabase<br>Postgres + Auth + Stockage)]
  U -->|appel avec le jeton| FN[Fonctions serveur<br>supabase/functions/]
  FN --> SB
  FN --> CL[Claude<br>assistant API, lecture de factures et de carnets]
  FN --> ST[Stripe<br>paiement]
  FN --> BR[Brevo<br>e-mails]
  ST -->|webhook| FN
  GH[GitHub Actions] -->|Mise en ligne| CF
  GH -->|migrations| SB
  GH -->|tâches de nuit| FN
  GH -->|sauvegarde chiffrée| R2[(Cloudflare R2)]
  U --> IGN[IGN : carte et adresses]
  U --> OM[Open-Meteo : météo]
```

| Composant | Technologie | Où dans le dépôt |
|---|---|---|
| Application | PWA en JavaScript sans framework ni étape de compilation ; HTML, CSS, scripts classiques + modules ES | racine, `src/`, `styles/` |
| Hébergement web | Cloudflare Workers (fichiers statiques) ; GitHub Pages en secours | `wrangler.jsonc`, `.github/workflows/mise-en-ligne.yml` |
| Applications mobiles | Capacitor 8 (`fr.apiviz.app`), mêmes fichiers que le site, mises à jour sans passer par les stores (`@capgo/capacitor-updater`) | `android/`, `ios/`, `capacitor.config.json`, `plateforme.js`, `mise-a-jour-appli.js`, [MOBILE.md](MOBILE.md) |
| Base de données | Supabase Postgres, protection par ligne (RLS) par exploitation | `migrations/`, [MODELE_DE_DONNEES.md](MODELE_DE_DONNEES.md) |
| Connexion | Supabase Auth (e-mail et mot de passe, réinitialisation par e-mail) | `app.js`, `supabase/modeles-auth/` |
| Fichiers | Supabase Storage : `photos-visites` (photos), `factures` (privé) | `photos.js`, `src/domaines/finances/` |
| Fonctions serveur | Supabase Edge Functions (Deno, TypeScript + modules JS testés) | `supabase/functions/` |
| Hors ligne | Service worker (coquille) + IndexedDB (données et file d'envoi) | `sw.js`, `offline.js`, `src/donnees/file.js` |
| Site vitrine | Worker Cloudflare `apiviz-landing` sur apiviz.fr | `landing/` |
| Automatisation | GitHub Actions | `.github/workflows/` (§ 6) |

## 2. Environnements

| | Production | Recette |
|---|---|---|
| Adresse | https://app.apiviz.fr | https://recette.apiviz.fr |
| Projet Supabase | `Apiviz` (`xkucyqzlqfeyuomrtjbu`), vraies données | `Apiviz-test` (`zaaaiqyhxehvgowlgztx`), données fictives |
| Configuration | `config.js` (racine) | `environnements/recette/config.js` et `manifest.webmanifest` |
| Repère git | étiquette `deploiement` | étiquette `recette` |
| Repère visuel | aucun | étiquette « RECETTE » en haut de l'écran (classe `recette` sur `<html>`) |

Un seul code : `scripts/assembler-site.sh` publie la racine en production et la même version avec
`environnements/recette/` dans `/recette/`. Des garde-fous empêchent la base de recette d'arriver en production et
inversement. Dans le navigateur, la version publiée se lit dans `<meta name="apidoo-version">` (`apidoo-<date>-<commit>`,
préfixe `recette-` en recette). Les anciens noms `apidoo`, `apidoo-test` désignent les mêmes projets
(`Apiviz`, `Apiviz-test`) : le projet s'appelait Apidoo jusqu'en novembre 2026, d'où les clés `apidoo-*` dans le code.

## 3. Comment l'application démarre et affiche un écran

1. `index.html` charge supabase-js (CDN), puis tous les scripts en `defer`, exécutés dans l'ordre du document :
   `src/passerelle.js` (module qui expose `window.Regles` et `window.Noyau`), `plateforme.js`, `mise-a-jour-appli.js`,
   `config.js`, puis les scripts classiques de la racine (§ 4.1), et enfin `src/main.js` (module) qui enregistre les
   écrans dans le noyau.
2. `app.js` lit les données (`loadAll`, par tranches de 1 000 lignes) dans l'état global `S` et garde une copie locale
   pour le hors ligne.
3. `render()` d'`app.js` affiche `Noyau.ecran(S.route)` : chaque écran est déclaré une seule fois dans
   `src/domaines/<domaine>/ecrans.js` (`{ id, titre, rubrique, rendu }`). Les modules complètent le rendu par des
   **crochets** (`avantRendu`, `apresRendu`, `avantCoquille`, `apresCoquille`, `src/noyau/crochets.js`).
4. Un clic sur un élément `data-act="nom"` appelle `ACT[nom]` (répartiteur d'`app.js`) ; les écrans migrés déclarent
   leurs actions par `src/noyau/actions.js`. Le rôle « lecteur » ne peut lancer que les actions de la liste blanche
   `ACTIONS_LECTEUR`.
5. Une saisie part par la **file d'envoi** (`offline.js`, règles pures dans `src/donnees/file.js`) : appliquée tout de
   suite à l'écran, envoyée au serveur dès que le réseau le permet, mise en quarantaine ou en conflit si le serveur la
   refuse. Les écritures importantes passent par des fonctions SQL atomiques (`creer_visite`, `creer_vente`,
   `enregistrer_achat`…).
6. Chaque requête porte l'en-tête `x-exploitation` : la RLS ne laisse voir et écrire que l'exploitation choisie, dont
   l'utilisateur doit être membre (rôles `responsable`, `membre`, `lecteur`).

Pourquoi deux styles de code ? `app.js` (le cœur d'origine) a été reconstitué en novembre 2026 à partir d'une version
minifiée ; le code neuf va dans `src/` (modules ES, règles pures testées). La migration se fait écran par écran
(itération IT-03, [ROADMAP/03_ARCHITECTURE_CIBLE.md](ROADMAP/03_ARCHITECTURE_CIBLE.md)).

## 4. Carte du code

### 4.1 Scripts de la racine (ordre de chargement d'`index.html`)

| Fichier | Objet global | Rôle |
|---|---|---|
| `plateforme.js` | `Plateforme` | Seul fichier qui sait si l'on tourne dans le site ou dans l'appli Android / iOS |
| `mise-a-jour-appli.js` | — | Mise à jour des applis mobiles sans passer par les stores (rien dans le site) |
| `config.js` | `APIDOO` | Adresse et clé publique Supabase de l'environnement |
| `mouvement.js` | `Mouvement` | Animations du logo, du symbole et d'API |
| `app.js` | `S`, `sb`, `ACT`… | Cœur : données, `render()`, `shell()`, formulaires, actions |
| `photos.js` | `PH` | Photos de visite, de colonie et de rucher, réduction, envoi différé |
| `registre.js` | `RG` | Registre d'élevage, impression, export ; section Traitement de la visite (catalogue, fin contrôlée, v5.94) |
| `rappels.js` | `RP` | Rappels |
| `visites-groupees.js` | `VR` | Visite de plusieurs ruches d'un coup |
| `etiquettes.js` | `ET` | Étiquettes de pots |
| `exploitations.js` | `EX` | Plusieurs exploitations, membres, invitations, droits |
| `ux.js` | `UX` | Fiche ruche, visite, ventes, carte |
| `offline.js` | `HL` | Hors ligne : stockage IndexedDB et file d'envoi |
| `v3.js` | `V3` | Colonie, varroa, récolte, livraison, recherche |
| `nav4.js` | `N4` | Navigation, liste des ruchers |
| `meteo.js` | `MT` | Météo et créneaux de visite par rucher |
| `api-compagnon.js` | `<api-compagnon>` | Le compagnon API (élément graphique) |
| `alveoles.js` | `AL` | Interface Alvéoles, rubriques, fiche rucher |
| `voix.js` | `VX` | Visite à la voix |
| `ergonomie.js` | `ER` | Gestion en blocs, recherche, brouillons, annulation, raccourcis |
| `essentiels.js` | `ES` | Météo par heure, réglages en blocs, registre complet, factures, conseils du mois |
| `tournee.js` | `TN` | Tournée en parcours |
| `demarrage.js` | — | Prise en main, premier rucher, guide de démarrage |
| `accueil.js` | — | Accueil (bonjour, priorité du jour, chiffres, ruchers, à faire) |
| `transitions.js` | — | Transitions entre écrans |
| `navigation.js` | — | Navigation par catégories (barre du bas, volet Menu, menu latéral) |
| `compact.js` | — | Écrans compacts (menu latéral, accueil sur ordinateur) |
| `navigation-ordi.js` | — | Menu latéral repliable et recherche Ctrl K sur ordinateur |
| `agenda-mois.js` | — | Agenda en calendrier (mois, semaine) |
| `calendrier.js` | — | Sélecteur de date maison pour tous les champs date |

Autres fichiers de la racine : `index.html` (coquille), `sw.js` (service worker), `manifest.webmanifest`,
`commande.html` (page publique de commande de miel), `confidentialite.html` (politique publiée), `qrcode.js`
(bibliothèque QR, chargée à la demande), logos et icônes (`*.svg`, `icone-*.png`), `schema.sql` (obsolète, renvoie à
`migrations/`).

### 4.2 Noyau et domaines (`src/`)

| Dossier | Contenu |
|---|---|
| `src/passerelle.js` | Pont provisoire entre modules ES et scripts classiques (`window.Regles`, `window.Noyau`) |
| `src/main.js` | Enregistre les écrans et leurs actions dans le noyau (chargé en dernier) |
| `src/noyau/` | `routeur.js` (table des écrans), `crochets.js`, `actions.js`, `gabarit.js` (habillage commun des écrans, onglets `SUJETS`), `historique.js` (retour arrière), `glisser.js` (feuilles du bas), `choisir.js` (liste de choix), `erreurs.js` (journal d'erreurs vers la base), `format.js` (formats) |
| `src/donnees/file.js` | Règles pures de la file d'envoi hors ligne v2 |
| `src/domaines/index.js` | Liste des écrans par domaine |

Chaque domaine a son `ecrans.js` (déclaration des écrans) et, le plus souvent, un `regles.js` (fonctions pures, sans
navigateur ni base, testées dans `tests/unitaires/`) :

| Domaine | Ce qu'il couvre |
|---|---|
| `src/domaines/accueil/` | Accueil, feuille du bouton API |
| `src/domaines/agenda/` | Agenda, sortie au rucher |
| `src/domaines/assistant/` | Assistant API : questions, historique, écoute, voix, conseils du jour |
| `src/domaines/colonies/` | Fiche colonie, tableau, reines et lignée, hivernage, suivi, contenants, assemblage |
| `src/domaines/compte/` | Compte, profil, arrivée, offre et gouttes, notifications, mes données et suppression, reprise d'un carnet, synchronisation, rubriques affichées |
| `src/domaines/equipe/` | Fil d'équipe, saison, bilan de saison |
| `src/domaines/finances/` | Dépenses, achats, factures (dont lecture par API), associés |
| `src/domaines/materiel/` | Catalogue, inventaire, courses |
| `src/domaines/meteo/` | Écrans et règles météo |
| `src/domaines/photos/` | Espace photos, règles de rattachement |
| `src/domaines/production/` | Récoltes, lots, mise en pots, produits, traçabilité |
| `src/domaines/registre/` | Registre et déclaration |
| `src/domaines/retours/` | Sons, vibrations, jalons de la saison |
| `src/domaines/ruchers/` | Fiche rucher, déplacements, comparaison, QR de rucher, vue tableau |
| `src/domaines/sante/` | Varroa (comptages, seuils), signes sanitaires ; `produits-sanitaires.js` : catalogue des médicaments contre le varroa et contrôle de la fin du traitement (v5.94) |
| `src/domaines/ventes/` | Ventes, caisse, clients, commandes en ligne, remises, fidélité, vitrine |
| `src/domaines/visites/` | Visite express, brouillon, correction, essaimage, ordre de tournée |

### 4.3 Styles (`styles/`)

`jetons.css` (couleurs, rayons, ombres : à utiliser partout), `composants/`, `polices/` (hébergées), puis des feuilles
numérotées `00-…` à `80-…` dans l'ordre de la cascade. L'ordre des `<link>` d'`index.html` fait foi ; l'assemblage les
regroupe en un seul fichier. Identité visuelle : [CHARTE_GRAPHIQUE.md](CHARTE_GRAPHIQUE.md).

### 4.4 Fonctions serveur (`supabase/functions/`)

| Fonction | Rôle | Appelée par |
|---|---|---|
| `supabase/functions/assistant/` | API répond aux questions sur les données (lecture seule, Claude) | l'application |
| `supabase/functions/lire-facture/` | Lit une facture (photo ou PDF) et propose les lignes d'achat | l'application |
| `supabase/functions/lire-carnet/` | Lit les pages d'un carnet de rucher et propose ruches et visites | l'application |
| `supabase/functions/courriels/` | E-mails demandés par l'application (Brevo) | l'application |
| `supabase/functions/paiement/` | Ouvre la page de paiement ou l'espace client Stripe | l'application |
| `supabase/functions/stripe-webhook/` | Reçoit les notifications Stripe, écrit l'abonnement et les gouttes | Stripe |
| `supabase/functions/rappels/` | Rappels même quand l'application est fermée (Web Push) | action « Rappels » |
| `supabase/functions/nettoyer-stockage/` | Retire les photos orphelines du stockage | action « Nettoyage du stockage » |
| `supabase/functions/supprimer-comptes/` | Efface les comptes à supprimer, prévient les inactifs | action « Suppression des comptes » |

`supabase/functions/sans-jeton.txt` liste celles déployées sans contrôle du jeton (elles se protègent par une clé
partagée ou une signature). Déploiement : action « Fonctions serveur ». Secrets : Supabase › Edge Functions › Secrets,
jamais dans le dépôt. Détail de chacune : [TECHNIQUE.md](TECHNIQUE.md) et [PAIEMENT.md](PAIEMENT.md).

### 4.5 Base de données (`migrations/`)

Fichiers numérotés, uniquement additifs, appliqués par l'action « Mise en ligne » (recette, puis production).
Recréer une base : `000` puis l'ordre de [../migrations/README.md](../migrations/README.md) (**009 avant 008**). L'ordre de
référence est la constante `ORDRE` de `tests/sql/socle.mjs` (une nouvelle migration s'ajoute aussi à
`scripts/rejouer-migrations.mjs` et à `tests/sql/test_appliquer.mjs`). `migrations/releves/` : relevés de structure des vraies
bases. Tables : [MODELE_DE_DONNEES.md](MODELE_DE_DONNEES.md).

### 4.6 Scripts d'outillage (`scripts/`)

| Script | Rôle |
|---|---|
| `assembler-site.sh`, `regrouper.py`, `generer-coquille.py` | Assemblage du site publié (production + recette), regroupement CSS/JS, liste hors ligne et version dans `sw.js` |
| `appliquer-migrations.mjs` | Trouve où en est une base et applique les migrations manquantes (tout ou rien) |
| `controler-structure.mjs`, `rejouer-migrations.mjs`, `socle-supabase.sql` | Contrôles de structure sur un Postgres en mémoire (PGlite) |
| `attendre-verifier.sh` | Attend ou relance « Vérifier » pendant la mise en ligne |
| `essai-restauration.sh` | Restaure une sauvegarde sur une base vide pour la vérifier |
| `demo.mjs` | Charge l'exploitation de démonstration (jamais en production) |
| `evaluer-api.mjs` | Rejoue les 30 questions de référence d'API sur la recette |
| `preparer-mobile.sh`, `embarquer-mobile.sh`, `paquet-mobile.sh` | Fichiers embarqués et paquets de mise à jour des applis mobiles |
| `comparer-ast.js` | Vérifie qu'un reformatage ne change pas le code |

### 4.7 Tests (`tests/`)

| Où | Quoi | Lancer |
|---|---|---|
| `tests/unitaires/` | Règles pures, ton, confidentialité, documentation… (Node, sans dépendance) | `npm test` |
| `tests/sql/` | Chaque migration sur un Postgres en mémoire | `tests/sql/lancer.sh` |
| `tests/etapes_*.txt`, `tests/test_hl.py`, `tests/lancer.sh` | Parcours de bout en bout (Playwright, base Supabase simulée) | `tests/lancer.sh` |
| `tests/assistant/`, `tests/demo/` | Questions de référence d'API, données de démonstration | voir [../tests/README.md](../tests/README.md) |

Tout est lancé par l'action « Vérifier » sur chaque pull request ; la fusion sur `main` est refusée tant qu'elle n'est
pas verte.

## 5. Services externes

| Service | Usage | Réglages | Remarque |
|---|---|---|---|
| Supabase | Base, connexion, fichiers, fonctions serveur | projets `Apiviz`, `Apiviz-test` | offre gratuite (1 Go de fichiers par projet) |
| Cloudflare | Hébergement web (Workers), domaine apiviz.fr, R2 (sauvegardes) | secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | |
| Anthropic (Claude) | Assistant API, lecture de factures et de carnets | secret `ANTHROPIC_API_KEY` par projet Supabase | coût suivi en « gouttes » (1 goutte = 1 centime) |
| Stripe | Abonnements et recharges par carte | `STRIPE_CLE` et secret de webhook, [PAIEMENT.md](PAIEMENT.md) | mode test en recette |
| Brevo | E-mails (confirmation, préavis d'inactivité) | `BREVO_CLE`, `COURRIEL_EXPEDITEUR` | |
| IGN Géoplateforme | Fond de carte et adresses | sans clé | Licence Ouverte, citer « © IGN » |
| Open-Meteo | Météo | sans clé | non commercial seulement : à remplacer avant l'offre payante |
| jsDelivr | supabase-js, qrcode-generator | — | |

La liste des services tiers cités dans le code est contrôlée par `tests/unitaires/confidentialite.test.mjs` contre
[CONFIDENTIALITE.md](CONFIDENTIALITE.md).

## 6. Actions GitHub (`.github/workflows/`)

| Fichier | Nom dans GitHub | Quand | Rôle |
|---|---|---|---|
| `verifier.yml` | Vérifier | chaque pull request et arrivée sur `main` | Tous les tests ; obligatoire pour fusionner |
| `mise-en-ligne.yml` | Mise en ligne | à la main (cible recette ou production) | Contrôles, migrations de la base, assemblage, publication Cloudflare + GitHub Pages |
| `fonctions.yml` | Fonctions serveur | à la main | Déploie `supabase/functions/` sur la cible |
| `landing.yml` | Mise en ligne de la landing | à la main | Publie apiviz.fr |
| `applis-mobiles.yml` | Applis mobiles | à la main, ou PR qui touche aux applis | APK Android et compilation iOS de test |
| `cles-vapid.yml` | Clés VAPID | à la main, une fois par projet | Crée les clés des notifications |
| `sante.yml` | Santé | chaque matin | Sites qui répondent, nouvelles erreurs de l'application |
| `sauvegarde.yml` | Sauvegarde | chaque nuit | Copie chiffrée de la base (et des fichiers le dimanche) vers R2 |
| `rappels.yml` | Rappels | chaque matin | Envoie les rappels par notification |
| `nettoyer-stockage.yml` | Nettoyage du stockage | chaque nuit | Retire les photos orphelines |
| `supprimer-comptes.yml` | Suppression des comptes | chaque nuit | Effacements demandés, comptes inactifs |
| `reveil-supabase.yml` | Réveil Supabase | chaque matin | Évite la mise en pause des projets gratuits |

Secrets et variables : GitHub › Settings › Secrets and variables › Actions. Leur liste et leur rôle sont dans
[PROCESSUS.md](PROCESSUS.md) et [TECHNIQUE.md](TECHNIQUE.md) ; leurs valeurs ne sont jamais écrites dans le dépôt.

## 7. Où trouver la réponse à…

| Question | Où |
|---|---|
| Quel écran correspond à quelle route ? | `src/domaines/*/ecrans.js` (champ `id`) ; arborescence : [ROADMAP/05_UX_UI_ET_NAVIGATION.md](ROADMAP/05_UX_UI_ET_NAVIGATION.md) § 2 |
| Que fait tel bouton ? | chercher son `data-act="…"` puis `ACT.<nom>` (`app.js`) ou la déclaration d'actions de l'écran |
| Quelle fonction SQL est appelée ? | `sb.rpc("<nom>")` dans le code, puis `create or replace function public.<nom>` dans `migrations/` |
| Pourquoi ce choix ? | [TECHNIQUE.md](TECHNIQUE.md), [CHANGELOG.md](CHANGELOG.md) (rechercher la version), fiches [ROADMAP/ITERATIONS/](ROADMAP/ITERATIONS/) |
| Une erreur en production ? | action « Santé », puis `journal_erreurs` dans l'éditeur SQL de Supabase ([PROCESSUS.md](PROCESSUS.md) § Santé) |

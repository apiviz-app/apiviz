# Apiviz

**Apiviz** (anciennement Apidoo) est le carnet de bord et le tableau de pilotage de l'apiculteur : on note au rucher en
moins de deux minutes, même sans réseau, et l'application en déduit ce qu'il faut faire, ce qu'on a produit et ce que
cela rapporte. Un seul code pour le web (application installable, PWA) et les applications iPhone et Android
(Capacitor). Responsable du projet : Pierre-Louis.

> **Tu découvres le projet (personne ou IA) ?** Lis ce fichier, puis [docs/README.md](docs/README.md) (le plan de toute
> la documentation), puis [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). En vingt minutes, tu sais où est chaque chose.
> Les mots du métier et du projet sont dans [docs/GLOSSAIRE.md](docs/GLOSSAIRE.md).

## Adresses

| | Production (vraies données) | Recette (données fictives) |
|---|---|---|
| Application | https://app.apiviz.fr | https://recette.apiviz.fr |
| Base Supabase | `Apiviz` (`xkucyqzlqfeyuomrtjbu`) | `Apiviz-test` (`zaaaiqyhxehvgowlgztx`) |
| Configuration | [`config.js`](config.js) (racine) | [`environnements/recette/`](environnements/recette/) |
| Version en ligne | étiquette git `deploiement` | étiquette git `recette` |
| Secours (GitHub Pages) | https://apiviz-app.github.io/apiviz/ | https://apiviz-app.github.io/apiviz/recette/ |

- Site vitrine : https://apiviz.fr (dossier [`landing/`](landing/README.md)).
- Page publique de commande de miel d'un apiculteur : [`commande.html`](commande.html).
- Politique de confidentialité publiée : [`confidentialite.html`](confidentialite.html) (source :
  [docs/CONFIDENTIALITE.md](docs/CONFIDENTIALITE.md)).
- Dépôt : https://github.com/apiviz-app/apiviz · Actions : https://github.com/apiviz-app/apiviz/actions

## L'outil en une minute

```
Téléphone / ordinateur ──► app.apiviz.fr (Cloudflare, fichiers statiques : index.html, *.js, styles/)
        │                          │
        │ IndexedDB (hors ligne)   └─► Supabase : Postgres + Auth + Stockage (photos, factures)
        │                                 ├─ règles d'accès par exploitation (RLS)
        └─ file d'envoi ──────────────────┤
                                          └─ fonctions serveur (supabase/functions/) ──► Claude (API), Stripe, Brevo
GitHub Actions : tests à chaque PR, « Mise en ligne » à la main, tâches de nuit (sauvegarde, rappels, nettoyage…)
```

Pas de framework ni de dépendance npm pour le site : du JavaScript et du CSS assemblés par
[`scripts/assembler-site.sh`](scripts/assembler-site.sh). Détail : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Par où commencer, selon ce que tu veux faire

| Je veux… | Lire |
|---|---|
| Comprendre ce que fait l'application, écran par écran | [docs/GUIDE.md](docs/GUIDE.md) |
| Comprendre le produit, la cible, la vision | [docs/ROADMAP/00_VISION_PRODUIT.md](docs/ROADMAP/00_VISION_PRODUIT.md) |
| Savoir où est le code de telle fonction | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) § Carte du code |
| Connaître les tables de la base | [docs/MODELE_DE_DONNEES.md](docs/MODELE_DE_DONNEES.md), puis [migrations/README.md](migrations/README.md) |
| Comprendre un mécanisme précis (hors ligne, rôles, stock, API…) | [docs/TECHNIQUE.md](docs/TECHNIQUE.md) |
| Modifier le code et le mettre en ligne | [docs/PROCESSUS.md](docs/PROCESSUS.md) (obligatoire), [CLAUDE.md](CLAUDE.md) |
| Lancer les tests | [tests/README.md](tests/README.md) ; `npm test` pour les tests unitaires |
| Savoir ce qui a changé et ce qu'il faut vérifier | [docs/CHANGELOG.md](docs/CHANGELOG.md) |
| Savoir ce qui reste à faire | [docs/LANCEMENT.md](docs/LANCEMENT.md) (ouverture au public), [docs/ROADMAP/06_BACKLOG_MASTER.md](docs/ROADMAP/06_BACKLOG_MASTER.md) |
| Connaître les décisions en attente | [docs/ROADMAP/README.md](docs/ROADMAP/README.md) § 4 (D-01 à D-14) |

## Règles à ne jamais oublier

1. Rien n'est fusionné sur `main`, mis en production ni appliqué sur la base de production sans l'accord de
   Pierre-Louis. On travaille sur une branche `claude/…` (ou une autre branche) et on ouvre une pull request.
2. Une fusion ne publie rien : la mise en ligne passe par l'action « Mise en ligne », recette d'abord, production ensuite.
3. Les données sont réelles : aucun mot de passe ni clé secrète dans le dépôt (il est public). Les secrets vivent dans
   GitHub › Settings › Secrets et dans Supabase › Edge Functions › Secrets.
4. Les migrations sont additives et passent d'abord par la recette.
5. Jusqu'à l'ouverture au public : plus de nouvelle fonction, seulement des corrections ([docs/PROCESSUS.md](docs/PROCESSUS.md) § Gel).

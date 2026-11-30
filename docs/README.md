# Plan de la documentation d'Apiviz

Chaque document du dépôt est listé ici avec son rôle. Un test (`tests/unitaires/documentation.test.mjs`) échoue si un
fichier de `docs/` n'y figure pas ou si un lien d'un document mène nulle part : ce plan reste donc complet.

**Ordre de lecture conseillé pour découvrir le projet** : [../README.md](../README.md) → [ARCHITECTURE.md](ARCHITECTURE.md)
→ [GLOSSAIRE.md](GLOSSAIRE.md) → [GUIDE.md](GUIDE.md) (survol) → [PROCESSUS.md](PROCESSUS.md) → [TECHNIQUE.md](TECHNIQUE.md)
et [MODELE_DE_DONNEES.md](MODELE_DE_DONNEES.md) au besoin.

**Qui fait foi en cas d'écart** : le code et les migrations avant tout document ; puis [PROCESSUS.md](PROCESSUS.md) pour
la méthode, [TECHNIQUE.md](TECHNIQUE.md) pour les mécanismes, [ROADMAP/06_BACKLOG_MASTER.md](ROADMAP/06_BACKLOG_MASTER.md)
pour ce qui est prévu, [CHANGELOG.md](CHANGELOG.md) pour ce qui a été livré. Un document trouvé faux se corrige dans la
même pull request que celle qui s'en aperçoit.

## 1. Comprendre

| Document | Rôle |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Vue d'ensemble : composants, environnements, services externes, carte du code, actions GitHub |
| [GLOSSAIRE.md](GLOSSAIRE.md) | Mots du métier (colonie, rucher, miellée…) et du projet (recette, goutte, IT-nn, AP-FEAT…) |
| [MODELE_DE_DONNEES.md](MODELE_DE_DONNEES.md) | Toutes les tables de la base, regroupées par domaine, avec la migration qui les crée |
| [GUIDE.md](GUIDE.md) | Guide d'utilisation : ce que voit l'apiculteur, rubrique par rubrique |
| [TECHNIQUE.md](TECHNIQUE.md) | Documentation technique détaillée : chargement des scripts, noyau d'écrans, hors ligne, rôles, stock, API, paiement… |
| [MOBILE.md](MOBILE.md) | Web et applications iPhone / Android (Capacitor), applis de test, stores |
| [CHARTE_GRAPHIQUE.md](CHARTE_GRAPHIQUE.md) | Nom, logos, couleurs, polices, compagnon API, animations |
| [CHARTE_DE_TON.md](CHARTE_DE_TON.md) | Tutoiement dans l'application, vouvoiement dans les documents émis |

## 2. Travailler sur le code

| Document | Rôle |
|---|---|
| [PROCESSUS.md](PROCESSUS.md) | **Obligatoire** : branche, pull request, recette, production, fonctions serveur, bases, sauvegardes, retour arrière |
| [../CLAUDE.md](../CLAUDE.md) | Règles courtes pour Claude (et toute IA : voir aussi [../AGENTS.md](../AGENTS.md)) |
| [../migrations/README.md](../migrations/README.md) | Ordre des migrations, contenu de chacune, état des deux bases, contrôles de structure |
| [../tests/README.md](../tests/README.md) | Tests de bout en bout (Playwright, base simulée), tests SQL, tests unitaires |
| [../tests/outils/README.md](../tests/outils/README.md) | Outils de mesure (temps d'ouverture, captures) sur base simulée |
| [../tests/production/README.md](../tests/production/README.md) | Essai encadré en production (IT-02) avec données d'essai retirées ensuite |
| [../supabase/modeles-auth/README.md](../supabase/modeles-auth/README.md) | Modèles français des e-mails de connexion (Supabase Auth) |
| [../landing/README.md](../landing/README.md) | Site vitrine apiviz.fr et sa mise en ligne |
| [CHANGELOG.md](CHANGELOG.md) | Notes de chaque version, avec la liste « À vérifier » sur téléphone |

## 3. Piloter le projet

| Document | Rôle |
|---|---|
| [LANCEMENT.md](LANCEMENT.md) | Plan et listes à cocher jusqu'à l'ouverture au public (mars 2027) puis les boutiques |
| [BETA.md](BETA.md) | Kit de la bêta fermée (recrutement, messages, missions, tri des retours) |
| [PAIEMENT.md](PAIEMENT.md) | Paiement par carte (Stripe) : fonctionnement, mise en place, passage en mode réel |
| [CONFIDENTIALITE.md](CONFIDENTIALITE.md) | Source de la politique de confidentialité (`confidentialite.html`) et liste des services tiers |
| [juridique/README.md](juridique/README.md) | Projets de documents juridiques, à compléter et à faire relire |
| [juridique/mentions-legales.md](juridique/mentions-legales.md) | Mentions légales (projet) |
| [juridique/cgu.md](juridique/cgu.md) | Conditions générales d'utilisation (projet) |
| [juridique/cgv.md](juridique/cgv.md) | Conditions générales de vente (projet) |
| [juridique/registre-des-traitements.md](juridique/registre-des-traitements.md) | Registre RGPD interne (projet, non publié) |

## 4. Roadmap (`docs/ROADMAP/`)

Préparée le 5 nov. 2026 et maintenue à la main. Mode d'emploi et décisions en attente : [ROADMAP/README.md](ROADMAP/README.md).

| Document | Rôle |
|---|---|
| [ROADMAP/README.md](ROADMAP/README.md) | Sommaire de la roadmap, conventions d'identifiants, **décisions D-01 à D-14** |
| [ROADMAP/00_VISION_PRODUIT.md](ROADMAP/00_VISION_PRODUIT.md) | Vision, profils visés, principes |
| [ROADMAP/01_AUDIT_EXISTANT.md](ROADMAP/01_AUDIT_EXISTANT.md) | Audit de départ (nov. 2026) et risques R-01 à R-20 |
| [ROADMAP/02_CARTOGRAPHIE_FONCTIONNELLE.md](ROADMAP/02_CARTOGRAPHIE_FONCTIONNELLE.md) | Modules fonctionnels A à P et parcours critiques |
| [ROADMAP/03_ARCHITECTURE_CIBLE.md](ROADMAP/03_ARCHITECTURE_CIBLE.md) | Architecture visée et transition progressive |
| [ROADMAP/04_MODELE_DONNEES_CIBLE.md](ROADMAP/04_MODELE_DONNEES_CIBLE.md) | Modèle de données visé (colonies, reines, opérations, traçabilité) |
| [ROADMAP/05_UX_UI_ET_NAVIGATION.md](ROADMAP/05_UX_UI_ET_NAVIGATION.md) | **Arborescence gelée** des écrans, gabarit d'écran, composants |
| [ROADMAP/06_BACKLOG_MASTER.md](ROADMAP/06_BACKLOG_MASTER.md) | **Source de vérité** de ce qui est prévu : epics, fonctionnalités, tâches, statuts |
| [ROADMAP/07_PRIORISATION.md](ROADMAP/07_PRIORISATION.md) | Méthode et tableau de priorités |
| [ROADMAP/08_ROADMAP_GLOBALE.md](ROADMAP/08_ROADMAP_GLOBALE.md) | Phases, itérations, dépendances, jalons |
| [ROADMAP/09_STRATEGIE_TESTS.md](ROADMAP/09_STRATEGIE_TESTS.md) | Pyramide de tests et définition de « terminé » |
| [ROADMAP/10_STRATEGIE_DEPLOIEMENT.md](ROADMAP/10_STRATEGIE_DEPLOIEMENT.md) | Environnements, migrations, sauvegardes (stratégie ; la pratique est dans PROCESSUS.md) |
| [ROADMAP/11_FONCTIONNALITES_DIFFERENCIANTES.md](ROADMAP/11_FONCTIONNALITES_DIFFERENCIANTES.md) | Ce qui peut distinguer Apiviz |
| [ROADMAP/12_DISTRIBUTION_ET_MONETISATION.md](ROADMAP/12_DISTRIBUTION_ET_MONETISATION.md) | Web, stores, paiements, coûts |
| [ROADMAP/CHANTIER_ECRANS.md](ROADMAP/CHANTIER_ECRANS.md) | Chantier des écrans d'après les maquettes du 10 nov. 2026 |
| [ROADMAP/ITERATIONS/](ROADMAP/ITERATIONS/) | Une fiche par itération (`ITERATION_00.md` à `ITERATION_31.md`) et la recette manuelle [RECETTE_IT-11.md](ROADMAP/ITERATIONS/RECETTE_IT-11.md) |
| [ROADMAP/PROMPTS_CLAUDE/](ROADMAP/PROMPTS_CLAUDE/) | Un prompt prêt à l'emploi par itération (`PROMPT_ITERATION_nn.md`) |

## 5. Hors du dépôt

- **Projet Claude « APIVIZ »** (claude.ai) : notes de pilotage, propositions et maquettes rédigées pendant les sessions
  de travail. Ce qui est décidé et livré est reporté dans ce dépôt, qui fait foi.
- **Tableaux de bord** : Supabase (projets `Apiviz` et `Apiviz-test`), Cloudflare (Workers `apiviz`, `apiviz-recette`,
  `apiviz-landing`, seau R2 des sauvegardes), Stripe, Brevo, Anthropic (clé de l'assistant). Accès : Pierre-Louis.

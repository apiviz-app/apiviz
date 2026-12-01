# Glossaire

Les mots qu'on rencontre dans le code, les documents et les échanges, par ordre alphabétique dans chaque partie.

## Apiculture

| Mot | Sens |
|---|---|
| Colonie | Un essaim d'abeilles avec sa reine. **Dans la base, une colonie est une ligne de la table `ruches`** (nom historique). |
| Contenant (ruche physique) | La boîte en bois (Dadant, Warré…), suivie à part quand le réglage `contenants` est actif. Une colonie peut changer de contenant. |
| Couvain | Œufs, larves et nymphes ; son état dit si la reine pond bien. |
| DDM | Date de durabilité minimale, imprimée sur l'étiquette d'un pot de miel. |
| Déclaration annuelle | Déclaration obligatoire des ruches, entre le 1er septembre et le 31 décembre, dès la première colonie. |
| Essaimage | Départ d'une partie de la colonie avec l'ancienne reine ; les cellules royales l'annoncent. |
| Hausse | Étage posé sur la ruche pour la récolte du miel. |
| Intrant | Ce qu'on apporte à une colonie pendant une visite (sirop, candi, traitement), décompté du stock. |
| Lot | Une mise en pots d'un miel, avec son code, son format, son prix et sa DDM (traçabilité). |
| Miellée | Période de floraison abondante qui donne la récolte. |
| Nourrissement | Apport de sirop ou de candi quand les provisions manquent. |
| Registre d'élevage | Registre obligatoire des traitements et des mouvements de colonies. |
| Reine, lignée | La reine pond ; sa lignée relie les colonies issues d'une même souche (divisions, essaims). |
| Rucher | Un lieu où sont posées des colonies (table `ruchers`). |
| Transhumance, déplacement | Changer des colonies de rucher (table `deplacements`). |
| Varroa | Acarien parasite de l'abeille ; on compte son taux et on traite au-delà d'un seuil (seuils saisis avec leur source, jamais inventés). |
| Visite | Ouverture d'une colonie pour l'observer. Visite express (neuf points, v5.49), visite à la voix, visite de plusieurs ruches, tournée (parcours de plusieurs colonies à la suite). |

## Produit

| Mot | Sens |
|---|---|
| Alvéoles | Nom de l'interface en hexagones (plan des colonies d'un rucher), `alveoles.js`. |
| API | **Le compagnon d'Apiviz** (une petite abeille, `api-compagnon.js`) et l'**assistant** qui répond aux questions (Claude, fonction `assistant`). À ne pas confondre avec une interface de programmation : le contexte tranche. |
| Apidoo | Ancien nom d'Apiviz (jusqu'en novembre 2026). Reste dans les clés `apidoo-*`, la configuration `window.APIDOO` et certains noms de projets. |
| Bee's Brothers | L'exploitation familiale pour laquelle l'application est née. |
| Écran, route | Une page de l'application, identifiée par une route (`S.route`) et déclarée dans `src/domaines/*/ecrans.js`. |
| Équipe Apiviz | Les administrateurs (table `administrateurs_apiviz`) : statistiques, attribution d'offres et de gouttes. |
| Exploitation | L'unité de travail : ses colonies, ventes, stock… et ses membres. Une personne peut appartenir à plusieurs exploitations. |
| Exploitation d'exemple, de démonstration | Données fictives pour découvrir l'application (`tests/demo/`), jamais en production. |
| Feuille du bas | Fenêtre qui monte du bas de l'écran (filtres, saisies courtes), `src/noyau/glisser.js`. |
| Gouttes | Monnaie interne du coût de l'IA : **1 goutte = 1 centime d'euro de coût réel**. Forfait mensuel de l'offre + recharges (Sachet, Pot, Seau). |
| Jalons | Étapes de la saison célébrées par l'application (domaine `retours`). |
| Offres | Découverte (gratuite), Rucher, Exploitation (payantes, au mois ou à l'année). |
| Rôles | `responsable` (gère les membres), `membre` (lit et écrit), `lecteur` (lit seulement). |
| Rubrique | Grande entrée du menu (Accueil, Ruchers, Produits, Agenda, Finances, Matériel, Registre et déclaration, Réglages). Arborescence gelée : [ROADMAP/05_UX_UI_ET_NAVIGATION.md](ROADMAP/05_UX_UI_ET_NAVIGATION.md). |

## Technique et méthode

| Mot | Sens |
|---|---|
| « À vérifier » | Liste à cocher de chaque version dans [CHANGELOG.md](CHANGELOG.md), à dérouler sur téléphone en recette. |
| Assemblage | Fabrication du site publié (`scripts/assembler-site.sh`) : regroupement CSS/JS, version, liste hors ligne. |
| Crochet | Point d'extension du rendu (`avantRendu`, `apresRendu`, `avantCoquille`, `apresCoquille`), `src/noyau/crochets.js`. |
| File d'envoi | File des saisies faites sans réseau (IndexedDB), envoyées plus tard ; une saisie refusée passe en **quarantaine** (« À corriger ») ou en **conflit**. |
| Fonction serveur | Code qui tourne chez Supabase (`supabase/functions/`), là où une clé secrète est nécessaire. |
| Gabarit | Habillage commun de tous les écrans (titre, retour, ⋯, bouton principal), `src/noyau/gabarit.js`. |
| Gel | Depuis le 24 nov. 2026 et jusqu'à l'ouverture au public : plus de nouvelle fonction, seulement des corrections. |
| Gladoo | Autre application dont Apiviz reprend la méthode de travail (comparaison dans [PROCESSUS.md](PROCESSUS.md)). |
| Jetons (de style) | Variables de couleurs, rayons, ombres (`styles/jetons.css`). |
| Migration | Fichier SQL numéroté de `migrations/` qui fait évoluer la base ; toujours additif. |
| Mise en ligne | Action GitHub qui publie une version (recette, puis production) et met la base à jour. |
| Production | L'environnement des vrais utilisateurs : app.apiviz.fr, projet Supabase `Apiviz`. |
| Recette | L'environnement d'essai : recette.apiviz.fr, projet Supabase `Apiviz-test`, données fictives. |
| Règles pures | Fonctions sans navigateur ni base (`regles.js`), testées par `npm test`. |
| Relevé de structure | Photographie de la structure d'une vraie base (`migrations/releves/`), comparée aux migrations. |
| RLS | Row Level Security : règles Postgres qui limitent chaque requête aux lignes de l'exploitation courante. |
| Vérifier | Action GitHub qui lance tous les tests sur chaque pull request ; obligatoire pour fusionner. |

## Identifiants de pilotage

| Forme | Sens | Où |
|---|---|---|
| `IT-nn` | Itération de la roadmap (IT-00 à IT-31) | [ROADMAP/ITERATIONS/](ROADMAP/ITERATIONS/) |
| `AP-EPIC-nnn`, `AP-FEAT-nnn`, `AP-US-nnn`, `AP-TECH-nnn`, `AP-BUG-nnn` | Epic, fonctionnalité, user story, tâche technique, anomalie | [ROADMAP/06_BACKLOG_MASTER.md](ROADMAP/06_BACKLOG_MASTER.md) |
| `D-nn` | Décision qui revient à Pierre-Louis (D-01 à D-14) | [ROADMAP/README.md](ROADMAP/README.md) § 4 |
| `R-nn` | Risque relevé par l'audit de départ | [ROADMAP/01_AUDIT_EXISTANT.md](ROADMAP/01_AUDIT_EXISTANT.md) |
| `v5.nn` | Version de l'application | [CHANGELOG.md](CHANGELOG.md) |
| `#nn` | Pull request GitHub | https://github.com/apiviz-app/apiviz/pulls |

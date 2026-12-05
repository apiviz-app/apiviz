# Modèle de données : les tables de la base

Inventaire des tables du schéma `public` (Supabase Postgres), regroupées par domaine, avec la migration qui les crée.
Les colonnes exactes, les fonctions SQL et les règles d'accès sont dans les fichiers de [../migrations/](../migrations/README.md)
(chercher `create table public.<nom>` puis les `alter table` suivants). Un test
(`tests/unitaires/documentation.test.mjs`) échoue si une migration crée une table absente de ce document.

Le modèle visé à terme et ses raisons : [ROADMAP/04_MODELE_DONNEES_CIBLE.md](ROADMAP/04_MODELE_DONNEES_CIBLE.md).

## Principes communs

- **Une exploitation, des membres.** Depuis la migration 008, chaque donnée métier porte `exploitation_id`. La
  protection par ligne (RLS) compare cette colonne à `exploitation_courante()`, lue dans l'en-tête `x-exploitation` de
  chaque requête, et vérifie que l'utilisateur est membre. Écriture réservée aux rôles `responsable` et `membre`
  (`exploitation_ecriture()`, `peut_ecrire()`), migration 014.
- **Clés composites** : une colonne qui référence un objet métier est doublée d'une clé étrangère
  `(x_id, exploitation_id)` → `(id, exploitation_id)`, pour qu'aucune ligne ne pointe vers une autre exploitation.
  Règle obligatoire pour toute nouvelle table.
- **Écritures atomiques** par des fonctions SQL (`creer_visite`, `creer_vente`, `enregistrer_achat`, `mettre_en_pots`,
  `changer_reine`, `deplacer_colonies`…), idempotentes pour supporter la file d'envoi hors ligne.
- **Migrations additives** : l'ancienne version de l'application doit continuer à marcher. D'où des colonnes gardées
  pour compatibilité et tenues à jour par déclencheurs (`ruches.rucher` ↔ `ruchers`, `ruches.annee_reine` ↔ `reines`,
  `articles.stock` = somme de `mouvements_stock`…).
- **Vocabulaire** : la table `ruches` contient les **colonies** (une ligne par colonie d'abeilles) ; la ruche
  physique, quand elle est suivie, est un `contenant`. Voir [GLOSSAIRE.md](GLOSSAIRE.md).
- Fonctions `security definer` : chacune vérifie elle-même le droit et fixe `search_path = ''` ; relevé dans
  [TECHNIQUE.md](TECHNIQUE.md) § Sécurité.

## Exploitation, comptes et accès

| Table | Rôle | Migration |
|---|---|---|
| `exploitations` | Une exploitation apicole (nom, réglages propres, `demo`) | 008 |
| `membres` | Qui appartient à quelle exploitation, avec quel rôle (`responsable`, `membre`, `lecteur`) | 008 (014 pour les rôles) |
| `membres_v1` | Ancienne liste d'accès d'avant 008, renommée, gardée pour mémoire (fermée à l'application) | 000 (`membres`, renommée par 008) |
| `invitations` | Liens d'invitation (rôle, nombre d'usages, expiration, révocation) | 008 |
| `profils` | Prénom et profil de la personne (niveau, attentes, département) | 021 |
| `reglages` | Réglages de l'exploitation (document `data` en JSON) | 000 |
| `reglements_associes` | Règlements d'argent entre associés (qui doit quoi à qui) ; qui a payé ou encaissé est noté sur `depenses` et `ventes` (017) | 020 |
| `administrateurs_apiviz` | Adresses de l'équipe Apiviz (remplie à la main, jamais par l'application) | 029 |

## Ruchers et colonies

| Table | Rôle | Migration |
|---|---|---|
| `ruchers` | Lieux : position, accès, propriétaire, capacité, environnement, archivage | 015 |
| `ruches` | **Les colonies** : nom, rucher, état, statut, notes, position | 000 |
| `ruche_evenements` | Événements de la vie d'une colonie (division, essaimage, réunion, nouvelle reine, sortie, mouvement) | 009 |
| `reines` | Historique des reines (une seule `en_place` par colonie) | 019 |
| `colonie_liens` | Filiation entre colonies (division, essaim, réunion) | 019 |
| `deplacements` | Un déplacement de colonies d'un rucher à un autre | 016 |
| `colonie_emplacements` | Où était chaque colonie, par période `[du, au)` | 016 |
| `contenants`, `colonie_contenants` | Ruches physiques et quelle colonie les occupe (réglage `contenants`) | 016 |
| `compositions_ruches` | Composition par défaut d'un type de ruche (pièces du stock et quantités), pour assembler des ruches physiques | 028 |

## Visites et santé

| Table | Rôle | Migration |
|---|---|---|
| `visites` | Une visite d'une colonie (observations, force, couvain, provisions, varroa, durée). Activité, provisions, reine facultatives (NULL = non renseigné) ; fin de traitement contrôlée par le déclencheur `visites_retrait_apres_pose` (`controler_fin_traitement`) | 000 (044) |
| `visite_intrants` | Produits utilisés pendant une visite (nourrissement, traitement), liés au stock | 000 |
| `visite_photos` | Photos rattachées à une visite, une colonie ou un rucher (fichiers dans le stockage `photos-visites`) | 004 (035 pour colonie et rucher) |
| `operations`, `operation_colonies` | Opérations sur plusieurs colonies (comptage varroa…) et résultat par colonie | 036 |
| `seuils_varroa` | Seuils d'alerte saisis avec leur source (aucune valeur par défaut) | 036 |
| `observations_sanitaires` | Signes sanitaires observés, par colonie | 036 |
| `actions_groupees` | Journal des actions faites d'un coup sur plusieurs colonies (hausse, état, tâche) | 034 |

## Tâches et équipe

| Table | Rôle | Migration |
|---|---|---|
| `taches` | À faire : titre, échéance, colonie, personne, fait ou non | 000 |
| `messages` | Fil d'équipe de l'exploitation | 030 |

## Production et stock

| Table | Rôle | Migration |
|---|---|---|
| `recoltes` | Récoltes (kg, colonie, date) | 000 |
| `lots` | Lots de miel mis en pots (code, miel, format, prix, DDM) ; vue `lots_stock` pour le reste en stock | 000 |
| `articles` | Matériel et consommables (Consommable / Équipement), stock, seuil, fournisseur | 000 |
| `mouvements_stock` | Chaque changement de stock (entrée, consommation, inventaire…) ; `articles.stock` en est la somme | 018 |
| `fournisseurs` | Fournisseurs | 000 |

## Ventes et clients

| Table | Rôle | Migration |
|---|---|---|
| `clients` | Clients (cercle, coordonnées, goûts, fidélité) | 000 |
| `ventes`, `vente_lignes` | Ventes et leurs lignes (lots vendus) | 000 |
| `boutiques`, `commandes` | Boutique publique d'un apiculteur et commandes passées par `commande.html` | 027 |
| `promotions` | Remises et offres préparées | 037 |

## Finances

| Table | Rôle | Migration |
|---|---|---|
| `depenses` | Dépenses (nature, montant, article, fichier de la facture) | 000 |
| `budgets` | Budget par année et par poste | 000 |

## Assistant API, offres et paiement

| Table | Rôle | Migration |
|---|---|---|
| `assistant_usage` | Compteur de questions par personne et par jour (plafond) | 024 |
| `api_echanges` | Historique des échanges avec API, visible de son auteur seul | 031 |
| `offres` | Catalogue des offres (prix, gouttes du mois, limites, essai) | 029 |
| `abonnements` | Offre de chaque exploitation (statut, échéance, canal manuel / web / Apple / Google) | 029 |
| `gouttes_mouvements` | Gouttes dépensées et rechargées (1 goutte = 1 centime de coût IA) | 029 |
| `paiements_clients` | Client Stripe de chaque exploitation | 043 |
| `paiements_evenements` | Notifications Stripe déjà traitées | 043 |

## Notifications, e-mails et cycle de vie des comptes

| Table | Rôle | Migration |
|---|---|---|
| `abonnements_push` | Appareils abonnés aux notifications | 040 |
| `notifications_envoyees` | Rappels envoyés (au plus deux par semaine) | 040 |
| `comptes_a_supprimer` | Demandes de suppression (30 jours) et comptes inactifs prévenus | 041 |
| `derniere_activite` | Dernier jour d'ouverture de l'application par personne | 042 |
| `courriels_envoyes` | Journal des e-mails envoyés | 042 |
| `activite_jours` | Jours d'utilisation (statistiques anonymisées) | 039 |

## Journaux techniques

| Table | Rôle | Migration |
|---|---|---|
| `journal_erreurs` | Erreurs envoyées par l'application (illisible par l'API, lue dans l'éditeur SQL) | 013 |
| `journal_audit` | Anciennes valeurs des lignes modifiées ou supprimées (restauration, 1 an) | 014 |
| `nettoyages_stockage` | Journal du nettoyage nocturne des photos | 035 |

## Vues

| Vue | Rôle |
|---|---|
| `lots_stock` | Pots restants par lot |
| `colonies_resume` | Dernière visite de chaque colonie |
| `stats_profils` | Statistiques agrégées des profils (équipe Apiviz) |

## Stockage de fichiers (Supabase Storage)

| Espace | Contenu | Migration |
|---|---|---|
| `photos-visites` | Photos : `<exploitation>/<visite>/…`, `<exploitation>/colonies/<colonie>/…`, `<exploitation>/ruchers/<rucher>/…` | 004, 035 |
| `factures` | Factures d'achat (privé) | 025 |

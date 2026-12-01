# Consignes pour les agents (IA de code)

Les règles de travail sont dans [CLAUDE.md](CLAUDE.md) et valent pour toute IA, quel que soit l'outil. Les rappeler
avant d'agir :

- Rien n'est fusionné sur `main`, mis en production ni appliqué sur la base de production sans l'accord de Pierre-Louis.
- Travailler sur une branche dédiée et ouvrir une pull request ; suivre [docs/PROCESSUS.md](docs/PROCESSUS.md).
- Le dépôt est public et les données sont réelles : jamais de mot de passe ni de clé secrète dans un fichier.

Pour comprendre le projet avant de toucher au code, lire dans l'ordre :
1. [README.md](README.md) : ce qu'est Apiviz, les adresses, les règles.
2. [docs/README.md](docs/README.md) : le plan de toute la documentation.
3. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : composants et carte du code.
4. [docs/GLOSSAIRE.md](docs/GLOSSAIRE.md) : vocabulaire (attention : « API » est le compagnon de l'application, et une
   colonie est une ligne de la table `ruches`).
5. Selon la tâche : [docs/TECHNIQUE.md](docs/TECHNIQUE.md), [docs/MODELE_DE_DONNEES.md](docs/MODELE_DE_DONNEES.md),
   [migrations/README.md](migrations/README.md), [tests/README.md](tests/README.md).

Avant d'ouvrir une pull request : `npm test` vert ; si un fichier, une table, une fonction serveur ou une action est
ajouté, le citer dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ou [docs/MODELE_DE_DONNEES.md](docs/MODELE_DE_DONNEES.md)
(le test `tests/unitaires/documentation.test.mjs` le vérifie) ; noter la version dans [docs/CHANGELOG.md](docs/CHANGELOG.md).

// Apiviz — passerelle provisoire entre les modules ES (src/) et les scripts classiques (*.js de la racine).
// Chargée en premier : index.html marque tous les scripts « defer », qui s'exécutent dans l'ordre du document,
// modules compris. Les anciens scripts trouvent ici les règles pures sous window.Regles.
// À retirer quand plus aucun script classique ne les appelle (fin de la transition, doc 03 §3).
import * as format from "./noyau/format.js";
import * as finances from "./domaines/finances/regles.js";
import * as sante from "./domaines/sante/regles.js";
import * as meteo from "./domaines/meteo/regles.js";
import * as visites from "./domaines/visites/regles.js";
import * as compte from "./domaines/compte/regles.js";
import * as ruchers from "./domaines/ruchers/regles.js";
import * as colonies from "./domaines/colonies/regles.js";
import * as reines from "./domaines/colonies/reines.js";
import * as stock from "./domaines/materiel/regles.js";
import * as assemblage from "./domaines/colonies/regles-assemblage.js";
// Produits de la ruche (v5.65, migration 032) : libellés et formats de tous les lots, miel ou non.
import * as produits from "./domaines/production/produits.js";
// Médicaments contre le varroa et fin du traitement (v5.94, test du 5 déc. 2026) : lus par registre.js.
import * as produitsSanitaires from "./domaines/sante/produits-sanitaires.js";
// Photos (IT-11) : HEIC, rattachement, espace et alerte à 80 %, lues par photos.js.
import * as photos from "./domaines/photos/regles.js";
// Tournée et actions groupées (IT-10, migration 034) : ordre de passage, actions sur plusieurs colonies.
import * as tournee from "./domaines/visites/ordre-tournee.js";
import * as groupe from "./domaines/colonies/groupe.js";
// Remises et offres de vente (v5.77, migration 037) : montant net des lignes, offres, remise ponctuelle.
import * as remises from "./domaines/ventes/remises-regles.js";
// Carte de fidélité (v5.78, migration 038) : tampons d'un client, récompense.
import * as fidelite from "./domaines/ventes/fidelite-regles.js";
// Parcours d'arrivée (v5.84) : rubriques proposées, nom de l'exploitation, étapes de « Mes premiers pas ».
import * as arrivee from "./domaines/compte/regles-arrivee.js";
// File d'opérations hors ligne v2 (IT-09), lue par offline.js.
import * as file from "./donnees/file.js";
import { creerFile } from "./noyau/erreurs.js";
import * as crochets from "./noyau/crochets.js";

window.Regles = Object.freeze({ ...format, finances, sante, meteo, visites, compte, ruchers, colonies, reines, stock, assemblage, produits, produitsSanitaires, photos, file, tournee, groupe, remises, fidelite, arrivee });

// Journal des erreurs de production (AP-FEAT-016) : journaliser() d'app.js en envoie une copie ici.
// S et sb sont les globales d'app.js (chargé après ce module) : elles ne sont lues qu'au moment de l'envoi.
const journal = creerFile({
  version: document.querySelector('meta[name="apidoo-version"]')?.content || "dev",
  pret: () => typeof S !== "undefined" && !!S.session && navigator.onLine !== false,
  envoyer: async (p) => {
    const { error } = await sb.rpc("journaliser_erreur", { p });
    if (error) throw error; // fonction absente (base sans 013) ou refus : l'erreur reste dans la console
  },
});
addEventListener("pagehide", () => journal.vider());
// Crochets du rendu et de la coquille : les scripts classiques les déclarent au chargement.
window.Noyau = { journal, crochets };

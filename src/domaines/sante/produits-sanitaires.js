// Apiviz — catalogue des médicaments vétérinaires contre le varroa (v5.94, correctif du test du 5 déc. 2026, n° 1).
// Fonctions pures, testées par tests/unitaires/produits-sanitaires.test.mjs ; lues par registre.js via Regles.produitsSanitaires.
//
// Source : liste des médicaments contre Varroa disposant d'une AMM en France, FranceAgriMer, extrait de la base de
// l'ANMV du 4 novembre 2025 (consultée le 5 déc. 2026). Les numéros d'AMM ne figurent pas dans cet extrait : ils restent
// vides plutôt que recopiés de mémoire (à compléter avec IT-13, depuis https://www.ircp.anmv.anses.fr/).
// Aucune posologie n'est recopiée : dose et date de fin sont saisies par l'apiculteur (notice ou ordonnance).
//
// Le catalogue ne se mélange jamais avec le stock de matériel : un article du stock (candy, pots…) n'est pas un médicament.

export const SOURCE = "FranceAgriMer, extrait de la base de l’ANMV du 4 novembre 2025";

/** Médicaments, groupés par substance active dans l'ordre d'affichage. amm : null tant qu'il n'est pas sourcé. */
export const PRODUITS = [
  ["Apivar", "Amitraz", "Lanières"],
  ["Apitraz", "Amitraz", "Lanières"],
  ["Api-Bioxal", "Acide oxalique", "Poudre (dégouttement ou sublimation)"],
  ["Oxybee", "Acide oxalique", "Poudre et solution (dégouttement)"],
  ["Dany’s BienenWohl", "Acide oxalique", "Poudre et solution (dégouttement)"],
  ["Varroxal", "Acide oxalique", "Poudre pour ruche"],
  ["Calistrip Biox", "Acide oxalique", "Lanières"],
  ["Formic Pro", "Acide formique", "Lanières"],
  ["VarroMed", "Acide formique et acide oxalique", "Dispersion (dégouttement)"],
  ["Apiguard", "Thymol", "Gel"],
  ["Thymovar", "Thymol", "Plaquettes"],
  ["Apilife Var", "Thymol, camphre, eucalyptol, lévomenthol", "Plaquettes"],
  ["Apistan", "Tau-fluvalinate", "Lanières"],
  ["Bayvarol", "Fluméthrine", "Lanières"],
].map(([nom, substance, forme]) => Object.freeze({ nom, substance, forme, amm: null }));

/** Valeur de la liste pour « Autre produit (hors catalogue) ». */
export const AUTRE = "__autre";

const cle = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "'").toLowerCase().replace(/\s+/g, " ").trim();

/** Produit du catalogue portant ce nom (accents, majuscules et apostrophes ignorés), sinon null. */
export function produit(nom) {
  const k = cle(nom);
  return (k && PRODUITS.find((p) => cle(p.nom) === k)) || null;
}

/** Substances dans l'ordre du catalogue, chacune avec ses produits (groupes de la liste). */
export function groupes() {
  const g = new Map();
  for (const p of PRODUITS) {
    if (!g.has(p.substance)) g.set(p.substance, []);
    g.get(p.substance).push(p);
  }
  return [...g].map(([substance, produits]) => ({ substance, produits }));
}

/**
 * Statut d'un produit noté dans une visite, pour le registre :
 * - "catalogue" : médicament de la liste ;
 * - "a-preciser" : nom d'un article du stock qui n'est pas un traitement (candy, pots…), noté avant v5.94 ;
 * - "hors" : autre nom saisi par l'apiculteur (non vérifié) ;
 * - "" : aucun produit.
 * `famille` : fonction qui donne la famille d'un article (Regles.stock.famille).
 */
export function statut(nom, articles = [], famille = (a) => a?.famille || "") {
  if (!String(nom || "").trim()) return "";
  if (produit(nom)) return "catalogue";
  const k = cle(nom);
  const article = (articles || []).find((a) => cle(a?.nom) === k);
  if (article && famille(article) !== "traitement") return "a-preciser";
  return "hors";
}

/** Libellé court du statut, affiché à côté du produit au registre (vide pour un produit du catalogue). */
export const LIBELLE_STATUT = { catalogue: "", hors: "hors catalogue · non vérifié", "a-preciser": "produit à préciser" };

// ---------- Fin du traitement (test du 5 déc. 2026, n° 2) ----------
// La fin prévue ne peut pas précéder la pose (date de la visite) ; au-delà de 6 mois, la date est sans doute une faute
// de frappe. Même règle en base : contrainte visites_retrait_apres_pose (migration 044).

/** Nombre de mois au-delà duquel la fin prévue est refusée. */
export const MOIS_MAX = 6;

const jourFr = (iso) => {
  const d = new Date(iso + "T12:00:00");
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "short" });
};

/** Date ISO (aaaa-mm-jj) `mois` mois après `iso`. */
export function plusMois(iso, mois = MOIS_MAX) {
  // Comme « date + interval '6 months' » en base : le 31 août donne le 28 (ou 29) février, pas le 3 mars.
  const [a, m, j] = iso.split("-").map(Number);
  const cible = new Date(Date.UTC(a, m - 1 + mois, 1));
  const dernier = new Date(Date.UTC(cible.getUTCFullYear(), cible.getUTCMonth() + 1, 0)).getUTCDate();
  cible.setUTCDate(Math.min(j, dernier));
  return cible.toISOString().slice(0, 10);
}

/** Message d'erreur pour une fin prévue `fin` d'un traitement posé le `pose` ; "" si la date convient ou manque. */
export function erreurFin(pose, fin) {
  if (!fin || !pose) return "";
  if (fin < pose) return `La fin doit être après la pose du ${jourFr(pose)}.`.replace(/\.\.$/, ".");
  if (fin > plusMois(pose)) return `La fin est à plus de ${MOIS_MAX} mois de la pose du ${jourFr(pose)} : vérifie la date.`;
  return "";
}

/** Fin affichable au registre : jamais une date antérieure à la pose (une ancienne saisie fautive s'affiche « à corriger »). */
export function finAffichable(pose, fin) {
  if (!fin) return { fin: "", aCorriger: false };
  return erreurFin(pose, fin) ? { fin: "", aCorriger: true } : { fin, aCorriger: false };
}

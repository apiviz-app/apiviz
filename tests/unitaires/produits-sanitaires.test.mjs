// Catalogue des médicaments contre le varroa et fin du traitement (v5.94, test complet du 5 déc. 2026, n° 1 et 2).
import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../../src/domaines/sante/produits-sanitaires.js";
import { famille } from "../../src/domaines/materiel/regles.js";

test("catalogue : 14 médicaments sourcés, sans numéro d'AMM inventé ni posologie", () => {
  assert.equal(P.PRODUITS.length, 14);
  assert.match(P.SOURCE, /ANMV/);
  assert.ok(P.PRODUITS.every((p) => p.nom && p.substance && p.forme && p.amm === null));
  assert.equal(new Set(P.PRODUITS.map((p) => p.nom)).size, 14, "pas de doublon");
  assert.ok(!P.PRODUITS.some((p) => /candy|pot|sirop|cadre/i.test(p.nom)), "aucun article de stock");
});

test("catalogue : recherche tolérante, groupes par substance", () => {
  assert.equal(P.produit("apivar")?.nom, "Apivar");
  assert.equal(P.produit("  VARROMED ")?.nom, "VarroMed");
  assert.equal(P.produit("Dany's BienenWohl")?.nom, "Dany’s BienenWohl", "apostrophe droite ou courbe");
  assert.equal(P.produit("api bioxal"), null, "le trait d'union compte");
  assert.equal(P.produit(""), null);
  const g = P.groupes();
  assert.equal(g[0].substance, "Amitraz");
  assert.deepEqual(g[0].produits.map((p) => p.nom), ["Apivar", "Apitraz"]);
  assert.equal(g.reduce((s, x) => s + x.produits.length, 0), 14);
});

test("statut au registre : catalogue, hors catalogue, à préciser", () => {
  const articles = [{ nom: "Candy" }, { nom: "Pot 250 g vide" }, { nom: "Lanières anti-varroa" }];
  assert.equal(P.statut("Apivar", articles, famille), "catalogue");
  assert.equal(P.statut("Candy", articles, famille), "a-preciser", "article de nourrissement noté comme traitement");
  assert.equal(P.statut("pot 250 g vide", articles, famille), "a-preciser");
  assert.equal(P.statut("Lanières anti-varroa", articles, famille), "hors", "article de la famille traitement : nom libre, pas un nom de médicament");
  assert.equal(P.statut("Produit maison", articles, famille), "hors");
  assert.equal(P.statut("", articles, famille), "");
  assert.equal(P.LIBELLE_STATUT.hors, "hors catalogue · non vérifié");
});

test("fin du traitement : après la pose, à 6 mois au plus", () => {
  assert.match(P.erreurFin("2026-12-04", "2026-11-01"), /^La fin doit être après la pose du vendredi 4 déc\.$/);
  assert.equal(P.erreurFin("2026-12-04", "2026-12-04"), "", "le jour même");
  assert.equal(P.erreurFin("2026-12-04", "2027-02-12"), "", "10 semaines");
  assert.equal(P.erreurFin("2026-12-04", "2027-06-04"), "", "6 mois pile");
  assert.match(P.erreurFin("2026-12-04", "2027-06-05"), /plus de 6 mois/);
  assert.equal(P.erreurFin("2026-12-04", ""), "", "pas de fin : rien à dire");
  assert.equal(P.plusMois("2026-08-31", 6), "2027-02-28");
});

test("fin au registre : jamais une date antérieure à la pose", () => {
  assert.deepEqual(P.finAffichable("2026-12-04", "2026-11-01"), { fin: "", aCorriger: true });
  assert.deepEqual(P.finAffichable("2026-12-04", "2027-01-15"), { fin: "2027-01-15", aCorriger: false });
  assert.deepEqual(P.finAffichable("2026-12-04", null), { fin: "", aCorriger: false });
});

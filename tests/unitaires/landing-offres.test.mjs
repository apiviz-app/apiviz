// Landing apiviz.fr : cartes des offres construites à partir de la table « offres » (la base fait foi).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cartes, lignes, prix } from "../../landing/lib/offres.js";

const BASE = [
  { id: "rucher", nom: "Rucher", ordre: 2, prix_mois_cts: 390, prix_an_cts: 3900, gouttes_mois: 200, ruches_max: 50, membres_max: 5, essai_jours: 30, avantages: ["Export comptable"], active: true },
  { id: "decouverte", nom: "Découverte", ordre: 1, prix_mois_cts: 0, prix_an_cts: 0, gouttes_mois: 30, ruches_max: 10, membres_max: 1, essai_jours: 0, avantages: ["Hors ligne <b>"], active: true },
  { id: "exploitation", nom: "Exploitation", ordre: 3, prix_mois_cts: 1190, prix_an_cts: 11900, gouttes_mois: 600, ruches_max: null, membres_max: null, essai_jours: 30, avantages: [], active: true },
];

test("prix écrits comme dans l'application", () => {
  assert.equal(prix(390), "3,90 €"); assert.equal(prix(3900), "39 €"); assert.equal(prix(1190), "11,90 €");
});

test("lignes : limites, gouttes, avantages", () => {
  assert.deepEqual(lignes(BASE[1]), ["Jusqu'à 10 ruches", "Pour une personne", "30 gouttes d'API par mois", "Hors ligne <b>"]);
  assert.deepEqual(lignes(BASE[2]).slice(0, 2), ["Ruches sans limite", "Équipe sans limite"]);
});

test("cartes : ordre de la base, prix, essai, la plus chère en avant, texte échappé", () => {
  const h = cartes(BASE);
  assert.ok(h.indexOf("Découverte") < h.indexOf("Rucher") && h.indexOf("Rucher") < h.indexOf("Exploitation"));
  assert.match(h, /3,90 €<small> \/ mois<\/small>/);
  assert.match(h, /ou 39 € par an/);
  assert.match(h, /Essayer 30 jours gratuitement/);
  assert.equal((h.match(/class="offre forte"/g) || []).length, 1);
  assert.ok(h.lastIndexOf('class="offre forte"') > h.indexOf("Rucher"));
  assert.ok(!h.includes("<b>") && h.includes("&lt;b&gt;"));
  assert.equal(cartes([]), ""); assert.equal(cartes(null), "");
});

test("la page ne contient aucun prix écrit à la main", () => {
  const page = readFileSync(new URL("../../landing/public/index.html", import.meta.url), "utf8");
  assert.ok(!/\d+,\d{2} €|\d+ € ?\/ ?mois/.test(page), "un prix est écrit dans landing/public/index.html");
  assert.match(page, /id="offres-liste"/);
});

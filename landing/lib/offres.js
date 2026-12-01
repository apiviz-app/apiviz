// apiviz — landing : cartes des offres, construites à partir de la table « offres » de la base (migration 029).
// La base fait foi : aucun prix, aucune limite ni aucun avantage n'est écrit dans la page. Fonctions pures, testées par
// tests/unitaires/landing-offres.test.mjs.

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Prix en centimes : « 39 € », « 11,90 € » (même écriture que l'application). */
export const prix = (cts) => (cts % 100 === 0 ? `${cts / 100} €` : `${(cts / 100).toFixed(2).replace(".", ",")} €`);

const COCHE = (couleur) => `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${couleur}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>`;

/** Lignes d'une carte : limites, gouttes d'API, puis les avantages de la base. */
export function lignes(o) {
  const l = [];
  if (o.ruches_max) l.push(`Jusqu'à ${o.ruches_max} ruches`);
  else l.push("Ruches sans limite");
  if (o.membres_max) l.push(o.membres_max === 1 ? "Pour une personne" : `Jusqu'à ${o.membres_max} personnes`);
  else l.push("Équipe sans limite");
  if (o.gouttes_mois) l.push(`${o.gouttes_mois} gouttes d'API par mois`);
  for (const a of o.avantages || []) if (a) l.push(a);
  return l;
}

/** Une carte d'offre. La plus chère est mise en avant (fond sapin). */
export function carte(o, forte) {
  const gratuit = !o.prix_mois_cts && !o.prix_an_cts;
  const prixHtml = gratuit ? "Gratuit"
    : `${esc(prix(o.prix_mois_cts))}<small> / mois</small>`;
  const sous = gratuit ? "Pour toujours" : o.prix_an_cts ? `ou ${esc(prix(o.prix_an_cts))} par an` : "";
  const essai = !gratuit && o.essai_jours ? `Essayer ${o.essai_jours} jours gratuitement` : gratuit ? "Commencer gratuitement" : "Choisir cette offre";
  return `<div class="offre${forte ? " forte" : ""}">
      ${forte ? '<span class="badge">Le plus complet</span>' : ""}
      <h3 class="titre" style="font-size:24px">${esc(o.nom)}</h3>
      <div style="display:flex;flex-direction:column;gap:6px"><p class="prix">${prixHtml}</p>${sous ? `<p class="sous">${sous}</p>` : ""}</div>
      <ul class="coche" style="flex-grow:1">${lignes(o).map((x) => `<li>${COCHE(forte ? "#F6C453" : "#1F7350")}<span>${esc(x)}</span></li>`).join("")}</ul>
      <a class="btn ${forte ? "btn-miel" : "btn-clair"}" href="https://app.apiviz.fr/">${esc(essai)}</a>
    </div>`;
}

/** Toutes les cartes, dans l'ordre de la base ; vide si la base n'a rien renvoyé d'exploitable. */
export function cartes(offres) {
  const liste = (Array.isArray(offres) ? offres : []).filter((o) => o && o.nom && o.active !== false)
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  if (!liste.length) return "";
  const max = Math.max(...liste.map((o) => o.prix_mois_cts || 0));
  return liste.map((o) => carte(o, max > 0 && o.prix_mois_cts === max)).join("");
}

// apiviz — landing page. Redirige www vers le domaine nu, sert les fichiers de public/ et, sur la page d'accueil,
// remplace la liste des offres par celles de la base (table « offres », lisible sans compte). La base fait foi :
// si elle ne répond pas, la page garde son message d'attente, sans prix inventé.
import { cartes } from "./lib/offres.js";

const CHAMPS = "id,nom,ordre,prix_mois_cts,prix_an_cts,gouttes_mois,ruches_max,membres_max,essai_jours,avantages,active";
const GARDE = 600; // secondes : un changement de prix dans la base apparaît sur apiviz.fr en 10 minutes au plus.

async function offres(env, ctx) {
  if (!env.SUPABASE_URL || !env.SUPABASE_CLE) return "";
  const cache = caches.default;
  const cle = new Request("https://apiviz.fr/__offres-v1");
  const deja = await cache.match(cle);
  if (deja) return deja.text();
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/offres?select=${CHAMPS}&active=eq.true&order=ordre`, {
      headers: { apikey: env.SUPABASE_CLE, Accept: "application/json" },
      cf: { cacheTtl: GARDE },
    });
    if (!r.ok) return "";
    const html = cartes(await r.json());
    if (html) ctx.waitUntil(cache.put(cle, new Response(html, { headers: { "Cache-Control": `max-age=${GARDE}` } })));
    return html;
  } catch {
    return "";
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.apiviz.fr") {
      url.hostname = "apiviz.fr";
      return Response.redirect(url.toString(), 301);
    }
    const res = await env.ASSETS.fetch(request);
    let out = new Response(res.body, res);
    const accueil = url.pathname === "/" || url.pathname === "/index.html";
    if (accueil && res.ok && (res.headers.get("Content-Type") || "").includes("text/html")) {
      const html = await offres(env, ctx);
      if (html) out = new HTMLRewriter().on("#offres-liste", { element: (e) => { e.setInnerContent(html, { html: true }); } }).transform(out);
      out.headers.set("Cache-Control", "public, max-age=300");
    }
    out.headers.set("X-Content-Type-Options", "nosniff");
    out.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return out;
  },
};

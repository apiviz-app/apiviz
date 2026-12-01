// Documentation (30 nov. 2026) : une personne ou une IA doit pouvoir comprendre Apiviz en lisant les documents.
// Ce test garde le plan à jour : liens qui mènent quelque part, chaque document de docs/ listé dans docs/README.md,
// chaque script, domaine, fonction serveur et action cité dans docs/ARCHITECTURE.md, chaque table dans
// docs/MODELE_DE_DONNEES.md. Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const IGNORES = new Set([".git", "node_modules", "android", "ios", "_site", "_cloudflare", "_mobile", "dist"]);
function fichiers(dossier, fin, liste = []) {
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    if (IGNORES.has(e.name)) continue;
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) fichiers(p, fin, liste);
    else if (e.name.endsWith(fin)) liste.push(p);
  }
  return liste;
}
const lire = (p) => fs.readFileSync(p, "utf8");
const sansCode = (t) => t.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");

test("chaque lien relatif d'un document mène à un fichier ou dossier existant", () => {
  const casses = [];
  for (const f of fichiers(".", ".md")) {
    for (const [, cible] of sansCode(lire(f)).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(cible)) continue;
      const chemin = decodeURIComponent(cible.split("#")[0]);
      if (!fs.existsSync(path.join(path.dirname(f), chemin))) casses.push(`${f} → ${cible}`);
    }
  }
  assert.deepEqual(casses, [], "Liens cassés :\n" + casses.join("\n"));
});

test("chaque document de docs/ est listé dans docs/README.md", () => {
  const plan = lire("docs/README.md");
  const manquants = fichiers("docs", ".md")
    .map((f) => path.relative("docs", f).split(path.sep).join("/"))
    .filter((f) => f !== "README.md" && !/^ROADMAP\/(ITERATIONS\/ITERATION_|PROMPTS_CLAUDE\/PROMPT_ITERATION_)\d+\.md$/.test(f))
    .filter((f) => !plan.includes(`(${f})`));
  assert.deepEqual(manquants, [], "À ajouter dans docs/README.md :\n" + manquants.join("\n"));
});

test("docs/ARCHITECTURE.md cite chaque script, domaine, fonction serveur et action", () => {
  const archi = lire("docs/ARCHITECTURE.md");
  const attendus = [
    ...[...lire("index.html").matchAll(/<script[^>]*src="\.\/([^"]+)"/g)].map((m) => m[1]),
    ...fs.readdirSync("src/domaines", { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `src/domaines/${e.name}/`),
    ...fs.readdirSync("supabase/functions", { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `supabase/functions/${e.name}/`),
    ...fs.readdirSync(".github/workflows").filter((f) => f.endsWith(".yml")),
  ];
  const manquants = attendus.filter((a) => !archi.includes(a));
  assert.deepEqual(manquants, [], "À citer dans docs/ARCHITECTURE.md :\n" + manquants.join("\n"));
});

test("docs/MODELE_DE_DONNEES.md cite chaque table créée par une migration", () => {
  const modele = lire("docs/MODELE_DE_DONNEES.md");
  const tables = new Set();
  for (const f of fichiers("migrations", ".sql")) {
    for (const [, t] of lire(f).matchAll(/create table (?:if not exists )?(?:public\.)?([a-z_0-9]+)/gi)) tables.add(t.toLowerCase());
  }
  const manquantes = [...tables].filter((t) => !modele.includes("`" + t + "`"));
  assert.deepEqual(manquantes, [], "À ajouter dans docs/MODELE_DE_DONNEES.md :\n" + manquantes.join("\n"));
});

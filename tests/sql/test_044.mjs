// Tests SQL de la migration 044 : visite sans valeur par défaut, fin de traitement contrôlée (test du 5 déc. 2026).
// Usage (depuis la racine du dépôt) : node tests/sql/test_044.mjs
import fs from "node:fs";
import { base, deuxExploitations, donnees, en, verificateur, erreur, id, E1 } from "./socle.mjs";

const { verif, fin } = verificateur();
const db = await base({ jusqua: "043-paiements.sql" });
await deuxExploitations(db);
await donnees(db);
const R1 = id(1, 3), V1 = id(1, 4);
// Ancienne saisie fautive, enregistrée avant 044 (fin au 1er nov. pour une pose au 4 déc.).
await db.exec(`update public.visites set date_visite = '2026-12-04', traitement = 'Candy', retrait_prevu = '2026-11-01' where id = '${V1}'`);

const sql = fs.readFileSync("migrations/044-visite-sans-defaut-fin-traitement.sql", "utf8");
try { await db.exec(sql); verif(true, "044 appliquée sur une base avec une saisie fautive"); } catch (e) { verif(false, "044 : " + e.message); fin("Migration 044"); }
try { await db.exec(sql); verif(true, "044 relançable"); } catch (e) { verif(false, "044 relancée : " + e.message); }

const val = async (q) => (await db.query(q)).rows[0];
const creer = (p) => db.query(`select public.creer_visite($1::jsonb) as id`, [JSON.stringify({ ruche_id: R1, ...p })]);
await en(db, "a@x.fr", E1);

// n° 3 : rien de pré-rempli. Champs absents ou vides → NULL.
const a = (await creer({ date_visite: "2026-12-05", note: "note seule" })).rows[0].id;
const va = await val(`select activite, provisions, reine from public.visites where id = '${a}'`);
verif(va.activite === null && va.provisions === null && va.reine === null, `visite « note seule » : activité, provisions, reine non renseignées (${JSON.stringify(va)})`);
const b = (await creer({ date_visite: "2026-12-05", activite: "Forte", provisions: "", reine: "" })).rows[0].id;
const vb = await val(`select activite, provisions, reine from public.visites where id = '${b}'`);
verif(vb.activite === "Forte" && vb.provisions === null && vb.reine === null, "valeurs vides → NULL, valeur touchée gardée");
verif(!!(await erreur(db, `select public.creer_visite($1::jsonb)`, [JSON.stringify({ ruche_id: R1, provisions: "Énormes" })])), "valeur inconnue toujours refusée (check)");
// L'ancienne version envoie toujours les trois valeurs.
const c = (await creer({ date_visite: "2026-12-05", activite: "Normale", provisions: "Moyennes", reine: "Vue" })).rows[0].id;
verif((await val(`select provisions from public.visites where id = '${c}'`)).provisions === "Moyennes", "ancienne version : trois valeurs enregistrées");
// État de la ruche : inchangé si non choisi.
await db.exec(`update public.ruches set etat = 'À surveiller' where id = '${R1}'`);
await creer({ date_visite: "2026-12-05" });
verif((await val(`select etat from public.ruches where id = '${R1}'`)).etat === "À surveiller", "état non choisi : la ruche garde le sien");

// n° 2 : fin du traitement.
const e1 = await erreur(db, `select public.creer_visite($1::jsonb)`, [JSON.stringify({ ruche_id: R1, date_visite: "2026-12-04", traitement: "Apivar", retrait_prevu: "2026-11-01" })]);
verif(!!e1 && /après la pose du 04\/12\/2026/.test(e1), `fin avant la pose : refusée avec un message clair (${e1})`);
const e2 = await erreur(db, `select public.creer_visite($1::jsonb)`, [JSON.stringify({ ruche_id: R1, date_visite: "2026-12-04", traitement: "Apivar", retrait_prevu: "2027-07-01" })]);
verif(!!e2 && /plus de 6 mois/.test(e2), "fin à plus de 6 mois : refusée");
const ok = (await creer({ date_visite: "2026-12-04", traitement: "Apivar", retrait_prevu: "2027-02-12" })).rows[0].id;
verif(!!ok, "fin dans 10 semaines : acceptée");
verif(!!(await creer({ date_visite: "2026-12-04", traitement: "Apivar", retrait_prevu: "2026-12-04" })).rows[0].id, "fin le jour de la pose : acceptée");
verif(!!(await erreur(db, `insert into public.visites (ruche_id, date_visite, retrait_prevu) values ('${R1}', '2026-12-04', '2026-12-01')`)), "insertion directe fautive : refusée");
// Modifications.
verif(!!(await erreur(db, `update public.visites set retrait_prevu = '2026-11-30' where id = '${ok}'`)), "modification qui rend la fin antérieure : refusée");
verif(!!(await erreur(db, `update public.visites set date_visite = '2027-03-01' where id = '${ok}'`)), "date de visite déplacée après la fin : refusée");
verif(!(await erreur(db, `update public.visites set note = 'corrigée' where id = '${V1}'`)), "ancienne saisie fautive : la note se corrige");
verif(!(await erreur(db, `update public.visites set date_visite = '2026-12-03' where id = '${V1}'`)), "ancienne saisie fautive : la date se corrige sans toucher à la fin");
verif(!!(await erreur(db, `update public.visites set retrait_prevu = '2026-10-01' where id = '${V1}'`)), "ancienne saisie fautive : une nouvelle fin fautive est refusée");
verif(!(await erreur(db, `update public.visites set retrait_prevu = '2027-01-15' where id = '${V1}'`)), "ancienne saisie fautive : une fin juste est acceptée");
// modifier_saisie (corrections, hors ligne v2) passe par les mêmes règles.
const m = await erreur(db, `select public.modifier_saisie($1::jsonb)`, [JSON.stringify({ table: "visites", id: ok, champs: { retrait_prevu: "2026-11-01" } })]);
verif(!!m, "modifier_saisie : fin avant la pose refusée");
fin("Migration 044");

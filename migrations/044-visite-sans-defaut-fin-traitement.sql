-- Apiviz — migration 044 : visite sans valeur par défaut, fin de traitement contrôlée (v5.94, correctifs bloquants du
-- test complet du 5 déc. 2026, n° 2 et 3).
--
-- Contenu :
--   1. visites.activite, provisions, reine deviennent facultatives : un choix non touché pendant la visite n'est plus
--      enregistré comme observé (avant, le formulaire pré-cochait « Normale », « Moyennes », « Non cherchée » parce que la
--      base les exigeait). Les contrôles de valeurs (check) restent : NULL veut dire « non renseigné ».
--   2. creer_visite : une valeur vide ('') de ces trois champs devient NULL (sinon le check la refuserait). Le reste est
--      repris tel quel de 023.
--   3. Fin de traitement : déclencheur visites_retrait_apres_pose. Refuse une fin prévue (retrait_prevu) antérieure à la
--      pose (date_visite) ou à plus de 6 mois de celle-ci, à la création et quand une modification rend la ligne fautive.
--      Une ancienne ligne déjà fautive reste modifiable (note, date…) sans être bloquée : le registre l'affiche
--      « à corriger ». Un déclencheur plutôt qu'un check : un check « not valid » bloquerait toute modification de ces
--      anciennes lignes, et le formulaire de correction n'a pas encore les champs du traitement (test du 5 déc., n° 4).
-- Dépendances : 000, 007 (retrait_prevu), 014 (exiger_ecriture), 020 et 023 (colonnes de creer_visite).
-- Casse l'ancienne version : NON pour l'écriture (elle envoie toujours les trois valeurs, et une fin avant la pose était
--   déjà une erreur de saisie). À la lecture, une visite enregistrée par la v5.94 sans activité, provisions ou reine
--   s'affiche sans ces mentions dans l'ancienne version (champ vide).
-- Relançable : oui (drop not null, create or replace, drop trigger if exists).
-- Sécurité : creer_visite garde ses droits (authenticated) ; la fonction du déclencheur n'est exécutable par personne.

-- 1. Champs facultatifs -----------------------------------------------------------------------------------------------
alter table public.visites alter column activite drop not null;
alter table public.visites alter column provisions drop not null;
alter table public.visites alter column reine drop not null;

-- 2. creer_visite (023, avec nullif sur activite, provisions, reine) ------------------------------------------------
create or replace function public.creer_visite(p jsonb)
returns uuid language plpgsql set search_path = '' as $$
declare
  v_id uuid := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid());
  i jsonb;
  dispo numeric;
  nom_article text;
  v_observes text[];
  v_force smallint;
  v_cellules text := nullif(p->>'cellules_royales', '');
  v_oeufs boolean := case when jsonb_typeof(p->'oeufs_vus') = 'boolean' then (p->>'oeufs_vus')::boolean end;
begin
  if exists (select 1 from public.visites where id = v_id) then
    return v_id;
  end if;
  perform public.exiger_ecriture();
  if not exists (select 1 from public.ruches where id = nullif(p->>'ruche_id', '')::uuid) then
    raise exception 'Ruche introuvable';
  end if;
  if coalesce(p->>'force', '') <> '' and (p->>'force') !~ '^[0-9]+$' then
    raise exception 'La force se note de 1 à 5';
  end if;
  v_force := nullif(p->>'force', '')::int;
  if v_force is not null and v_force not between 1 and 5 then
    raise exception 'La force se note de 1 à 5';
  end if;
  if v_cellules is not null and v_cellules not in ('Aucune', 'Ouvertes', 'Operculées') then
    raise exception 'Cellules royales : « Aucune », « Ouvertes » ou « Operculées »';
  end if;
  -- observes : absent ou null = visite complète ; sinon la liste des champs touchés (peut être vide).
  if jsonb_typeof(p->'observes') = 'array' then
    select coalesce(array_agg(x), '{}') into v_observes from jsonb_array_elements_text(p->'observes') x;
  end if;
  insert into public.visites (id, ruche_id, date_visite, activite, provisions, reine, poids_kg, note, auteur, couvain, varroa,
                              traitement, lot_produit, traitement_dose, retrait_prevu, ordonnance, varroa_methode, varroa_abeilles,
                              observes, duree_s, force, oeufs_vus, cellules_royales)
  values (v_id, (p->>'ruche_id')::uuid, coalesce((p->>'date_visite')::date, current_date), nullif(p->>'activite', ''),
          nullif(p->>'provisions', ''), nullif(p->>'reine', ''), nullif(p->>'poids_kg', '')::numeric,
          coalesce(p->>'note', ''), coalesce(auth.jwt() ->> 'email', ''),
          coalesce(p->>'couvain', ''), nullif(p->>'varroa', '')::int,
          coalesce(p->>'traitement', ''), coalesce(p->>'lot_produit', ''),
          coalesce(p->>'traitement_dose', ''), nullif(p->>'retrait_prevu', '')::date,
          coalesce((p->>'ordonnance')::boolean, false),
          coalesce(p->>'varroa_methode', ''), nullif(p->>'varroa_abeilles', '')::int,
          v_observes, case when nullif(p->>'duree_s', '') is null then null else greatest((p->>'duree_s')::int, 0) end,
          v_force, v_oeufs, v_cellules);
  for i in select * from jsonb_array_elements(coalesce(p->'intrants', '[]'::jsonb)) loop
    select stock, nom into dispo, nom_article from public.articles
      where id = (i->>'article_id')::uuid for update;
    if dispo is null then raise exception 'Article introuvable'; end if;
    if dispo < (i->>'quantite')::numeric then
      raise exception 'Stock insuffisant pour % (reste %)', nom_article, dispo;
    end if;
    insert into public.visite_intrants (visite_id, article_id, quantite)
    values (v_id, (i->>'article_id')::uuid, (i->>'quantite')::numeric);
  end loop;
  if coalesce(p->>'etat', '') <> '' then
    update public.ruches set etat = p->>'etat' where id = (p->>'ruche_id')::uuid;
  end if;
  return v_id;
end;
$$;
revoke all on function public.creer_visite(jsonb) from public, anon;
grant execute on function public.creer_visite(jsonb) to authenticated;

-- 3. Fin de traitement ------------------------------------------------------------------------------------------------
create or replace function public.controler_fin_traitement() returns trigger
language plpgsql set search_path = '' as $$
declare
  fautive boolean := new.retrait_prevu is not null
    and (new.retrait_prevu < new.date_visite or new.retrait_prevu > (new.date_visite + interval '6 months')::date);
  deja_fautive boolean := false;
begin
  if not fautive then return new; end if;
  if tg_op = 'UPDATE' then
    deja_fautive := old.retrait_prevu is not null
      and (old.retrait_prevu < old.date_visite or old.retrait_prevu > (old.date_visite + interval '6 months')::date);
    -- Ancienne saisie déjà fautive, fin inchangée : on laisse corriger le reste.
    if deja_fautive and new.retrait_prevu is not distinct from old.retrait_prevu then return new; end if;
  end if;
  if new.retrait_prevu < new.date_visite then
    raise exception 'La fin du traitement doit être après la pose du %', to_char(new.date_visite, 'DD/MM/YYYY')
      using hint = 'retrait_avant_pose';
  end if;
  raise exception 'La fin du traitement est à plus de 6 mois de la pose du % : vérifie la date', to_char(new.date_visite, 'DD/MM/YYYY')
    using hint = 'retrait_trop_loin';
end;
$$;
revoke all on function public.controler_fin_traitement() from public, anon, authenticated;

drop trigger if exists visites_retrait_apres_pose on public.visites;
create trigger visites_retrait_apres_pose
  before insert or update of retrait_prevu, date_visite on public.visites
  for each row execute function public.controler_fin_traitement();

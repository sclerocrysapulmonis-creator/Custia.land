-- CUSTIA Stage 13.1 — allow character owners to delete their own characters.
-- Before this, the only DELETE policy on custia_characters was custia_manager_delete
-- (Manager / Special Manager). Owners saw the DELETE button, but Supabase removed 0 rows
-- and the site showed "Delete not authorized. Check SQL setup."
-- Run once in Supabase > SQL Editor. Related rows (wallet, awakening, extras,
-- relationships, private data) already use ON DELETE CASCADE.

DROP POLICY IF EXISTS custia_owner_delete ON public.custia_characters;
CREATE POLICY custia_owner_delete ON public.custia_characters
  FOR DELETE TO authenticated
  USING (owner = auth.uid());

-- Check who owns a character (e.g. T-rex) if it still won't delete:
-- SELECT id, alias, number, owner, the_seven FROM public.custia_characters WHERE alias ILIKE '%rex%';

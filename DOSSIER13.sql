-- CUSTIA Stage 13.2 — Prisoner File (dossier): criminal records, 6 archive documents, theme song.
-- Does not touch accounts, emails or auth tables.

CREATE TABLE IF NOT EXISTS public.custia_dossier13 (
  character_id uuid PRIMARY KEY REFERENCES public.custia_characters(id) ON DELETE CASCADE,
  criminal    jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {cases:[{date,charge,verdict}], sentence}
  archive     jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {birth:{..}, education:{..}, power:{..}, ties:{..}, work:{..}, arrest:{..}}
  theme_path  text,
  theme_title text,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT custia_dossier13_size CHECK (pg_column_size(criminal) + pg_column_size(archive) < 120000)
);
ALTER TABLE public.custia_dossier13 ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS custia_dossier13_read ON public.custia_dossier13;
CREATE POLICY custia_dossier13_read ON public.custia_dossier13 FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS custia_dossier13_insert ON public.custia_dossier13;
CREATE POLICY custia_dossier13_insert ON public.custia_dossier13 FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.custia_characters c WHERE c.id = character_id AND c.owner = auth.uid())
              AND (theme_path IS NULL OR theme_path LIKE auth.uid()::text || '/%'));

DROP POLICY IF EXISTS custia_dossier13_update ON public.custia_dossier13;
CREATE POLICY custia_dossier13_update ON public.custia_dossier13 FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.custia_characters c WHERE c.id = character_id AND c.owner = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.custia_characters c WHERE c.id = character_id AND c.owner = auth.uid())
              AND (theme_path IS NULL OR theme_path LIKE auth.uid()::text || '/%'));

DROP POLICY IF EXISTS custia_dossier13_delete ON public.custia_dossier13;
CREATE POLICY custia_dossier13_delete ON public.custia_dossier13 FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.custia_characters c WHERE c.id = character_id AND c.owner = auth.uid()));

GRANT SELECT ON public.custia_dossier13 TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.custia_dossier13 TO authenticated;

-- Theme songs: public read, owner writes only inside their own folder, mp3 only, 10 MB.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('custia-themes', 'custia-themes', true, 10485760, ARRAY['audio/mpeg'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 10485760, allowed_mime_types = ARRAY['audio/mpeg'];

DROP POLICY IF EXISTS custia_themes_insert ON storage.objects;
CREATE POLICY custia_themes_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'custia-themes' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS custia_themes_delete ON storage.objects;
CREATE POLICY custia_themes_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'custia-themes' AND (storage.foldername(name))[1] = auth.uid()::text);

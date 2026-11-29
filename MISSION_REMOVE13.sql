-- CUSTIA Stage 13.1 — remove completed missions from the board (soft delete).
-- Missions are hidden, not erased, so mission rewards in character history stay intact.
-- Allowed: the mission issuer, or Manager / Special Manager. Only completed/closed missions.

ALTER TABLE public.custia_missions938 ADD COLUMN IF NOT EXISTS hidden_at timestamptz;

CREATE OR REPLACE FUNCTION public.custia_mission_list938()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
SELECT COALESCE(jsonb_agg(jsonb_build_object(
  'id', m.id, 'title', m.title, 'details', m.details, 'issuer_role', m.issuer_role,
  'is_issuer', COALESCE(m.issuer = auth.uid(), false),
  'reward', m.reward, 'capacity', m.capacity, 'difficulty', m.difficulty,
  'fatality_risk', m.fatality_risk, 'opens_at', m.opens_at, 'created_at', m.created_at,
  'participant_count', (SELECT count(*) FROM public.custia_mission_members938 p WHERE p.mission_id = m.id),
  'status', CASE WHEN m.status IN ('completed','closed') THEN 'Unavailable'
                 WHEN m.status = 'ongoing' THEN 'Ongoing'
                 WHEN m.opens_at > now() THEN 'Open on time'
                 ELSE 'Available' END,
  'can_remove', (m.status IN ('completed','closed') AND auth.uid() IS NOT NULL AND
                 (m.issuer = auth.uid() OR COALESCE(public.custia_staff_role(),'') IN ('Manager','Special Manager')))
) ORDER BY m.created_at DESC), '[]'::jsonb)
FROM public.custia_missions938 m
WHERE m.hidden_at IS NULL;
$function$;

CREATE OR REPLACE FUNCTION public.custia_mission_hide938(p_mission uuid)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE m public.custia_missions938%rowtype;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  SELECT * INTO m FROM public.custia_missions938 WHERE id = p_mission FOR UPDATE;
  IF NOT FOUND OR m.hidden_at IS NOT NULL THEN RAISE EXCEPTION 'Mission not found'; END IF;
  IF m.status NOT IN ('completed','closed') THEN RAISE EXCEPTION 'Only completed missions can be removed'; END IF;
  IF m.issuer IS DISTINCT FROM auth.uid()
     AND COALESCE(public.custia_staff_role(),'') NOT IN ('Manager','Special Manager') THEN
    RAISE EXCEPTION 'Only the issuer or a Manager may remove this mission';
  END IF;
  UPDATE public.custia_missions938 SET hidden_at = now() WHERE id = p_mission;
  RETURN 'Mission removed from the board';
END;
$function$;

REVOKE ALL ON FUNCTION public.custia_mission_hide938(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.custia_mission_hide938(uuid) TO authenticated;

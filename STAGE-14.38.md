# Stage 14.38 — admins: unlimited characters + theme picker only for guests/admins

DB (already applied, migration custia_admins14_theme_unlimited):
- custia_private.unlimited_chars: + Lipponnz, nu99et_7   (now: pulnis_8, saynis.ai, Lipponnz, nu99et_7)
- custia_private.admins: PULMONIS (pulnis_8), Lipponnz, nu99et_7
- public.custia_theme_admin14() → true for admins

Frontend:
- theme-preview14.js v2: the "THEME · …" picker shows only for guests (signed out) and admins.
  Other signed-in members don't see it, and any old preview theme they picked is cleared.
- 10 pages bumped to theme-preview14.js?v=2

NOTE: these html files were also changed in 14.34–14.37 (health versions) — this zip has the latest copies.
Upload all files in this zip.

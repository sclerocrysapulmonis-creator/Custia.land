# Stage 14.39 — Judge: PASS SENTENCE (execution, live for testing)
(cumulative: includes 14.34–14.38 — upload everything in this zip)

DB (already applied: custia_judge14_verdicts, custia_judge14_exec_notice_guard):
- custia_verdicts14 table (charge, statement, judge, notice id, revoked)
- custia_judge14_sentence(character, charge, statement): Judge only · prisoners only (incl. The Seven) · not own character
  → life_status = dead immediately + Execution notice published (paper renderer signs it "Gel")
- custia_judge14_revive(character): ADMINS only (PULMONIS, Lipponnz, nu99et_7) — alive again, notice archived (testing)
- custia_judge14_verdict(character): latest active verdict (shown on the dead prisoner's file)
- execution-notice guard now also allows notices created by the Judge's sentence

Frontend:
- judge14.js / judge14.css (database.html): "⚖ PASS SENTENCE" on other players' living prisoner files (Judge theme);
  verdict form: charge*, statement, type the prisoner number to confirm → bell toll, done screen
- dead prisoner file: "⚖ SENTENCED TO DEATH" box with charge/judge/date; admins get "↺ REVIVE (TEST · ADMIN)"
- fix: the ✚ CALL DOCTOR / TREATMENT HISTORY buttons on files were hidden by an old database-page rule → now visible
- versions: health14.js v8 (8 pages), judge14 v1

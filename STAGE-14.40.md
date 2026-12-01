# Stage 14.40 — Execution Day minigame LIVE (Clairvoyant / Judge)
(cumulative: includes 14.34–14.39 — upload everything in this zip)

New page: execution.html (+ execution14.js / execution14.css) — from the "Judgment event" preview, now real:
1. SCHEDULE (Clairvoyant / Judge only): date & time + note → publishes an "EXECUTION DAY" notice
2. START EVENT → weighted draw of REAL living prisoners (zone weights, 2–8 prisoners, tap a card to exclude)
3. Trial by Combat (d20 skills) → loser goes to the verdict
4. SENTENCED = character really dies (status Dead + verdict on file) · SPARED = alive
5. END EVENT → results notice on the board; "Another draw" keeps the same event
- everyone signed in sees the schedule + past results; cancel archives the notice
- admins revive from the prisoner file (↺ REVIVE · from 14.39)
- "⚖ EXECUTION DAY" shortcut (bottom-right) for Clairvoyant & Judge on index / announcement / missions / portal / database

DB (already applied: custia_exec14_execution_day): custia_exec_events14 + custia_exec14_host/schedule/list/pool/start/verdict/finish/cancel

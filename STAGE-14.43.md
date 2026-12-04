# Stage 14.43 — Admin board
(cumulative: includes 14.34–14.42 — upload everything in this zip)

Data (already done): Tabes → saynis.ai · saynis.ai added to admins.

admin.html (+ admin14.js / admin14.css) — admins only, link "⚙ ADMIN" bottom-right on index/announcement/missions/portal/database
1. Site switches (admins are never blocked):
   · Character creation ON/OFF (OFF = players can sign in but the database refuses new characters)
   · Minigame · Doctor treatment ON/OFF (health page "START TREATMENT" shows "closed for an update")
   · Minigame · Execution Day ON/OFF (execution.html shows "closed for an update")
2. Post an announcement (title, details, category, paper style Clairvoyant/Manager/Guard/Teacher/Doctor/Judge, pin)
3. Characters: search + DELETE (type the name to confirm; Sanguis stays protected)
4. Accounts: usernames only (no e-mails), joined / last sign-in / character count / staff role;
   DELETE ACCOUNT removes the account and all of its characters (type the username to confirm).
   Admin accounts and your own account can't be deleted. Their old notices/missions move to the deleting admin.

DB (applied: custia_admin14_board): custia_private.site_settings, custia_site14_settings, custia_admin14_set/chars/
delete_char/users/delete_user/post; custia_limit_chars now honours "creation_open".

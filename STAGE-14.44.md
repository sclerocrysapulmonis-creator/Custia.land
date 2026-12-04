# Stage 14.44 — fix: "⚙ ADMIN" button not showing

Cause: the admin check ran once, before the sign-in session had loaded → answered "not admin" and never re-checked.
Fix (judge14.js v3): re-checks after 0 / 1.5 / 4 / 9 / 20 s and whenever you sign in/out.
Pages bumped to judge14.js?v=3: index, announcement, missions, portal, database.
admin.html / admin14.js / admin14.css included again (same as 14.43) in case they weren't uploaded.

Upload all files (requires 14.43 to be uploaded too).

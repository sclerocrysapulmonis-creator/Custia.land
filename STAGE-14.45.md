# Stage 14.45 — Report Admin · Q&A · Community support · Facebook  (+ admin board moved to profile)
(cumulative: includes 14.34–14.44 — upload everything EXCEPT custia-sheet-sync.gs)

Home page (index):
- "Report Admin" (dock) → form: Discord username*, topic, report* → ticket code (R-XXXXXX)
  · signed in: on-site notice "ADMIN REPLIED" when answered + "My reports & answers" tab
  · guest: "Check a ticket" with the code
- "Q&A" (dock) and "01 / GENERAL INQUIRIES" → form: e-mail*, Discord (optional), question* → code Q-XXXXXX;
  the answer is e-mailed by the Google Sheet script
- "02 / COMMUNITY SUPPORT" → support panel (text + link set on the Admin board)
- "03 / DISCORD COMMUNITY" → now "03 / COMMUNITY FACEBOOK PAGE" → https://www.facebook.com/share/1CRYZ7quJp/
- "SIMULATED CONTACT CHANNELS — NOT CONNECTED" → "Reports & questions go straight to the admins"

Admin board:
- entry moved: "⚙ ADMIN BOARD" button on the admin's own profile (portal.html, under the name) — floating button removed
- new panels: REPORTS & QUESTIONS (filter, answer, close) · COMMUNITY SUPPORT text/link · SHOW SHEET KEY

Google Sheet: custia-sheet-sync.gs (Apps Script, see the header for the 3 setup steps)
DB (applied): custia_tickets14 + custia_ticket14_submit/mine/lookup/seen, custia_admin14_tickets/answer/sheet_token,
custia_sheet14_pull/answer (token-protected), site setting "donate".
New files: support14.js / support14.css (loaded on index, announcement, database, missions, portal, leaderboard, mail, health)

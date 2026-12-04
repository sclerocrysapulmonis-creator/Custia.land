# Stage 14.53 — fix endless sign-in loop on the admin site
- support14.js v9: "⚙ ADMIN BOARD" refreshes your token and hands ONLY the access token to
  https://admincustia-1db5.vercel.app/ (the admin site never refreshes it → your main-site login stays valid)
- admin site (custia-admin-site.zip → index.html): no more Discord/supabase login on that site at all;
  it keeps the handed-over token (~1 hour), then asks you to open it again from your profile.
Upload this zip to the main site AND index.html of custia-admin-site.zip to the admincustia project.
(If 14.52 is not uploaded yet, upload 14.52 first.)

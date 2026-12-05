# Stage 14.57 — admins edit NPC / The Seven / personnel together
DATABASE (already live):
- Frolic → owner NUGGET (full-body picture kept).
- Admins (Corodie, Pulmonis_a, Lip, NUGGET) can edit any character that is owned by an admin AND is NPC, The Seven, or personnel
  (guard/teacher/doctor/judge): character fields, real name, dossier records/relationships, teacher shelf.
  Players' own characters are not affected. Only the real owner can delete. Owner, number and rank stay locked.
- Pictures for admin-owned characters may live in any admin's folder (fixes full-body breaking when one admin edits another's character).
  New: custia_admin_shared(), custia_admin_shared_ids(), trigger custia_image_owner_path (replaces the 2 path check constraints).
SITE:
- directory-online.js: shows EDIT CHARACTER / EDIT FILE to admins on shared characters; DELETE only for the real owner.
- database.html: loads the new directory-online.js.
Upload: database.html, directory-online.js

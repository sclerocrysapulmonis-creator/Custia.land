# Stage 14.41 — Height Comparison rebuilt

- height14.js / height14.css (database.html): the "Height Comparison" button now opens a new dialog
  · every character with a full-body image + height (prisoners, personnel, The Seven) stands on one floor
  · each figure is scaled so the visible body is exactly its height in cm:
    transparent margins are trimmed automatically; plain (white) backgrounds are removed and trimmed too
  · ruler every 10 cm, red floor line, hover = head-height line, tap a figure → opens its file
  · filters ALL / PRISONERS / PERSONNEL / THE SEVEN · sort by height / number · zoom · optional silhouettes
  · dead characters shown greyed · fits phone / iPad / desktop, light + dark theme
- the old ui0937 dialog is left in place but no longer opens

Upload: height14.js, height14.css, database.html
(database.html here = the 14.40 version + the 2 new lines, safe to overwrite)

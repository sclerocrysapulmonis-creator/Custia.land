# Stage 14.42 — Height Comparison fix (old dialog still showing)

- height14.js v2: takes over ANY old height-comparison button/dialog (id, text EN/TH/KO, or if the old
  dialog opens anyway it is closed and the new one opens) → new UI always shows, personnel included
- database.html: height14.js?v=2 / height14.css?v=2 (forces the browser to load the new files)

Upload ALL 3 files (height14.js, height14.css, database.html), then refresh.
Check: open the browser console and type  __custiaHeight14  → it should print "v2".

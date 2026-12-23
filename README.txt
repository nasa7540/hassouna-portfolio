Hassouna Ahmed Babrish — Interior Design Portfolio
Live: https://nasa7540.github.io/hassouna-portfolio/

Static site, no build step.
- index.html / app.js / data.js / style.css + apple-web.css + brand.css: main portfolio (fast, no WebGL).
- tour.html: optional immersive tour (loads three.js only on that page).
- r/: renders. og.jpg: 1200x630 share image.

Technical package (working drawings, sections, BOQs, materials):
put files in d/<project-id>/ and list them in DOCS inside data.js. The section appears on that project automatically.
3D walkthroughs: baked .glb models go in models/ (see models/README.txt).

Entrance (entrance.js / entrance.css, images in e/): drawn live in WebGL from the original renders; falls back to plain images.
Languages (i18n.js): Arabic on Arabic devices, English elsewhere; header button switches; ?lang=ar or ?lang=en forces one.
Bump the ?v= number in index.html and tour.html whenever a script or stylesheet changes.

3D room (room/)
- room/ is a stand-alone page: the Villa 01 master suite, built from Hassouna's own SketchUp file. The "Walk in 3D" button at the top of the entrance opens it.
- Text is in i18n.js like the rest of the site. room.js holds the byte sizes of the room files (SIZE); update them if a file is replaced, they drive the loading bar.
- room/lib is three.js 0.170 (MIT licence, three-LICENSE.txt), hosted here so the page needs no outside server.
- The ceiling chandelier was rebuilt from her renders because it is not in the SketchUp file.

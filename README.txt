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

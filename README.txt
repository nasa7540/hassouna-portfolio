Hassouna Ahmed Babrish — Interior Design Portfolio
Live: https://nasa7540.github.io/hassouna-portfolio/

Static site, no build step.
- index.html / app.js / data.js / style.css + apple-web.css + brand.css: main portfolio (fast, no WebGL).
- tour.html: optional immersive tour (loads three.js only on that page).
- r/: renders. og.jpg: 1200x630 share image.

Technical package (working drawings, sections, BOQs, materials):
put files in d/<project-id>/ and list them in DOCS inside data.js. The section appears on that project automatically.
3D walkthroughs: baked .glb models go in models/ (see models/README.txt).

# Droppey
The bilingual website runs on GitHub Pages from the root of main at https://droppey.com.

## Build and check
Use Node 22 or later. These commands do not install dependencies.

    node _src/build.mjs
    node _src/check.mjs
    node _src/sim/test-state.mjs

Open index.html locally or serve the project root. Commit the regenerated files with the source. Keep assets/ in the working tree. It supplies the images, logo, local Syne fonts, prebuilt WebGL bundle, checklists and example records.

## Editing
- Edit the main templates and text in _src/src/. Fleet and display interactions have dedicated modules there. Styles are combined in build.mjs.
- Edit the simulation in _src/sim/, references in _src/standards/, supporting and legal pages in _src/sub/, and the additional bilingual pages in _src/library/.
- Edit the 3D model in _src/film/reveal.js. From that directory run npm ci, node verify.mjs and node bundle.mjs. Then run both build and check again from the root.
- The simulations are illustrative. Model images link to PUDU, KEENON and Gausium. Product names and images belong to their respective owners. Verify new integrations separately.
- The contact and pilot forms use a separate HTTPS endpoint. When it cannot accept submissions, visitors can copy the contact address. Provider keys are server-side only. No configuration secrets belong in Git, the static build or browser storage.


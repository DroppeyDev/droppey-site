# Droppey

Static marketing site for https://droppey.com. GitHub Pages serves the root of main.

Run from a clean checkout with Node 22 or later. No dependencies or environment variables are needed.

    node _src/build.mjs
    node --check assets/js/site.js
    node --check assets/js/shadow.js
    node _src/check.mjs

Edit shared markup and page content in _src/build.mjs. The legal copy lives in _src/legal.json. Commit the regenerated pages with source changes. The checker verifies internal references, page IDs, the site domain, calculator examples and allowed public file types.

Treat the entire repository as public. Keep credentials, environment files, private records and server code outside it. Check staged changes before pushing. If a credential is ever committed, revoke and replace it immediately.

The site uses self-hosted fonts, original concept imagery and a scroll-controlled simulated transfer. It does not collect enquiries. Visitors review their message before opening their own mail client or copying the text.

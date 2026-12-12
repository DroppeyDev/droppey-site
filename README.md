# Droppey

The public site at https://droppey.com uses GitHub Pages from the root of main.

Run from a clean checkout with Node 22 or later. No package install or credentials are needed.

    node _src/build.mjs
    node --check assets/js/site.js
    node _src/check.mjs

Edit shared templates and bilingual copy in _src/build.mjs, terms and privacy in _src/legal.json, and the fleet diagram in _src/schematic.mjs. Commit regenerated pages with source changes. The checker validates both languages, internal references, the domain, diagram controls and an allowlist of public files.

The model names identify illustrative examples. The animation uses scripted transitions. It does not communicate with devices. The delivery concept is public by direct URL and omitted from navigation and the sitemap.

Keep credentials, environment files, private records and server code outside the repository. Review staged changes before pushing. If a credential is ever committed, revoke and replace it immediately.

The site uses self-hosted Syne. Enquiry forms prepare drafts in the browser. Visitors choose whether to send them from their mail apps.

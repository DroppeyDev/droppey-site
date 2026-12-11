# droppey.com

The Droppey website: a static site, ready for GitHub Pages. No build step and no server.

## Put it live on GitHub Pages

1. **Repository:** use a **public** repository for this site, for example `DroppeyDev/droppey-site`. GitHub Pages only works on private repositories with a paid GitHub plan. Copy every file in this folder to the root of that repository's `main` branch.
2. **Turn on Pages:** go to **Settings → Pages**. Under *Build and deployment*, set Source to **Deploy from a branch**, Branch to `main`, and folder to `/ (root)`. Then save.
3. **Custom domain:** in the same screen, enter `droppey.com` as the custom domain. The `CNAME` file in this folder already contains it.
4. **DNS:** at your domain registrar, delete the old records that point to Emergent. Then add these records:
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` records for `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` record for `www`: `droppeydev.github.io`
   - Leave your email records (MX, SPF, DKIM, DMARC, BIMI) **exactly as they are**.
5. **HTTPS:** after DNS has updated (usually 15 minutes to a few hours), tick **Enforce HTTPS** in Settings → Pages.
6. **Google Search Console:** add `https://droppey.com` as a property, then submit `https://droppey.com/sitemap.xml`.

## Pages

| Path | Page |
| --- | --- |
| `/` | Home |
| `/droppey-mind/` | Product |
| `/pilot/` | Pilot programme and enquiry form |
| `/about/` | About |
| `/contact/` | Contact |
| `/pl/` | Polish home page (needs a review by a native speaker) |
| `/privacy/` | Privacy policy |
| `/terms/` | Terms of use |

Old URLs from the previous site (`/autonomous-workers`, `/merchants`, `/investors`, `/blog/...` and others) redirect to the closest new page.

## Editing

Every page is generated from `build.py`. You can also edit the HTML files directly. Styles are in `assets/css/site.css` and scripts in `assets/js/site.js`.

The enquiry forms open the visitor's own email app with the message filled in, because GitHub Pages can't receive form submissions. To receive submissions directly, connect a form service such as Formspree to the `<form data-mailto>` element.

## SEO included

- A unique title, meta description and canonical URL on every page
- Open Graph and Twitter cards, with a 1200×630 share image
- JSON-LD structured data: Organization, WebSite, SoftwareApplication, FAQPage and BreadcrumbList
- `sitemap.xml` with hreflang (EN/PL), `robots.txt`, `llms.txt` and a web manifest
- Self-hosted fonts and responsive AVIF/WebP images, with the hero image preloaded
- No cookies and no tracking

# AgencyIndex — Eleventy (11ty) Directory Site

A lean, schema-driven Eleventy (11ty v3) starter built with Nunjucks templates and our warm-cream, crisp-ink, and vibrant-orange (`#FF5416`) editorial design system.

## Project Structure

```text
agencyindex-eleventy/
├── package.json
├── eleventy.config.js
└── src/
    ├── _data/
    │   ├── site.json              # Global metadata, locations dropdown, methodology, taxonomy index
    │   ├── agencies.json          # Normalized global agency dataset
    │   └── services.json          # Service category pages (paginated to /services/<slug>/)
    ├── _includes/
    │   ├── layouts/
    │   │   └── base.njk           # Shared HTML document shell
    │   └── partials/
    │       ├── header.njk         # Sticky cream masthead & mobile menu
    │       ├── footer.njk         # Editorial footer
    │       ├── agency-row.njk     # Reusable ranked agency row component
    │       └── submit-modal.njk   # Self-serve agency submission modal + toast
    ├── assets/
    │   ├── css/main.css           # Shared warm-cream & vibrant-orange stylesheet
    │   └── js/main.js             # Filtering, sorting, Read More, Specs, FAQ, and modal behavior
    ├── index.njk                  # Homepage (/)
    └── service-page.njk           # Paginated service directory pages (/services/<slug>/)
```

## Quick Start

```bash
npm install
npm run dev     # Starts local dev server with live reload
npm run build   # Outputs static site to _site/
```

## Generated Pages Out of the Box

- `/` — Homepage (`src/index.njk`)
- `/services/seo-agencies/` — **Top SEO Agencies in the World** (`Home / Services / SEO Agencies`)
- `/services/paid-media-agencies/` — **Top Paid Media & PPC Agencies in the World**
- `/services/ecommerce-agencies/` — **Top eCommerce Growth Agencies in the World**

## Scaling the Directory

1. **Add new agencies**: Append records to `src/_data/agencies.json`. They automatically appear on the homepage and every matching `/services/<slug>/` page.
2. **Add new service category pages**: Append an object to `src/_data/services.json`. Eleventy automatically paginates it into `/services/<slug>/index.html` with a glance table, ranked list, buyer guide, and FAQ.
3. **Add city or industry pages**: Reuse `service-page.njk` with a `locations.json` or `industries.json` data file using the exact same `agency-row.njk` partial.

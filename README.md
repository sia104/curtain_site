# curtain_site

**The Curtain Studio**: a mobile-first frontend MVP for a bespoke, made-to-measure curtain design service. Customers explore collections and fabrics, configure a complete curtain system in the Design Studio, add photos and measurements of their window, and submit a **clearly labelled demo** request for a personalised visualisation.

This is a frontend only. There is no backend, AI generation, payment, account system, email delivery or storage of personal data. Submitting shows a demo confirmation stating that nothing has been sent.

**Live:** https://thecurtainstudio.co.uk (v0.0.0, hosted on Cloudflare Workers static assets). See [docs/deployment.md](docs/deployment.md).

## Documentation

- [Design brief](docs/design-brief.md): product concept, visual direction, customer journey, catalogue and scope.
- [Visual references](docs/visual-references.md): image search descriptions from the original concept, with asset guidance.
- [Deployment](docs/deployment.md): how production is hosted, how to deploy and roll back, and outstanding manual settings.
- [Security](docs/security.md): response headers, security.txt, Cloudflare settings, verification and rollback. Report vulnerabilities via [SECURITY.md](SECURITY.md).
- [Lessons learnt](docs/lessons-learnt.md): what we learnt building v0 and deploying it to Cloudflare.
- [Interactive curtain concept](preview/index.html): the original dependency-free SVG demo the studio preview builds on.
- [Agent prompts](agents/README.md): the instructions given to AI coding agents, kept for traceability.

## Setup

Requires Node.js 20+ (built and tested with Node 22.21).

```sh
npm install
npm run dev        # development server on http://localhost:5173
npm test           # unit and component tests (Vitest + Testing Library)
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build into dist/
npm run serve      # serve dist/ on 0.0.0.0:4173
npm run deploy     # build and deploy to Cloudflare (needs Wrangler, see docs/deployment.md)
npm run serve:cloudflare      # serve dist/ with Cloudflare's runtime and security headers on 127.0.0.1:8787
npm run security:check:local  # verify headers, security.txt, robots.txt and sitemap against that server
npm run security:check        # passive security check of production
```

Routes are client-side (`/collections`, `/studio`, `/fabrics`, `/measuring`, `/how-it-works`, `/submit`, `/about`). A static host must fall back to `index.html` for unknown paths. `vite preview` does this already, and the Cloudflare config sets `not_found_handling: "single-page-application"`.

## Renaming the brand

Edit [`src/brand.ts`](src/brand.ts): name, tagline, local storage prefix and the contact placeholders. Update `<title>` in `index.html` too.

## Structure

```
agents/                    prompts given to AI coding agents (historical, see agents/README.md)
deploy/cloudflare/         Wrangler configs: site (static assets) and www → apex redirect Worker
docs/                      design brief, visual references, deployment, security, lessons learnt
public/_headers            security response headers (CSP etc.) applied by Cloudflare
public/.well-known/        security.txt (RFC 9116)
scripts/                   security verification, browser check, Cloudflare settings (dry-run by default)
.github/                   CI workflow (build, tests, header checks) and Dependabot
preview/                   original interactive SVG concept (reference)
public/                    favicon, self-hosted fonts, robots.txt, sitemap.xml
src/
  brand.ts                 brand name and placeholder contact details
  catalogue/               typed sample catalogue: headings, fabrics, colours, mounts, linings, options, collections
  domain/                  framework-free logic
    config.ts              design configuration model, presets, fabric seeding, defensive parsing
    compatibility.ts       sample compatibility rules, fixes, option status, derived-value reconciliation
    units.ts               mm/cm parsing and conversion (internal unit: whole millimetres)
    measurements.ts        required/optional fields, validation, sanity warnings
    uploads.ts             JPEG/PNG/WebP type, size and count limits
    contact.ts             contact validation
    submission.ts          DesignSubmissionService interface + mock implementation (no network)
    storage.ts             localStorage for the non-sensitive configuration only
    summary.ts             review summary and non-sensitive JSON export
  state/DesignContext.tsx  app state; photos and contact details held in memory only
  illustrations/           original SVG: concept scene, swatches, heading/hardware and measuring diagrams
  components/, pages/      UI
```

`DesignSubmissionService` in `src/domain/submission.ts` is the seam for a real backend: implement `submit()` with uploads and CRM/visualisation queue calls and swap it in on the Submit page.

## Behaviour notes

- **Compatibility rules are sample catalogue rules**, not manufacturer claims. Examples: eyelet, tab-top and rod-pocket headings need a pole; wave needs a wave-compatible track; the window-side layer of a double track must be a sheer; silk and velvet are always lined; voile is unlined; motorisation is track-only. Each double-track layer is validated separately.
- Incompatible options stay selectable and are marked with the reason. The studio lists each problem with one-click fixes, and the review and submit steps refuse an invalid design. When the heading or mount changes, dependent low-level choices (hanging method, track profile, mount-specific finish/fixing/finials) are updated and the change is announced. Customer-meaningful choices such as colour, lining and motorisation are never changed automatically.
- The live preview is a stylised concept drawing labelled as such. Uploaded photos do not change it.
- Measurements accept mm or cm, are stored internally in whole millimetres, and become optional when the customer ticks “I’d like help measuring”. No fitting allowances are presented as universal.
- Photos are previewed with object URLs, which are revoked on remove, replace, reset and unmount. Limits: 8 photos, 15 MB each.
- Only the curtain configuration is saved to `localStorage` (key `curtain-studio:design:v1`). **Reset design** clears it. Photos, measurements and contact details are never persisted or transmitted.
- No prices, lead times, testimonials, certifications or real addresses are shown. Contact details on the About page are marked as placeholders.

## Assets and licences

- **Illustrations**: every image on the site (room scenes, fabric swatches, heading, hardware and measuring diagrams, favicon) is original SVG drawn in code for this project and labelled as illustration. No photographs or third-party images are used. Replace them with licensed photography when available and keep the “illustration” labels honest.
- **Fonts** (self-hosted in `public/fonts/`, WOFF2 from Google Fonts):
  - Cormorant Garamond by Christian Thalmann: SIL Open Font License 1.1.
  - Instrument Sans by Rodrigo Fuenzalida and Jordan Egstad: SIL Open Font License 1.1.
- **Code dependencies**: React, React Router, Vite, TypeScript, Vitest, Testing Library and ESLint, all MIT/Apache-2.0/BSD-licensed open-source packages.

## Verification

`npm test` covers compatibility rules (including double-track layers and every collection preset), unit conversion, required measurement inputs, upload validation, presets/seeding/reset/persistence, the simulated submission (no network, never marked delivered), all routes, fixing an invalid combination in the studio, blocking an invalid design at review, the opening slider at both extremes, and the full submit flow.

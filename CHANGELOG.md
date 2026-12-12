# Changelog

## Unreleased

Security hardening ([#1](https://github.com/sia104/curtain_site/issues/1)); see [docs/security.md](docs/security.md).

- Security response headers via `public/_headers`: tailored, enforced CSP, HSTS (staged at one day), nosniff,
  frame protection, Referrer-Policy, Permissions-Policy, COOP and CORP. HSTS and nosniff on the www redirect too.
- `/.well-known/security.txt` (RFC 9116), `SECURITY.md`, and real `robots.txt` and `sitemap.xml` files (previously
  answered with the app's HTML).
- Dependency patch bumps for security advisories: react-router-dom 6.30.6, vite 5.4.21, vitest 2.1.9, eslint 9.39.5,
  typescript-eslint 8.75.0. Wrangler pinned as a dev dependency.
- Verification: `scripts/security-check.mjs`, `scripts/browser-check.mjs`, a CI workflow (build, tests, audit,
  header checks under `wrangler dev`, weekly passive production check) and Dependabot.
- `scripts/cloudflare-settings.mjs`: dry-run-by-default comparison and apply/rollback of zone security settings.

## v0.0.0 (12 December 2026)

First version, deployed to https://thecurtainstudio.co.uk.

- Frontend MVP of The Curtain Studio: Home, Collections, Design Studio (six steps, live concept preview,
  compatibility rules with one-click fixes, double track), Fabric Library, Measuring Guide, How It Works,
  Submit (photos, measurements, contact, demo confirmation; nothing is sent) and About & Contact.
- Only the non-sensitive configuration is saved in the browser. Photos and contact details stay in memory.
- 46 unit and component tests. ESLint and strict TypeScript.
- Hosted on Cloudflare Workers static assets with a www → apex redirect Worker.

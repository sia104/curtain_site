# Security

Hardening of https://thecurtainstudio.co.uk on the Cloudflare free plan, for
[issue #1](https://github.com/sia104/curtain_site/issues/1). Scope: defensive configuration only. The site's design,
content and behaviour are unchanged.

**Status (12 December 2026):** implemented on branch `security/issue-1-hardening` and verified on Flagstone.
**Not yet deployed to production.** Owner actions are listed in [§8](#8-owner-actions).

## 1. What the site is (baseline)

| Item | Finding |
| --- | --- |
| Framework | React 18 single-page app built with Vite 5. Client-side routing (React Router 6) |
| Hosting | Cloudflare **Workers static assets** (Worker `curtain-site`, no script), apex custom domain. `www` is a separate redirect Worker. No origin server. See [deployment.md](deployment.md) |
| Forms and endpoints | None that send data. The Submit page is a demo that sends nothing (tested: zero network requests). Filter forms are client-side only |
| Third parties | None. Script, styles, fonts and images are all served from the site's own origin |
| Secrets | None in the app or the repository. Deploys use the deployer's own `wrangler login` |
| Existing controls | HTTPS with automatic certificates; www → apex redirect over HTTPS; GitHub secret scanning and push protection were already on |

### Baseline vs result

Production baseline is from `node scripts/security-check.mjs` against v0 (12 December 2026, 08:31 UTC). The result is
the same check against this branch served by Cloudflare's runtime on Flagstone (`wrangler dev`).

| Check | Production baseline (v0) | This branch (Flagstone dry run) |
| --- | --- | --- |
| Content-Security-Policy | missing | enforced, tailored ([§2](#2-response-headers)) |
| X-Content-Type-Options / X-Frame-Options / Referrer-Policy / Permissions-Policy / COOP / CORP | missing | present |
| Strict-Transport-Security | missing | `max-age=86400` (staged) |
| `/.well-known/security.txt` | app HTML (fallback) | RFC 9116 file, `text/plain` |
| `/robots.txt`, `/sitemap.xml` | app HTML (fallback) | real files: allow all, 8-URL sitemap |
| HTTP → HTTPS redirect | **no** (200 over http) | owner action (dashboard setting) |
| TLS 1.0 / 1.1 | accepted | owner action (minimum TLS 1.2) |
| TLS 1.3 | offered | offered |
| DNSSEC | off (`delegationSigned: false`) | owner action |
| npm audit | 17 advisories (2 critical, 4 high) | 8 remaining, none reachable in production ([§4](#4-dependencies)) |
| Dependabot alerts / security updates | off | **on** |
| Security check totals | 15 FAIL, 3 OWNER, 3 WARN | 0 FAIL (local); production OWNER items remain until §8 is done |

## 2. Response headers

Set in [`public/_headers`](../public/_headers), which Workers static assets applies to every response, including the
single-page-app fallback for deep links. (`_headers` is parsed by Cloudflare and not served.)

| Header | Value | Why |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'` | Allows exactly what the site loads (below). Blocks injected scripts, plugins, `<base>` hijacking, framing and form posts elsewhere |
| `X-Content-Type-Options` | `nosniff` | No MIME sniffing |
| `X-Frame-Options` | `DENY` | Clickjacking protection for older browsers (`frame-ancestors` covers modern ones) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | No paths or query strings leak to other sites |
| `Permissions-Policy` | `accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()` | The site uses none of these. Photo upload uses a file input, which this does not affect |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolates the browsing context from cross-origin popups |
| `Cross-Origin-Resource-Policy` | `same-origin` | Other sites cannot embed the site's files |
| `Strict-Transport-Security` | `max-age=86400` | Staged at one day ([below](#hsts-plan)) |

The www redirect Worker also sends HSTS, `nosniff` and the referrer policy on its 301.

### How the CSP was derived

| Directive | Sources | Needed for |
| --- | --- | --- |
| `script-src` | `'self'` | `/assets/index-*.js` (one module bundle, no inline script) |
| `style-src` | `'self'` | `/assets/index-*.css`. React `style={…}` props are set through the CSSOM, which CSP allows |
| `img-src` | `'self' data: blob:` | favicon; an inline `data:` SVG texture in the stylesheet; `blob:` previews of uploaded photos |
| `font-src` | `'self'` | `/fonts/*.woff2` (self-hosted) |
| `connect-src` | `'self'` | Nothing today; kept narrow rather than `'none'` so a same-origin API can be added without loosening other directives |

It is **enforced, not report-only**. Report-only would need a reporting endpoint the site doesn't have. Instead the
policy was proven with a browser test (`scripts/browser-check.mjs`): every route at 375 px and 1440 px, photo previews,
both configuration downloads and the demo submit. Result: **zero CSP violations**, zero console errors. A negative
control against a server without the headers fails that check, so it can detect problems.

`upgrade-insecure-requests` was tried and **removed**. The site only loads relative same-origin URLs, so the directive
added nothing in production. On a plain-http LAN test server, though, it made Chrome request `https://…` assets and the
page went blank.

### HSTS plan

HSTS is sent from `_headers` only. Keep Cloudflare's dashboard HSTS **off** so the header isn't duplicated (the check
warns about duplicates). There is no `includeSubDomains` and no `preload`.

1. Deploy with `max-age=86400` (one day). If anything goes wrong, browsers forget it within a day.
2. After a week of clean production checks, raise it to `max-age=31536000` in `public/_headers` and in
   `deploy/cloudflare/www-redirect/index.js`.
3. Only consider `includeSubDomains` and `preload` once every current and planned subdomain is confirmed HTTPS-only.
   Preload is very hard to undo.

## 3. Forms, endpoints and Turnstile

There are no endpoints and no data leaves the browser, so there is nothing to validate server-side, rate-limit or
protect with Turnstile. Adding a challenge to a static site would only cost visitors time. The `DesignSubmissionService`
interface (`src/domain/submission.ts`) is where a real backend would plug in. When that happens, add Turnstile with
**server-side** Siteverify, keep the secret in a Worker secret (`wrangler secret put TURNSTILE_SECRET_KEY`), and use
Cloudflare's test keys locally.

## 4. Dependencies

Actionable advisories were fixed with exact-version bumps within the same major versions:

| Package | From → to | Shipped to browsers? |
| --- | --- | --- |
| `react-router-dom` | 6.28.0 → 6.30.6 | yes (only runtime change in this PR) |
| `vite` | 5.4.11 → 5.4.21 | no (build tool) |
| `vitest` | 2.1.8 → 2.1.9 | no (tests) |
| `eslint` | 9.16.0 → 9.39.5 | no |
| `typescript-eslint` | 8.18.0 → 8.75.0 | no |
| `wrangler` | added as pinned dev dependency 4.173.1 | no (deploy/CI tool) |

**Remaining advisories (accepted, with follow-ups).** All need a major upgrade:

- **React Router 6.x** (fixed only in 7.18+):
  - *Open redirect via backslash in `<Link>`/`useNavigate`*: the app only links to fixed, code-defined paths.
  - *`redirect()` tab bypass* and *`deserializeErrors()` constructor injection*: data-router and SSR APIs the app
    doesn't use (it uses `<BrowserRouter>`).
  - *ReDoS in `matchPath`*: client-side only. A crafted URL could at worst slow the visitor's own tab.
  - None is reachable in a meaningful way. **Follow-up:** migrate to React Router 7 in a separate change.
- **Vite 5 / esbuild / Vitest 2 / tinypool**: affect the dev server, the Vitest UI and test worker pools on a developer
  machine, not the built site. The dev server binds to localhost by default. **Follow-up:** upgrade to current Vite and
  Vitest in a separate change. The Flagstone test server (`vite preview`, LAN-only) is better replaced by
  `npm run serve:cloudflare`, which is also closer to production.

CI fails on any **critical** advisory in production dependencies and reports the rest as warnings.

### GitHub security features

| Feature | State |
| --- | --- |
| Secret scanning + push protection | already on |
| Dependabot alerts | **enabled** in this change |
| Dependabot security updates | **enabled** |
| Dependabot version updates | [`.github/dependabot.yml`](../.github/dependabot.yml): npm weekly (dev tooling grouped), Actions monthly |
| Private vulnerability reporting | **enabled** (used as the security.txt contact) |
| Non-provider patterns, validity checks | not available on this plan (paid Secret Protection) |

### Secrets review

The full git history was scanned for credential patterns (GitHub, Cloudflare, AWS, Slack, private keys, generic API
keys): **none found. Nothing needs rotating.** The Cloudflare credential used for deploys is Wrangler's OAuth login,
stored outside the repository (`~/.config/.wrangler`) on the deploying machine. The CI workflow needs no secrets and
runs with `contents: read`. Actions are pinned to commit SHAs and checkout doesn't persist credentials.

## 5. security.txt

Served from the repository at [`public/.well-known/security.txt`](../public/.well-known/security.txt):

```
Contact: https://github.com/sia104/curtain_site/security/advisories/new
Expires: 2027-06-12T00:00:00.000Z
Preferred-Languages: en
Canonical: https://thecurtainstudio.co.uk/.well-known/security.txt
Policy: https://github.com/sia104/curtain_site/security/policy
```

- **Contact (needs owner confirmation):** GitHub private vulnerability reporting on this repository. It is a real,
  monitored channel (notifications go to the repository owner), and no email address had to be published or invented.
  To use an email instead, replace the `Contact:` line with a `mailto:` you monitor.
- **Expiry:** six months. CI warns 30 days before it, and fails once it has passed. To renew, update `Expires:` and
  redeploy.
- **One source only:** Cloudflare's own security.txt feature must stay **off**, otherwise the two could conflict.
  `scripts/cloudflare-settings.mjs` reports it.
- [`SECURITY.md`](../SECURITY.md) is the policy the file links to.

## 6. Crawlers, robots.txt and sitemap

Before this change `/robots.txt` and `/sitemap.xml` returned the app's HTML, so crawlers had neither. Now:

- `robots.txt` allows everything and points to the sitemap. There is **no blanket AI-crawler block**. That is a
  business decision for the owner.
- `sitemap.xml` lists the 8 public routes.

**AI Labyrinth** (Cloudflare serves decoy pages, linked invisibly, to crawlers that ignore robots.txt) doesn't affect
compliant crawlers, visitors or search engines. Recommended: **on**. It is an owner decision because it is a policy on
AI crawlers ([§8](#8-owner-actions)).

## 7. Cloudflare settings

The Wrangler login can't read or change zone settings, so the actual values below are what can be **observed from
outside**. Anything else is marked unknown.

| Setting | Desired | Actual (observed) | How |
| --- | --- | --- | --- |
| Always Use HTTPS | on | **off** (http returns 200) | owner, or script |
| Minimum TLS version | 1.2 | **1.0** (TLS 1.0/1.1 handshakes succeed) | owner, or script |
| TLS 1.3 | on | on | already done |
| Automatic HTTPS Rewrites | on | unknown | owner, or script |
| SSL/TLS mode | Full (strict) | unknown | Not applicable today: Workers custom domains have no origin. Set it before adding any proxied origin. Opt-in in the script |
| Bot Fight Mode | on | unknown (Security Insights says off) | owner, or script |
| AI Labyrinth | on (owner decision) | unknown (Security Insights says not reviewed) | owner, or script with `--ai-labyrinth` |
| DNSSEC | on | **off** (no DS record) | owner, or script with `--dnssec`. The registrar is Cloudflare, so the DS record is published automatically |
| HSTS (dashboard) | off (sent by `_headers`) | unknown | report only |
| Cloudflare security.txt | off (repository file) | unknown | report only |
| WAF managed rules | Free managed ruleset | on by default for Free zones | nothing to do |
| Account MFA | on | unknown | owner only |

**Bot Fight Mode check before enabling:** the site has no API, webhooks, uptime monitors or partner integrations that
would be challenged. The only automated client is this repository's weekly passive check. If Cloudflare challenges it,
the script reports `INFO … challenged`, not a failure. On the free plan Bot Fight Mode **cannot be bypassed** with WAF
skip rules. If legitimate clients are blocked, turn it off (rollback below).

### Automating the settings (optional)

[`scripts/cloudflare-settings.mjs`](../scripts/cloudflare-settings.mjs) is **read-only by default**. It changes
settings only with `--apply`. It saves the previous values to `.cloudflare-backups/` (git-ignored) before changing
anything, is idempotent, and supports `--rollback <file>`.

1. Cloudflare dashboard → My Profile → API Tokens → **Create custom token**:
   - Permissions: *Zone → Zone Settings → Edit*, *Zone → Bot Management → Edit*, and *Zone → DNS → Edit* only if you
     will use `--dnssec`.
   - Zone resources: *Include → Specific zone → thecurtainstudio.co.uk*.
   - TTL: a short expiry (e.g. one day).
2. Run it on your own machine. Never commit the token or paste it into an issue or prompt:
   ```sh
   export CLOUDFLARE_API_TOKEN=…        # from step 1
   npm run security:cloudflare           # dry run: desired vs actual
   npm run security:cloudflare -- --apply [--ai-labyrinth] [--dnssec]
   ```
3. Delete the token afterwards.

## 8. Owner actions

Dashboard paths are as of December 2026: Cloudflare dashboard → *thecurtainstudio.co.uk*.

| # | Action | Where | Blocking? |
| --- | --- | --- | --- |
| 1 | Review and merge the PR, then deploy: `npm run deploy && npm run deploy:www-redirect` | GitHub, terminal | yes, for everything in §2, §5 and §6 to reach production |
| 2 | Confirm the security.txt contact (GitHub private reporting) or give a monitored address to use instead | PR review | yes, for the security.txt finding |
| 3 | **Always Use HTTPS**: on | SSL/TLS → Edge Certificates | no |
| 4 | **Minimum TLS Version**: TLS 1.2 | SSL/TLS → Edge Certificates | no |
| 5 | **Bot Fight Mode**: on | Security → Settings → filter *Bot traffic* | no |
| 6 | **AI Labyrinth**: decide; recommended on | Security → Settings → filter *Bot traffic* | no |
| 7 | **DNSSEC**: enable (DS added automatically, since the registrar is Cloudflare) | DNS → Settings | no |
| 8 | Confirm **MFA** on the Cloudflare account and on GitHub | My Profile → Authentication; GitHub → Settings → Password and authentication | no |
| 9 | Confirm Cloudflare's **security.txt** feature and dashboard **HSTS** are both off | Security → Settings; SSL/TLS → Edge Certificates | no |
| 10 | After deploying: run `npm run security:check`, and the browser check against production | terminal | for closing the issue |
| 11 | After a week of clean checks: raise HSTS to one year ([§2](#hsts-plan)) | PR | no |

## 9. Verification

| Command | What it checks |
| --- | --- |
| `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` | the existing regression suite (46 tests) |
| `npm run serve:cloudflare` | serves `dist/` locally with Cloudflare's real static-assets runtime and `_headers` (`http://127.0.0.1:8787`) |
| `npm run security:check:local` | headers, CSP strength, `_headers` not exposed, security.txt, robots.txt, sitemap, against the local server |
| `npm run security:check` | the same against production, plus HTTP→HTTPS, www redirect, TLS versions and DNSSEC. Passive: a few GETs, two TLS handshakes, one DNS lookup |
| `node scripts/browser-check.mjs <url>` | CSP violations, console errors, overflow, cross-origin requests, fonts, photo previews, downloads, demo submit and framing, in Chromium (needs `npm i --no-save playwright@1.49.1 && npx playwright install chromium`) |
| `npm run security:cloudflare` | Cloudflare settings: desired vs actual (needs a token, read-only by default) |

Result levels: **FAIL** = the repository's responsibility, exits 1. **OWNER** = waiting on §8. **WARN** and **INFO**
are context and don't fail the run.

**CI** ([`.github/workflows/security.yml`](../.github/workflows/security.yml)) runs on pull requests and pushes to
`main`: lint, typecheck, tests, build, audit, then `wrangler dev` plus `security:check:local`. A weekly scheduled job
(and manual dispatch) runs the passive production check. That job will fail until this branch is deployed, because the
production headers are missing. No secrets are needed, and it uses a few free runner minutes per run.

### Flagstone dry run (12 December 2026)

Run against this branch's build served by `wrangler dev`, the same static-assets engine as production, with
`_headers` applied:

| Check | Result |
| --- | --- |
| lint, typecheck, 46 tests, build | pass |
| `security:check --local` | 24 PASS, 0 FAIL |
| `browser-check.mjs` on `127.0.0.1:8787` and on the tailnet address `:4180` | 19/19 (0 CSP violations, 0 console errors, fonts load, photo preview, downloads, demo submit sends nothing, framing refused) |
| Original 18-check smoke suite (layout at 360/768/1440, keyboard, studio rules, reset, mobile menu, no network on submit) | 18/18, identical to v0 |
| Full-page screenshots, 10 routes at 390 px and 1440 px, against current production | **20/20 pixel-identical**, so the design is unchanged |
| SEO metadata | title and description unchanged; robots.txt and sitemap.xml are now real files |

**Not run:** a Cloudflare-hosted preview deployment. This account has no `workers.dev` subdomain, and registering one
is an account change outside this issue. `wrangler dev` uses the same asset-serving runtime, and the post-deploy checks
in §8 #10 cover the gap. Production verification is pending deployment.

## 10. Rollback

| What | How |
| --- | --- |
| Whole deployment | `npx wrangler rollback -c deploy/cloudflare/site/wrangler.jsonc` (or the Worker's *Deployments* tab), then redeploy when fixed |
| CSP breaks something | In `public/_headers`, rename `Content-Security-Policy:` to `Content-Security-Policy-Report-Only:`, then `npm run deploy`. Violations then show only in the browser console |
| Any header | Edit or remove its line in `public/_headers`, then `npm run deploy` |
| HSTS | Browsers remember it for `max-age` (one day while staged). To withdraw it, deploy `max-age=0` and wait out the old value |
| Cloudflare settings changed by the script | `npm run security:cloudflare -- --rollback .cloudflare-backups/<file>.json` |
| Bot Fight Mode false positives | Security → Settings → *Bot traffic* → Bot Fight Mode **off** (WAF rules can't exempt clients on Free) |
| AI Labyrinth | same place, off |
| DNSSEC | DNS → Settings → Disable DNSSEC. With Cloudflare as registrar the DS record is removed for you; otherwise remove the DS at the registrar **first** |
| Dependency bumps | `git revert` the commit; the lockfile pins exact versions |

## 11. Evidence

### Reported Cloudflare findings

| Finding (Security Insights, 12 Dec 2026) | Status | Evidence |
| --- | --- | --- |
| Moderate: Bot Fight Mode not enabled | **Pending owner action** (§8 #5). Prerequisites checked: no API or integrations to break | No zone access with the current login; script and steps provided (§7) |
| Low: security.txt not configured | **Implemented in branch, pending owner confirmation of the contact (§8 #2) and deployment (§8 #1)** | Valid RFC 9116 file served as `text/plain` on the dry run; `security:check` passes Contact, Expires and Canonical |
| Low: review AI crawlers with AI Labyrinth | **Reviewed, owner decision pending** (§8 #6). Recommendation: on. No blanket robots.txt block | §6. robots.txt and sitemap fixed so compliant crawlers are handled properly |

### Acceptance criteria

| Criterion | Status | Evidence |
| --- | --- | --- |
| Design, content and functionality unchanged; build and regression tests pass | **Met (Flagstone)** | 46/46 tests, 18/18 smoke, 20/20 pixel-identical screenshots; the only runtime change is a React Router patch release |
| No paid service; free allowances | **Met** | Free Cloudflare features, free GitHub features, a few CI minutes per run |
| Headers and HTTPS verified on the applicable deployment or preview; dependencies checked; secrets not exposed | **Met on the Flagstone dry run. Production pending deployment and owner HTTPS settings** | §9, §4, secrets review |
| Three Cloudflare findings addressed or documented as pending owner action, without unsupported claims | **Met** | Table above |
| Repeatable verification and documented rollback committed; PR links the issue | **Met** | `scripts/`, CI workflow, §10. The PR references #1 and the issue stays open |

# Deployment

The site is a static single-page app. Production runs on **Cloudflare Workers static assets** (free plan) at
**https://thecurtainstudio.co.uk**. There is no server code in the site itself.

## What is deployed

| Piece | Cloudflare resource | Config | Purpose |
| --- | --- | --- | --- |
| Site | Worker `curtain-site` (assets only, no script) | [`deploy/cloudflare/site/wrangler.jsonc`](../deploy/cloudflare/site/wrangler.jsonc) | Serves `dist/` on the apex custom domain, with SPA fallback to `index.html` |
| www redirect | Worker `curtain-site-www-redirect` | [`deploy/cloudflare/www-redirect/`](../deploy/cloudflare/www-redirect/) | 301 from `www.thecurtainstudio.co.uk/<path>` to `https://thecurtainstudio.co.uk/<path>` |

Both Workers use **custom domains**, so Cloudflare creates their DNS records and HTTPS certificates
(Let's Encrypt, covering the apex and `*.thecurtainstudio.co.uk`) and renews them automatically.
Neither has a `workers.dev` or preview URL.

Static asset requests are free and unmetered on the Workers free plan. The www redirect is a Worker invocation
and counts towards the free plan's 100,000 requests per day.

## Deploying a new version

Requires Node 20+. Wrangler is a pinned dev dependency; log in once with `npx wrangler login` to the account that
owns the zone.

```sh
npm ci
npm test && npm run lint && npm run typecheck
npm run build && npm run serve:cloudflare   # optional, in a second terminal: npm run security:check:local
npm run deploy                 # builds dist/ and uploads it to the curtain-site Worker
npm run deploy:www-redirect    # only needed if the redirect Worker changes
```

`wrangler deploy` only uploads changed files and switches over atomically. Roll back with
`wrangler rollback -c deploy/cloudflare/site/wrangler.jsonc` or from the Worker's *Deployments* tab in the
Cloudflare dashboard.

### Checking a deployment

```sh
curl -sI https://thecurtainstudio.co.uk/                         # 200
curl -sI https://thecurtainstudio.co.uk/studio?step=review       # 200 (SPA fallback)
curl -sI https://www.thecurtainstudio.co.uk/about                # 301 -> https://thecurtainstudio.co.uk/about
npm run security:check                                           # headers, security.txt, HTTPS, TLS, DNSSEC
dig +short thecurtainstudio.co.uk @1.1.1.1                       # Cloudflare addresses
```

Fetch `/`, not `/index.html`, when comparing bytes: Cloudflare answers `/index.html` with a 308 redirect to `/`.

## Security headers and settings

Response headers (CSP, HSTS and others) are set in [`public/_headers`](../public/_headers), which is copied into
`dist/` and applied by Cloudflare. After every deploy run `npm run security:check`.

The Wrangler OAuth login cannot change zone settings or DNS records (see [lessons learnt](lessons-learnt.md)).
Outstanding dashboard settings (Always Use HTTPS, minimum TLS 1.2, Bot Fight Mode, AI Labyrinth, DNSSEC) and how
to automate them are in [security.md §7–8](security.md#7-cloudflare-settings).

## Local test server (Flagstone)

For testing on the home network and tailnet, Flagstone serves the production build with `vite preview` as a
systemd user service (`~/.config/systemd/user/curtain-site.service`, port 4173, restarts on failure, lingering
enabled). It is not exposed to the internet.

```sh
npm run build && systemctl --user restart curtain-site
systemctl --user status curtain-site
```

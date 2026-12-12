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

Requires Node 20+ and Wrangler 4 on the `PATH`, logged in with `wrangler login` to the account that owns the zone.

```sh
npm ci
npm test && npm run lint && npm run typecheck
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
dig +short thecurtainstudio.co.uk @1.1.1.1                       # Cloudflare addresses
```

Fetch `/`, not `/index.html`, when comparing bytes: Cloudflare answers `/index.html` with a 308 redirect to `/`.

## Outstanding manual settings

The Wrangler OAuth login cannot change zone settings or DNS records (see
[lessons learnt](lessons-learnt.md)). These are done in the Cloudflare dashboard:

- [ ] **SSL/TLS → Edge Certificates → Always Use HTTPS**: on. Until then, `http://thecurtainstudio.co.uk`
      serves the site without redirecting to HTTPS. (The www Worker already redirects to HTTPS.)
- [ ] Optional: **HSTS**, once HTTPS-only is confirmed to work everywhere.

## Local test server (Flagstone)

For testing on the home network and tailnet, Flagstone serves the production build with `vite preview` as a
systemd user service (`~/.config/systemd/user/curtain-site.service`, port 4173, restarts on failure, lingering
enabled). It is not exposed to the internet.

```sh
npm run build && systemctl --user restart curtain-site
systemctl --user status curtain-site
```

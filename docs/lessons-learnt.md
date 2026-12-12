# Lessons learnt

Notes from building v0 and deploying it to Cloudflare (December 2026). The most useful ones come first.

## Deploying to Cloudflare

### 1. Wrangler's login cannot touch DNS or zone settings

`wrangler login` grants Workers and Pages write access, but only **`zone:read`** for zones. It cannot list or edit
DNS records or change zone settings such as *Always Use HTTPS*. There is no DNS scope in the login's
scope list (`wrangler login --scopes-list`), so logging in again does not help.

- **Pages custom domains got stuck** at `pending` with `CNAME record not set`. Even with the zone in the same
  account, Pages did not create the record.
- **Workers custom domains worked.** Adding `"routes": [{ "pattern": "example.com", "custom_domain": true }]`
  and running `wrangler deploy` created the DNS records and the certificate using only the Workers permission.
- For DNS and zone settings, use a scoped API token (*Zone → DNS → Edit*, *Zone → Zone Settings → Edit*),
  the `cf` CLI's own login, or the dashboard.

**Do next time:** host static sites on Workers static assets rather than Pages. It's free for static files, it
connects domains without DNS permission, and Wrangler now recommends Workers for new projects anyway.

### 2. Never look a domain up before its DNS record exists

We queried the apex domain before the record was created. The resolvers that answered cached the empty
result for the zone's negative-cache TTL (SOA minimum, **1,800 s**): the home Pi-hole (192.168.2.53), Flagstone's
`systemd-resolved` and Google 8.8.8.8. The site was live, but "not working" for everyone on the home network
for about 30 minutes.

- Create the records first, then look them up. Check them against `dig @1.1.1.1` or the zone's own nameservers
  (`dig @anirban.ns.cloudflare.com`) rather than the local resolver.
- To test before caches expire, pin the address: `curl --resolve thecurtainstudio.co.uk:443:<ip>`, or launch
  Chromium with `--host-resolver-rules="MAP thecurtainstudio.co.uk <ip>"`.
- To clear it at home: `pihole restartdns` (or Pi-hole admin → Settings → Restart DNS resolver), then
  `resolvectl flush-caches`. Browsers cache failures too, so retry in a private window.
- Flagstone resolved only the AAAA record (IPv4 was negatively cached) and has no IPv6 route, so connections
  failed with `000` rather than a DNS error. If you see this pattern, suspect the negative cache.

### 3. Single-page app fallback differs between Pages and Workers

- **Pages** falls back to `index.html` automatically when the build has no top-level `404.html`.
- **Workers static assets** needs `"not_found_handling": "single-page-application"`. Without it, deep links such
  as `/studio?step=review` return 404.
- Test deep links directly (`curl -sI <domain>/studio?step=review`), not just by clicking through from `/`.

### 4. New hostnames take a minute or two to get certificates

A brand-new `*.pages.dev` project and new custom domains refused TLS for 1–2 minutes
(`ERR_SSL_VERSION_OR_CIPHER_MISMATCH`, curl `000`) while certificates were issued. Poll until you get a 200
rather than diagnosing straight away.

### 5. Wrangler 4.17x has some rough edges

- `wrangler pages project create` failed with *"Could not detect a directory containing static files"*, because
  it tries to auto-configure from the current directory. Creating the project through the REST API worked.
- `wrangler deploy` with `workers_dev` enabled tries to register a `workers.dev` subdomain, and fails if the
  name is taken. Set `"workers_dev": false` and `"preview_urls": false` when a custom domain is the only entry
  point, or register a subdomain in the dashboard first.
- Wrangler writes a `.wrangler/` temp folder into the current directory. It's now in `.gitignore`.
- Keep the deploy config in the repo with **relative** paths. The first deploy used a scratch config with an
  absolute path, which nobody else could reuse.

### 6. Redirects without zone permissions

Redirect Rules (`www` → apex) and *Always Use HTTPS* need zone ruleset/settings permission. A 6-line Worker on
the `www` custom domain does the redirect instead, keeping the path and query. *Always Use HTTPS* for the apex
is still a manual dashboard toggle: see [deployment.md](deployment.md#outstanding-manual-settings).

### 7. Security headers: test them where they really run

- `vite preview` ignores `public/_headers`, so it can't show whether the headers work. `wrangler dev` with the
  production config serves `dist/` through the same static-assets engine as production, `_headers` included. Use
  `npm run serve:cloudflare`.
- Test from a **non-localhost** address too. Browsers treat `localhost`/`127.0.0.1` as secure, so they skip
  `upgrade-insecure-requests` there. From the tailnet address that directive made Chrome request
  `https://<ip>:<port>/assets/…` and the page went blank. The directive added nothing (all URLs are relative), so it
  was removed.
- On plain-http, non-localhost origins Chrome logs that COOP was ignored. That's expected and can't happen over HTTPS.
- Prove a checker can fail: run it once against a server without the headers (a negative control).
- Wrangler's OAuth access token expires after about an hour. Scripts reusing it should run `wrangler whoami` first
  to refresh it. Better still, use a dedicated scoped token.
- Check for port clashes on shared hosts before starting another service: Flagstone also runs other projects'
  preview servers (4174 is taken).

### 8. Prove the deployed site matches the tested one

This kind of check catches "it worked locally" problems cheaply. The deployment was accepted because:

- the uploaded `dist/` was byte-identical to what the test server served, and no source file was newer than it;
- every deployed asset's SHA-256 matched `dist/`;
- the same Playwright smoke suite gave identical results on local, preview and production (360/768/1440 px,
  console errors, horizontal overflow, keyboard interactions, zero network requests on submit);
- full-page screenshots of 10 routes at two widths were pixel-identical, with `reducedMotion: 'reduce'` so
  animation doesn't cause false differences.

## Building the site

- **Flagstone had no Node and no passwordless sudo.** Node 22 was installed in user space (`~/.local`). Use a
  version manager or document the install, so CI and other machines match.
- **Give radio cards an explicit accessible name** (`aria-label={item.name}`). Otherwise the label includes the
  description and flag text, which breaks `getByRole('radio', { name })` in tests and is verbose for screen
  readers.
- **When a parent choice changes, update the choices that depend on it.** Switching from track to pole left a
  track-only finish and brackets selected. Low-level dependent choices are now updated automatically, with an
  announcement. Choices a customer cares about (colour, lining, motorisation) are flagged, never changed
  silently.
- **Smoke tests that watch the network should ignore the site's own fonts.** The submit test's "zero network
  requests" check initially flagged `/fonts/*.woff2` lazy loads.
- **`pkill -f <pattern>` can kill the shell that runs it** when the pattern appears in that shell's own command
  line. Use `systemctl --user stop` or kill by PID instead.

## Working with agents on this repo

- Agent prompts live in [`agents/prompts/`](../agents/prompts/). They describe intent at the time they were
  written; the code and these docs are the current truth.
- A deployment-only prompt that says "do not change the app" worked well. It kept the deployment reviewable
  and stopped scope creep into the archived future-development plan.
- GitHub access from Flagstone: the SSH key is a read-only deploy key for another repo, and the `gh` login had
  expired. Pushing needs a token or a renewed `gh auth login`. Check this before planning a push.

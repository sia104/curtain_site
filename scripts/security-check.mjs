#!/usr/bin/env node
// Passive security verification for The Curtain Studio. No dependencies; Node 20+.
//
//   node scripts/security-check.mjs                          # production, https://thecurtainstudio.co.uk
//   node scripts/security-check.mjs --local http://127.0.0.1:8787   # local `wrangler dev` (skips HTTPS-only checks)
//   node scripts/security-check.mjs --json                   # machine-readable output
//
// It only makes a handful of ordinary GET requests (and, for production, two TLS handshakes and one DNS-over-HTTPS
// lookup). It never scans, fuzzes or submits anything.
//
// Result levels:
//   PASS   requirement met
//   FAIL   hard failure: something the repository controls is wrong (exit code 1)
//   OWNER  needs an owner action in the Cloudflare dashboard (see docs/security.md); does not fail the run
//   WARN   worth a look, does not fail the run
//   INFO   context only
import tls from 'node:tls';

const argv = process.argv.slice(2);
const local = argv.includes('--local');
const asJson = argv.includes('--json');
const positional = argv.filter((a) => !a.startsWith('--'));
const PROD = 'https://thecurtainstudio.co.uk';
const BASE = (positional[0] ?? (local ? 'http://127.0.0.1:8787' : PROD)).replace(/\/$/, '');
const base = new URL(BASE);
const isProd = !local && base.origin === new URL(PROD).origin;

const results = [];
const add = (level, name, detail = '') => results.push({ level, name, detail });
const pass = (name, detail) => add('PASS', name, detail);
const fail = (name, detail) => add('FAIL', name, detail);

async function get(path, { redirect = 'manual', origin = BASE } = {}) {
  const res = await fetch(origin + path, { redirect, headers: { 'user-agent': 'curtain-site-security-check/1.0' } });
  const body = await res.text();
  return { res, body, h: (n) => res.headers.get(n) ?? '' };
}

// Bot Fight Mode may answer automated clients with a challenge. That is the protection working, not a site fault.
const challenged = (r) => r.h('cf-mitigated') === 'challenge';

function parseCsp(value) {
  const map = new Map();
  for (const part of value.split(';')) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) map.set(name.toLowerCase(), sources);
  }
  return map;
}

function checkHeaders(r, label) {
  const csp = r.h('content-security-policy');
  if (!csp) {
    r.h('content-security-policy-report-only') ? add('WARN', `${label}: CSP is report-only`) : fail(`${label}: Content-Security-Policy present`);
  } else {
    const p = parseCsp(csp);
    const script = p.get('script-src') ?? p.get('default-src') ?? [];
    const problems = [];
    if (!p.has('default-src')) problems.push('no default-src');
    if (script.some((s) => ["'unsafe-inline'", "'unsafe-eval'", '*', 'http:', 'https:', 'data:'].includes(s))) problems.push(`weak script-src (${script.join(' ')})`);
    if ((p.get('object-src') ?? p.get('default-src') ?? [])[0] !== "'none'") problems.push("object-src is not 'none'");
    if ((p.get('frame-ancestors') ?? [])[0] !== "'none'") problems.push("frame-ancestors is not 'none'");
    if (!p.has('base-uri')) problems.push('no base-uri');
    problems.length ? fail(`${label}: CSP is strict`, problems.join('; ')) : pass(`${label}: CSP is strict`);
  }
  r.h('x-content-type-options').toLowerCase() === 'nosniff' ? pass(`${label}: X-Content-Type-Options`) : fail(`${label}: X-Content-Type-Options: nosniff`);
  ['DENY', 'SAMEORIGIN'].includes(r.h('x-frame-options').toUpperCase()) ? pass(`${label}: X-Frame-Options`) : fail(`${label}: X-Frame-Options`);
  const ref = r.h('referrer-policy').toLowerCase();
  ['no-referrer', 'same-origin', 'strict-origin', 'strict-origin-when-cross-origin'].includes(ref)
    ? pass(`${label}: Referrer-Policy`, ref) : fail(`${label}: Referrer-Policy`, ref || 'missing');
  const pp = r.h('permissions-policy');
  ['camera=()', 'microphone=()', 'geolocation=()'].every((x) => pp.includes(x))
    ? pass(`${label}: Permissions-Policy`) : fail(`${label}: Permissions-Policy denies camera, microphone, geolocation`, pp || 'missing');
  r.h('cross-origin-opener-policy') ? pass(`${label}: Cross-Origin-Opener-Policy`) : add('WARN', `${label}: Cross-Origin-Opener-Policy missing`);

  const hsts = r.h('strict-transport-security');
  if (base.protocol === 'https:') {
    const age = Number(/max-age=(\d+)/i.exec(hsts)?.[1] ?? 0);
    if (!hsts || age <= 0) fail(`${label}: Strict-Transport-Security`, hsts || 'missing');
    else pass(`${label}: Strict-Transport-Security`, hsts);
    if (/includesubdomains|preload/i.test(hsts)) add('WARN', `${label}: HSTS includeSubDomains/preload set`, 'only enable after every subdomain is verified HTTPS-only');
    if (hsts.includes(',')) add('WARN', `${label}: duplicate HSTS headers`, 'set HSTS in public/_headers or the Cloudflare dashboard, not both');
  } else {
    hsts ? pass(`${label}: Strict-Transport-Security configured`, `${hsts} (ignored by browsers over http)`) : fail(`${label}: Strict-Transport-Security configured`);
  }
}

async function main() {
  add('INFO', 'target', `${BASE}${local ? ' (local mode: HTTPS-only checks skipped)' : ''}`);

  // 1. Pages and headers.
  for (const path of ['/', '/studio?step=review']) {
    const r = await get(path);
    if (challenged(r)) { add('INFO', `${path}: challenged by Cloudflare bot protection`, 'header checks skipped for this request'); continue; }
    r.res.status === 200 && r.h('content-type').includes('text/html') ? pass(`${path}: 200 HTML`) : fail(`${path}: 200 HTML`, `${r.res.status} ${r.h('content-type')}`);
    checkHeaders(r, path);
  }

  // 2. Internal config files must not be served.
  {
    const r = await get('/_headers');
    r.body.includes('Content-Security-Policy:') ? fail('/_headers is not served publicly') : pass('/_headers is not served publicly');
  }

  // 3. security.txt (RFC 9116).
  {
    const r = await get('/.well-known/security.txt');
    if (challenged(r)) add('INFO', 'security.txt: challenged by bot protection');
    else if (r.res.status !== 200 || !r.h('content-type').startsWith('text/plain')) fail('security.txt served as text/plain', `${r.res.status} ${r.h('content-type')}`);
    else {
      pass('security.txt served as text/plain');
      const field = (n) => [...r.body.matchAll(new RegExp(`^${n}:\\s*(.+)$`, 'gmi'))].map((m) => m[1].trim());
      const contacts = field('Contact');
      contacts.length && contacts.every((c) => /^(https:|mailto:|tel:)/.test(c)) ? pass('security.txt Contact', contacts.join(', ')) : fail('security.txt Contact (https:, mailto: or tel:)', contacts.join(', ') || 'missing');
      const expires = field('Expires');
      const when = new Date(expires[0] ?? '');
      const days = (when.getTime() - Date.now()) / 86_400_000;
      if (expires.length !== 1 || Number.isNaN(when.getTime())) fail('security.txt has exactly one valid Expires');
      else if (days <= 0) fail('security.txt not expired', expires[0]);
      else if (days < 30) add('WARN', 'security.txt expires within 30 days', expires[0]);
      else if (days > 366) add('WARN', 'security.txt Expires is more than a year away', expires[0]);
      else pass('security.txt Expires', `${expires[0]} (${Math.round(days)} days)`);
      const canonical = field('Canonical');
      if (isProd) canonical.includes(`${PROD}/.well-known/security.txt`) ? pass('security.txt Canonical') : fail('security.txt Canonical matches URL', canonical.join(', '));
    }
  }

  // 4. robots.txt and sitemap.xml must be real files, not the app's HTML fallback.
  {
    const r = await get('/robots.txt');
    if (!r.h('content-type').startsWith('text/plain') || /<html/i.test(r.body)) fail('robots.txt is a text file', r.h('content-type'));
    else {
      pass('robots.txt is a text file');
      /^Disallow:\s*\/\s*$/m.test(r.body) ? add('WARN', 'robots.txt disallows the whole site') : pass('robots.txt allows search discovery');
      /^Sitemap:\s*https:\/\/\S+/mi.test(r.body) ? pass('robots.txt references the sitemap') : add('WARN', 'robots.txt has no Sitemap line');
    }
    const s = await get('/sitemap.xml');
    s.h('content-type').includes('xml') && s.body.includes('<urlset') ? pass('sitemap.xml is XML', `${(s.body.match(/<loc>/g) ?? []).length} URLs`) : fail('sitemap.xml is XML', s.h('content-type'));
  }

  if (!isProd) {
    add('INFO', 'production-only checks skipped', 'HTTP→HTTPS redirect, www redirect, TLS versions, DNSSEC');
    return;
  }

  // 5. HTTPS behaviour (production only).
  {
    const r = await get('/', { origin: `http://${base.host}` });
    const loc = r.h('location');
    if ([301, 308].includes(r.res.status) && loc.startsWith('https://')) pass('HTTP redirects to HTTPS', `${r.res.status} → ${loc}`);
    else if (r.res.status === 200) add('OWNER', 'HTTP does not redirect to HTTPS', 'enable SSL/TLS → Edge Certificates → Always Use HTTPS');
    else fail('HTTP redirects to HTTPS', `${r.res.status} ${loc}`);

    const w = await get('/about?x=1', { origin: `https://www.${base.host}` });
    w.res.status === 301 && w.h('location') === `${PROD}/about?x=1` ? pass('www redirects to apex (path and query kept)') : fail('www redirects to apex', `${w.res.status} ${w.h('location')}`);
    w.h('strict-transport-security') ? pass('www redirect sends HSTS') : add('WARN', 'www redirect has no HSTS header');
  }

  // 6. TLS versions (two handshakes).
  const handshake = (version) => new Promise((resolve) => {
    const s = tls.connect({ host: base.hostname, port: 443, servername: base.hostname, minVersion: version, maxVersion: version, ciphers: 'DEFAULT:@SECLEVEL=0' });
    s.setTimeout(8000, () => { s.destroy(); resolve(false); });
    s.once('secureConnect', () => { s.end(); resolve(true); });
    s.once('error', () => resolve(false));
  });
  (await handshake('TLSv1.3')) ? pass('TLS 1.3 offered') : add('OWNER', 'TLS 1.3 not offered', 'enable SSL/TLS → Edge Certificates → TLS 1.3');
  const legacy = (await handshake('TLSv1')) || (await handshake('TLSv1.1'));
  legacy ? add('OWNER', 'TLS 1.0/1.1 still accepted', 'set SSL/TLS → Edge Certificates → Minimum TLS Version to 1.2') : pass('minimum TLS version ≥ 1.2');
  add('INFO', 'TLS 1.0/1.1 probe depends on the local OpenSSL', 'a PASS here can mean the client refused, not the server');

  // 7. DNSSEC (one DNS-over-HTTPS lookup).
  try {
    const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${base.hostname}&type=DS`, { headers: { accept: 'application/dns-json' } });
    const dns = await res.json();
    (dns.Answer ?? []).some((a) => a.type === 43) ? pass('DNSSEC DS record published') : add('OWNER', 'DNSSEC not enabled', 'DNS → Settings → Enable DNSSEC (registrar is Cloudflare, DS is added automatically)');
  } catch (e) {
    add('WARN', 'DNSSEC lookup failed', String(e));
  }

  add('INFO', 'not checkable from outside', 'Bot Fight Mode, AI Labyrinth, account MFA: see docs/security.md or run scripts/cloudflare-settings.mjs');
}

try {
  await main();
} catch (e) {
  fail('check run', e instanceof Error ? e.message : String(e));
}

const order = ['FAIL', 'OWNER', 'WARN', 'PASS', 'INFO'];
if (asJson) console.log(JSON.stringify({ target: BASE, results }, null, 2));
else {
  for (const r of results) console.log(`${r.level.padEnd(5)}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
  const count = (l) => results.filter((r) => r.level === l).length;
  console.log(`\n${order.map((l) => `${count(l)} ${l}`).join(', ')}`);
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFile } = await import('node:fs/promises');
  const rows = results.filter((r) => r.level !== 'INFO').sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `### Security check: ${BASE}\n\n| Result | Check | Detail |\n| --- | --- | --- |\n${rows.map((r) => `| ${r.level} | ${r.name} | ${r.detail.replace(/\|/g, '\\|')} |`).join('\n')}\n\n`);
}
process.exit(results.some((r) => r.level === 'FAIL') ? 1 : 0);

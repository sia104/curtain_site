#!/usr/bin/env node
// Compare (and optionally apply) the zone's Cloudflare security settings against the desired free-plan baseline.
//
// READ-ONLY BY DEFAULT. Nothing is changed unless you pass --apply.
//
//   CLOUDFLARE_API_TOKEN=… node scripts/cloudflare-settings.mjs                 # show desired vs actual
//   CLOUDFLARE_API_TOKEN=… node scripts/cloudflare-settings.mjs --apply         # apply the default group
//   CLOUDFLARE_API_TOKEN=… node scripts/cloudflare-settings.mjs --apply --ai-labyrinth --dnssec
//   CLOUDFLARE_API_TOKEN=… node scripts/cloudflare-settings.mjs --rollback .cloudflare-backups/<file>.json
//
// Environment (names only; never commit values):
//   CLOUDFLARE_API_TOKEN  zone-scoped API token for this zone only. Permissions:
//                         Zone Settings Read (Write to apply), Bot Management Read (Write to apply),
//                         DNS Read (Write only with --dnssec).
//   CLOUDFLARE_ZONE_NAME  optional, defaults to thecurtainstudio.co.uk
//
// Groups:
//   default        always_use_https, min_tls_version 1.2, tls_1_3, automatic_https_rewrites, Bot Fight Mode
//   --ai-labyrinth AI Labyrinth (owner policy decision about AI crawlers)
//   --dnssec       enable DNSSEC (registrar is Cloudflare, so the DS record is published automatically)
//   --ssl-strict   SSL mode Full (strict). The site has no origin server today, so this only matters if a
//                  proxied origin is added later; it is opt-in because it can break such an origin.
//
// Every apply first writes the previous values to .cloudflare-backups/ (git-ignored) for --rollback.
// Running --apply twice changes nothing the second time.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const API = 'https://api.cloudflare.com/client/v4';
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const token = process.env.CLOUDFLARE_API_TOKEN;
const zoneName = process.env.CLOUDFLARE_ZONE_NAME ?? 'thecurtainstudio.co.uk';

if (!token) {
  console.error('CLOUDFLARE_API_TOKEN is not set. Create a zone-scoped token (see docs/security.md). Nothing was changed.');
  process.exit(2);
}

async function cf(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!json.success) {
    const msg = (json.errors ?? []).map((e) => `${e.code} ${e.message}`).join('; ') || `HTTP ${res.status}`;
    throw new Error(`${method} ${path}: ${msg}`);
  }
  return json.result;
}

// Each item knows how to read, compare and write one setting.
const zoneSetting = (id, desired, group, note = '') => ({
  key: `setting:${id}`, label: id, group, desired, note,
  read: (z) => cf('GET', `/zones/${z}/settings/${id}`).then((r) => r.value),
  write: (z, value) => cf('PATCH', `/zones/${z}/settings/${id}`, { value }),
});
const botField = (field, desired, group, label, note = '') => ({
  key: `bot:${field}`, label, group, desired, note,
  read: (z) => cf('GET', `/zones/${z}/bot_management`).then((r) => r[field]),
  write: (z, value) => cf('PUT', `/zones/${z}/bot_management`, { [field]: value }),
});

const items = [
  zoneSetting('always_use_https', 'on', 'default'),
  zoneSetting('min_tls_version', '1.2', 'default'),
  zoneSetting('tls_1_3', 'on', 'default'),
  zoneSetting('automatic_https_rewrites', 'on', 'default'),
  botField('fight_mode', true, 'default', 'Bot Fight Mode', 'cannot be bypassed by WAF rules on Free; roll back if legitimate clients are challenged'),
  botField('crawler_protection', 'enabled', 'ai-labyrinth', 'AI Labyrinth', 'owner decision: serves decoy pages to crawlers that ignore robots.txt'),
  {
    key: 'dnssec', label: 'DNSSEC', group: 'dnssec', desired: 'active', note: 'registrar is Cloudflare; DS is added automatically',
    read: (z) => cf('GET', `/zones/${z}/dnssec`).then((r) => r.status),
    write: (z, value) => cf('PATCH', `/zones/${z}/dnssec`, { status: value === 'active' ? 'active' : 'disabled' }),
  },
  zoneSetting('ssl', 'strict', 'ssl-strict', 'no origin today (Workers custom domains); opt-in'),
];

// Report-only items: shown for context, never written.
const reportOnly = [
  { label: 'HSTS (zone setting)', read: (z) => cf('GET', `/zones/${z}/settings/security_header`).then((r) => r.value?.strict_transport_security?.enabled ? 'on' : 'off'),
    expect: 'off', note: 'HSTS is sent from public/_headers; enabling it here too would duplicate the header' },
  { label: 'Cloudflare security.txt', read: (z) => cf('GET', `/zones/${z}/security-center/securitytxt`).then((r) => (r?.enabled ? 'on' : 'off')),
    expect: 'off', note: 'the repository serves /.well-known/security.txt; keep only one source' },
];

const NO_ACCESS = 'no access';
const groupEnabled = (g) => g === 'default' || flag(`--${g}`);

async function main() {
  const zones = await cf('GET', `/zones?name=${encodeURIComponent(zoneName)}`);
  if (!zones.length) throw new Error(`zone ${zoneName} not found for this token`);
  const zone = zones[0];
  console.log(`Zone ${zone.name} (${zone.plan?.name ?? 'unknown plan'})`);

  if (flag('--rollback')) {
    const file = args[args.indexOf('--rollback') + 1];
    const backup = JSON.parse(await readFile(file, 'utf8'));
    for (const [key, value] of Object.entries(backup.values)) {
      const item = items.find((i) => i.key === key);
      if (!item) continue;
      await item.write(zone.id, value);
      console.log(`restored ${item.label} = ${JSON.stringify(value)}`);
    }
    return;
  }

  const apply = flag('--apply');
  const rows = [];
  for (const item of items) {
    let actual;
    try { actual = await item.read(zone.id); } catch { actual = NO_ACCESS; }
    const matches = JSON.stringify(actual) === JSON.stringify(item.desired);
    rows.push({ item, actual, matches, selected: groupEnabled(item.group) });
  }
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`\n${pad('Setting', 26)}${pad('Desired', 12)}${pad('Actual', 28)}Action`);
  for (const r of rows) {
    const action = r.matches ? 'ok' : r.actual === NO_ACCESS ? 'cannot read' : r.selected ? (apply ? 'apply' : 'would apply') : `skip (needs --${r.item.group})`;
    console.log(`${pad(r.item.label, 26)}${pad(JSON.stringify(r.item.desired), 12)}${pad(JSON.stringify(r.actual), 28)}${action}${r.item.note ? `  # ${r.item.note}` : ''}`);
  }
  for (const r of reportOnly) {
    let actual;
    try { actual = await r.read(zone.id); } catch { actual = NO_ACCESS; }
    console.log(`${pad(r.label, 26)}${pad(JSON.stringify(r.expect), 12)}${pad(JSON.stringify(actual), 28)}report only  # ${r.note}`);
  }
  console.log('\nNot settable by API here: account MFA (My Profile → Authentication), WAF managed rules (Free managed ruleset is on by default).');

  if (rows.some((r) => r.actual === NO_ACCESS)) {
    console.log('\nSome settings could not be read with this token. It needs Zone Settings, Bot Management and DNS Read (see the header of this file).');
  }
  const todo = rows.filter((r) => r.selected && !r.matches && r.actual !== NO_ACCESS);
  if (!apply) {
    console.log(`\nDry run: ${todo.length} change(s) would be applied. Re-run with --apply to make them.`);
    return;
  }
  if (!todo.length) { console.log('\nNothing to change.'); return; }

  await mkdir('.cloudflare-backups', { recursive: true });
  const file = `.cloudflare-backups/${zone.name}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  await writeFile(file, JSON.stringify({ zone: zone.name, takenAt: new Date().toISOString(), values: Object.fromEntries(todo.map((r) => [r.item.key, r.actual])) }, null, 2));
  console.log(`\nPrevious values saved to ${file}`);
  for (const r of todo) {
    await r.item.write(zone.id, r.item.desired);
    console.log(`applied ${r.item.label} = ${JSON.stringify(r.item.desired)}`);
  }
  console.log(`\nRoll back with: node scripts/cloudflare-settings.mjs --rollback ${file}`);
}

main().catch((e) => { console.error(`Error: ${e.message}`); process.exit(1); });

# Changelog

## v0.0.0 (12 December 2026)

First version, deployed to https://thecurtainstudio.co.uk.

- Frontend MVP of The Curtain Studio: Home, Collections, Design Studio (six steps, live concept preview,
  compatibility rules with one-click fixes, double track), Fabric Library, Measuring Guide, How It Works,
  Submit (photos, measurements, contact, demo confirmation; nothing is sent) and About & Contact.
- Only the non-sensitive configuration is saved in the browser. Photos and contact details stay in memory.
- 46 unit and component tests. ESLint and strict TypeScript.
- Hosted on Cloudflare Workers static assets with a www → apex redirect Worker.

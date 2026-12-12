# Claude Code prompt 2 — Deploy the existing Flagstone website only

## Objective
Make the website already built and running on Flagstone (http://flagstone:4173) accessible at https://thecurtainstudio.co.uk using Cloudflare's free hosting tier. The existing working Flagstone version is the source of truth, not necessarily the older prototype committed to GitHub.

## Instructions
1. Locate the existing local curtain website project and identify the exact version being served on Flagstone. Inspect the working tree and build configuration without discarding or overwriting any local changes. The GitHub repository is sia104/curtain_site; do not blindly deploy its older preview or replace newer local work.
2. Do not change website source code, design, content, assets, features, dependencies or functionality. Reuse the existing production build if it matches the running website, or run its existing build command. Do not implement any new functionality or follow the original development prompt or docs/future_development.md.
3. Use the already configured Cloudflare API token or Wrangler authentication to deploy the existing build to Cloudflare Pages (or the equivalent free static hosting service). Create only the necessary hosting resources. Deploy to a preview URL first and compare it with the local working site.
4. Connect the custom domain thecurtainstudio.co.uk, configure HTTPS and make www redirect to the canonical domain if possible. Preserve unrelated DNS records and the domain registration. Do not activate any paid plans or services.
5. Test the public website against the existing local website: check the homepage, all existing routes, images/assets, interactions, mobile layout and browser console/network errors. Do not fix issues by modifying application code; report any blocker that cannot be resolved through deployment configuration alone.
6. Work autonomously without requesting routine confirmations. Never print or commit credentials, expose Flagstone or the home network publicly, or publish private files. If the existing site requires a backend or cannot be deployed unchanged using free Cloudflare hosting, report the specific blocker rather than redesigning it.
7. Report the final public URL, deployment status, test results and any differences or unresolved issues. Do not commit local website changes, modify the app, or start future development.

**Scope: deployment only. The website must look and behave exactly as it does on Flagstone.**

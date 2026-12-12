# Claude Code prompt 2 — Autonomous development, Cloudflare deployment and testing

## Authority and project context

You are authorised to autonomously develop, deploy, test and maintain The Curtain Studio website.

- Domain: https://thecurtainstudio.co.uk
- GitHub repository: sia104/curtain_site
- Cloudflare account: dedicated to this project, with a development API token already configured on the development machine.
- Objective: deliver a working customer-facing curtain design website, with a secure foundation for customer accounts, saved configurations, room photographs and distributed AI generation.

Read README.md, CLAUDE_PROMPT.md, docs/design-brief.md, docs/visual-references.md and preview/index.html before acting. Inspect the current local checkout and remote branches, preserving newer work and existing uncommitted changes. This prompt supersedes the original prompt's restrictions against backend services, customer accounts, persistent storage and deployment; retain its design direction, configurator requirements and acceptance criteria where compatible. Do not discard working implementation.

## Autonomous operation

You have permission to create, modify, replace and delete project-specific Cloudflare hosting resources, DNS records, deployment configuration, databases and test data as necessary, and to commit and push project changes to GitHub. Make routine technical decisions independently, install necessary dependencies, run tests, fix failures and redeploy. Do not request routine confirmations. Preserve the domain registration, unrelated infrastructure, existing real customer data and any unrelated DNS records. Do not transfer or cancel the domain, change account ownership, create additional administrative credentials or activate paid services without explicit approval. Do not expose the local network or other personal files.

Prefer free tiers. Review current service limits and billing implications before provisioning; do not assume a free allowance is a hard spend cap. If an operation requires a payment method, paid plan, external provider consent or inaccessible credential, report the blocker and complete the remaining work.

Use the existing CLOUDFLARE_API_TOKEN environment variable or the authenticated Wrangler session. Verify access without displaying secrets. Discover account and zone IDs via authenticated API calls when needed. Never commit tokens, passwords, private keys, customer photos or other personal data. The repository is public unless independently verified otherwise. Use environment variables and managed secrets, ignored local configuration and redacted logs. Do not ask the owner to paste credentials into chat or a prompt.

## Frontend and deployment

- Preserve the original premium editorial design and full configurator specification. If no newer app exists, use React, TypeScript and Vite, with responsive, accessible components and appropriate licensed or original assets.
- Prefer Cloudflare Pages or Workers with static assets for the frontend, and Workers for API endpoints. Select the simplest supported free-first architecture after inspecting the code.
- Configure the build and production environment; deploy a staging/preview version first. Use Wrangler or the Cloudflare API and document commands. Configure the apex domain and www, HTTPS, canonical URLs and redirects after preview checks pass. Preserve unrelated DNS records, especially mail records.
- Configure GitHub CI/CD or a reproducible deployment workflow if authorised by existing credentials; document any unavoidable manual authorisation. Keep production secrets separate from preview secrets.

## Customer accounts and persistence

Implement genuine authentication and account-scoped persistent data rather than the original mock-only submission. Prefer a mature managed authentication service such as Supabase Auth with PostgreSQL and row-level security if suitable and available within free limits. Alternatively use a maintained, secure authentication integration and Cloudflare D1; do not invent password cryptography or insecure custom authentication. Document the provider choice, costs, email verification/reset requirements, session lifecycle and configuration.

Customers should be able to register, sign in/out, recover access, save and reopen curtain configurations, submit room photographs and measurements, request visualisations and view the status/results of their own jobs. Use server-side authorization for every protected request; never rely solely on client state or a supplied customer ID. Use secure cookies or correctly validated tokens, appropriate CSRF protections, input validation, abuse controls and account deletion/retention workflows. Keep private customer photos and generated images in private object storage (Cloudflare R2 or a suitable alternative) with short-lived authorised access, file type/size validation and quotas. Do not log sensitive data. Use synthetic fixtures for tests. Document UK GDPR/privacy requirements and outstanding operator decisions; do not invent legal contact details or claim compliance without verification.

## Distributed AI generation

Design a provider-independent asynchronous job system. The frontend must not call local ComfyUI directly.

- A protected API validates the customer's saved design, input photographs, permissions and generation quota and creates a persistent job record.
- Store input/output references, workflow version, provider, status, attempts, timestamps and errors. Support queued, leased/running, succeeded, failed and cancelled states. Use atomic claiming, leases/heartbeats, bounded retries and idempotent completion. Store durable jobs in PostgreSQL or D1; a queue is optional and must not be the sole durable record.
- Build a lightweight Python worker agent and a provider adapter for ComfyUI on the owner's DGX Spark (GB10) and Monolith (RTX 5080). Agents initiate outbound HTTPS connections to the cloud API, claim jobs and submit results using scoped, revocable machine credentials; never expose ComfyUI, SSH or the home LAN publicly. Keep local machine endpoints configurable, not hardcoded. Provide optional adapters/interfaces for external AI APIs without incurring costs or transmitting customer data to an unapproved provider.
- Define a versioned input/output schema, configurable workflow and job capability routing. Prefer Monolith as the initial primary worker and Spark as optional secondary, subject to measured performance and actual availability. Provide a deterministic mock provider for end-to-end testing; label mock outputs clearly, never pretend that real image generation occurred. Do not require local machines to be online for website availability.
- Include an optional human approval stage and generation limits. Document how to configure and start agents locally, how to recover from offline workers and how to swap providers. Verify model commercial licences before using any real model commercially.

## Testing and release gates

Run lint, type checking, unit and integration tests and a production build. Use Playwright or equivalent for browser checks at mobile and desktop widths. Verify:

- Navigation, accessibility, configurator compatibility, measurement validation and preview updates.
- Account registration/login/logout, session expiry and password recovery where configured.
- Saved design persistence, upload validation and private asset retrieval.
- Cross-account access denial, API authorization and rate/size limits.
- Mock AI job creation, claiming, processing, retry, offline recovery and completion; verify real ComfyUI integration only if the actual configured worker is reachable.
- Production and preview URLs, HTTPS, redirects, page refresh/deep links, assets and API responses.
- No credentials in git history, browser bundles or logs.

Use staging and synthetic data for potentially destructive tests. Fix failures and rerun tests. Do not claim that tests, real AI generation or integrations succeeded unless actually exercised. Deploy the verified frontend and working features; keep unconfigured or unsafe production features disabled or explicitly labelled as unavailable, rather than presenting a fake working service. Do not accept real customer photographs or account signups until security, storage, privacy and email configuration are ready.

## Deliverables

Commit and push the implementation and documentation without secrets. Record the commit SHA and deployed URL(s). Update README with local setup, environment variable names (not values), architecture, database migrations, deployment, rollback, monitoring, cost limits and worker setup. Provide a final report with implemented features, actual test commands and outcomes, live deployment status, free-tier/cost assumptions, remaining blockers, and exact owner actions required. Continue autonomously through build, test, fix and deployment until the release gates pass or a genuine blocker remains.

# Claude Code implementation prompt

Act as a senior frontend engineer, UX designer and luxury interior design art director. Build a modern, exceptionally beautiful, mobile-first bespoke curtain website in this repository. The working brand is **The Curtain Studio**; make the brand easy to rename. Read `docs/design-brief.md`, `docs/visual-references.md` and run `preview/index.html` before implementation. Preserve these reference files. The goal is a finished frontend MVP, not merely a landing page or a design plan.

## Product

Customers explore designs, choose a complete curtain system (fabric, colour, heading, hanging hardware, lining and accessories), upload photos of their room/window, enter dimensions, and submit their design for a personalised visualisation and eventual quote. The team will handle AI-assisted renderings separately. Build only the customer-facing experience with a clearly labelled dummy submission; do not implement real AI generation, backend, payment, checkout, accounts, customer data storage or email delivery.

## Art direction

Create a high-end editorial interior design experience, not generic AI-generated e-commerce. Use warm ivory, stone, charcoal, muted sage, natural textures, elegant serif headlines and crisp sans-serif body text. Strong hierarchy, generous whitespace, rich architectural room imagery, fabric macro photography, refined visual cards and intentional subtle animation. Create a compelling homepage hero and clear calls to action: “Design your curtains”, “Explore collections”. Show material textures and heading/hardware details with informative visuals. Do not use copyrighted images without permission; use appropriately licensed or original assets, document provenance and provide coherent local fallbacks. If real photographs are unavailable, use well-crafted original SVG placeholders explicitly labelled as illustrative. Do not use broken remote image URLs or pretend an illustration is a photorealistic render.

## Pages and navigation

- Home: editorial hero, selected collections, three-step service explanation, fabric highlights, design studio CTA, service promise.
- Collections: filterable examples with style, material, colour and light-control information; start a new design from a collection preset.
- Design Studio: visual step-by-step configurator, live concept preview, persistent selection summary, back/next navigation and edit controls. On desktop, use a sticky preview beside options; on mobile, keep the preview compact and accessible.
- Fabric Library: filters and swatches, descriptions and light filtration; allow fabrics to seed a design.
- Measuring Guide: original labelled diagrams for window width, drop, ceiling height, existing track/pole length and measurement reference points; explain measuring in mm/cm and do not present unverified fitting allowances as universal facts.
- How It Works: explore, configure, upload and measure, review and submit, receive personalised visualisations later.
- Submit Your Design: local-only photo previews, dimensions, contact fields, final configuration review and mock acknowledgement.
- About & Contact: straightforward brand story and contact placeholders clearly identified; no invented testimonials, certifications, service guarantees or real addresses.

## Configurator

Implement a typed, data-driven catalogue and compatibility rules separated from components. Include:

1. Heading: Wave, Pinch pleat, Eyelet, Pencil pleat, Tab top, Rod pocket. Include example images/diagrams, descriptions, and mounting guidance.
2. Fabric: Linen, Velvet, Voile, Cotton, Silk and Blackout fabric category; include material-dependent colours, patterns, light filtration and privacy descriptions. Offer the six original preview colours (Oatmeal, Ivory, Sage, Terracotta, Charcoal, Midnight) in appropriate sample fabrics.
3. Mount: wall-mounted pole, wall-mounted track, ceiling track, double track; ring, hook, glider, tab or pocket options where applicable; hardware finish, brackets, finials, manual/motorised where compatible. Eyelet, rod pocket and tab-top must use suitable poles; wave requires a compatible wave track; double tracks require separately valid layer choices. These are sample catalogue rules, not universal manufacturer claims. Explain incompatibility and guide users to correct it without silently deleting selections. Validate final state as well as option controls.
4. Lining: unlined, standard, thermal, blackout, compatible with fabric and chosen layer. Include single/pair panels, length options, fullness, tiebacks and accessories. For double track, model both layers separately.
5. Live preview: build on the SVG concept, retaining fabric, colour, heading, mounting and opening slider. Show meaningful differences in folds, opacity and hardware; responsive and keyboard accessible. Clearly label it a concept preview, not an exact rendering or room-specific simulation. The image upload does not magically change the illustrated room.
6. Measurements: window width/height, ceiling height, desired drop, track/pole length (where available), mounting reference and units mm/cm; positive numeric validation, consistent internal mm representation, explicit required vs optional fields. Allow a customer who is unsure to flag for consultation rather than inventing dimensions. Do not promise manufacturing accuracy from a prototype.
7. Photo upload: multiple JPEG/PNG/WebP files, client-side previews, remove/replace, reasonable size/count limits, clear error states and object URL cleanup. Keep photos and contact data in memory only; no external requests or persistent storage of personal data. Use a native file picker suitable for phones. Persist only non-sensitive configuration locally if useful, with a reset button.
8. Review: show chosen system, dimensions, photo count, contact details and editable sections; validate required fields and compatibility. Mock submission shows a clearly labelled demo confirmation (“Nothing has been sent”). Optionally offer a local download of non-sensitive configuration JSON; do not transmit photos or personal information.

## Implementation approach

Inspect repository first. If no app exists, use a conventional React + TypeScript + Vite frontend, a lightweight routing solution and CSS with design tokens; use existing conventions if present. Avoid unnecessary dependencies, paid APIs or credentials. Make components reusable and semantic, with typed catalogue/configuration data and a mock service interface ready for later integration. Keep UI state predictable and separate validation/compatibility logic from rendering. Use British English. Do not invent prices, delivery times or manufacturing claims. Provide helpful empty states, responsive navigation, reduced-motion support, visible keyboard focus, labelled inputs, alt text, accessible error feedback, adequate contrast and touch targets. No horizontal overflow. Optimise image loading and layout stability.

## Execution and acceptance

Implement the entire MVP, not just a proposal. Work in small coherent changes. Add tests for compatibility, unit conversion, required inputs, upload validation, presets and reset, and simulated submission. Verify all routes, navigation, selection updates, slider extremes, phone/tablet/desktop widths, keyboard interactions, and that invalid combinations cannot be submitted. Run lint, type checking, tests and production build; fix failures. Use browser-based smoke checks if available; report honestly what could not be verified. Do not claim tests passed unless run. Document setup commands and asset licences in README (retain links to original references). Do not deploy, create remote repositories, or push without separate permission. Finish with a concise report of implemented features, verification results, limitations and launch instructions.

# Product vision — bespoke curtain design platform

A premium, bespoke curtain design platform rather than a conventional online curtain shop. Combine the visual appeal of a luxury interior design brand with the functionality of an intuitive curtain configurator. Customers should feel like they are designing curtains specifically for their home rather than buying off the shelf.

## 1. Visual identity

Minimalist, luxurious and contemporary: warm neutral colours, large architectural photographs, elegant typography, subtle animations and generous whitespace. The experience should feel more like a high-end interior design studio than a traditional e-commerce retailer. See [visual references](visual-references.md) for the original visual directions.

## 2. Customer journey

1. **Explore and discover:** browse inspirational interiors, curtain designs, fabrics and styles.
2. **Design your curtains:** use an interactive, step-by-step curtain configurator.
3. **Upload your room:** upload photographs of the room or window where curtains will be installed.
4. **Provide measurements:** enter window dimensions, ceiling height and other relevant measurements.
5. **Submit your design:** submit the configuration, photographs, measurements and contact details.
6. **Receive personalised visualisations:** the team subsequently generates AI-assisted renderings and sends them to the customer. This happens outside the website for now.

## 3. Interactive curtain configurator

The central feature. Customers build their curtain system using visual selections rather than complicated forms.

| Heading style | Description |
|---|---|
| Wave | Regular soft S-shaped folds, usually on a compatible track |
| Pinch pleat | Tailored sewn pleats |
| Eyelet | Rings incorporated into the curtain heading, on a compatible pole |
| Pencil pleat | Gathered, narrow folds |
| Tab top | Fabric loops that hang from a pole |
| Rod pocket | Sewn sleeve that slips over a rod |

| Material or category | Visual character |
|---|---|
| Linen | Natural, textured, relaxed |
| Velvet | Rich, plush and dramatic |
| Voile | Translucent, soft daylight |
| Cotton | Versatile woven texture |
| Silk | Refined, lustrous appearance |
| Blackout fabrics | Light-blocking category; performance depends on construction |

### Mounting and hanging systems

- Curtain poles, rings, finials and brackets.
- Ceiling-mounted curtain tracks, including concealed tracks.
- Double tracks for a sheer and a secondary curtain layer.
- Wall-mounted tracks, where supported by the system.

Additional customisation: colours and patterns; light filtration and privacy; thermal and blackout lining; curtain length and fullness; single or double curtain panels; manual or motorised operation; tiebacks and decorative accessories. The configurator should intelligently filter incompatible combinations and explain why an option is unavailable. Compatibility rules must be treated as sample catalogue rules until verified against actual hardware.

## 4. Concept preview

The original interactive concept is reproduced in [preview/index.html](../preview/index.html): fabric, six colours (Oatmeal, Ivory, Sage, Terracotta, Charcoal, Midnight), heading (Wave, Pinch pleat, Eyelet), mounting (Ceiling track, Curtain pole), and a curtain-opening slider (0–100%). Changes update the SVG window and curtain illustration immediately. Eyelets require a compatible pole. The finished website should feature substantially more photorealistic visual assets and clearly distinguish illustrations from realistic room renderings.

## 5. Site structure

| Page | Purpose |
|---|---|
| Home | Stunning visual introduction and brand identity |
| Collections | Browse curated curtain designs |
| Design Studio | Interactive curtain configurator |
| Fabric Library | Explore materials, colours and textures |
| Measuring Guide | Illustrated instructions for taking measurements |
| How It Works | Explain the bespoke design and visualisation service |
| Submit Your Design | Upload photographs, dimensions and specifications |
| About & Contact | Build customer confidence |

## 6. First release

A fully functional, polished frontend with realistic sample products, interactive configuration, image upload previews, measurement inputs, configuration summaries and a simulated submission process. Mobile-first because customers are likely to photograph their windows using their phones.

Exclude the AI image generation pipeline, production backend, payment processing and manufacturing management for now. Structure the application to integrate these later. Avoid implying that a mock submission has actually been sent to the team.

**Unique selling point:** customers design bespoke curtains and subsequently see what they could look like in their own home before committing to a purchase.

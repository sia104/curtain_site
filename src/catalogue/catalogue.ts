import type {
  AccessoryId, BracketId, Colour, ColourId, Fabric, FabricCategory, FinialId, FinishId, FullnessId,
  HangingId, Heading, HeadingId, LengthId, LightLevel, LiningId, Mount, MountId, Option, OperationId,
  PanelsId, PatternId, PrivacyLevel, TiebackId, TrackProfile,
} from './types';

/*
 * Sample catalogue for the MVP. Names, descriptions and compatibility are illustrative and must be
 * verified against real suppliers and hardware before launch. No prices or lead times are given.
 */

export const colours: Colour[] = [
  { id: 'oatmeal', name: 'Oatmeal', hex: '#c6b69e', shade: '#a8977d' },
  { id: 'ivory', name: 'Ivory', hex: '#e9e4d8', shade: '#cfc7b6' },
  { id: 'sage', name: 'Sage', hex: '#87937d', shade: '#6c7863' },
  { id: 'terracotta', name: 'Terracotta', hex: '#ae765c', shade: '#8f5b44' },
  { id: 'charcoal', name: 'Charcoal', hex: '#454748', shade: '#303233' },
  { id: 'midnight', name: 'Midnight', hex: '#35465c', shade: '#253244' },
  { id: 'chalk', name: 'Chalk', hex: '#f3f0e8', shade: '#dcd6c8' },
  { id: 'moss', name: 'Moss', hex: '#5f6b4e', shade: '#48523b' },
  { id: 'ochre', name: 'Ochre', hex: '#b88b4a', shade: '#977036' },
  { id: 'dove', name: 'Dove grey', hex: '#a7a59f', shade: '#8a8882' },
];

export const headings: Heading[] = [
  {
    id: 'wave',
    name: 'Wave',
    summary: 'Even, soft S-shaped folds',
    description:
      'Fabric is carried on evenly spaced carriers so it forms a continuous ripple that stacks neatly when open. Calm and architectural.',
    mounting: 'Hangs from a wave-compatible track, on the wall or ceiling. In this catalogue, wave is not offered on poles.',
    mounts: ['wall-track', 'ceiling-track', 'double-track'],
    hanging: ['gliders'],
    character: 'Contemporary, minimal',
  },
  {
    id: 'pinch-pleat',
    name: 'Pinch pleat',
    summary: 'Tailored, hand-finished pleats',
    description:
      'Fabric is gathered into sewn clusters at regular intervals, giving structured columns of fold below. A classic made-to-measure heading.',
    mounting: 'Hooks into rings on a pole, or into gliders on a standard track.',
    mounts: ['wall-pole', 'wall-track', 'ceiling-track', 'double-track'],
    hanging: ['rings', 'hooks', 'gliders'],
    character: 'Tailored, timeless',
  },
  {
    id: 'eyelet',
    name: 'Eyelet',
    summary: 'Rings set into the heading',
    description:
      'Metal rings are inserted through the top of the curtain, which then slides directly along a pole in deep, rounded folds.',
    mounting: 'Requires a curtain pole of a suitable diameter; it cannot hang from a track.',
    mounts: ['wall-pole'],
    hanging: ['eyelets'],
    character: 'Relaxed, modern',
  },
  {
    id: 'pencil-pleat',
    name: 'Pencil pleat',
    summary: 'Narrow gathered folds',
    description:
      'A tape draws the fabric into tight, even gathers. Versatile and forgiving, it suits most rooms and both poles and tracks.',
    mounting: 'Hooks into rings on a pole, or into gliders on a standard track.',
    mounts: ['wall-pole', 'wall-track', 'ceiling-track', 'double-track'],
    hanging: ['rings', 'hooks', 'gliders'],
    character: 'Versatile, traditional',
  },
  {
    id: 'tab-top',
    name: 'Tab top',
    summary: 'Fabric loops over a pole',
    description:
      'Loops of matching fabric slip over a pole, giving a casual, unstructured heading. Best for curtains that are not drawn often.',
    mounting: 'Requires a pole; the tabs hang directly on it without rings.',
    mounts: ['wall-pole'],
    hanging: ['tabs'],
    character: 'Casual, country',
  },
  {
    id: 'rod-pocket',
    name: 'Rod pocket',
    summary: 'A sewn sleeve for the rod',
    description:
      'A channel stitched across the top slips over a slim pole, gathering the fabric. Ideal for static or rarely drawn curtains and sheers.',
    mounting: 'Requires a pole or slim rod threaded through the pocket.',
    mounts: ['wall-pole'],
    hanging: ['pocket'],
    character: 'Soft, static',
  },
];

export const fabrics: Fabric[] = [
  {
    id: 'atelier-linen',
    name: 'Atelier Linen',
    category: 'linen',
    pattern: 'plain',
    colours: ['oatmeal', 'ivory', 'sage', 'terracotta', 'charcoal'],
    light: 'filtering',
    privacy: 'medium',
    weight: 'medium',
    description: 'A slubbed, mid-weight linen with natural irregularity. Lets soft daylight through and falls in relaxed folds.',
    care: 'Professional dry clean recommended. Natural linen may soften and move slightly with humidity.',
    linings: ['unlined', 'standard', 'thermal', 'blackout'],
  },
  {
    id: 'herringbone-linen',
    name: 'Herringbone Linen',
    category: 'linen',
    pattern: 'herringbone',
    colours: ['oatmeal', 'sage', 'charcoal', 'dove'],
    light: 'filtering',
    privacy: 'medium',
    weight: 'medium',
    description: 'A linen blend woven in a quiet herringbone, giving texture that reads at a distance without a printed pattern.',
    care: 'Professional dry clean recommended.',
    linings: ['unlined', 'standard', 'thermal', 'blackout'],
  },
  {
    id: 'plush-velvet',
    name: 'Plush Velvet',
    category: 'velvet',
    pattern: 'plain',
    colours: ['sage', 'terracotta', 'charcoal', 'midnight', 'moss', 'ochre'],
    light: 'dimming',
    privacy: 'high',
    weight: 'heavy',
    description: 'A deep-pile velvet that catches light along every fold. Dramatic and insulating, with a rich, saturated colour.',
    care: 'Professional dry clean only. Pile direction should be kept consistent across panels.',
    linings: ['standard', 'thermal', 'blackout'],
  },
  {
    id: 'airy-voile',
    name: 'Airy Voile',
    category: 'voile',
    pattern: 'plain',
    colours: ['ivory', 'chalk', 'oatmeal', 'dove'],
    light: 'sheer',
    privacy: 'low',
    weight: 'light',
    description: 'A fine, translucent sheer that diffuses daylight and softens a view. Often layered behind a heavier curtain.',
    care: 'Check the care label of the specific fabric before washing.',
    linings: ['unlined'],
  },
  {
    id: 'studio-cotton',
    name: 'Studio Cotton',
    category: 'cotton',
    pattern: 'plain',
    colours: ['oatmeal', 'ivory', 'sage', 'terracotta', 'charcoal', 'midnight'],
    light: 'filtering',
    privacy: 'medium',
    weight: 'medium',
    description: 'A dependable cotton with a fine woven texture. The most versatile fabric in the library and available in every core colour.',
    care: 'Professional dry clean recommended for lined curtains.',
    linings: ['unlined', 'standard', 'thermal', 'blackout'],
  },
  {
    id: 'ticking-cotton',
    name: 'Ticking Stripe Cotton',
    category: 'cotton',
    pattern: 'stripe',
    colours: ['ivory', 'midnight', 'sage'],
    light: 'filtering',
    privacy: 'medium',
    weight: 'medium',
    description: 'A crisp woven stripe on a natural ground. Brings rhythm to kitchens, bedrooms and garden rooms.',
    care: 'Professional dry clean recommended for lined curtains.',
    linings: ['unlined', 'standard', 'thermal', 'blackout'],
  },
  {
    id: 'botanical-cotton',
    name: 'Botanical Print Cotton',
    category: 'cotton',
    pattern: 'botanical',
    colours: ['ivory', 'sage', 'oatmeal'],
    light: 'filtering',
    privacy: 'medium',
    weight: 'medium',
    description: 'An original leaf motif printed on a soft cotton ground. The pattern repeat is shown here as an illustration only.',
    care: 'Professional dry clean recommended.',
    linings: ['unlined', 'standard', 'thermal', 'blackout'],
  },
  {
    id: 'dupion-silk',
    name: 'Dupion Silk',
    category: 'silk',
    pattern: 'plain',
    colours: ['ivory', 'oatmeal', 'terracotta', 'midnight', 'ochre'],
    light: 'filtering',
    privacy: 'medium',
    weight: 'medium',
    description: 'A lustrous silk with a characteristic slub. In this catalogue, silk is always lined to help protect it from direct sunlight.',
    care: 'Professional dry clean only. Keep out of prolonged direct sun where possible.',
    linings: ['standard', 'thermal', 'blackout'],
  },
  {
    id: 'dense-weave-blackout',
    name: 'Dense Weave Blackout',
    category: 'blackout',
    pattern: 'plain',
    colours: ['charcoal', 'oatmeal', 'ivory', 'midnight', 'dove'],
    light: 'blackout',
    privacy: 'high',
    weight: 'heavy',
    description:
      'A tightly woven, coated fabric designed to block most light. Actual light-blocking depends on construction, fitting and gaps at the edges.',
    care: 'Check the care label of the specific fabric before cleaning.',
    linings: ['unlined', 'thermal'],
  },
];

export const mounts: Mount[] = [
  {
    id: 'wall-pole',
    name: 'Wall-mounted pole',
    summary: 'A decorative pole on wall brackets',
    description: 'A visible pole with finials, fixed above the window on wall brackets. Suits every pole-friendly heading.',
    kind: 'pole',
    layers: 1,
    hanging: ['rings', 'eyelets', 'tabs', 'pocket'],
    finishes: ['matt-black', 'antique-brass', 'brushed-steel', 'natural-oak'],
    brackets: ['wall', 'extended-wall'],
    operations: ['manual'],
  },
  {
    id: 'wall-track',
    name: 'Wall-mounted track',
    summary: 'A slim track on wall brackets',
    description: 'A low-profile track fixed to the wall above the window, largely hidden behind the heading when closed.',
    kind: 'track',
    layers: 1,
    hanging: ['hooks', 'gliders'],
    finishes: ['white', 'matt-black', 'brushed-steel'],
    brackets: ['wall', 'extended-wall'],
    operations: ['manual', 'motorised'],
  },
  {
    id: 'ceiling-track',
    name: 'Ceiling track',
    summary: 'Fixed to the ceiling, almost invisible',
    description: 'A track fixed directly to the ceiling or recessed into it, so the curtain appears to fall from above. Emphasises height.',
    kind: 'track',
    layers: 1,
    hanging: ['hooks', 'gliders'],
    finishes: ['white', 'matt-black', 'brushed-steel'],
    brackets: ['ceiling'],
    operations: ['manual', 'motorised'],
  },
  {
    id: 'double-track',
    name: 'Double track',
    summary: 'Two runs for a sheer and a curtain',
    description:
      'Two parallel tracks: a sheer layer nearest the glass and a heavier curtain in front. Each layer is configured and validated separately.',
    kind: 'track',
    layers: 2,
    hanging: ['hooks', 'gliders'],
    finishes: ['white', 'matt-black', 'brushed-steel'],
    brackets: ['wall', 'ceiling'],
    operations: ['manual', 'motorised'],
  },
];

export const hangingOptions: Option<HangingId>[] = [
  { id: 'rings', name: 'Rings', description: 'Curtain hooks clip into rings that slide along the pole.' },
  { id: 'hooks', name: 'Hooks', description: 'Hooks sit directly in the track runners.' },
  { id: 'gliders', name: 'Gliders', description: 'Low-friction carriers inside the track for a smooth draw.' },
  { id: 'eyelets', name: 'Eyelets', description: 'Rings built into the heading slide directly on the pole.' },
  { id: 'tabs', name: 'Tabs', description: 'Fabric loops hang directly on the pole.' },
  { id: 'pocket', name: 'Pocket', description: 'The pole threads through a sewn sleeve.' },
];

export const trackProfiles: Option<TrackProfile>[] = [
  { id: 'standard', name: 'Standard track', description: 'Suits pinch and pencil pleat headings.' },
  { id: 'wave', name: 'Wave track', description: 'Spaced carriers for a wave heading.' },
];

export const linings: Option<LiningId>[] = [
  { id: 'unlined', name: 'Unlined', description: 'Lightest and most translucent; the fabric alone filters the light.' },
  { id: 'standard', name: 'Standard lining', description: 'A cotton-type lining that adds body and protects the face fabric.' },
  { id: 'thermal', name: 'Thermal lining', description: 'A thicker lining intended to help reduce draughts and heat loss.' },
  { id: 'blackout', name: 'Blackout lining', description: 'A coated lining designed to block most light. Some light may still pass at edges.' },
];

export const finishes: (Option<FinishId> & { hex: string })[] = [
  { id: 'matt-black', name: 'Matt black', description: 'Graphic and contemporary.', hex: '#2a2a28' },
  { id: 'antique-brass', name: 'Antique brass', description: 'Warm and softly aged.', hex: '#9a7b4b' },
  { id: 'brushed-steel', name: 'Brushed steel', description: 'Cool, quiet and modern.', hex: '#9c9d9b' },
  { id: 'natural-oak', name: 'Natural oak', description: 'Pale timber for a natural scheme.', hex: '#b98f5f' },
  { id: 'white', name: 'White', description: 'Disappears against a white ceiling.', hex: '#f4f3ef' },
];

export const brackets: Option<BracketId>[] = [
  { id: 'wall', name: 'Wall brackets', description: 'Standard projection from the wall.' },
  { id: 'extended-wall', name: 'Extended wall brackets', description: 'Extra projection to clear sills, radiators or deep frames.' },
  { id: 'ceiling', name: 'Ceiling fixings', description: 'Fixed directly to the ceiling.' },
];

export const finials: Option<FinialId>[] = [
  { id: 'disc', name: 'Disc', description: 'A flat, minimal end.' },
  { id: 'ball', name: 'Ball', description: 'A classic rounded end.' },
  { id: 'end-cap', name: 'End cap', description: 'A flush cap for tight spaces.' },
  { id: 'none', name: 'No finials', description: 'Only applicable to tracks.' },
];

export const operations: Option<OperationId>[] = [
  { id: 'manual', name: 'Manual', description: 'Drawn by hand or with a discreet wand.' },
  { id: 'motorised', name: 'Motorised', description: 'Track motor with remote or app control. Specification confirmed at consultation.' },
];

export const panelOptions: Option<PanelsId>[] = [
  { id: 'pair', name: 'Pair', description: 'Two panels meeting in the middle.' },
  { id: 'single', name: 'Single panel', description: 'One panel drawing to one side.' },
];

export const lengthOptions: Option<LengthId>[] = [
  { id: 'sill', name: 'To the sill', description: 'Finishes just above the window sill.' },
  { id: 'below-sill', name: 'Below the sill', description: 'Extends past the sill, often to clear a radiator.' },
  { id: 'floor', name: 'To the floor', description: 'Finishes just above the floor.' },
  { id: 'puddle', name: 'Puddled', description: 'Extra length that pools softly on the floor.' },
];

export const fullnessOptions: Option<FullnessId>[] = [
  { id: 'relaxed', name: 'Relaxed', description: 'Flatter folds and a lighter look.' },
  { id: 'standard', name: 'Standard', description: 'Balanced fullness for most rooms.' },
  { id: 'generous', name: 'Generous', description: 'Deeper, more luxurious folds.' },
];

export const tiebackOptions: Option<TiebackId>[] = [
  { id: 'none', name: 'None', description: 'Curtains hang freely when open.' },
  { id: 'fabric', name: 'Fabric tiebacks', description: 'Made in the same fabric.' },
  { id: 'rope', name: 'Rope tiebacks', description: 'A soft twisted cord.' },
  { id: 'holdback', name: 'Metal holdbacks', description: 'Wall-fixed arms in your hardware finish.' },
];

export const accessoryOptions: Option<AccessoryId>[] = [
  { id: 'weighted-hem', name: 'Weighted hem', description: 'Helps the curtain hang straight.' },
  { id: 'contrast-edge', name: 'Contrast leading edge', description: 'A band of contrasting fabric on the inner edge.' },
  { id: 'border-trim', name: 'Border trim', description: 'A decorative trim along the hem and leading edge.' },
  { id: 'overlap-arms', name: 'Overlap arms', description: 'Track arms that let a pair overlap at the centre.' },
];

export const categoryInfo: Record<FabricCategory, { name: string; character: string }> = {
  linen: { name: 'Linen', character: 'Natural, textured, relaxed' },
  velvet: { name: 'Velvet', character: 'Rich, plush and dramatic' },
  voile: { name: 'Voile', character: 'Translucent, soft daylight' },
  cotton: { name: 'Cotton', character: 'Versatile woven texture' },
  silk: { name: 'Silk', character: 'Refined, lustrous' },
  blackout: { name: 'Blackout', character: 'Light-blocking; depends on construction' },
};

export const lightInfo: Record<LightLevel, { name: string; description: string; opacity: number }> = {
  sheer: { name: 'Sheer', description: 'Diffuses daylight; you may see shapes through it.', opacity: 0.5 },
  filtering: { name: 'Light filtering', description: 'Softens light while keeping the room bright.', opacity: 0.86 },
  dimming: { name: 'Room dimming', description: 'Noticeably reduces light, especially when lined.', opacity: 0.96 },
  blackout: { name: 'Blackout', description: 'Designed to block most light; edges may still let some through.', opacity: 1 },
};

export const privacyInfo: Record<PrivacyLevel, string> = {
  low: 'Low privacy',
  medium: 'Moderate privacy',
  high: 'High privacy',
};

export const patternInfo: Record<PatternId, string> = {
  plain: 'Plain',
  stripe: 'Stripe',
  herringbone: 'Herringbone weave',
  botanical: 'Botanical print',
};

function byId<T extends { id: string }>(list: readonly T[], id: string): T {
  const found = list.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown catalogue id: ${id}`);
  return found;
}

export const getColour = (id: ColourId) => byId(colours, id);
export const getHeading = (id: HeadingId) => byId(headings, id);
export const getFabric = (id: string) => byId(fabrics, id);
export const findFabric = (id: string) => fabrics.find((f) => f.id === id);
export const getMount = (id: MountId) => byId(mounts, id);
export const optionName = <T extends string>(list: readonly Option<T>[], id: T) => byId(list, id).name;

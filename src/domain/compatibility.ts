import { getColour, getFabric, getHeading, getMount, hangingOptions, finishes, brackets, linings, optionName } from '../catalogue/catalogue';
import type { HangingId, MountId } from '../catalogue/types';
import { applyPatch, type DesignConfig, type DesignPatch, type LayerConfig, type LayerKey } from './config';

/*
 * Sample compatibility rules. They describe this demo catalogue only and are not universal
 * manufacturer claims; replace them with verified rules from real hardware suppliers.
 */

export type Severity = 'error' | 'warning';

export interface Fix {
  label: string;
  patch: DesignPatch;
}

export interface Issue {
  id: string;
  severity: Severity;
  /** Selections that this issue is about. Option controls for these fields show the reason. */
  fields: string[];
  message: string;
  /** Brief reason shown beside an option card. Falls back to the message. */
  short?: string;
  fixes: Fix[];
}

export const layerLabel = (config: DesignConfig, layer: LayerKey) =>
  config.mount === 'double-track' ? (layer === 'main' ? 'Front curtain' : 'Window-side sheer') : 'Curtain';

/** Layers that are part of the design for the chosen mount. */
export function activeLayers(config: DesignConfig): LayerKey[] {
  return config.mount === 'double-track' ? ['main', 'sheer'] : ['main'];
}

const MOUNT_LABEL: Record<MountId, string> = {
  'wall-pole': 'a wall-mounted pole',
  'wall-track': 'a wall-mounted track',
  'ceiling-track': 'a ceiling track',
  'double-track': 'a double track',
};

/** Hanging methods that suit both the layer's heading and the mount. */
export function validHanging(heading: LayerConfig['heading'], mount: MountId): HangingId[] {
  const h = getHeading(heading).hanging;
  return getMount(mount).hanging.filter((x) => h.includes(x));
}

function layerPatch(layer: LayerKey, patch: Partial<LayerConfig>): DesignPatch {
  return layer === 'main' ? { main: patch } : { sheer: patch };
}

function checkLayer(config: DesignConfig, layer: LayerKey): Issue[] {
  const issues: Issue[] = [];
  const l = config[layer];
  const who = layerLabel(config, layer);
  const heading = getHeading(l.heading);
  const fabric = getFabric(l.fabricId);
  const mount = getMount(config.mount);
  const p = (k: keyof LayerConfig) => `${layer}.${k}`;

  // Heading must suit the mount.
  if (!heading.mounts.includes(config.mount)) {
    const fixes: Fix[] = [];
    if (layer === 'main' && config.mount !== 'double-track') {
      const altMount = heading.mounts[0]!;
      fixes.push({ label: `Switch to ${getMount(altMount).name.toLowerCase()}`, patch: { mount: altMount } });
    }
    const altHeadings = (['wave', 'pinch-pleat', 'pencil-pleat', 'eyelet'] as const).filter((h) => getHeading(h).mounts.includes(config.mount));
    for (const h of altHeadings.slice(0, 2)) fixes.push({ label: `Use a ${getHeading(h).name.toLowerCase()} heading`, patch: layerPatch(layer, { heading: h }) });
    issues.push({
      id: `${layer}-heading-mount`,
      severity: 'error',
      fields: [p('heading'), 'mount'],
      message: `${who}: ${heading.name} headings can’t hang from ${MOUNT_LABEL[config.mount]}. ${heading.mounting}`,
      short: `${heading.name} needs ${heading.mounts.includes('wall-pole') && heading.mounts.length === 1 ? 'a curtain pole' : heading.id === 'wave' ? 'a wave-compatible track' : 'a pole or a single track'}; it can’t hang from ${MOUNT_LABEL[config.mount]}.`,
      fixes,
    });
  } else {
    // Hanging method (only checked once the heading/mount pairing is valid).
    const valid = validHanging(l.heading, config.mount);
    if (!valid.includes(l.hanging)) {
      issues.push({
        id: `${layer}-hanging`,
        severity: 'error',
        fields: [p('hanging')],
        message: `${who}: ${optionName(hangingOptions, l.hanging)} don’t suit a ${heading.name.toLowerCase()} heading on ${MOUNT_LABEL[config.mount]}.`,
        fixes: valid.map((v) => ({ label: `Use ${optionName(hangingOptions, v).toLowerCase()}`, patch: layerPatch(layer, { hanging: v }) })),
      });
    }
    // Track profile.
    if (mount.kind === 'track') {
      const needed = l.heading === 'wave' ? 'wave' : 'standard';
      if (l.trackProfile !== needed) {
        issues.push({
          id: `${layer}-profile`,
          severity: 'error',
          fields: [p('trackProfile')],
          message:
            needed === 'wave'
              ? `${who}: a wave heading needs a wave-compatible track.`
              : `${who}: a wave track is reserved for wave headings in this catalogue; ${heading.name.toLowerCase()} hangs from a standard track.`,
          fixes: [{ label: needed === 'wave' ? 'Use a wave track' : 'Use a standard track', patch: layerPatch(layer, { trackProfile: needed }) }],
        });
      }
    }
  }

  // Colour must be offered in the fabric.
  if (!fabric.colours.includes(l.colourId)) {
    issues.push({
      id: `${layer}-colour`,
      severity: 'error',
      fields: [p('colourId')],
      message: `${who}: ${getColour(l.colourId).name} isn’t available in ${fabric.name}.`,
      fixes: fabric.colours.slice(0, 3).map((c) => ({ label: `Choose ${getColour(c).name}`, patch: layerPatch(layer, { colourId: c }) })),
    });
  }

  // Lining must suit the fabric.
  if (!fabric.linings.includes(l.lining)) {
    const reason =
      fabric.category === 'voile'
        ? 'Sheer voiles are left unlined so they keep their translucency.'
        : fabric.category === 'silk'
          ? 'Silk is always lined in this catalogue to help protect it from sunlight.'
          : fabric.category === 'blackout'
            ? 'This fabric already blocks most light, so a blackout lining isn’t offered.'
            : fabric.category === 'velvet'
              ? 'Velvet is always lined in this catalogue to support its weight.'
              : 'This lining isn’t offered for the fabric.';
    issues.push({
      id: `${layer}-lining`,
      severity: 'error',
      fields: [p('lining')],
      message: `${who}: ${optionName(linings, l.lining)} with ${fabric.name}. ${reason}`,
      short: reason,
      fixes: fabric.linings.slice(0, 2).map((x) => ({ label: `Use ${optionName(linings, x).toLowerCase()}`, patch: layerPatch(layer, { lining: x }) })),
    });
  }

  // Heavy linings and fabric-only headings.
  if ((l.heading === 'rod-pocket' || l.heading === 'tab-top') && (l.lining === 'thermal' || l.lining === 'blackout')) {
    issues.push({
      id: `${layer}-heading-lining`,
      severity: 'error',
      fields: [p('lining'), p('heading')],
      message: `${who}: ${heading.name} headings are not offered with ${optionName(linings, l.lining).toLowerCase()} here; the extra bulk stops the heading sliding freely.`,
      fixes: [
        ...(fabric.linings.includes('standard') ? [{ label: 'Use standard lining', patch: layerPatch(layer, { lining: 'standard' }) }] : []),
        { label: 'Use a pinch pleat heading', patch: layerPatch(layer, { heading: 'pinch-pleat' }) },
      ],
    });
  }

  if (fabric.weight === 'heavy' && (l.heading === 'tab-top' || l.heading === 'rod-pocket')) {
    issues.push({
      id: `${layer}-heavy-static`,
      severity: 'warning',
      fields: [],
      message: `${who}: heavy fabrics in a ${heading.name.toLowerCase()} heading can be stiff to draw. Fine for curtains that mostly stay put.`,
      fixes: [],
    });
  }

  // The window-side layer on a double track is a sheer.
  if (layer === 'sheer' && fabric.light !== 'sheer') {
    issues.push({
      id: 'sheer-fabric',
      severity: 'error',
      fields: ['sheer.fabricId'],
      message: `Window-side sheer: ${fabric.name} isn’t a sheer fabric. The rear run of a double track is intended for a voile.`,
      short: 'The window-side layer must be a sheer voile.',
      fixes: [{ label: 'Use Airy Voile', patch: { sheer: { fabricId: 'airy-voile', colourId: 'ivory', lining: 'unlined' } } }],
    });
  }

  return issues;
}

/** Check the whole design. Returns every error and warning; nothing is changed. */
export function checkCompatibility(config: DesignConfig): Issue[] {
  const issues: Issue[] = [];
  for (const layer of activeLayers(config)) issues.push(...checkLayer(config, layer));
  const mount = getMount(config.mount);

  if (!mount.finishes.includes(config.finish)) {
    issues.push({
      id: 'finish',
      severity: 'error',
      fields: ['finish'],
      message: `${optionName(finishes, config.finish)} isn’t offered for ${MOUNT_LABEL[config.mount]}.`,
      fixes: mount.finishes.slice(0, 3).map((f) => ({ label: `Use ${optionName(finishes, f).toLowerCase()}`, patch: { finish: f } })),
    });
  }
  if (!mount.brackets.includes(config.bracket)) {
    issues.push({
      id: 'bracket',
      severity: 'error',
      fields: ['bracket'],
      message: `${optionName(brackets, config.bracket)} don’t suit ${MOUNT_LABEL[config.mount]}.`,
      fixes: mount.brackets.map((b) => ({ label: `Use ${optionName(brackets, b).toLowerCase()}`, patch: { bracket: b } })),
    });
  }
  if (mount.kind === 'pole' && config.finial === 'none') {
    issues.push({
      id: 'finial',
      severity: 'error',
      fields: ['finial'],
      message: 'A pole needs finials or end caps to keep rings in place.',
      fixes: [
        { label: 'Use disc finials', patch: { finial: 'disc' } },
        { label: 'Use end caps', patch: { finial: 'end-cap' } },
      ],
    });
  }
  if (config.operation === 'motorised' && !mount.operations.includes('motorised')) {
    issues.push({
      id: 'operation',
      severity: 'error',
      fields: ['operation', 'mount'],
      message: 'Motorisation is only offered on tracks in this catalogue, not on decorative poles.',
      fixes: [
        { label: 'Keep it manual', patch: { operation: 'manual' } },
        ...(config.main.heading === 'wave' || config.main.heading === 'pinch-pleat' || config.main.heading === 'pencil-pleat'
          ? [{ label: 'Switch to a ceiling track', patch: { mount: 'ceiling-track' as const, bracket: 'ceiling' as const } }]
          : []),
      ],
    });
  }
  if (config.accessories.includes('overlap-arms') && (mount.kind !== 'track' || config.panels !== 'pair')) {
    issues.push({
      id: 'overlap-arms',
      severity: 'error',
      fields: ['accessories', 'panels'],
      message: 'Overlap arms are a track accessory for a pair of curtains.',
      fixes: [{ label: 'Remove overlap arms', patch: { accessories: config.accessories.filter((a) => a !== 'overlap-arms') } }],
    });
  }
  if (config.tieback !== 'none' && config.operation === 'motorised') {
    issues.push({
      id: 'tieback-motor',
      severity: 'warning',
      fields: [],
      message: 'Tiebacks need to be released by hand before a motorised track can close the curtains.',
      fixes: [],
    });
  }
  return issues;
}

export const errorsOf = (issues: Issue[]) => issues.filter((i) => i.severity === 'error');
export const isValidDesign = (config: DesignConfig) => errorsOf(checkCompatibility(config)).length === 0;

/**
 * When the heading or mount changes, update the low-level hanging method and track profile so they
 * follow suit. These are derived from the heading/mount pair, and every change is reported back.
 */
export function reconcileDerived(config: DesignConfig): { config: DesignConfig; notes: string[] } {
  const notes: string[] = [];
  let next = config;
  // Hardware details that belong to the mount follow it when it changes.
  const mount = getMount(next.mount);
  const hw: DesignPatch = {};
  if (!mount.finishes.includes(next.finish)) hw.finish = mount.finishes[0]!;
  if (!mount.brackets.includes(next.bracket)) hw.bracket = mount.brackets[0]!;
  if (mount.kind === 'pole' && next.finial === 'none') hw.finial = 'disc';
  if (Object.keys(hw).length) {
    next = applyPatch(next, hw);
    notes.push(`Hardware updated to suit ${MOUNT_LABEL[next.mount]}: ${[
      hw.finish && optionName(finishes, hw.finish).toLowerCase() + ' finish',
      hw.bracket && optionName(brackets, hw.bracket).toLowerCase(),
      hw.finial && 'disc finials',
    ].filter(Boolean).join(', ')}.`);
  }
  for (const layer of activeLayers(config)) {
    const l = next[layer];
    const valid = validHanging(l.heading, next.mount);
    const patch: Partial<LayerConfig> = {};
    if (valid.length > 0 && !valid.includes(l.hanging)) {
      patch.hanging = valid[0]!;
      notes.push(`${layerLabel(next, layer)}: hanging updated to ${optionName(hangingOptions, valid[0]!).toLowerCase()} to suit the heading.`);
    }
    if (getMount(next.mount).kind === 'track') {
      const needed = l.heading === 'wave' ? 'wave' : 'standard';
      if (l.trackProfile !== needed && getHeading(l.heading).mounts.includes(next.mount)) {
        patch.trackProfile = needed;
        notes.push(`${layerLabel(next, layer)}: ${needed === 'wave' ? 'wave' : 'standard'} track profile selected to suit the heading.`);
      }
    }
    if (Object.keys(patch).length) next = applyPatch(next, layerPatch(layer, patch));
  }
  return { config: next, notes };
}

export interface OptionStatus {
  available: boolean;
  reason?: string;
}

/**
 * Would choosing this option introduce an error about `field`? Options stay selectable so customers can
 * explore; the reason is shown beside them and the final design cannot be submitted until resolved.
 */
export function optionStatus(config: DesignConfig, field: string, patch: DesignPatch): OptionStatus {
  const candidate = reconcileDerived(applyPatch(config, patch)).config;
  const problem = errorsOf(checkCompatibility(candidate)).find((i) => i.fields.includes(field));
  return problem ? { available: false, reason: problem.short ?? problem.message.replace(/^[^:]+: /, '') } : { available: true };
}

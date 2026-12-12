import { colours, fabrics, findFabric, getFabric, headings, mounts } from '../catalogue/catalogue';
import type {
  AccessoryId, BracketId, ColourId, FinialId, FinishId, FullnessId, HangingId, HeadingId, LengthId, LiningId,
  MountId, OperationId, PanelsId, TiebackId, TrackProfile,
} from '../catalogue/types';

/** One curtain layer. Single mounts use `main`; double tracks use `main` (room side) and `sheer` (window side). */
export interface LayerConfig {
  heading: HeadingId;
  fabricId: string;
  colourId: ColourId;
  lining: LiningId;
  hanging: HangingId;
  trackProfile: TrackProfile;
}

export interface DesignConfig {
  version: 1;
  mount: MountId;
  main: LayerConfig;
  sheer: LayerConfig;
  panels: PanelsId;
  length: LengthId;
  fullness: FullnessId;
  finish: FinishId;
  bracket: BracketId;
  finial: FinialId;
  operation: OperationId;
  tieback: TiebackId;
  accessories: AccessoryId[];
  /** Concept-preview opening, 0 (closed) to 100 (open). Purely visual. */
  opening: number;
  presetId: string | null;
}

export type LayerKey = 'main' | 'sheer';

export type DesignPatch = Partial<Omit<DesignConfig, 'main' | 'sheer' | 'version'>> & {
  main?: Partial<LayerConfig>;
  sheer?: Partial<LayerConfig>;
};

export const defaultConfig: DesignConfig = {
  version: 1,
  mount: 'ceiling-track',
  main: { heading: 'wave', fabricId: 'atelier-linen', colourId: 'oatmeal', lining: 'standard', hanging: 'gliders', trackProfile: 'wave' },
  sheer: { heading: 'wave', fabricId: 'airy-voile', colourId: 'ivory', lining: 'unlined', hanging: 'gliders', trackProfile: 'wave' },
  panels: 'pair',
  length: 'floor',
  fullness: 'standard',
  finish: 'white',
  bracket: 'ceiling',
  finial: 'none',
  operation: 'manual',
  tieback: 'none',
  accessories: [],
  opening: 45,
  presetId: null,
};

export function cloneConfig(config: DesignConfig): DesignConfig {
  return { ...config, main: { ...config.main }, sheer: { ...config.sheer }, accessories: [...config.accessories] };
}

/** Merge a patch without discarding any existing selection that the patch does not mention. */
export function applyPatch(config: DesignConfig, patch: DesignPatch): DesignConfig {
  const { main, sheer, ...rest } = patch;
  return {
    ...config,
    ...rest,
    main: { ...config.main, ...main },
    sheer: { ...config.sheer, ...sheer },
    accessories: rest.accessories ? [...rest.accessories] : [...config.accessories],
  };
}

/** Start a design from a collection preset: defaults first, then the preset. */
export function applyPreset(presetId: string, preset: DesignPatch): DesignConfig {
  return { ...applyPatch(defaultConfig, preset), presetId };
}

/**
 * Seed the main layer from a fabric in the library. The rest of the design is kept as it is; any
 * combinations that become incompatible are reported by the compatibility rules, not silently changed.
 */
export function seedFromFabric(config: DesignConfig, fabricId: string, colourId?: ColourId): DesignConfig {
  const fabric = getFabric(fabricId);
  const colour = colourId && fabric.colours.includes(colourId) ? colourId : fabric.colours[0]!;
  const lining = fabric.linings.includes(config.main.lining) ? config.main.lining : fabric.linings[0]!;
  return applyPatch(config, { main: { fabricId, colourId: colour, lining }, presetId: null });
}

/* ---------- Parsing persisted state ---------- */

const isOneOf = <T extends string>(value: unknown, allowed: readonly T[]): value is T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value);

const ids = {
  mounts: mounts.map((m) => m.id),
  headings: headings.map((h) => h.id),
  colours: colours.map((c) => c.id),
  linings: ['unlined', 'standard', 'thermal', 'blackout'] as LiningId[],
  hanging: ['rings', 'hooks', 'gliders', 'eyelets', 'tabs', 'pocket'] as HangingId[],
  profiles: ['standard', 'wave'] as TrackProfile[],
  panels: ['pair', 'single'] as PanelsId[],
  lengths: ['sill', 'below-sill', 'floor', 'puddle'] as LengthId[],
  fullness: ['relaxed', 'standard', 'generous'] as FullnessId[],
  finishes: ['matt-black', 'antique-brass', 'brushed-steel', 'natural-oak', 'white'] as FinishId[],
  brackets: ['wall', 'extended-wall', 'ceiling'] as BracketId[],
  finials: ['none', 'disc', 'ball', 'end-cap'] as FinialId[],
  operations: ['manual', 'motorised'] as OperationId[],
  tiebacks: ['none', 'fabric', 'rope', 'holdback'] as TiebackId[],
  accessories: ['weighted-hem', 'contrast-edge', 'border-trim', 'overlap-arms'] as AccessoryId[],
};

function parseLayer(raw: unknown, fallback: LayerConfig): LayerConfig {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    heading: isOneOf(r.heading, ids.headings) ? r.heading : fallback.heading,
    fabricId: typeof r.fabricId === 'string' && findFabric(r.fabricId) ? r.fabricId : fallback.fabricId,
    colourId: isOneOf(r.colourId, ids.colours) ? r.colourId : fallback.colourId,
    lining: isOneOf(r.lining, ids.linings) ? r.lining : fallback.lining,
    hanging: isOneOf(r.hanging, ids.hanging) ? r.hanging : fallback.hanging,
    trackProfile: isOneOf(r.trackProfile, ids.profiles) ? r.trackProfile : fallback.trackProfile,
  };
}

/** Defensive parse of a stored configuration. Unknown or malformed values fall back to defaults. */
export function parseConfig(raw: unknown): DesignConfig {
  if (!raw || typeof raw !== 'object') return cloneConfig(defaultConfig);
  const r = raw as Record<string, unknown>;
  const d = defaultConfig;
  const opening = typeof r.opening === 'number' && Number.isFinite(r.opening) ? Math.min(100, Math.max(0, Math.round(r.opening))) : d.opening;
  return {
    version: 1,
    mount: isOneOf(r.mount, ids.mounts) ? r.mount : d.mount,
    main: parseLayer(r.main, d.main),
    sheer: parseLayer(r.sheer, d.sheer),
    panels: isOneOf(r.panels, ids.panels) ? r.panels : d.panels,
    length: isOneOf(r.length, ids.lengths) ? r.length : d.length,
    fullness: isOneOf(r.fullness, ids.fullness) ? r.fullness : d.fullness,
    finish: isOneOf(r.finish, ids.finishes) ? r.finish : d.finish,
    bracket: isOneOf(r.bracket, ids.brackets) ? r.bracket : d.bracket,
    finial: isOneOf(r.finial, ids.finials) ? r.finial : d.finial,
    operation: isOneOf(r.operation, ids.operations) ? r.operation : d.operation,
    tieback: isOneOf(r.tieback, ids.tiebacks) ? r.tieback : d.tieback,
    accessories: Array.isArray(r.accessories) ? [...new Set(r.accessories.filter((a) => isOneOf(a, ids.accessories)))] : [],
    opening,
    presetId: typeof r.presetId === 'string' ? r.presetId : null,
  };
}

export const allFabricIds = fabrics.map((f) => f.id);

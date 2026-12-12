/** Catalogue types. All catalogue data is sample data for the MVP. */

export type HeadingId = 'wave' | 'pinch-pleat' | 'eyelet' | 'pencil-pleat' | 'tab-top' | 'rod-pocket';
export type FabricCategory = 'linen' | 'velvet' | 'voile' | 'cotton' | 'silk' | 'blackout';
export type ColourId =
  | 'oatmeal' | 'ivory' | 'sage' | 'terracotta' | 'charcoal' | 'midnight'
  | 'chalk' | 'moss' | 'ochre' | 'dove';
export type PatternId = 'plain' | 'stripe' | 'herringbone' | 'botanical';
export type LightLevel = 'sheer' | 'filtering' | 'dimming' | 'blackout';
export type PrivacyLevel = 'low' | 'medium' | 'high';
export type MountId = 'wall-pole' | 'wall-track' | 'ceiling-track' | 'double-track';
export type HangingId = 'rings' | 'hooks' | 'gliders' | 'eyelets' | 'tabs' | 'pocket';
export type TrackProfile = 'standard' | 'wave';
export type LiningId = 'unlined' | 'standard' | 'thermal' | 'blackout';
export type FinishId = 'matt-black' | 'antique-brass' | 'brushed-steel' | 'natural-oak' | 'white';
export type BracketId = 'wall' | 'extended-wall' | 'ceiling';
export type FinialId = 'none' | 'disc' | 'ball' | 'end-cap';
export type OperationId = 'manual' | 'motorised';
export type PanelsId = 'pair' | 'single';
export type LengthId = 'sill' | 'below-sill' | 'floor' | 'puddle';
export type FullnessId = 'relaxed' | 'standard' | 'generous';
export type TiebackId = 'none' | 'fabric' | 'rope' | 'holdback';
export type AccessoryId = 'weighted-hem' | 'contrast-edge' | 'border-trim' | 'overlap-arms';

export interface Colour {
  id: ColourId;
  name: string;
  hex: string;
  /** Slightly deeper tone used for fold shading in illustrations. */
  shade: string;
}

export interface Heading {
  id: HeadingId;
  name: string;
  summary: string;
  description: string;
  mounting: string;
  /** Mounts on which this heading can hang, per the sample rules. */
  mounts: MountId[];
  /** Hanging methods that suit the heading. */
  hanging: HangingId[];
  character: string;
}

export interface Fabric {
  id: string;
  name: string;
  category: FabricCategory;
  pattern: PatternId;
  colours: ColourId[];
  light: LightLevel;
  privacy: PrivacyLevel;
  weight: 'light' | 'medium' | 'heavy';
  description: string;
  care: string;
  linings: LiningId[];
}

export interface Mount {
  id: MountId;
  name: string;
  summary: string;
  description: string;
  kind: 'pole' | 'track';
  layers: 1 | 2;
  hanging: HangingId[];
  finishes: FinishId[];
  brackets: BracketId[];
  operations: OperationId[];
}

export interface Option<T extends string> {
  id: T;
  name: string;
  description: string;
}

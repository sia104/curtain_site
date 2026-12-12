import type { ColourId, FabricCategory, LightLevel } from './types';
import type { DesignPatch } from '../domain/config';

export type CollectionStyle = 'Minimal' | 'Classic' | 'Relaxed' | 'Dramatic' | 'Layered';

export interface Collection {
  id: string;
  name: string;
  style: CollectionStyle;
  material: FabricCategory;
  colour: ColourId;
  light: LightLevel;
  room: string;
  description: string;
  /** Configuration applied when a customer starts from this collection. */
  preset: DesignPatch;
}

/** Sample curated collections. Illustrations only; not photographs of installed work. */
export const collections: Collection[] = [
  {
    id: 'quiet-linen',
    name: 'Quiet Linen',
    style: 'Minimal',
    material: 'linen',
    colour: 'oatmeal',
    light: 'filtering',
    room: 'Living room',
    description: 'Floor-to-ceiling oatmeal linen on a concealed ceiling track. Soft daylight, nothing superfluous.',
    preset: {
      mount: 'ceiling-track', finish: 'white', bracket: 'ceiling', finial: 'none', length: 'floor', fullness: 'standard',
      main: { heading: 'wave', fabricId: 'atelier-linen', colourId: 'oatmeal', lining: 'standard', hanging: 'gliders', trackProfile: 'wave' },
    },
  },
  {
    id: 'evening-velvet',
    name: 'Evening Velvet',
    style: 'Dramatic',
    material: 'velvet',
    colour: 'midnight',
    light: 'dimming',
    room: 'Dining room',
    description: 'Midnight velvet in tailored pinch pleats on an antique brass pole. Deep folds that glow under lamplight.',
    preset: {
      mount: 'wall-pole', finish: 'antique-brass', bracket: 'wall', finial: 'ball', length: 'puddle', fullness: 'generous', tieback: 'holdback',
      main: { heading: 'pinch-pleat', fabricId: 'plush-velvet', colourId: 'midnight', lining: 'thermal', hanging: 'rings', trackProfile: 'standard' },
    },
  },
  {
    id: 'layered-light',
    name: 'Layered Light',
    style: 'Layered',
    material: 'voile',
    colour: 'ivory',
    light: 'sheer',
    room: 'Bedroom',
    description: 'An ivory voile behind a sage linen on a double track: daylight by day, privacy by night.',
    preset: {
      mount: 'double-track', finish: 'white', bracket: 'ceiling', finial: 'none', length: 'floor', fullness: 'standard',
      main: { heading: 'wave', fabricId: 'atelier-linen', colourId: 'sage', lining: 'blackout', hanging: 'gliders', trackProfile: 'wave' },
      sheer: { heading: 'wave', fabricId: 'airy-voile', colourId: 'ivory', lining: 'unlined', hanging: 'gliders', trackProfile: 'wave' },
    },
  },
  {
    id: 'garden-room',
    name: 'Garden Room',
    style: 'Relaxed',
    material: 'cotton',
    colour: 'sage',
    light: 'filtering',
    room: 'Kitchen',
    description: 'A botanical cotton in eyelet heading on an oak pole. Easy to draw, easy to live with.',
    preset: {
      mount: 'wall-pole', finish: 'natural-oak', bracket: 'extended-wall', finial: 'disc', length: 'below-sill', fullness: 'standard',
      main: { heading: 'eyelet', fabricId: 'botanical-cotton', colourId: 'sage', lining: 'standard', hanging: 'eyelets', trackProfile: 'standard' },
    },
  },
  {
    id: 'still-night',
    name: 'Still Night',
    style: 'Minimal',
    material: 'blackout',
    colour: 'charcoal',
    light: 'blackout',
    room: 'Bedroom',
    description: 'Charcoal dense-weave blackout on a motorised ceiling track. Designed for darker mornings.',
    preset: {
      mount: 'ceiling-track', finish: 'matt-black', bracket: 'ceiling', finial: 'none', length: 'floor', fullness: 'standard', operation: 'motorised',
      main: { heading: 'wave', fabricId: 'dense-weave-blackout', colourId: 'charcoal', lining: 'thermal', hanging: 'gliders', trackProfile: 'wave' },
    },
  },
  {
    id: 'terracotta-silk',
    name: 'Sunset Silk',
    style: 'Classic',
    material: 'silk',
    colour: 'terracotta',
    light: 'filtering',
    room: 'Drawing room',
    description: 'Terracotta dupion silk in pencil pleats, lined and held back with fabric ties.',
    preset: {
      mount: 'wall-pole', finish: 'antique-brass', bracket: 'wall', finial: 'ball', length: 'floor', fullness: 'generous', tieback: 'fabric',
      main: { heading: 'pencil-pleat', fabricId: 'dupion-silk', colourId: 'terracotta', lining: 'standard', hanging: 'rings', trackProfile: 'standard' },
    },
  },
  {
    id: 'cottage-ticking',
    name: 'Ticking Stripe',
    style: 'Relaxed',
    material: 'cotton',
    colour: 'midnight',
    light: 'filtering',
    room: 'Study',
    description: 'A midnight ticking stripe in tab tops on a matt black pole. Unfussy and characterful.',
    preset: {
      mount: 'wall-pole', finish: 'matt-black', bracket: 'wall', finial: 'end-cap', length: 'sill', fullness: 'relaxed',
      main: { heading: 'tab-top', fabricId: 'ticking-cotton', colourId: 'midnight', lining: 'standard', hanging: 'tabs', trackProfile: 'standard' },
    },
  },
  {
    id: 'soft-sheer',
    name: 'Soft Sheer',
    style: 'Minimal',
    material: 'voile',
    colour: 'chalk',
    light: 'sheer',
    room: 'Hallway',
    description: 'A single chalk voile panel on a slim rod in a rod-pocket heading. Privacy without losing light.',
    preset: {
      mount: 'wall-pole', finish: 'brushed-steel', bracket: 'wall', finial: 'end-cap', length: 'sill', fullness: 'generous', panels: 'single',
      main: { heading: 'rod-pocket', fabricId: 'airy-voile', colourId: 'chalk', lining: 'unlined', hanging: 'pocket', trackProfile: 'standard' },
    },
  },
];

export const getCollection = (id: string) => collections.find((c) => c.id === id);

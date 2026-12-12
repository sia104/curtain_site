import { collections, getCollection } from '../catalogue/collections';
import { applyPreset, defaultConfig, parseConfig, seedFromFabric } from './config';
import { clearConfig, loadConfig, saveConfig, STORAGE_KEY } from './storage';

function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
}

describe('presets, seeding and persistence', () => {
  it('applies a collection preset on top of the defaults', () => {
    const c = getCollection('evening-velvet')!;
    const config = applyPreset(c.id, c.preset);
    expect(config.presetId).toBe('evening-velvet');
    expect(config.mount).toBe('wall-pole');
    expect(config.main.fabricId).toBe('plush-velvet');
    expect(config.sheer).toEqual(defaultConfig.sheer);
  });

  it('every collection references real catalogue ids', () => {
    for (const c of collections) expect(parseConfig(applyPreset(c.id, c.preset))).toEqual(applyPreset(c.id, c.preset));
  });

  it('seeds a fabric while keeping the rest of the design', () => {
    const base = { ...defaultConfig, panels: 'single' as const };
    const seeded = seedFromFabric(base, 'airy-voile', 'chalk');
    expect(seeded.main).toMatchObject({ fabricId: 'airy-voile', colourId: 'chalk', lining: 'unlined' });
    expect(seeded.panels).toBe('single');
    expect(seedFromFabric(base, 'plush-velvet', 'ivory').main.colourId).toBe('sage');
  });

  it('round-trips through storage, resets, and survives bad data', () => {
    const s = memoryStorage();
    const c = applyPreset('still-night', getCollection('still-night')!.preset);
    saveConfig(c, s);
    expect(loadConfig(s)).toEqual(c);
    clearConfig(s);
    expect(loadConfig(s)).toEqual(defaultConfig);
    s.setItem(STORAGE_KEY, '{not json');
    expect(loadConfig(s)).toEqual(defaultConfig);
    s.setItem(STORAGE_KEY, JSON.stringify({ mount: 'rocket', opening: 400, main: { heading: 'eyelet', fabricId: 'nope' } }));
    const parsed = loadConfig(s);
    expect(parsed.mount).toBe(defaultConfig.mount);
    expect(parsed.opening).toBe(100);
    expect(parsed.main.heading).toBe('eyelet');
    expect(parsed.main.fabricId).toBe(defaultConfig.main.fabricId);
  });

  it('stores only the configuration', () => {
    const s = memoryStorage();
    saveConfig(defaultConfig, s);
    expect([...s.m.keys()]).toEqual([STORAGE_KEY]);
    expect(s.m.get(STORAGE_KEY)).not.toMatch(/email|name|photo/i);
  });
});

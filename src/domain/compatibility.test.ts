import { applyPatch, defaultConfig, type DesignConfig } from './config';
import { checkCompatibility, errorsOf, isValidDesign, optionStatus, reconcileDerived } from './compatibility';
import { collections } from '../catalogue/collections';
import { applyPreset } from './config';

const ids = (c: DesignConfig) => errorsOf(checkCompatibility(c)).map((i) => i.id);

describe('compatibility rules', () => {
  it('accepts the default design', () => {
    expect(isValidDesign(defaultConfig)).toBe(true);
  });

  it('accepts every collection preset', () => {
    for (const c of collections) expect(ids(applyPreset(c.id, c.preset)), c.id).toEqual([]);
  });

  it.each(['eyelet', 'tab-top', 'rod-pocket'] as const)('%s requires a pole', (heading) => {
    const c = applyPatch(defaultConfig, { main: { heading } });
    expect(ids(c)).toContain('main-heading-mount');
    const fixed = reconcileDerived(applyPatch(c, { mount: 'wall-pole', bracket: 'wall', finial: 'disc', finish: 'matt-black' })).config;
    expect(ids(fixed)).toEqual([]);
  });

  it('wave cannot hang on a pole and needs a wave track profile', () => {
    const onPole = applyPatch(defaultConfig, { mount: 'wall-pole', bracket: 'wall', finial: 'disc', finish: 'matt-black' });
    expect(ids(onPole)).toContain('main-heading-mount');
    const standardProfile = applyPatch(defaultConfig, { main: { trackProfile: 'standard' } });
    expect(ids(standardProfile)).toContain('main-profile');
  });

  it('keeps an incompatible selection and offers fixes instead of deleting it', () => {
    const c = applyPatch(defaultConfig, { main: { heading: 'eyelet' } });
    const issue = checkCompatibility(c).find((i) => i.id === 'main-heading-mount')!;
    expect(c.main.heading).toBe('eyelet');
    expect(issue.fixes.map((f) => f.label)).toContain('Switch to wall-mounted pole');
  });

  it('validates each layer of a double track separately', () => {
    const c = applyPatch(defaultConfig, { mount: 'double-track', bracket: 'ceiling', sheer: { fabricId: 'plush-velvet', colourId: 'sage', lining: 'standard' } });
    expect(ids(c)).toContain('sheer-fabric');
    const eyeletSheer = applyPatch(defaultConfig, { mount: 'double-track', bracket: 'ceiling', sheer: { heading: 'eyelet' } });
    expect(ids(eyeletSheer)).toContain('sheer-heading-mount');
    // The sheer layer is ignored on a single mount.
    expect(ids(applyPatch(defaultConfig, { sheer: { heading: 'eyelet' } }))).toEqual([]);
  });

  it('checks colour and lining against the fabric', () => {
    const c = applyPatch(defaultConfig, { main: { fabricId: 'airy-voile' } }); // oatmeal ok, standard lining not
    expect(ids(c)).toEqual(['main-lining']);
    const colour = applyPatch(defaultConfig, { main: { colourId: 'midnight' } });
    expect(ids(colour)).toEqual(['main-colour']);
    expect(ids(applyPatch(defaultConfig, { main: { fabricId: 'dupion-silk', colourId: 'ivory', lining: 'unlined' } }))).toEqual(['main-lining']);
  });

  it('only offers motorisation on tracks and finials on poles', () => {
    const pole = applyPatch(defaultConfig, { mount: 'wall-pole', bracket: 'wall', finish: 'matt-black', finial: 'none', operation: 'motorised', main: { heading: 'pinch-pleat', hanging: 'rings', trackProfile: 'standard' } });
    expect(ids(pole)).toEqual(expect.arrayContaining(['finial', 'operation']));
  });

  it('checks finish and bracket against the mount', () => {
    expect(ids(applyPatch(defaultConfig, { finish: 'natural-oak' }))).toEqual(['finish']);
    expect(ids(applyPatch(defaultConfig, { bracket: 'wall' }))).toEqual(['bracket']);
  });

  it('reports why an option is unavailable', () => {
    const s = optionStatus(defaultConfig, 'main.heading', { main: { heading: 'eyelet' } });
    expect(s.available).toBe(false);
    expect(s.reason).toMatch(/pole/);
    expect(optionStatus(defaultConfig, 'main.heading', { main: { heading: 'pinch-pleat' } }).available).toBe(true);
  });

  it('moves mount-specific hardware to valid choices when the mount changes, with a note', () => {
    const c = applyPatch(defaultConfig, { mount: 'wall-pole', main: { heading: 'eyelet' } });
    const { config, notes } = reconcileDerived(c);
    expect(config).toMatchObject({ finish: 'matt-black', bracket: 'wall', finial: 'disc', main: { hanging: 'eyelets' } });
    expect(notes.join(' ')).toMatch(/Hardware updated/);
    expect(isValidDesign(config)).toBe(true);
  });

  it('does not silently drop motorisation when moving to a pole', () => {
    const c = reconcileDerived(applyPatch(defaultConfig, { operation: 'motorised', mount: 'wall-pole', main: { heading: 'pinch-pleat' } })).config;
    expect(c.operation).toBe('motorised');
    expect(errorsOf(checkCompatibility(c)).map((i) => i.id)).toEqual(['operation']);
  });

  it('reconciles derived hanging and track profile with a note', () => {
    const c = applyPatch(defaultConfig, { main: { heading: 'pinch-pleat' } });
    const { config, notes } = reconcileDerived(c);
    expect(config.main.trackProfile).toBe('standard');
    expect(notes.length).toBeGreaterThan(0);
    expect(isValidDesign(config)).toBe(true);
  });
});

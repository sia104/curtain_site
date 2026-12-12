import { formatMm, fromMm, parseMeasurement, toMm } from './units';
import { emptyMeasurements, validateMeasurements } from './measurements';

describe('unit conversion', () => {
  it('converts to and from millimetres', () => {
    expect(toMm(145.5, 'cm')).toBe(1455);
    expect(toMm(1455, 'mm')).toBe(1455);
    expect(fromMm(1455, 'cm')).toBe(145.5);
    expect(fromMm(1455, 'mm')).toBe(1455);
    expect(formatMm(24000 / 10, 'cm')).toBe('240 cm');
  });

  it('parses positive numbers, including a comma decimal', () => {
    expect(parseMeasurement(' 145,5 ', 'cm')).toEqual({ ok: true, mm: 1455 });
    expect(parseMeasurement('', 'cm')).toEqual({ ok: false, error: 'empty' });
    expect(parseMeasurement('abc', 'cm')).toEqual({ ok: false, error: 'not-a-number' });
    expect(parseMeasurement('-10', 'cm')).toEqual({ ok: false, error: 'not-a-number' });
    expect(parseMeasurement('0', 'mm')).toEqual({ ok: false, error: 'not-positive' });
    expect(parseMeasurement('2500', 'cm')).toEqual({ ok: false, error: 'too-large' });
  });
});

describe('measurement validation', () => {
  it('requires width, height, drop and a reference unless help is requested', () => {
    const r = validateMeasurements(emptyMeasurements());
    expect(Object.keys(r.errors).sort()).toEqual(['drop', 'reference', 'windowHeight', 'windowWidth']);
    expect(r.valid).toBe(false);
    const help = validateMeasurements({ ...emptyMeasurements(), needsConsultation: true });
    expect(help.valid).toBe(true);
  });

  it('stores valid values in mm and flags malformed optional values', () => {
    const m = emptyMeasurements();
    const r = validateMeasurements({ ...m, reference: 'ceiling', values: { ...m.values, windowWidth: '120', windowHeight: '150', drop: '260', ceilingHeight: '250', trackLength: 'x' } });
    expect(r.mm).toMatchObject({ windowWidth: 1200, windowHeight: 1500, drop: 2600, ceilingHeight: 2500 });
    expect(r.errors.trackLength).toBeDefined();
    expect(r.warnings.some((w) => w.includes('longer than the ceiling'))).toBe(true);
  });
});

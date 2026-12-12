import { applyPatch, defaultConfig } from './config';
import { emptyContact } from './contact';
import { emptyMeasurements } from './measurements';
import { createMockSubmissionService, SubmissionValidationError, validateSubmission, type SubmissionPayload } from './submission';

const photo = new File(['x'], 'window.jpg', { type: 'image/jpeg' });
const m = emptyMeasurements();
const valid: SubmissionPayload = {
  config: defaultConfig,
  measurements: { ...m, reference: 'ceiling', values: { ...m.values, windowWidth: '120', windowHeight: '150', drop: '240' } },
  contact: { ...emptyContact(), name: 'Sam Example', email: 'sam@example.com', acknowledged: true },
  photos: [photo],
};

describe('simulated submission', () => {
  it('returns a demo receipt that is never marked as delivered, without network access', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const svc = createMockSubmissionService({ delayMs: 0, random: () => 0.5, now: () => new Date('2026-01-01T00:00:00Z') });
    const r = await svc.submit(valid);
    expect(r).toEqual({ reference: 'DEMO-7FFFF', delivered: false, receivedAt: '2026-01-01T00:00:00.000Z', photoCount: 1 });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('refuses an incompatible design', async () => {
    const svc = createMockSubmissionService({ delayMs: 0 });
    const bad = { ...valid, config: applyPatch(defaultConfig, { main: { heading: 'eyelet' } }) };
    await expect(svc.submit(bad)).rejects.toBeInstanceOf(SubmissionValidationError);
    expect(validateSubmission(bad).some((p) => p.section === 'design')).toBe(true);
  });

  it('requires contact details, acknowledgement and photos or a consultation', () => {
    const p = validateSubmission({ ...valid, photos: [], contact: emptyContact() });
    expect(p.map((x) => x.section)).toEqual(expect.arrayContaining(['photos', 'contact']));
    const help = validateSubmission({ ...valid, photos: [], measurements: { ...emptyMeasurements(), needsConsultation: true } });
    expect(help).toEqual([]);
  });

  it('validates email and phone formats', () => {
    const p = validateSubmission({ ...valid, contact: { ...valid.contact, email: 'nope', preferred: 'phone', phone: '' } });
    expect(p.filter((x) => x.section === 'contact')).toHaveLength(2);
  });
});

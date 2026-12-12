import { checkCompatibility, errorsOf } from './compatibility';
import type { DesignConfig } from './config';
import { validateContact, type ContactInput } from './contact';
import { validateMeasurements, type MeasurementInput } from './measurements';

export interface SubmissionPayload {
  config: DesignConfig;
  measurements: MeasurementInput;
  contact: ContactInput;
  photos: File[];
}

export interface SubmissionReceipt {
  reference: string;
  /** Always false in the demo. A real service would only return true once the team has received it. */
  delivered: false;
  receivedAt: string;
  photoCount: number;
}

export type SubmissionProblem = { section: 'design' | 'measurements' | 'photos' | 'contact'; message: string };

export class SubmissionValidationError extends Error {
  constructor(public problems: SubmissionProblem[]) {
    super('The design is not ready to submit.');
  }
}

/** Interface a real backend integration would implement later (upload, CRM, visualisation queue). */
export interface DesignSubmissionService {
  submit(payload: SubmissionPayload): Promise<SubmissionReceipt>;
}

/** Validate everything needed before a submission can be attempted. */
export function validateSubmission(p: SubmissionPayload): SubmissionProblem[] {
  const problems: SubmissionProblem[] = [];
  for (const issue of errorsOf(checkCompatibility(p.config))) problems.push({ section: 'design', message: issue.message });
  const m = validateMeasurements(p.measurements);
  for (const msg of Object.values(m.errors)) if (msg) problems.push({ section: 'measurements', message: msg });
  if (p.photos.length === 0 && !p.measurements.needsConsultation)
    problems.push({ section: 'photos', message: 'Add at least one photo of your window, or tick “I’d like help measuring” to arrange a consultation.' });
  for (const msg of Object.values(validateContact(p.contact))) if (msg) problems.push({ section: 'contact', message: msg });
  return problems;
}

/**
 * Demo implementation. It never makes a network request and never stores photos or contact details;
 * it validates, waits briefly so the interface can show progress, and returns a demo reference.
 */
export function createMockSubmissionService(options: { delayMs?: number; now?: () => Date; random?: () => number } = {}): DesignSubmissionService {
  const { delayMs = 900, now = () => new Date(), random = Math.random } = options;
  return {
    async submit(payload) {
      const problems = validateSubmission(payload);
      if (problems.length) throw new SubmissionValidationError(problems);
      if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
      const code = Math.floor(random() * 0xfffff).toString(16).toUpperCase().padStart(5, '0');
      return { reference: `DEMO-${code}`, delivered: false, receivedAt: now().toISOString(), photoCount: payload.photos.length };
    },
  };
}

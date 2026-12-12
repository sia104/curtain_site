import { MAX_MM, parseMeasurement, type Unit, formatMm } from './units';

export type MeasurementField = 'windowWidth' | 'windowHeight' | 'ceilingHeight' | 'drop' | 'trackLength';
export type MountingReference = 'window-frame' | 'ceiling' | 'existing-hardware' | 'not-sure';

export interface MeasurementInput {
  unit: Unit;
  /** Raw text as typed, per field, so the form can show exactly what the customer entered. */
  values: Record<MeasurementField, string>;
  reference: MountingReference | '';
  needsConsultation: boolean;
  notes: string;
}

export const measurementFields: { id: MeasurementField; label: string; hint: string; required: boolean }[] = [
  { id: 'windowWidth', label: 'Window width', hint: 'Outside edge to outside edge of the frame or recess.', required: true },
  { id: 'windowHeight', label: 'Window height', hint: 'Top of the frame to the sill.', required: true },
  { id: 'drop', label: 'Desired drop', hint: 'From where the curtain will hang to where you want it to finish.', required: true },
  { id: 'ceilingHeight', label: 'Ceiling height', hint: 'Floor to ceiling, near the window.', required: false },
  { id: 'trackLength', label: 'Existing track or pole length', hint: 'Only if you are keeping existing hardware.', required: false },
];

export const referenceOptions: { id: MountingReference; label: string }[] = [
  { id: 'window-frame', label: 'Above the window frame' },
  { id: 'ceiling', label: 'From the ceiling' },
  { id: 'existing-hardware', label: 'From existing track or pole' },
  { id: 'not-sure', label: 'Not sure yet' },
];

export const emptyMeasurements = (): MeasurementInput => ({
  unit: 'cm',
  values: { windowWidth: '', windowHeight: '', ceilingHeight: '', drop: '', trackLength: '' },
  reference: '',
  needsConsultation: false,
  notes: '',
});

export interface MeasurementResult {
  /** Parsed values in millimetres; only fields that were entered and valid. */
  mm: Partial<Record<MeasurementField, number>>;
  errors: Partial<Record<MeasurementField | 'reference', string>>;
  warnings: string[];
  valid: boolean;
}

const MESSAGE = {
  'not-a-number': 'Enter a number, for example 145 or 145.5.',
  'not-positive': 'Enter a value greater than zero.',
  'too-large': `That looks too large; the maximum is ${MAX_MM / 1000} m.`,
} as const;

/** Is the field required, given whether the customer has asked for a consultation instead? */
export function isRequired(field: MeasurementField, input: Pick<MeasurementInput, 'needsConsultation'>): boolean {
  if (input.needsConsultation) return false;
  return measurementFields.find((f) => f.id === field)!.required;
}

export function validateMeasurements(input: MeasurementInput): MeasurementResult {
  const mm: MeasurementResult['mm'] = {};
  const errors: MeasurementResult['errors'] = {};
  for (const field of measurementFields) {
    const parsed = parseMeasurement(input.values[field.id], input.unit);
    if (parsed.ok) mm[field.id] = parsed.mm;
    else if (parsed.error === 'empty') {
      if (isRequired(field.id, input)) errors[field.id] = `${field.label} is required, or tick “I’d like help measuring”.`;
    } else errors[field.id] = MESSAGE[parsed.error];
  }
  if (!input.needsConsultation && input.reference === '') errors.reference = 'Choose where the curtains will hang from, or “Not sure yet”.';

  const warnings: string[] = [];
  if (mm.ceilingHeight && mm.drop && mm.drop > mm.ceilingHeight)
    warnings.push(`The drop (${formatMm(mm.drop, input.unit)}) is longer than the ceiling height. Please double-check both.`);
  if (mm.ceilingHeight && mm.windowHeight && mm.windowHeight > mm.ceilingHeight)
    warnings.push('The window height is greater than the ceiling height. Please double-check both.');
  if (mm.windowWidth && mm.windowWidth < 200) warnings.push(`A window width of ${formatMm(mm.windowWidth, input.unit)} is unusually small. Is the unit correct?`);

  return { mm, errors, warnings, valid: Object.keys(errors).length === 0 };
}

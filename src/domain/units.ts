export type Unit = 'mm' | 'cm';

const FACTOR: Record<Unit, number> = { mm: 1, cm: 10 };

/** Convert a value in the given unit to whole millimetres (the internal representation). */
export function toMm(value: number, unit: Unit): number {
  return Math.round(value * FACTOR[unit]);
}

/** Convert millimetres to the given unit, rounded to the unit's sensible precision. */
export function fromMm(mm: number, unit: Unit): number {
  return unit === 'mm' ? Math.round(mm) : Math.round(mm) / 10;
}

export function formatMm(mm: number, unit: Unit): string {
  const v = fromMm(mm, unit);
  return `${v.toLocaleString('en-GB', { maximumFractionDigits: unit === 'cm' ? 1 : 0 })} ${unit}`;
}

export type ParseResult = { ok: true; mm: number } | { ok: false; error: 'empty' | 'not-a-number' | 'not-positive' | 'too-large' };

/** Largest dimension accepted (in mm): 20 m. Beyond this a value is almost certainly a typo. */
export const MAX_MM = 20000;

/** Parse user input such as "1450" or "145,5" in the chosen unit. */
export function parseMeasurement(input: string, unit: Unit): ParseResult {
  const trimmed = input.trim().replace(/\s/g, '');
  if (trimmed === '') return { ok: false, error: 'empty' };
  const normalised = trimmed.replace(',', '.');
  if (!/^\d*\.?\d+$/.test(normalised)) return { ok: false, error: 'not-a-number' };
  const n = Number(normalised);
  if (!Number.isFinite(n)) return { ok: false, error: 'not-a-number' };
  if (n <= 0) return { ok: false, error: 'not-positive' };
  const mm = toMm(n, unit);
  if (mm <= 0) return { ok: false, error: 'not-positive' };
  if (mm > MAX_MM) return { ok: false, error: 'too-large' };
  return { ok: true, mm };
}

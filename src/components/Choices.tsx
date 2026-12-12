import { useId, type ReactNode } from 'react';
import type { OptionStatus } from '../domain/compatibility';
import { Check } from './Icons';

export interface ChoiceItem<T extends string> {
  id: T;
  name: string;
  description?: string;
  visual?: ReactNode;
}

interface Props<T extends string> {
  legend: string;
  hint?: ReactNode;
  name: string;
  items: ChoiceItem<T>[];
  value: T;
  onChange: (value: T) => void;
  status?: (id: T) => OptionStatus;
  variant?: 'grid' | 'list' | 'compact';
}

/**
 * Visual radio cards. Options that conflict with other selections stay selectable (so customers can
 * explore) but are marked, with the reason linked to the input for screen readers.
 */
export function Choices<T extends string>({ legend, hint, name, items, value, onChange, status, variant = 'grid' }: Props<T>) {
  const uid = useId();
  return (
    <fieldset className="group">
      <legend>{legend}</legend>
      {hint && <div className="small muted" style={{ marginTop: '-.4rem', marginBottom: 'var(--space-3)' }}>{hint}</div>}
      <div className={`choices${variant === 'list' ? ' choices--list' : variant === 'compact' ? ' choices--compact' : ''}`}>
        {items.map((item) => {
          const s = status?.(item.id) ?? { available: true };
          const reasonId = `${uid}-${item.id}-reason`;
          const descId = `${uid}-${item.id}-desc`;
          return (
            <label key={item.id} className={`choice${s.available ? '' : ' choice--unavailable'}`}>
              <input
                type="radio"
                name={name}
                value={item.id}
                checked={value === item.id}
                onChange={() => onChange(item.id)}
                aria-label={item.name}
                aria-describedby={[item.description ? descId : '', s.available ? '' : reasonId].filter(Boolean).join(' ') || undefined}
              />
              <span className="choice__body">
                {item.visual}
                <span className="choice__name">{item.name}</span>
                {item.description && <span className="choice__desc" id={descId}>{item.description}</span>}
                {!s.available && (
                  <span className="choice__flag" id={reasonId}>
                    <span className="visually-hidden">Not compatible: </span>
                    {s.reason}
                  </span>
                )}
              </span>
              <Check className="choice__check" />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Segmented<T extends string>({ legend, name, items, value, onChange }: { legend: string; name: string; items: { id: T; name: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="visually-hidden">{legend}</legend>
      <div className="segmented">
        {items.map((i) => (
          <label key={i.id}>
            <input type="radio" name={name} value={i.id} checked={value === i.id} onChange={() => onChange(i.id)} />
            <span>{i.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

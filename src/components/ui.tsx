import { useEffect, type ReactNode } from 'react';
import { brand } from '../brand';
import { Alert, Check, Info } from './Icons';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${brand.name}` : `${brand.name} · Made-to-measure curtains`;
  }, [title]);
}

type Tone = 'info' | 'warn' | 'error' | 'demo' | 'success';

export function Notice({ tone = 'info', children, role, id }: { tone?: Tone; children: ReactNode; role?: 'status' | 'alert'; id?: string }) {
  const Icon = tone === 'error' || tone === 'warn' ? Alert : tone === 'success' ? Check : Info;
  return (
    <div className={`notice notice--${tone === 'success' ? 'demo' : tone}`} role={role} id={id}>
      <Icon />
      <div>{children}</div>
    </div>
  );
}

/** Frame for an original illustration, always visibly labelled as such. */
export function Plate({ children, tag = 'Illustration', className = '' }: { children: ReactNode; tag?: string | null; className?: string }) {
  return (
    <figure className={`plate ${className}`}>
      {children}
      {tag && <figcaption className="plate__tag">{tag}</figcaption>}
    </figure>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="field-error" id={id}>
      <Alert width={16} height={16} />
      <span>{message}</span>
    </p>
  );
}

export function LightScale({ level }: { level: 'sheer' | 'filtering' | 'dimming' | 'blackout' }) {
  const n = { sheer: 1, filtering: 2, dimming: 3, blackout: 4 }[level];
  return (
    <span className="light-scale" aria-hidden="true">
      {[1, 2, 3, 4].map((i) => (
        <i key={i} className={i <= n ? 'on' : ''} />
      ))}
    </span>
  );
}

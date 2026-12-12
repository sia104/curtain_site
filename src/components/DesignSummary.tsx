import { Link } from 'react-router-dom';
import type { DesignConfig } from '../domain/config';
import { summarise, type StepId } from '../domain/summary';
import { Edit } from './Icons';

export function DesignSummary({ config, onEdit, editHref }: { config: DesignConfig; onEdit?: (step: StepId) => void; editHref?: (step: StepId) => string }) {
  return (
    <div className="summary">
      {summarise(config).map((g) => (
        <section className="summary-group" key={g.title} aria-label={g.title}>
          <div className="summary-group__head">
            <h3>{g.title}</h3>
            {onEdit && (
              <button type="button" className="link-btn small" onClick={() => onEdit(g.step)}>
                Edit<span className="visually-hidden"> {g.title.toLowerCase()}</span>
              </button>
            )}
            {editHref && (
              <Link to={editHref(g.step)} className="small" style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', minHeight: 32 }}>
                <Edit width={14} height={14} /> Edit<span className="visually-hidden"> {g.title.toLowerCase()}</span>
              </Link>
            )}
          </div>
          <dl>
            {g.rows.map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

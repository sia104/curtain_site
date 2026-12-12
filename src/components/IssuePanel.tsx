import type { Issue } from '../domain/compatibility';
import type { DesignPatch } from '../domain/config';
import { Notice } from './ui';

export function IssueList({ issues, onFix, title }: { issues: Issue[]; onFix: (patch: DesignPatch) => void; title?: string }) {
  if (issues.length === 0) return null;
  return (
    <section aria-label={title ?? 'Design checks'}>
      <ul className="issue-list">
        {issues.map((issue) => (
          <li key={issue.id}>
            <Notice tone={issue.severity === 'error' ? 'error' : 'warn'}>
              <p>
                <strong>{issue.severity === 'error' ? 'Needs a change. ' : 'Worth knowing. '}</strong>
                {issue.message}
              </p>
              {issue.fixes.length > 0 && (
                <div className="fix-row">
                  {issue.fixes.map((f) => (
                    <button key={f.label} type="button" className="btn btn--ghost btn--small" onClick={() => onFix(f.patch)}>
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
            </Notice>
          </li>
        ))}
      </ul>
    </section>
  );
}

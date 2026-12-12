import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categoryInfo, getColour, lightInfo } from '../catalogue/catalogue';
import { collections } from '../catalogue/collections';
import { CollectionCard } from '../components/CollectionCard';
import { usePageTitle } from '../components/ui';

type FilterKey = 'style' | 'material' | 'colour' | 'light';

const unique = <T,>(xs: T[]) => [...new Set(xs)];

export function CollectionsPage() {
  usePageTitle('Collections');
  const [params, setParams] = useSearchParams();
  const value = (k: FilterKey) => params.get(k) ?? '';

  const options = {
    style: unique(collections.map((c) => c.style)).map((s) => [s, s] as const),
    material: unique(collections.map((c) => c.material)).map((m) => [m, categoryInfo[m].name] as const),
    colour: unique(collections.map((c) => c.colour)).map((c) => [c, getColour(c).name] as const),
    light: unique(collections.map((c) => c.light)).map((l) => [l, lightInfo[l].name] as const),
  };

  const list = useMemo(
    () =>
      collections.filter(
        (c) =>
          (!params.get('style') || c.style === params.get('style')) &&
          (!params.get('material') || c.material === params.get('material')) &&
          (!params.get('colour') || c.colour === params.get('colour')) &&
          (!params.get('light') || c.light === params.get('light')),
      ),
    [params],
  );

  const set = (k: FilterKey, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };
  const active = (['style', 'material', 'colour', 'light'] as FilterKey[]).some((k) => params.get(k));

  return (
    <div className="wrap">
      <header className="page-head page-enter">
        <h1>Collections</h1>
        <p className="lede">Complete curtain systems, each a starting point. Filter by mood, cloth or how much light you want, then start a design from any of them.</p>
      </header>

      <form className="filters" aria-label="Filter collections" onSubmit={(e) => e.preventDefault()}>
        {(
          [
            ['style', 'Style'],
            ['material', 'Material'],
            ['colour', 'Colour'],
            ['light', 'Light control'],
          ] as [FilterKey, string][]
        ).map(([k, label]) => (
          <div className="filter" key={k}>
            <label htmlFor={`f-${k}`}>{label}</label>
            <select id={`f-${k}`} className="select" value={value(k)} onChange={(e) => set(k, e.target.value)}>
              <option value="">All</option>
              {options[k].map(([v, name]) => (
                <option key={v} value={v}>{name}</option>
              ))}
            </select>
          </div>
        ))}
        <p className="filters__count" role="status">
          {list.length} of {collections.length} shown{' '}
          {active && (
            <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
          )}
        </p>
      </form>

      {list.length === 0 ? (
        <div className="empty-state">
          <h2 style={{ fontSize: 'var(--step-3)' }}>No collection matches those filters</h2>
          <p className="muted">Try removing a filter, or design your own combination from scratch in the studio.</p>
          <button type="button" className="btn btn--ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      ) : (
        <div className="collection-grid section--tight" style={{ paddingTop: 0 }}>
          {list.map((c, i) => (
            <CollectionCard key={c.id} collection={c} index={i} />
          ))}
        </div>
      )}
      <p className="small muted" style={{ paddingBottom: 'var(--space-8)' }}>All collection images are original concept illustrations generated from each collection’s configuration. They are not photographs of installed curtains.</p>
    </div>
  );
}

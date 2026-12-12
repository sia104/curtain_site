import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { categoryInfo, colours, fabrics, getColour, lightInfo, linings, optionName, patternInfo, privacyInfo } from '../catalogue/catalogue';
import type { ColourId, Fabric, FabricCategory, LightLevel } from '../catalogue/types';
import { ArrowRight } from '../components/Icons';
import { LightScale, usePageTitle } from '../components/ui';
import { FabricSwatch } from '../illustrations/Diagrams';
import { useDesign } from '../state/DesignContext';

function FabricCard({ fabric }: { fabric: Fabric }) {
  const [colour, setColour] = useState<ColourId>(fabric.colours[0]!);
  const { startFromFabric } = useDesign();
  const navigate = useNavigate();
  return (
    <article className="fabric-card" aria-labelledby={`fab-${fabric.id}`}>
      <div style={{ position: 'relative' }}>
        <FabricSwatch className="swatch-hero" fabricId={fabric.id} colourId={colour} />
        <span className="plate__tag">Illustration</span>
      </div>
      <h3 id={`fab-${fabric.id}`}>{fabric.name}</h3>
      <div className="fabric-card__cat">{categoryInfo[fabric.category].name} · {patternInfo[fabric.pattern]}</div>
      <p>{fabric.description}</p>
      <div role="group" aria-label={`Colours for ${fabric.name}`}>
        <div className="small muted">Colour: <strong style={{ color: 'var(--ink)' }}>{getColour(colour).name}</strong></div>
        <div className="swatch-row">
          {fabric.colours.map((c) => (
            <button key={c} type="button" className="swatch-btn" style={{ ['--sw' as string]: getColour(c).hex }} aria-pressed={c === colour} aria-label={getColour(c).name} title={getColour(c).name} onClick={() => setColour(c)} />
          ))}
        </div>
      </div>
      <dl className="meter">
        <dt>Light</dt>
        <dd><LightScale level={fabric.light} />{lightInfo[fabric.light].name}</dd>
        <dt>Privacy</dt>
        <dd>{privacyInfo[fabric.privacy]}</dd>
        <dt>Weight</dt>
        <dd style={{ textTransform: 'capitalize' }}>{fabric.weight}</dd>
        <dt>Linings</dt>
        <dd>{fabric.linings.map((l) => optionName(linings, l)).join(', ')}</dd>
      </dl>
      <p className="small muted" style={{ marginTop: 0 }}>{lightInfo[fabric.light].description} {fabric.care}</p>
      <button
        type="button"
        className="btn btn--small"
        onClick={() => {
          startFromFabric(fabric.id, colour);
          navigate('/studio?step=fabric');
        }}
      >
        Design with {getColour(colour).name} {fabric.name} <ArrowRight />
      </button>
    </article>
  );
}

export function FabricsPage() {
  usePageTitle('Fabric Library');
  const [params, setParams] = useSearchParams();
  const category = (params.get('category') ?? '') as FabricCategory | '';
  const light = (params.get('light') ?? '') as LightLevel | '';
  const colour = (params.get('colour') ?? '') as ColourId | '';

  const list = useMemo(
    () => fabrics.filter((f) => (!category || f.category === category) && (!light || f.light === light) && (!colour || f.colours.includes(colour))),
    [category, light, colour],
  );
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  return (
    <div className="wrap">
      <header className="page-head page-enter">
        <h1>Fabric Library</h1>
        <p className="lede">Nine sample cloths across six families. Swatches are drawn illustrations, so colours on screen are approximate. Request physical samples before you decide.</p>
      </header>
      <form className="filters" aria-label="Filter fabrics" onSubmit={(e) => e.preventDefault()}>
        <div className="filter">
          <label htmlFor="ff-cat">Material</label>
          <select id="ff-cat" className="select" value={category} onChange={(e) => set('category', e.target.value)}>
            <option value="">All materials</option>
            {Object.entries(categoryInfo).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
        </div>
        <div className="filter">
          <label htmlFor="ff-light">Light filtration</label>
          <select id="ff-light" className="select" value={light} onChange={(e) => set('light', e.target.value)}>
            <option value="">Any</option>
            {Object.entries(lightInfo).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
        </div>
        <div className="filter">
          <label htmlFor="ff-colour">Colour</label>
          <select id="ff-colour" className="select" value={colour} onChange={(e) => set('colour', e.target.value)}>
            <option value="">Any colour</option>
            {colours.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <p className="filters__count" role="status">
          {list.length} of {fabrics.length} fabrics{' '}
          {(category || light || colour) && <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
        </p>
      </form>
      {list.length === 0 ? (
        <div className="empty-state">
          <h2 style={{ fontSize: 'var(--step-3)' }}>No fabric matches those filters</h2>
          <p className="muted">Try another colour or light level.</p>
          <button type="button" className="btn btn--ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      ) : (
        <div className="fabric-grid" style={{ paddingBottom: 'var(--space-9)' }}>
          {list.map((f) => <FabricCard key={f.id} fabric={f} />)}
        </div>
      )}
    </div>
  );
}

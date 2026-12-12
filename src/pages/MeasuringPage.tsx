import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/Icons';
import { Notice, usePageTitle } from '../components/ui';
import { MeasureDiagram, ReferenceDiagram, type MeasureFocus } from '../illustrations/MeasureDiagram';

const items: { id: Exclude<MeasureFocus, 'all'>; title: string; body: string[] }[] = [
  {
    id: 'width',
    title: 'Window width',
    body: [
      'Measure across the window from the outside edge of the frame on one side to the outside edge on the other. If the window sits in a recess, measure the recess as well, at the top, middle and bottom.',
      'Record the widest figure. How far the track or pole should extend beyond the window depends on the hardware and how far you want the curtains to stack back, so we confirm this with you rather than applying a fixed allowance.',
    ],
  },
  {
    id: 'height',
    title: 'Window height',
    body: ['Measure from the top of the frame down to the sill. If there is no sill, measure to the bottom of the frame.'],
  },
  {
    id: 'ceiling',
    title: 'Ceiling height',
    body: ['Measure from the floor to the ceiling close to the window. This is optional, but it helps us plan ceiling tracks and floor-length curtains, and to spot a measurement that doesn’t add up.'],
  },
  {
    id: 'drop',
    title: 'Drop',
    body: [
      'The drop is the length from the point the curtain hangs from down to where you want it to finish: the sill, below the sill, just above the floor or puddled on it.',
      'Measure from your chosen reference point (shown below). If you already have a pole or track, measure from it. Measure at both ends and in the middle, because floors and ceilings are rarely level.',
    ],
  },
  {
    id: 'track',
    title: 'Existing track or pole length',
    body: ['If you are keeping existing hardware, measure its usable length between the brackets or end stops, not including finials. Leave this blank if you are choosing new hardware.'],
  },
];

export function MeasuringPage() {
  usePageTitle('Measuring Guide');
  const [focus, setFocus] = useState<MeasureFocus>('all');
  const label = focus === 'all' ? 'Elevation diagram showing window width, window height, ceiling height, drop, and track or pole length.' : `Elevation diagram highlighting the ${items.find((i) => i.id === focus)!.title.toLowerCase()}.`;
  return (
    <div className="wrap">
      <header className="page-head page-enter">
        <h1>Measuring Guide</h1>
        <p className="lede">What to measure, and where from. Take your time, write every figure down and, if anything seems unclear, ask us to help rather than guessing.</p>
      </header>

      <div className="guide-grid" style={{ paddingBottom: 'var(--space-8)' }}>
        <div className="sticky-fig">
          <figure style={{ margin: 0 }}>
            <MeasureDiagram focus={focus} title={label} />
            <figcaption className="caption">
              <span>Original diagram · not to scale</span>
              {focus !== 'all' && <button type="button" className="link-btn small" onClick={() => setFocus('all')}>Show all dimensions</button>}
            </figcaption>
          </figure>
        </div>
        <div>
          <Notice tone="info">
            <p><strong>Millimetres or centimetres.</strong> Use a steel tape measure and record in mm or cm, not inches. 1 cm is 10 mm, so 145.5 cm is 1455 mm. The submission form accepts either and stores everything in millimetres.</p>
          </Notice>
          <ol className="measure-list" style={{ marginTop: 'var(--space-5)' }}>
            {items.map((it) => (
              <li key={it.id} onMouseEnter={() => setFocus(it.id)}>
                <h3>{it.title}</h3>
                {it.body.map((b) => <p key={b} className="muted">{b}</p>)}
                <button type="button" className="link-btn small" aria-pressed={focus === it.id} onClick={() => setFocus(focus === it.id ? 'all' : it.id)}>
                  {focus === it.id ? 'Showing on diagram' : 'Show on diagram'}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <section className="section--tight" aria-labelledby="ref-title" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="split" style={{ alignItems: 'start' }}>
          <div>
            <h2 id="ref-title" style={{ fontSize: 'var(--step-3)' }}>Reference points</h2>
            <p className="muted" style={{ marginTop: 'var(--space-4)' }}>Tell us where your drop was measured from. Above the window frame suits wall-mounted poles and tracks; from the ceiling suits ceiling tracks; from existing hardware if you are keeping it.</p>
            <p className="muted">How far above the frame to fix new hardware, and how much to add or deduct for the heading and hem, varies by product. We confirm these with you before anything is made.</p>
          </div>
          <figure style={{ margin: 0 }}>
            <ReferenceDiagram />
            <figcaption className="caption"><span>Original diagram · side view, not to scale</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="section--tight" style={{ borderTop: '1px solid var(--line)', marginBottom: 'var(--space-8)' }}>
        <div className="split">
          <div>
            <h2 style={{ fontSize: 'var(--step-3)' }}>Not sure?</h2>
            <p className="muted" style={{ marginTop: 'var(--space-4)' }}>Tick “I’d like help measuring” on the submission form. You can still send your design and photos; we will confirm the dimensions with you. These figures inform a visualisation and quote, not a manufacturing order.</p>
          </div>
          <div><Link to="/submit" className="btn">Go to submission <ArrowRight /></Link></div>
        </div>
      </section>
    </div>
  );
}

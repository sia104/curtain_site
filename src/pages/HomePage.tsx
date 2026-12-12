import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { brand } from '../brand';
import { categoryInfo, colours, fabrics, headings } from '../catalogue/catalogue';
import { collections } from '../catalogue/collections';
import type { FabricCategory } from '../catalogue/types';
import { CollectionCard } from '../components/CollectionCard';
import { ArrowRight, Check } from '../components/Icons';
import { Plate, usePageTitle } from '../components/ui';
import { applyPreset } from '../domain/config';
import { CurtainScene } from '../illustrations/CurtainScene';
import { FabricSwatch, HeadingDiagram } from '../illustrations/Diagrams';

const heroConfig = applyPreset('hero', {
  mount: 'ceiling-track', finish: 'white', bracket: 'ceiling', finial: 'none', length: 'floor', fullness: 'generous',
  main: { heading: 'wave', fabricId: 'atelier-linen', colourId: 'sage', lining: 'standard', hanging: 'gliders', trackProfile: 'wave' },
});

/** The single authored moment: the hero curtains draw open once on arrival. */
function useDrawOpen(target: number, duration = 1900) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const start = performance.now() + 250;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      const eased = 1 - Math.pow(1 - p, 4);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, target, duration]);
  return value;
}

const highlightFabrics: { category: FabricCategory; fabricId: string }[] = (['linen', 'velvet', 'voile', 'cotton', 'silk', 'blackout'] as const).map(
  (category) => ({ category, fabricId: fabrics.find((f) => f.category === category)!.id }),
);

export function HomePage() {
  usePageTitle('');
  const opening = useDrawOpen(56);
  const featured = [collections[0]!, collections[1]!, collections[2]!];

  return (
    <>
      <section className="wrap hero">
        <div className="hero__copy page-enter">
          <h1>
            Curtains drawn for <em>the room you live in.</em>
          </h1>
          <p className="lede">
            Choose the fabric, the fold and the way it hangs, then share a photo of your window. Our team prepares a personalised visualisation so you can see your design at home before you commit.
          </p>
          <div className="hero__actions">
            <Link to="/studio" className="btn">Design your curtains <ArrowRight /></Link>
            <Link to="/collections" className="btn btn--ghost">Explore collections</Link>
          </div>
          <div className="hero-dims" aria-label="Signature colours">
            {colours.slice(0, 6).map((c) => (
              <span key={c.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '.45rem', whiteSpace: 'nowrap' }}>
                <i aria-hidden="true" style={{ width: 14, height: 14, borderRadius: '50%', background: c.hex, outline: '1px solid var(--line-strong)' }} />
                {c.name}
              </span>
            ))}
          </div>
        </div>
        <Plate className="hero__plate" tag="Concept illustration · not a photograph">
          <CurtainScene config={heroConfig} opening={opening} furniture="sofa" title="A sage linen wave curtain on a ceiling track, drawn open" />
        </Plate>
      </section>

      <section className="section section--stone" aria-labelledby="featured-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="featured-title">Selected collections</h2>
            <p className="muted">Complete curtain systems composed by the studio. Start from one and change anything you like.</p>
          </div>
          <div className="home-collections">
            {featured.map((c, i) => (
              <CollectionCard key={c.id} collection={c} index={i} showSpecs={false} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--ink" aria-labelledby="service-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="service-title">Three steps from idea to your own window</h2>
            <p>The visualisation is prepared by our team after you submit, not generated instantly on this website.</p>
          </div>
          <ol className="steps">
            <li>
              <span className="step-n">First</span>
              <h3>Design your system</h3>
              <p>Heading, fabric, colour, hardware and lining, chosen visually. We explain any combination that won’t work.</p>
            </li>
            <li>
              <span className="step-n">Then</span>
              <h3>Share your room</h3>
              <p>Photograph your window on your phone and add the measurements you have. Unsure? Ask for help measuring instead.</p>
            </li>
            <li>
              <span className="step-n">Finally</span>
              <h3>See it at home</h3>
              <p>We prepare a personalised visualisation of your design in your room and send it to you with a quote to consider.</p>
            </li>
          </ol>
          <p style={{ marginTop: 'var(--space-7)' }}>
            <Link to="/how-it-works" className="btn btn--light">How it works <ArrowRight /></Link>
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="fabric-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="fabric-title">Six families of cloth</h2>
            <p className="muted">From translucent voile to dense blackout weaves. Each is drawn here as a simple illustration; ask for physical samples before you decide.</p>
          </div>
          <div className="fabric-strip">
            {highlightFabrics.map(({ category, fabricId }) => (
              <Link key={category} to={`/fabrics?category=${category}`} className="fabric-tile">
                <FabricSwatch fabricId={fabricId} label={`${categoryInfo[category].name} swatch illustration`} />
                <strong>{categoryInfo[category].name}</strong>
                <span>{categoryInfo[category].character}</span>
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 'var(--space-6)' }}>
            <Link to="/fabrics" className="text-link">Browse the fabric library <ArrowRight /></Link>
          </p>
        </div>
      </section>

      <section className="section section--stone" aria-labelledby="studio-title">
        <div className="wrap split">
          <div>
            <h2 id="studio-title">The heading sets the character</h2>
            <p className="lede" style={{ marginTop: 'var(--space-5)' }}>
              Wave for calm architecture, pinch pleat for tailoring, eyelet for ease. The Design Studio shows how each choice changes the folds, the light and the hardware.
            </p>
            <p className="muted">The studio preview is a concept drawing that responds to your choices. It is not a rendering of your room.</p>
            <Link to="/studio" className="btn btn--sage" style={{ marginTop: 'var(--space-4)' }}>Open the Design Studio <ArrowRight /></Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 'var(--space-3)' }}>
            {headings.map((h) => (
              <figure key={h.id} style={{ margin: 0 }}>
                <HeadingDiagram heading={h.id} />
                <figcaption className="small" style={{ marginTop: '.4rem' }}><strong>{h.name}</strong> <span className="muted">· {h.summary}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="promise-title">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <h2 id="promise-title">How we work with you</h2>
            <p className="lede" style={{ marginTop: 'var(--space-5)' }}>
              {brand.name} is a design service first. Submitting a design starts a conversation; it is not an order.
            </p>
          </div>
          <ul className="promise-list">
            {[
              ['No commitment to submit', 'A submission is a request for a visualisation and quote. Nothing is bought online.'],
              ['Rules explained, not hidden', 'If a heading needs a pole or a fabric needs lining, the studio tells you why and how to fix it.'],
              ['Help with measuring', 'If you are unsure of a dimension, say so. We would rather check than guess.'],
              ['Honest previews', 'Illustrations on this site are labelled as such. Your personalised visualisation is prepared separately.'],
            ].map(([t, d]) => (
              <li key={t}>
                <Check />
                <div><strong>{t}</strong><span className="muted">{d}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/Icons';
import { Notice, usePageTitle } from '../components/ui';

const steps = [
  { title: 'Explore', who: 'You, on this site', body: 'Browse collections and the fabric library for direction. Every collection can become the starting point of your own design.', link: { to: '/collections', label: 'Explore collections' } },
  { title: 'Configure', who: 'You, in the Design Studio', body: 'Choose heading, fabric and colour, hardware, lining, size and finishing. The concept preview responds as you go, and the studio explains any combination that won’t work.', link: { to: '/studio', label: 'Open the studio' } },
  { title: 'Upload and measure', who: 'You, on your phone or computer', body: 'Photograph your window and add the measurements you have. If you are unsure of any, ask for help measuring instead of guessing.', link: { to: '/measuring', label: 'Read the measuring guide' } },
  { title: 'Review and submit', who: 'You', body: 'Check the whole system, your dimensions, photos and contact details, then submit. In this demonstration, submitting shows a confirmation but sends nothing.', link: { to: '/submit', label: 'Submit your design' } },
  { title: 'Receive your visualisations', who: 'Our team, after you submit', body: 'In the full service, the studio team prepares AI-assisted visualisations of your design in your own room and sends them to you with a quote. This happens outside the website and is not part of this demonstration.', link: null },
];

export function HowItWorksPage() {
  usePageTitle('How It Works');
  return (
    <div className="wrap">
      <header className="page-head page-enter">
        <h1>How it works</h1>
        <p className="lede">A design service in five parts. Four happen here, at your own pace. The last is ours.</p>
      </header>
      <ol className="timeline">
        {steps.map((s, i) => (
          <li key={s.title}>
            <span className="n num" aria-hidden="true">{i + 1}</span>
            <div>
              <h2>{s.title}</h2>
              <span className="who">{s.who}</span>
            </div>
            <div>
              <p className="lede" style={{ fontSize: '1.05rem' }}>{s.body}</p>
              {s.link && <Link className="text-link" to={s.link.to}>{s.link.label} <ArrowRight /></Link>}
            </div>
          </li>
        ))}
      </ol>
      <div style={{ paddingBottom: 'var(--space-9)' }}>
        <Notice tone="info">
          <p><strong>What the website does not do.</strong> It does not take payment, place orders, create accounts or generate images. The live preview is a stylised concept drawing, not a rendering of your room. Pricing, timescales and manufacturing details are discussed with you directly.</p>
        </Notice>
      </div>
    </div>
  );
}

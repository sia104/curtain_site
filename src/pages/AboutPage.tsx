import { Link } from 'react-router-dom';
import { brand } from '../brand';
import { ArrowRight } from '../components/Icons';
import { Notice, Plate, usePageTitle } from '../components/ui';
import { applyPreset } from '../domain/config';
import { CurtainScene } from '../illustrations/CurtainScene';

const aboutConfig = applyPreset('about', {
  mount: 'wall-pole', finish: 'antique-brass', bracket: 'wall', finial: 'ball', length: 'floor', fullness: 'generous', tieback: 'fabric',
  main: { heading: 'pinch-pleat', fabricId: 'studio-cotton', colourId: 'terracotta', lining: 'standard', hanging: 'rings', trackProfile: 'standard' },
});

export function AboutPage() {
  usePageTitle('About & Contact');
  return (
    <div className="wrap">
      <header className="page-head page-enter">
        <h1>About the studio</h1>
        <p className="lede">{brand.name} designs made-to-measure curtains with you, for your room, before anything is made.</p>
      </header>
      <div className="split" style={{ alignItems: 'start', paddingBottom: 'var(--space-8)' }}>
        <div className="prose">
          <p>Curtains are among the largest surfaces in a room. They change the light, the acoustics and the proportions of a window, yet they are often chosen from a small swatch and a leap of faith.</p>
          <p>We built the studio around a simple idea: you should see your curtains in your own room before you commit. You design the system here, from the heading to the hardware, and share a photo of your window. We take it from there, preparing a personalised visualisation and talking through the details with you.</p>
          <h2>Contact</h2>
          <Notice tone="warn">
            <p><strong>Placeholder details.</strong> The contact information below has not been confirmed and is shown for layout only.</p>
          </Notice>
          <dl className="contact-list" style={{ marginTop: 'var(--space-5)' }}>
            <dt>Email</dt><dd>{brand.contact.email}</dd>
            <dt>Phone</dt><dd>{brand.contact.phone}</dd>
            <dt>Studio hours</dt><dd>{brand.contact.hours}</dd>
            <dt>Address</dt><dd>{brand.contact.address}</dd>
          </dl>
          <p style={{ marginTop: 'var(--space-6)' }}>The quickest way to start is to design your curtains and submit them with photos of your window.</p>
          <Link to="/studio" className="btn">Design your curtains <ArrowRight /></Link>
        </div>
        <Plate tag="Concept illustration" className="about-plate">
          <CurtainScene config={aboutConfig} opening={30} furniture="chair" wall="#e9e2d4" title="Terracotta cotton pinch-pleat curtains on a brass pole, tied back" />
        </Plate>
      </div>
    </div>
  );
}

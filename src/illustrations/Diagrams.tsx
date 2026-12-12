import { useId } from 'react';
import { getColour, getFabric } from '../catalogue/catalogue';
import type { ColourId, FabricCategory, HeadingId, MountId, PatternId } from '../catalogue/types';

/* Small original geometric diagrams: fabric swatches, heading close-ups and hardware sections. */

const INK = '#3a3933';
const HAIR = '#8f8676';

/** A woven swatch drawn as geometry: texture by fabric category, colour by catalogue colour. */
export function FabricSwatch({ fabricId, colourId, className, label }: { fabricId: string; colourId?: ColourId; className?: string; label?: string }) {
  const fabric = getFabric(fabricId);
  const colour = getColour(colourId ?? fabric.colours[0]!);
  return <SwatchArt category={fabric.category} pattern={fabric.pattern} hex={colour.hex} shade={colour.shade} className={className} label={label ?? `${colour.name} ${fabric.name} swatch (illustration)`} />;
}

export function SwatchArt({ category, pattern, hex, shade, className, label }: { category: FabricCategory; pattern: PatternId; hex: string; shade: string; className?: string; label: string }) {
  const uid = useId().replace(/:/g, '');
  const id = (s: string) => `${uid}-${s}`;
  return (
    <svg className={className} viewBox="0 0 120 120" role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={id('linen')} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 1H4M0 3H4" stroke="#fff" strokeOpacity=".2" strokeWidth=".7" />
          <path d="M1 0V4M3 0V4" stroke="#000" strokeOpacity=".1" strokeWidth=".7" />
        </pattern>
        <pattern id={id('cotton')} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 3L3 0" stroke="#000" strokeOpacity=".12" strokeWidth=".6" />
        </pattern>
        <pattern id={id('blackout')} width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill="#000" fillOpacity=".12" />
        </pattern>
        <pattern id={id('herring')} width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 8L4 0L8 8" stroke="#000" strokeOpacity=".2" strokeWidth=".9" fill="none" />
        </pattern>
        <pattern id={id('stripe')} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="3.5" height="14" fill="#f7f2e8" />
          <rect x="6" width="1" height="14" fill="#f7f2e8" />
        </pattern>
        <pattern id={id('leaf')} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M8 32c0-11 7-17 15-19-2 10-7 16-15 19z" fill="#fbf7ee" fillOpacity=".75" />
          <path d="M30 14c-6 0-9-3-10-8 6 0 9 3 10 8z" fill="#fbf7ee" fillOpacity=".6" />
          <path d="M8 32l11-14" stroke={shade} strokeWidth=".7" />
        </pattern>
        <linearGradient id={id('velvet')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".45" stopColor="#000" stopOpacity=".05" />
          <stop offset=".6" stopColor="#fff" stopOpacity=".18" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={id('silk')} x1="0" y1="0" x2="1" y2=".3">
          <stop offset="0" stopColor="#000" stopOpacity=".18" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".38" />
          <stop offset=".55" stopColor="#000" stopOpacity=".08" />
          <stop offset=".8" stopColor="#fff" stopOpacity=".26" />
          <stop offset="1" stopColor="#000" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill={category === 'voile' ? '#d8d3c7' : hex} />
      {category === 'voile' && (
        <>
          <rect x="0" y="0" width="120" height="120" fill={hex} opacity=".72" />
          <path d="M0 0h40v120H0z" fill="#fff" opacity=".22" />
          <path d="M60 0h18v120H60z" fill="#fff" opacity=".16" />
          <path d="M-10 80L130 40" stroke="#7d7466" strokeOpacity=".25" strokeWidth="10" />
        </>
      )}
      {category === 'linen' && pattern === 'plain' && <rect width="120" height="120" fill={`url(#${id('linen')})`} />}
      {category === 'cotton' && <rect width="120" height="120" fill={`url(#${id('cotton')})`} />}
      {category === 'blackout' && <rect width="120" height="120" fill={`url(#${id('blackout')})`} />}
      {category === 'velvet' && <rect width="120" height="120" fill={`url(#${id('velvet')})`} />}
      {category === 'silk' && <rect width="120" height="120" fill={`url(#${id('silk')})`} />}
      {pattern === 'herringbone' && <rect width="120" height="120" fill={`url(#${id('herring')})`} />}
      {pattern === 'stripe' && <rect width="120" height="120" fill={`url(#${id('stripe')})`} />}
      {pattern === 'botanical' && <rect width="120" height="120" fill={`url(#${id('leaf')})`} />}
      {category === 'linen' && (
        <path d="M0 22H120M0 61H120M0 97H120" stroke={shade} strokeOpacity=".35" strokeWidth=".6" strokeDasharray="9 5 2 7" />
      )}
    </svg>
  );
}

/** Close-up elevation of a heading. */
export function HeadingDiagram({ heading, className, hex = '#d8ccb8', shade = '#b5a68e' }: { heading: HeadingId; className?: string; hex?: string; shade?: string }) {
  const els: JSX.Element[] = [];
  const body = (top: number, edge: string) => (
    <g key="body">
      <path d={`${edge} V120 H10 Z`} fill={hex} />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${10 + i * 25} ${top + 6} q-2 40 0 80`} stroke={shade} strokeWidth="6" opacity=".45" strokeLinecap="round" />
      ))}
    </g>
  );
  switch (heading) {
    case 'wave': {
      let d = 'M10 40';
      for (let i = 0; i < 8; i++) d += ` q12.5 ${i % 2 ? 9 : -9} 25 0`;
      els.push(<rect key="t" x="4" y="22" width="212" height="5" fill="#cfc9bf" stroke={HAIR} strokeWidth=".6" />);
      els.push(body(40, d));
      for (let i = 0; i <= 8; i += 2) els.push(<path key={`c${i}`} d={`M${10 + i * 25} 27v13`} stroke={HAIR} strokeWidth="1" />);
      break;
    }
    case 'pinch-pleat':
      els.push(<rect key="t" x="4" y="22" width="212" height="5" fill="#cfc9bf" stroke={HAIR} strokeWidth=".6" />);
      els.push(body(36, 'M10 36 H210'));
      els.push(<rect key="b" x="10" y="36" width="200" height="22" fill={shade} opacity=".28" />);
      for (let i = 0; i < 5; i++) {
        const x = 26 + i * 42;
        els.push(<path key={i} d={`M${x - 5} 36v22M${x} 36v24M${x + 5} 36v22`} stroke={INK} strokeWidth="1" opacity=".6" />);
        els.push(<path key={`h${i}`} d={`M${x} 27v9`} stroke={HAIR} strokeWidth="1" />);
      }
      break;
    case 'eyelet':
      els.push(body(34, 'M10 34 H210'));
      els.push(<rect key="p" x="2" y="28" width="216" height="8" rx="4" fill="#3d3a34" />);
      for (let i = 0; i < 6; i++) {
        const x = 24 + i * 35;
        els.push(<circle key={i} cx={x} cy="32" r="8" fill="none" stroke="#7b6a4d" strokeWidth="3" />);
      }
      break;
    case 'pencil-pleat':
      els.push(<rect key="t" x="4" y="22" width="212" height="5" fill="#cfc9bf" stroke={HAIR} strokeWidth=".6" />);
      els.push(body(34, 'M10 34 H210'));
      els.push(<rect key="b" x="10" y="34" width="200" height="16" fill={shade} opacity=".25" />);
      for (let x = 13; x < 210; x += 4.5) els.push(<path key={x} d={`M${x} 34v16`} stroke={INK} strokeWidth=".7" opacity=".5" />);
      break;
    case 'tab-top':
      els.push(<rect key="p" x="2" y="24" width="216" height="8" rx="4" fill="#3d3a34" />);
      els.push(body(44, 'M10 44 H210'));
      for (let i = 0; i < 6; i++) {
        const x = 14 + i * 38;
        els.push(<path key={i} d={`M${x} 44V22a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6V44`} fill={hex} stroke={shade} strokeWidth="1" />);
      }
      break;
    case 'rod-pocket':
      els.push(<rect key="p" x="2" y="30" width="216" height="6" rx="3" fill="#3d3a34" />);
      els.push(body(26, 'M10 26 H210'));
      els.push(<rect key="b" x="10" y="20" width="200" height="22" fill={hex} />);
      for (let x = 12; x < 210; x += 6) els.push(<path key={x} d={`M${x} 20q2 11 0 22`} stroke={shade} strokeWidth="1.2" fill="none" />);
      break;
  }
  return (
    <svg className={className} viewBox="0 0 220 120" role="img" aria-label={`${heading.replace('-', ' ')} heading close-up (diagram)`}>
      <rect width="220" height="120" fill="#f1ebe0" />
      {els}
    </svg>
  );
}

/** Side-on section through each hardware type. */
export function MountDiagram({ mount, className }: { mount: MountId; className?: string }) {
  const wall = <path d="M30 0V120" stroke={INK} strokeWidth="2" />;
  const ceiling = <path d="M0 18H220" stroke={INK} strokeWidth="2" />;
  const hatch = (
    <g stroke={HAIR} strokeWidth=".6">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${20} ${i * 10 + 8}l10 -8`} />
      ))}
    </g>
  );
  const ceilHatch = (
    <g stroke={HAIR} strokeWidth=".6">
      {Array.from({ length: 22 }, (_, i) => (
        <path key={i} d={`M${i * 10} 18l8 -8`} />
      ))}
    </g>
  );
  const curtain = (x: number, y: number, hex = '#cdbfa8', opacity = 1) => (
    <path d={`M${x} ${y} q-6 25 0 50 q6 25 0 52`} stroke={hex} strokeWidth="7" fill="none" opacity={opacity} strokeLinecap="round" />
  );
  let content: JSX.Element;
  switch (mount) {
    case 'wall-pole':
      content = (
        <g>
          {hatch}
          {wall}
          <path d="M30 34h40v6h-40" fill="#5a4c3c" />
          <circle cx="78" cy="37" r="8" fill="#3d3a34" />
          <circle cx="78" cy="37" r="11" fill="none" stroke="#9a7b4b" strokeWidth="2" />
          {curtain(78, 50)}
        </g>
      );
      break;
    case 'wall-track':
      content = (
        <g>
          {hatch}
          {wall}
          <path d="M30 32h34v4h-34" fill="#5a4c3c" />
          <rect x="62" y="28" width="10" height="12" fill="#3d3a34" />
          {curtain(67, 42)}
        </g>
      );
      break;
    case 'ceiling-track':
      content = (
        <g>
          {ceilHatch}
          {ceiling}
          <rect x="70" y="18" width="12" height="10" fill="#3d3a34" />
          {curtain(76, 30)}
        </g>
      );
      break;
    case 'double-track':
      content = (
        <g>
          {ceilHatch}
          {ceiling}
          <rect x="58" y="18" width="10" height="10" fill="#3d3a34" />
          <rect x="80" y="18" width="10" height="10" fill="#3d3a34" />
          {curtain(63, 30, '#e6e0d3', 0.9)}
          {curtain(85, 30)}
        </g>
      );
      break;
  }
  return (
    <svg className={className} viewBox="0 0 220 130" role="img" aria-label={`Section diagram of a ${mount.replace('-', ' ')}`}>
      <rect width="220" height="130" fill="#f1ebe0" />
      {content}
    </svg>
  );
}

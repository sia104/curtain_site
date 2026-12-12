import { useId, type ReactNode } from 'react';
import { finishes, getColour, getFabric, getHeading, getMount, lightInfo } from '../catalogue/catalogue';
import type { HeadingId, PatternId } from '../catalogue/types';
import { activeLayers } from '../domain/compatibility';
import type { DesignConfig, LayerConfig } from '../domain/config';

/*
 * Concept preview: a flat architectural elevation of a window, drawn from the design configuration.
 * It is deliberately diagrammatic. It is not a fabric-accurate rendering, nor a simulation of a room.
 */

export type Furniture = 'none' | 'sofa' | 'bed' | 'table' | 'chair' | 'console';

interface Props {
  config: DesignConfig;
  /** Override the opening slider (e.g. static collection cards). */
  opening?: number;
  furniture?: Furniture;
  wall?: string;
  className?: string;
  title?: string;
  /** Visually hide the scene from assistive tech when a caption already describes it. */
  decorative?: boolean;
}

const W = 400;
const H = 300;
const FLOOR_Y = 252;
const WIN = { x1: 132, x2: 268, y1: 66, y2: 212 };
const SPAN = { x1: 84, x2: 316 };

const BASE_FOLDS: Record<HeadingId, number> = { wave: 7, 'pinch-pleat': 6, eyelet: 6, 'pencil-pleat': 11, 'tab-top': 6, 'rod-pocket': 10 };
const FULLNESS = { relaxed: 0.8, standard: 1, generous: 1.3 } as const;

function layerOpacity(layer: LayerConfig): number {
  const fabric = getFabric(layer.fabricId);
  const base = lightInfo[fabric.light].opacity;
  const lift = { unlined: 0, standard: 0.06, thermal: 0.09, blackout: 1 }[layer.lining];
  return Math.min(1, base + lift);
}

function bottomFor(length: DesignConfig['length']) {
  return { sill: 209, 'below-sill': 234, floor: 250, puddle: 256 }[length];
}

export function describeScene(config: DesignConfig, opening = config.opening): string {
  const parts = activeLayers(config).map((k) => {
    const l = config[k];
    return `${getColour(l.colourId).name.toLowerCase()} ${getFabric(l.fabricId).name} with a ${getHeading(l.heading).name.toLowerCase()} heading`;
  });
  return `Concept illustration: ${parts.join(', behind it ')}, on a ${getMount(config.mount).name.toLowerCase()}, ${config.panels === 'pair' ? 'a pair of panels' : 'a single panel'} ${opening}% open.`;
}

export function CurtainScene({ config, opening = config.opening, furniture = 'none', wall = '#ebe4d7', className, title, decorative }: Props) {
  const uid = useId().replace(/:/g, '');
  const id = (s: string) => `${uid}-${s}`;
  const finish = finishes.find((f) => f.id === config.finish)?.hex ?? '#2a2a28';
  const ceilingMounted = config.mount === 'ceiling-track' || (config.mount === 'double-track' && config.bracket === 'ceiling');
  const railY = ceilingMounted ? 14 : 46;
  const layers = activeLayers(config);
  const bottom = bottomFor(config.length);

  // Visible window light reduces with opacity and coverage of the main curtain.
  const mainOpacity = layerOpacity(config.main);
  const coverage = 1 - opening / 100;
  const light = Math.max(0.08, 1 - coverage * mainOpacity) * (layers.length > 1 ? 0.82 : 1);

  const description = describeScene(config, opening);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : `${id('t')} ${id('d')}`}
      preserveAspectRatio="xMidYMid slice"
    >
      {!decorative && <title id={id('t')}>{title ?? 'Curtain concept preview'}</title>}
      {!decorative && <desc id={id('d')}>{description}</desc>}
      <defs>
        <linearGradient id={id('glass')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d6d8" />
          <stop offset=".62" stopColor="#e9ebe1" />
          <stop offset="1" stopColor="#c4c8b4" />
        </linearGradient>
        <linearGradient id={id('fold')} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".26" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".04" />
          <stop offset="1" stopColor="#000" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id={id('sheen')} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".34" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".28" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={id('drop')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset=".85" stopColor="#000" stopOpacity=".06" />
          <stop offset="1" stopColor="#000" stopOpacity=".12" />
        </linearGradient>
        <PatternDefs id={id} />
      </defs>

      {/* Room */}
      <rect width={W} height={H} fill={wall} />
      <rect y={FLOOR_Y} width={W} height={H - FLOOR_Y} fill="#c9b9a1" />
      <path d={`M0 ${FLOOR_Y}H${W}`} stroke="#a8977d" strokeWidth="1" />
      <rect y={FLOOR_Y - 9} width={W} height="9" fill="#f3eee4" />
      <path d={`M0 ${FLOOR_Y - 9}H${W}`} stroke="#d5cbb9" strokeWidth=".8" />
      <rect width={W} height="9" fill="#f3eee4" />
      <path d="M0 9H400" stroke="#d5cbb9" strokeWidth=".8" />

      {/* Window */}
      <rect x={WIN.x1 - 6} y={WIN.y1 - 6} width={WIN.x2 - WIN.x1 + 12} height={WIN.y2 - WIN.y1 + 6} fill="#f8f5ee" stroke="#c9bfae" />
      <rect x={WIN.x1} y={WIN.y1} width={WIN.x2 - WIN.x1} height={WIN.y2 - WIN.y1} fill={`url(#${id('glass')})`} />
      <path d={`M${WIN.x1} 172 Q170 150 205 166 T${WIN.x2} 156 V${WIN.y2} H${WIN.x1}Z`} fill="#8e9f85" opacity=".5" />
      <path d={`M${WIN.x1} 190 Q190 176 ${WIN.x2} 186 V${WIN.y2} H${WIN.x1}Z`} fill="#75876e" opacity=".45" />
      <path d={`M200 ${WIN.y1}V${WIN.y2}M${WIN.x1} 128H${WIN.x2}`} stroke="#f8f5ee" strokeWidth="4" />
      <rect x={WIN.x1 - 10} y={WIN.y2} width={WIN.x2 - WIN.x1 + 20} height="6" fill="#efe9de" stroke="#c9bfae" strokeWidth=".8" />

      {/* Daylight on the floor */}
      <path d={`M${WIN.x1 + 4} ${FLOOR_Y + 2} L${WIN.x2 - 4} ${FLOOR_Y + 2} L${WIN.x2 + 50} ${H} L${WIN.x1 - 50} ${H}Z`} fill="#fffaf0" opacity={0.5 * light} />

      {/* Hardware behind the fabric */}
      <Hardware config={config} railY={railY} finish={finish} ceilingMounted={ceilingMounted} />

      {/* Layers: sheer first (window side), then the main curtain */}
      {[...layers].reverse().map((key) => {
        const layer = config[key];
        const isSheerLayer = key === 'sheer';
        const offset = isSheerLayer ? 0 : layers.length > 1 ? 5 : 0;
        const layerOpen = isSheerLayer ? Math.min(opening, 12) : opening;
        return (
          <g key={key}>
            {(config.panels === 'pair' ? [0, 1] : [0]).map((side) => (
              <g key={side} transform={side ? `translate(${W} 0) scale(-1 1)` : undefined}>
                <Panel
                  id={id}
                  uid={`${key}-${side}`}
                  layer={layer}
                  config={config}
                  opening={layerOpen}
                  single={config.panels === 'single'}
                  topY={railY + offset + 3}
                  bottom={bottom}
                  finish={finish}
                  tieback={!isSheerLayer && config.tieback !== 'none' && opening >= 20}
                />
              </g>
            ))}
          </g>
        );
      })}

      <FurnitureShape kind={furniture} />

      {/* Floor shadow */}
      <ellipse cx="200" cy={FLOOR_Y + 6} rx="140" ry="4" fill="#5b4a37" opacity=".08" />
    </svg>
  );
}

function Hardware({ config, railY, finish, ceilingMounted }: { config: DesignConfig; railY: number; finish: string; ceilingMounted: boolean }) {
  const mount = getMount(config.mount);
  const x1 = SPAN.x1 - 6;
  const x2 = SPAN.x2 + 6;
  const edge = finish === '#f4f3ef' ? '#c9c4b8' : 'none';
  if (mount.kind === 'pole') {
    const y = railY - 2;
    const finial = (cx: number, dir: 1 | -1): ReactNode => {
      if (config.finial === 'ball') return <circle cx={cx + dir * 4} cy={y + 2.5} r="5" fill={finish} />;
      if (config.finial === 'disc') return <rect x={cx + (dir > 0 ? 0 : -3)} y={y - 4} width="3" height="13" rx="1" fill={finish} />;
      if (config.finial === 'end-cap') return <rect x={cx + (dir > 0 ? 0 : -2)} y={y - 0.5} width="2" height="6" fill={finish} />;
      return null;
    };
    return (
      <g>
        {[x1 + 14, x2 - 14].map((x) => (
          <path key={x} d={`M${x} ${y - (config.bracket === 'extended-wall' ? 12 : 8)}V${y + 2}`} stroke={finish} strokeWidth="3" />
        ))}
        <rect x={x1} y={y} width={x2 - x1} height="5" rx="2.5" fill={finish} stroke={edge} />
        {finial(x2, 1)}
        {finial(x1, -1)}
      </g>
    );
  }
  const runs = config.mount === 'double-track' ? [railY, railY + 5] : [railY];
  return (
    <g>
      {ceilingMounted ? null : [x1 + 16, x2 - 16].map((x) => <rect key={x} x={x - 2} y={railY - 8} width="4" height={runs.length * 5 + 8} fill={finish} stroke={edge} />)}
      {runs.map((y) => (
        <rect key={y} x={x1} y={y} width={x2 - x1} height="3" fill={finish} stroke={edge} strokeWidth=".6" />
      ))}
      {config.operation === 'motorised' && <rect x={x2 - 4} y={railY - 1} width="14" height={runs.length * 5 + 2} rx="1.5" fill={finish} stroke={edge} />}
    </g>
  );
}

interface PanelProps {
  id: (s: string) => string;
  uid: string;
  layer: LayerConfig;
  config: DesignConfig;
  opening: number;
  single: boolean;
  topY: number;
  bottom: number;
  finish: string;
  tieback: boolean;
}

function Panel({ id, uid, layer, config, opening, single, topY, bottom, finish, tieback }: PanelProps) {
  const fabric = getFabric(layer.fabricId);
  const colour = getColour(layer.colourId);
  const heading = layer.heading;
  const full = single ? SPAN.x2 - SPAN.x1 : (SPAN.x2 - SPAN.x1) / 2 + 3;
  const stackMin = single ? 34 : 24;
  const width = Math.max(stackMin, full - (full - stackMin) * (opening / 100));
  const x0 = SPAN.x1;
  const x1 = x0 + width;
  const opacity = layerOpacity(layer);
  const n = Math.max(3, Math.round(BASE_FOLDS[heading] * FULLNESS[config.fullness]));
  const step = width / n;

  // Heading geometry: fabric top sits differently on poles for each heading.
  let top = topY;
  if (heading === 'eyelet') top = topY - 3;
  if (heading === 'tab-top') top = topY + 7;
  if (heading === 'rod-pocket') top = topY - 6;
  if (heading === 'pinch-pleat' || heading === 'pencil-pleat') top = topY + (getMount(config.mount).kind === 'pole' ? 6 : 0);

  const puddle = config.length === 'puddle';
  const tieY = top + (bottom - top) * 0.58;
  // Inner (leading) edge: straight, or drawn back to a tieback.
  const innerTop = x1;
  const innerTie = tieback ? x0 + Math.max(stackMin * 0.7, width * 0.42) : x1;
  const innerBottom = tieback ? Math.min(x1 + 4, x0 + width * 0.9) : x1 + (puddle ? 6 : 0);
  const outerBottom = x0 - (puddle ? 6 : 0);

  let topEdge = `M${x0} ${top} L${innerTop} ${top}`;
  if (heading === 'wave') {
    topEdge = `M${x0} ${top}`;
    for (let i = 0; i < n; i++) topEdge += ` q${step / 2} ${i % 2 ? 3 : -3} ${step} 0`;
  }
  if (heading === 'eyelet') {
    topEdge = `M${x0} ${top}`;
    for (let i = 0; i < n; i++) topEdge += ` q${step / 2} 4 ${step} 0`;
  }
  const outline =
    `${topEdge} ` +
    (tieback
      ? `C${innerTop - 4} ${tieY - 60} ${innerTie} ${tieY - 20} ${innerTie} ${tieY} C${innerTie} ${tieY + 26} ${innerBottom - 2} ${bottom - 30} ${innerBottom} ${bottom}`
      : `L${innerBottom} ${bottom}`) +
    (puddle ? ` Q${(x0 + innerBottom) / 2} ${bottom + 5} ${outerBottom} ${bottom}` : ` L${outerBottom} ${bottom}`) +
    ' Z';

  const clip = id(`clip-${uid}`);
  const foldFill = fabric.category === 'velvet' || fabric.category === 'silk' ? `url(#${id('sheen')})` : `url(#${id('fold')})`;
  const foldOpacity = fabric.category === 'voile' ? 0.45 : fabric.category === 'velvet' ? 1 : 0.85;
  const pattern = fabric.pattern === 'plain' ? null : patternId(fabric.pattern);

  return (
    <g>
      <clipPath id={clip}>
        <path d={outline} />
      </clipPath>
      <g opacity={opacity}>
        <path d={outline} fill={colour.hex} />
        {pattern && <rect x={x0 - 10} y={top - 6} width={width + 20} height={bottom - top + 14} fill={`url(#${id(pattern)})`} clipPath={`url(#${clip})`} opacity=".55" />}
        <g clipPath={`url(#${clip})`}>
          {Array.from({ length: n + 1 }, (_, i) => {
            const fx = x0 + i * step - (tieback ? 0 : 0);
            return <path key={i} d={`M${fx} ${top - 6} q-2 ${(bottom - top) / 2} ${tieback ? (i / n) * -6 : 0} ${bottom - top + 12} h${step} q2 ${-(bottom - top) / 2} 0 ${-(bottom - top + 12)}Z`} fill={foldFill} opacity={foldOpacity} />;
          })}
          <rect x={x0 - 10} y={top} width={width + 20} height={bottom - top + 8} fill={`url(#${id('drop')})`} />
          {fabric.category === 'linen' && <rect x={x0 - 10} y={top} width={width + 20} height={bottom - top + 8} fill={`url(#${id('linen')})`} opacity=".25" />}
        </g>
      </g>
      {tieback && <TiebackMark x={innerTie} y={tieY} kind={config.tieback} colour={colour.shade} finish={finish} />}
      <HeadingDetail heading={heading} x0={x0} width={width} step={step} n={n} top={top} topY={topY} colour={colour.hex} shade={colour.shade} finish={finish} hanging={layer.hanging} />
    </g>
  );
}

function HeadingDetail({ heading, x0, width, step, n, top, topY, colour, shade, finish, hanging }: {
  heading: HeadingId; x0: number; width: number; step: number; n: number; top: number; topY: number; colour: string; shade: string; finish: string; hanging: LayerConfig['hanging'];
}) {
  const marks: ReactNode[] = [];
  if (heading === 'pinch-pleat') {
    marks.push(<rect key="band" x={x0} y={top} width={width} height="9" fill={shade} opacity=".22" />);
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * step;
      marks.push(<path key={i} d={`M${x - 1.6} ${top + 1}v8M${x} ${top + 1}v9M${x + 1.6} ${top + 1}v8`} stroke={shade} strokeWidth=".8" />);
    }
  }
  if (heading === 'pencil-pleat') {
    marks.push(<rect key="band" x={x0} y={top} width={width} height="7" fill={shade} opacity=".22" />);
    for (let x = x0 + 1.5; x < x0 + width; x += 2.2) marks.push(<path key={x} d={`M${x} ${top + 0.5}v6.5`} stroke={shade} strokeWidth=".6" />);
  }
  if (heading === 'eyelet') {
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * step;
      if (x > x0 + width - 1) break;
      marks.push(<ellipse key={i} cx={x} cy={topY} rx="3" ry="3.4" fill="none" stroke={finish} strokeWidth="1.6" />);
    }
  }
  if (heading === 'tab-top') {
    for (let i = 0; i <= n; i++) {
      const x = Math.min(x0 + i * step, x0 + width - 4);
      marks.push(<rect key={i} x={x} y={topY - 5} width="4" height={top - topY + 6} fill={colour} stroke={shade} strokeWidth=".5" />);
    }
  }
  if (heading === 'rod-pocket') {
    marks.push(<rect key="band" x={x0} y={top} width={width} height="10" fill={colour} />);
    for (let x = x0 + 2; x < x0 + width; x += 3) marks.push(<path key={x} d={`M${x} ${top}v10`} stroke={shade} strokeWidth=".5" opacity=".9" />);
  }
  if ((heading === 'pinch-pleat' || heading === 'pencil-pleat') && hanging === 'rings') {
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * step;
      marks.push(<circle key={`r${i}`} cx={x} cy={topY - 0.5} r="2.6" fill="none" stroke={finish} strokeWidth="1.2" />);
    }
  }
  return <g>{marks}</g>;
}

function TiebackMark({ x, y, kind, colour, finish }: { x: number; y: number; kind: DesignConfig['tieback']; colour: string; finish: string }) {
  if (kind === 'holdback') return <circle cx={x - 2} cy={y} r="3.2" fill={finish} />;
  if (kind === 'rope') return <path d={`M${x - 20} ${y - 1} Q${x - 8} ${y + 4} ${x + 2} ${y}`} stroke="#b59a6d" strokeWidth="2" fill="none" strokeLinecap="round" />;
  return <path d={`M${x - 22} ${y} Q${x - 10} ${y + 5} ${x + 1} ${y}`} stroke={colour} strokeWidth="4" fill="none" strokeLinecap="round" />;
}

function patternId(p: PatternId) {
  return `pat-${p}`;
}

function PatternDefs({ id }: { id: (s: string) => string }) {
  return (
    <>
      <pattern id={id('pat-stripe')} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="2" height="8" fill="#f6f1e6" />
        <rect x="3.4" width=".7" height="8" fill="#f6f1e6" />
      </pattern>
      <pattern id={id('pat-herringbone')} width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 6L3 0M3 0L6 6" stroke="#000" strokeOpacity=".22" strokeWidth=".6" fill="none" />
      </pattern>
      <pattern id={id('pat-botanical')} width="26" height="30" patternUnits="userSpaceOnUse">
        <path d="M6 22c0-7 4-11 9-12-1 6-4 10-9 12z" fill="#fbf7ee" opacity=".8" />
        <path d="M6 22l7-9" stroke="#556148" strokeWidth=".5" />
        <path d="M19 8c-4 0-6-2-7-5 4 0 6 2 7 5z" fill="#fbf7ee" opacity=".7" />
      </pattern>
      <pattern id={id('linen')} width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 .5H3M.5 0V3" stroke="#fff" strokeOpacity=".22" strokeWidth=".4" />
      </pattern>
    </>
  );
}

function FurnitureShape({ kind }: { kind: Furniture }) {
  const c = '#b8a891';
  const d = '#a2927a';
  switch (kind) {
    case 'sofa':
      return (
        <g>
          <rect x="132" y="214" width="136" height="26" rx="3" fill={c} />
          <rect x="126" y="226" width="148" height="20" rx="3" fill={d} />
          <path d="M136 246v6M264 246v6" stroke="#6f604c" strokeWidth="2" />
        </g>
      );
    case 'bed':
      return (
        <g>
          <rect x="118" y="222" width="164" height="22" fill={c} />
          <rect x="112" y="200" width="6" height="50" fill={d} />
          <rect x="282" y="200" width="6" height="50" fill={d} />
          <rect x="126" y="214" width="40" height="10" rx="3" fill="#ece4d6" />
        </g>
      );
    case 'table':
      return (
        <g>
          <rect x="150" y="214" width="100" height="5" fill={d} />
          <path d="M160 219v33M240 219v33" stroke={d} strokeWidth="3" />
          <path d="M150 230h-14v22M250 230h14v22M136 218v12M264 218v12" stroke="#8d7c64" strokeWidth="2.4" fill="none" />
        </g>
      );
    case 'chair':
      return (
        <g>
          <path d="M296 252v-22h30v22M296 230v-26" stroke="#8d7c64" strokeWidth="3" fill="none" />
          <rect x="293" y="226" width="36" height="6" fill={c} />
          <path d="M60 252V170" stroke="#8d7c64" strokeWidth="1.5" />
          <path d="M48 170h24l-4-14h-16z" fill="#efe7d8" stroke="#c8baa3" strokeWidth=".6" />
        </g>
      );
    case 'console':
      return (
        <g>
          <rect x="312" y="216" width="70" height="6" fill={d} />
          <path d="M318 222v30M376 222v30" stroke={d} strokeWidth="2.4" />
          <path d="M334 216c-2-12 2-24 10-30M340 216c2-10 8-18 16-20" stroke="#5f6b4e" strokeWidth="1.4" fill="none" />
          <rect x="332" y="206" width="12" height="10" fill="#e9e1d2" />
        </g>
      );
    default:
      return null;
  }
}

/*
 * Original measuring diagrams. Dimensions are labelled by name, not value: they show what to measure,
 * not how much allowance to add, because allowances depend on the hardware and the room.
 */

export type MeasureFocus = 'width' | 'height' | 'ceiling' | 'drop' | 'track' | 'all';

const INK = '#2f2e2a';
const ACCENT = '#7a5c34';
const MUTED = '#9b927f';

function Dim({ x1, y1, x2, y2, label, active, labelX, labelY, anchor = 'middle' }: {
  x1: number; y1: number; x2: number; y2: number; label: string; active: boolean; labelX: number; labelY: number; anchor?: 'start' | 'middle' | 'end';
}) {
  const colour = active ? ACCENT : MUTED;
  const vertical = x1 === x2;
  const tick = vertical
    ? `M${x1 - 5} ${y1}h10M${x2 - 5} ${y2}h10`
    : `M${x1} ${y1 - 5}v10M${x2} ${y2 - 5}v10`;
  return (
    <g>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={colour} strokeWidth={active ? 1.6 : 1} />
      <path d={tick} stroke={colour} strokeWidth={active ? 1.6 : 1} />
      <text
        x={labelX}
        y={labelY}
        textAnchor={vertical ? 'middle' : anchor}
        transform={vertical ? `rotate(-90 ${labelX} ${labelY})` : undefined}
        className={active ? 'md-label md-label--active' : 'md-label'}
      >
        {label}
      </text>
    </g>
  );
}

export function MeasureDiagram({ focus = 'all', className, title }: { focus?: MeasureFocus; className?: string; title: string }) {
  const on = (f: MeasureFocus) => focus === f;
  return (
    <svg className={className} viewBox="0 0 360 300" role="img" aria-label={title}>
      <rect width="360" height="300" fill="#f6f1e8" />
      {/* ceiling and floor */}
      <path d="M20 24H340M20 268H340" stroke={INK} strokeWidth="1.6" />
      <g stroke={MUTED} strokeWidth=".5">
        {Array.from({ length: 32 }, (_, i) => (
          <path key={i} d={`M${20 + i * 10} 24l6 -6M${20 + i * 10} 274l6 -6`} />
        ))}
      </g>
      {/* window */}
      <rect x="118" y="88" width="124" height="128" fill="#e3e6dd" stroke={INK} strokeWidth="1.4" />
      <path d="M180 88V216M118 150H242" stroke={INK} strokeWidth=".8" />
      <rect x="110" y="216" width="140" height="6" fill="#efe9de" stroke={INK} strokeWidth="1" />
      {/* track */}
      <rect x="92" y="62" width="176" height="4" fill={on('track') ? ACCENT : '#5a554c'} />
      {/* curtain hint */}
      <path d="M96 66v190M100 66v190M262 66v190M258 66v190" stroke="#cbbfa9" strokeWidth="1" strokeDasharray="3 3" />

      <Dim x1={118} y1={236} x2={242} y2={236} label="Window width" active={on('width')} labelX={180} labelY={251} />
      <Dim x1={276} y1={88} x2={276} y2={216} label="Window height" active={on('height')} labelX={288} labelY={152} />
      <Dim x1={48} y1={24} x2={48} y2={268} label="Ceiling height" active={on('ceiling')} labelX={40} labelY={146} />
      <Dim x1={84} y1={64} x2={84} y2={262} label="Drop" active={on('drop')} labelX={76} labelY={160} />
      <Dim x1={92} y1={48} x2={268} y2={48} label="Track or pole length" active={on('track')} labelX={180} labelY={42} />
      {/* reference point */}
      <circle cx="92" cy="64" r="3.5" fill={ACCENT} />
      <text x="100" y="80" className="md-note">Measure the drop from here</text>
    </svg>
  );
}

/** Three common reference points for the top of the drop, side-on. */
export function ReferenceDiagram({ className }: { className?: string }) {
  const col = (x: number, label: string, kind: 'frame' | 'ceiling' | 'existing') => (
    <g>
      <path d={`M${x} 20V200`} stroke={INK} strokeWidth="1.6" />
      <path d={`M${x} 20H${x + 90}`} stroke={INK} strokeWidth="1.6" />
      <rect x={x} y="80" width="8" height="90" fill="#e3e6dd" stroke={INK} strokeWidth=".8" />
      {kind === 'frame' && <rect x={x} y="60" width="22" height="4" fill="#5a554c" />}
      {kind === 'ceiling' && <rect x={x + 16} y="20" width="8" height="6" fill="#5a554c" />}
      {kind === 'existing' && <circle cx={x + 20} cy="56" r="4" fill="#5a554c" />}
      <circle cx={x + (kind === 'ceiling' ? 20 : 20)} cy={kind === 'ceiling' ? 27 : kind === 'frame' ? 64 : 60} r="3.5" fill={ACCENT} />
      <path d={`M${x + 30} ${kind === 'ceiling' ? 27 : kind === 'frame' ? 64 : 60}V196`} stroke={ACCENT} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x={x + 45} y="228" textAnchor="middle" className="md-label">{label}</text>
    </g>
  );
  return (
    <svg className={className} viewBox="0 0 360 240" role="img" aria-label="Side-on diagram of three reference points: above the window frame, from the ceiling, and from an existing pole or track.">
      <rect width="360" height="240" fill="#f6f1e8" />
      {col(20, 'Above the frame', 'frame')}
      {col(140, 'From the ceiling', 'ceiling')}
      {col(260, 'Existing hardware', 'existing')}
    </svg>
  );
}

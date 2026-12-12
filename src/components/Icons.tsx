import type { SVGProps } from 'react';

/* A small authored icon set: 1.5px stroke, 24px grid. */
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const ArrowRight = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 26 12" className="arrow" {...p}><path d="M1 6h23M19 1l5 5-5 5" /></svg>
);
export const ArrowLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 26 12" className="arrow" {...p}><path d="M25 6H2M7 1L2 6l5 5" /></svg>
);
export const Menu = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 8h16M4 16h16" /></svg>);
export const Close = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const Check = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const Alert = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 3.5l9.5 16.5h-19z" /><path d="M12 10v4.5M12 17.2v.3" /></svg>);
export const Info = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.8v.3" /></svg>);
export const Upload = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" /><path d="M4 14v5.5h16V14" /></svg>);
export const Camera = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M3.5 7.5h4l1.5-2.5h6l1.5 2.5h4v12h-17z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const Ruler = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M3 15.5L15.5 3 21 8.5 8.5 21z" /><path d="M7 11.5l2 2M10 8.5l2 2M13 5.5l2 2" /></svg>);
export const Swatch = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="4" y="4" width="16" height="16" /><path d="M4 9h16M4 14h16M9 4v16M14 4v16" opacity=".5" /></svg>);
export const Eye = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></svg>);
export const Lock = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="5" y="10.5" width="14" height="10" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>);
export const Download = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" /><path d="M4 14v5.5h16V14" /></svg>);
export const Edit = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 20h4L19.5 8.5l-4-4L4 16z" /></svg>);
export const Chevron = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M9 6l6 6-6 6" /></svg>);

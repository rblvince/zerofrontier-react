import { ATOLL_VIEWBOX, DEPTH_LINES, ISLAND, LANDING } from './atollChart.js';

/**
 * The atoll at chart scale (design board R3, identity system): the island ring is the nucleus,
 * its depth lines orbit around it. With `label` it is an image; without, pure decoration.
 * `withIsland={false}` draws the orbits alone, for the faint backdrop behind every page.
 */
export default function AtollChart({ label, withIsland = true, className = '' }) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' };
  return (
    <svg viewBox={ATOLL_VIEWBOX} className={`atoll-chart ${className}`.trim()} focusable="false" {...a11y}>
      {DEPTH_LINES.map((d, i) => (
        // Fixed list of three traced lines: the position is a stable key.
        <path key={i} d={d} className={`atoll-orbit atoll-orbit-${i + 1}`} />
      ))}
      {withIsland && (
        <>
          <path d={ISLAND} className="atoll-island" fillRule="evenodd" />
          <circle className="atoll-landing" cx={LANDING.cx} cy={LANDING.cy} r={LANDING.r} />
        </>
      )}
    </svg>
  );
}

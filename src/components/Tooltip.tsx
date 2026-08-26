import { magColor } from '../data/quakes';
import { fmtAgo, fmtDepth } from '../format';
import { useNow, useQuake, useStore } from '../state/store';

export function Tooltip() {
  const hover = useStore((s) => s.hover);
  const q = useQuake(hover?.id);
  const now = useNow();
  if (!hover || !q) return null;

  // Show it on the left of the pointer near the right edge of the screen.
  const flip = hover.x > window.innerWidth - 280;
  return (
    <div
      className="tooltip"
      style={{ left: hover.x + (flip ? -16 : 16), top: hover.y + 14, transform: flip ? 'translateX(-100%)' : undefined }}
    >
      <span className="tt-mag" style={{ color: magColor(q.mag) }}>
        M{q.mag.toFixed(1)}
      </span>
      <span className="tt-place">{q.place}</span>
      <span className="tt-meta">
        {fmtAgo(q.time, now)} · {fmtDepth(q.depth)} deep
      </span>
    </div>
  );
}

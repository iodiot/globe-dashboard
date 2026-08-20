import { magColor } from '../data/quakes';

const STEPS = [2.5, 3, 4, 5, 6, 7];

export function Legend() {
  return (
    <div className="legend">
      <span className="legend-title">Magnitude</span>
      {STEPS.map((m) => (
        <span key={m} className="legend-item">
          <i style={{ background: magColor(m) }} />
          {m < 3 ? '<3' : `${m}+`}
        </span>
      ))}
    </div>
  );
}

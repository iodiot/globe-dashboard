import { MAX_MAG, MIN_MAG, RANGES } from '../data/quakes';
import type { TimeRange } from '../data/types';
import { useStore } from '../state/store';

const RANGE_KEYS = Object.keys(RANGES) as TimeRange[];

export function Filters() {
  const range = useStore((s) => s.range);
  const minMag = useStore((s) => s.minMag);
  const query = useStore((s) => s.query);
  const fill = ((minMag - MIN_MAG) / (MAX_MAG - MIN_MAG)) * 100;

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Filters</h2>
      </div>

      <div className="segmented">
        {RANGE_KEYS.map((r) => (
          <button
            key={r}
            className={r === range ? 'on' : ''}
            title={RANGES[r].label}
            onClick={() => useStore.setState({ range: r, cursor: null, playing: false })}
          >
            {r}
          </button>
        ))}
      </div>

      <label className="field">
        <span className="field-label">
          Min magnitude <output>M{minMag.toFixed(1)}+</output>
        </span>
        <input
          type="range"
          min={MIN_MAG}
          max={MAX_MAG}
          step={0.1}
          value={minMag}
          onChange={(e) => useStore.setState({ minMag: Number(e.target.value) })}
          style={{ background: `linear-gradient(90deg, var(--accent) ${fill}%, var(--panel-2) ${fill}%)` }}
        />
      </label>

      <label className="field">
        <span className="field-label">Place</span>
        <input
          className="search"
          type="search"
          placeholder="Japan, Alaska, Chile…"
          value={query}
          onChange={(e) => useStore.setState({ query: e.target.value })}
        />
      </label>
    </section>
  );
}

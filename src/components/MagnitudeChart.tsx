import { useMemo } from 'react';
import { magColor, magHistogram } from '../data/quakes';
import { useStore, useFiltered } from '../state/store';

export function MagnitudeChart() {
  const visible = useFiltered();
  const minMag = useStore((s) => s.minMag);
  const bins = useMemo(() => magHistogram(visible), [visible]);
  const max = Math.max(1, ...bins.map((b) => b.count));

  return (
    <section className="panel magchart">
      <div className="panel-head">
        <h2>Magnitudes</h2>
      </div>
      <div className="bars">
        {bins.map((b, i) => {
          const label = i === bins.length - 1 ? `${b.from}+` : b.from.toFixed(1);
          return (
            <button
              key={b.from}
              className={b.from + 0.5 <= minMag ? 'bar-col off' : 'bar-col'}
              title={`M${label}: ${b.count} events, click to show only this and stronger`}
              onClick={() => useStore.setState({ minMag: b.from })}
            >
              <span className="bar-count">{b.count || ''}</span>
              <span className="bar" style={{ height: `${(b.count / max) * 100}%`, background: magColor(b.from) }} />
              <span className="bar-label">{label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

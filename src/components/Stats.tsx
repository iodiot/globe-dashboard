import { useMemo } from 'react';
import { magColor, RANGES, summarize } from '../data/quakes';
import { fmtNum } from '../format';
import { useStore, useFiltered } from '../state/store';

export function Stats() {
  const visible = useFiltered();
  const range = useStore((s) => s.range);
  const { count, strongest, average, tsunami } = useMemo(() => summarize(visible), [visible]);

  return (
    <div className="kpis">
      <div className="kpi">
        <span className="kpi-label">Events</span>
        <span className="kpi-value">{fmtNum(count)}</span>
        <span className="kpi-sub">{RANGES[range].label}</span>
      </div>
      <button
        className="kpi kpi-btn"
        disabled={!strongest}
        onClick={() => strongest && useStore.setState({ selectedId: strongest.id })}
      >
        <span className="kpi-label">Strongest</span>
        <span className="kpi-value" style={{ color: strongest ? magColor(strongest.mag) : undefined }}>
          {strongest ? `M${strongest.mag.toFixed(1)}` : '—'}
        </span>
        <span className="kpi-sub">{strongest?.place ?? '—'}</span>
      </button>
      <div className="kpi">
        <span className="kpi-label">Average</span>
        <span className="kpi-value">{count ? `M${average.toFixed(1)}` : '—'}</span>
        <span className="kpi-sub">magnitude</span>
      </div>
      <div className="kpi">
        <span className="kpi-label">Tsunami flags</span>
        <span className="kpi-value">{tsunami}</span>
        <span className="kpi-sub">large events at sea</span>
      </div>
    </div>
  );
}

import { fmtDateTime, fmtTime } from '../format';
import { useStore } from '../state/store';

export function Header() {
  const dataset = useStore((s) => s.dataset);
  return (
    <header className="header">
      <div className="brand">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2" opacity=".35" />
          <path d="M3 17h6l3-7 4 14 3-9 2 4h8" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div>
          <h1>Globe Dashboard</h1>
          <p>Earthquakes around the world, live from USGS</p>
        </div>
      </div>
      {!dataset && <span className="pill">Loading…</span>}
      {dataset?.live && (
        <span className="pill live">
          <span className="dot" /> Live · updated {fmtTime(dataset.generated)}
        </span>
      )}
      {dataset && !dataset.live && (
        <span className="pill snapshot" title="Could not reach USGS, showing saved data">
          Snapshot from {fmtDateTime(dataset.generated)}
        </span>
      )}
    </header>
  );
}

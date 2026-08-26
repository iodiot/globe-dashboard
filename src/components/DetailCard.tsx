import { magColor } from '../data/quakes';
import { fmtAgo, fmtDateTime, fmtDepth, fmtLatLon } from '../format';
import { useNow, useQuake, useStore } from '../state/store';

export function DetailCard() {
  const q = useQuake(useStore((s) => s.selectedId));
  const now = useNow();
  if (!q) return null;

  return (
    <aside className="detail">
      <div className="detail-top">
        <span className="detail-mag" style={{ background: magColor(q.mag) }}>
          {q.mag.toFixed(1)}
        </span>
        <div>
          <h2>{q.place}</h2>
          <p className="muted">
            {fmtDateTime(q.time)} · {fmtAgo(q.time, now)}
          </p>
        </div>
        <button className="close" onClick={() => useStore.setState({ selectedId: null })} aria-label="Close">
          ×
        </button>
      </div>
      <dl className="detail-grid">
        <div>
          <dt>Depth</dt>
          <dd>{fmtDepth(q.depth)}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{fmtLatLon(q.lat, q.lon)}</dd>
        </div>
      </dl>
      {q.tsunami && <p className="tsunami">USGS flagged this event for a possible tsunami.</p>}
      <a className="btn ghost" href={`https://earthquake.usgs.gov/earthquakes/eventpage/${q.id}`} target="_blank" rel="noreferrer">
        USGS event page ↗
      </a>
    </aside>
  );
}

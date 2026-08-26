import { useEffect, useMemo, useRef } from 'react';
import { magColor, sortQuakes } from '../data/quakes';
import { fmtAgo, fmtDepth, fmtNum } from '../format';
import { useNow, useStore, useFiltered } from '../state/store';

// A month of data is a couple of thousand events, no need to put them all in the DOM.
const LIMIT = 300;

export function QuakeList() {
  const visible = useFiltered();
  const sort = useStore((s) => s.sort);
  const selectedId = useStore((s) => s.selectedId);
  const loaded = useStore((s) => s.dataset != null);
  const error = useStore((s) => s.error);
  const now = useNow();
  const list = useMemo(() => sortQuakes(visible, sort), [visible, sort]);
  const selectedRow = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRow.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  return (
    <section className="panel list-panel">
      <div className="panel-head">
        <h2>
          Events <span className="count">{fmtNum(list.length)}</span>
        </h2>
        <div className="segmented small">
          <button className={sort === 'time' ? 'on' : ''} onClick={() => useStore.setState({ sort: 'time' })}>
            Latest
          </button>
          <button className={sort === 'mag' ? 'on' : ''} onClick={() => useStore.setState({ sort: 'mag' })}>
            Strongest
          </button>
        </div>
      </div>

      <div className="list">
        {error && <p className="empty">Could not load the data: {error}</p>}
        {!loaded && !error && <p className="empty">Loading…</p>}
        {loaded && list.length === 0 && <p className="empty">No events match these filters.</p>}
        {list.slice(0, LIMIT).map((q) => (
          <button
            key={q.id}
            ref={q.id === selectedId ? selectedRow : undefined}
            className={q.id === selectedId ? 'row selected' : 'row'}
            onClick={() => useStore.setState({ selectedId: q.id })}
          >
            <span className="mag" style={{ background: magColor(q.mag) }}>
              {q.mag.toFixed(1)}
            </span>
            <span className="row-main">
              <span className="place">{q.place}</span>
              <span className="meta">
                {fmtAgo(q.time, now)} · {fmtDepth(q.depth)} deep
                {q.tsunami && <b className="tsunami"> · tsunami flag</b>}
              </span>
            </span>
          </button>
        ))}
        {list.length > LIMIT && <p className="empty">{fmtNum(list.length - LIMIT)} more, narrow the filters to see them</p>}
      </div>
    </section>
  );
}

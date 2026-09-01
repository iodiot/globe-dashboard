import { useEffect, useMemo, useRef } from 'react';
import { magColor, RANGES, timeHistogram } from '../data/quakes';
import { fmtDateTime, fmtDay } from '../format';
import { useFiltered, useNow, useStore } from '../state/store';

const HEIGHT = 100;
const PLAY_MS = 20_000; // the whole range plays in 20 seconds

export function Timeline() {
  const filtered = useFiltered();
  const now = useNow();
  const range = useStore((s) => s.range);
  const cursor = useStore((s) => s.cursor);
  const playing = useStore((s) => s.playing);
  const dragging = useRef(false);

  const { ms, bucket } = RANGES[range];
  const start = now - ms;
  const buckets = useMemo(() => timeHistogram(filtered, start, now, bucket), [filtered, start, now, bucket]);
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const position = cursor == null ? 1 : (cursor - start) / ms;

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const from = useStore.getState().cursor ?? start;
      const next = from + ((t - last) / PLAY_MS) * ms;
      last = t;
      if (next >= now) {
        useStore.setState({ cursor: null, playing: false });
        return;
      }
      useStore.setState({ cursor: next });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, start, now, ms]);

  const scrub = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    useStore.setState({ cursor: f > 0.995 ? null : start + f * ms, playing: false });
  };

  return (
    <section className="panel timeline">
      <div className="panel-head">
        <h2>Timeline</h2>
        <div className="timeline-ctrl">
          <span className="cursor-label">{cursor == null ? 'Now' : fmtDateTime(cursor)}</span>
          <button className="btn" onClick={() => useStore.setState({ playing: !playing })}>
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      <svg
        className="chart"
        height={HEIGHT}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          scrub(e);
        }}
        onPointerMove={(e) => dragging.current && scrub(e)}
        onPointerUp={() => (dragging.current = false)}
      >
        {buckets.map((b, i) => {
          const h = (b.count / max) * (HEIGHT - 8);
          return (
            <rect
              key={b.start}
              x={`${(i / buckets.length) * 100}%`}
              width={`${(100 / buckets.length) * 0.8}%`}
              y={HEIGHT - h}
              height={h}
              rx={2}
              fill={magColor(b.maxMag)}
              opacity={i / buckets.length < position ? 0.85 : 0.2}
            >
              <title>{`${fmtDateTime(b.start)}: ${b.count} events`}</title>
            </rect>
          );
        })}
        <line x1={`${position * 100}%`} x2={`${position * 100}%`} y1={0} y2={HEIGHT} className="cursor" />
      </svg>
      <div className="axis">
        <span>{fmtDay(start)}</span>
        <span>now</span>
      </div>
    </section>
  );
}

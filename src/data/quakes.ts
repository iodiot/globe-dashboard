import type { Quake, SortKey, TimeRange } from './types';

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;

export const RANGES: Record<TimeRange, { ms: number; bucket: number; label: string }> = {
  '24h': { ms: DAY, bucket: HOUR, label: 'Past 24 hours' },
  '7d': { ms: 7 * DAY, bucket: 6 * HOUR, label: 'Past 7 days' },
  '30d': { ms: 30 * DAY, bucket: DAY, label: 'Past 30 days' },
};

export const MIN_MAG = 2.5;
export const MAX_MAG = 7.5;

export interface Filters {
  range: TimeRange;
  minMag: number;
  query: string;
}

export function filterQuakes(quakes: Quake[], { range, minMag, query }: Filters, now: number): Quake[] {
  const start = now - RANGES[range].ms;
  const text = query.trim().toLowerCase();
  return quakes.filter((q) => q.time >= start && q.mag >= minMag && (!text || q.place.toLowerCase().includes(text)));
}

export function sortQuakes(quakes: Quake[], key: SortKey): Quake[] {
  if (key === 'mag') return [...quakes].sort((a, b) => b.mag - a.mag || b.time - a.time);
  return [...quakes].sort((a, b) => b.time - a.time);
}

export function summarize(quakes: Quake[]) {
  let strongest: Quake | null = null;
  let sum = 0;
  let tsunami = 0;
  for (const q of quakes) {
    if (!strongest || q.mag > strongest.mag) strongest = q;
    sum += q.mag;
    if (q.tsunami) tsunami++;
  }
  return { count: quakes.length, strongest, average: quakes.length ? sum / quakes.length : 0, tsunami };
}

// Counts per time bucket between start and end. Empty buckets are kept so the chart has no gaps.
export function timeHistogram(quakes: Quake[], start: number, end: number, size: number) {
  const n = Math.ceil((end - start) / size);
  const buckets = Array.from({ length: n }, (_, i) => ({ start: start + i * size, count: 0, maxMag: 0 }));
  for (const q of quakes) {
    if (q.time < start || q.time > end) continue;
    const b = buckets[Math.min(n - 1, Math.floor((q.time - start) / size))];
    b.count++;
    b.maxMag = Math.max(b.maxMag, q.mag);
  }
  return buckets;
}

// Bins of half a magnitude from 2.5 up, the last one is "7+".
export function magHistogram(quakes: Quake[]) {
  const bins = [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7].map((from) => ({ from, count: 0 }));
  for (const q of quakes) {
    const i = Math.floor((q.mag - MIN_MAG) * 2 + 1e-9);
    bins[Math.max(0, Math.min(bins.length - 1, i))].count++;
  }
  return bins;
}

export function magColor(mag: number): string {
  if (mag >= 7) return '#ff2bd6';
  if (mag >= 6) return '#ff2d55';
  if (mag >= 5) return '#ff6a2b';
  if (mag >= 4) return '#ffa62b';
  if (mag >= 3) return '#ffd84d';
  return '#c9f26b';
}

// Marker size in globe units (the globe has radius 1).
export function magRadius(mag: number): number {
  return 0.005 + Math.max(0, mag - 2) ** 1.6 * 0.0028;
}

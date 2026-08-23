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
